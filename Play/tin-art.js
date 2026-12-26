(() => {
  "use strict";

  const INK = "#193958";
  const THEMES = [
    { light: "#ff8c83", mid: "#ef505b", dark: "#b83254", print: "#ffbdae", shade: "#8f294b" },
    { light: "#c291fa", mid: "#925cce", dark: "#603c9b", print: "#e3baff", shade: "#503181" },
    { light: "#82e0b4", mid: "#3db891", dark: "#278474", print: "#b4f2c1", shade: "#1b665f" },
    { light: "#ffe08a", mid: "#ffba4a", dark: "#d78834", print: "#fff1b3", shade: "#92542a" },
  ];

  function gradient(ctx, x0, y0, x1, y1, colors) {
    const result = ctx.createLinearGradient(x0, y0, x1, y1);
    colors.forEach((color, index) => result.addColorStop(index / (colors.length - 1), color));
    return result;
  }

  function paint(ctx, fill, stroke, width = 2) {
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill();
    }
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = width;
      ctx.stroke();
    }
  }

  function round(ctx, x, y, width, height, radius, fill, stroke, weight) {
    ctx.beginPath();
    ctx.roundRect(x, y, width, height, radius);
    paint(ctx, fill, stroke, weight);
  }

  function oval(ctx, x, y, rx, ry, fill, stroke, weight) {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    paint(ctx, fill, stroke, weight);
  }

  function line(ctx, color, width, ...points) {
    ctx.beginPath();
    ctx.moveTo(points[0], points[1]);
    for (let i = 2; i < points.length; i += 2) ctx.lineTo(points[i], points[i + 1]);
    paint(ctx, null, color, width);
  }

  function cloud(ctx, x, y, scale) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    ctx.beginPath();
    ctx.moveTo(-53, 12);
    ctx.bezierCurveTo(-75, 13, -71, -8, -50, -8);
    ctx.bezierCurveTo(-50, -30, -19, -35, -12, -17);
    ctx.bezierCurveTo(-2, -47, 29, -39, 39, -13);
    ctx.bezierCurveTo(68, -20, 77, 13, 55, 13);
    ctx.closePath();
    paint(ctx, gradient(ctx, 0, -32, 0, 13, ["#fffef6", "#f4fcff", "#bfe6f4"]));
    ctx.restore();
  }

  function wheel(ctx, x, y, time) {
    ctx.save();
    ctx.translate(x, y);
    ctx.globalAlpha *= 0.74;
    line(ctx, "#639fbd", 6, -34, 153, 0, 0, 44, 153);
    line(ctx, "#e3f5fa", 2, -32, 153, 0, 4, 42, 153);
    oval(ctx, 0, 0, 85, 85, null, "#6faac8", 6);
    oval(ctx, 0, 0, 84, 84, null, "#e2f6ff", 2);
    oval(ctx, 0, 0, 72, 72, null, "#8cc1d4", 2);
    const gondolas = ["#e99a91", "#e8c47e", "#83c8b2", "#abaddb"];
    for (let i = 0; i < 8; i++) {
      const angle = i * Math.PI / 4 + time * 0.075;
      const spokeX = Math.cos(angle) * 84;
      const spokeY = Math.sin(angle) * 84;
      line(ctx, "#86b7ce", 1.6, 0, 0, spokeX, spokeY);
      line(ctx, "#6398b7", 1.8, spokeX, spokeY, spokeX, spokeY + 10);
      round(ctx, spokeX - 9, spokeY + 8, 18, 12, 3, gondolas[i % 4], "#75a5be", 1.5);
      round(ctx, spokeX - 6.5, spokeY + 10, 13, 4, 1.5, "#e9f7f6");
    }
    oval(ctx, 0, 0, 13, 13, "#f5daa2", "#78adc2", 2);
    oval(ctx, 0, 0, 5, 5, "#8bb8cb");
    ctx.restore();
  }

  function trees(ctx, shift) {
    const colors = [
      ["#b3dfb9", "#84c8ae"],
      ["#8ed4ab", "#58bba3"],
      ["#a5d5a5", "#64b69d"],
      ["#7acdb0", "#50af9e"],
    ];

    for (let index = -1; index < 13; index++) {
      const x = index * 67 - shift;
      const height = 26 + ((index + 2) * 17) % 44;
      const y = 424 - height;
      const tint = colors[(index + 4) % colors.length];
      line(ctx, "#75ad9c", 4, x, y + 19, x, 444);
      oval(ctx, x - 8, y + 13, 22, 23, tint[1]);
      oval(ctx, x + 7, y + 12, 22, 23, tint[1]);
      oval(ctx, x - 1, y, 23, 28, gradient(ctx, x, y - 30, x, y + 29, tint));
      ctx.beginPath();
      ctx.moveTo(x - 15, y - 5);
      ctx.quadraticCurveTo(x - 13, y - 21, x + 1, y - 21);
      paint(ctx, null, "#d2ecd0", 1.8);
    }
  }

  function pool(ctx, time, scroll) {
    ctx.fillStyle = gradient(ctx, 0, 457, 0, 530, ["#29b8ca", "#45d3da", "#1198be"]);
    ctx.fillRect(0, 457, 720, 73);
    ctx.fillStyle = "#2a9fb5";
    ctx.fillRect(0, 458, 720, 4);
    ctx.beginPath();
    ctx.moveTo(0, 460);
    for (let x = 0; x <= 720; x += 12) {
      ctx.lineTo(x, 463 + Math.sin(x * 0.046 + time - scroll * 0.015) * 1.5);
    }
    paint(ctx, null, "#c5fbf4", 2);
    for (let index = 0; index < 29; index++) {
      const row = index % 6;
      const x = ((index * 119 + 24 + time * (5 + row) - scroll * 0.17) % 800 + 800) % 800 - 40;
      const y = 472 + row * 10 + Math.cos(index) * 3;
      const length = 12 + (index * 29) % 60;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.bezierCurveTo(x + length * 0.27, y - 2, x + length * 0.7, y + 3, x + length, y);
      paint(ctx, null, row % 3 ? "rgba(207,255,244,.54)" : "rgba(0,126,165,.23)", row % 3 ? 1.7 : 2.2);
    }
    for (let i = 0; i < 5; i++) {
      const x = ((i * 151 + 26 - scroll * 0.21) % 750 + 750) % 750 - 10;
      const y = 478 + (i % 3) * 17 + Math.sin(time * 2 + i);
      const radius = 2 + (1 + Math.sin(time * 2 + i)) * 3;
      oval(ctx, x, y, radius * 3, radius * 0.62, null, "rgba(217,255,249,.63)", 1.25);
      oval(ctx, x + 3, y - 5 - radius, 1.6, 2.3, "rgba(221,255,247,.8)");
    }
  }

  function scene(ctx, time, scroll) {
    ctx.save();
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.fillStyle = gradient(ctx, 0, 0, 0, 457, ["#74c4ee", "#acedf2", "#e3f7db"]);
    ctx.fillRect(0, 0, 720, 530);

    const sunX = 590 - (scroll * 0.025) % 135;
    const sun = ctx.createRadialGradient(sunX, 84, 16, sunX, 84, 102);
    sun.addColorStop(0, "rgba(255,248,197,.61)");
    sun.addColorStop(1, "rgba(255,248,197,0)");
    oval(ctx, sunX, 84, 102, 102, sun);
    oval(ctx, sunX, 84, 32, 32, "#fff7cc");
    oval(ctx, sunX, 84, 40, 40, null, "rgba(255,252,221,.49)", 2);
    cloud(ctx, 120 - (scroll * 0.08 + time * 3) % 110, 101, 1.1);
    cloud(ctx, 368 - (scroll * 0.055 + time * 2.3) % 140, 149, 0.77);
    cloud(ctx, 706 - (scroll * 0.065 + time * 2.5) % 125, 128, 1.18);
    cloud(ctx, 129 - (scroll * 0.065 + time * 2) % 78, 241, 0.49);
    cloud(ctx, 464 - (scroll * 0.05 + time * 1.7) % 72, 236, 0.43);

    wheel(ctx, 263 - (scroll * 0.10) % 250, 279, time);

    ctx.save();
    ctx.translate(565 - (scroll * 0.16) % 270, 0);
    round(ctx, -41, 359, 82, 79, 4, "#b5dade", "#84baca");
    round(ctx, 47, 386, 50, 53, 3, "#b5dbd6", "#8bbcc5");
    ctx.beginPath();
    ctx.moveTo(-53, 361);
    ctx.quadraticCurveTo(-18, 346, 0, 314);
    ctx.quadraticCurveTo(19, 345, 53, 361);
    ctx.closePath();
    paint(ctx, "#d293ab", "#ae94b8", 2);
    ctx.beginPath();
    ctx.moveTo(-20, 360);
    ctx.quadraticCurveTo(-4, 342, 0, 318);
    ctx.quadraticCurveTo(6, 342, 20, 360);
    ctx.closePath();
    paint(ctx, "#f2c2bf");
    line(ctx, "#819fbb", 1.5, 1, 319, 1, 299);
    ctx.beginPath();
    ctx.moveTo(2, 299);
    ctx.lineTo(23, 301);
    ctx.lineTo(2, 308);
    paint(ctx, "#e7a0a2");
    for (let i = -1; i <= 1; i++) {
      round(ctx, i * 22 - 6, 372, 12, 27, 6, "#e5efdb", "#8ebfc7", 1.25);
    }
    ctx.restore();

    const drift = (scroll * 0.19) % 67;
    ctx.beginPath();
    ctx.moveTo(0, 369);
    ctx.bezierCurveTo(168, 346, 206, 385, 338, 373);
    ctx.bezierCurveTo(488, 364, 612, 349, 720, 366);
    ctx.lineTo(720, 459);
    ctx.lineTo(0, 459);
    ctx.closePath();
    paint(ctx, gradient(ctx, 0, 355, 0, 454, ["#c3e8be", "#88cbb0"]));
    trees(ctx, drift);

    ctx.beginPath();
    ctx.moveTo(-12, 353);
    ctx.quadraticCurveTo(348, 452, 731, 337);
    paint(ctx, null, "#84aaa5", 1.3);
    const flags = ["#ef9a90", "#f5d075", "#a7a3d3", "#72cbb3"];
    for (let i = 0; i <= 18; i++) {
      const u = i / 18;
      const x = -12 + 720 * u;
      const y = 353 * (1 - u) ** 2 + 904 * u * (1 - u) + 337 * u ** 2;
      const flutter = Math.sin(time * 2 + i * 0.58) * 2;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + 13, y + (0.5 - u) * 6);
      ctx.lineTo(x + 7 + flutter, y + 12);
      ctx.closePath();
      paint(ctx, flags[i % flags.length]);
    }

    ctx.fillStyle = gradient(ctx, 0, 433, 0, 457, ["#d3f0cb", "#8ecbc0"]);
    ctx.fillRect(0, 433, 720, 24);
    for (let i = -1; i < 24; i++) {
      const x = i * 34 - (scroll * 0.25) % 34;
      line(ctx, "#a0cbbb", 3, x, 434, x, 453);
      line(ctx, "#e2f5da", 1, x - 1, 435, x - 1, 451);
    }
    line(ctx, "#e5f9db", 4, 0, 433, 720, 433);
    line(ctx, "#f5edae", 6, 0, 455, 720, 455);
    line(ctx, "#fffae2", 1.25, 0, 453, 720, 453);
    pool(ctx, time, scroll);
    ctx.restore();
  }

  function rider(ctx, x, y, angle, time) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    for (const axle of [-18, 19]) {
      oval(ctx, axle, -8, 7.5, 7.5, "#315575", INK, 1.8);
      oval(ctx, axle, -8, 4.5, 4.5, "#8de0d7", INK, 1.3);
      const phase = time * 12;
      line(ctx, "#f0fff3", 1.3, axle - Math.cos(phase) * 2, -8 - Math.sin(phase) * 2, axle + Math.cos(phase) * 2, -8 + Math.sin(phase) * 2);
    }
    round(ctx, -30, -17, 60, 8, 4, "#117f92", INK, 2.3);
    line(ctx, "#9ff3dc", 1.6, -24, -15, 24, -15);

    const down = gradient(ctx, 0, -41, 0, -15, ["#fff08b", "#ffd660", "#f6a637"]);
    ctx.beginPath();
    ctx.moveTo(-7, -38);
    ctx.bezierCurveTo(-14, -34, -19, -36, -26, -41);
    ctx.bezierCurveTo(-30, -32, -23, -17, -10, -15);
    ctx.bezierCurveTo(4, -12, 22, -17, 23, -28);
    ctx.bezierCurveTo(23, -38, 10, -42, -7, -38);
    ctx.closePath();
    paint(ctx, down, INK, 1.9);

    ctx.beginPath();
    ctx.moveTo(3, -31);
    ctx.bezierCurveTo(-4, -34, -13, -32, -15, -28);
    ctx.bezierCurveTo(-10, -20, 3, -20, 7, -27);
    paint(ctx, "#ffcb54", "#d98b37", 1.35);
    line(ctx, "#fff19a", 1.4, -10, -27, -5, -26, 0, -27);

    oval(ctx, 11, -45, 15, 15, "#ffdc64", INK, 2);
    ctx.beginPath();
    ctx.moveTo(19, -43);
    ctx.bezierCurveTo(25, -46, 35, -44, 34, -39);
    ctx.bezierCurveTo(33, -36, 24, -35, 19, -38);
    ctx.closePath();
    paint(ctx, "#ff9c52", INK, 1.7);
    line(ctx, "#ffd380", 1.4, 24, -42, 30, -41);

    ctx.beginPath();
    ctx.moveTo(-5, -45);
    ctx.bezierCurveTo(-10, -56, -2, -66, 10, -67);
    ctx.bezierCurveTo(23, -68, 30, -59, 28, -50);
    ctx.bezierCurveTo(20, -47, 6, -46, -5, -45);
    ctx.closePath();
    paint(ctx, gradient(ctx, 0, -67, 0, -46, ["#ff9586", "#eb4c57", "#ce3552"]), INK, 2.1);
    ctx.beginPath();
    ctx.moveTo(3, -64);
    ctx.quadraticCurveTo(7, -58, 7, -49);
    paint(ctx, null, "#ffdbab", 3);
    line(ctx, "#ffbfab", 1.5, 15, -63, 20, -62, 23, -59);
    line(ctx, INK, 2, -2, -48, 1, -40, 4, -37);
    oval(ctx, 3, -47, 2.1, 2.1, "#ffe398", INK, 1);
    line(ctx, INK, 3, -1, -51, 11, -52, 25, -53);
    oval(ctx, 21, -51, 7, 5.5, "#a5e4e4", INK, 1.7);
    line(ctx, "#f5fff0", 1.4, 19, -54, 23, -50);
    oval(ctx, 20.5, -46, 1.45, 1.7, INK);
    oval(ctx, 13, -40.5, 3.3, 2, "#f5a85b");
    ctx.restore();
  }

  function pad(ctx, x, y, width, theme, angle, ghost) {
    const tint = THEMES[theme % THEMES.length];
    const half = width / 2;
    ctx.save();
    ctx.translate(x, y);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    if (ghost) ctx.globalAlpha *= 0.43;

    const base = 465 - y;
    if (base > 36) {
      const strutHalf = Math.min(half * 0.36, 21);
      const metal = gradient(ctx, -strutHalf, 0, strutHalf, 0, ["#497a91", "#a4ded8", "#428599"]);
      round(ctx, -strutHalf, 29, strutHalf * 2, base - 26, 5, metal, INK, 2.2);
      line(ctx, "#cef3e8", 1.6, -strutHalf + 5, 39, -strutHalf + 5, base - 7);
      oval(ctx, 0, base + 3, Math.min(half * 0.79, 43), 6, "rgba(10,114,144,.24)");
      round(ctx, -strutHalf - 10, base - 6, strutHalf * 2 + 20, 10, 5, "#65bcb9", INK, 1.8);
      line(ctx, "#a5e5dc", 1.5, -strutHalf - 4, base - 3, strutHalf + 4, base - 3);
    }

    round(ctx, -20, 29, 40, 9, 4, "#87aebb", INK, 2);
    line(ctx, INK, 5.5, 0, 30, 8, 26, -8, 22, 8, 19, -8, 16, 0, 12);
    line(ctx, "#e8f6ec", 2.1, 0, 30, 8, 26, -8, 22, 8, 19, -8, 16, 0, 12);
    ctx.rotate(angle);
    round(ctx, -half, 0, width, 18, 7, tint.dark, INK, 2.5);
    round(ctx, -half + 1, 0, width - 2, 11, 6, gradient(ctx, 0, 0, 0, 12, [tint.light, tint.mid]), INK, 1.65);
    line(ctx, tint.print, 1.6, -half + 7, 3.4, half - 7, 3.4);
    for (const end of [-1, 1]) {
      oval(ctx, end * (half - 11), 13, 2.1, 2.1, "#f5d797", tint.shade, 1);
    }
    oval(ctx, 0, 17, 6, 6, "#bfdad3", INK, 1.6);
    oval(ctx, 0, 17, 2.1, 2.1, "#fff4c8", INK, 1);
    ctx.restore();
  }

  function star(ctx, x, y, time) {
    ctx.save();
    ctx.translate(x, y + Math.sin(time * 4 + x * 0.03) * 2.5);
    ctx.rotate(Math.sin(time * 2.1 + x * 0.02) * 0.13);
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    const glow = ctx.createRadialGradient(0, 0, 3, 0, 0, 30);
    glow.addColorStop(0, "rgba(255,235,134,.64)");
    glow.addColorStop(1, "rgba(255,235,134,0)");
    oval(ctx, 0, 0, 30, 30, glow);
    const points = [[0, -19], [5.7, -8], [18.5, -6.5], [9, 2.1], [11.5, 15.3], [0, 9.3], [-11.5, 15.3], [-9, 2.1], [-18.5, -6.5], [-5.7, -8]];
    function outline(offset, fill, edge) {
      ctx.beginPath();
      points.forEach(([px, py], index) => {
        if (index === 0) ctx.moveTo(px, py + offset);
        else ctx.lineTo(px, py + offset);
      });
      ctx.closePath();
      paint(ctx, fill, edge, 2.1);
    }
    outline(3, "#d68b2f", INK);
    outline(0, gradient(ctx, 0, -19, 0, 16, ["#fff5a1", "#ffd960", "#f6ac37"]), "#9f602c");
    line(ctx, "#fff7c1", 2, -13.8, -5.4, -4.4, -6.6, -0.5, -14.3);
    line(ctx, "#ffe99d", 1.6, -7.8, 11.1, 0, 6.7, 7.1, 10);
    oval(ctx, 3, -3, 2.7, 2.7, "#fff1a5");
    const glint = 0.57 + Math.sin(time * 5 + x * 0.04) * 0.32;
    ctx.globalAlpha *= glint;
    line(ctx, "#fffceb", 1.6, 18, -18, 18, -12);
    line(ctx, "#fffceb", 1.6, 15, -15, 21, -15);
    ctx.restore();
  }

  function printTin(ctx, theme, tint) {
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(-43.5, -25, 87, 45, 11);
    ctx.clip();
    if (theme === 0) {
      for (let i = -4; i <= 4; i++) {
        line(ctx, tint.print, 6, i * 15 - 19, 26, i * 15 + 16, -31);
      }
    } else if (theme === 1) {
      for (let i = 0; i < 17; i++) {
        const x = (i * 43) % 84 - 42;
        const y = (i * 31) % 49 - 25;
        oval(ctx, x, y, i % 3 ? 1.15 : 2.5, i % 3 ? 1.15 : 2.5, tint.print);
        if (!(i % 3)) {
          line(ctx, tint.print, 1, x - 4, y, x + 4, y);
          line(ctx, tint.print, 1, x, y - 4, x, y + 4);
        }
      }
      oval(ctx, 16, -11, 7, 7, "#f5cf9e");
      ctx.beginPath();
      ctx.ellipse(16, -11, 11, 4, -0.37, -0.2, Math.PI + 0.3);
      paint(ctx, null, "#fff2c9", 1.45);
    } else if (theme === 2) {
      for (let i = 0; i < 7; i++) {
        const x = (i * 23) % 92 - 46;
        const y = (i * 19) % 42 - 21;
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(i % 2 ? -0.62 : 0.7);
        ctx.beginPath();
        ctx.moveTo(0, 11);
        ctx.quadraticCurveTo(-12, 0, 0, -10);
        ctx.quadraticCurveTo(10, -2, 0, 11);
        paint(ctx, tint.print);
        line(ctx, tint.mid, 1, 0, 7, 0, -5);
        ctx.restore();
      }
    } else {
      ctx.fillStyle = tint.print;
      for (let row = 0; row < 4; row++) {
        for (let col = 0; col < 8; col++) {
          if ((row + col) % 2 === 0) ctx.fillRect(-48 + col * 12, -25 + row * 12, 12, 12);
        }
      }
    }
    ctx.restore();
  }

  function box(ctx, x, y, size, theme, time) {
    const index = theme % THEMES.length;
    const tint = THEMES[index];
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(size / 102, size / 102);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    oval(ctx, 1, 36, 49, 6, "rgba(16,54,74,.18)");
    round(ctx, -18, -37, 36, 18, 6, tint.dark, INK, 2.5);
    round(ctx, -12, -32, 24, 8, 3, "#e0f0e2", INK, 1.5);
    round(ctx, -49, -26, 98, 61, 14, tint.shade, INK, 3);
    round(ctx, -49, -27, 98, 56, 14, gradient(ctx, 0, -27, 0, 29, [tint.light, tint.mid, tint.dark]), INK, 2.5);
    printTin(ctx, index, tint);

    round(ctx, -44, -22, 88, 45, 11, null, tint.shade, 1.2);
    ctx.beginPath();
    ctx.moveTo(-42, -13);
    ctx.quadraticCurveTo(-42, -22, -32, -23);
    ctx.lineTo(32, -23);
    ctx.quadraticCurveTo(39, -23, 42, -18);
    paint(ctx, null, "#fff0dc", 2);
    round(ctx, -49, 18, 98, 9, 4, tint.dark, INK, 1.7);
    line(ctx, tint.light, 1.5, -42, 20.5, 42, 20.5);
    round(ctx, -10, 14, 20, 17, 4, "#f8cc73", INK, 1.75);
    round(ctx, -5.5, 18, 11, 7, 3, "#fff4c2", "#a8753b", 1.25);
    oval(ctx, 0, 25.8, 1.1, 1.1, "#b27847");
    const glint = 0.6 + Math.sin(time * 3.2) * 0.27;
    ctx.globalAlpha *= glint;
    line(ctx, "#fff8d8", 1.4, -32, -17, -23, -17);
    line(ctx, "#fff8d8", 1.4, -18, -17, -14, -17);
    ctx.restore();
  }

  window.TinArt = { scene, rider, pad, star, box };
})();
