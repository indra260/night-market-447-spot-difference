// Input: mouse clicks on either picture, a keyboard crosshair for players
// who hunt by arrow keys, and the loupe toggle. Everything is translated to
// scene coordinates here so the rules layer never sees a pixel of chrome.

import { SCENE, STAGE, clamp } from './config.js';
import { buttonRects, sceneOrigin } from './render.js';

// Canvas pixels from a pointer event, whatever size the canvas is shown at.
export function toStage(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * STAGE.width,
    y: ((event.clientY - rect.top) / rect.height) * STAGE.height,
  };
}

// Which panel a stage point falls in, and where inside its scene.
export function toScene(px, py) {
  for (const side of [0, 1]) {
    const o = sceneOrigin(side);
    const x = px - o.x;
    const y = py - o.y;
    if (x >= 0 && x <= SCENE.width && y >= 0 && y <= SCENE.height) return { side, x, y };
  }
  return null;
}

export function buttonAt(game, px, py) {
  for (const b of buttonRects(game)) {
    if (px >= b.x && px <= b.x + b.w && py >= b.y && py <= b.y + b.h) return b.id;
  }
  return null;
}

export function createCursor() {
  return { active: false, side: 0, x: SCENE.width / 2, y: SCENE.height / 2 };
}

// Arrow keys steer the crosshair; Tab hops it to the other picture.
export function moveCursor(cursor, key, step = 26) {
  cursor.active = true;
  if (key === 'ArrowLeft') cursor.x -= step;
  if (key === 'ArrowRight') cursor.x += step;
  if (key === 'ArrowUp') cursor.y -= step;
  if (key === 'ArrowDown') cursor.y += step;
  if (key === 'Tab') cursor.side = cursor.side === 0 ? 1 : 0;
  cursor.x = clamp(cursor.x, 8, SCENE.width - 8);
  cursor.y = clamp(cursor.y, 8, SCENE.height - 8);
  return cursor;
}
