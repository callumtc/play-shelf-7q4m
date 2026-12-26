'use strict';

globalThis.TheatreArt = (() => {
  const {width, height, trayY, leftTray, rightTray} = TheatreThrow;
  const lineInk = '#4a2721';
  const paperEdge = '#f7d2a7';
  const paths = new Map();
  const clamp = (value, low, high) => Math.min(high, Math.max(low, value));

  function path(points) {
    if (!paths.has(points)) paths.set(points, new Path2D(points));
    return paths.get(points);
  }

  function shape(ctx, points, fill, stroke, weight = 1.8) {
    const outline = path(points);
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill(outline);
    }
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = weight;
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      ctx.stroke(outline);
    }
  }

  function oval(ctx, x, y, rx, ry, fill, stroke, weight = 1.5, rotation = 0) {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, rotation, 0, Math.PI * 2);
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill();
    }
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = weight;
      ctx.stroke();
    }
  }

  function randomSequence(seed) {
    let value = seed;
    return () => {
      value = (Math.imul(value, 1664525) + 1013904223) >>> 0;
      return value / 4294967296;
    };
  }

  function glow(ctx, x, y, radius, center, edge) {
    const light = ctx.createRadialGradient(x, y, 3, x, y, radius);
    light.addColorStop(0, center);
    light.addColorStop(1, edge);
    return light;
  }

  function texture(ctx, count, colors, bounds = [0, 0, width, height]) {
    const sample = randomSequence(7613);
    for (let dot = 0; dot < count; dot++) {
      const x = bounds[0] + sample() * bounds[2];
      const y = bounds[1] + sample() * bounds[3];
      ctx.fillStyle = colors[dot % colors.length];
      ctx.fillRect(x, y, .5 + sample() * 1.65, .45 + sample() * .7);
    }
  }

  function pottedPlant(ctx, x, y, scale) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, Math.abs(scale));
    shape(ctx, 'M-1 2Q-20-25-29-56M0 1Q0-55 14-90M1 1Q19-31 43-42', null, '#6d6c4b', 4);
    shape(ctx, 'M-14-29Q-47-32-48-60Q-20-61-14-29Z', '#728067', '#534d3b');
    shape(ctx, 'M-3-43Q-23-58-15-80Q5-72-3-43Z', '#899373', '#534d3b');
    shape(ctx, 'M7-59Q5-90 28-99Q31-76 7-59Z', '#8e9477', '#534d3b');
    shape(ctx, 'M15-21Q27-57 52-48Q47-28 15-21Z', '#617958', '#534d3b');
    shape(ctx, 'M-22 1 22 1 14 43-14 43Z', '#a8654a', '#58382d', 2);
    shape(ctx, 'M-23-5 23-5 21 4-21 6Z', '#ca8e64', '#58382d');
    shape(ctx, 'M-13 12-8 34M-4 10-1 36M7 11 6 31', null, '#d49b70', 1);
    ctx.restore();
  }

  function lamp(ctx, x, y, flip) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(flip, 1);
    const light = glow(ctx, 12, 0, 68, '#ffdc8c65', '#ffdc8c00');
    ctx.fillStyle = light;
    ctx.fillRect(-60, -65, 128, 131);
    shape(ctx, 'M-4 20Q15 33 25 13L25 4M-4 10v20', null, '#704534', 3.4);
    shape(ctx, 'M8 8 13-24 38-24 45 8Q26 14 8 8Z', '#f4ca85', '#88583e', 1.7);
    shape(ctx, 'M17-21 13 7M25-22 25 8M34-21 40 7', null, '#af77444d', 1.5);
    ctx.restore();
  }

  function background(ctx) {
    ctx.fillStyle = '#8c5141';
    ctx.fillRect(0, 0, width, height);
    ctx.fillStyle = glow(ctx, 380, 215, 405, '#f8d7a6', '#8a493f');
    ctx.fillRect(29, 28, 702, 334);
    shape(ctx, 'M100 343V97H211V343M549 343V97H662V343', '#925e4e', '#6a4036', 3);
    shape(ctx, 'M111 342V109H202V342M560 342V109H651V342', '#b97e5e', '#d39a73', 1);
    shape(ctx, 'M119 342V118H194V342M568 342V118H644V342', '#c28e6a', '#99604d', 1.5);
    shape(ctx, 'M157 119V342M606 119V342M120 254H193M568 254H645', null, '#dcab82', 2);
    shape(ctx, 'M211 335V148Q211 84 272 76Q380 51 488 76Q549 84 549 148V335Z', '#b87e60', '#71453a', 4);
    shape(ctx, 'M225 334V153Q225 96 277 87Q380 64 483 87Q535 96 535 153V334Z', '#6c5348', '#e6ad7d', 2);
    shape(ctx, 'M236 333V153Q236 106 280 96Q380 76 480 96Q524 106 524 153V334Z', '#dbac83', '#9d654f', 2);
    ctx.save();
    ctx.clip(path('M237 333V153Q237 106 280 96Q380 76 480 96Q523 106 523 153V334Z'));
    ctx.fillStyle = glow(ctx, 380, 210, 223, '#fee5b9', '#b78161');
    ctx.fillRect(229, 80, 302, 254);
    for (let x = 251; x < 527; x += 17) {
      ctx.fillStyle = '#995f4550';
      ctx.fillRect(x, 85, 1, 249);
      ctx.fillStyle = '#ffe4b682';
      ctx.fillRect(x + 2, 85, 1, 249);
      for (let y = 138; y < 245; y += 43) {
        oval(ctx, x + 9, y, 1, 1, '#a46b516a');
      }
    }
    ctx.restore();
    shape(ctx, 'M106 299H653V343H106Z', '#ab7659', '#724a3f', 2);
    shape(ctx, 'M107 299H653V309H107Z', '#c9946a', '#935a44', 1);
    shape(ctx, 'M110 328H651V333H110Z', '#d7a57a', '#98624e', 1);
    lamp(ctx, 205, 194, -1);
    lamp(ctx, 555, 194, 1);
    pottedPlant(ctx, 243, 307, .7);
    pottedPlant(ctx, 523, 307, -.7);
    shape(ctx, 'M76 331H680L750 406H10Z', '#9c593c', '#6d382e', 2);
    const boards = ctx.createLinearGradient(0, 328, 0, 410);
    boards.addColorStop(0, '#623d33');
    boards.addColorStop(.4, '#a46742');
    boards.addColorStop(1, '#bd8a58');
    shape(ctx, 'M76 332H680L750 408H10Z', boards, '#6d382e');
    const rnd = randomSequence(510);
    for (let board = 0; board < 12; board++) {
      const start = 65 + board * 58;
      const end = -95 + board * 86;
      ctx.beginPath();
      ctx.moveTo(start, 333);
      ctx.lineTo(end, 411);
      ctx.strokeStyle = '#4f302b70';
      ctx.lineWidth = 1.2;
      ctx.stroke();
      for (let scratch = 0; scratch < 7; scratch++) {
        const t = rnd();
        const x = start + t * (end - start) + rnd() * 46;
        const y = 336 + t * 72;
        ctx.strokeStyle = rnd() < .5 ? '#e9a96944' : '#733f2b75';
        ctx.lineWidth = .6 + rnd();
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.quadraticCurveTo(x + (end - start) * .1, y + 5, x + (end - start) * .15, y + rnd() * 11);
        ctx.stroke();
      }
    }
    oval(ctx, 380, 354, 245, 37, '#ffd98523');
    texture(ctx, 11300, ['#4b292610', '#ffefcb21', '#641f2212']);
  }

  function curtainHalf(ctx) {
    const crimson = ctx.createLinearGradient(3, 0, 133, 0);
    crimson.addColorStop(0, '#30141a');
    crimson.addColorStop(.15, '#611d24');
    crimson.addColorStop(.3, '#aa3d41');
    crimson.addColorStop(.5, '#7f2831');
    crimson.addColorStop(.7, '#ae4744');
    crimson.addColorStop(1, '#561d29');
    const edge = 'M0 0H119Q104 51 92 89Q78 127 70 159Q60 223 71 298Q81 361 110 397Q72 413 0 393Z';
    shape(ctx, 'M0 0H125Q107 67 94 95Q66 176 69 230Q71 329 117 395Q86 417 0 398Z', '#2411147a');
    shape(ctx, edge, crimson, '#4c2027', 2);
    ctx.save();
    ctx.clip(path(edge));
    shape(ctx, 'M34 4Q18 107 24 202Q18 284 33 401L19 404Q16 267 17 201Q13 136 29 4Z', '#491a23');
    shape(ctx, 'M48 2Q29 139 37 195Q37 285 56 401L45 407Q29 295 29 195Q24 139 39 3Z', '#c9584a6a');
    shape(ctx, 'M70 0Q46 133 51 192Q52 273 76 400L64 406Q44 297 45 190Q43 135 59 1Z', '#4e1924b5');
    shape(ctx, 'M97 0Q69 102 63 183Q62 309 101 398L88 403Q60 309 58 187Q62 93 84 0Z', '#d261505a');
    shape(ctx, 'M8 392Q45 405 107 394', null, '#c98855', 3);
    texture(ctx, 4100, ['#f5b88415', '#3f182326'], [0, 0, 120, 410]);
    ctx.restore();
    shape(ctx, 'M14 189Q38 201 68 191M13 197Q39 207 68 198', null, '#3d2421', 6);
    shape(ctx, 'M14 188Q38 199 69 190M13 196Q39 205 69 197', null, '#c78c50', 3);
    shape(ctx, 'M65 196Q81 196 80 212Q79 222 82 238M65 198Q68 221 76 227', null, '#e0ad66', 2.8);
    shape(ctx, 'M81 230 76 249 89 247 84 230Z', '#d79150', '#734431', 1.3);
    shape(ctx, 'M80 239 79 247M83 239 85 246', null, '#ffcd7d', 1.2);
  }

  function frame(ctx) {
    curtainHalf(ctx);
    ctx.save();
    ctx.translate(width, 0);
    ctx.scale(-1, 1);
    curtainHalf(ctx);
    ctx.restore();
    const banner = ctx.createLinearGradient(0, 0, 0, 90);
    banner.addColorStop(0, '#5c1a23');
    banner.addColorStop(.55, '#ad4140');
    banner.addColorStop(1, '#7e2830');
    shape(ctx, 'M0 4H760V65Q689 94 616 44Q505 101 380 53Q255 101 144 44Q71 94 0 65Z', '#441c2570');
    const scallop = 'M0 0H760V56Q690 87 616 35Q506 90 380 44Q254 90 144 35Q70 87 0 56Z';
    shape(ctx, scallop, banner, '#55212c', 2);
    ctx.save();
    ctx.clip(path(scallop));
    shape(ctx, 'M-7 23Q65 56 144 22Q253 67 380 32Q507 67 616 22Q695 56 767 23M-7 37Q62 68 144 30Q254 82 380 40Q506 82 616 30Q698 68 767 37', null, '#671c2b9e', 4);
    shape(ctx, 'M-5 55Q70 82 144 34Q255 86 380 43Q505 86 616 34Q690 82 765 55', null, '#dda163', 2.4);
    texture(ctx, 4100, ['#d08c6b20', '#44172626'], [0, 0, width, 83]);
    ctx.restore();
    shape(ctx, 'M0 0H760V12H0Z', '#462722', '#d29a62', 2);
    shape(ctx, 'M0 11H760M0 5H760', null, '#c08453', 1);
    shape(ctx, 'M0 392Q170 384 380 389Q590 384 760 392V420H0Z', '#4a291f', '#cb8b55', 2);
    shape(ctx, 'M0 403Q225 391 380 399Q535 391 760 403', null, '#835238', 1.8);
    const lights = [123, 228, 330, 430, 533, 637];
    for (const x of lights) {
      oval(ctx, x, 398, 8.5, 4.4, '#2d1b16');
      oval(ctx, x, 396.5, 6, 3.5, '#f8cc82', '#9c623b', 1);
      oval(ctx, x-2, 395.5, 2, .9, '#fff6cf');
    }
    shape(ctx, 'M0 414H760V420H0Z', '#2c1b17', '#693f2e', 1);
  }

  function bell(ctx, age, now) {
    const hit = age >= 0 && age < .7;
    ctx.save();
    ctx.translate(380, 86);
    shape(ctx, 'M0-48V3', null, '#61392c', 2);
    shape(ctx, 'M-1-48V3', null, '#d2a26b', .8);
    ctx.rotate(hit ? Math.sin(age * 32) * .24 * (1 - age / .7) : Math.sin(now * 1.8) * .02);
    oval(ctx, 0, 1, 5, 5, '#d0ac66', '#724a36', 2);
    shape(ctx, 'M-27 48Q-17 35-17 23Q-17 7 0 6Q17 7 17 23Q17 35 27 48Z', '#9c622f', '#5c352a', 2.6);
    const brass = ctx.createLinearGradient(-27, 16, 24, 33);
    brass.addColorStop(0, '#ad743c');
    brass.addColorStop(.32, '#e6b665');
    brass.addColorStop(.48, '#f6d594');
    brass.addColorStop(.61, '#d29b4a');
    brass.addColorStop(1, '#a16638');
    shape(ctx, 'M-27 46Q-17 33-17 22Q-17 7 0 6Q17 7 17 22Q17 33 27 46Z', brass, '#6e422f', 1.6);
    shape(ctx, 'M-19 41Q-12 31-12 19Q-11 10-4 10M-24 44Q0 37 23 45', null, '#ffdd90', 1.8);
    oval(ctx, 0, 47, 27, 5, '#c88c43', '#693f30');
    oval(ctx, 0, 48, 19, 2.8, '#714527');
    oval(ctx, 0, 52, 4, 4, '#e7b65c', '#835031');
    if (hit) {
      ctx.globalAlpha = (1 - age / .7);
      shape(ctx, 'M-32 29Q-47 30-45 48M32 29Q47 30 45 48M-38 19Q-59 25-58 46M38 19Q59 25 58 46', null, '#fff0bc', 2);
    }
    ctx.restore();
  }

  function hand(ctx, x, y, angle, skin, accent) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    shape(ctx, 'M-5 0Q2-7 10-5Q15-4 14 0L11 5Q4 9-4 6Z', skin, lineInk);
    shape(ctx, 'M1 0 10-1M4 3 11 2', null, accent, .9);
    ctx.restore();
  }

  function waiterHead(ctx, x, y, right, alternate, blink, mouth) {
    const skin = right ? '#eac49d' : '#e3a574';
    const shade = right ? '#cb906d' : '#bc775b';
    ctx.save();
    ctx.translate(x, y);
    ctx.shadowColor = '#3a26197a';
    ctx.shadowBlur = 5;
    ctx.shadowOffsetX = 2;
    ctx.shadowOffsetY = 4;
    shape(ctx, 'M-30-12-32-26Q-21-38 3-31L22-26 26-8 34 3 27 9Q28 25 10 29L-7 30Q-29 27-30 8L-37 3-38-6Z', paperEdge, paperEdge, 5);
    ctx.shadowColor = 'transparent';
    shape(ctx, 'M-30-12-32-26Q-21-38 3-31L22-26 26-8 34 3 27 9Q28 25 10 29L-7 30Q-29 27-30 8L-37 3-38-6Z', skin, lineInk, 2);
    shape(ctx, 'M-30-5Q-41-13-36 3Q-34 9-28 7M18 21Q6 30-7 25M22 4Q29 5 29 1', null, shade, 2);
    shape(ctx, 'M-27-20Q-24-26-15-26L-12-12-22-10-26-1-30-10Z', right ? '#744134' : '#472b28', lineInk);
    shape(ctx, 'M-26-31Q-30-40-20-47Q-16-55-4-52Q10-56 16-46Q27-47 31-37L29-26Q12-25-2-26L-24-23Z',
      right ? '#b87368' : '#f0d4ad', lineInk, 2.1);
    if (right) {
      shape(ctx, 'M-27-27Q1-36 30-27L28-22Q2-22-25-19Z', '#763b46', lineInk);
      shape(ctx, 'M-7-50Q-7-55-2-56L3-56', null, '#68303b', 2.7);
      shape(ctx, 'M-21-40Q-7-49 13-43', null, '#e3a988', 1.5);
    } else {
      shape(ctx, 'M-26-30Q4-26 30-33L28-25Q0-19-25-23Z', '#c5a278', lineInk);
      shape(ctx, 'M-18-43-15-34M-5-49-4-35M9-47 10-37M21-42 23-36', null, '#c79873', 1.25);
    }
    shape(ctx, alternate ? 'M-10-17Q-4-21 4-15M13-18Q21-20 24-14' : 'M-11-14Q-4-18 3-16M13-17Q19-20 24-16',
      null, lineInk, 2.1);
    if (blink) {
      shape(ctx, 'M-9-5Q-5-1 1-5M13-6Q17-2 22-6', null, lineInk, 1.5);
    } else {
      oval(ctx, -3, -6, 5.1, alternate ? 7.3 : 6.1, '#fff0cd', '#5e3828', 1.3);
      oval(ctx, 17, -7, 4.3, alternate ? 6.5 : 5.3, '#fff0cd', '#5e3828', 1.3);
      oval(ctx, -.9, -5.3, 2.4, 3.1, '#31201c');
      oval(ctx, 18.6, -6.7, 2, 2.8, '#31201c');
      oval(ctx, -.1, -6.7, .73, .84, '#ffebc3');
      oval(ctx, 19.3, -8, .65, .69, '#ffebc3');
    }
    oval(ctx, -8, 10, 6.1, 3.7, '#c7796f75', undefined, undefined, -.18);
    if (alternate || mouth > .25) {
      oval(ctx, 11, 15, alternate ? 6.4 : 4.5, 3.8 + mouth * 3.6, '#653633', lineInk, 1.4);
      oval(ctx, 11.6, 17.5, 3.3, 1.6, '#dd8371');
    } else if (right) {
      shape(ctx, 'M1 12Q12 20 22 10Q17 23 7 20Z', '#a94f57', lineInk, 1);
    } else {
      shape(ctx, 'M9 7Q4 2 1 7Q-4 13-9 9Q-5 20 8 13Q19 19 24 8Q19 13 15 8Q12 4 9 7Z', '#51302b', lineInk, 1);
    }
    ctx.restore();
  }

  function puppet(ctx, x, right, pose, alternate, now) {
    const flip = right ? -1 : 1;
    const skin = right ? '#eac49d' : '#e3a574';
    const coat = right ? '#5d8881' : '#a45848';
    const cuff = right ? '#436a69' : '#854235';
    const knee = right ? '#626b56' : '#666056';
    const lift = pose.lift || 0;
    const lean = pose.lean || 0;
    const tuck = pose.tuck || 0;
    const plateX = 62 - tuck * 12;
    const plateY = -65 - lift * 25 - Math.sin(now * 2.5) * .8;
    const blink = (now + (right ? 1.7 : 0)) % 4.4 > 4.23;
    oval(ctx, x, 346, 71, 9.5, '#432e2671');
    ctx.save();
    ctx.translate(x, 359);
    ctx.scale(flip, 1);
    shape(ctx, 'M-29-46-6-45-5-8-13-6-24-9-31-14ZM0-42 22-44 28-12 18-7 1-9Z', knee, lineInk, 2);
    shape(ctx, 'M-28-14-12-13-6-6Q-4 0-12 1L-36 0Q-43-4-34-8ZM3-12 21-12 27-9Q45-7 36 0L5 1Q-2-2 3-12Z', '#49332d', lineInk, 2);
    shape(ctx, 'M-34-2-13-2M7-2 35-2', null, '#997456', 1.35);
    ctx.rotate(lean);
    shape(ctx, 'M-25-101Q-36-89-39-72Q-45-51-28-47L-19-54-27-68-19-88Z', cuff, paperEdge, 4);
    shape(ctx, 'M-25-101Q-36-89-39-72Q-45-51-28-47L-19-54-27-68-19-88Z', cuff, lineInk);
    hand(ctx, -29, -50, -.15, skin, '#a56f57');
    ctx.shadowColor = '#4d2d225e';
    ctx.shadowBlur = 6;
    ctx.shadowOffsetX = -2;
    ctx.shadowOffsetY = 4;
    shape(ctx, 'M-17-108Q4-115 21-104Q31-92 32-71L34-42Q23-30-1-33L-32-38Q-34-65-27-87Z', coat, paperEdge, 4.5);
    ctx.shadowColor = 'transparent';
    shape(ctx, 'M-17-108Q4-115 21-104Q31-92 32-71L34-42Q23-30-1-33L-32-38Q-34-65-27-87Z', coat, lineInk, 2.1);
    shape(ctx, 'M-27-77-8-65 27-76 33-46Q17-31-7-36L-28-42Z', '#dfbc93', lineInk, 1.65);
    shape(ctx, 'M-25-70-4-61 26-70M-20-62-17-45M-11-58-8-43M-2-57 1-40M7-56 10-39M17-58 20-43', null, '#b5846a', 1.2);
    shape(ctx, 'M-15-52 4-49 3-39Q-5-34-15-42Z', '#e7c49b', '#93694f', 1.2);
    shape(ctx, 'M-11-107 2-99 14-105 17-96 2-93-11-96Z', '#f0d3a8', lineInk, 1.4);
    shape(ctx, 'M1-100-12-105-11-94 2-96 14-94 13-105Z', right ? '#ae5b58' : '#645d65', lineInk, 1.3);
    oval(ctx, 1, -99, 3, 3.2, '#c79969', lineInk, 1);
    oval(ctx, 3, -88, 1.75, 1.75, '#6e4136');
    const wristAngle = -lift * .22;
    const elbowX = 32 + lift * 6;
    const elbowY = -70 - lift * 14 + tuck * 4;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(19, -91);
    ctx.quadraticCurveTo(elbowX - 4, elbowY + 7, elbowX, elbowY);
    ctx.lineTo(plateX - 8, plateY + 6);
    ctx.strokeStyle = paperEdge;
    ctx.lineWidth = 22;
    ctx.stroke();
    ctx.strokeStyle = lineInk;
    ctx.lineWidth = 18;
    ctx.stroke();
    ctx.strokeStyle = coat;
    ctx.lineWidth = 14;
    ctx.stroke();
    oval(ctx, 20, -91, 3.3, 3.3, '#c38a5a', '#6f4938', 1);
    hand(ctx, plateX - 10, plateY + 6, wristAngle, skin, '#a56f57');
    ctx.save();
    ctx.translate(plateX, plateY);
    ctx.rotate(-lift * .15 - lean * .95);
    oval(ctx, 0, 1, 35, 4.7, '#a38466', '#552c23', 1.55);
    oval(ctx, 0, -1, 35, 4.7, '#e1c7a5', '#744737', 1.65);
    oval(ctx, -1, -1, 24, 2.3, '#b29677', '#f0d4ae', 1);
    ctx.restore();
    waiterHead(ctx, -4 + (pose.look || 0), -127 + (pose.bow || 0), right, alternate, blink, pose.mouth || 0);
    ctx.restore();
  }

  function cake(ctx) {
    shape(ctx, 'M-13-9Q-14-13-7-15Q3-17 12-11L16 6Q9 12-10 11L-15 6Z', '#f0c98d', paperEdge, 3.9);
    shape(ctx, 'M-13-9Q-14-13-7-15Q3-17 12-11L16 6Q9 12-10 11L-15 6Z', '#d89860', lineInk, 1.6);
    shape(ctx, 'M-14-3Q-2 1 13-4L14 1Q3 7-14 3Z', '#e88687', '#a85858', .9);
    shape(ctx, 'M-13-9Q-14-13-7-15Q3-17 12-11L14-5Q10-6 8-2Q6 1 3-3Q1-7-2-2Q-6 3-8-3Q-9-7-13-5Z', '#f6deaa', '#a06f51', 1);
    shape(ctx, 'M-10 7 3 8 11 5', null, '#f0b87c', 1.6);
    oval(ctx, 1, -16.4, 4, 3.3, '#b83c41', '#743630', 1);
    shape(ctx, 'M2-18q0-5 5-5', null, '#6b7449', 1.45);
    oval(ctx, 0, -17.1, 1, .7, '#ffae8f');
  }

  function shoe(ctx) {
    shape(ctx, 'M-7-14Q0-18 7-15L11-2Q13 2 18 2Q25 4 21 11Q17 15-3 12L-13 11Q-17 8-14 1L-11-11Z', '#6d8275', paperEdge, 4);
    shape(ctx, 'M-7-14Q0-18 7-15L11-2Q13 2 18 2Q25 4 21 11Q17 15-3 12L-13 11Q-17 8-14 1L-11-11Z', '#789185', lineInk, 1.5);
    shape(ctx, 'M-14 7Q6 12 21 8L21 11Q12 15-13 11ZM-9-12Q-1-10 7-13', '#4b5549', lineInk, 1);
    shape(ctx, 'M-8-7 5-9M-8-4 6-7M-7-1 7-4', null, '#f3d2a0', 1.8);
  }

  function chicken(ctx) {
    const silhouette = 'M-15 5-23 9-20 1-23-4Q-15-8-7-4Q2-4 4-15Q6-23 13-22Q18-23 21-16L27-13 18-9Q17 13 2 14Q-12 15-15 5Z';
    shape(ctx, silhouette, '#e3ad64', paperEdge, 4);
    shape(ctx, silhouette, '#eab65c', lineInk, 1.5);
    shape(ctx, 'M8-22Q5-27 11-26Q13-30 16-25Q20-26 20-21ZM18-15 27-13 19-11M17-10Q23-8 17-5Z', '#bb5d4e', lineInk, 1);
    shape(ctx, 'M-8 0Q-2-5 8-3Q6 6 0 8Q-5 9-9 5', '#dea05c', '#a7764d', 1.3);
    shape(ctx, 'M-3 12-5 20-11 21M4 13 5 20 12 20', null, '#a4583d', 2.4);
    oval(ctx, 16, -16, 2, 2.6, lineInk);
    oval(ctx, 16.7, -17, .7, .7, '#ffeac0');
  }

  function prop(ctx, name, x, y, spin, up, scale = 1) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(spin);
    ctx.scale(scale, scale);
    if (!up) ctx.rotate(Math.PI);
    if (name === 'cake') cake(ctx);
    else if (name === 'shoe') shoe(ctx);
    else chicken(ctx);
    ctx.restore();
  }

  function umbrella(ctx, x, y, right, age) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(right ? -1 : 1, 1);
    ctx.rotate(-.4 + Math.max(0, 1 - age * 3) * .7);
    shape(ctx, 'M0-27V18Q0 24 5 22Q8 22 8 18', null, '#603e35', 2);
    shape(ctx, 'M-35-6Q-28-30 0-31Q28-30 35-6Q26-13 18-6Q9-13 0-6Q-9-13-18-6Q-26-13-35-6Z', '#748c80', paperEdge, 4);
    shape(ctx, 'M-35-6Q-28-30 0-31Q28-30 35-6Q26-13 18-6Q9-13 0-6Q-9-13-18-6Q-26-13-35-6Z', '#759189', lineInk, 1.9);
    shape(ctx, 'M-18-7Q-16-25 0-31Q16-25 18-7Q9-13 0-6Q-9-13-18-7Z', '#b9c3a0', '#4f6e66', 1.4);
    ctx.restore();
  }

  function trunk(ctx, x, y, opened) {
    ctx.save();
    ctx.translate(x, y);
    shape(ctx, 'M-23-13 15-14 25-7 24 16-24 16Z', '#90614b', paperEdge, 3);
    shape(ctx, 'M-23-13 15-14 25-7 24 16-24 16Z', '#907252', lineInk, 1.5);
    shape(ctx, 'M-21-8 22-8V1H-21Z', '#51372a', lineInk, 1.6);
    ctx.rotate(-opened * .65);
    shape(ctx, 'M-23-12Q-12-23 8-23Q21-21 24-8L22-5-23-6Z', '#b38455', lineInk, 1.6);
    shape(ctx, 'M-18-11Q-5-19 12-16M-15-7-14-1M12-7 12-1', null, '#e2ad6d', 1.5);
    ctx.restore();
  }

  function spark(ctx, x, y, size, color) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(size, size);
    shape(ctx, 'M0-9 2-2 9 0 2 2 0 9-2 2-9 0-2-2Z', color);
    ctx.restore();
  }

  function preview(ctx, result) {
    ctx.save();
    const {points} = result;
    for (let index = 6; index < points.length - 2; index += 6) {
      const point = points[index];
      const alpha = .66 + index / points.length * .21;
      ctx.globalAlpha = alpha;
      oval(ctx, point.x, point.y, 2.5, 2.5, '#fff4c5', '#804433', .8);
    }
    ctx.globalAlpha = .91;
    oval(ctx, result.x, result.y, 11, 8, '#fff0aa21', '#81543e', 3.2);
    oval(ctx, result.x, result.y, 11, 8, undefined, '#fff0b8', 1.3);
    if (result.bell) spark(ctx, result.bell.x, result.bell.y, .85, '#fff5bd');
    ctx.restore();
  }

  function particles(ctx, x, y, age, splat, bank) {
    const seed = randomSequence(splat ? 822 : 960);
    const duration = splat ? .81 : .53;
    if (age < 0 || age > duration) return;
    ctx.save();
    for (let bit = 0; bit < (splat ? 21 : 10); bit++) {
      const vx = (seed() - .5) * (splat ? 200 : 145);
      const vy = (seed() - .75) * 168;
      const scale = seed() * .5 + .4;
      const px = x + vx * age;
      const py = y + vy * age + (splat ? 163 : 77) * age * age;
      ctx.globalAlpha = 1 - age / duration;
      if (splat) {
        oval(ctx, px, py, scale * 7, scale * 3.5, bit % 3 === 0 ? '#f3d597' : '#de8582', '#8b4b48', .7, vx * .005);
      } else {
        spark(ctx, px, py, scale, bank ? '#fff4ad' : '#faf1c6');
      }
    }
    ctx.restore();
  }

  function smear(ctx, x, y, age, name) {
    ctx.save();
    ctx.translate(x, y + 1);
    if (name !== 'cake') {
      prop(ctx, name, 0, 2, 1.52, true, .92);
      ctx.restore();
      return;
    }
    ctx.scale(1 + Math.min(.25, age * .67), .75);
    shape(ctx, 'M-25 1Q-36-8-25-11Q-18-12-16-9Q-13-18-5-15L0-11Q12-15 18-9L31-4Q34 2 24 5L17 4Q20 12 10 12L3 9Q-5 15-12 9Q-17 6-22 8Q-32 7-25 1Z', '#ce8184', '#775443', 1.4);
    shape(ctx, 'M-18-3Q-10-9-1-4Q5-8 13-4L22 0Q18 4 9 3Q4 7-2 5Q-14 9-18-3Z', '#f1ca94', '#b37259', 1);
    oval(ctx, 7, -3, 3.5, 3, '#a44248', '#823a3e', 1);
    ctx.restore();
  }

  function interpolate(points, time) {
    let lo = 0;
    let hi = points.length - 1;
    while (hi - lo > 1) {
      const middle = (lo + hi) >> 1;
      if (points[middle].time < time) lo = middle;
      else hi = middle;
    }
    const a = points[lo];
    const b = points[hi];
    const ratio = clamp((time - a.time) / (b.time - a.time), 0, 1);
    return {x: a.x + (b.x - a.x) * ratio, y: a.y + (b.y - a.y) * ratio};
  }

  function layer(draw) {
    const canvas = document.createElement('canvas');
    canvas.width = width * 2;
    canvas.height = height * 2;
    const ctx = canvas.getContext('2d');
    ctx.scale(2, 2);
    draw(ctx);
    return canvas;
  }

  function create(canvas) {
    const back = layer(background);
    const front = layer(frame);
    const ctx = canvas.getContext('2d', {alpha: false});
    let canvasWidth = 0;
    let canvasHeight = 0;
    const resize = () => {
      const scale = Math.min(2, window.devicePixelRatio || 1);
      canvasWidth = Math.max(1, Math.round(canvas.clientWidth * scale));
      canvasHeight = Math.max(1, Math.round(canvas.clientHeight * scale));
      canvas.width = canvasWidth;
      canvas.height = canvasHeight;
    };
    new ResizeObserver(resize).observe(canvas);
    resize();

    function draw(view) {
      const {now, turn, age, history, flight, aimed, shot, kit, reduceMotion} = view;
      const receiver = (turn + 1) % 2;
      const actorX = [123, 637];
      const propX = [leftTray, rightTray];
      const impactAge = flight ? age - flight.time : -1;
      const result = flight?.caught && impactAge >= 0;
      const applied = result && impactAge > .2;
      const forms = history.faces.slice();
      if (applied && shot.quick) forms[receiver] = !forms[receiver];
      ctx.setTransform(canvasWidth / width, 0, 0, canvasHeight / height, 0, 0);
      ctx.drawImage(back, 0, 0, width, height);
      const stageTime = reduceMotion ? 0 : now;
      const bellAge = flight?.bell ? age - flight.bell.time : -1;
      bell(ctx, reduceMotion ? -1 : bellAge, stageTime);

      const ready = !flight;
      const candle = propX[turn % 2];
      if (ready) {
        ctx.fillStyle = glow(ctx, candle, 294, 54, '#ffe5a067', '#ffe5a000');
        ctx.fillRect(candle - 53, 240, 106, 107);
      }
      for (let player = 0; player < 2; player++) {
        const sending = player === turn % 2;
        const close = Boolean(flight && !sending && age > flight.time - .26 && impactAge < .5);
        const recoil = impactAge >= 0 && impactAge < .58 ? Math.sin((impactAge / .58) * Math.PI) : 0;
        const whip = flight && sending && age < .36 ? Math.sin((age / .36) * Math.PI) : 0;
        const pose = {
          lift: whip * .8 + (close ? .18 + recoil * -.22 : 0) + (ready && sending && aimed ? aimed.power / 260 : 0),
          lean: whip * .16 - (close ? recoil * .12 : 0) + (ready && sending && aimed ? -.1 - aimed.power / 1200 : 0),
          tuck: ready && sending && aimed ? .2 + aimed.power / 400 : 0,
          mouth: close ? .85 - Math.max(0, impactAge) : whip * .5
        };
        if (flight && !flight.caught && impactAge >= 0 && sending) {
          pose.bow = Math.sin(Math.min(1, impactAge / .64) * Math.PI) * 13;
          pose.lean += pose.bow * .02;
        }
        puppet(ctx, actorX[player], player === 1, reduceMotion ? {} : pose, forms[player], stageTime);
      }
      if (aimed?.result) preview(ctx, aimed.result);
      if (flight && age < flight.time) {
        const at = interpolate(flight.points, age);
        const turnSpin = flight.bell && bellAge > 0 ? Math.PI * Math.min(1, bellAge * 2.8) : 0;
        const progress = age / flight.time;
        const pitch = shot.prop === 'cake'
          ? Math.sin(progress * Math.PI * 2) * .21
          : Math.PI * 2 * Math.min(1, progress * 1.16);
        const spin = turnSpin + (reduceMotion ? 0 : pitch);
        if (!reduceMotion) {
          ctx.save();
          ctx.globalAlpha = .26;
          for (let index = 1; index <= 3; index++) {
            const tail = interpolate(flight.points, Math.max(0, age - .036 * index));
            oval(ctx, tail.x, tail.y + 4, 4 - .5 * (index - 1), 2, '#fff3bf');
          }
          ctx.restore();
        }
        prop(ctx, shot.prop, at.x, at.y, spin * flight.direction, history.cakeUp);
        if (flight.bell && !reduceMotion) particles(ctx, flight.bell.x, flight.bell.y, bellAge, false, true);
      } else if (flight && result) {
        const endX = propX[receiver];
        const rest = clamp(impactAge * 5, 0, 1);
        const x = flight.x + (endX - flight.x) * rest;
        const y = trayY + Math.sin(Math.min(1, impactAge * 4) * Math.PI) * 4;
        const onImpact = history.cakeUp !== flight.banked;
        const up = shot.umbrella && applied ? !onImpact : onImpact;
        if (shot.trunk && impactAge < .7) {
          trunk(ctx, endX + (receiver === 0 ? 33 : -33), 337, Math.sin(clamp(impactAge / .7, 0, 1) * Math.PI));
        }
        if (shot.umbrella && impactAge < .82) {
          umbrella(ctx, endX, 257, receiver === 1, impactAge);
        }
        if (shot.quick && impactAge < .67) {
          ctx.save();
          ctx.globalAlpha = Math.min(1, (1 - impactAge / .67) * 2.7);
          const direction = receiver === 1 ? -1 : 1;
          ctx.translate(actorX[receiver] + direction * impactAge * 65, 231 - impactAge * 27);
          ctx.rotate(direction * impactAge * 3);
          ctx.scale(direction * .71, .71);
          waiterHead(ctx, 0, 0, receiver === 1, history.faces[receiver], false, 0);
          ctx.restore();
        }
        if (shot.trunk && applied) {
          const hop = Math.sin(clamp((impactAge - .2) / .38, 0, 1) * Math.PI) * (reduceMotion ? 0 : 36);
          prop(ctx, shot.trunk === 1 ? 'shoe' : 'chicken', x, trayY - hop, -hop * .016, true);
        } else {
          prop(ctx, shot.prop, x, y, 0, up);
        }
        if (!reduceMotion) particles(ctx, flight.x, flight.y, impactAge, false, flight.banked);
      } else if (flight) {
        smear(ctx, flight.x, flight.y, impactAge, shot.prop);
        if (!reduceMotion) particles(ctx, flight.x, flight.y, impactAge, true, false);
      } else {
        const lift = aimed ? aimed.power / 14 : 0;
        prop(ctx, history.prop, propX[turn % 2], trayY - lift, 0, history.cakeUp);
        if (kit.umbrella) umbrella(ctx, propX[receiver], 258, receiver === 1, 1);
        if (kit.trunk) trunk(ctx, propX[receiver] + (receiver === 1 ? -30 : 30), 337, 0);
      }
      ctx.drawImage(front, 0, 0, width, height);
    }
    return {draw};
  }

  return {create};
})();
