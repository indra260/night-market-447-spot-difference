// Prop painters: every object in the market is drawn from flat shapes with a
// shared ink outline, so both panels read as one illustration and a mutation
// (a lost stripe, a gained spot, a flipped fish) stays fair at a glance.
// A painter receives the prop and the market clock; sway and steam are pure
// functions of that clock, which screenshot mode freezes.

import { INK, PAPER } from './config.js';

function ink(ctx, width = 3) {
  ctx.strokeStyle = INK;
  ctx.lineWidth = width;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
}

function fillStroke(ctx, color) {
  ctx.fillStyle = color;
  ctx.fill();
  ink(ctx);
  ctx.stroke();
}

function ellipse(ctx, x, y, rx, ry, color) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  fillStroke(ctx, color);
}

function circle(ctx, x, y, r, color) {
  ellipse(ctx, x, y, r, r, color);
}

function rect(ctx, x, y, w, h, color, r = 4) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  fillStroke(ctx, color);
}

function line(ctx, x1, y1, x2, y2, color = INK, width = 3) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.stroke();
}

// The painted band many vessels wear; losing it is one mutation kind.
function band(ctx, x, y, w, prop) {
  if (prop.noStripe) return;
  ctx.beginPath();
  ctx.roundRect(x - w / 2, y - 4, w, 8, 4);
  ctx.fillStyle = PAPER;
  ctx.globalAlpha = 0.85;
  ctx.fill();
  ctx.globalAlpha = 1;
  ink(ctx, 2);
  ctx.stroke();
}

// The extra spot a vessel can gain; the opposite mutation.
function spot(ctx, x, y, prop) {
  if (!prop.dot) return;
  circle(ctx, x, y, 7, '#e5484d');
  circle(ctx, x - 2, y - 2, 2.4, PAPER);
}

