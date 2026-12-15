// Market and garden props: stalls, fruit piles, crates, barrels, baskets, a cat, a bicycle, jars,
// potted plants, a watering can, cacti, a glasshouse frame, a wheelbarrow and a birdhouse.
import { INK, circle, ellipse, fillInk, gloss, groundShadow, jitter, line, poly, rect, rrect, shade, vgrad } from './paint.js';

const FRUIT = {
  apple: { r: 9, colour: '#e53935', leaf: true },
  orange: { r: 9.5, colour: '#fb8c00', leaf: false },
  lemon: { r: 8, colour: '#fdd835', leaf: false },
  plum: { r: 8, colour: '#7b1fa2', leaf: false },
  pear: { r: 9, colour: '#9ccc65', leaf: true },
};

function oneFruit(ctx, x, y, kind, colour) {
  const f = FRUIT[kind] ?? FRUIT.apple;
  const c = colour ?? f.colour;
  circle(ctx, x, y, f.r, vgrad(ctx, y - f.r, y + f.r, [shade(c, 0.25), c, shade(c, -0.2)]), 1.4);
  gloss(ctx, x, y, f.r * 0.6, Math.PI * 1.15, Math.PI * 1.45, 0.7);
  if (f.leaf) ellipse(ctx, x + 3, y - f.r - 1, 4, 2, '#43a047', 1);
}

