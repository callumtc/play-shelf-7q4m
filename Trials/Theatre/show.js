'use strict';

(() => {
  const game = TheatreThrow;
  const select = id => document.getElementById(id);
  const art = TheatreArt.create(select('stage'));
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const tab = select('tab');
  const retry = select('retry');
  const replay = select('replay');
  const invite = select('invite');
  const stamp = select('stage-stamp');
  const face = select('face-kit');
  const trunk = select('trunk-kit');
  const umbrella = select('umbrella');
  const chicken = select('chicken');
  const dialog = select('share-dialog');
  const codeInput = select('share-code');
  const shareAction = select('share-action');
  const shareLink = select('share-link');
  const shareFeedback = select('share-feedback');
  const names = ['Gus', 'Dot'];
  const propNames = {cake: 'the cake', shoe: 'the boot', chicken: 'the chicken'};
  const storedProps = 'pull-the-tab-props-1';

  let shots = [];
  let history = game.takeState(shots);
  let importedCount = 0;
  let phase = 'ready';
  let flight = null;
  let playback = null;
  let pointer = null;
  let aimed = null;
  let stampUntil = 0;
  let notice = '';
  let kit = {quick: false, trunk: 0, umbrella: false};
  let badges = readBadges();
  let sharing = false;
  let audio = null;

  function readBadges() {
    try {
      const input = JSON.parse(localStorage.getItem(storedProps));
      return {umbrella: input?.umbrella === true, chicken: input?.chicken === true};
    } catch {
      return {umbrella: false, chicken: false};
    }
  }

  function keepBadges() {
    const change = (!badges.umbrella && history.earnedUmbrella) || (!badges.chicken && history.earnedChicken);
    if (!change) return '';
    const newProp = !badges.umbrella && history.earnedUmbrella ? 'Umbrella earned' : 'Rubber chicken earned';
    badges.umbrella ||= history.earnedUmbrella;
    badges.chicken ||= history.earnedChicken;
    try { localStorage.setItem(storedProps, JSON.stringify(badges)); } catch { /* Plays in memory. */ }
    return newProp;
  }

  function update() {
    const live = phase === 'ready';
    const busy = phase === 'flying' || phase === 'replaying';
    const current = shots.length % 2;
    let cue = names[current] + ' has ' + propNames[history.prop];
    let hint = 'Tap to pass. Drag down to bank off the bell.';
    let label = 'Pull the tab';

    if (phase === 'flying') {
      cue = names[flight.turn % 2] + ' lets it fly';
      hint = 'One throw per turn.';
      label = 'In flight';
    } else if (phase === 'miss') {
      cue = flight.shot.prop === 'cake' ? 'Splat!' : 'Dropped it!';
      hint = 'Retry this throw from the same tray.';
      label = 'Try again';
    } else if (phase === 'complete') {
      cue = 'Take complete';
      hint = 'Replay the act or start fresh.';
      label = 'New take';
    } else if (phase === 'replaying') {
      cue = 'Replaying throw ' + (flight.turn + 1);
      hint = 'Watch where the next part begins.';
      label = 'Replaying';
    } else if (phase === 'handoff') {
      cue = names[current] + ' caught ' + propNames[history.prop];
      hint = 'Take the next tab and change the ending.';
      label = 'Take over';
    } else if (shots.length > 0) {
      hint = 'Throw it back, or invite a friend to take this tab.';
    }
    select('cue').textContent = cue;
    select('hint').textContent = notice || hint;
    select('tab-label').textContent = label;
    tab.classList.toggle('action-mode', !live);
    tab.disabled = busy;
    tab.querySelector('.pull-arrow').textContent = live ? '↓' : '↗';
    retry.disabled = busy || (phase !== 'miss' && shots.length <= importedCount);
    replay.disabled = busy || shots.length === 0;
    invite.disabled = busy || phase === 'miss' || shots.length === 0 || shots.length >= 3;
    for (const slot of document.querySelectorAll('[data-turn]')) {
      const turn = Number(slot.dataset.turn);
      const filled = shots[turn];
      const active = turn === (phase === 'replaying' ? flight.turn : shots.length);
      slot.classList.toggle('current', active);
      slot.classList.toggle('caught', Boolean(filled));
      slot.classList.toggle('banked', Boolean(filled && game.simulate(filled, turn).banked));
      slot.textContent = filled ? '✓' : String(turn + 1);
      slot.setAttribute('aria-label', filled
        ? 'Throw ' + (turn + 1) + ' caught by ' + (filled.guest ? 'a guest' : 'the lead player')
        : 'Throw ' + (turn + 1));
      if (active) slot.setAttribute('aria-current', 'step');
      else slot.removeAttribute('aria-current');
    }

    face.disabled = !live;
    face.setAttribute('aria-pressed', kit.quick);
    trunk.disabled = !live;
    trunk.setAttribute('aria-pressed', Boolean(kit.trunk));
    select('trunk-caption').textContent = kit.trunk
      ? 'Ready to spring out a ' + (kit.trunk === 1 ? 'boot.' : 'rubber chicken.')
      : 'The next catch springs a new prop onto the tray.';
    umbrella.disabled = !badges.umbrella || !live;
    umbrella.setAttribute('aria-pressed', kit.umbrella);
    select('umbrella-caption').textContent = badges.umbrella
      ? 'Flip the prop on the next catch.'
      : 'Bank off the bell and bank it back.';
    chicken.disabled = !badges.chicken || !live;
    chicken.setAttribute('aria-pressed', kit.trunk === 2);
    select('chicken-caption').textContent = badges.chicken
      ? 'Load it into the Prop Trunk.'
      : 'Finish a take with three catches.';
  }

  function audioReady() {
    try {
      audio ||= new AudioContext();
      if (audio.state === 'suspended') audio.resume().catch(() => {});
    } catch { /* Impact remains visible on the stage. */ }
  }

  function sound(event) {
    if (!audio || audio.state !== 'running') return;
    const now = audio.currentTime;
    const bell = event === 'bell';
    const splat = event === 'miss';
    const frequencies = bell ? [760, 1382, 2180] : [splat ? 180 : 285];
    frequencies.forEach((frequency, index) => {
      const oscillator = audio.createOscillator();
      const envelope = audio.createGain();
      oscillator.frequency.setValueAtTime(frequency, now);
      if (!bell) oscillator.frequency.exponentialRampToValueAtTime(frequency * .53, now + .1);
      oscillator.type = splat ? 'triangle' : 'sine';
      envelope.gain.setValueAtTime(.0001, now);
      envelope.gain.exponentialRampToValueAtTime(bell ? .036 / (index + 1) : .045, now + .013);
      envelope.gain.exponentialRampToValueAtTime(.0001, now + (bell ? .36 : .15));
      oscillator.connect(envelope);
      envelope.connect(audio.destination);
      oscillator.start();
      oscillator.stop(now + (bell ? .37 : .16));
    });
  }

  function stageStamp(message, duration, time = performance.now()) {
    stamp.textContent = message;
    stamp.classList.toggle('visible', Boolean(message));
    stampUntil = message ? time + duration : 0;
  }

  function clearAim() {
    pointer = null;
    aimed = null;
    tab.classList.remove('is-aiming');
    tab.style.removeProperty('--pull-offset');
  }

  function preview(power) {
    aimed = {power, result: game.simulate({power}, shots.length)};
    tab.classList.add('is-aiming');
    tab.style.setProperty('--pull-offset', (power * .06) + 'px');
    const hint = select('hint');
    hint.textContent = aimed.result.banked
      ? 'Bell bank · release to fling'
      : 'Release to fling';
  }

  function start(shot, turn, prior, time) {
    flight = {
      turn, prior,
      shot: {...shot, prop: prior.prop},
      result: game.simulate(shot, turn),
      start: time,
      struck: false,
      landed: false,
      frozen: null
    };
  }

  function send(power) {
    const shot = {power, ...kit, guest: importedCount > 0};
    phase = 'flying';
    clearAim();
    notice = '';
    stageStamp('', 0);
    audioReady();
    start(shot, shots.length, history, performance.now());
    update();
  }

  function retryTurn() {
    if (phase !== 'miss' && shots.length <= importedCount) return;
    if (phase !== 'miss') {
      const last = shots.pop();
      kit = {quick: last.quick, trunk: last.trunk, umbrella: last.umbrella};
    }
    history = game.takeState(shots);
    phase = 'ready';
    flight = null;
    notice = '';
    clearAim();
    stageStamp('', 0);
    update();
  }

  function newTake() {
    shots = [];
    history = game.takeState(shots);
    phase = 'ready';
    importedCount = 0;
    flight = null;
    kit = {quick: false, trunk: 0, umbrella: false};
    notice = '';
    clearAim();
    stageStamp('', 0);
    if (location.hash.startsWith('#take=')) {
      const url = new URL(location.href);
      url.hash = '';
      try { window.history.replaceState(null, '', url.href); } catch { /* Local file origins vary. */ }
    }
    update();
  }

  function takeover() {
    phase = 'ready';
    flight = null;
    notice = '';
    stageStamp('', 0);
    update();
  }

  function tabAction() {
    if (phase === 'ready') send(aimed?.power || 0);
    else if (phase === 'miss') retryTurn();
    else if (phase === 'handoff') takeover();
    else if (phase === 'complete') newTake();
  }

  tab.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0 || tab.disabled) return;
    pointer = {id: event.pointerId, y: event.clientY, power: 0};
    tab.setPointerCapture(event.pointerId);
  });

  tab.addEventListener('pointermove', event => {
    if (pointer?.id !== event.pointerId || phase !== 'ready') return;
    const delta = event.clientY - pointer.y;
    pointer.power = Math.abs(delta) > 4 ? Math.round(Math.max(-100, Math.min(100, delta * 100 / 62))) : 0;
    preview(pointer.power);
  });

  tab.addEventListener('pointerup', event => {
    if (pointer?.id !== event.pointerId) return;
    const {power} = pointer;
    clearAim();
    if (phase === 'ready') send(power);
    else tabAction();
  });

  function cancelPointer(event) {
    if (pointer?.id !== event.pointerId) return;
    clearAim();
    update();
  }

  tab.addEventListener('pointercancel', cancelPointer);
  tab.addEventListener('lostpointercapture', cancelPointer);
  tab.addEventListener('click', event => {
    if (event.detail === 0) tabAction();
  });
  tab.addEventListener('keydown', event => {
    if (phase !== 'ready' || !['ArrowUp', 'ArrowDown', 'Escape'].includes(event.key)) return;
    event.preventDefault();
    if (event.key === 'Escape') {
      clearAim();
      update();
      return;
    }
    const delta = event.key === 'ArrowUp' ? 10 : -10;
    const power = Math.max(-100, Math.min(100, (aimed?.power || 0) + delta));
    preview(power);
  });

  retry.addEventListener('click', retryTurn);
  face.addEventListener('click', () => {
    kit.quick = !kit.quick;
    update();
  });
  trunk.addEventListener('click', () => {
    kit.trunk = kit.trunk ? 0 : 1;
    update();
  });
  umbrella.addEventListener('click', () => {
    kit.umbrella = !kit.umbrella;
    update();
  });
  chicken.addEventListener('click', () => {
    kit.trunk = kit.trunk === 2 ? 0 : 2;
    update();
  });

  function startPlayback(records, joining, now = performance.now()) {
    const previous = {phase, flight, notice};
    if (joining) {
      shots = records;
      history = game.takeState(shots);
      importedCount = shots.length;
      kit = {quick: false, trunk: 0, umbrella: false};
    }
    phase = 'replaying';
    notice = '';
    playback = {records, joining, previous};
    clearAim();
    stageStamp('', 0);
    start(records[0], 0, game.takeState([]), now);
    update();
  }

  replay.addEventListener('click', () => {
    audioReady();
    startPlayback(shots, false);
  });

  function finishPlayback(time) {
    const {records, joining, previous} = playback;
    const next = flight.turn + 1;
    if (next < records.length) {
      stageStamp('', 0);
      start(records[next], next, game.takeState(records.slice(0, next)), time);
      update();
      return;
    }
    playback = null;
    if (joining) {
      phase = 'handoff';
      flight.frozen = flight.result.time + .9;
      stageStamp('Your turn!', 1150, time);
    } else {
      phase = previous.phase;
      flight = previous.flight;
      notice = previous.notice;
      if (phase === 'miss') stageStamp(flight.shot.prop === 'cake' ? 'Splat!' : 'Oops!', Infinity, time);
      else stageStamp('Encore!', 720, time);
    }
    update();
  }

  function finishThrow(time) {
    const {shot, result} = flight;
    if (result.caught) {
      const {prop, ...entry} = shot;
      shots.push(entry);
      history = game.takeState(shots);
      phase = shots.length === 3 ? 'complete' : 'ready';
      kit = {quick: false, trunk: 0, umbrella: false};
      notice = keepBadges();
      if (phase === 'ready') flight = null;
      else flight.frozen = result.time + .88;
      stageStamp(phase === 'complete' ? 'Bravo!' : result.banked ? 'Bell bank!' : 'Caught!', 740, time);
    } else {
      phase = 'miss';
      flight.frozen = result.time + .88;
      stageStamp(shot.prop === 'cake' ? 'Splat!' : 'Oops!', Infinity, time);
    }
    update();
  }

  function tick(time) {
    if (stampUntil && time >= stampUntil) stageStamp('', 0);
    let age = flight ? (flight.frozen ?? Math.max(0, (time - flight.start) / 1000)) : 0;
    if (flight && (phase === 'flying' || phase === 'replaying')) {
      const {result} = flight;
      if (result.bell && !flight.struck && age >= result.bell.time) {
        flight.struck = true;
        sound('bell');
      }
      if (!flight.landed && age >= result.time) {
        flight.landed = true;
        sound(result.caught ? 'catch' : 'miss');
      }
      const pause = flight.shot.quick || flight.shot.trunk || flight.shot.umbrella ? .85 : .57;
      if (age > result.time + pause) {
        if (phase === 'replaying') finishPlayback(time);
        else finishThrow(time);
        age = flight ? (flight.frozen ?? Math.max(0, (time - flight.start) / 1000)) : 0;
      }
    }
    art.draw({
      now: time / 1000,
      turn: flight?.turn ?? shots.length,
      age,
      history: flight?.prior ?? history,
      flight: flight?.result,
      aimed,
      shot: flight?.shot,
      kit,
      reduceMotion: reduceMotion.matches
    });
    requestAnimationFrame(tick);
  }

  function openDialog(outgoing) {
    sharing = outgoing;
    const code = outgoing ? game.encode(shots) : '';
    select('share-title').textContent = outgoing ? 'Pass this take' : 'Open a take';
    select('share-caption').textContent = outgoing
      ? 'Give a friend the code. They can open it here and take the next tab.'
      : 'Paste a take code or invitation link.';
    codeInput.readOnly = outgoing;
    codeInput.value = code || '';
    shareAction.textContent = outgoing ? 'Copy code' : 'Play take';
    shareLink.hidden = !outgoing || !/^https?:$/.test(location.protocol);
    shareFeedback.textContent = '';
    dialog.showModal();
    codeInput.focus();
    if (outgoing) codeInput.select();
  }

  invite.addEventListener('click', () => openDialog(true));
  select('open-act').addEventListener('click', () => openDialog(false));

  async function copy(value, copiedMessage) {
    try {
      await navigator.clipboard.writeText(value);
      shareFeedback.textContent = copiedMessage;
    } catch {
      codeInput.focus();
      codeInput.select();
      shareFeedback.textContent = 'Select and copy the text.';
    }
  }

  function importCode(value) {
    const records = game.decode(value);
    if (!records) return false;
    const url = new URL(location.href);
    url.hash = 'take=' + game.encode(records);
    try { window.history.replaceState(null, '', url.href); } catch { /* The take still plays offline. */ }
    startPlayback(records, true);
    return true;
  }

  shareAction.addEventListener('click', () => {
    if (sharing) {
      copy(game.encode(shots), 'Code copied.');
      return;
    }
    audioReady();
    if (importCode(codeInput.value)) dialog.close();
    else shareFeedback.textContent = 'This take code is invalid. Check it and try again.';
  });

  shareLink.addEventListener('click', () => {
    const url = new URL(location.href);
    url.hash = 'take=' + game.encode(shots);
    codeInput.value = url.href;
    copy(url.href, 'Invitation link copied.');
  });

  codeInput.addEventListener('keydown', event => {
    if (event.key !== 'Enter' || sharing) return;
    event.preventDefault();
    shareAction.click();
  });

  function readHash() {
    if (!location.hash.startsWith('#take=')) return;
    if (!importCode(location.hash)) {
      notice = 'That invitation is invalid. You can still play a fresh take.';
      update();
    }
  }

  window.addEventListener('hashchange', readHash);
  update();
  readHash();
  requestAnimationFrame(tick);
})();
