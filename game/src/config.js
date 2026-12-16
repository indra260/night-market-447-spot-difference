// The 4:47 Night Market — shared constants: stage geometry, the named palette,
// scoring, and the deterministic random source every ambient detail draws from.
// Nothing in the game reads the clock or Math.random for scene content, so a
// seed always rebuilds the same market and screenshots reproduce exactly.

export const STAGE = { width: 1280, height: 800 };
export const HEADER_H = 104;
export const FOOTER_H = 92;
export const PANEL = { width: 584, height: 556, top: HEADER_H + 14, leftX: 36, rightX: 660 };
export const SCENE = { width: 560, height: 500, insetX: 12, insetY: 34 };

// Named market palette: ink for outlines, paper for text, lantern amber for
// emphasis, chili for warnings, jade for found marks, plum for the night sky.
export const INK = '#241a2e';
export const PAPER = '#fff6e3';
export const AMBER = '#ffb347';
export const CHILI = '#e5484d';
export const JADE = '#2fbf8f';
export const PLUM = '#2b2140';
export const SKY_TOP = '#1d1836';
export const SKY_LOW = '#4a2c50';

export const FONT_DISPLAY = 'Georgia, "Times New Roman", serif';
export const FONT_UI = '"Trebuchet MS", Verdana, sans-serif';

export const SCORE = {
  find: 100,
  streakStep: 20,
  wrong: -25,
  hint: -50,
  wrongSeconds: 4,
  timeBonusPerSecond: 2,
};
export const HINTS_PER_STALL = 3;
export const HINT_PULSE_SECONDS = 2.6;
export const MARKER_RADIUS = 34;

// Mulberry32: tiny seeded generator; the whole market is a function of a seed.
export function makeRng(seed) {
  let a = (seed >>> 0) || 1;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function clamp(value, low, high) {
  return value < low ? low : value > high ? high : value;
}

export function lerp(a, b, t) {
  return a + (b - a) * t;
}

// Easing curves named for the job they do in the feedback layer.
export const easeOutBack = (t) => {
  const c = 1.70158;
  const u = t - 1;
  return 1 + (c + 1) * u * u * u + c * u * u;
};
export const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);
export const easeInOut = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
