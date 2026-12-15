// Attic and station props: plank walls, round windows, shelves, books, toys (teddy, train, rocking
// horse, drum, kite, spinning top, robot, blocks), a chest and rug; a platform, tracks, a railway
// carriage, a signal, suitcases and pigeons.
import { INK, circle, ellipse, fillInk, gloss, groundShadow, jitter, line, poly, rect, rrect, shade, vgrad } from './paint.js';

export const indoorProps = {
  /** The attic backdrop: warm plank wall, slanted roof beams and a floor. */
  attic(ctx, it) {
    ctx.fillStyle = vgrad(ctx, 0, 470, [shade(it.wall ?? '#e8b98a', 0.12), it.wall ?? '#e8b98a']);
    ctx.fillRect(-400, 0, 800, 470);
    ctx.strokeStyle = 'rgba(90,50,30,0.28)';
    ctx.lineWidth = 2;
    for (let x = -400; x < 400; x += 46) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, 470);
      ctx.stroke();
      for (let k = 0; k < 3; k += 1) {
        const y = 60 + jitter(x, k) * 380;
        ctx.beginPath();
        ctx.ellipse(x + 23, y, 5, 2.5, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
    poly(ctx, [-400, 0, -150, 0, -400, 150], '#8d5a3b', 3);
    poly(ctx, [400, 0, 150, 0, 400, 150], '#8d5a3b', 3);
    ctx.fillStyle = vgrad(ctx, 470, 600, ['#b07a52', '#8a5a3b']);
    ctx.fillRect(-400, 470, 800, 130);
    ctx.strokeStyle = 'rgba(60,30,20,0.35)';
    for (let y = 490; y < 600; y += 26) {
      ctx.beginPath();
      ctx.moveTo(-400, y);
      ctx.lineTo(400, y);
      ctx.stroke();
    }
    line(ctx, -400, 470, 400, 470, 3);
  },

  /** A round window with cross bars, showing a sky colour. */
  roundWindow(ctx, it) {
    const r = it.r ?? 50;
    circle(ctx, 0, -r, r + 8, '#7b4a2d', 2.5);
    circle(ctx, 0, -r, r, vgrad(ctx, -r * 2, 0, it.sky ?? ['#8fd3ff', '#ffe4b5']), 2);
    if (it.moon) circle(ctx, r * 0.35, -r * 1.4, 9, '#fffde7', 1.2);
    line(ctx, -r, -r, r, -r, 4, '#7b4a2d');
    line(ctx, 0, -r * 2, 0, 0, 4, '#7b4a2d');
  },

  shelf(ctx, it) {
    const w = it.w ?? 200;
    rect(ctx, -w / 2, -10, w, 10, '#8d5a3b', 1.8);
    poly(ctx, [-w / 2 + 16, 0, -w / 2 + 16, 22, -w / 2 + 36, 0], '#6d4127', 1.4);
    poly(ctx, [w / 2 - 16, 0, w / 2 - 16, 22, w / 2 - 36, 0], '#6d4127', 1.4);
  },

  /** A row of books; `colours` per spine, `lean` tilts the last one. */
  books(ctx, it) {
    const cs = it.colours;
    let x = -cs.length * 7;
    cs.forEach((c, i) => {
      const h = 34 + jitter(cs.length, i) * 14;
      const bw = 12 + jitter(cs.length + 3, i) * 5;
      ctx.save();
      if (it.lean && i === cs.length - 1) {
        ctx.translate(x, 0);
        ctx.rotate(0.35);
        ctx.translate(-x, 0);
      }
      rect(ctx, x, -h, bw, h, c, 1.4);
      line(ctx, x + 2, -h + 6, x + bw - 2, -h + 6, 1.2, 'rgba(255,255,255,0.7)');
      ctx.restore();
      x += bw + 1;
    });
  },

  teddy(ctx, it) {
    const c = it.colour ?? '#a1663a';
    groundShadow(ctx, 26, 0.18);
    circle(ctx, -14, -8, 9, c, 1.5);
    circle(ctx, 14, -8, 9, c, 1.5);
    ellipse(ctx, 0, -26, 20, 22, c, 1.6);
    ellipse(ctx, 0, -24, 11, 13, shade(c, 0.35), 1.2);
    circle(ctx, -20, -34, 7, c, 1.4);
    circle(ctx, 20, -34, 7, c, 1.4);
    circle(ctx, -12, -68, 7, c, 1.5);
    circle(ctx, 12, -68, 7, c, 1.5);
    circle(ctx, 0, -58, 16, c, 1.6);
    ellipse(ctx, 0, -53, 7, 5, shade(c, 0.35), 1.2);
    circle(ctx, 0, -55, 2.4, INK, 0.5);
    circle(ctx, -6, -62, 2, INK, 0.5);
    circle(ctx, 6, -62, 2, INK, 0.5);
    if (it.bow) {
      poly(ctx, [0, -44, -12, -50, -12, -38], it.bow, 1.2);
      poly(ctx, [0, -44, 12, -50, 12, -38], it.bow, 1.2);
    }
  },

  /** A toy train: engine plus `cars` wagons in `colours`. */
  toyTrain(ctx, it) {
    const cs = it.colours ?? ['#e53935', '#1e88e5', '#fdd835'];
    const cars = it.cars ?? cs.length;
    let x = 0;
    rect(ctx, x, -34, 40, 26, cs[0], 1.6);
    rect(ctx, x + 22, -50, 18, 16, cs[0], 1.5);
    rect(ctx, x + 4, -46, 8, 12, '#37474f', 1.3);
    circle(ctx, x + 10, -6, 7, '#37474f', 1.3);
    circle(ctx, x + 30, -6, 7, '#37474f', 1.3);
    x -= 6;
    for (let i = 1; i <= cars; i += 1) {
      x -= 38;
      line(ctx, x + 34, -16, x + 40, -16, 2.5);
      rect(ctx, x, -28, 34, 20, cs[i % cs.length], 1.5);
      circle(ctx, x + 8, -6, 6, '#37474f', 1.2);
      circle(ctx, x + 26, -6, 6, '#37474f', 1.2);
    }
  },

  rockingHorse(ctx, it) {
    const c = it.colour ?? '#fafafa';
    ctx.beginPath();
    ctx.moveTo(-50, -6);
    ctx.quadraticCurveTo(0, 14, 50, -6);
    ctx.lineWidth = 6;
    ctx.strokeStyle = INK;
    ctx.stroke();
    ctx.lineWidth = 3.5;
    ctx.strokeStyle = '#c62828';
    ctx.stroke();
    for (const x of [-30, 30]) line(ctx, x, -6, x * 0.7, -38, 5);
    ellipse(ctx, 0, -46, 36, 14, c, 1.7);
    poly(ctx, [24, -54, 40, -86, 54, -82, 46, -60, 34, -48], c, 1.6);
    poly(ctx, [24, -60, 30, -84, 36, -82, 32, -58], it.mane ?? '#8d5a35', 1.2);
    poly(ctx, [-34, -48, -52, -40, -48, -30], it.mane ?? '#8d5a35', 1.2);
    rect(ctx, -10, -64, 24, 10, it.saddle ?? '#1e88e5', 1.3);
    circle(ctx, 46, -78, 2, INK, 0.5);
  },

  drum(ctx, it) {
    const c = it.colour ?? '#e53935';
    rect(ctx, -24, -40, 48, 34, c, 1.6);
    ctx.beginPath();
    for (let i = 0; i < 5; i += 1) {
      ctx.moveTo(-24 + i * 12, -40);
      ctx.lineTo(-18 + i * 12, -6);
    }
    ctx.lineWidth = 1.8;
    ctx.strokeStyle = it.lace ?? '#fdd835';
    ctx.stroke();
    ellipse(ctx, 0, -40, 24, 7, '#fff8e1', 1.6);
    ellipse(ctx, 0, -6, 24, 6, shade(c, -0.25), 1.6);
    if (it.sticks) {
      line(ctx, -8, -46, 18, -66, 3, '#8d6e63');
      line(ctx, 8, -46, -18, -66, 3, '#8d6e63');
    }
  },

  /** A diamond kite with a tail of `bows` bows. */
  kite(ctx, it) {
    const c = it.colour ?? '#ab47bc';
    poly(ctx, [0, -60, 22, -32, 0, 0, -22, -32], c, 1.6);
    poly(ctx, [0, -60, 22, -32, 0, -32], it.b ?? '#ffeb3b', 1.2);
    poly(ctx, [0, 0, -22, -32, 0, -32], it.b ?? '#ffeb3b', 1.2);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(10, 20, -10, 40, 6, 60);
    ctx.lineWidth = 1.4;
    ctx.strokeStyle = INK;
    ctx.stroke();
    for (let i = 0; i < (it.bows ?? 3); i += 1) {
      const y = 14 + i * 16;
      poly(ctx, [0, y, -7, y - 4, -7, y + 4], '#ef5350', 1);
      poly(ctx, [0, y, 7, y - 4, 7, y + 4], '#ef5350', 1);
    }
  },

  spinTop(ctx, it) {
    poly(ctx, [-20, -24, 20, -24, 0, 0], it.colour ?? '#26a69a', 1.6);
    ellipse(ctx, 0, -24, 20, 7, it.band ?? '#ffca28', 1.5);
    rect(ctx, -3, -40, 6, 14, '#6d4c41', 1.2);
  },

  robot(ctx, it) {
    const c = it.colour ?? '#90a4ae';
    groundShadow(ctx, 20, 0.18);
    rect(ctx, -12, -14, 8, 14, shade(c, -0.2), 1.3);
    rect(ctx, 4, -14, 8, 14, shade(c, -0.2), 1.3);
    rrect(ctx, -18, -46, 36, 32, 4, c, 1.6);
    circle(ctx, 0, -32, 5, it.heart ?? '#ef5350', 1.2);
    rrect(ctx, -14, -70, 28, 22, 5, c, 1.6);
    circle(ctx, -6, -60, 3.5, it.eyes ?? '#4fc3f7', 1);
    circle(ctx, 6, -60, 3.5, it.eyes ?? '#4fc3f7', 1);
    if (it.antenna ?? true) {
      line(ctx, 0, -70, 0, -82, 2);
      circle(ctx, 0, -84, 3.5, '#ffeb3b', 1);
    }
  },

  /** A stack of letter blocks; `letters` from bottom to top. */
  blocks(ctx, it) {
    const ls = it.letters ?? 'ABC';
    const cs = it.colours ?? ['#ef5350', '#42a5f5', '#66bb6a', '#ffca28'];
    for (let i = 0; i < ls.length; i += 1) {
      const x = (i % 2) * 6 - 3;
      rect(ctx, x - 14, -28 * (i + 1), 28, 28, cs[i % cs.length], 1.6);
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 18px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(ls[i], x, -28 * i - 13);
    }
  },

  chest(ctx, it) {
    const c = it.colour ?? '#8d5a35';
    groundShadow(ctx, 48, 0.2);
    rect(ctx, -46, -44, 92, 44, vgrad(ctx, -44, 0, [shade(c, 0.12), c]), 1.8);
    if (it.open) {
      poly(ctx, [-46, -44, 46, -44, 40, -86, -40, -86], shade(c, -0.15), 1.8);
      for (let i = 0; i < 4; i += 1) circle(ctx, -24 + i * 16, -48, 7, ['#fdd835', '#ffe082', '#fdd835', '#ffd54f'][i], 1.2);
    } else {
      ctx.beginPath();
      ctx.moveTo(-46, -44);
      ctx.quadraticCurveTo(0, -74, 46, -44);
      ctx.closePath();
      fillInk(ctx, shade(c, 0.1), 1.8);
    }
    rect(ctx, -46, -30, 92, 6, it.band ?? '#b0bec5', 1.3);
    rect(ctx, -7, -40, 14, 16, '#ffd54f', 1.3);
  },

  /** An oval rug with a border colour and `rings` inner rings. */
  rug(ctx, it) {
    const w = it.w ?? 220;
    ellipse(ctx, 0, 0, w / 2, w * 0.14, it.colour ?? '#5c6bc0', 2);
    for (let i = 1; i <= (it.rings ?? 2); i += 1) {
      ctx.beginPath();
      ctx.ellipse(0, 0, w / 2 - i * 16, w * 0.14 - i * 5, 0, 0, Math.PI * 2);
      ctx.lineWidth = 4;
      ctx.strokeStyle = it.ring ?? '#ffca28';
      ctx.stroke();
    }
  },

  /** A picture frame on the wall showing a little landscape. */
  frame(ctx, it) {
    const w = it.w ?? 70;
    const h = it.h ?? 54;
    rect(ctx, -w / 2 - 6, -h - 6, w + 12, h + 12, it.colour ?? '#c79a4a', 2);
    rect(ctx, -w / 2, -h, w, h, vgrad(ctx, -h, 0, ['#9ad4ff', '#e3f6ff']), 1.4);
    poly(ctx, [-w / 2, 0, -w * 0.1, -h * 0.6, w * 0.2, -h * 0.2, w * 0.35, -h * 0.4, w / 2, 0], it.hill ?? '#66bb6a', 1.2);
    if (it.sun) circle(ctx, w * 0.25, -h * 0.75, 6, '#ffd54f', 1);
  },

  /** The railway platform backdrop: canopy, wall with arches, platform edge and tracks. */
  station(ctx, it) {
    ctx.fillStyle = it.wall ?? '#d98b5f';
    ctx.beginPath();
    ctx.rect(-400, 100, 800, 230);
    for (let i = 0; i < 4; i += 1) {
      const x = -300 + i * 200;
      ctx.moveTo(x + 60, 300);
      ctx.lineTo(x + 60, 200);
      ctx.arc(x, 200, 60, 0, Math.PI, true);
      ctx.lineTo(x - 60, 300);
      ctx.closePath();
    }
    ctx.fill('evenodd');
    ctx.lineWidth = 2;
    ctx.strokeStyle = INK;
    ctx.stroke();
    ctx.strokeStyle = 'rgba(80,30,20,0.25)';
    ctx.lineWidth = 1.5;
    for (let y = 112; y < 330; y += 14) {
      ctx.beginPath();
      ctx.moveTo(-400, y);
      ctx.lineTo(400, y);
      ctx.stroke();
    }
    poly(ctx, [-400, 60, 400, 60, 400, 100, -400, 100], it.canopy ?? '#2e7d6b', 2.5);
    for (let x = -390; x < 400; x += 40) poly(ctx, [x, 100, x + 40, 100, x + 20, 116], it.canopy ?? '#2e7d6b', 1.5);
    ctx.fillStyle = vgrad(ctx, 330, 470, ['#cfc6b8', '#ada392']);
    ctx.fillRect(-400, 330, 800, 140);
    rect(ctx, -400, 462, 800, 12, '#ffd54f', 2);
    ctx.fillStyle = '#5d5048';
    ctx.fillRect(-400, 474, 800, 126);
    for (let x = -400; x < 400; x += 34) rect(ctx, x, 520, 22, 70, '#7a5a40', 1.2);
    rect(ctx, -400, 534, 800, 7, '#b0bec5', 1.5);
    rect(ctx, -400, 568, 800, 7, '#b0bec5', 1.5);
  },

  /** A railway carriage with `windows` windows, a body colour and a stripe. */
  carriage(ctx, it) {
    const w = it.w ?? 300;
    const c = it.colour ?? '#1565c0';
    rrect(ctx, -w / 2, -110, w, 96, 14, vgrad(ctx, -110, -14, [shade(c, 0.2), c, shade(c, -0.2)]), 2.2);
    rect(ctx, -w / 2, -40, w, 8, it.stripe ?? '#ffd54f', 1.6);
    const n = it.windows ?? 5;
    for (let i = 0; i < n; i += 1) {
      const x = -w / 2 + 16 + (i * (w - 32)) / n;
      rrect(ctx, x + 4, -96, (w - 32) / n - 8, 40, 6, it.lit ? '#ffe9a6' : vgrad(ctx, -96, -56, ['#e3f6ff', '#9ccbe8']), 1.6);
    }
    for (const x of [-w / 2 + 50, w / 2 - 50]) {
      circle(ctx, x - 18, -10, 12, '#37474f', 1.6);
      circle(ctx, x + 18, -10, 12, '#37474f', 1.6);
    }
  },

  /** A signal post: `light` is the lit lamp colour. */
  signal(ctx, it) {
    rect(ctx, -3, -130, 6, 130, '#455a64', 1.5);
    rrect(ctx, -14, -176, 28, 52, 8, '#263238', 1.8);
    circle(ctx, 0, -160, 8, it.light === 'red' ? '#ff3d3d' : '#5d1a1a', 1.2);
    circle(ctx, 0, -138, 8, it.light === 'green' ? '#3dff7a' : '#1a4d2a', 1.2);
  },

  suitcase(ctx, it) {
    const w = it.w ?? 56;
    const c = it.colour ?? '#8e24aa';
    groundShadow(ctx, w * 0.55, 0.18);
    rrect(ctx, -w / 2, -40, w, 40, 6, vgrad(ctx, -40, 0, [shade(c, 0.2), c]), 1.7);
    rrect(ctx, -10, -48, 20, 10, 4, 'rgba(0,0,0,0)', 2.4);
    if (it.strap) rect(ctx, -w / 2, -24, w, 5, it.strap, 1.2);
    if (it.sticker) circle(ctx, w * 0.22, -14, 6, it.sticker, 1.2);
  },

  pigeon(ctx, it) {
    const c = it.colour ?? '#9fa8da';
    ellipse(ctx, 0, -12, 14, 10, c, 1.5);
    circle(ctx, 11, -24, 7, shade(c, -0.1), 1.4);
    poly(ctx, [17, -25, 24, -23, 17, -21], '#ffb300', 1);
    circle(ctx, 13, -26, 1.6, INK, 0.5);
    poly(ctx, [-12, -14, -24, -8, -12, -6], shade(c, -0.2), 1.2);
    line(ctx, -2, -3, -2, 2, 1.5, '#e57373');
    line(ctx, 4, -3, 4, 2, 1.5, '#e57373');
  },

  /** A hanging station lamp on a rod; glows at dusk. */
  hangingLamp(ctx, it) {
    line(ctx, 0, -(it.rod ?? 60), 0, -22, 2);
    poly(ctx, [-16, -10, 16, -10, 8, -24, -8, -24], it.colour ?? '#2e7d6b', 1.5);
    ellipse(ctx, 0, -8, 9, 5, it.lamp ?? '#fff3b0', 1.2);
  },

  /** A wall poster with a bold shape and a title line. */
  poster(ctx, it) {
    const w = it.w ?? 64;
    const h = it.h ?? 86;
    rect(ctx, -w / 2, -h, w, h, it.colour ?? '#fff3e0', 1.8);
    circle(ctx, 0, -h * 0.6, w * 0.26, it.shape ?? '#ef5350', 1.4);
    rect(ctx, -w * 0.35, -h * 0.25, w * 0.7, 6, INK, 0);
    rect(ctx, -w * 0.25, -h * 0.14, w * 0.5, 4, 'rgba(44,35,66,0.5)', 0);
  },

  /** A corner cobweb with `rings` rings, and a spider when `spider` is set. */
  cobweb(ctx, it) {
    const r = it.r ?? 60;
    ctx.save();
    ctx.strokeStyle = 'rgba(255,255,255,0.85)';
    ctx.lineWidth = 1.3;
    for (let k = 0; k <= 4; k += 1) {
      const a = (k / 4) * (Math.PI / 2);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      ctx.stroke();
    }
    for (let ring = 1; ring <= (it.rings ?? 3); ring += 1) {
      const rr = (r * ring) / ((it.rings ?? 3) + 0.4);
      ctx.beginPath();
      for (let k = 0; k <= 4; k += 1) {
        const a = (k / 4) * (Math.PI / 2);
        const x = Math.cos(a) * rr;
        const y = Math.sin(a) * rr;
        if (k === 0) ctx.moveTo(x, y);
        else ctx.quadraticCurveTo(Math.cos(a - Math.PI / 8) * rr * 0.8, Math.sin(a - Math.PI / 8) * rr * 0.8, x, y);
      }
      ctx.stroke();
    }
    ctx.restore();
    if (it.spider) {
      line(ctx, r * 0.45, r * 0.45, r * 0.45, r * 0.75, 1);
      circle(ctx, r * 0.45, r * 0.8, 5, '#3e2723', 1);
    }
  },

  /** A bin with a coloured lid. */
  bin(ctx, it) {
    poly(ctx, [-16, -46, 16, -46, 12, 0, -12, 0], it.colour ?? '#78909c', 1.6);
    rect(ctx, -19, -52, 38, 7, it.lid ?? '#43a047', 1.5);
    for (let i = -1; i <= 1; i += 1) line(ctx, i * 7, -40, i * 6, -6, 1.2, 'rgba(44,35,66,0.4)');
  },
};
