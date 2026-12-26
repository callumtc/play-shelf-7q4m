(() => {
  "use strict";

  const STEP = 1 / 120;
  const GRAVITY = 370;
  const GATE_X = 947;
  const FLOOR = 382;
  const CEILING = 76;
  const MAX_STEPS = 620;
  const MAX_CHAIN = 20;
  const BAYS = [
    { name: "Duckworks", railY: 331, rampX: 624, rampY: 319, high: [86, 272], low: [371, 405] },
    { name: "The Loft", railY: 270, rampX: 585, rampY: 369, high: [87, 245], low: [345, 405] },
    { name: "Split Level", railY: 302, rampX: 649, rampY: 350, high: [106, 293], low: [350, 405] },
  ];
  const MODES = ["relay", "pinball", "parcel"];
  const MODE_NAMES = { relay: "Stunt relay", pinball: "Pinball Crew", parcel: "Parcel Crew" };
  const START = { vx: 510, vy: -199, y: 132, route: "starter" };
  const DEFAULT_SETTINGS = { scrub: 62, rail: 39, basket: 47, order: 0 };

  const clamp = (x, min, max) => Math.max(min, Math.min(max, x));
  const bayAt = depth => BAYS[depth % BAYS.length];
  const railX = rail => 181 + rail * 2.47;
  const basketX = basket => 460 + basket * 4.15;
  const angles = (entry, scrub) => {
    const time = scrub * 0.0068;
    return {
      x: 59 + entry.vx * time,
      y: entry.y + entry.vy * time + GRAVITY * time * time / 2,
      vx: entry.vx,
      vy: entry.vy + GRAVITY * time,
    };
  };
  const initial = (bay, entry, settings) => {
    const velocity = angles(entry, settings.scrub);
    return {
      x: railX(settings.rail), y: bay.railY, vx: velocity.vx, vy: velocity.vy,
      tick: 0, bounces: 0, ducks: 0, target: 0, parcel: null,
      action: -1, paddle: -1, end: "", exit: null,
    };
  };
  const targets = order => order
    ? [{ x: 489, y: 347, id: 2 }, { x: 797, y: 227, id: 1 }]
    : [{ x: 520, y: 342, id: 1 }, { x: 782, y: 231, id: 2 }];
  const flipReady = state => state.x >= 532 && state.x <= 668 && state.y >= 225 && state.action < 0;

  function createParcel(state) {
    return { x: state.x, y: state.y + 6, vx: state.vx * 0.58, vy: Math.max(-145, state.vy), result: "", tick: -1 };
  }

  function moveParcel(parcel) {
    parcel.x += parcel.vx * STEP;
    parcel.y += parcel.vy * STEP;
    parcel.vy += GRAVITY * STEP;
  }

  function dropPreview(state) {
    const parcel = state.parcel ? { ...state.parcel } : createParcel(state);
    while (parcel.y < 367) moveParcel(parcel);
    return parcel.x;
  }

  function act(state, mode) {
    if (state.action >= 0 || mode === "relay" || state.end) return;
    if (mode === "pinball") {
      if (flipReady(state)) {
        state.vx *= 0.91;
        state.vy = -360 + clamp(state.vy, -85, 85) * 0.21;
        state.paddle = state.tick;
      }
    } else {
      state.parcel = createParcel(state);
    }
    state.action = state.tick;
  }

  function finish(state, bay, mode) {
    const route = state.y >= bay.high[0] && state.y <= bay.high[1] && state.vy < 0 ? "high"
      : state.y >= bay.low[0] && state.y <= bay.low[1] ? "low" : "";
    if (!route) { state.end = "gate"; return; }
    if (mode === "pinball" && state.target !== 2) { state.end = "targets"; return; }
    if (mode === "parcel" && state.parcel?.result !== "caught") { state.end = "parcel"; return; }

    state.end = route;
    // The next bay’s chute shifts entry height and preserves the actual gate velocity.
    const entryY = route === "low" ? 156 : 151;
    const gate = route === "low" ? bay.low : bay.high;
    state.exit = { vx: state.vx, vy: state.vy, y: entryY + (state.y - gate[0]) * 0.09, gateY: state.y, route };
  }

  function step(state, bay, mode, settings) {
    if (state.end) return;
    const oldX = state.x;
    const oldY = state.y;
    state.tick++;
    state.vy += GRAVITY * STEP;
    state.x += state.vx * STEP;
    state.y += state.vy * STEP;
    if (state.y > FLOOR) {
      state.y = FLOOR;
      if (state.vy > 29) {
        state.vy *= -0.43;
        state.vx *= 0.994;
        state.bounces++;
      } else {
        state.vy = 0;
      }
    } else if (state.y < CEILING) {
      state.y = CEILING;
      state.vy *= -0.68;
      state.vx *= 0.96;
      state.bounces++;
    }

    if (mode === "relay" && state.x >= bay.rampX && state.x <= bay.rampX + 136) {
      const slope = 0.43;
      const rampY = x => bay.rampY - (x - bay.rampX) * slope;
      if (oldY <= rampY(oldX) && state.y >= rampY(state.x)) {
        const normal = Math.hypot(1, slope);
        const nx = -slope / normal;
        const ny = -1 / normal;
        const scale = 1.84 * (state.vx * nx + state.vy * ny);
        state.vx = Math.max(455, state.vx - scale * nx);
        state.vy = clamp(state.vy - scale * ny - 35, -355, -275);
        state.y = rampY(state.x) - 1;
        state.bounces++;
      }
    }

    if (state.x >= 485 && state.x <= 606 && state.y > 321) {
      const crate = clamp(Math.floor((state.x - 485) / 40), 0, 2);
      const bit = 1 << crate;
      if (!(state.ducks & bit)) {
        state.ducks |= bit;
        state.vx *= 0.994;
      }
    }

    if (mode === "pinball" && state.target < 2) {
      const target = targets(settings.order)[state.target];
      if (Math.abs(state.x - target.x) < 39 && Math.abs(state.y - target.y) < 42) state.target++;
    }

    const parcel = state.parcel;
    if (parcel && !parcel.result) {
      moveParcel(parcel);
      if (parcel.y >= 367) {
        parcel.result = Math.abs(parcel.x - basketX(settings.basket)) <= 43 ? "caught" : "spilled";
        parcel.tick = state.tick;
      }
    }

    if (state.x >= GATE_X) {
      const fraction = (GATE_X - oldX) / (state.x - oldX);
      state.x = GATE_X;
      state.y = oldY + (state.y - oldY) * fraction;
      finish(state, bay, mode);
    } else if (state.tick >= MAX_STEPS || state.vx < 42) {
      state.end = "stall";
    }
  }

  function forecast(bay, entry, mode, settings, actionTick = -1, collect = false) {
    const state = initial(bay, entry, settings);
    const points = [];
    while (!state.end) {
      if (state.tick === actionTick) act(state, mode);
      step(state, bay, mode, settings);
      if (collect && (state.tick % 5 === 0 || state.end)) {
        points.push({ x: state.x, y: state.y, bounces: state.bounces });
      }
    }
    return { state, points };
  }

  function shotFor(mode, settings, action) {
    return [MODES.indexOf(mode), settings.scrub, settings.rail, settings.basket, settings.order, action];
  }

  function readShot(shot) {
    if (!Array.isArray(shot) || shot.length !== 6 || !shot.every(Number.isInteger)) return null;
    const [index, scrub, rail, basket, order, action] = shot;
    const mode = MODES[index];
    if (!mode || scrub < 0 || scrub > 100 || rail < 0 || rail > 100 ||
        basket < 0 || basket > 100 || order < 0 || order > 1 || action < -1 || action >= MAX_STEPS ||
        (mode === "relay" && action !== -1) || (mode !== "relay" && action < 0)) return null;
    return { mode, settings: { scrub, rail, basket, order }, action };
  }

  function validate(chain) {
    if (!Array.isArray(chain) || !chain.length || chain.length > MAX_CHAIN) return null;
    let entry = { ...START };
    const history = [];
    for (let depth = 0; depth < chain.length; depth++) {
      const shot = readShot(chain[depth]);
      if (!shot) return null;
      const result = forecast(bayAt(depth), entry, shot.mode, shot.settings, shot.action).state;
      if (!result.exit) return null;
      history.push({ entry, result, ...shot });
      entry = result.exit;
    }
    return { entry, history };
  }

  function encode(chain) {
    return "PTC1." + btoa(JSON.stringify(chain)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  }

  function decode(code) {
    const input = code.trim();
    const token = input.includes("#pass=") ? input.slice(input.lastIndexOf("#pass=") + 6) : input;
    if (!/^PTC1\.[A-Za-z0-9_-]{8,1600}$/.test(token)) return null;
    try {
      const chain = JSON.parse(atob(token.slice(5).replace(/-/g, "+").replace(/_/g, "/")));
      const verified = validate(chain);
      return verified ? { chain, ...verified } : null;
    } catch {
      return null;
    }
  }

  const api = {
    STEP, GRAVITY, GATE_X, FLOOR, CEILING, MAX_CHAIN, BAYS, MODE_NAMES, START, DEFAULT_SETTINGS,
    clamp, bayAt, railX, basketX, angles, initial, targets, flipReady, dropPreview, act, step, forecast, shotFor, readShot,
    validate, encode, decode,
  };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else window.PassPhysics = api;
})();