function glow(ctx, x, y, r, color, alpha) {
  const g = ctx.createRadialGradient(x, y, 2, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

const painters = {
  sign(ctx, p) {
    const w = p.s * 1.5;
    const h = p.s * 0.52;
    line(ctx, p.x - w / 2 + 12, p.y - h / 2, p.x - w / 2 + 12, p.y - h / 2 - 22);
    line(ctx, p.x + w / 2 - 12, p.y - h / 2, p.x + w / 2 - 12, p.y - h / 2 - 22);
    rect(ctx, p.x - w / 2, p.y - h / 2, w, h, p.color, 10);
    rect(ctx, p.x - w / 2 + 8, p.y - h / 2 + 8, w - 16, h - 16, PAPER, 7);
    // Glyph strokes: a deterministic little alphabet per stall variant.
    const glyphs = 4;
    for (let i = 0; i < glyphs; i += 1) {
      const gx = p.x - w / 2 + 34 + i * ((w - 68) / (glyphs - 1));
      const seed = p.variant * 7 + i * 3;
      line(ctx, gx - 11, p.y - 12, gx + 11, p.y - 12, INK, 4);
      line(ctx, gx, p.y - 14, gx, p.y + 14, INK, 4);
      if (seed % 2 === 0) line(ctx, gx - 11, p.y + 2, gx + 11, p.y + 2, INK, 3.4);
      if (seed % 3 === 0) line(ctx, gx - 11, p.y + 14, gx, p.y + 2, INK, 3.4);
      if (seed % 3 === 1) line(ctx, gx + 11, p.y + 14, gx, p.y + 2, INK, 3.4);
      if (seed % 5 === 2) circle(ctx, gx + 8, p.y - 8, 3, '#e5484d');
    }
  },

  lantern(ctx, p, t) {
    const sway = Math.sin(t * 1.4 + p.x * 0.05) * 3;
    const x = p.x + sway;
    line(ctx, p.x, p.y - p.s * 0.95, x, p.y - p.s * 0.42);
    glow(ctx, x, p.y, p.s * 1.15, p.color, 0.32);
    ellipse(ctx, x, p.y, p.s * 0.42, p.s * 0.5, p.color);
    for (const f of [-0.55, 0, 0.55]) {
      ctx.beginPath();
      ctx.ellipse(x, p.y, Math.abs(f) * p.s * 0.42 + 3, p.s * 0.5, 0, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(36,26,46,0.45)';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    rect(ctx, x - 10, p.y - p.s * 0.56, 20, 9, '#8d5a3b', 3);
    rect(ctx, x - 10, p.y + p.s * 0.47, 20, 9, '#8d5a3b', 3);
    line(ctx, x, p.y + p.s * 0.56, x, p.y + p.s * 0.78, '#e5484d', 3);
    circle(ctx, x, p.y + p.s * 0.82, 4, '#e5484d');
  },

  jar(ctx, p) {
    const w = p.s * 0.72;
    const h = p.s * 0.92;
    ctx.beginPath();
    ctx.moveTo(p.x - w * 0.32, p.y - h / 2);
    ctx.lineTo(p.x + w * 0.32, p.y - h / 2);
    ctx.bezierCurveTo(p.x + w * 0.58, p.y - h * 0.18, p.x + w * 0.52, p.y + h * 0.34, p.x + w * 0.34, p.y + h / 2);
    ctx.lineTo(p.x - w * 0.34, p.y + h / 2);
    ctx.bezierCurveTo(p.x - w * 0.52, p.y + h * 0.34, p.x - w * 0.58, p.y - h * 0.18, p.x - w * 0.32, p.y - h / 2);
    fillStroke(ctx, p.color);
    rect(ctx, p.x - w * 0.38, p.y - h / 2 - 8, w * 0.76, 11, '#8d5a3b', 4);
    band(ctx, p.x, p.y + h * 0.08, w * 0.86, p);
    spot(ctx, p.x + w * 0.2, p.y - h * 0.14, p);
  },

  bowl(ctx, p, t) {
    const w = p.s;
    if (p.variant === 1) {
      // Steam curls for the noodle bowl, a pure function of the clock.
      for (const dx of [-14, 0, 14]) {
        const lift = Math.sin(t * 2 + dx) * 3;
        ctx.beginPath();
        ctx.moveTo(p.x + dx, p.y - p.s * 0.34);
        ctx.bezierCurveTo(p.x + dx - 7, p.y - p.s * 0.55 + lift, p.x + dx + 7, p.y - p.s * 0.72, p.x + dx, p.y - p.s * 0.92 + lift);
        ctx.strokeStyle = 'rgba(255,246,227,0.75)';
        ctx.lineWidth = 4;
        ctx.stroke();
      }
    }
    ctx.beginPath();
    ctx.moveTo(p.x - w / 2, p.y - p.s * 0.22);
    ctx.quadraticCurveTo(p.x, p.y + p.s * 0.62, p.x + w / 2, p.y - p.s * 0.22);
    ctx.closePath();
    fillStroke(ctx, p.color);
    ellipse(ctx, p.x, p.y - p.s * 0.22, w / 2, p.s * 0.14, '#f7d08a');
    circle(ctx, p.x - w * 0.18, p.y - p.s * 0.24, 6, '#7fb069');
    circle(ctx, p.x + w * 0.14, p.y - p.s * 0.2, 6, '#e5484d');
    band(ctx, p.x, p.y + p.s * 0.12, w * 0.62, p);
    spot(ctx, p.x + w * 0.24, p.y + p.s * 0.02, p);
  },

  kettle(ctx, p) {
    const r = p.s * 0.42;
    ctx.beginPath();
    ctx.moveTo(p.x - r * 0.55, p.y - r * 0.95);
    ctx.quadraticCurveTo(p.x, p.y - r * 1.5, p.x + r * 0.55, p.y - r * 0.95);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 5;
    ctx.stroke();
    ellipse(ctx, p.x, p.y, r, r * 0.86, p.color);
    ctx.beginPath();
    ctx.moveTo(p.x + r * 0.8, p.y - r * 0.25);
    ctx.lineTo(p.x + r * 1.45, p.y - r * 0.85);
    ctx.lineTo(p.x + r * 1.05, p.y + r * 0.18);
    ctx.closePath();
    fillStroke(ctx, p.color);
    rect(ctx, p.x - 13, p.y - r * 1.08, 26, 10, '#8d5a3b', 4);
    band(ctx, p.x, p.y + r * 0.18, r * 1.55, p);
    spot(ctx, p.x - r * 0.35, p.y - r * 0.3, p);
  },

  cup(ctx, p) {
    const w = p.s * 0.78;
    const h = p.s * 0.72;
    ctx.beginPath();
    ctx.arc(p.x + w * 0.62, p.y, h * 0.3, -1.2, 1.2);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 5;
    ctx.stroke();
    rect(ctx, p.x - w / 2, p.y - h / 2, w, h, p.color, 7);
    ellipse(ctx, p.x, p.y - h / 2, w / 2, 6, '#6b4226');
    band(ctx, p.x, p.y + h * 0.16, w * 0.9, p);
    spot(ctx, p.x - w * 0.18, p.y - h * 0.12, p);
  },

  bottle(ctx, p) {
    const w = p.s * 0.5;
    const h = p.s * 1.05;
    rect(ctx, p.x - w / 2, p.y - h * 0.18, w, h * 0.68, p.color, 8);
    ctx.beginPath();
    ctx.moveTo(p.x - w / 2, p.y - h * 0.14);
    ctx.lineTo(p.x - w * 0.22, p.y - h * 0.42);
    ctx.lineTo(p.x + w * 0.22, p.y - h * 0.42);
    ctx.lineTo(p.x + w / 2, p.y - h * 0.14);
    ctx.closePath();
    fillStroke(ctx, p.color);
    rect(ctx, p.x - w * 0.24, p.y - h * 0.58, w * 0.48, h * 0.18, '#8d5a3b', 3);
    band(ctx, p.x, p.y + h * 0.14, w * 0.92, p);
    spot(ctx, p.x + w * 0.16, p.y - h * 0.02, p);
  },

  plant(ctx, p) {
    rect(ctx, p.x - p.s * 0.3, p.y + p.s * 0.08, p.s * 0.6, p.s * 0.42, '#b56545', 5);
    rect(ctx, p.x - p.s * 0.36, p.y, p.s * 0.72, p.s * 0.14, '#96503a', 4);
    for (let i = 0; i < 7; i += 1) {
      const a = -Math.PI / 2 + (i - 3) * 0.42;
      const len = p.s * (0.52 - Math.abs(i - 3) * 0.05);
      const tx = p.x + Math.cos(a) * len;
      const ty = p.y + Math.sin(a) * len;
      ctx.beginPath();
      ctx.moveTo(p.x, p.y + 2);
      ctx.quadraticCurveTo(p.x + Math.cos(a) * len * 0.5 - 8, p.y + Math.sin(a) * len * 0.6, tx, ty);
      ctx.quadraticCurveTo(p.x + Math.cos(a) * len * 0.5 + 8, p.y + Math.sin(a) * len * 0.6, p.x, p.y + 2);
      fillStroke(ctx, i % 2 ? p.color : '#6da544');
    }
  },

  crate(ctx, p) {
    const w = p.s * 1.05;
    const h = p.s * 0.72;
    rect(ctx, p.x - w / 2, p.y - h / 2, w, h, p.color, 4);
    for (const f of [-0.18, 0.14]) line(ctx, p.x - w / 2 + 4, p.y + h * f, p.x + w / 2 - 4, p.y + h * f, 'rgba(36,26,46,0.55)', 3);
    for (const f of [-0.32, 0, 0.32]) line(ctx, p.x + w * f, p.y - h / 2 + 4, p.x + w * f, p.y + h / 2 - 4, 'rgba(36,26,46,0.4)', 3);
    circle(ctx, p.x - w * 0.32, p.y - h * 0.32, 3, INK);
    circle(ctx, p.x + w * 0.32, p.y - h * 0.32, 3, INK);
  },

  melon(ctx, p) {
    ellipse(ctx, p.x, p.y, p.s * 0.52, p.s * 0.42, p.color);
    if (!p.noStripe) {
      for (const f of [-0.55, -0.2, 0.2, 0.55]) {
        ctx.beginPath();
        ctx.ellipse(p.x + f * p.s * 0.52, p.y, p.s * 0.13, p.s * 0.4, 0, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(30,70,40,0.65)';
        ctx.lineWidth = 4;
        ctx.stroke();
      }
    }
    line(ctx, p.x, p.y - p.s * 0.42, p.x + 7, p.y - p.s * 0.58, '#3e6b34', 5);
    spot(ctx, p.x + p.s * 0.2, p.y - p.s * 0.12, p);
  },

  fish(ctx, p) {
    const w = p.s;
    const h = p.s * 0.42;
    ctx.beginPath();
    ctx.moveTo(p.x + w * 0.32, p.y);
    ctx.lineTo(p.x + w * 0.62, p.y - h * 0.72);
    ctx.lineTo(p.x + w * 0.62, p.y + h * 0.72);
    ctx.closePath();
    fillStroke(ctx, p.color);
    ctx.beginPath();
    ctx.moveTo(p.x - w * 0.55, p.y);
    ctx.quadraticCurveTo(p.x - w * 0.1, p.y - h, p.x + w * 0.42, p.y);
    ctx.quadraticCurveTo(p.x - w * 0.1, p.y + h, p.x - w * 0.55, p.y);
    fillStroke(ctx, p.color);
    ctx.beginPath();
    ctx.moveTo(p.x - w * 0.05, p.y - h * 0.55);
    ctx.quadraticCurveTo(p.x + w * 0.12, p.y - h * 1.05, p.x + w * 0.24, p.y - h * 0.5);
    ctx.closePath();
    fillStroke(ctx, p.color);
    circle(ctx, p.x - w * 0.34, p.y - h * 0.18, 5, INK);
    circle(ctx, p.x - w * 0.36, p.y - h * 0.24, 1.8, PAPER);
    ctx.beginPath();
    ctx.arc(p.x - w * 0.18, p.y, h * 0.55, -1.1, 1.1);
    ctx.strokeStyle = 'rgba(36,26,46,0.6)';
    ctx.lineWidth = 3;
    ctx.stroke();
    for (const dx of [0.02, 0.2]) {
      ctx.beginPath();
      ctx.arc(p.x + w * dx, p.y + h * 0.1, h * 0.34, 0.3, 2.4);
      ctx.strokeStyle = 'rgba(36,26,46,0.45)';
      ctx.lineWidth = 2.6;
      ctx.stroke();
    }
    spot(ctx, p.x + w * 0.08, p.y - h * 0.3, p);
  },

  candle(ctx, p, t) {
    const w = p.s * 0.42;
    const h = p.s * 0.78;
    glow(ctx, p.x, p.y - h * 0.72, p.s * 0.95, '#ffb347', 0.4);
    rect(ctx, p.x - w / 2, p.y - h * 0.42, w, h * 0.92, PAPER, 5);
    band(ctx, p.x, p.y + h * 0.2, w * 0.94, { ...p, noStripe: p.noStripe });
    const flicker = Math.sin(t * 9 + p.x) * 2;
    ctx.beginPath();
    ctx.moveTo(p.x, p.y - h * 0.98 + flicker);
    ctx.quadraticCurveTo(p.x + w * 0.42, p.y - h * 0.62, p.x, p.y - h * 0.44);
    ctx.quadraticCurveTo(p.x - w * 0.42, p.y - h * 0.62, p.x, p.y - h * 0.98 + flicker);
    fillStroke(ctx, '#ffb347');
    circle(ctx, p.x, p.y - h * 0.6, w * 0.16, '#fff3c4');
  },

  basket(ctx, p) {
    const w = p.s;
    const h = p.s * 0.62;
    ctx.beginPath();
    ctx.arc(p.x, p.y - h * 0.32, w * 0.42, Math.PI, 0);
    ctx.strokeStyle = '#8d5a3b';
    ctx.lineWidth = 6;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(p.x - w / 2, p.y - h * 0.32);
    ctx.lineTo(p.x - w * 0.36, p.y + h * 0.55);
    ctx.lineTo(p.x + w * 0.36, p.y + h * 0.55);
    ctx.lineTo(p.x + w / 2, p.y - h * 0.32);
    ctx.closePath();
    fillStroke(ctx, p.color);
    for (const f of [-0.05, 0.22]) line(ctx, p.x - w * 0.46, p.y + h * f, p.x + w * 0.46, p.y + h * f, 'rgba(90,55,25,0.6)', 3);
    for (const f of [-0.28, 0, 0.28]) line(ctx, p.x + w * f, p.y - h * 0.3, p.x + w * f * 0.8, p.y + h * 0.53, 'rgba(90,55,25,0.45)', 3);
    circle(ctx, p.x - w * 0.2, p.y - h * 0.4, w * 0.13, '#e5484d');
    circle(ctx, p.x + w * 0.05, p.y - h * 0.46, w * 0.13, '#ffb347');
    circle(ctx, p.x + w * 0.28, p.y - h * 0.4, w * 0.13, '#7fb069');
  },

  stool(ctx, p) {
    const w = p.s * 0.95;
    ellipse(ctx, p.x, p.y - p.s * 0.3, w / 2, p.s * 0.16, p.color);
    for (const f of [-0.36, 0.36]) {
      line(ctx, p.x + w * f, p.y - p.s * 0.22, p.x + w * f * 1.25, p.y + p.s * 0.48, p.color, 8);
      line(ctx, p.x + w * f, p.y - p.s * 0.22, p.x + w * f * 1.25, p.y + p.s * 0.48, INK, 2);
    }
    line(ctx, p.x - w * 0.44, p.y + p.s * 0.24, p.x + w * 0.44, p.y + p.s * 0.24, INK, 3.4);
  },
};

Object.assign(painters, {
  cat(ctx, p, t) {
    // The patient market cat: same cat, every stall, asleep on the job.
    const breathe = Math.sin(t * 1.8 + p.x * 0.1) * 1.6;
    ctx.beginPath();
    ctx.arc(p.x + p.s * 0.42, p.y + p.s * 0.18, p.s * 0.34, -0.4, 2.2);
    ctx.strokeStyle = p.color;
    ctx.lineWidth = p.s * 0.16;
    ctx.stroke();
    ellipse(ctx, p.x, p.y + p.s * 0.14 + breathe * 0.3, p.s * 0.48, p.s * 0.34 + breathe, p.color);
    circle(ctx, p.x - p.s * 0.34, p.y - p.s * 0.16, p.s * 0.3, p.color);
    for (const f of [-1, 1]) {
      ctx.beginPath();
      const ex = p.x - p.s * 0.34 + f * p.s * 0.2;
      ctx.moveTo(ex - p.s * 0.13, p.y - p.s * 0.36);
      ctx.lineTo(ex, p.y - p.s * 0.62);
      ctx.lineTo(ex + p.s * 0.15, p.y - p.s * 0.34);
      ctx.closePath();
      fillStroke(ctx, p.color);
      ctx.beginPath();
      ctx.moveTo(ex - p.s * 0.05, p.y - p.s * 0.38);
      ctx.lineTo(ex, p.y - p.s * 0.52);
      ctx.lineTo(ex + p.s * 0.07, p.y - p.s * 0.37);
      ctx.closePath();
      ctx.fillStyle = '#f2a7c3';
      ctx.fill();
    }
    // Closed, contented eyes and a small pink nose.
    for (const f of [-1, 1]) {
      ctx.beginPath();
      ctx.arc(p.x - p.s * 0.34 + f * p.s * 0.13, p.y - p.s * 0.18, p.s * 0.07, 0.15 * Math.PI, 0.85 * Math.PI);
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3;
      ctx.stroke();
    }
    circle(ctx, p.x - p.s * 0.34, p.y - p.s * 0.04, p.s * 0.045, '#e5484d');
    for (const f of [-1, 1]) {
      line(ctx, p.x - p.s * 0.34 + f * p.s * 0.08, p.y - p.s * 0.02, p.x - p.s * 0.34 + f * p.s * 0.34, p.y - p.s * 0.08, 'rgba(36,26,46,0.7)', 2);
      line(ctx, p.x - p.s * 0.34 + f * p.s * 0.08, p.y + p.s * 0.02, p.x - p.s * 0.34 + f * p.s * 0.34, p.y + p.s * 0.06, 'rgba(36,26,46,0.7)', 2);
    }
    ellipse(ctx, p.x - p.s * 0.28, p.y + p.s * 0.44, p.s * 0.17, p.s * 0.09, p.color);
    ellipse(ctx, p.x + p.s * 0.2, p.y + p.s * 0.44, p.s * 0.17, p.s * 0.09, p.color);
    spot(ctx, p.x + p.s * 0.18, p.y - p.s * 0.02, p);
  },

  star(ctx, p, t) {
    const sway = Math.sin(t * 1.6 + p.x * 0.07) * 3;
    line(ctx, p.x, p.y - p.s * 0.95, p.x + sway, p.y - p.s * 0.45);
    glow(ctx, p.x + sway, p.y, p.s * 1.05, p.color, 0.35);
    ctx.beginPath();
    for (let i = 0; i < 10; i += 1) {
      const r = i % 2 === 0 ? p.s * 0.52 : p.s * 0.23;
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      const vx = p.x + sway + Math.cos(a) * r;
      const vy = p.y + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(vx, vy);
      else ctx.lineTo(vx, vy);
    }
    ctx.closePath();
    fillStroke(ctx, p.color);
    circle(ctx, p.x + sway - 4, p.y - 3, 3.4, INK);
    circle(ctx, p.x + sway + 7, p.y - 3, 3.4, INK);
    ctx.beginPath();
    ctx.arc(p.x + sway + 1, p.y + 3, 6, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.6;
    ctx.stroke();
  },

  moon(ctx, p, t) {
    const sway = Math.sin(t * 1.3 + p.x * 0.06) * 3;
    line(ctx, p.x, p.y - p.s * 0.95, p.x + sway, p.y - p.s * 0.5);
    glow(ctx, p.x + sway, p.y, p.s * 1.05, p.color, 0.3);
    ctx.beginPath();
    ctx.arc(p.x + sway, p.y, p.s * 0.5, Math.PI * 0.32, Math.PI * 1.68);
    ctx.quadraticCurveTo(p.x + sway + p.s * 0.42, p.y, p.x + sway + Math.cos(Math.PI * 0.32) * p.s * 0.5, p.y + Math.sin(Math.PI * 0.32) * p.s * 0.5);
    ctx.closePath();
    fillStroke(ctx, p.color);
    circle(ctx, p.x + sway - p.s * 0.22, p.y - p.s * 0.12, 3.4, INK);
    ctx.beginPath();
    ctx.arc(p.x + sway - p.s * 0.2, p.y + p.s * 0.08, 6, 0.1 * Math.PI, 0.8 * Math.PI);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.6;
    ctx.stroke();
  },

  bell(ctx, p) {
    line(ctx, p.x, p.y - p.s * 0.72, p.x, p.y - p.s * 0.4);
    ctx.beginPath();
    ctx.moveTo(p.x - p.s * 0.16, p.y - p.s * 0.42);
    ctx.quadraticCurveTo(p.x - p.s * 0.44, p.y + p.s * 0.1, p.x - p.s * 0.5, p.y + p.s * 0.34);
    ctx.lineTo(p.x + p.s * 0.5, p.y + p.s * 0.34);
    ctx.quadraticCurveTo(p.x + p.s * 0.44, p.y + p.s * 0.1, p.x + p.s * 0.16, p.y - p.s * 0.42);
    ctx.closePath();
    fillStroke(ctx, p.color);
    rect(ctx, p.x - p.s * 0.54, p.y + p.s * 0.34, p.s * 1.08, p.s * 0.16, p.color, 5);
    circle(ctx, p.x, p.y + p.s * 0.62, p.s * 0.13, '#8d5a3b');
    band(ctx, p.x, p.y + p.s * 0.05, p.s * 0.72, p);
    spot(ctx, p.x + p.s * 0.2, p.y - p.s * 0.14, p);
  },

  flower(ctx, p) {
    // A bucket of blooms: stems first, then five-petal heads in two tones.
    rect(ctx, p.x - p.s * 0.3, p.y + p.s * 0.1, p.s * 0.6, p.s * 0.44, '#7a8a99', 5);
    rect(ctx, p.x - p.s * 0.36, p.y + p.s * 0.02, p.s * 0.72, p.s * 0.13, '#5e6e7d', 4);
    const heads = [[-0.3, -0.34], [0.02, -0.48], [0.34, -0.32], [-0.16, -0.12], [0.2, -0.14]];
    for (const [fx, fy] of heads) {
      line(ctx, p.x, p.y + p.s * 0.06, p.x + fx * p.s, p.y + fy * p.s, '#3e6b34', 3.4);
    }
    heads.forEach(([fx, fy], i) => {
      const hx = p.x + fx * p.s;
      const hy = p.y + fy * p.s;
      const r = p.s * 0.17;
      for (let k = 0; k < 5; k += 1) {
        const a = (k * Math.PI * 2) / 5 + i;
        circle(ctx, hx + Math.cos(a) * r * 0.85, hy + Math.sin(a) * r * 0.85, r * 0.72, i % 2 ? p.color : shade(p.color));
      }
      circle(ctx, hx, hy, r * 0.5, '#ffd166');
    });
    spot(ctx, p.x + p.s * 0.14, p.y + p.s * 0.3, p);
  },

  fruit(ctx, p) {
    // A neat pyramid of round fruit on a tray.
    rect(ctx, p.x - p.s * 0.56, p.y + p.s * 0.34, p.s * 1.12, p.s * 0.14, '#8d5a3b', 4);
    const rows = [[-0.34, 0.16], [0, 0.16], [0.34, 0.16], [-0.17, -0.12], [0.17, -0.12], [0, -0.4]];
    rows.forEach(([fx, fy], i) => {
      circle(ctx, p.x + fx * p.s, p.y + fy * p.s, p.s * 0.21, i % 2 ? p.color : shade(p.color));
      circle(ctx, p.x + fx * p.s - p.s * 0.07, p.y + fy * p.s - p.s * 0.08, p.s * 0.05, 'rgba(255,246,227,0.85)');
    });
    line(ctx, p.x, p.y - p.s * 0.58, p.x + 6, p.y - p.s * 0.72, '#3e6b34', 4);
    spot(ctx, p.x + p.s * 0.3, p.y + p.s * 0.08, p);
  },

  pinwheel(ctx, p, t) {
    line(ctx, p.x, p.y + p.s * 0.1, p.x, p.y + p.s * 0.72, '#8d5a3b', 5);
    const spin = t * 1.7 + p.x * 0.11;
    for (let i = 0; i < 6; i += 1) {
      const a = spin + (i * Math.PI) / 3;
      const tx = p.x + Math.cos(a) * p.s * 0.52;
      const ty = p.y - p.s * 0.08 + Math.sin(a) * p.s * 0.52;
      const mx = p.x + Math.cos(a + 0.62) * p.s * 0.3;
      const my = p.y - p.s * 0.08 + Math.sin(a + 0.62) * p.s * 0.3;
      ctx.beginPath();
      ctx.moveTo(p.x, p.y - p.s * 0.08);
      ctx.lineTo(tx, ty);
      ctx.lineTo(mx, my);
      ctx.closePath();
      fillStroke(ctx, i % 2 ? p.color : shade(p.color));
    }
    circle(ctx, p.x, p.y - p.s * 0.08, p.s * 0.1, '#ffd166');
  },

  boat(ctx, p) {
    // A toy ferry: hull, cabin, funnel, and a flag that knows the wind.
    ctx.beginPath();
    ctx.moveTo(p.x - p.s * 0.62, p.y + p.s * 0.08);
    ctx.lineTo(p.x + p.s * 0.44, p.y + p.s * 0.08);
    ctx.lineTo(p.x + p.s * 0.66, p.y + p.s * 0.3);
    ctx.lineTo(p.x + p.s * 0.34, p.y + p.s * 0.5);
    ctx.lineTo(p.x - p.s * 0.42, p.y + p.s * 0.5);
    ctx.closePath();
    fillStroke(ctx, p.color);
    band(ctx, p.x, p.y + p.s * 0.3, p.s * 0.92, p);
    rect(ctx, p.x - p.s * 0.36, p.y - p.s * 0.34, p.s * 0.6, p.s * 0.42, PAPER, 5);
    ctx.beginPath();
    ctx.moveTo(p.x - p.s * 0.42, p.y - p.s * 0.34);
    ctx.lineTo(p.x + p.s * 0.3, p.y - p.s * 0.34);
    ctx.lineTo(p.x + p.s * 0.18, p.y - p.s * 0.48);
    ctx.lineTo(p.x - p.s * 0.3, p.y - p.s * 0.48);
    ctx.closePath();
    fillStroke(ctx, p.color);
    for (const fx of [-0.2, 0, 0.2]) circle(ctx, p.x + fx * p.s, p.y - p.s * 0.09, p.s * 0.07, '#8ecae6');
    rect(ctx, p.x + p.s * 0.3, p.y - p.s * 0.52, p.s * 0.18, p.s * 0.42, '#e5484d', 4);
    line(ctx, p.x - p.s * 0.42, p.y + p.s * 0.1, p.x - p.s * 0.42, p.y - p.s * 0.58, INK, 4);
    ctx.beginPath();
    ctx.moveTo(p.x - p.s * 0.42, p.y - p.s * 0.58);
    ctx.lineTo(p.x - p.s * 0.12, p.y - p.s * 0.48);
    ctx.lineTo(p.x - p.s * 0.42, p.y - p.s * 0.38);
    ctx.closePath();
    fillStroke(ctx, '#ffd166');
    spot(ctx, p.x + p.s * 0.24, p.y + p.s * 0.2, p);
  },

  clock(ctx, p) {
    circle(ctx, p.x, p.y, p.s * 0.5, p.color);
    circle(ctx, p.x, p.y, p.s * 0.42, PAPER);
    for (let i = 0; i < 12; i += 1) {
      const a = (i * Math.PI) / 6;
      const r1 = p.s * 0.34;
      const r2 = p.s * (i % 3 === 0 ? 0.27 : 0.3);
      line(ctx, p.x + Math.cos(a) * r1, p.y + Math.sin(a) * r1, p.x + Math.cos(a) * r2, p.y + Math.sin(a) * r2, INK, i % 3 === 0 ? 3.4 : 2);
    }
    // Variant picks the hour: the ferry clock reads 4:47, or pointedly not.
    const hour = 4 + (p.variant % 4);
    const minute = 47 - (p.variant % 3) * 13;
    const ha = ((hour % 12) + minute / 60) * (Math.PI / 6) - Math.PI / 2;
    const ma = (minute / 60) * Math.PI * 2 - Math.PI / 2;
    line(ctx, p.x, p.y, p.x + Math.cos(ha) * p.s * 0.22, p.y + Math.sin(ha) * p.s * 0.22, INK, 5);
    line(ctx, p.x, p.y, p.x + Math.cos(ma) * p.s * 0.34, p.y + Math.sin(ma) * p.s * 0.34, '#e5484d', 3.6);
    circle(ctx, p.x, p.y, 4, INK);
  },

  ticket(ctx, p) {
    const w = p.s * 1.15;
    const h = p.s * 0.62;
    rect(ctx, p.x - w / 2, p.y - h / 2, w, h, p.color, 7);
    ctx.save();
    ctx.setLineDash([5, 5]);
    line(ctx, p.x + w * 0.22, p.y - h / 2 + 5, p.x + w * 0.22, p.y + h / 2 - 5, 'rgba(36,26,46,0.65)', 2.6);
    ctx.restore();
    circle(ctx, p.x - w * 0.3, p.y, p.s * 0.14, PAPER);
    line(ctx, p.x - w * 0.08, p.y - h * 0.18, p.x + w * 0.12, p.y - h * 0.18, INK, 3.4);
    line(ctx, p.x - w * 0.08, p.y + h * 0.1, p.x + w * 0.06, p.y + h * 0.1, INK, 3.4);
    circle(ctx, p.x + w * 0.37, p.y, p.s * 0.1, '#e5484d');
    spot(ctx, p.x - w * 0.42, p.y - h * 0.24, p);
  },

  book(ctx, p) {
    const w = p.s * 0.82;
    const h = p.s * 1.0;
    rect(ctx, p.x - w / 2, p.y - h / 2, w, h, p.color, 5);
    rect(ctx, p.x - w / 2 + 7, p.y - h / 2 + 6, w - 14, h - 12, PAPER, 4);
    if (p.variant % 2 === 0) {
      circle(ctx, p.x, p.y - h * 0.14, p.s * 0.17, p.color);
      line(ctx, p.x - w * 0.26, p.y + h * 0.16, p.x + w * 0.26, p.y + h * 0.16, INK, 3.2);
      line(ctx, p.x - w * 0.26, p.y + h * 0.3, p.x + w * 0.14, p.y + h * 0.3, INK, 3.2);
    } else {
      ctx.beginPath();
      for (let i = 0; i < 10; i += 1) {
        const r = i % 2 === 0 ? p.s * 0.2 : p.s * 0.09;
        const a = -Math.PI / 2 + (i * Math.PI) / 5;
        const vx = p.x + Math.cos(a) * r;
        const vy = p.y - h * 0.14 + Math.sin(a) * r;
        if (i === 0) ctx.moveTo(vx, vy);
        else ctx.lineTo(vx, vy);
      }
      ctx.closePath();
      fillStroke(ctx, '#ffd166');
      line(ctx, p.x - w * 0.26, p.y + h * 0.2, p.x + w * 0.2, p.y + h * 0.2, INK, 3.2);
    }
    line(ctx, p.x - w / 2 + 7, p.y - h / 2, p.x - w / 2 + 7, p.y + h / 2, 'rgba(36,26,46,0.5)', 3);
  },
});

// A lighter sibling of a hex colour, for two-tone petals and fruit.
function shade(hex) {
  const n = parseInt(hex.slice(1), 16);
  const mix = (c) => Math.min(255, Math.round(c + (255 - c) * 0.38));
  const r = mix((n >> 16) & 255);
  const g = mix((n >> 8) & 255);
  const b = mix(n & 255);
  return `rgb(${r},${g},${b})`;
}

export const PROP_TYPES = Object.keys(painters);

// Draw one prop, honouring the mutation flags mutatedProp() may have set.
export function drawProp(ctx, prop, t) {
  if (prop.hidden) return;
  const painter = painters[prop.type];
  if (!painter) return;
  ctx.save();
  ctx.translate(prop.x, prop.y);
  if (prop.flip) ctx.scale(-1, 1);
  if (prop.tilt) ctx.rotate(prop.tilt);
  ctx.translate(-prop.x, -prop.y);
  painter(ctx, prop, t);
  ctx.restore();
}