export const marketProps = {
  /** A market stall: a counter, two posts and a striped awning (`stripes` bands of `a` and `b`). */
  stall(ctx, it) {
    const w = it.w ?? 180;
    const h = it.h ?? 130;
    groundShadow(ctx, w * 0.55, 0.2);
    rect(ctx, -w / 2 + 6, -h, 8, h, '#6d4c41', 1.5);
    rect(ctx, w / 2 - 14, -h, 8, h, '#6d4c41', 1.5);
    rect(ctx, -w / 2, -52, w, 52, vgrad(ctx, -52, 0, [shade(it.counter ?? '#a1887f', 0.15), it.counter ?? '#a1887f']));
    for (let i = 1; i < 4; i += 1) line(ctx, -w / 2, -52 + i * 13, w / 2, -52 + i * 13, 1, 'rgba(44,35,66,0.35)');
    const stripes = it.stripes ?? 7;
    const top = -h - 22;
    for (let i = 0; i < stripes; i += 1) {
      const x0 = -w / 2 - 10 + (i * (w + 20)) / stripes;
      const x1 = -w / 2 - 10 + ((i + 1) * (w + 20)) / stripes;
      poly(ctx, [x0, top, x1, top, x1, top + 30, x0, top + 30], i % 2 ? it.b ?? '#ffffff' : it.a ?? '#e53935', 1.4);
      ctx.beginPath();
      ctx.moveTo(x0, top + 30);
      ctx.arc((x0 + x1) / 2, top + 30, (x1 - x0) / 2, 0, Math.PI);
      ctx.closePath();
      fillInk(ctx, i % 2 ? it.b ?? '#ffffff' : it.a ?? '#e53935', 1.4);
    }
    if (it.text) {
      rrect(ctx, -w * 0.28, -h + 18, w * 0.56, 22, 5, '#fff8e1', 1.5);
      ctx.fillStyle = INK;
      ctx.font = 'bold 13px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(it.text, 0, -h + 29);
    }
  },

  /** A pyramid of `count` fruits of one kind (apple, orange, lemon, plum, pear). */
  fruitPile(ctx, it) {
    const kind = it.kind ?? 'apple';
    const r = (FRUIT[kind] ?? FRUIT.apple).r;
    let left = it.count ?? 6;
    let row = 0;
    const base = it.base ?? 4;
    while (left > 0 && row < base) {
      const inRow = Math.min(left, base - row);
      for (let i = 0; i < inRow; i += 1) oneFruit(ctx, (i - (inRow - 1) / 2) * r * 2.05, -r - row * r * 1.7, kind, it.colour);
      left -= inRow;
      row += 1;
    }
  },

  /** A wooden crate; `fruit` fills its top with a row of that kind. */
  crate(ctx, it) {
    const w = it.w ?? 60;
    const h = it.h ?? 40;
    groundShadow(ctx, w * 0.55, 0.2);
    if (it.fruit) for (let i = 0; i < 4; i += 1) oneFruit(ctx, -w / 2 + 9 + i * ((w - 18) / 3), -h - 2, it.fruit, it.fruitColour);
    rect(ctx, -w / 2, -h, w, h, vgrad(ctx, -h, 0, [shade(it.colour ?? '#c8a165', 0.1), it.colour ?? '#c8a165']));
    line(ctx, -w / 2, -h / 2, w / 2, -h / 2, 1.5);
    line(ctx, -w / 2 + 6, -h, -w / 2 + 6, 0, 1.2);
    line(ctx, w / 2 - 6, -h, w / 2 - 6, 0, 1.2);
    if (it.label) {
      rect(ctx, -12, -h + 6, 24, 12, it.label, 1.2);
    }
  },

  barrel(ctx, it) {
    const w = it.w ?? 46;
    const h = it.h ?? 60;
    groundShadow(ctx, w * 0.6, 0.2);
    ctx.beginPath();
    ctx.moveTo(-w / 2, 0);
    ctx.quadraticCurveTo(-w * 0.62, -h / 2, -w / 2, -h);
    ctx.lineTo(w / 2, -h);
    ctx.quadraticCurveTo(w * 0.62, -h / 2, w / 2, 0);
    ctx.closePath();
    fillInk(ctx, vgrad(ctx, -h, 0, ['#a1714a', it.colour ?? '#8d5a35']));
    for (const t of [0.2, 0.8]) rect(ctx, -w * 0.56, -h * t - 3, w * 1.12, 6, it.hoop ?? '#546e7a', 1.2);
    ellipse(ctx, 0, -h, w / 2, 6, '#6d4c41', 1.5);
  },

  /** A woven basket with `count` fruits of `kind` heaped in it. */
  basket(ctx, it) {
    const w = it.w ?? 56;
    if (it.kind) for (let i = 0; i < (it.count ?? 3); i += 1) oneFruit(ctx, -w * 0.3 + i * (w * 0.6) / Math.max(1, (it.count ?? 3) - 1), -26 - (i % 2) * 6, it.kind, it.fruitColour);
    poly(ctx, [-w / 2, -26, w / 2, -26, w * 0.38, 0, -w * 0.38, 0], it.colour ?? '#d4a35a', 1.6);
    for (let i = 1; i < 3; i += 1) line(ctx, -w / 2 + i * 3, -26 + i * 8, w / 2 - i * 3, -26 + i * 8, 1, 'rgba(44,35,66,0.45)');
    if (it.handle) {
      ctx.beginPath();
      ctx.arc(0, -26, w * 0.4, Math.PI, 0);
      ctx.lineWidth = 3;
      ctx.strokeStyle = INK;
      ctx.stroke();
    }
  },

  /** A sitting cat; `tail` up or down, `colour` its coat, `spot` a patch colour. */
  cat(ctx, it) {
    const c = it.colour ?? '#ff9800';
    groundShadow(ctx, 18, 0.18);
    ctx.beginPath();
    if (it.tailUp) {
      ctx.moveTo(10, -6);
      ctx.quadraticCurveTo(30, -10, 26, -36);
    } else {
      ctx.moveTo(10, -4);
      ctx.quadraticCurveTo(30, 0, 34, -8);
    }
    ctx.lineWidth = 6;
    ctx.strokeStyle = INK;
    ctx.lineCap = 'round';
    ctx.stroke();
    ctx.lineWidth = 3.5;
    ctx.strokeStyle = c;
    ctx.stroke();
    ellipse(ctx, 0, -16, 15, 16, c, 1.6);
    if (it.spot) ellipse(ctx, 4, -12, 6, 5, it.spot, 1);
    circle(ctx, 0, -38, 11, c, 1.6);
    poly(ctx, [-10, -43, -8, -55, -2, -47], c, 1.4);
    poly(ctx, [10, -43, 8, -55, 2, -47], c, 1.4);
    circle(ctx, -4, -39, 1.8, INK, 0.5);
    circle(ctx, 4, -39, 1.8, INK, 0.5);
    if (it.collar) rect(ctx, -8, -29, 16, 3, it.collar, 1);
  },

  bicycle(ctx, it) {
    const c = it.colour ?? '#1e88e5';
    for (const x of [-28, 28]) {
      ctx.beginPath();
      ctx.arc(x, -18, 17, 0, Math.PI * 2);
      ctx.lineWidth = 3;
      ctx.strokeStyle = INK;
      ctx.stroke();
      for (let k = 0; k < 4; k += 1) line(ctx, x, -18, x + Math.cos((k * Math.PI) / 4) * 15, -18 + Math.sin((k * Math.PI) / 4) * 15, 0.8);
    }
    ctx.beginPath();
    ctx.moveTo(-28, -18);
    ctx.lineTo(-6, -18);
    ctx.lineTo(14, -42);
    ctx.lineTo(-14, -42);
    ctx.closePath();
    ctx.moveTo(-6, -18);
    ctx.lineTo(-18, -48);
    ctx.moveTo(14, -42);
    ctx.lineTo(28, -18);
    ctx.lineWidth = 4;
    ctx.strokeStyle = c;
    ctx.stroke();
    line(ctx, -24, -50, -12, -50, 4);
    line(ctx, 14, -42, 18, -54, 3);
    line(ctx, 12, -56, 24, -54, 3);
    if (it.basket) rect(ctx, 22, -66, 18, 13, it.basket, 1.3);
  },

  /** A glass jar with a coloured filling and lid. */
  jar(ctx, it) {
    const w = it.w ?? 22;
    const h = it.h ?? 30;
    rrect(ctx, -w / 2, -h, w, h, 4, 'rgba(220,240,255,0.65)', 1.5);
    ctx.fillStyle = it.fill ?? '#ef6c00';
    ctx.fillRect(-w / 2 + 2, -h * (it.level ?? 0.6), w - 4, h * (it.level ?? 0.6) - 2);
    rect(ctx, -w / 2 - 1, -h - 6, w + 2, 7, it.lid ?? '#d32f2f', 1.4);
  },

  /** A clay pot with a leafy plant (`leaves`) and optional flower. */
  pottedPlant(ctx, it) {
    const w = it.w ?? 34;
    const leaves = it.leaves ?? 5;
    for (let i = 0; i < leaves; i += 1) {
      const a = -Math.PI / 2 + (i - (leaves - 1) / 2) * 0.42;
      ctx.save();
      ctx.translate(0, -w * 0.9);
      ctx.rotate(a + Math.PI / 2);
      ellipse(ctx, 0, -w * 0.55, w * 0.18, w * 0.55, it.leaf ?? '#43a047', 1.3);
      ctx.restore();
    }
    if (it.flower) {
      for (let p = 0; p < 6; p += 1) circle(ctx, Math.cos(p) * 6, -w * 2.1 + Math.sin(p) * 6, 5, it.flower, 1.2);
      circle(ctx, 0, -w * 2.1, 4, '#ffd54f', 1);
    }
    poly(ctx, [-w / 2, -w * 0.9, w / 2, -w * 0.9, w * 0.36, 0, -w * 0.36, 0], vgrad(ctx, -w, 0, [shade(it.pot ?? '#d0703c', 0.15), it.pot ?? '#d0703c']), 1.6);
    rect(ctx, -w / 2 - 3, -w * 0.95, w + 6, 8, it.pot ?? '#d0703c', 1.5);
  },

  wateringCan(ctx, it) {
    const c = it.colour ?? '#4db6ac';
    poly(ctx, [14, -22, 40, -44, 44, -40, 18, -14], c, 1.4);
    rrect(ctx, -20, -34, 36, 34, 6, c, 1.6);
    ctx.beginPath();
    ctx.arc(-2, -34, 14, Math.PI, 0);
    ctx.lineWidth = 3.5;
    ctx.strokeStyle = INK;
    ctx.stroke();
    ellipse(ctx, 44, -44, 4, 6, shade(c, -0.2), 1.2);
  },

  cactus(ctx, it) {
    const h = it.h ?? 50;
    const c = it.colour ?? '#66bb6a';
    rrect(ctx, -9, -h - 18, 18, h, 9, c, 1.5);
    if (it.arms ?? true) {
      rrect(ctx, -22, -h * 0.9, 9, h * 0.45, 4.5, c, 1.4);
      rrect(ctx, 13, -h * 0.75, 9, h * 0.35, 4.5, c, 1.4);
    }
    if (it.flower) circle(ctx, 0, -h - 20, 5, it.flower, 1.2);
    poly(ctx, [-14, -18, 14, -18, 11, 0, -11, 0], it.pot ?? '#ffb74d', 1.4);
  },

  /** The glasshouse backdrop: framed panes over a pale sky, a brick floor line. */
  glassHouse(ctx, it) {
    ctx.fillStyle = vgrad(ctx, 0, 600, ['#d8f3ff', '#eafbe8', '#d6eccb']);
    ctx.fillRect(-400, 0, 800, 600);
    ctx.strokeStyle = it.frame ?? '#ffffff';
    ctx.lineWidth = 7;
    for (let x = -400; x <= 400; x += 100) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, 430);
      ctx.stroke();
    }
    for (const y of [120, 270]) {
      ctx.beginPath();
      ctx.moveTo(-400, y);
      ctx.lineTo(400, y);
      ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(255,255,255,0.5)';
    ctx.lineWidth = 3;
    for (let x = -390; x < 400; x += 100) {
      ctx.beginPath();
      ctx.moveTo(x + 10, 20);
      ctx.lineTo(x + 40, 90);
      ctx.stroke();
    }
    ctx.fillStyle = vgrad(ctx, 430, 600, ['#c98b62', '#9f6646']);
    ctx.fillRect(-400, 430, 800, 170);
    ctx.strokeStyle = 'rgba(60,30,20,0.35)';
    ctx.lineWidth = 1.5;
    for (let y = 450; y < 600; y += 22) {
      ctx.beginPath();
      ctx.moveTo(-400, y);
      ctx.lineTo(400, y);
      ctx.stroke();
      for (let x = -400 + ((y / 22) % 2) * 25; x < 400; x += 50) {
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x, y + 22);
        ctx.stroke();
      }
    }
  },

  /** A long potting bench. */
  table(ctx, it) {
    const w = it.w ?? 260;
    const c = it.colour ?? '#8d6e63';
    rect(ctx, -w / 2 + 10, -60, 10, 60, shade(c, -0.2), 1.4);
    rect(ctx, w / 2 - 20, -60, 10, 60, shade(c, -0.2), 1.4);
    rect(ctx, -w / 2 + 14, -22, w - 28, 6, shade(c, -0.1), 1.2);
    rect(ctx, -w / 2, -70, w, 12, vgrad(ctx, -70, -58, [shade(c, 0.2), c]), 1.6);
  },

  wheelbarrow(ctx, it) {
    const c = it.colour ?? '#e53935';
    circle(ctx, 30, -14, 14, '#455a64', 1.5);
    circle(ctx, 30, -14, 5, '#cfd8dc', 1.2);
    line(ctx, -46, -40, 30, -14, 4);
    line(ctx, -20, -26, -24, 0, 4);
    poly(ctx, [-30, -58, 40, -58, 30, -26, -20, -26], vgrad(ctx, -58, -26, [shade(c, 0.2), c]), 1.6);
    if (it.load) for (let i = 0; i < 4; i += 1) circle(ctx, -14 + i * 14, -62, 8, it.load, 1.2);
  },

  birdhouse(ctx, it) {
    rect(ctx, -3, -30, 6, 30, '#6d4c41', 1.3);
    rect(ctx, -16, -64, 32, 34, it.colour ?? '#64b5f6', 1.5);
    poly(ctx, [-22, -62, 0, -82, 22, -62], it.roof ?? '#ef5350', 1.5);
    circle(ctx, 0, -50, 6, '#3e2723', 1.2);
    if (it.bird) circle(ctx, 18, -88, 6, it.bird, 1.2);
  },

  /** Cobblestones from the origin line down to the picture's bottom. */
  cobbles(ctx, it) {
    const h = it.h ?? 300;
    ctx.fillStyle = vgrad(ctx, 0, h, [shade(it.colour ?? '#cdbfb0', 0.1), it.colour ?? '#cdbfb0', shade(it.colour ?? '#cdbfb0', -0.18)]);
    ctx.fillRect(-400, 0, 800, h);
    ctx.strokeStyle = 'rgba(80,60,50,0.35)';
    ctx.lineWidth = 1.5;
    for (let row = 0; row * 22 < h; row += 1) {
      const sz = 14 + row * 2.2;
      for (let x = -400 + (row % 2) * sz; x < 400; x += sz * 2.1) {
        ctx.beginPath();
        ctx.ellipse(x + jitter(row, x) * 4, 10 + row * 22, sz, 8 + row * 0.6, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
    line(ctx, -400, 0, 400, 0, 2.5);
  },

  /** A hanging basket on three cords with trailing flowers. */
  hangingBasket(ctx, it) {
    const r = it.r ?? 24;
    for (const dx of [-r, 0, r]) line(ctx, 0, -r * 3, dx, -r * 0.9, 1.2);
    const n = it.blooms ?? 5;
    for (let i = 0; i < n; i += 1) {
      const x = -r + (i * 2 * r) / Math.max(1, n - 1);
      circle(ctx, x, -r * 0.95 - jitter(n, i) * 6, 5, it.bloom ?? '#ec407a', 1.1);
      line(ctx, x, -r * 0.6, x + 3, r * 0.2 + jitter(r, i) * 10, 2, '#43a047');
    }
    ctx.beginPath();
    ctx.arc(0, -r * 0.9, r, 0, Math.PI);
    ctx.closePath();
    fillInk(ctx, it.colour ?? '#a1703f', 1.5);
  },
};
