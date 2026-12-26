(() => {
  "use strict";

  const physics = window.PassPhysics;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const W = 1000;
  const H = 456;
  const ink = "#202345";
  const cream = "#fff4ce";
  const yellow = "#ffe264";
  const pink = "#ff9cbb";
  const mint = "#a8efb1";
  const navy = "#303f87";
  const blue = "#64c4d9";
  const orange = "#f67542";

  function shape(c, points, fill, stroke = ink, weight = 3) {
    c.beginPath();
    c.moveTo(points[0][0], points[0][1]);
    for (const [x, y] of points.slice(1)) c.lineTo(x, y);
    c.closePath();
    if (fill) { c.fillStyle = fill; c.fill(); }
    if (stroke) { c.strokeStyle = stroke; c.lineWidth = weight; c.stroke(); }
  }

  function box(c, x, y, w, h, r, fill, stroke = ink, weight = 3) {
    c.beginPath();
    c.roundRect(x, y, w, h, r);
    if (fill) { c.fillStyle = fill; c.fill(); }
    if (stroke) { c.strokeStyle = stroke; c.lineWidth = weight; c.stroke(); }
  }

  function line(c, points, stroke = ink, weight = 3, dash = []) {
    c.beginPath();
    c.moveTo(points[0][0], points[0][1]);
    for (const [x, y] of points.slice(1)) c.lineTo(x, y);
    c.strokeStyle = stroke;
    c.lineWidth = weight;
    c.setLineDash(dash);
    c.stroke();
    c.setLineDash([]);
  }

  function ellipse(c, x, y, rx, ry, fill, stroke = null, weight = 3) {
    c.beginPath();
    c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    if (fill) { c.fillStyle = fill; c.fill(); }
    if (stroke) { c.strokeStyle = stroke; c.lineWidth = weight; c.stroke(); }
  }

  function label(c, words, x, y, size, fill = ink, align = "left") {
    c.font = "900 " + size + "px 'Trebuchet MS', 'Segoe UI', sans-serif";
    c.textAlign = align;
    c.textBaseline = "middle";
    c.fillStyle = fill;
    c.fillText(words, x, y);
  }

  function arrow(c, x, y, vx, vy, length, fill = yellow, weight = 4) {
    const magnitude = Math.hypot(vx, vy);
    const reach = Math.min(length, magnitude * 0.18);
    c.save();
    c.translate(x, y);
    c.rotate(Math.atan2(vy, vx));
    shape(c, [[0, -5], [reach - 17, -5], [reach - 17, -14], [reach, 0], [reach - 17, 14], [reach - 17, 5], [0, 5]], fill, ink, weight);
    c.restore();
  }

  function stripe(c, x, y, w, h, rise, base, accent, interval = 30) {
    c.save();
    c.beginPath();
    c.rect(x, y, w, h);
    c.clip();
    c.fillStyle = base;
    c.fillRect(x, y, w, h);
    for (let start = x - interval; start < x + w + interval; start += interval) {
      shape(c, [[start, y + h], [start + interval * .45, y + h], [start + interval * .45 + rise, y], [start + rise, y]], accent, null);
    }
    c.restore();
  }

  function duck(c, x, y, scale = 1, turn = 0) {
    c.save();
    c.translate(x, y);
    c.rotate(turn);
    c.scale(scale, scale);
    c.beginPath();
    c.moveTo(-21, 8);
    c.quadraticCurveTo(-28, -3, -18, -2);
    c.quadraticCurveTo(-9, 2, -3, -2);
    c.quadraticCurveTo(-10, -12, -5, -18);
    c.bezierCurveTo(5, -31, 22, -23, 21, -12);
    c.quadraticCurveTo(25, -10, 25, -5);
    c.quadraticCurveTo(22, -1, 18, 0);
    c.quadraticCurveTo(28, 20, 4, 23);
    c.quadraticCurveTo(-16, 23, -21, 8);
    c.closePath();
    c.fillStyle = yellow;
    c.fill();
    c.strokeStyle = ink;
    c.lineWidth = 3;
    c.stroke();
    shape(c, [[19, -11], [28, -10], [31, -6], [27, -3], [18, -3]], orange, ink, 2.5);
    ellipse(c, 12, -15, 2.7, 3.2, ink);
    ellipse(c, 3, -21, 5, 2, cream);
    c.beginPath();
    c.moveTo(-14, 9);
    c.quadraticCurveTo(-5, 16, 8, 8);
    c.strokeStyle = "#ed9b31";
    c.lineWidth = 2.5;
    c.stroke();
    c.restore();
  }

  function ball(c, x, y, radius, rot) {
    c.save();
    c.translate(x, y);
    c.rotate(rot);
    const gloss = c.createLinearGradient(-radius * .8, -radius, radius * .6, radius);
    gloss.addColorStop(0, "#92adb9");
    gloss.addColorStop(.34, "#6668c6");
    gloss.addColorStop(1, "#2b2964");
    ellipse(c, 0, 0, radius, radius, gloss, ink, 4);
    c.beginPath();
    c.arc(0, 0, radius * .72, 2.95, 5);
    c.lineWidth = 4;
    c.strokeStyle = "#c3d5f7";
    c.stroke();
    for (const [a, b] of [[.14, -.24], [.41, -.04], [.04, .14]]) {
      ellipse(c, a * radius, b * radius, radius * .13, radius * .105, "#191a3e", "#9d9bd9", 1);
    }
    c.restore();
  }

  function crate(c, x, y, w) {
    box(c, x - w / 2, y - w, w, w, 3, "#f4ab57");
    shape(c, [[x - w / 2 + 3, y - w + 4], [x + w / 2 - 4, y - 5], [x + w / 2 - 4, y - 15], [x - w / 2 + 13, y - w + 4]], "#d57843", null);
    box(c, x - w / 2 + 4, y - w + 4, w - 8, w - 8, 2, null, "#9c5437", 1.8);
    ellipse(c, x - w / 2 + 8, y - 9, 1.7, 1.7, ink);
    ellipse(c, x + w / 2 - 8, y - w + 9, 1.7, 1.7, ink);
    label(c, "✦", x, y - w / 2 + 2, w * .36, "#fff1b9", "center");
  }

  function stack(c, i) {
    const x = 501 + i * 39;
    const rows = [1, 3, 2][i];
    for (let row = 0; row < rows; row++) crate(c, x, 416 - row * 31, 32);
    duck(c, x - 1, 409 - rows * 31, i === 1 ? .68 : .52, i === 0 ? -.15 : .10);
  }

  function bathtub(c, x, y, mode, tilt, ghost = false) {
    c.save();
    c.translate(x, y);
    c.rotate(tilt);
    if (ghost) {
      c.shadowColor = "#fff3aa";
      c.shadowBlur = 14;
    }
    const body = mode === "parcel" ? "#ffd06a" : mode === "pinball" ? "#fc9dcc" : "#a1e5df";
    const shadow = mode === "parcel" ? "#de8745" : mode === "pinball" ? "#b85291" : "#449fb6";
    box(c, -39, 17, 16, 15, 3, navy);
    box(c, 25, 17, 16, 15, 3, navy);
    c.beginPath();
    c.moveTo(-59, -13);
    c.lineTo(61, -13);
    c.lineTo(56, 11);
    c.quadraticCurveTo(49, 26, 31, 26);
    c.lineTo(-30, 26);
    c.quadraticCurveTo(-45, 26, -53, 12);
    c.closePath();
    c.fillStyle = shadow;
    c.fill();
    c.strokeStyle = ink;
    c.lineWidth = 4;
    c.stroke();
    c.shadowBlur = 0;
    shape(c, [[-48, -7], [52, -7], [47, 7], [35, 13], [-39, 13]], body, null);
    box(c, -62, -22, 126, 15, 6, "#fff7d9", ink, 4);
    line(c, [[-49, -17], [32, -17]], body, 3);
    line(c, [[44, -21], [44, -36], [34, -39], [27, -33]], ink, 7);
    line(c, [[44, -23], [44, -35], [34, -38], [29, -34]], cream, 3);
    box(c, -13, -1, 27, 12, 4, cream, ink, 2);
    label(c, mode === "parcel" ? "P" : mode === "pinball" ? "!" : "TUB", 0, 5, 8, ink, "center");
    c.restore();
  }

  function parcel(c, x, y, scale = 1) {
    c.save();
    c.translate(x, y);
    c.scale(scale, scale);
    box(c, -18, -15, 36, 29, 3, "#ffc269");
    box(c, -5, -14, 10, 27, 1, "#f8e8ad", null);
    line(c, [[-15, -15], [12, -15]], "#fff3c0", 2);
    label(c, "↑", 11, 6, 10);
    c.restore();
  }

  function basket(c, x, y, loaded = false) {
    if (loaded) parcel(c, x, y - 14, .78);
    shape(c, [[x - 44, y], [x + 44, y], [x + 34, y + 24], [x - 34, y + 24]], orange);
    box(c, x - 45, y - 5, 90, 8, 3, cream);
    for (let i = -24; i <= 24; i += 12) line(c, [[x + i, y + 7], [x + i, y + 17]], "#9b4860", 2);
    ellipse(c, x - 24, y + 25, 6, 6, navy, ink, 2);
    ellipse(c, x + 24, y + 25, 6, 6, navy, ink, 2);
  }

  function gate(c, band, isHigh) {
    const y = band[0];
    const h = band[1] - y;
    const color = isHigh ? pink : mint;
    box(c, 916, y - 3, 79, h + 6, 3, "#3d4679", ink, 4);
    box(c, 935, y + 5, 60, h - 10, 1, "#232953", null);
    const light = c.createLinearGradient(938, y, 990, y);
    light.addColorStop(0, color);
    light.addColorStop(1, "#52649a");
    box(c, 916, y - 3, 17, h + 6, 2, color, ink, 3);
    box(c, 932, y + 6, 5, h - 12, 2, light, null);
    for (let i = y + 18; i < y + h - 7; i += 17) {
      line(c, [[949, i], [990, i]], "#505b88", 1.5);
    }
    const plaqueY = y - 28;
    box(c, 900, plaqueY, 89, 27, 4, color);
    label(c, isHigh ? "HIGH ↗" : "LOW →", 945, plaqueY + 13, 19, ink, "center");
  }

  function base(c, bay, mode, order) {
    const gradient = c.createLinearGradient(0, 40, 0, H);
    gradient.addColorStop(0, "#8ed7e2");
    gradient.addColorStop(1, "#5cafcc");
    box(c, 0, 0, W, H, 0, gradient, null);
    const glow = c.createLinearGradient(0, 190, 460, 260);
    glow.addColorStop(0, "#e3f4cd88");
    glow.addColorStop(1, "#e3f4cd00");
    shape(c, [[0, 65], [157, 65], [480, 409], [267, 409], [0, 249]], glow, null);
    shape(c, [[151, 73], [180, 73], [544, 410], [518, 410]], "#fff5c545", null);

    for (let x = 5; x < W; x += 46) {
      for (let y = 47; y < H - 55; y += 37) {
        ellipse(c, x + (y % 3), y, 1.2, 1.2, "#3c639a30");
      }
    }

    // Roof and the painted warehouse superstructure.
    box(c, 0, 0, W, 31, 0, "#26305c", null);
    box(c, 0, 30, W, 11, 0, "#576da2", ink, 2);
    for (let x = 1; x < W; x += 165) {
      shape(c, [[x, 34], [x + 19, 34], [x + 62, 78], [x + 50, 85]], "#659bbb", "#5377a0", 2);
      ellipse(c, x + 13, 35, 2.7, 2.7, cream);
      ellipse(c, x + 52, 76, 2.7, 2.7, cream);
    }
    for (const x of [165, 446, 748]) {
      line(c, [[x, 34], [x, 54]], ink, 4);
      box(c, x - 20, 53, 41, 9, 3, "#5d689d", ink, 2);
      box(c, x - 18, 60, 37, 5, 2, cream, null);
    }
    for (const x of [70, 396, 870]) {
      box(c, x, 42, 11, 376, 0, "#62a6c3", "#648ba9", 2);
      for (const y of [102, 166, 250, 365]) ellipse(c, x + 5, y, 2.5, 2.5, "#3a6c9d");
    }

    // Decorative ventilation and painted window panels sit behind the play plane.
    for (const x of [450, 626]) {
      box(c, x, 111, 139, 101, 4, "#62a8bd", "#4d86ad", 3);
      box(c, x + 7, 118, 125, 87, 3, "#9cdde1", "#5e9dba", 2);
      for (let i = 1; i < 4; i++) line(c, [[x + 7 + i * 31, 119], [x + 7 + i * 31, 204]], "#6eb2c5", 2.5);
      line(c, [[x + 8, 164], [x + 131, 164]], "#6eb2c5", 2.5);
      shape(c, [[x + 19, 119], [x + 42, 119], [x + 95, 205], [x + 60, 205]], "#e5f2d66a", null);
    }
    box(c, 24, 218, 111, 94, 6, "#74b9d2", "#5296b5", 3);
    for (let y = 229; y < 297; y += 10) line(c, [[38, y], [121, y]], "#4c8caf", 3);
    line(c, [[20, 331], [20, 356], [84, 356], [84, 393]], "#466e9d", 14);
    line(c, [[20, 331], [20, 356], [84, 356], [84, 393]], "#578db3", 8);

    box(c, 0, 416, W, 40, 0, "#3b4f88", null);
    stripe(c, 0, 417, W, 11, 8, "#262d59", "#f5ca66", 22);
    line(c, [[0, 416], [1000, 416]], ink, 3);
    for (let x = 1; x < W; x += 96) {
      line(c, [[x, 430], [x + 10, 455]], "#28335f", 2);
      ellipse(c, x + 33, 441, 3, 3, "#7481ac");
      ellipse(c, x + 72, 441, 3, 3, "#7481ac");
    }
    for (const x of [153, 285, 410]) {
      shape(c, [[x, bay.railY + 38], [x + 16, bay.railY + 38], [x + 16, 416], [x + 2, 416]], navy, ink, 2);
    }
    box(c, 124, bay.railY + 32, 365, 14, 4, "#ebbb64", ink, 3);
    line(c, [[130, bay.railY + 35], [480, bay.railY + 35]], "#fff2b1", 2);
    for (let x = 145; x <= 479; x += 24) line(c, [[x, bay.railY + 42], [x + 5, bay.railY + 35]], "#b58551", 2);
    box(c, 124, bay.railY + 26, 11, 22, 2, orange);
    box(c, 479, bay.railY + 26, 11, 22, 2, orange);

    if (mode === "relay") {
      const x = bay.rampX;
      const y = bay.rampY + 27;
      shape(c, [[x + 112, y - 21], [x + 123, y - 24], [x + 142, 417], [x + 129, 417]], "#445c9a", ink, 3);
      shape(c, [[x, y], [x + 136, y - 58], [x + 145, y - 48], [x + 8, y + 10]], pink, ink, 4);
      line(c, [[x + 14, y + 1], [x + 138, y - 52]], "#a95184", 2, [9, 7]);
      box(c, x + 122, y - 69, 15, 16, 2, yellow, ink, 3);
      box(c, x + 44, y + 23, 80, 22, 4, "#3f578f", ink, 2);
      label(c, "SPRING", x + 84, y + 35, 12, "#fce6ca", "center");
    } else if (mode === "pinball") {
      box(c, 529, 393, 142, 23, 5, "#515b9f", ink, 3);
      stripe(c, 535, 396, 129, 8, 6, "#8267a9", yellow, 21);
      label(c, "FLIP ZONE", 600, 408, 12, cream, "center");
      for (const t of physics.targets(order)) line(c, [[t.x, 39], [t.x, t.y]], "#6983ab", 2, [5, 5]);
    } else {
      box(c, 432, 402, 466, 14, 4, "#515b9f");
      for (let x = 447; x < 883; x += 25) line(c, [[x, 406], [x, 414]], "#aabbe7", 2);
      box(c, 764, 322, 100, 21, 4, "#fff4cf");
      label(c, "DELIVERY", 814, 333, 14, ink, "center");
    }

    box(c, 911, 35, 89, 381, 0, "#50649a", ink, 4);
    stripe(c, 916, 45, 80, 14, 10, "#343f71", "#7589b4", 20);
    for (let y = 76; y <= 404; y += 25) ellipse(c, 994, y, 2, 2, "#a2b5d5");
    gate(c, bay.high, true);
    gate(c, bay.low, false);
  }

  function trail(c, entry, scrub) {
    const points = [];
    for (let i = 0; i <= 100; i += 2) {
      const p = physics.angles(entry, i);
      points.push([p.x, p.y]);
    }
    line(c, points, "#3e648e", 2.6, [2, 7]);
    line(c, points.slice(0, Math.floor(scrub / 2) + 1), "#fff5d8", 2.8, [3, 5]);
    const start = points[0];
    ellipse(c, start[0], start[1], 7, 7, cream, ink, 2);
    const end = points[50];
    ellipse(c, end[0], end[1], 6, 6, blue, ink, 2);
    label(c, "BALL TRAIL", Math.min(start[0] + 6, 65), Math.max(100, start[1] - 29), 15);
  }

  function forecast(c, preview, mode) {
    const points = preview.points;
    if (!points.length) return;
    const route = preview.state.end;
    const color = route === "high" ? pink : route === "low" ? mint : cream;
    for (const point of points) ellipse(c, point.x, point.y, 3.3, 3.3, color, ink, 1.4);
    const end = points[points.length - 1];
    if (mode === "relay") {
      ellipse(c, end.x, end.y, 9, 9, color, ink, 2);
      if (!preview.state.exit) {
        line(c, [[end.x - 4, end.y - 4], [end.x + 4, end.y + 4]], ink, 2);
        line(c, [[end.x - 4, end.y + 4], [end.x + 4, end.y - 4]], ink, 2);
      }
    }
  }

  function burst(c, x, y, r, text, color) {
    const points = [];
    for (let i = 0; i < 20; i++) {
      const angle = (i * Math.PI) / 10;
      const radius = r * (i % 2 === 0 ? 1 : .65);
      points.push([x + Math.cos(angle) * radius, y + Math.sin(angle) * radius * .73]);
    }
    shape(c, points, color, ink, 3);
    if (text) label(c, text, x, y, r * .52, ink, "center");
  }

  function paddle(c, x, y, turn, safe) {
    c.save();
    c.translate(x, y);
    c.rotate(turn);
    box(c, -36, -8, 88, 17, 8, safe ? mint : pink, ink, 4);
    ellipse(c, -24, 0, 6, 6, cream, ink, 2);
    c.restore();
  }

  function target(c, t, done) {
    ellipse(c, t.x, t.y, 22, 22, done ? mint : "#ff94bc", ink, 4);
    ellipse(c, t.x, t.y, 14, 14, cream, ink, 2);
    label(c, done ? "✓" : String(t.id), t.x, t.y, 17, ink, "center");
  }

  function createStage(canvas) {
    const c = canvas.getContext("2d", { alpha: false });
    const staticCanvas = document.createElement("canvas");
    const staticContext = staticCanvas.getContext("2d", { alpha: false });
    let cache = "";

    function render(scene) {
      const { bay, entry, mode, state, settings, preview, particles, flash, replay } = scene;
      const rect = canvas.getBoundingClientRect();
      const scale = Math.min(2.1, window.devicePixelRatio || 1);
      const width = Math.max(1, Math.round(rect.width * scale));
      const height = Math.max(1, Math.round(rect.height * scale));
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = staticCanvas.width = width;
        canvas.height = staticCanvas.height = height;
        cache = "";
      }
      const key = bay.name + mode + settings.order + width + height;
      if (key !== cache) {
        staticContext.setTransform(width / W, 0, 0, height / H, 0, 0);
        staticContext.lineCap = "round";
        staticContext.lineJoin = "round";
        base(staticContext, bay, mode, settings.order);
        cache = key;
      }
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.drawImage(staticCanvas, 0, 0);
      c.setTransform(width / W, 0, 0, height / H, 0, 0);
      c.lineCap = "round";
      c.lineJoin = "round";

      const source = physics.angles(entry, settings.scrub);
      if (!state) {
        trail(c, entry, settings.scrub);
        forecast(c, preview, mode);
      }
      for (let i = 0; i < 3; i++) {
        if (!state || !(state.ducks & (1 << i))) stack(c, i);
      }
      if (mode === "pinball") {
        physics.targets(settings.order).forEach((t, i) => target(c, t, i < (state?.target || 0)));
        const lit = state && physics.flipReady(state);
        paddle(c, 596, 387, state?.paddle >= 0 && state.tick - state.paddle < 28 ? -.47 : -.1, lit);
      }
      if (mode === "parcel") {
        const object = state?.parcel;
        const travel = object?.result === "caught" ? Math.min(1, (state.tick - object.tick) / 45) : 0;
        const x = physics.basketX(settings.basket);
        if (state && !state.end && !object?.result) {
          const landing = physics.dropPreview(state);
          if (landing <= 930) {
            const color = Math.abs(landing - x) <= 43 ? mint : cream;
            line(c, [[landing, 322], [landing, 359]], ink, 4, [3, 5]);
            shape(c, [[landing - 10, 352], [landing + 10, 352], [landing, 365]], color, ink, 2.5);
          }
        }
        basket(c, x + (815 - x) * travel, 371 - travel * 46, object?.result === "caught");
        if (object && object.result !== "caught") parcel(c, object.x, object.y);
      }

      if (!state || state.tick < 110) {
        const fall = state ? state.tick / 120 : 0;
        ball(c, source.x, Math.min(393, source.y + 570 * fall * fall / 2), 24, -.62 + fall * 3.4);
      }
      if (!state) arrow(c, source.x + 24, source.y, source.vx, source.vy, 101);
      const x = state?.x || physics.railX(settings.rail);
      const y = state?.y || bay.railY;
      const tilt = state ? physics.clamp(Math.atan2(state.vy, state.vx) * .37, -.31, .28) : 0;
      if (state && state.tick < 40) {
        const color = state.tick < 14 ? cream : yellow;
        const leap = reducedMotion.matches ? 1 : Math.min(1, state.tick / 13);
        const atX = source.x + 24 + (x + 50 - source.x - 24) * leap;
        const atY = source.y + (y - 27 - source.y) * leap;
        arrow(c, atX, atY, state.vx, state.vy, 71, color, 3);
      }
      if (!state) {
        const lx = physics.railX(settings.rail);
        box(c, lx - 58, bay.railY + 55, 116, 27, 5, yellow, ink, 3);
        label(c, "TRANSFER", lx, bay.railY + 68, 17, ink, "center");
      }
      if (mode === "parcel" && !state?.parcel) parcel(c, x - 22, y - 30, .8);
      bathtub(c, x, y, mode, tilt, !state);
      for (const p of particles) {
        c.save();
        c.globalAlpha = Math.min(1, p.ttl * 3);
        if (p.duck) duck(c, p.x, p.y, p.scale, p.rot);
        else {
          c.translate(p.x, p.y);
          c.rotate(p.rot);
          box(c, -p.scale, -p.scale, p.scale * 2, p.scale * 2, 1, p.color, ink, 1.5);
        }
        c.restore();
      }
      if (flash?.ttl > 0) burst(c, flash.x, flash.y, flash.radius, flash.word, flash.color);
      if (replay) {
        box(c, 22, 53, 109, 29, 4, "#fff4cf", ink, 3);
        label(c, "▶ REPLAY", 76, 68, 17, ink, "center");
      }
    }
    return { render };
  }

  function entryCard(canvas, entry) {
    const c = canvas.getContext("2d");
    const w = canvas.width;
    const h = canvas.height;
    c.clearRect(0, 0, w, h);
    c.lineJoin = "round";
    c.lineCap = "round";
    for (let x = 22; x < w; x += 34) line(c, [[x, 0], [x, h]], "#52659d", 1, [1, 6]);
    for (let y = 15; y < h; y += 30) line(c, [[0, y], [w, y]], "#52659d", 1, [1, 6]);
    line(c, [[58, h - 31], [w - 31, h - 31]], "#9babc9", 1.5, [4, 8]);
    const startX = w * .28;
    ball(c, startX, h * .61, 31, -.55);
    const slope = physics.clamp(entry.vy / entry.vx, -.5, .42);
    c.save();
    c.translate(startX + 37, h * .61);
    c.scale(2.12, 2.12);
    arrow(c, 0, 0, 500, 500 * slope, 93, entry.route === "high" ? pink : entry.route === "low" ? mint : yellow, 2.5);
    c.restore();
  }

  function kitCards(pinball, cargo) {
    for (const [canvas, mode] of [[pinball, "pinball"], [cargo, "parcel"]]) {
      const c = canvas.getContext("2d");
      c.save();
      c.scale(1.56, 1.56);
      c.lineCap = "round";
      c.lineJoin = "round";
      const isPin = mode === "pinball";
      burst(c, 88, 71, 76, "", isPin ? "#ebdcff" : "#ffe493");
      if (isPin) {
        target(c, { x: 116, y: 45, id: 2 }, false);
        target(c, { x: 67, y: 57, id: 1 }, true);
        paddle(c, 88, 96, -.45, false);
      } else {
        basket(c, 88, 92, false);
        parcel(c, 88, 67, 1.28);
        line(c, [[72, 36], [70, 48]], ink, 3);
        line(c, [[104, 35], [105, 46]], ink, 3);
      }
      c.restore();
    }
  }

  window.PassArt = { createStage, entryCard, kitCards };
})();

