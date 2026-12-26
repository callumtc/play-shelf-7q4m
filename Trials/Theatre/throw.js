'use strict';

globalThis.TheatreThrow = (() => {
  const width = 760;
  const height = 420;
  const trayY = 282;
  const bellY = 145;
  const leftTray = 185;
  const rightTray = width - leftTray;
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';

  function simulate(shot, turn) {
    const direction = turn % 2 === 0 ? 1 : -1;
    const target = direction === 1 ? rightTray : leftTray;
    const power = shot.power / 100;
    const acceleration = 620;
    const step = 1 / 120;
    let x = direction === 1 ? leftTray : rightTray;
    let y = trayY;
    let vx = direction * (350 + 110 * power);
    let vy = -345 - 137 * power - Math.max(0, power - .86) * 460;
    let time = 0;
    let bell = null;
    let caught = false;
    const points = [{x, y, time}];

    while (time < 3) {
      let nextX = x + vx * step;
      let nextY = y + vy * step + acceleration * step * step * .5;
      let arrived = false;
      if (bell === null && y > bellY && nextY <= bellY) {
        const fraction = (y - bellY) / (y - nextY);
        const contact = x + fraction * (nextX - x);
        if (Math.abs(contact - width / 2) <= 29) {
          bell = {x: contact, y: bellY, time: time + step * fraction};
          points.push(bell);
          vx *= .88;
          vy = 106 + (contact - width / 2) * direction * .26;
          nextX = contact + vx * step * (1 - fraction);
          nextY = bellY + vy * step * (1 - fraction);
        }
      }
      if (y < trayY && nextY >= trayY && vy > 0) {
        const fraction = (trayY - y) / (nextY - y);
        const contact = x + fraction * (nextX - x);
        caught = Math.abs(contact - target) <= 29;
        if (caught) {
          time += step * fraction;
          x = contact;
          y = trayY;
          arrived = true;
        }
      }
      if (!arrived) {
        time += step;
        x = Math.min(width - 46, Math.max(46, nextX));
        y = Math.min(357, nextY);
      }
      points.push({x, y, time});
      if (arrived || x === 46 || x === width - 46 || y === 357) break;
      vy += acceleration * step;
    }
    return {points, x, y, time, bell, banked: bell !== null, caught, direction};
  }

  function takeState(shots) {
    let prop = 'cake';
    let cakeUp = true;
    let catches = 0;
    let streak = 0;
    let earnedUmbrella = false;
    const faces = [false, false];
    for (const [turn, shot] of shots.entries()) {
      const flight = simulate(shot, turn);
      if (!flight.caught) break;
      catches++;
      streak = flight.banked ? streak + 1 : 0;
      if (flight.banked) cakeUp = !cakeUp;
      if (shot.umbrella) cakeUp = !cakeUp;
      if (prop === 'cake' && cakeUp && streak === 2) earnedUmbrella = true;
      if (shot.quick) faces[(turn + 1) % 2] = !faces[(turn + 1) % 2];
      if (shot.trunk) {
        prop = shot.trunk === 1 ? 'shoe' : 'chicken';
        cakeUp = true;
      }
    }
    return {prop, cakeUp, faces, earnedUmbrella, earnedChicken: catches === 3};
  }

  function integer(value, digits) {
    let out = '';
    for (let digit = 0; digit < digits; digit++) {
      out = alphabet[value % 64] + out;
      value = Math.floor(value / 64);
    }
    return out;
  }

  function number(chars) {
    let value = 0;
    for (const char of chars) value = value * 64 + alphabet.indexOf(char);
    return value;
  }

  function checksum(chars) {
    let value = 491;
    for (const char of chars) value = (value * 41 + alphabet.indexOf(char)) % 4093;
    return integer(value, 2);
  }

  function valid(shot, turn) {
    return shot && Number.isInteger(shot.power) && Math.abs(shot.power) <= 100 &&
      Number.isInteger(shot.trunk) && shot.trunk >= 0 && shot.trunk <= 2 &&
      ['quick', 'umbrella', 'guest'].every(key => typeof shot[key] === 'boolean') &&
      simulate(shot, turn).caught;
  }

  function encode(shots) {
    if (shots.length < 1 || shots.length > 2 || !shots.every(valid)) return null;
    let payload = 'T';
    for (const shot of shots) {
      const flags = Number(shot.quick) + 2 * shot.trunk +
        8 * Number(shot.umbrella) + 16 * Number(shot.guest);
      payload += integer((shot.power + 100) * 32 + flags, 3);
    }
    return payload + checksum(payload);
  }

  function decode(input) {
    let code = input.trim();
    if (/^https?:\/\//i.test(code)) {
      try { code = new URL(code).hash; } catch { return null; }
    }
    if (code.startsWith('#take=')) code = code.slice(6);
    if (!/^T(?:[A-Za-z0-9_-]{5}|[A-Za-z0-9_-]{8})$/.test(code)) return null;
    const payload = code.slice(0, -2);
    if (checksum(payload) !== code.slice(-2)) return null;
    const shots = [];
    for (let index = 1; index < payload.length; index += 3) {
      const value = number(payload.slice(index, index + 3));
      const flags = value % 32;
      const shot = {
        power: Math.floor(value / 32) - 100,
        quick: Boolean(flags & 1),
        trunk: (flags >> 1) & 3,
        umbrella: Boolean(flags & 8),
        guest: Boolean(flags & 16)
      };
      if (!valid(shot, shots.length)) return null;
      shots.push(shot);
    }
    return shots;
  }

  return {width, height, trayY, leftTray, rightTray, simulate, takeState, encode, decode};
})();
