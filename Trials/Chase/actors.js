'use strict';

(() => {
  const coats = [
    {light:'#9ef4ff', main:'#53e4ff', shade:'#148eb2', seam:'#224d76', hair:'#202641', skin:'#ffb68b'},
    {light:'#fff0a1', main:'#ffcb49', shade:'#c47c27', seam:'#69432b', hair:'#663d31', skin:'#bb765e'},
    {light:'#ffbada', main:'#fd7cbe', shade:'#a64089', seam:'#60305e', hair:'#61295d', skin:'#e6a080'},
  ];
  const ink = '#0c1223';
  const paths = new Map();

  function shape(ctx, data, fill, stroke, width = 1) {
    if (!paths.has(data)) paths.set(data, new Path2D(data));
    const outline = paths.get(data);
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill(outline);
    }
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = width;
      ctx.stroke(outline);
    }
  }

  function oval(ctx, x, y, rx, ry, color) {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
  }

  function gradient(ctx, x0, y0, x1, y1, stops) {
    const paint = ctx.createLinearGradient(x0, y0, x1, y1);
    for (const [point, color] of stops) paint.addColorStop(point, color);
    return paint;
  }

  function mask(ctx, x, y, size) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(size / 52, size / 52);
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    const shell = 'M-26 -16 Q-25 -27 -6 -28 L10 -28 Q23 -25 26 -17 L24 1 21 11 13 12 17 19 Q10 28 1 28 Q-8 27 -18 18 L-24 7Z';
    const porcelain = gradient(ctx, -16, -24, 18, 20, [
      [0, '#fffdf3'], [.55, '#f2e4df'], [1, '#9aa8c4'],
    ]);
    ctx.shadowColor = '#ff234d';
    ctx.shadowBlur = Math.min(20, size * .22);
    shape(ctx, shell, '#951c44', '#ff3655', 3.3);
    ctx.shadowBlur = 0;
    shape(ctx, shell, porcelain, '#57182f', 1.5);
    shape(ctx, 'M-22 -15 Q-21 -23 -6 -25 L9 -25 M-19 6 Q-15 17 -7 22', null, '#fff9ef', 1.4);
    shape(ctx, 'M21 -16 L18 -11 21 -7 18 -3 M-12 -24 L-7 -19 -9 -15 M13 12 L10 9 14 5 M-19 12 L-12 13 -9 18', null, '#8588a1', 1.15);
    shape(ctx, 'M24 -16 L21 -3 21 6 18 8 13 12 17 19 11 24 1 28 7 20 10 14 15 5Z', '#73799988');
    shape(ctx, 'M-21 -11 L-7 -5 -9 -1 -2 0 -14 10 -11 2 -20 -1Z M21 -12 L8 -6 10 -2 3 -1 16 9 13 2 20 -1Z', '#320a24', '#ff3657', 1.6);
    shape(ctx, 'M-18 -8 L-10 -5 -13 -4 -19 -6Z M18 -8 L11 -5 13 -4 19 -6Z', '#ffadb0');
    shape(ctx, 'M-7 15 L0 13 7 15 4 20 -3 21Z', '#292032');
    shape(ctx, 'M-5 16 L0 15 4 16', null, '#ff5577', 1.1);
    shape(ctx, 'M1 0 L-2 8 2 9', null, '#9790a1', 1.25);
    ctx.restore();
  }

  function headwear(ctx, id) {
    const coat = coats[id];
    if (id === 0) {
      shape(ctx, 'M9 -8 Q20 -9 22 -6 L27 -3 Q23 2 12 1 L6 -3Z', '#1864a1', ink, 1.9);
      shape(ctx, 'M-15 -5 L-16 -12 Q-14 -22 -4 -23 Q10 -25 16 -16 L18 -6 11 -3 9 -8 Q4 -11 0 -7 L-2 -3Z', '#257dab', ink, 2);
      shape(ctx, 'M-14 -13 Q-10 -22 -1 -21 Q9 -21 13 -14 L9 -12 Q1 -15 -5 -7 L-14 -8Z', coat.main);
      shape(ctx, 'M-4 -21 Q5 -18 6 -12 M-15 -9 L-4 -8 M17 -4 L23 -4', null, '#b7faff', 1.2);
      shape(ctx, 'M-3 -23 L1 -25 4 -23 2 -21Z', '#a3ecf1');
    } else if (id === 1) {
      shape(ctx, 'M-15 -2 L-17 -23 Q-17 -26 -14 -24 L-5 -17 5 -17 15 -25 Q17 -26 17 -22 L17 -2 11 -5 -11 -5Z', '#c18032', ink, 2);
      shape(ctx, 'M-14 -5 L-15 -22 -5 -14 5 -14 15 -22 14 -5 7 -9 -7 -9Z', coat.main);
      shape(ctx, 'M-13 -19 L-8 -14 -13 -12Z M13 -19 L8 -14 13 -12Z', '#c75e64');
      shape(ctx, 'M-10 -9 Q0 -14 10 -9', null, coat.light, 1.3);
    } else {
      shape(ctx, 'M-11 -10 L-13 -20 -7 -17 -5 -25 1 -19 6 -29 9 -24 12 -26 15 -19 13 -11 6 -6Z', '#a22d78', ink, 2);
      shape(ctx, 'M-10 -17 L-5 -14 -4 -22 2 -16 6 -26 8 -19 12 -23 12 -17 7 -12 -1 -9Z', coat.main);
      shape(ctx, 'M-3 -16 L-4 -20 M3 -17 L6 -24 M8 -15 L11 -20', null, coat.light, 1.2);
      shape(ctx, 'M-13 -7 L-11 -5 M-11 -10 L-9 -8', null, coat.light, 1.15);
    }
  }

  function shoe(ctx, x, y, swing, coat) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(swing);
    shape(ctx, 'M-4 -14 L5 -14 6 -5 8 -2 8 3 -6 3 -8 0 -6 -4Z', '#1c2b49', ink, 2);
    shape(ctx, 'M-6 -4 L2 -5 7 -3 8 0 -7 0Z', coat.shade);
    shape(ctx, 'M-1 -4 L3 -3 M-6 1 L7 1', null, coat.light, 1.35);
    ctx.restore();
  }

  function sleeve(ctx, x, y, angle, coat) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    shape(ctx, 'M-5 -3 L4 -5 8 0 8 10 5 15 -4 15 -6 10Z', coat.shade, ink, 2);
    shape(ctx, 'M-4 -1 L3 -3 5 0 5 8 -2 9 -4 7Z', coat.main);
    shape(ctx, 'M-4 10 L5 10 5 15 -4 15Z', coat.skin, ink, 1.25);
    shape(ctx, 'M-2 12 L0 14 4 13', null, '#663c46', .85);
    ctx.restore();
  }

  function runner(ctx, p, time, isCarrier) {
    const coat = coats[p.id];
    const running = Math.min(1, Math.hypot(p.vx, p.vy) / 180);
    const dazed = p.stun > 0;
    const gait = time * 15 + p.id * 2;
    const stride = Math.sin(gait) * running;
    const bob = -Math.abs(Math.cos(gait)) * running * 3 + Math.sin(time * 4 + p.id) * .65;
    const lean = dazed ? Math.sin(time * 11) * .12 : p.vx / 1600;
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    oval(ctx, 2, 2, 25, 8, '#080c20a8');
    oval(ctx, -1, 2, 16, 4, '#090c1aaa');
    shoe(ctx, -9 - stride * 3, -2 - Math.max(0, stride) * 8, stride * .23, coat);
    shoe(ctx, 9 + stride * 3, -2 - Math.max(0, -stride) * 8, -stride * .23, coat);

    ctx.translate(p.vx / 95, bob);
    ctx.rotate(lean);
    sleeve(ctx, 16, -33, -.12 + stride * .64, coat);
    shape(ctx, 'M-15 -35 L-7 -40 9 -40 17 -34 15 -16 9 -12 -12 -14 -17 -20Z', coat.shade, ink, 2.2);
    shape(ctx, 'M-14 -33 L-7 -38 10 -38 13 -32 11 -17 -10 -17 -14 -21Z', gradient(ctx, -12, -37, 9, -17, [[0,coat.light],[.42,coat.main],[1,coat.shade]]));
    shape(ctx, 'M-7 -37 L-1 -31 3 -35 7 -37 10 -32 4 -27 0 -30 -5 -27 -11 -32Z', coat.seam);
    shape(ctx, 'M0 -30 L0 -18 M-12 -17 L10 -15 14 -18', null, coat.seam, 1.25);
    shape(ctx, 'M5 -24 L9 -25 9 -21 5 -20Z', coat.light, coat.seam, .8);
    shape(ctx, 'M-10 -20 L-5 -21', null, coat.light, 1);
    sleeve(ctx, -16, -33, .12 - stride * .64, coat);

    ctx.translate(p.vx / 115, -52);
    shape(ctx, 'M-17 -11 L-8 -16 11 -15 17 -10 17 6 11 13 -12 12 -18 7Z', coat.skin, ink, 2.1);
    shape(ctx, 'M-17 -10 L-9 -13 -9 10 -13 11 -17 6Z', '#7e3e4380');
    shape(ctx, 'M-16 -10 L-9 -15 10 -15 16 -10 16 -3 13 -5 12 -9 -8 -8 -8 -3 -13 -2 -14 1 -16 -2Z', coat.hair);
    shape(ctx, 'M-10 10 L10 11 15 7', null, '#fff4da77', 1.1);

    if (isCarrier) {
      mask(ctx, 1, 0, 34);
    } else if (dazed) {
      shape(ctx, 'M-8 -2 L-6 1 -3 -2 M4 -2 L7 1 9 -2', null, ink, 1.6);
      oval(ctx, 1, 5, 3, 2.8, '#59293e');
    } else {
      const glance = Math.sign(p.vx) * 1.05;
      shape(ctx, 'M-10 -5 L-6 -8 -3 -7 M3 -7 L6 -8 11 -5', null, '#582d3d', 1.4);
      oval(ctx, -6, -.8, 3.8, 4.45, '#fff7e7');
      oval(ctx, 7, -.8, 3.8, 4.45, '#fff7e7');
      oval(ctx, -6 + glance, -.45, 1.65, 2.8, ink);
      oval(ctx, 7 + glance, -.45, 1.65, 2.8, ink);
      shape(ctx, 'M-3 8 Q-3 3 1 3 Q5 4 5 9 Q1 10 -3 8Z', '#571e34');
      shape(ctx, 'M-1 4 Q1 3 3 5 L-1 5Z', '#fff4dc');
      shape(ctx, 'M-12 1 Q-15 5 -12 6 Q-9 6 -12 1Z', '#82e6ff', '#37698b', .7);
    }
    ctx.save();
    ctx.scale(1, .87);
    headwear(ctx, p.id);
    ctx.restore();
    if (dazed) {
      for (let i = 0; i < 3; i++) {
        const angle = time * 6 + i * Math.PI * 2 / 3;
        ctx.save();
        ctx.translate(Math.cos(angle) * 27, Math.sin(angle) * 5 - 20);
        shape(ctx, 'M0 -4 L1 -1 4 0 1 1 0 4 -1 1 -4 0 -1 -1Z', '#fff1a1', '#b06349', .7);
        ctx.restore();
      }
    }
    ctx.restore();
  }

  function claw(ctx, x, y, angle, rim) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    shape(ctx, 'M-9 -5 L8 -7 14 -1 14 11 10 23 4 24 2 17 6 12 4 7 0 12 -2 23 -8 27 -11 22 -10 11 -13 10 -15 16 -20 16 -20 6 -16 0Z', '#090919', rim, 1.8);
    shape(ctx, 'M-16 5 L-8 0 3 -2 9 1 9 4 -1 3 -7 9 -12 9Z', '#352842');
    shape(ctx, 'M-17 14 L-18 7 M-8 22 L-6 12 M7 20 L11 10', null, '#ff5678bc', 1.25);
    ctx.restore();
  }

  function giantArm(ctx, side, sway, reachX, reachY, rim) {
    ctx.save();
    ctx.scale(side, 1);
    const x = reachX * side;
    ctx.transform(1, 0, -.09 * x, 1, x * 7, 0);
    shape(ctx, 'M24 -119 L46 -113 63 -86 66 -71 56 -62 46 -65 30 -88 16 -104Z', '#101022', rim, 2);
    shape(ctx, 'M34 -112 L45 -108 60 -83 57 -77 48 -88 41 -101Z', '#443251');
    ctx.translate(58, -69);
    ctx.rotate(-.25 + sway * .22 - .31 * x);
    shape(ctx, 'M-7 -12 L7 -14 15 -5 19 24 16 43 2 49 -7 39 -3 20 -13 -4Z', '#090a19', rim, 1.9);
    shape(ctx, 'M8 -8 L12 -5 16 23 12 39 8 38 10 21 5 0Z', '#3b243f');
    shape(ctx, 'M-5 -10 L4 -9 12 -4 10 2 0 1 -6 5 -10 0Z', '#ad4767');
    shape(ctx, 'M-3 -6 L3 -5 7 -3 M2 42 L9 42', null, '#ff7389', 1.4);
    claw(ctx, 8, 42, sway * .2 + reachY * .29, rim);
    ctx.restore();
  }

  function ruinedHat(ctx, id) {
    ctx.save();
    ctx.rotate(-.14);
    ctx.scale(2.35, 2.25);
    const scraps = [
      'M-16 -8 L-16 -18 -10 -22 -6 -17 0 -25 4 -21 9 -22 17 -17 18 -9 27 -6 24 -1 17 2 13 -4 9 -4 7 -8 4 -5 -1 -9 -6 -4Z',
      'M-16 -5 L-18 -25 -13 -22 -10 -24 -4 -16 5 -19 15 -28 13 -20 18 -22 18 -5 10 -5 3 -9 -3 -4 -8 -8Z',
      'M-14 -8 L-15 -22 -9 -19 -7 -26 -3 -20 1 -27 4 -23 10 -31 12 -24 16 -24 14 -16 18 -15 10 -8 4 -5 -2 -9 -8 -4Z',
    ];
    shape(ctx, scraps[id], '#192535', '#090814', 2.4);
    shape(ctx, scraps[id], null, coats[id].shade, .9);
    shape(ctx, 'M-14 -15 L-8 -17 -4 -13 1 -17 4 -14 12 -17', null, coats[id].main, 1.1);
    shape(ctx, 'M-3 -19 L0 -15 -3 -12 2 -9 0 -6 M12 -13 L9 -11 11 -8', null, '#060611', 1.45);
    ctx.restore();
  }

  function giant(ctx, g, time, chosenId = 0) {
    const aiming = g.phase === 'aim';
    const rushing = g.phase === 'rush';
    const action = rushing ? 1 : aiming ? .66 : 0;
    const dx = g.dx * action;
    const dy = g.dy * action;
    const pace = g.phase === 'walk' ? Math.sin(time * 7) : 0;
    const breathing = Math.sin(time * 3.2);
    const rim = rushing ? '#fa5875' : '#a34670';
    ctx.save();
    ctx.translate(g.x, g.y);
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    oval(ctx, 5, 2, 86, 24, '#09081970');
    oval(ctx, 6, 4, 57, 15, '#05051390');
    shape(ctx, 'M-86 7 Q-63 -4 -48 -2 L-36 -9 -14 -3 5 -10 39 -6 47 -1 Q67 1 84 12 Q66 8 45 12 L-10 17 -52 11Z', '#080919c9');

    ctx.translate(dx * 22, dy * 17);
    ctx.rotate(dx * .21);
    giantArm(ctx, -1, pace, dx, dy, rim);
    giantArm(ctx, 1, -pace, dx, dy, rim);
    shape(ctx, 'M-48 -101 L-18 -121 17 -122 45 -102 38 -76 30 -48 37 -26 34 -11 43 6 26 4 10 12 12 -6 4 -44 -3 -38 -14 -7 -13 12 -28 7 -46 9 -35 -10 -33 -26 -27 -46 -37 -69Z',
      gradient(ctx, 0, -116, 0, 1, [[0,'#1d142c'],[.48,'#080914'],[1,'#0e1023']]), rim, 2.25);
    shape(ctx, 'M-39 -98 L-19 -111 -14 -93 -29 -87 -23 -72 -30 -66Z M32 -100 L21 -107 17 -93 28 -85 24 -74 34 -82Z', '#482847');
    shape(ctx, 'M-28 -70 L-14 -73 1 -69 15 -72 28 -67 M-23 -59 L-11 -61 -1 -57 15 -61 23 -58 M-18 -50 L-7 -51 0 -48 15 -51', null, '#66334f', 1.9);
    shape(ctx, 'M-35 -24 L-27 -18 -30 1 -38 5 M25 -28 L23 -17 30 -5 31 2', null, '#534065', 1.8);
    shape(ctx, 'M-43 -101 L-34 -101 -27 -116 -23 -111 -26 -101 -32 -94Z M39 -93 L50 -99 45 -109 46 -98Z', '#a74669');

    ctx.translate(dx * 9, -125 + breathing * 2 + Math.abs(pace) * 2);
    ctx.rotate(dx * .09 + breathing * .02);
    shape(ctx, 'M-37 -22 L-15 -37 21 -34 38 -23 39 12 28 31 13 42 -13 37 -33 25 -42 11Z', '#0a0918', '#873550', 2.4);
    ruinedHat(ctx, chosenId);
    mask(ctx, 0, 3, 69);
    ctx.restore();
  }

  window.Cast = { runner, giant, mask };
})();
