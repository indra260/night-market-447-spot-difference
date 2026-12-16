// Presentation: the market at 4:47, drawn every frame from game state.
// The header carries the counter the brief asks for in letters nobody can
// miss, the footer carries the eight-stall map, and found differences wear
// jade rings on both pictures so progress is visible from across the room.

import {
  AMBER, CHILI, FONT_DISPLAY, FONT_UI, INK, JADE, PANEL, PAPER, SCENE, STAGE,
  clamp, easeOutBack, makeRng,
} from './config.js';
import { STALLS, TOTAL_DIFFERENCES, mutatedProp } from './scenes.js';
import { SCREEN_CLEAR, SCREEN_LEDGER, SCREEN_PLAY, SCREEN_TITLE, accuracy, diffPoint, gradeOf, remaining, stallOf, totalFound } from './game.js';
import { drawProp } from './props.js';

export function panelOrigin(side) {
  return { x: side === 0 ? PANEL.leftX : PANEL.rightX, y: PANEL.top };
}

export function sceneOrigin(side) {
  const o = panelOrigin(side);
  return { x: o.x + SCENE.insetX, y: o.y + SCENE.insetY };
}

// Clickable chrome, shared by the renderer (which draws it) and input
// (which hit-tests it), so a button can never drift from its picture.
export function buttonRects(game) {
  const buttons = [];
  if (game.screen === SCREEN_TITLE) {
    buttons.push({ id: 'start', x: STAGE.width / 2 - 150, y: 612, w: 300, h: 62, label: 'Enter the market' });
  }
  if (game.screen === SCREEN_PLAY) {
    buttons.push({ id: 'hint', x: STAGE.width - 196, y: 18, w: 160, h: 44, label: `Lantern hint · ${game.hintsLeft}` });
  }
  if (game.screen === SCREEN_CLEAR) {
    buttons.push({ id: 'next', x: STAGE.width / 2 - 150, y: 520, w: 300, h: 62, label: 'Next stall →' });
  }
  if (game.screen === SCREEN_LEDGER) {
    buttons.push({ id: 'again', x: STAGE.width / 2 - 150, y: 668, w: 300, h: 58, label: 'Walk the market again' });
  }
  buttons.push({ id: 'sound', x: 36, y: 18, w: 118, h: 44, label: 'Sound · M' });
  return buttons;
}

