'use strict';

window.City = (() => {
  const width = 820, height = 984;
  let rooftop;

  function poly(ctx, points, fill, stroke, weight = 1) {
    ctx.beginPath();
    ctx.moveTo(...points[0]);
    for (let i = 1; i < points.length; i++) ctx.lineTo(...points[i]);
    ctx.closePath();
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = weight; ctx.stroke(); }
  }

  function line(ctx, points, stroke, weight = 1) {
    ctx.beginPath();
    ctx.moveTo(...points[0]);
    for (let i = 1; i < points.length; i++) ctx.lineTo(...points[i]);
    ctx.strokeStyle = stroke;
    ctx.lineWidth = weight;
    ctx.stroke();
  }

  function light(ctx, x, y, rx, ry, color) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(rx, ry);
    const glow = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
    glow.addColorStop(0, color);
    glow.addColorStop(1, 'transparent');
    ctx.fillStyle = glow;
    ctx.fillRect(-1, -1, 2, 2);
    ctx.restore();
  }

  function gradient(ctx, x0, y0, x1, y1, colors) {
    const fill = ctx.createLinearGradient(x0, y0, x1, y1);
    colors.forEach((color, i) => fill.addColorStop(i / (colors.length - 1), color));
    return fill;
  }

  function noise(seed) {
    return () => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 4294967296;
    };
  }

  function cityBlocks(ctx, random) {
    ctx.fillStyle = gradient(ctx, 0, 0, width, height, ['#100e21', '#071224', '#110e1c']);
    ctx.fillRect(0, 0, width, height);
    const lights = ['#408095', '#695979', '#3892a7', '#aa566f', '#ae8963'];
    for (let i = 0; i < 240; i++) {
      const side = i % 4;
      const x = side === 0 ? random() * 40 - 17 : side === 1 ? 787 + random() * 40 : random() * width;
      const y = side === 2 ? random() * 38 - 36 : side === 3 ? 940 + random() * 56 : random() * height;
      const w = 10 + random() * 34, h = 8 + random() * 30, depth = 7 + random() * 18;
      const sign = x < width / 2 ? 1 : -1;
      poly(ctx, [[x,y],[x+w,y],[x+w+depth*sign,y+h+depth],[x+depth*sign,y+h+depth]], '#07101b');
      poly(ctx, [[x,y],[x+w,y],[x+w,y+h],[x,y+h]], i % 3 === 0 ? '#242b45' : '#141b2c', '#2c3045');
      line(ctx, [[x,y+h],[x+w,y+h],[x+w+depth*sign,y+h+depth]], '#312c45');
      for (let row = 0; row < 4; row++) {
        for (let col = 1; col < w / 5; col++) {
          if (random() > .61) continue;
          ctx.fillStyle = lights[Math.floor(random() * lights.length)];
          ctx.fillRect(x + col * 5, y + 3 + row * (h + 6) / 4, 2, 1.6);
        }
      }
    }
    light(ctx, 3, 317, 95, 168, 'rgba(32,177,232,.31)');
    light(ctx, 820, 194, 88, 135, 'rgba(227,41,136,.24)');
    light(ctx, 815, 739, 110, 183, 'rgba(132,42,207,.29)');
    light(ctx, 8, 903, 115, 120, 'rgba(18,133,203,.26)');
  }

  function vent(ctx, x, y, w, tint) {
    ctx.save();
    ctx.translate(x,y);
    poly(ctx, [[-8,2],[w+2,2],[w+10,22],[-2,23]], '#060b16');
    poly(ctx, [[-1,-11],[w,-11],[w+5,-4],[w+5,13],[0,13]], '#101728', '#252f42');
    poly(ctx, [[-1,-11],[w,-11],[w+5,-4],[4,-4]], '#344259', tint);
    for (let i = 0; i < 4; i++) line(ctx, [[6,i*3-1],[w-1,i*3-1]], i % 2 ? '#273952' : '#090f20', 1.5);
    ctx.restore();
  }

  function rails(ctx) {
    const edges = [[[39,22],[780,22]],[[38,22],[22,954]],[[782,22],[798,954]],[[22,954],[798,954]]];
    for (const [edge, [a,b]] of edges.entries()) {
      const top = 8 + (edge === 0 ? 3 : 0);
      line(ctx, [a,b], '#020712', 10);
      line(ctx, [[a[0],a[1] - top],[b[0],b[1] - top]], '#33465e', 4);
      line(ctx, [[a[0],a[1] - top - 1],[b[0],b[1] - top - 1]], '#657487', 1);
      const segments = edge === 0 ? 12 : 15;
      for (let i = 0; i <= segments; i++) {
        const x = a[0] + (b[0] - a[0]) * i / segments;
        const y = a[1] + (b[1] - a[1]) * i / segments;
        line(ctx, [[x,y+4],[x,y-top-4]], '#080d18', 6);
        line(ctx, [[x-1,y+2],[x-1,y-top-4]], '#445368', 1.5);
        if (i % 4 === 2) {
          const cyan = edge === 1 || edge === 3;
          light(ctx, x, y - top, 18, 15, cyan ? '#2188aa90' : '#ab326b9c');
          line(ctx, [[x-2,y-top-1],[x+2,y-top-1]], cyan ? '#75bacb' : '#b97297', 2);
        }
      }
    }
  }

  function paintDeck(ctx) {
    const random = noise(64731);
    cityBlocks(ctx, random);
    const slab = [[35,25],[785,25],[806,961],[14,961]];
    ctx.save();
    poly(ctx, slab, '#101a2b', '#070a15', 7);
    ctx.clip();
    ctx.fillStyle = gradient(ctx, 0, 25, 0, 961, ['#17243b', '#0e192c', '#121b2e']);
    ctx.fillRect(0, 25, width, 940);
    light(ctx, 12, 307, 356, 236, 'rgba(31,125,157,.29)');
    light(ctx, 809, 160, 351, 183, 'rgba(173,42,108,.29)');
    light(ctx, 797, 693, 300, 240, 'rgba(139,49,159,.24)');
    light(ctx, 17, 788, 329, 177, 'rgba(31,118,163,.27)');
    light(ctx, 410, 920, 251, 160, 'rgba(32,107,156,.2)');

    for (let i = 0; i < 18500; i++) {
      const x = random() * width, y = 25 + random() * 937;
      ctx.fillStyle = i % 2 ? '#89a6c515' : '#00020c40';
      ctx.fillRect(x,y,.4 + random() * 2.2,.35 + random() * 1.45);
    }

    const strips = [[18,263,134,163,'47a4bb'],[793,129,186,146,'d35893'],[788,694,158,204,'a461c9'],[24,804,123,153,'3c8fbd']];
    for (const [cx,cy,rx,ry,color] of strips) {
      for (let i = 0; i < 110; i++) {
        const x = cx + (random() - .5) * 2 * rx, y = cy + (random() - .5) * 2 * ry;
        const cutoff = Math.max(0, 1 - Math.hypot((x - cx) / rx, (y - cy) / ry));
        ctx.globalAlpha = cutoff * (.08 + random() * .15);
        line(ctx, [[x,y],[x+1+random()*5,y+3+random()*30]], '#' + color, .5 + random() * 2);
      }
    }
    ctx.globalAlpha = 1;

    for (const y of [177,356,571,792,936]) {
      line(ctx, [[26,y],[301,y+2],[536,y+2],[794,y]], '#07132390', 2);
      line(ctx, [[26,y+2],[300,y+4],[536,y+4],[794,y+2]], '#55708d20');
    }
    for (const x of [174,328,490,644]) {
      line(ctx, [[x,30],[410+(x-410)*1.21,959]], '#0711216c', 2);
    }
    for (const flip of [false, true]) {
      ctx.save();
      if (flip) { ctx.translate(width,0); ctx.scale(-1,1); }
      line(ctx, [[64,55],[49,936]], '#8593a03f', 3);
      line(ctx, [[155,63],[114,936]], '#788c9e2b', 2);
      for (const y of [86,172,266,372,490,621,766,911]) {
        const x = 63 - y * .016;
        line(ctx, [[x,y],[149-y*.044,y+1]], '#8494a038', 2.5);
        line(ctx, [[x+3,y-4],[x+3,y+6]], '#9eb1bf36', 1.5);
      }
      ctx.restore();
    }
    for (const y of [349,478,616,767]) {
      const scale = 1 + y / 1100;
      poly(ctx, [[409,y],[412,y],[412,y+26*scale],[409,y+26*scale]], '#8798a62c');
    }
    ctx.restore();

    rails(ctx);
    for (const [x,y,w,tint] of [[47,46,30,'#547888'],[728,45,35,'#805777'],[27,207,20,'#467b91'],[772,361,19,'#835676'],[26,682,22,'#467b91'],[773,804,20,'#805777'],[54,933,38,'#477587'],[732,933,34,'#7e5877']]) {
      vent(ctx,x,y,w,tint);
    }
  }

  function floor(ctx, time) {
    ctx.save();
    if (!rooftop) {
      rooftop = document.createElement('canvas');
      rooftop.width = width;
      rooftop.height = height;
      paintDeck(rooftop.getContext('2d'));
    }
    ctx.drawImage(rooftop, 0, 0);
    const flicker = .85 + .15 * Math.sin(time * 1.3);
    ctx.globalAlpha = flicker;
    light(ctx, 31, 258, 110, 96, 'rgba(80,207,249,.09)');
    light(ctx, 786, 700, 123, 138, 'rgba(221,96,244,.08)');
    ctx.restore();
  }

  function stripes(ctx, x, y, w, h, spacing, yellow) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(x,y,w,h);
    ctx.clip();
    ctx.fillStyle = '#151b25';
    ctx.fillRect(x,y,w,h);
    for (let k = x - h; k <= x + w + h; k += spacing * 2) {
      poly(ctx, [[k,y],[k+spacing,y],[k+spacing-h*.79,y+h],[k-h*.79,y+h]], yellow);
    }
    ctx.restore();
  }

  function bolt(ctx, x, y, scale, tint) {
    ctx.save();
    ctx.translate(x,y);
    ctx.scale(scale,scale);
    poly(ctx, [[2,-12],[-7,1],[-1,1],[-3,10],[7,-3],[1,-3]], tint);
    ctx.restore();
  }

  function glass(ctx, gate, time) {
    ctx.save();
    ctx.translate(gate.x, gate.y);
    const broken = gate.broken;
    const color = broken ? '#a1ffe1' : '#a4d7ff';
    const pulse = .76 + Math.sin(time * 5 + gate.x) * .19;
    light(ctx,0,5,61,33,'#030913d7');
    light(ctx,0,0,77,26,broken ? '#36f7af65' : '#4786ff72');
    if (!broken) light(ctx,0,-29,61,60,'#6269ff47');

    poly(ctx, [[-30,-8],[28,-8],[40,4],[37,15],[-36,15],[-40,4]], '#090f19', '#556473', 2);
    poly(ctx, [[-30,-8],[28,-8],[40,4],[-40,4]], '#354257', '#81949c');
    stripes(ctx,-35,5,70,8,7,broken ? '#8ca670' : '#f7c96b');
    ctx.fillStyle = '#122034';
    ctx.fillRect(-12,3,24,14);
    bolt(ctx,0,10,.7,color);

    if (broken) {
      for (let i = 0; i < 15; i++) {
        const angle = i * 2.4, radius = 7 + (i * 11) % 41;
        const x = Math.cos(angle) * radius, y = -5 + Math.sin(angle) * radius * .48;
        const lift = Math.sin(time * 3 + i * 1.5) * (2 + i % 6);
        ctx.globalAlpha = .44 + .48 * (1 + Math.cos(time * 6 - i)) / 2;
        poly(ctx, [[x-3,y],[x+1,y-6+lift],[x+4,y+1],[x-1,y+2]], '#319c85', i%3 ? '#6bffd1' : '#d1ffef', 1.3);
      }
      ctx.restore();
      return;
    }

    const caseFill = gradient(ctx,-24,0,26,0,['#457da062','#22286c96','#448be84d']);
    poly(ctx, [[-26,-7],[-26,-54],[-19,-69],[17,-69],[26,-56],[26,-7],[17,-1],[-17,-1]], caseFill, '#7599d7', 2);
    poly(ctx, [[-19,-69],[17,-69],[26,-56],[-26,-54]], '#b9ddff33', '#bcdbffb0');
    line(ctx, [[-17,-2],[-17,-55],[-11,-67]], '#accfff', 1.8);
    line(ctx, [[18,-3],[18,-56],[11,-67]], '#8b8efa', 1.8);
    poly(ctx, [[-17,-47],[-12,-53],[12,-53],[17,-47],[17,-38],[-17,-38]], '#232850', '#a6acd8', 1.4);
    poly(ctx, [[-15,-14],[15,-14],[19,-8],[-19,-8]], '#333763', '#b8a9dc', 1.4);
    light(ctx,0,-29,31,34,'#a563ff9c');
    ctx.globalAlpha = pulse;
    const bend = Math.sin(time*24 + gate.x) * 5;
    const arc = [[4,-46],[-8,-32],[bend,-31],[-4,-17],[10,-32],[2,-32]];
    line(ctx,arc,'#b067ffb5',9);
    line(ctx,arc,'#e8a9ff',4);
    line(ctx,arc,'#f9e9ff',1.4);
    ctx.globalAlpha = 1;
    line(ctx,[[-22,-46],[-22,-22]],'#d1eeff',2);
    line(ctx,[[23,-51],[23,-41]],'#bdd3ff',1.6);
    const sparkX = 22 + Math.sin(time*12) * 17, sparkY = -25 + Math.cos(time*17+gate.x) * 22;
    ctx.globalAlpha = .35 + .65 * Math.abs(Math.sin(time*16));
    line(ctx,[[sparkX-4,sparkY],[sparkX+4,sparkY]],color,1.6);
    line(ctx,[[sparkX,sparkY-4],[sparkX,sparkY+4]],color,1.6);
    ctx.restore();
  }

  function wheel(ctx, x, y) {
    ctx.fillStyle = '#080c14';
    ctx.beginPath();
    ctx.roundRect(x,y,15,24,4);
    ctx.fill();
    line(ctx,[[x+3,y+4],[x+3,y+19]],'#2d3c52',2);
  }

  function van(ctx, state, time) {
    ctx.save();
    ctx.translate(410,900);
    const blink = .58 + .42 * Math.sin(time * 9);
    light(ctx,5,13,89,56,'#060913cf');
    light(ctx,2,37,88,38,state.open ? '#41eba989' : '#4b8cf05c');
    wheel(ctx,-64,-30); wheel(ctx,41,-30); wheel(ctx,-64,10); wheel(ctx,52,11);
    poly(ctx,[[-59,-40],[-51,-57],[26,-64],[53,-52],[62,13],[54,29],[-55,29],[-64,19]],'#0a1425','#536e83',2);
    poly(ctx,[[-51,-57],[26,-64],[53,-52],[46,-40],[-53,-36],[-59,-40]],'#38506a','#869eae');
    poly(ctx,[[-49,-52],[27,-59],[47,-51],[39,-43],[-53,-40]],'#0d283e','#59788f',1.2);
    line(ctx,[[-39,-49],[25,-55],[38,-51]],'#5398bf78',2);
    poly(ctx,[[-53,-39],[47,-47],[54,4],[-58,5]],gradient(ctx,0,-49,0,5,['#748ea4','#455e78','#263b56']),'#96adbe',1.6);
    poly(ctx,[[47,-47],[53,-51],[63,13],[54,22],[54,4]],'#20334d','#547087');
    line(ctx,[[-48,-33],[-52,-1]],'#90a6b7',1.2);
    line(ctx,[[40,-39],[46,-2]],'#3e536c',2);
    line(ctx,[[-49,-25],[48,-32]],'#354f68');

    poly(ctx,[[-29,-24],[24,-27],[30,-18],[27,-11],[-33,-9],[-34,-17]],'#293d55','#a0b0bf');
    for (let i=0;i<6;i++) line(ctx,[[-25+i*9,-20],[-26+i*9,-14]],'#182c43',2);
    poly(ctx,[[-57,3],[54,3],[57,35],[51,49],[-50,49],[-58,39]],'#1b293d','#7e96a9',2);
    poly(ctx,[[-51,8],[48,8],[48,42],[-51,42]],'#111e31','#4a6380',2);
    if (state.open) {
      poly(ctx,[[-44,10],[42,10],[42,39],[-44,39]],'#041814','#3b9d80',2);
      poly(ctx,[[-44,10],[-31,18],[-31,36],[-44,40]],'#153b39');
      poly(ctx,[[42,10],[30,18],[30,36],[42,40]],'#153b39');
      poly(ctx,[[-44,11],[-63,18],[-61,52],[-44,40]],'#567183','#a0b2b9',2);
      poly(ctx,[[42,10],[65,16],[66,51],[43,40]],'#263c52','#7895a6',2);
      line(ctx,[[-42,10],[41,10]],'#9affd3',2);
      line(ctx,[[-34,38],[31,38]],'#8bfacb',2);
      ctx.globalAlpha=.56 + blink*.4;
      for (const [offset,dim] of [[49,'#4cca9a'],[60,'#a4ffd5']]) {
        line(ctx,[[-19,offset+7],[0,offset],[19,offset+7]],dim,3.6);
      }
      ctx.globalAlpha=1;
    } else {
      poly(ctx,[[-46,10],[-2,10],[-2,40],[-46,40]],gradient(ctx,0,10,0,40,['#536f88','#283b55']),'#8199ac');
      poly(ctx,[[2,10],[43,10],[43,40],[2,40]],gradient(ctx,0,10,0,40,['#4b617a','#253650']),'#7990a3');
      stripes(ctx,-45,25,42,12,8,'#e5b95c');
      stripes(ctx,3,25,39,12,8,'#e5b95c');
      line(ctx,[[-10,19],[-5,19]],'#d3e2e8',2.2);
      line(ctx,[[6,19],[11,19]],'#d3e2e8',2.2);
    }
    poly(ctx,[[-54,41],[-42,44],[41,44],[54,41],[54,51],[46,54],[-46,54],[-54,50]],'#1b283c','#697e92',1.5);
    line(ctx,[[-25,48],[25,48]],'#8796a8',2);
    for (const x of [-52,48]) {
      const color = state.open ? '#a0ffcf' : '#9ad5ff';
      light(ctx,x,5,28,23,state.open ? `rgba(47,253,159,${blink*.53+.15})` : '#3685ff83');
      ctx.fillStyle = color;
      ctx.fillRect(x-7,1,14,5);
      ctx.fillStyle = state.open ? '#48df9b' : '#5299ff';
      ctx.fillRect(x-7,5,14,3);
      ctx.fillStyle='#b04a75';
      ctx.fillRect(x-2,30,4,8);
    }
    ctx.restore();
  }

  function weather(ctx, time) {
    ctx.save();
    const random = noise(383);
    for (let i = 0; i < 100; i++) {
      const speed = 340 + random() * 250;
      const y = (random() * height + time * speed) % height;
      const x = (random() * width + time * speed * .23) % width;
      const len = 8 + random() * 18;
      ctx.globalAlpha = (i % 7 === 0 ? .21 : .095) * (x > 135 && x < 685 ? .65 : 1);
      line(ctx,[[x,y],[x+len*.23,y+len]],i%3 ? '#9fc6e0' : '#bd9be5',i%7 ? .85 : 1.4);
    }
    ctx.globalAlpha = 1;
    const vignette = ctx.createRadialGradient(410,492,274,410,492,633);
    vignette.addColorStop(0,'#02051000');
    vignette.addColorStop(1,'#02051080');
    ctx.fillStyle = vignette;
    ctx.fillRect(0,0,width,height);
    ctx.restore();
  }

  return {floor,glass,van,weather};
})();
