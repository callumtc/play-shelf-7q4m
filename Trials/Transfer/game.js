(() => {
  "use strict";

  const P = window.PassPhysics;
  const { createStage, entryCard, kitCards } = window.PassArt;
  const get = id => document.getElementById(id);
  const canvas = get("stage");
  const stage = createStage(canvas);
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const storagePrefix = "pass-the-crash.v1.";
  const kitModes = ["pinball", "parcel"];
  const modeCue = {
    relay: "Tap the tub to steal the ball’s speed. Scrub the trail to try a new angle.",
    pinball: "Transfer, then flip when the tub reaches the striped zone.",
    parcel: "Transfer, drop the parcel mid-flight, then catch it in the basket.",
  };
  const routeName = { low: "Low gate", high: "High gate", starter: "Opening shot" };
  const failure = {
    gate: "Missed the gate. Try a new point on the trail or move the tub.",
    stall: "The tub ran out of speed. Move it forward on the rail.",
    targets: "Missed the target order. Adjust the rail or flip inside the striped zone.",
    parcel: "The parcel missed the delivery. Drop it above the basket and slide to catch.",
  };
  const settings = { ...P.DEFAULT_SETTINGS };
  let chain = [];
  let entry = { ...P.START };
  let mode = "relay";
  let attempt = null;
  let replay = null;
  let recent = null;
  let frameId = 0;
  let preview = null;
  let feedback = "";
  let pointer = null;

  function storageGet(name, fallback) {
    try { return JSON.parse(localStorage.getItem(storagePrefix + name)) ?? fallback; }
    catch { return fallback; }
  }

  function storageSet(name, value) {
    try { localStorage.setItem(storagePrefix + name, JSON.stringify(value)); }
    catch { /* The game still works in this session when browser storage is unavailable. */ }
  }

  const storedKits = storageGet("kits", []);
  const kits = new Set(kitModes.filter(kit => Array.isArray(storedKits) && storedKits.includes(kit)));
  const storedBook = storageGet("book", []);
  let book = Array.isArray(storedBook) ? storedBook.slice(0, 8).filter(code => typeof code === "string" && P.decode(code)) : [];

  function describe(vector) {
    const angle = Math.round(-Math.atan2(vector.vy, vector.vx) * 180 / Math.PI);
    const speed = Math.round(Math.hypot(vector.vx, vector.vy));
    return speed + " u/s · " + (angle > 0 ? "↗ " + angle + "°" : angle < 0 ? "↘ " + Math.abs(angle) + "°" : "→ 0°");
  }

  function context() {
    return replay || { bay: P.bayAt(chain.length), entry, mode, settings };
  }

  function status(title, tone, cue) {
    get("signal").dataset.state = tone;
    get("preview").textContent = title;
    if (cue && get("cue").textContent !== cue) get("cue").textContent = cue;
  }

  function updateControls() {
    const current = context();
    const live = Boolean(attempt && !attempt.state.end);
    const complete = Boolean(recent && attempt?.state.exit && !replay);
    const action = live && current.mode !== "relay" && !replay;
    const canFlip = action && current.mode === "pinball" && P.flipReady(attempt.state);
    const launch = get("launch");
    const label = action ? (current.mode === "pinball" ? "Flip paddle" : "Drop parcel") : "Transfer speed";
    const icon = action ? (current.mode === "pinball" ? "↗" : "↓") : "↗";
    if (launch.dataset.label !== label) {
      launch.dataset.label = label;
      launch.replaceChildren();
      const symbol = document.createElement("span");
      symbol.setAttribute("aria-hidden", "true");
      symbol.textContent = icon;
      launch.append(symbol, document.createTextNode(label));
    }
    launch.classList.toggle("is-action", action);
    launch.classList.toggle("is-window", canFlip);
    launch.disabled = Boolean(replay || (attempt && (!action || attempt.state.action >= 0)));
    get("scrub").disabled = Boolean(attempt || replay);
    get("rail").disabled = Boolean(attempt || replay);
    get("basket").disabled = Boolean(replay || attempt?.state.end || attempt?.state.parcel?.result);
    get("basket-dial").hidden = current.mode !== "parcel";
    get("order").hidden = current.mode !== "pinball";
    get("order").disabled = Boolean(attempt || replay);
    get("order").textContent = current.settings.order ? "Targets 2 → 1" : "Targets 1 → 2";
    get("retry").textContent = complete ? "↻ Try another shot" : "↻ Retry";
    for (const control of ["scrub", "rail", "basket"]) {
      get(control).value = current.settings[control];
      get(control + "-value").textContent = current.settings[control] + "%";
    }
  }

  function updateHandoff() {
    const current = context();
    get("bay-name").textContent = "Bay " + ((replay?.depth ?? chain.length) + 1) + " · " + current.bay.name;
    get("mode-name").textContent = P.MODE_NAMES[current.mode];
    get("entry-name").textContent = current.entry.route === "starter" ? routeName.starter : routeName[current.entry.route] + " pass";
    get("entry-vector").textContent = describe(current.entry);
    entryCard(get("arrow-card"), current.entry);
    get("result").hidden = !recent || Boolean(replay);
    get("relay-note").hidden = Boolean(recent && !replay);
    if (recent && !replay) {
      get("result").dataset.route = recent.exit.route;
      get("result-name").textContent = routeName[recent.exit.route] + " cleared";
      get("result-vector").textContent = describe(recent.exit);
      get("next").textContent = recent.chain.length < P.MAX_CHAIN ? "Continue to next bay →" : "Start a new chain →";
    }
  }

  function updateKits() {
    for (const kit of kitModes) {
      const control = get(kit);
      control.textContent = kit === mode ? "Active kit" : kits.has(kit) ? "Use kit" : "Unlock & try";
      control.setAttribute("aria-pressed", String(kit === mode));
    }
    get("standard").hidden = mode === "relay";
  }

  function showPreview() {
    const current = context();
    preview = P.forecast(current.bay, current.entry, current.mode, current.settings, -1, true);
    const cue = feedback || modeCue[current.mode];
    if (current.mode === "relay") {
      const result = preview.state.end;
      status(preview.state.exit ? "Preview · " + routeName[result] : "Preview · Miss", preview.state.exit ? result : "miss", cue);
    } else {
      status("Preview · Before " + (current.mode === "pinball" ? "flip" : "drop"), "ready", cue);
    }
  }

  function paint() {
    stage.render({
      ...context(), state: attempt?.state, preview, replay: Boolean(replay),
      particles: attempt?.particles || [], flash: attempt?.flash,
    });
  }

  function refresh() {
    if (!attempt) showPreview();
    updateControls();
    updateHandoff();
    updateKits();
    paint();
  }

  function showBay() {
    if (window.scrollY > get("bay-name").getBoundingClientRect().top + window.scrollY - 25) {
      get("bay-name").scrollIntoView({ block: "start", behavior: reducedMotion ? "instant" : "smooth" });
    }
  }

  function reset(message = "") {
    if (frameId) cancelAnimationFrame(frameId);
    frameId = 0;
    attempt = null;
    replay = null;
    recent = null;
    feedback = message;
    refresh();
  }

  function useMode(nextMode) {
    if (kitModes.includes(nextMode)) {
      kits.add(nextMode);
      storageSet("kits", [...kits]);
    }
    mode = nextMode;
    reset();
    showBay();
  }

  function spawnCrash(attempt, x, y, color) {
    if (reducedMotion) return;
    for (let i = 0; i < 13; i++) {
      const direction = -Math.PI * (.13 + Math.random() * .80);
      const speed = 80 + Math.random() * 240;
      attempt.particles.push({
        x, y, vx: Math.cos(direction) * speed + 105, vy: Math.sin(direction) * speed,
        rot: Math.random() * 1.7, scale: i < 3 ? .44 + Math.random() * .25 : 2 + Math.random() * 5,
        duck: i < 3, ttl: .55 + Math.random() * .8, color,
      });
    }
  }

  function start() {
    if (attempt || replay) return;
    startShot(context());
  }

  function startShot(current) {
    feedback = "";
    attempt = {
      state: P.initial(current.bay, current.entry, current.settings),
      particles: [], flash: null, previousTime: 0, progress: 0, hold: 0,
    };
    status(replay ? "Playing saved shot" : "Transfer in flight", "ready", replay
      ? "The saved shot uses its recorded transfer and exit."
      : mode === "parcel" ? "Drop the parcel with the button or tap the stage." : modeCue[mode]);
    updateControls();
    frameId = requestAnimationFrame(animate);
  }

  function perform() {
    if (!attempt) { start(); return; }
    if (replay || mode === "relay" || attempt.state.end || attempt.state.action >= 0) return;
    P.act(attempt.state, mode);
    if (mode === "pinball") {
      const hit = attempt.state.paddle >= 0;
      status(hit ? "Paddle connected" : "Paddle missed", hit ? "high" : "miss",
        hit ? "The tub is heading for the second target." : "Flip while the tub is over the striped zone.");
    } else {
      status("Parcel released", "ready", "Slide the basket to catch it.");
    }
    updateControls();
  }

  function finish() {
    const state = attempt.state;
    if (state.exit && !replay) {
      const shot = P.shotFor(mode, settings, state.action);
      const branch = [...chain, shot];
      recent = { exit: state.exit, chain: branch };
      savePass(branch);
      status(routeName[state.end] + " cleared", state.end, "Carry this arrow into the next bay or try a different route.");
      attempt.flash = { x: 853, y: state.y - 5, radius: 66, word: state.end === "high" ? "BANK!" : "PASS!", color: state.end === "high" ? "#ff9cbb" : "#a8efb1", ttl: .94 };
      spawnCrash(attempt, 868, state.y + 3, "#ffe264");
    } else if (!replay) {
      status("Rewinding shot", "miss", failure[state.end]);
      attempt.flash = { x: Math.min(850, state.x), y: Math.max(105, state.y - 20), radius: 48, word: "MISS", color: "#f67542", ttl: .62 };
    } else {
      status(routeName[state.end] + " replayed", state.end, "The replay returns to your current setup.");
    }
    updateHandoff();
    updateControls();
  }

  function animate(time) {
    if (!attempt) return;
    const current = context();
    const dt = attempt.previousTime ? Math.min(.05, (time - attempt.previousTime) / 1000) : 0;
    attempt.previousTime = time;
    attempt.progress += dt;
    const state = attempt.state;
    while (attempt.progress >= P.STEP && !state.end) {
      attempt.progress -= P.STEP;
      if (replay && state.tick === replay.action) P.act(state, replay.mode);
      const was = { ducks: state.ducks, bounces: state.bounces, target: state.target, parcel: state.parcel?.result };
      P.step(state, current.bay, current.mode, current.settings);
      if (state.ducks !== was.ducks) {
        spawnCrash(attempt, state.x, state.y, "#ffc375");
        if (!reducedMotion) attempt.flash = { x: state.x + 38, y: state.y - 67, radius: 53, word: "QUACK!", color: "#ffe264", ttl: .39 };
      }
      if (state.bounces > was.bounces) spawnCrash(attempt, state.x, state.y + 25, "#e5f7df");
      if (state.target !== was.target) spawnCrash(attempt, state.x, state.y, "#ff9cbb");
      if (!replay && state.parcel?.result && state.parcel.result !== was.parcel) {
        const caught = state.parcel.result === "caught";
        status(caught ? "Parcel caught" : "Parcel spilled", caught ? "low" : "miss",
          caught ? "Delivery secured. The tub still needs an exit." : "Rewind to adjust the drop or move the basket.");
      }
      if (state.end) finish();
    }

    if (attempt.flash) attempt.flash.ttl -= dt;
    for (const p of attempt.particles) {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += dt * 470;
      p.rot += dt * 2.3;
      p.ttl -= dt;
    }
    attempt.particles = attempt.particles.filter(p => p.ttl > 0);

    if (current.mode === "pinball" && !replay && !state.end && state.action < 0) {
      const lit = P.flipReady(state);
      get("launch").classList.toggle("is-window", lit);
      if (lit !== attempt.window) {
        status(lit ? "Flip now!" : "Transfer in flight", lit ? "high" : "ready");
        attempt.window = lit;
      }
    } else if (current.mode === "parcel" && !replay && !state.end && state.action < 0) {
      const lit = Math.abs(P.dropPreview(state) - P.basketX(settings.basket)) <= 43;
      get("launch").classList.toggle("is-window", lit);
      if (lit !== attempt.window) {
        status(lit ? "Drop now!" : "Aiming the drop", lit ? "low" : "ready");
        attempt.window = lit;
      }
    }

    if (state.end) {
      attempt.hold += dt;
      if (replay && attempt.hold >= .95) {
        const restore = replay.restore;
        replay = null;
        attempt = restore;
        if (restore) status(routeName[restore.state.end] + " cleared", restore.state.end, "Carry this arrow into the next bay or try a different route.");
        refresh();
        return;
      }
      if (!state.exit && attempt.hold > .61) {
        reset(failure[state.end]);
        return;
      }
      if (state.exit && attempt.hold > 1.45) {
        frameId = 0;
        paint();
        return;
      }
    }
    paint();
    frameId = requestAnimationFrame(animate);
  }

  function savePass(branch) {
    const code = P.encode(branch);
    book = [code, ...book.filter(item => item !== code)].slice(0, 8);
    storageSet("book", book);
    renderBook();
  }

  function loadChain(decoded, fromFriend) {
    chain = decoded.chain;
    entry = decoded.entry;
    mode = "relay";
    Object.assign(settings, P.DEFAULT_SETTINGS);
    const last = decoded.history[decoded.history.length - 1];
    if (fromFriend) savePass(chain);
    reset(fromFriend ? routeName[entry.route] + " pass loaded. Take it into the next gate." : "");
    if (chain.length === P.MAX_CHAIN) {
      chain = chain.slice(0, -1);
      entry = last.entry;
      mode = last.mode;
      Object.assign(settings, last.settings);
      recent = { chain: decoded.chain, exit: decoded.entry };
      attempt = { state: last.result, particles: [], flash: null };
      updateHandoff();
      updateControls();
      updateKits();
      status("Final gate cleared", last.result.end, "This chain has all 20 shots. Replay it, share it or start a new chain.");
      paint();
    }
    showBay();
  }

  function share(branch) {
    const code = P.encode(branch);
    const hosted = location.protocol === "https:" || location.protocol === "http:";
    const value = hosted ? location.origin + location.pathname + "#pass=" + code : code;
    get("share-box").hidden = false;
    get("share-label").textContent = hosted ? "Your friend link" : "Your pass code";
    get("share-code").value = value;
    get("share-status").textContent = hosted ? "The link carries the shot and its next opening arrow."
      : "Send this code to someone who can open this trial.";
    get("share-code").focus();
    get("share-code").select();
  }

  function loadInput(raw, hash = false) {
    const decoded = P.decode(raw);
    if (!decoded) {
      get("share-status").textContent = "That pass code couldn’t be replayed. Check that you copied the whole code.";
      if (hash) {
        feedback = "This link couldn’t be replayed. The starter shot is ready.";
        if (!attempt) showPreview();
      }
      return;
    }
    loadChain(decoded, true);
    get("share-status").textContent = routeName[entry.route] + " pass loaded.";
  }

  function replayPass(decoded) {
    if (attempt && !attempt.state.end) return;
    if (frameId) cancelAnimationFrame(frameId);
    const shot = decoded.history[decoded.history.length - 1];
    const depth = decoded.chain.length - 1;
    replay = { ...shot, depth, bay: P.bayAt(depth), restore: attempt };
    showBay();
    startShot(replay);
    updateHandoff();
  }

  function renderBook() {
    get("empty-book").hidden = book.length > 0;
    const list = get("book");
    list.replaceChildren();
    for (const code of book) {
      const decoded = P.decode(code);
      const item = document.createElement("li");
      const name = document.createElement("strong");
      name.textContent = routeName[decoded.entry.route] + " · " + decoded.chain.length + (decoded.chain.length === 1 ? " shot" : " shots");
      item.append(name);
      for (const [label, action] of [["Play", () => loadChain(decoded, true)], ["Replay", () => replayPass(decoded)], ["Share", () => share(decoded.chain)]]) {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "button quiet";
        button.textContent = label;
        button.setAttribute("aria-label", label + " " + name.textContent);
        button.addEventListener("click", action);
        item.append(button);
      }
      list.append(item);
    }
  }

  for (const control of ["scrub", "rail", "basket"]) {
    get(control).addEventListener("input", event => {
      settings[control] = Number(event.target.value);
      feedback = "";
      if (!attempt) showPreview();
      get(control + "-value").textContent = settings[control] + "%";
      paint();
    });
  }

  const worldPoint = event => {
    const r = canvas.getBoundingClientRect();
    return { x: (event.clientX - r.left) / r.width * 1000, y: (event.clientY - r.top) / r.height * 456 };
  };
  function nearestScrub(point) {
    let closest = { value: 0, dist: Infinity };
    for (let value = 0; value <= 100; value++) {
      const ball = P.angles(entry, value);
      const dist = Math.hypot(point.x - ball.x, point.y - ball.y);
      if (dist < closest.dist) closest = { value, dist };
    }
    return closest;
  }
  function setByPointer(type, point) {
    const value = type === "scrub" ? nearestScrub(point).value
      : type === "rail" ? Math.round((point.x - P.railX(0)) / 2.47)
        : Math.round((point.x - P.basketX(0)) / 4.15);
    settings[type] = P.clamp(value, 0, 100);
    feedback = "";
    if (!attempt) showPreview();
    updateControls();
    paint();
  }

  canvas.addEventListener("pointerdown", event => {
    if (replay || event.button !== 0 || pointer) return;
    const point = worldPoint(event);
    const bay = P.bayAt(chain.length);
    const atTub = Math.abs(point.x - P.railX(settings.rail)) < 77 && Math.abs(point.y - bay.railY) < 55;
    const onBasket = mode === "parcel" && point.y >= 340 && Math.abs(point.x - P.basketX(settings.basket)) <= 60 && !attempt?.state.parcel?.result;
    const onRail = Math.abs(point.y - (bay.railY + 42)) < 22 && point.x >= 109 && point.x <= 493;
    const onTrail = !attempt && nearestScrub(point).dist < 48;
    const type = onBasket ? "basket" : attempt ? "action" : atTub ? "tub" : onRail ? "rail" : onTrail ? "scrub" : "";
    if (!type) return;
    pointer = { type, point, id: event.pointerId, moved: false };
    canvas.setPointerCapture(event.pointerId);
    if (type === "scrub" || type === "rail" || type === "basket") setByPointer(type, point);
  });
  canvas.addEventListener("pointermove", event => {
    if (!pointer || event.pointerId !== pointer.id) return;
    const point = worldPoint(event);
    pointer.moved ||= Math.hypot(point.x - pointer.point.x, point.y - pointer.point.y) > 10;
    if (["scrub", "rail", "basket"].includes(pointer.type)) setByPointer(pointer.type, point);
    else if (pointer.type === "tub" && pointer.moved) setByPointer("rail", point);
  });
  canvas.addEventListener("pointerup", event => {
    if (!pointer || event.pointerId !== pointer.id) return;
    if (pointer.type === "tub" && !pointer.moved) start();
    if (pointer.type === "action" && !pointer.moved) perform();
    pointer = null;
  });
  canvas.addEventListener("pointercancel", () => { pointer = null; });
  canvas.addEventListener("lostpointercapture", () => { pointer = null; });

  get("launch").addEventListener("click", perform);
  get("retry").addEventListener("click", () => reset());
  get("next").addEventListener("click", () => {
    if (!recent) return;
    if (recent.chain.length === P.MAX_CHAIN) { fresh(); return; }
    loadChain({ chain: recent.chain, entry: recent.exit, history: [] }, false);
  });
  get("invite").addEventListener("click", () => { if (recent) share(recent.chain); });
  get("load").addEventListener("click", () => loadInput(get("friend-code").value));
  get("friend-code").addEventListener("keydown", event => { if (event.key === "Enter") loadInput(event.target.value); });
  get("copy").addEventListener("click", async () => {
    const input = get("share-code");
    input.focus();
    input.select();
    try {
      if (navigator.clipboard?.writeText) await navigator.clipboard.writeText(input.value);
      else if (!document.execCommand("copy")) throw new Error("Clipboard unavailable");
      get("share-status").textContent = "Pass copied.";
    } catch {
      get("share-status").textContent = "Your pass is selected. Copy it with your device’s copy command.";
    }
  });
  for (const kit of kitModes) get(kit).addEventListener("click", () => useMode(kit));
  get("standard").addEventListener("click", () => useMode("relay"));
  get("order").addEventListener("click", () => { settings.order = 1 - settings.order; refresh(); });

  function fresh() {
    chain = [];
    entry = { ...P.START };
    mode = "relay";
    Object.assign(settings, P.DEFAULT_SETTINGS);
    if (location.hash.startsWith("#pass=")) history.replaceState(null, "", location.href.split("#")[0]);
    reset();
    showBay();
  }
  get("fresh").addEventListener("click", fresh);
  window.addEventListener("hashchange", () => {
    if (location.hash.startsWith("#pass=")) loadInput(location.hash, true);
  });
  document.addEventListener("keydown", event => {
    if (event.repeat || event.altKey || event.ctrlKey || event.metaKey || event.target.matches("input, textarea, button, a")) return;
    if (event.code === "Space") { event.preventDefault(); perform(); }
    if (event.code === "KeyR") reset();
  });
  new ResizeObserver(paint).observe(canvas);

  kitCards(get("pinball-art"), get("parcel-art"));
  renderBook();
  reset();
  if (location.hash.startsWith("#pass=")) loadInput(location.hash, true);
})();