function roundRectPath(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function text(ctx, str, x, y, font, color, align = 'center') {
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

// One stall picture: sky, rooftops, awning, shelves, counter, then the prop
// crowd in depth order. `side` 0 is 4:47 as it was; side 1 is 4:48, mutated.
export function drawScene(ctx, stall, side, t, seed) {
  const sky = ctx.createLinearGradient(0, 0, 0, SCENE.height);
  sky.addColorStop(0, stall.sky[0]);
  sky.addColorStop(0.55, stall.sky[1]);
  sky.addColorStop(1, stall.wall);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, SCENE.width, SCENE.height);

  // Stars and a low moon, seeded per stall so both panels share one sky.
  const rng = makeRng(seed + stall.id.length * 977);
  ctx.fillStyle = 'rgba(255,246,227,0.8)';
  for (let i = 0; i < 46; i += 1) {
    const sx = rng() * SCENE.width;
    const sy = rng() * 120;
    const r = 0.8 + rng() * 1.7;
    ctx.beginPath();
    ctx.arc(sx, sy, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.beginPath();
  ctx.arc(508, 52, 21, 0, Math.PI * 2);
  ctx.fillStyle = '#f7e8c3';
  ctx.fill();
  ctx.beginPath();
  ctx.arc(518, 46, 18, 0, Math.PI * 2);
  ctx.fillStyle = stall.sky[0];
  ctx.globalAlpha = 0.55;
  ctx.fill();
  ctx.globalAlpha = 1;

  // Rooftop silhouettes behind the stall.
  ctx.fillStyle = 'rgba(20,14,34,0.72)';
  const roofs = [[0, 128, 120], [104, 108, 150], [238, 132, 130], [352, 104, 150], [486, 126, 110]];
  for (const [rx, ry, rw] of roofs) {
    ctx.beginPath();
    ctx.moveTo(rx - 8, ry + 26);
    ctx.lineTo(rx + rw / 2, ry - 16);
    ctx.lineTo(rx + rw + 8, ry + 26);
    ctx.closePath();
    ctx.fill();
    ctx.fillRect(rx, ry + 24, rw, 90);
  }
  ctx.fillStyle = 'rgba(255,179,71,0.85)';
  for (let i = 0; i < 9; i += 1) {
    const wx = 24 + rng() * 500;
    const wy = 138 + rng() * 52;
    ctx.fillRect(wx, wy, 9, 12);
  }

  // The stall wall and its planks.
  ctx.fillStyle = stall.wall;
  ctx.fillRect(0, 150, SCENE.width, 262);
  ctx.strokeStyle = 'rgba(0,0,0,0.22)';
  ctx.lineWidth = 2;
  for (let x = 28; x < SCENE.width; x += 56) {
    ctx.beginPath();
    ctx.moveTo(x, 150);
    ctx.lineTo(x, 412);
    ctx.stroke();
  }

  // String lights sagging across the top of the stall.
  for (let strand = 0; strand < 2; strand += 1) {
    const y0 = 30 + strand * 26;
    ctx.beginPath();
    ctx.moveTo(-6, y0);
    ctx.quadraticCurveTo(SCENE.width / 2, y0 + 44, SCENE.width + 6, y0 - 4);
    ctx.strokeStyle = 'rgba(20,14,34,0.8)';
    ctx.lineWidth = 2.4;
    ctx.stroke();
    for (let i = 0; i < 11; i += 1) {
      const u = (i + 0.5) / 11;
      const bx = u * SCENE.width;
      const by = y0 + Math.sin(u * Math.PI) * 30 + 8;
      const bulbColors = ['#ffb347', '#e5484d', '#2fbf8f', '#8ecae6', '#ffd166'];
      const c = bulbColors[(i + strand * 2) % bulbColors.length];
      const twinkle = 0.75 + 0.25 * Math.sin(t * 3 + i * 1.7 + strand);
      const g = ctx.createRadialGradient(bx, by, 1, bx, by, 17);
      g.addColorStop(0, c);
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.save();
      ctx.globalAlpha = 0.5 * twinkle;
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(bx, by, 17, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      ctx.beginPath();
      ctx.arc(bx, by, 4.6, 0, Math.PI * 2);
      ctx.fillStyle = c;
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.6;
      ctx.stroke();
    }
  }

  // Striped awning with a scalloped edge.
  const awningY = 128;
  const stripeW = SCENE.width / 14;
  for (let i = 0; i < 14; i += 1) {
    ctx.fillStyle = stall.awning[i % 2];
    ctx.beginPath();
    ctx.moveTo(i * stripeW, awningY - 34);
    ctx.lineTo((i + 1) * stripeW, awningY - 34);
    ctx.lineTo((i + 1) * stripeW - 4, awningY + 16);
    ctx.arc(i * stripeW + stripeW / 2, awningY + 16, stripeW / 2 - 3, 0, Math.PI);
    ctx.lineTo(i * stripeW + 4, awningY + 16);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(36,26,46,0.5)';
    ctx.lineWidth = 1.8;
    ctx.stroke();
  }

  // Shelves the crowd stands on, then the counter and the ground.
  for (const shelfY of [228, 322]) {
    ctx.fillStyle = '#5e4030';
    ctx.fillRect(14, shelfY, SCENE.width - 28, 12);
    ctx.fillStyle = '#7a5540';
    ctx.fillRect(14, shelfY, SCENE.width - 28, 5);
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ctx.fillRect(14, shelfY + 12, SCENE.width - 28, 7);
  }
  ctx.fillStyle = stall.counter;
  ctx.fillRect(0, 404, SCENE.width, 96);
  ctx.fillStyle = 'rgba(255,246,227,0.16)';
  ctx.fillRect(0, 404, SCENE.width, 9);
  ctx.strokeStyle = 'rgba(0,0,0,0.28)';
  ctx.lineWidth = 2.4;
  for (let x = 46; x < SCENE.width; x += 92) {
    ctx.beginPath();
    ctx.moveTo(x, 416);
    ctx.lineTo(x, 496);
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.fillRect(0, 488, SCENE.width, 12);

  // The crowd itself, back rows first.
  const diffByProp = new Map(stall.diffs.map((d) => [d.p, d]));
  const order = stall.props.map((prop, i) => [prop, i]).sort((a, b) => a[0].y - b[0].y);
  for (const [prop, i] of order) {
    const shown = side === 1 ? mutatedProp(prop, diffByProp.get(i)) : prop;
    drawProp(ctx, shown, t);
  }
}

function drawMarker(ctx, x, y, r, t, fresh) {
  const pulse = fresh ? 1 + 0.16 * Math.sin(t * 10) : 1;
  ctx.save();
  ctx.beginPath();
  ctx.arc(x, y, r * pulse, 0, Math.PI * 2);
  ctx.strokeStyle = JADE;
  ctx.lineWidth = 5;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x, y, r * pulse + 6, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(255,246,227,0.9)';
  ctx.lineWidth = 2.4;
  ctx.stroke();
  // A tick badge at the ring's shoulder.
  const bx = x + r * 0.72;
  const by = y - r * 0.72;
  ctx.beginPath();
  ctx.arc(bx, by, 12, 0, Math.PI * 2);
  ctx.fillStyle = JADE;
  ctx.fill();
  ctx.strokeStyle = PAPER;
  ctx.lineWidth = 2.4;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(bx - 5.5, by);
  ctx.lineTo(bx - 1.5, by + 4.5);
  ctx.lineTo(bx + 6, by - 4.5);
  ctx.strokeStyle = PAPER;
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  ctx.stroke();
  ctx.restore();
}

function drawPanel(ctx, game, side, view) {
  const stall = stallOf(game);
  const o = panelOrigin(side);
  const so = sceneOrigin(side);
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.45)';
  ctx.shadowBlur = 22;
  ctx.shadowOffsetY = 8;
  roundRectPath(ctx, o.x, o.y, PANEL.width, PANEL.height, 20);
  ctx.fillStyle = '#171126';
  ctx.fill();
  ctx.restore();
  roundRectPath(ctx, o.x, o.y, PANEL.width, PANEL.height, 20);
  ctx.strokeStyle = side === 0 ? 'rgba(255,246,227,0.35)' : AMBER;
  ctx.lineWidth = 3;
  ctx.stroke();

  text(ctx, side === 0 ? '4:47 AM · as it was' : '4:48 AM · as it is', o.x + PANEL.width / 2, o.y + 18,
    `700 19px ${FONT_UI}`, side === 0 ? 'rgba(255,246,227,0.75)' : AMBER);

  ctx.save();
  roundRectPath(ctx, so.x, so.y, SCENE.width, SCENE.height, 12);
  ctx.clip();
  ctx.translate(so.x, so.y);
  drawScene(ctx, stall, side, view.t, game.seed);

  // Found rings on both pictures; the hint lantern pulses on both too.
  stall.diffs.forEach((diff, i) => {
    const pt = diffPoint(stall, diff);
    if (game.found.has(i)) {
      const fresh = game.lastFind && game.lastFind.index === i && view.t - game.lastFind.at < 1.4;
      drawMarker(ctx, pt.x, pt.y, Math.min(46, pt.r), view.t, fresh);
    }
  });
  if (game.hintTarget !== null && view.t < game.hintUntil) {
    const pt = diffPoint(stall, stall.diffs[game.hintTarget]);
    const rr = 58 + 12 * Math.sin(view.t * 7);
    ctx.save();
    ctx.setLineDash([10, 8]);
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, rr, 0, Math.PI * 2);
    ctx.strokeStyle = AMBER;
    ctx.lineWidth = 5;
    ctx.stroke();
    ctx.restore();
    drawProp(ctx, { type: 'lantern', x: pt.x, y: pt.y - rr - 26, s: 46, color: AMBER, variant: 0 }, view.t);
  }
  if (game.lastWrong && view.t - game.lastWrong.at < 0.7) {
    const age = (view.t - game.lastWrong.at) / 0.7;
    ctx.save();
    ctx.globalAlpha = 1 - age;
    ctx.beginPath();
    ctx.arc(game.lastWrong.x, game.lastWrong.y, 14 + age * 30, 0, Math.PI * 2);
    ctx.strokeStyle = CHILI;
    ctx.lineWidth = 4;
    ctx.stroke();
    const c = 11;
    ctx.beginPath();
    ctx.moveTo(game.lastWrong.x - c, game.lastWrong.y - c);
    ctx.lineTo(game.lastWrong.x + c, game.lastWrong.y + c);
    ctx.moveTo(game.lastWrong.x + c, game.lastWrong.y - c);
    ctx.lineTo(game.lastWrong.x - c, game.lastWrong.y + c);
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();

  // The loupe: a magnifying lens that re-renders this panel at 1.9x.
  if (view.loupe && view.mouse && view.mouse.side === side && game.screen === SCREEN_PLAY) {
    const mx = view.mouse.x;
    const my = view.mouse.y;
    ctx.save();
    ctx.beginPath();
    ctx.arc(so.x + mx, so.y + my, 92, 0, Math.PI * 2);
    ctx.clip();
    ctx.translate(so.x + mx, so.y + my);
    ctx.scale(1.9, 1.9);
    ctx.translate(-mx, -my);
    drawScene(ctx, stall, side, view.t, game.seed);
    stall.diffs.forEach((diff, i) => {
      if (!game.found.has(i)) return;
      const pt = diffPoint(stall, diff);
      drawMarker(ctx, pt.x, pt.y, Math.min(46, pt.r), view.t, false);
    });
    ctx.restore();
    ctx.beginPath();
    ctx.arc(so.x + mx, so.y + my, 92, 0, Math.PI * 2);
    ctx.strokeStyle = AMBER;
    ctx.lineWidth = 6;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(so.x + mx + 66, so.y + my + 66);
    ctx.lineTo(so.x + mx + 108, so.y + my + 108);
    ctx.strokeStyle = '#8d5a3b';
    ctx.lineWidth = 15;
    ctx.lineCap = 'round';
    ctx.stroke();
  }
}

function drawHeader(ctx, game, view) {
  const stall = stallOf(game);
  const left = remaining(game);
  // The counter: the one number the whole game is about, huge and centred.
  text(ctx, `${game.found.size} FOUND`, STAGE.width / 2 - 168, 40, `800 44px ${FONT_UI}`, JADE, 'right');
  text(ctx, '·', STAGE.width / 2, 40, `800 44px ${FONT_UI}`, 'rgba(255,246,227,0.6)');
  text(ctx, `${left} REMAIN`, STAGE.width / 2 + 168, 40, `800 44px ${FONT_UI}`, left <= 2 ? AMBER : PAPER, 'left');
  text(ctx, `${stall.name} — ${stall.sub}`, STAGE.width / 2, 78, `italic 600 20px ${FONT_DISPLAY}`, 'rgba(255,246,227,0.88)');

  // Score and streak share one right-aligned line under the hint button.
  const scoreLine = game.streak >= 2
    ? `Score ${game.score} · streak ×${game.streak}`
    : `Score ${game.score}`;
  text(ctx, scoreLine, STAGE.width - 36, 82, `800 21px ${FONT_UI}`, game.streak >= 2 ? AMBER : PAPER, 'right');
  const secs = Math.ceil(game.secondsLeft);
  const clock = `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}`;
  text(ctx, clock, 36, 82, `800 28px ${FONT_UI}`, game.secondsLeft < 25 ? CHILI : PAPER, 'left');
  // Time pressure you can feel: a draining bar under the header.
  const frac = clamp(game.secondsLeft / stall.seconds, 0, 1);
  roundRectPath(ctx, 36, 96, STAGE.width - 72, 7, 4);
  ctx.fillStyle = 'rgba(255,246,227,0.16)';
  ctx.fill();
  roundRectPath(ctx, 36, 96, (STAGE.width - 72) * frac, 7, 4);
  ctx.fillStyle = frac < 0.18 ? CHILI : frac < 0.4 ? AMBER : JADE;
  ctx.fill();
  void view;
}

function drawFooter(ctx, game) {
  const y = STAGE.height - 58;
  // The market map: eight stall lanterns, lit as they are cleared.
  const mapX = 70;
  const step = 62;
  ctx.beginPath();
  ctx.moveTo(mapX, y);
  ctx.lineTo(mapX + step * (STALLS.length - 1), y);
  ctx.strokeStyle = 'rgba(255,246,227,0.3)';
  ctx.lineWidth = 3;
  ctx.stroke();
  STALLS.forEach((stall, i) => {
    const x = mapX + i * step;
    const cleared = game.cleared.some((c) => c.stall === stall.id);
    const current = i === game.stallIndex && game.screen !== SCREEN_TITLE;
    ctx.beginPath();
    ctx.arc(x, y, current ? 17 : 14, 0, Math.PI * 2);
    ctx.fillStyle = cleared ? JADE : current ? AMBER : 'rgba(255,246,227,0.18)';
    ctx.fill();
    ctx.strokeStyle = current ? PAPER : 'rgba(255,246,227,0.45)';
    ctx.lineWidth = current ? 3.4 : 2;
    ctx.stroke();
    text(ctx, cleared ? '✓' : String(i + 1), x, y + 1, `800 16px ${FONT_UI}`, cleared || current ? INK : 'rgba(255,246,227,0.75)');
  });
  text(ctx, `${totalFound(game)} of ${TOTAL_DIFFERENCES} differences in the whole market`,
    mapX, y + 30, `600 16px ${FONT_UI}`, 'rgba(255,246,227,0.7)', 'left');
  text(ctx, game.message, STAGE.width - 36, y - 8, `italic 600 21px ${FONT_DISPLAY}`, PAPER, 'right');
  text(ctx, 'click either picture · H hint · L loupe · arrows + Enter · M sound',
    STAGE.width - 36, y + 26, `600 16px ${FONT_UI}`, 'rgba(255,246,227,0.62)', 'right');
}

function drawButtons(ctx, game, view) {
  for (const b of buttonRects(game)) {
    const hover = view.mousePx && view.mousePx.x >= b.x && view.mousePx.x <= b.x + b.w
      && view.mousePx.y >= b.y && view.mousePx.y <= b.y + b.h;
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.4)';
    ctx.shadowBlur = hover ? 16 : 8;
    ctx.shadowOffsetY = 4;
    roundRectPath(ctx, b.x, b.y, b.w, b.h, 14);
    ctx.fillStyle = b.id === 'hint' || b.id === 'sound' ? 'rgba(255,246,227,0.14)' : AMBER;
    ctx.fill();
    ctx.restore();
    roundRectPath(ctx, b.x, b.y, b.w, b.h, 14);
    ctx.strokeStyle = b.id === 'hint' || b.id === 'sound' ? 'rgba(255,246,227,0.5)' : PAPER;
    ctx.lineWidth = 2.4;
    ctx.stroke();
    text(ctx, b.label, b.x + b.w / 2, b.y + b.h / 2 + 1,
      `800 ${b.h > 50 ? 25 : 19}px ${FONT_UI}`,
      b.id === 'hint' || b.id === 'sound' ? PAPER : INK);
  }
}

function drawEffects(ctx, view) {
  for (const p of view.particles) {
    ctx.save();
    ctx.globalAlpha = clamp(p.life, 0, 1);
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fillStyle = p.color;
    ctx.fill();
    ctx.restore();
  }
  for (const f of view.floaters) {
    ctx.save();
    ctx.globalAlpha = clamp(f.life, 0, 1);
    text(ctx, f.str, f.x, f.y, `800 30px ${FONT_UI}`, f.color);
    ctx.restore();
  }
  // Keyboard cursor: a crosshair ring the arrow keys steer.
  if (view.cursor && view.cursor.active) {
    const so = sceneOrigin(view.cursor.side);
    const x = so.x + view.cursor.x;
    const y = so.y + view.cursor.y;
    ctx.save();
    ctx.beginPath();
    ctx.arc(x, y, 26, 0, Math.PI * 2);
    ctx.strokeStyle = PAPER;
    ctx.lineWidth = 3.4;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x, y, 30, 0, Math.PI * 2);
    ctx.strokeStyle = AMBER;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x - 36, y);
    ctx.lineTo(x - 18, y);
    ctx.moveTo(x + 18, y);
    ctx.lineTo(x + 36, y);
    ctx.moveTo(x, y - 36);
    ctx.lineTo(x, y - 18);
    ctx.moveTo(x, y + 18);
    ctx.lineTo(x, y + 36);
    ctx.strokeStyle = PAPER;
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.restore();
  }
}

function backdrop(ctx, t) {
  const g = ctx.createLinearGradient(0, 0, 0, STAGE.height);
  g.addColorStop(0, '#1d1836');
  g.addColorStop(0.6, '#2b2140');
  g.addColorStop(1, '#3a2438');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, STAGE.width, STAGE.height);
  const rng = makeRng(447);
  ctx.fillStyle = 'rgba(255,246,227,0.75)';
  for (let i = 0; i < 110; i += 1) {
    const sx = rng() * STAGE.width;
    const sy = rng() * 300;
    ctx.globalAlpha = 0.35 + 0.65 * Math.abs(Math.sin(t * 1.3 + i));
    ctx.beginPath();
    ctx.arc(sx, sy, 0.9 + rng() * 1.6, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawTitle(ctx, game, view) {
  text(ctx, 'THE 4:47 NIGHT MARKET', STAGE.width / 2, 92, `800 72px ${FONT_DISPLAY}`, PAPER);
  text(ctx, '8 stalls · 72 differences · 3 lantern hints a stall · 1 very patient cat',
    STAGE.width / 2, 146, `italic 600 27px ${FONT_DISPLAY}`, AMBER);
  text(ctx, 'Two pictures of every stall, one minute apart. Something always changes.',
    STAGE.width / 2, 186, `600 22px ${FONT_UI}`, 'rgba(255,246,227,0.85)');
  // A live preview: stall 1, both minutes, three rings already found.
  const preview = { ...game, stallIndex: 0, found: new Set([0, 2, 5]), screen: SCREEN_PLAY, lastFind: null, hintTarget: null, lastWrong: null };
  ctx.save();
  ctx.translate(STAGE.width / 2, 408);
  ctx.scale(0.62, 0.62);
  ctx.translate(-STAGE.width / 2, -408);
  drawPanel(ctx, preview, 0, view);
  drawPanel(ctx, preview, 1, view);
  ctx.restore();
  text(ctx, 'Click a difference on either picture. Wrong clicks cost 4 seconds; streaks pay extra.',
    STAGE.width / 2, 588, `600 20px ${FONT_UI}`, 'rgba(255,246,227,0.85)');
  drawButtons(ctx, game, view);
  text(ctx, 'noodle cart → lanterns → fishmonger → flowers → tea → fruit → pinwheels → dawn ferry',
    STAGE.width / 2, 722, `italic 600 20px ${FONT_DISPLAY}`, 'rgba(255,246,227,0.66)');
}

function drawClear(ctx, game, view) {
  drawPanel(ctx, game, 0, view);
  drawPanel(ctx, game, 1, view);
  drawHeader(ctx, game, view);
  const cleared = game.cleared[game.cleared.length - 1];
  ctx.save();
  ctx.fillStyle = 'rgba(18,12,30,0.78)';
  roundRectPath(ctx, STAGE.width / 2 - 330, 250, 660, 320, 24);
  ctx.fill();
  ctx.strokeStyle = JADE;
  ctx.lineWidth = 3.4;
  ctx.stroke();
  ctx.restore();
  text(ctx, 'STALL CLEARED', STAGE.width / 2, 312, `800 54px ${FONT_DISPLAY}`, JADE);
  text(ctx, stallOf(game).name, STAGE.width / 2, 362, `italic 600 25px ${FONT_DISPLAY}`, PAPER);
  if (cleared) {
    text(ctx, `time bonus +${cleared.bonus} · ${cleared.secondsLeft}s to spare`,
      STAGE.width / 2, 408, `700 24px ${FONT_UI}`, AMBER);
  }
  text(ctx, `score ${game.score} · ${totalFound(game)} of ${TOTAL_DIFFERENCES} found in the market`,
    STAGE.width / 2, 448, `600 22px ${FONT_UI}`, 'rgba(255,246,227,0.9)');
  drawButtons(ctx, game, view);
  drawFooter(ctx, game);
}

function drawLedger(ctx, game, view) {
  const grade = gradeOf(game);
  text(ctx, 'THE DAWN LEDGER', STAGE.width / 2, 74, `800 58px ${FONT_DISPLAY}`, PAPER);
  text(ctx, `every secret the market kept, written down · ${totalFound(game)} of ${TOTAL_DIFFERENCES} found`,
    STAGE.width / 2, 122, `italic 600 24px ${FONT_DISPLAY}`, AMBER);
  // Two columns of the finds, in the order they were caught.
  const colX = [110, 680];
  const perCol = Math.ceil(game.ledger.length / 2) || 1;
  game.ledger.forEach((entry, i) => {
    const col = Math.floor(i / perCol);
    const row = i % perCol;
    const x = colX[col];
    const y = 168 + row * 13.4;
    if (y > 640) return;
    text(ctx, `· ${entry.label}`, x, y, `600 14.5px ${FONT_UI}`, 'rgba(255,246,227,0.88)', 'left');
  });
  text(ctx, `score ${game.score}`, STAGE.width / 2 - 260, 700, `800 30px ${FONT_UI}`, PAPER, 'right');
  text(ctx, `accuracy ${Math.round(accuracy(game) * 100)}% · best streak ×${game.bestStreak}`,
    STAGE.width / 2 + 260, 700, `700 24px ${FONT_UI}`, 'rgba(255,246,227,0.9)', 'left');
  // The grade stamp, thumped on at an angle.
  ctx.save();
  ctx.translate(STAGE.width / 2 - 62, 308);
  ctx.rotate(-0.16);
  const pop = easeOutBack(clamp((view.t - game.finishedAt) * 2.2, 0, 1));
  ctx.scale(Math.max(0.01, pop), Math.max(0.01, pop));
  roundRectPath(ctx, -104, -76, 208, 152, 18);
  ctx.fillStyle = 'rgba(18,12,30,0.82)';
  ctx.fill();
  ctx.strokeStyle = CHILI;
  ctx.lineWidth = 6;
  ctx.stroke();
  text(ctx, grade.mark, 0, -18, `800 104px ${FONT_DISPLAY}`, CHILI);
  text(ctx, grade.title, 0, 56, `italic 700 21px ${FONT_DISPLAY}`, PAPER);
  ctx.restore();
  drawButtons(ctx, game, view);
}

// The whole frame.
export function drawGame(ctx, game, view) {
  backdrop(ctx, view.t);
  if (game.screen === SCREEN_TITLE) {
    drawTitle(ctx, game, view);
  } else if (game.screen === SCREEN_CLEAR) {
    drawClear(ctx, game, view);
  } else if (game.screen === SCREEN_LEDGER) {
    drawLedger(ctx, game, view);
  } else {
    drawHeader(ctx, game, view);
    drawPanel(ctx, game, 0, view);
    drawPanel(ctx, game, 1, view);
    drawButtons(ctx, game, view);
    drawFooter(ctx, game);
  }
  drawEffects(ctx, view);
}
