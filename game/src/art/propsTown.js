// Town and shore props: houses, a lighthouse, fences, lamp posts, benches, bunting, signs, flags,
// clocks, a pier, boats, buoys and beach things. Origins are bottom centre.
import { INK, circle, ellipse, fillInk, gloss, groundShadow, line, poly, rect, rrect, shade, vgrad } from './paint.js';

/** A window: frame, panes, optional open shutters and a lit glow. */
function windowBox(ctx, x, y, w, h, it) {
  rect(ctx, x, y, w, h, it.lit ? '#ffe9a6' : vgrad(ctx, y, y + h, ['#bfe3ff', '#7fb6e6']), 1.8);
  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  ctx.beginPath();
  ctx.moveTo(x + 1, y + 1);
  ctx.lineTo(x + w * 0.3, y + 1);
  ctx.quadraticCurveTo(x + w * 0.12, y + h * 0.5, x + 1, y + h * 0.8);
  ctx.closePath();
  ctx.moveTo(x + w - 1, y + 1);
  ctx.lineTo(x + w * 0.7, y + 1);
  ctx.quadraticCurveTo(x + w * 0.88, y + h * 0.5, x + w - 1, y + h * 0.8);
  ctx.closePath();
  ctx.fill();
  line(ctx, x + w / 2, y, x + w / 2, y + h, 1.5);
  line(ctx, x, y + h / 2, x + w, y + h / 2, 1.5);
  if (it.shutters) {
    rect(ctx, x - w * 0.45, y, w * 0.4, h, it.shutters, 1.5);
    rect(ctx, x + w * 1.05, y, w * 0.4, h, it.shutters, 1.5);
  }
  if (it.boxes) rect(ctx, x - 2, y + h, w + 4, 6, it.boxes, 1.5);
}

