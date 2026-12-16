// Boot and the frame loop: wires input to the rules, rules to sound and
// particles, and keeps the market clock. Screenshot mode (?shot=...) freezes
// that clock so frames reproduce; normal play runs on requestAnimationFrame.

import { AMBER, JADE, SCENE, STAGE, makeRng } from './config.js';
import {
  SCREEN_CLEAR, SCREEN_LEDGER, SCREEN_PLAY, SCREEN_TITLE,
  clickScene, createGame, nextStall, openStall, restartStall, startRun, tickClock, useHint,
} from './game.js';
import { drawGame, sceneOrigin } from './render.js';
import { buttonAt, createCursor, moveCursor, toScene, toStage } from './input.js';
import { clearSound, clickSound, findSound, hintSound, isMuted, setMuted, wrongSound } from './audio.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');
const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed')) || 447;
const shot = params.get('shot');

const game = createGame(seed);
const view = {
  t: 0,
  mouse: null,
  mousePx: null,
  loupe: false,
  cursor: createCursor(),
  particles: [],
  floaters: [],
};
let frozen = null;
if (shot) {
  frozen = stageShot(shot, game).t;
  view.t = frozen;
  // A couple of rings' worth of celebration, frozen mid-burst for the cover.
  if (shot === 'play' || shot === 'late') burst(0, 512, 388, 26);
}

function announce() {
  status.textContent = game.message;
}

function burst(side, x, y, count = 22) {
  const o = sceneOrigin(side);
  const rng = makeRng(Math.floor(view.t * 1000) + count * 31 + Math.floor(x));
  const colors = [JADE, AMBER, '#fff6e3', '#f2a7c3'];
  for (let i = 0; i < count; i += 1) {
    const a = rng() * Math.PI * 2;
    const speed = 40 + rng() * 150;
    view.particles.push({
      x: o.x + x, y: o.y + y,
      vx: Math.cos(a) * speed, vy: Math.sin(a) * speed - 60,
      r: 2.4 + rng() * 3.6,
      life: 0.7 + rng() * 0.5,
      color: colors[i % colors.length],
    });
  }
}

function floater(side, x, y, str, color) {
  const o = sceneOrigin(side);
  view.floaters.push({ x: o.x + x, y: o.y + y - 52, str, color, life: 1.15 });
}

function handleResult(result, side) {
  if (result.kind === 'found') {
    findSound(game.streak);
    burst(side, game.lastFind.x, game.lastFind.y);
    burst(1 - side, game.lastFind.x, game.lastFind.y, 14);
    floater(side, game.lastFind.x, game.lastFind.y, `+${result.gained}`, JADE);
    if (game.screen === SCREEN_CLEAR || game.screen === SCREEN_LEDGER) clearSound();
  } else if (result.kind === 'already') {
    clickSound();
  } else if (result.kind === 'wrong') {
    wrongSound();
    floater(side, result.x, result.y, '−4s', '#e5484d');
  }
  announce();
}

function pressButton(id) {
  clickSound();
  if (id === 'start') {
    startRun(game, view.t);
    openStall(game, 0);
  } else if (id === 'next') {
    nextStall(game);
  } else if (id === 'again') {
    startRun(game, view.t);
    openStall(game, 0);
  } else if (id === 'hint') {
    const r = useHint(game, view.t);
    if (r.kind === 'hint') hintSound();
  } else if (id === 'sound') {
    setMuted(!isMuted());
    game.message = isMuted() ? 'Sound off. The market hums quietly.' : 'Sound on.';
  }
  announce();
}

canvas.addEventListener('pointermove', (event) => {
  const px = toStage(canvas, event);
  view.mousePx = px;
  view.mouse = toScene(px.x, px.y);
});

canvas.addEventListener('pointerdown', (event) => {
  const px = toStage(canvas, event);
  const button = buttonAt(game, px.x, px.y);
  if (button) {
    pressButton(button);
    return;
  }
  if (game.screen === SCREEN_TITLE) return;
  const hit = toScene(px.x, px.y);
  if (!hit || game.screen !== SCREEN_PLAY) return;
  view.cursor.active = false;
  handleResult(clickScene(game, hit.x, hit.y, view.t), hit.side);
});

window.addEventListener('keydown', (event) => {
  const key = event.key;
  // Held keys auto-repeat: arrows may steer on repeat, but one held H, M, L,
  // R, Tab, Enter, or Space must not fire its action dozens of times.
  if (event.repeat && !key.startsWith('Arrow')) return;
  if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Tab', ' '].includes(key)) event.preventDefault();
  if (key === 'm' || key === 'M') pressButton('sound');
  if (key === 'l' || key === 'L') {
    view.loupe = !view.loupe;
    game.message = view.loupe ? 'Loupe up — hover a picture to magnify it.' : 'Loupe down.';
    announce();
  }
  if (key === 'h' || key === 'H') pressButton('hint');
  if (key.startsWith('Arrow') || key === 'Tab') moveCursor(view.cursor, key, event.shiftKey ? 8 : 26);
  if (key === 'Enter' || key === ' ') {
    if (game.screen === SCREEN_TITLE) pressButton('start');
    else if (game.screen === SCREEN_CLEAR) pressButton('next');
    else if (game.screen === SCREEN_LEDGER) pressButton('again');
    else if (view.cursor.active) {
      handleResult(clickScene(game, view.cursor.x, view.cursor.y, view.t), view.cursor.side);
    }
  }
  if (key === 'r' || key === 'R') {
    if (game.screen === SCREEN_PLAY) {
      restartStall(game);
      announce();
    }
  }
});

let last = performance.now();
function frame(nowMs) {
  const dt = Math.min(0.05, (nowMs - last) / 1000);
  last = nowMs;
  if (frozen === null) {
    view.t += dt;
    tickClock(game, dt);
    for (const p of view.particles) {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 260 * dt;
      p.life -= dt;
    }
    view.particles = view.particles.filter((p) => p.life > 0);
    for (const f of view.floaters) {
      f.y -= 44 * dt;
      f.life -= dt * 0.85;
    }
    view.floaters = view.floaters.filter((f) => f.life > 0);
  }
  ctx.save();
  ctx.clearRect(0, 0, STAGE.width, STAGE.height);
  drawGame(ctx, game, view);
  ctx.restore();
  if (frozen === null) requestAnimationFrame(frame);
}

announce();
requestAnimationFrame(frame);
void SCENE;
