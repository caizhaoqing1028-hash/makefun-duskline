// Outdoor props: sky, sun, clouds, hills, sea, sand, trees, bushes, flowers, rocks and small
// creatures. Each draws around its own origin (bottom centre) in scene units; the scene places,
// scales and mirrors it.
import { INK, circle, ellipse, fillInk, gloss, groundShadow, jitter, line, poly, shade, vgrad } from './paint.js';

export const natureProps = {
  /** The whole backdrop: a sky gradient from top to horizon. Drawn at the scene origin. */
  sky(ctx, it) {
    ctx.fillStyle = vgrad(ctx, 0, it.h ?? 600, it.colours);
    ctx.fillRect(-400, 0, 800, it.h ?? 600);
  },

  sun(ctx, it) {
    const r = it.r ?? 34;
    const glow = ctx.createRadialGradient(0, -r, r * 0.4, 0, -r, r * 2.6);
    glow.addColorStop(0, 'rgba(255,240,170,0.7)');
    glow.addColorStop(1, 'rgba(255,240,170,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(-r * 3, -r * 4, r * 6, r * 6);
    ctx.beginPath();
    ctx.arc(0, -r, r, 0, Math.PI * 2);
    ctx.fillStyle = it.colour ?? '#ffd84a';
    ctx.fill();
  },

  cloud(ctx, it) {
    const w = it.w ?? 90;
    const puffs = it.puffs ?? 4;
    ctx.beginPath();
    for (let i = 0; i < puffs; i += 1) {
      const t = puffs === 1 ? 0.5 : i / (puffs - 1);
      const px = -w / 2 + t * w;
      const pr = w * (0.2 + 0.12 * Math.sin(t * Math.PI));
      ctx.moveTo(px + pr, -pr * 0.8);
      ctx.arc(px, -pr * 0.8, pr, 0, Math.PI * 2);
    }
    ctx.fillStyle = it.colour ?? '#ffffff';
    ctx.fill();
    ctx.fillStyle = 'rgba(150,170,220,0.35)';
    ctx.fillRect(-w / 2 - w * 0.2, -w * 0.06, w * 1.4, w * 0.08);
  },

  /** A rolling hill band across the whole width, its base at the origin. */
  hills(ctx, it) {
    const amp = it.amp ?? 40;
    const phase = it.phase ?? 0;
    ctx.beginPath();
    ctx.moveTo(-420, 120);
    for (let x = -420; x <= 420; x += 20) {
      const y = -amp * (0.6 + 0.4 * Math.sin(x / (it.wave ?? 90) + phase)) - amp * 0.3 * Math.sin(x / 37 + phase * 2);
      ctx.lineTo(x, y);
    }
    ctx.lineTo(420, 120);
    ctx.closePath();
    ctx.fillStyle = vgrad(ctx, -amp * 1.4, 120, [shade(it.colour, 0.15), it.colour, shade(it.colour, -0.25)]);
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = shade(it.colour, -0.35);
    ctx.stroke();
  },

  /** Water from the origin line down, with wave strokes. */
  sea(ctx, it) {
    const h = it.h ?? 220;
    ctx.fillStyle = vgrad(ctx, 0, h, [shade(it.colour, 0.25), it.colour, shade(it.colour, -0.3)]);
    ctx.fillRect(-400, 0, 800, h);
    ctx.strokeStyle = 'rgba(255,255,255,0.55)';
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    const rows = it.rows ?? 6;
    for (let r = 0; r < rows; r += 1) {
      const y = 14 + r * (h / rows) * 0.9;
      for (let k = 0; k < 9; k += 1) {
        const x = -380 + k * 92 + jitter(r + 3, k) * 50 + (r % 2) * 40;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.quadraticCurveTo(x + 9, y - 5, x + 18, y);
        ctx.quadraticCurveTo(x + 27, y + 5, x + 36, y);
        ctx.stroke();
      }
    }
  },

  /** A sandy shore polygon from the origin line down to the bottom. */
  sand(ctx, it) {
    const lip = it.lip ?? 30;
    ctx.beginPath();
    ctx.moveTo(-420, lip);
    ctx.bezierCurveTo(-200, -lip * 0.6, 120, lip * 1.2, 420, -lip * 0.4);
    ctx.lineTo(420, 400);
    ctx.lineTo(-420, 400);
    ctx.closePath();
    ctx.fillStyle = vgrad(ctx, -lip, 260, [shade(it.colour, 0.2), it.colour, shade(it.colour, -0.15)]);
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = 'rgba(255,255,255,0.7)';
    ctx.stroke();
    ctx.save();
    ctx.clip();
    ctx.fillStyle = shade(it.colour, -0.22);
    for (let i = 0; i < 140; i += 1) {
      const x = -400 + jitter(lip, i) * 800;
      const y = lip + 6 + jitter(lip + 7, i) * 110;
      ctx.fillRect(x, y, 2, 2);
    }
    ctx.restore();
  },

  /** A round-crowned tree with an optional number of fruits. */
  tree(ctx, it) {
    const h = it.h ?? 120;
    const crown = it.crown ?? '#4caf50';
    groundShadow(ctx, h * 0.35);
    poly(ctx, [-7, 0, -5, -h * 0.55, 5, -h * 0.55, 7, 0], it.trunk ?? '#8a5a3b');
    const cy = -h * 0.68;
    const cr = h * 0.34;
    const blobs = [[0, -cr * 0.35, cr], [-cr * 0.7, cr * 0.05, cr * 0.72], [cr * 0.72, cr * 0.08, cr * 0.7]];
    ctx.beginPath();
    for (const [bx, by, br] of blobs) {
      ctx.moveTo(bx + br, cy + by);
      ctx.arc(bx, cy + by, br, 0, Math.PI * 2);
    }
    fillInk(ctx, vgrad(ctx, cy - cr * 1.4, cy + cr, [shade(crown, 0.25), crown, shade(crown, -0.25)]));
    const fruits = it.fruits ?? 0;
    for (let i = 0; i < fruits; i += 1) {
      const a = (i / Math.max(1, fruits)) * Math.PI * 2 + 0.4;
      const d = cr * (0.35 + 0.4 * jitter(h, i));
      circle(ctx, Math.cos(a) * d * 1.2, cy + Math.sin(a) * d * 0.8, h * 0.045 + 2, it.fruit ?? '#e53935', 1.5);
    }
  },

  /** A stacked-tier pine. */
  pine(ctx, it) {
    const h = it.h ?? 130;
    const tiers = it.tiers ?? 3;
    const c = it.colour ?? '#2e7d5b';
    groundShadow(ctx, h * 0.25);
    ctx.fillStyle = '#7a4a2e';
    ctx.fillRect(-5, -h * 0.18, 10, h * 0.18);
    for (let i = 0; i < tiers; i += 1) {
      const top = -h + (i * h * 0.62) / tiers;
      const base = top + h * 0.5;
      const w = h * (0.2 + (0.22 * (i + 1)) / tiers);
      poly(ctx, [0, top, w, base, -w, base], shade(c, 0.12 - i * 0.08));
    }
    if (it.star) circle(ctx, 0, -h - 4, 6, it.star, 1.5);
  },

  palm(ctx, it) {
    const h = it.h ?? 150;
    groundShadow(ctx, h * 0.28);
    ctx.beginPath();
    ctx.moveTo(-6, 0);
    ctx.quadraticCurveTo(h * 0.15, -h * 0.5, h * 0.1, -h);
    ctx.lineTo(h * 0.1 + 8, -h);
    ctx.quadraticCurveTo(h * 0.15 + 12, -h * 0.5, 6, 0);
    ctx.closePath();
    fillInk(ctx, '#a0703e');
    const tx = h * 0.1 + 4;
    const ty = -h;
    const leaves = it.leaves ?? 6;
    for (let i = 0; i < leaves; i += 1) {
      const a = -Math.PI + (i / (leaves - 1)) * Math.PI;
      const ex = tx + Math.cos(a) * h * 0.42;
      const ey = ty + Math.sin(a) * h * 0.2 + h * 0.12;
      ctx.beginPath();
      ctx.moveTo(tx, ty);
      ctx.quadraticCurveTo((tx + ex) / 2, ty - h * 0.18, ex, ey);
      ctx.quadraticCurveTo((tx + ex) / 2, ty - h * 0.05, tx, ty);
      fillInk(ctx, it.colour ?? '#43a047', 1.5);
    }
    for (let i = 0; i < (it.nuts ?? 3); i += 1) circle(ctx, tx - 8 + i * 8, ty + 8, 5, '#6d4c2f', 1.5);
  },

  /** A round bush with an optional number of blossoms. */
  bush(ctx, it) {
    const w = it.w ?? 60;
    const c = it.colour ?? '#5cb85c';
    groundShadow(ctx, w * 0.6);
    ctx.beginPath();
    for (let i = 0; i < 4; i += 1) {
      const bx = -w * 0.5 + (i / 3) * w;
      const br = w * (0.28 + 0.1 * Math.sin(i * 1.7));
      ctx.moveTo(bx + br, -br * 0.9);
      ctx.arc(bx, -br * 0.9, br, 0, Math.PI * 2);
    }
    fillInk(ctx, vgrad(ctx, -w * 0.8, 0, [shade(c, 0.25), c, shade(c, -0.2)]));
    const n = it.blossoms ?? 0;
    for (let i = 0; i < n; i += 1) {
      const bx = -w * 0.5 + jitter(w, i) * w;
      const by = -w * 0.15 - jitter(w + 1, i) * w * 0.5;
      circle(ctx, bx, by, 4, it.blossom ?? '#ff7eb6', 1.2);
    }
  },

  /** A row of flowers on stems; colours cycle through the list. */
  flowers(ctx, it) {
    const n = it.n ?? 5;
    const gap = it.gap ?? 16;
    for (let i = 0; i < n; i += 1) {
      const x = (i - (n - 1) / 2) * gap;
      const h = 22 + jitter(n + gap, i) * 14;
      line(ctx, x, 0, x, -h, 2, '#3e8e41');
      const c = it.colours[i % it.colours.length];
      for (let p = 0; p < 5; p += 1) {
        const a = (p / 5) * Math.PI * 2;
        circle(ctx, x + Math.cos(a) * 5, -h + Math.sin(a) * 5, 4.2, c, 1.2);
      }
      circle(ctx, x, -h, 3, '#ffd54f', 1);
    }
  },

  rock(ctx, it) {
    const w = it.w ?? 40;
    poly(ctx, [-w / 2, 0, -w * 0.4, -w * 0.4, -w * 0.05, -w * 0.6, w * 0.35, -w * 0.45, w / 2, 0], vgrad(ctx, -w * 0.6, 0, ['#b8b4c8', it.colour ?? '#8e89a3']));
    line(ctx, -w * 0.1, -w * 0.45, w * 0.05, -w * 0.2, 1.5, 'rgba(44,35,66,0.5)');
  },

  /** A gliding gull: two curved wings. */
  gull(ctx, it) {
    ctx.beginPath();
    ctx.moveTo(-16, 0);
    ctx.quadraticCurveTo(-8, -10, 0, 0);
    ctx.quadraticCurveTo(8, -10, 16, 0);
    ctx.lineWidth = 3;
    ctx.strokeStyle = it.colour ?? '#ffffff';
    ctx.lineCap = 'round';
    ctx.stroke();
    ctx.lineWidth = 1;
    ctx.strokeStyle = INK;
    ctx.stroke();
  },

  butterfly(ctx, it) {
    const c = it.colour ?? '#ff9800';
    ellipse(ctx, -6, -4, 6, 8, c, 1.2);
    ellipse(ctx, 6, -4, 6, 8, c, 1.2);
    ellipse(ctx, -4, 4, 4, 5, shade(c, -0.2), 1.2);
    ellipse(ctx, 4, 4, 4, 5, shade(c, -0.2), 1.2);
    line(ctx, 0, -8, 0, 8, 2.5);
  },

  /** Tufts of grass across a width. */
  grass(ctx, it) {
    const w = it.w ?? 80;
    ctx.strokeStyle = it.colour ?? '#3f9b4a';
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    for (let i = 0; i < w / 6; i += 1) {
      const x = -w / 2 + i * 6;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x + (jitter(w, i) - 0.5) * 6, -6 - jitter(w + 2, i) * 10);
      ctx.stroke();
    }
  },

  /** A ground shape from a flat list of points (scene pixels relative to the item), shaded top to bottom. */
  land(ctx, it) {
    const p = it.points;
    let top = Infinity;
    let bottom = -Infinity;
    for (let i = 1; i < p.length; i += 2) {
      top = Math.min(top, p[i]);
      bottom = Math.max(bottom, p[i]);
    }
    ctx.beginPath();
    ctx.moveTo(p[0], p[1]);
    for (let i = 2; i < p.length; i += 2) ctx.lineTo(p[i], p[i + 1]);
    ctx.closePath();
    fillInk(ctx, vgrad(ctx, top, bottom, [shade(it.colour, 0.18), it.colour, shade(it.colour, -0.22)]), 2.5);
  },

  /** A round fruit in a sky: a hot-air balloon with stripes and a basket. */
  balloon(ctx, it) {
    const r = it.r ?? 26;
    const c = it.colour ?? '#e53935';
    line(ctx, -r * 0.35, -r * 0.3, -r * 0.2, r * 0.5, 1.2);
    line(ctx, r * 0.35, -r * 0.3, r * 0.2, r * 0.5, 1.2);
    ctx.beginPath();
    ctx.arc(0, -r, r, 0, Math.PI * 2);
    fillInk(ctx, c);
    ctx.save();
    ctx.clip();
    const stripes = it.stripes ?? 3;
    for (let i = 0; i < stripes; i += 1) {
      ctx.fillStyle = it.stripe ?? '#ffeb3b';
      ctx.fillRect(-r + ((i * 2 + 1) * r * 2) / (stripes * 2 + 1), -r * 2, (r * 2) / (stripes * 2 + 1), r * 2);
    }
    ctx.restore();
    ctx.beginPath();
    ctx.arc(0, -r, r, 0, Math.PI * 2);
    ctx.lineWidth = 2;
    ctx.strokeStyle = INK;
    ctx.stroke();
    gloss(ctx, 0, -r, r * 0.75, Math.PI * 1.1, Math.PI * 1.4);
    ctx.beginPath();
    ctx.rect(-r * 0.25, r * 0.5, r * 0.5, r * 0.35);
    fillInk(ctx, '#a1703f', 1.5);
  },
};