export const townProps = {
  /**
   * A house: w × h walls, a gable or flat roof, a grid of windows (cols × rows, any index in `noWin`
   * left blank), a door, an optional chimney and awning.
   */
  house(ctx, it) {
    const w = it.w ?? 140;
    const h = it.h ?? 110;
    groundShadow(ctx, w * 0.55, 0.18);
    const wall = it.wall ?? '#f4d6a0';
    rect(ctx, -w / 2, -h, w, h, vgrad(ctx, -h, 0, [shade(wall, 0.12), wall, shade(wall, -0.12)]));
    if (it.chimney) rect(ctx, w * 0.22, -h - (it.roofH ?? 46) * 0.9, 16, 34, it.chimney);
    const roofH = it.roofH ?? 46;
    const roof = it.roof ?? '#d9534f';
    if (it.flat) rect(ctx, -w / 2 - 6, -h - 12, w + 12, 12, roof);
    else poly(ctx, [-w / 2 - 10, -h, 0, -h - roofH, w / 2 + 10, -h], vgrad(ctx, -h - roofH, -h, [shade(roof, 0.2), roof]));
    if (!it.flat) {
      for (let i = 1; i < 4; i += 1) line(ctx, -w / 2 - 10 + i * 5, -h - i * (roofH / 8), w / 2 + 10 - i * 5, -h - i * (roofH / 8), 1, 'rgba(44,35,66,0.25)');
    }
    const cols = it.cols ?? 2;
    const rows = it.rows ?? 1;
    const ww = it.winW ?? 22;
    const wh = it.winH ?? 26;
    const doorW = it.doorW ?? 26;
    const noWin = it.noWin ?? [];
    for (let r = 0; r < rows; r += 1) {
      for (let c = 0; c < cols; c += 1) {
        const idx = r * cols + c;
        if (noWin.includes(idx)) continue;
        const x = -w / 2 + ((c + 0.5) * w) / cols - ww / 2;
        const y = -h + 16 + r * (wh + 18);
        windowBox(ctx, x, y, ww, wh, { lit: it.lit, shutters: it.shutters, boxes: it.boxes });
      }
    }
    const dx = it.doorX ?? 0;
    rrect(ctx, dx - doorW / 2, -doorW * 1.55, doorW, doorW * 1.55, [doorW / 2, doorW / 2, 0, 0], it.door ?? '#5d4037');
    circle(ctx, dx + doorW * 0.25, -doorW * 0.7, 2, '#ffd54f', 1);
    if (it.awning) {
      const aw = w * 0.8;
      const stripes = 6;
      for (let i = 0; i < stripes; i += 1) {
        poly(ctx, [-aw / 2 + (i * aw) / stripes, -h * 0.42, -aw / 2 + ((i + 1) * aw) / stripes, -h * 0.42, -aw / 2 + ((i + 1) * aw) / stripes + 3, -h * 0.3, -aw / 2 + (i * aw) / stripes + 3, -h * 0.3], i % 2 ? '#ffffff' : it.awning, 1.2);
      }
    }
  },

  /** A lighthouse with `stripes` bands of `stripe` colour and a lamp room. */
  lighthouse(ctx, it) {
    const h = it.h ?? 240;
    groundShadow(ctx, 50, 0.2);
    const bw = 34;
    const tw = 22;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(-bw, 0);
    ctx.lineTo(-tw, -h);
    ctx.lineTo(tw, -h);
    ctx.lineTo(bw, 0);
    ctx.closePath();
    fillInk(ctx, '#fafafa');
    ctx.clip();
    const stripes = it.stripes ?? 3;
    for (let i = 0; i < stripes; i += 1) {
      const y = -h + ((i * 2 + 1) * h) / (stripes * 2 + 1);
      ctx.fillStyle = it.stripe ?? '#e53935';
      ctx.fillRect(-bw, y, bw * 2, h / (stripes * 2 + 1));
    }
    ctx.fillStyle = 'rgba(44,35,66,0.12)';
    ctx.fillRect(8, -h, bw, h);
    ctx.restore();
    ctx.beginPath();
    ctx.moveTo(-bw, 0);
    ctx.lineTo(-tw, -h);
    ctx.lineTo(tw, -h);
    ctx.lineTo(bw, 0);
    ctx.closePath();
    ctx.lineWidth = 2;
    ctx.strokeStyle = INK;
    ctx.stroke();
    rect(ctx, -tw - 6, -h - 6, tw * 2 + 12, 8, '#37474f');
    rect(ctx, -tw + 4, -h - 34, tw * 2 - 8, 28, it.lamp ?? '#fff59d');
    line(ctx, 0, -h - 34, 0, -h - 6, 1.5);
    poly(ctx, [-tw - 2, -h - 34, 0, -h - 56, tw + 2, -h - 34], it.cap ?? '#e53935');
    rrect(ctx, -9, -30, 18, 30, [9, 9, 0, 0], it.door ?? '#455a64');
    rect(ctx, -6, -h * 0.55, 12, 16, '#bfe3ff', 1.5);
  },

  /** A picket fence of `posts` posts across `w`. */
  fence(ctx, it) {
    const w = it.w ?? 160;
    const posts = it.posts ?? 8;
    const c = it.colour ?? '#ffffff';
    rect(ctx, -w / 2, -24, w, 5, c, 1.5);
    rect(ctx, -w / 2, -12, w, 5, c, 1.5);
    for (let i = 0; i < posts; i += 1) {
      const x = -w / 2 + (i + 0.5) * (w / posts);
      poly(ctx, [x - 4, 0, x - 4, -30, x, -36, x + 4, -30, x + 4, 0], c, 1.5);
    }
  },

  /** A street lamp; its glow at dusk is drawn by the dusk layer from `glow`. */
  lampPost(ctx, it) {
    const h = it.h ?? 110;
    groundShadow(ctx, 14);
    rect(ctx, -3, -h, 6, h, it.colour ?? '#37474f', 1.5);
    rect(ctx, -8, -6, 16, 6, it.colour ?? '#37474f', 1.5);
    poly(ctx, [-10, -h, 10, -h, 7, -h - 20, -7, -h - 20], it.lamp ?? '#fff3b0', 1.5);
    poly(ctx, [-12, -h - 20, 12, -h - 20, 0, -h - 30], it.colour ?? '#37474f', 1.5);
    if (it.arm) rect(ctx, 3, -h * 0.7, 18, 4, it.colour ?? '#37474f', 1.2);
  },

  bench(ctx, it) {
    const w = it.w ?? 70;
    const c = it.colour ?? '#8d6e63';
    groundShadow(ctx, w * 0.5, 0.18);
    rect(ctx, -w / 2 + 6, -18, 5, 18, '#455a64', 1.2);
    rect(ctx, w / 2 - 11, -18, 5, 18, '#455a64', 1.2);
    rect(ctx, -w / 2, -22, w, 6, c, 1.5);
    rect(ctx, -w / 2, -38, w, 6, c, 1.5);
    rect(ctx, -w / 2, -30, w, 5, shade(c, -0.1), 1.5);
  },

  /** A string of triangle flags from the origin to (dx, dy), sagging by `sag`. */
  bunting(ctx, it) {
    const dx = it.dx ?? 200;
    const dy = it.dy ?? 0;
    const sag = it.sag ?? 26;
    const n = it.flags ?? 8;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(dx / 2, dy / 2 + sag * 2, dx, dy);
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = INK;
    ctx.stroke();
    for (let i = 0; i < n; i += 1) {
      const t = (i + 0.5) / n;
      const x = dx * t;
      const y = dy * t + sag * 4 * t * (1 - t);
      const c = it.colours[i % it.colours.length];
      if (it.round) circle(ctx, x, y + 8, 8, c, 1.4);
      else poly(ctx, [x - 8, y, x + 8, y, x, y + 16], c, 1.4);
    }
  },

  /** A hanging or standing board with short text. */
  sign(ctx, it) {
    const w = it.w ?? 90;
    const h = it.h ?? 30;
    if (it.post) {
      rect(ctx, -3, -it.post, 6, it.post, '#6d4c41', 1.4);
      ctx.translate(0, -it.post + h);
    }
    rrect(ctx, -w / 2, -h, w, h, 6, it.colour ?? '#fff3e0');
    ctx.fillStyle = it.ink ?? INK;
    ctx.font = `bold ${Math.round(h * 0.52)}px Georgia, serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(it.text ?? '', 0, -h / 2 + 1);
  },

  /** A flag on a pole: the cloth has a stripe in a second colour. */
  flag(ctx, it) {
    const h = it.h ?? 90;
    rect(ctx, -2, -h, 4, h, '#cfd8dc', 1.2);
    circle(ctx, 0, -h - 4, 4, '#ffd54f', 1.2);
    const dir = it.left ? -1 : 1;
    poly(ctx, [0, -h, dir * 44, -h + 6, dir * 40, -h + 22, 0, -h + 28], it.colour ?? '#1e88e5', 1.4);
    if (it.stripe) poly(ctx, [0, -h + 10, dir * 42, -h + 13, dir * 41, -h + 18, 0, -h + 18], it.stripe, 1);
  },

  /** A round clock face; `hour` and `minute` are 0..12 and 0..60. */
  clock(ctx, it) {
    const r = it.r ?? 26;
    circle(ctx, 0, -r, r + 4, it.rim ?? '#6d4c41');
    circle(ctx, 0, -r, r, '#fffaf0', 1.5);
    for (let i = 0; i < 12; i += 1) {
      const a = (i / 12) * Math.PI * 2;
      line(ctx, Math.cos(a) * r * 0.8, -r + Math.sin(a) * r * 0.8, Math.cos(a) * r * 0.92, -r + Math.sin(a) * r * 0.92, 1.5);
    }
    const ha = ((it.hour ?? 3) / 12) * Math.PI * 2 - Math.PI / 2;
    const ma = ((it.minute ?? 0) / 60) * Math.PI * 2 - Math.PI / 2;
    line(ctx, 0, -r, Math.cos(ha) * r * 0.5, -r + Math.sin(ha) * r * 0.5, 3.5);
    line(ctx, 0, -r, Math.cos(ma) * r * 0.78, -r + Math.sin(ma) * r * 0.78, 2.2, it.hand ?? INK);
    circle(ctx, 0, -r, 2.5, '#d32f2f', 1);
  },

  mailbox(ctx, it) {
    rect(ctx, -3, -40, 6, 40, '#6d4c41', 1.4);
    rrect(ctx, -14, -62, 28, 22, [10, 10, 2, 2], it.colour ?? '#1e88e5');
    if (it.flagUp ?? true) {
      rect(ctx, 14, -70, 3, 18, '#455a64', 1);
      rect(ctx, 14, -70, 10, 7, '#e53935', 1);
    }
  },

  /** A wooden pier of `planks` boards and `posts` posts. */
  pier(ctx, it) {
    const w = it.w ?? 220;
    const posts = it.posts ?? 4;
    for (let i = 0; i < posts; i += 1) {
      const x = -w / 2 + 10 + (i * (w - 20)) / Math.max(1, posts - 1);
      rect(ctx, x - 5, -4, 10, 46, '#6d4c41', 1.5);
    }
    rect(ctx, -w / 2, -14, w, 12, '#a1887f', 1.8);
    const planks = it.planks ?? 11;
    for (let i = 1; i < planks; i += 1) line(ctx, -w / 2 + (i * w) / planks, -14, -w / 2 + (i * w) / planks, -2, 1.2);
  },

  /** A sailboat: hull, mast, a sail with `stripes` bands, and a pennant. */
  boat(ctx, it) {
    const w = it.w ?? 120;
    const hull = it.hull ?? '#e53935';
    poly(ctx, [-w / 2, -24, w / 2, -24, w * 0.38, 0, -w * 0.38, 0], vgrad(ctx, -24, 0, [shade(hull, 0.15), shade(hull, -0.2)]));
    rect(ctx, -w / 2, -26, w, 5, '#fff8e1', 1.4);
    for (let i = 0; i < (it.portholes ?? 3); i += 1) circle(ctx, -w * 0.25 + i * w * 0.18, -12, 3.5, '#bfe3ff', 1.2);
    if (it.sail !== false) {
      const mh = it.mast ?? w * 0.95;
      rect(ctx, -2, -24 - mh, 4, mh, '#6d4c41', 1.2);
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(4, -24 - mh + 6);
      ctx.lineTo(w * 0.42, -32);
      ctx.lineTo(4, -32);
      ctx.closePath();
      fillInk(ctx, it.sailColour ?? '#fffdf5');
      ctx.clip();
      const stripes = it.stripes ?? 0;
      for (let i = 0; i < stripes; i += 1) {
        ctx.fillStyle = it.stripe ?? '#1e88e5';
        ctx.fillRect(0, -32 - ((i * 2 + 1) * (mh - 6)) / (stripes * 2 + 1), w, (mh - 6) / (stripes * 2 + 1));
      }
      ctx.restore();
      ctx.beginPath();
      ctx.moveTo(4, -24 - mh + 6);
      ctx.lineTo(w * 0.42, -32);
      ctx.lineTo(4, -32);
      ctx.closePath();
      ctx.lineWidth = 2;
      ctx.strokeStyle = INK;
      ctx.stroke();
      poly(ctx, [-2, -24 - mh, -22, -24 - mh + 6, -2, -24 - mh + 12], it.pennant ?? '#ffd54f', 1.2);
    }
  },

  buoy(ctx, it) {
    const c = it.colour ?? '#ff7043';
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(0, -10, 12, 14, 0, 0, Math.PI * 2);
    fillInk(ctx, c);
    ctx.clip();
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(-14, -14, 28, 6);
    ctx.restore();
    rect(ctx, -2, -34, 4, 12, '#455a64', 1);
    circle(ctx, 0, -36, 3.5, it.light ?? '#ffeb3b', 1);
  },

  /** A beach umbrella with alternating colour panels and a pole. */
  umbrella(ctx, it) {
    const r = it.r ?? 50;
    const h = it.h ?? 90;
    groundShadow(ctx, r * 0.7, 0.18);
    line(ctx, 0, 0, 0, -h, 3.5, '#795548');
    const panels = it.panels ?? 6;
    for (let i = 0; i < panels; i += 1) {
      const a0 = Math.PI + (i / panels) * Math.PI;
      const a1 = Math.PI + ((i + 1) / panels) * Math.PI;
      ctx.beginPath();
      ctx.moveTo(0, -h);
      ctx.lineTo(Math.cos(a0) * r, -h + Math.sin(a0) * r * 0.55 + r * 0.25);
      ctx.lineTo(Math.cos(a1) * r, -h + Math.sin(a1) * r * 0.55 + r * 0.25);
      ctx.closePath();
      fillInk(ctx, i % 2 ? it.b ?? '#ffffff' : it.a ?? '#ef5350', 1.5);
    }
  },

  towel(ctx, it) {
    const w = it.w ?? 70;
    ctx.save();
    ctx.transform(1, 0, -0.4, 1, 0, 0);
    rect(ctx, -w / 2, -24, w, 24, it.colour ?? '#29b6f6', 1.5);
    for (let i = 0; i < (it.stripes ?? 2); i += 1) {
      ctx.fillStyle = it.stripe ?? '#ffffff';
      ctx.fillRect(-w / 2 + 8 + i * 14, -24, 6, 24);
    }
    ctx.restore();
  },

  bucket(ctx, it) {
    const c = it.colour ?? '#ffca28';
    poly(ctx, [-12, -24, 12, -24, 9, 0, -9, 0], c, 1.5);
    ctx.beginPath();
    ctx.arc(0, -24, 12, Math.PI, 0);
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = INK;
    ctx.stroke();
    if (it.spade) {
      line(ctx, 10, -2, 22, -34, 2.5, '#e53935');
      ellipse(ctx, 23, -38, 4, 7, '#e53935', 1.2);
    }
  },

  crab(ctx, it) {
    const c = it.colour ?? '#ef5350';
    for (const s of [-1, 1]) {
      line(ctx, s * 8, -4, s * 16, 2, 2);
      line(ctx, s * 9, -6, s * 18, -4, 2);
      circle(ctx, s * 15, -14, 5, c, 1.2);
    }
    ellipse(ctx, 0, -6, 12, 7, c, 1.5);
    circle(ctx, -4, -14, 2.5, '#ffffff', 1);
    circle(ctx, 4, -14, 2.5, '#ffffff', 1);
  },

  starfish(ctx, it) {
    const r = it.r ?? 12;
    const pts = [];
    for (let i = 0; i < 10; i += 1) {
      const a = -Math.PI / 2 + (i / 10) * Math.PI * 2;
      const rr = i % 2 ? r * 0.45 : r;
      pts.push(Math.cos(a) * rr, -r + Math.sin(a) * rr);
    }
    poly(ctx, pts, it.colour ?? '#ff8a65', 1.4);
  },

  shell(ctx, it) {
    const r = it.r ?? 10;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, r, Math.PI, 0);
    ctx.closePath();
    fillInk(ctx, it.colour ?? '#ffe0f0', 1.3);
    for (let i = 1; i < 4; i += 1) line(ctx, 0, 0, Math.cos(Math.PI + (i * Math.PI) / 4) * r, Math.sin(Math.PI + (i * Math.PI) / 4) * r, 1);
  },

  /** A beach ball with three colour wedges. */
  ball(ctx, it) {
    const r = it.r ?? 12;
    const cs = it.colours ?? ['#ef5350', '#ffffff', '#29b6f6'];
    for (let i = 0; i < 6; i += 1) {
      ctx.beginPath();
      ctx.moveTo(0, -r);
      ctx.arc(0, -r, r, (i / 6) * Math.PI * 2, ((i + 1) / 6) * Math.PI * 2);
      ctx.closePath();
      ctx.fillStyle = cs[i % cs.length];
      ctx.fill();
    }
    ctx.beginPath();
    ctx.arc(0, -r, r, 0, Math.PI * 2);
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = INK;
    ctx.stroke();
    gloss(ctx, 0, -r, r * 0.7, Math.PI * 1.1, Math.PI * 1.4);
  },

  /** A sandcastle: three towers, crenellations, a door and a flag of `flag` colour. */
  sandcastle(ctx, it) {
    const c = it.colour ?? '#f2c879';
    rect(ctx, -34, -26, 68, 26, c, 1.6);
    for (const [x, w, h] of [[-34, 18, 46], [-9, 18, 56], [16, 18, 46]]) {
      rect(ctx, x, -h, w, h - 26, shade(c, 0.08), 1.6);
      for (let k = 0; k < 3; k += 1) rect(ctx, x + k * 6, -h - 5, 5, 5, shade(c, 0.08), 1.2);
    }
    rrect(ctx, -6, -16, 12, 16, [6, 6, 0, 0], shade(c, -0.35), 1.4);
    if (it.flag) {
      line(ctx, 0, -60, 0, -80, 1.5);
      poly(ctx, [0, -80, 14, -75, 0, -70], it.flag, 1.2);
    }
  },

  /** A fish leaping from the water in an arc. */
  fish(ctx, it) {
    const c = it.colour ?? '#ffa726';
    ctx.save();
    ctx.rotate(-0.5);
    ellipse(ctx, 0, -14, 16, 8, c, 1.5);
    poly(ctx, [-14, -14, -26, -22, -24, -6], shade(c, -0.15), 1.4);
    circle(ctx, 9, -16, 2, INK, 0.5);
    ctx.restore();
    ctx.strokeStyle = 'rgba(255,255,255,0.8)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(-16, 4, 10, Math.PI * 1.1, Math.PI * 1.9);
    ctx.stroke();
  },

  /** A washing line between two posts with `colours` cloths pegged on it. */
  laundry(ctx, it) {
    const w = it.w ?? 140;
    line(ctx, -w / 2, 0, -w / 2, -70, 3, '#6d4c41');
    line(ctx, w / 2, 0, w / 2, -70, 3, '#6d4c41');
    ctx.beginPath();
    ctx.moveTo(-w / 2, -66);
    ctx.quadraticCurveTo(0, -52, w / 2, -66);
    ctx.lineWidth = 1.4;
    ctx.strokeStyle = INK;
    ctx.stroke();
    const cs = it.colours;
    cs.forEach((c, i) => {
      const x = -w / 2 + ((i + 0.5) * w) / cs.length;
      const t = (i + 0.5) / cs.length;
      const y = -66 + 14 * 4 * t * (1 - t) * 0.9;
      if (i % 2) poly(ctx, [x - 10, y, x + 10, y, x + 12, y + 22, x - 12, y + 22], c, 1.3);
      else poly(ctx, [x - 12, y, x + 12, y, x + 8, y + 26, x + 3, y + 10, x - 3, y + 10, x - 8, y + 26], c, 1.3);
    });
  },

  /** A round lantern hanging on a short cord; `glow` lights it at dusk. */
  paperLantern(ctx, it) {
    const r = it.r ?? 12;
    line(ctx, 0, -r * 2 - 10, 0, -r * 2, 1.2);
    ellipse(ctx, 0, -r, r * 0.9, r, it.colour ?? '#ff7043', 1.5);
    line(ctx, -r * 0.5, -r * 1.9, r * 0.5, -r * 1.9, 2);
    line(ctx, -r * 0.5, -r * 0.1, r * 0.5, -r * 0.1, 2);
    line(ctx, 0, -r * 1.8, 0, -r * 0.2, 1, 'rgba(44,35,66,0.4)');
  },
};
