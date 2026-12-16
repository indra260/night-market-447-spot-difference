// Rules of the hunt, kept free of the DOM so the whole market can be played
// headlessly in tests: stall order, finding, streaks, hints, the clock,
// scoring, and the grade stamped in the ledger at dawn.

import { HINTS_PER_STALL, HINT_PULSE_SECONDS, MARKER_RADIUS, SCORE, clamp, makeRng } from './config.js';
import { STALLS, TOTAL_DIFFERENCES, mutatedProp } from './scenes.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_CLEAR = 'clear';
export const SCREEN_LEDGER = 'ledger';

export function createGame(seed = 447) {
  return {
    seed,
    screen: SCREEN_TITLE,
    stallIndex: 0,
    found: new Set(),
    hintsLeft: HINTS_PER_STALL,
    hintTarget: null,
    hintUntil: 0,
    secondsLeft: STALLS[0].seconds,
    score: 0,
    streak: 0,
    bestStreak: 0,
    mistakes: 0,
    clicks: 0,
    ledger: [],
    cleared: [],
    stallSnapshot: { score: 0, ledgerLength: 0 },
    lastFind: null,
    lastWrong: null,
    message: 'Click a difference on either picture.',
    startedAt: 0,
    finishedAt: 0,
  };
}

export function stallOf(game) {
  return STALLS[game.stallIndex];
}

export function remaining(game) {
  return stallOf(game).diffs.length - game.found.size;
}

export function startRun(game, now = 0) {
  const fresh = createGame(game.seed);
  Object.assign(game, fresh, { screen: SCREEN_PLAY, startedAt: now });
  return game;
}

export function openStall(game, index) {
  // Remember the score and ledger as this stall was entered, so restarting
  // the stall can roll back to exactly here instead of farming duplicates.
  game.stallSnapshot = { score: game.score, ledgerLength: game.ledger.length };
  game.stallIndex = clamp(index, 0, STALLS.length - 1);
  game.found = new Set();
  game.hintsLeft = HINTS_PER_STALL;
  game.hintTarget = null;
  game.secondsLeft = stallOf(game).seconds;
  game.streak = 0;
  game.lastFind = null;
  game.lastWrong = null;
  game.screen = SCREEN_PLAY;
  game.message = `${stallOf(game).name} — find ${stallOf(game).diffs.length} differences.`;
  return game;
}

// Restart the current stall from its entry snapshot: finds, score, and
// ledger rows earned inside this stall are handed back, so the market total
// can never pass 72 and the ledger never lists one secret twice. Mistakes
// and clicks stay on the record — restarting is a fresh look, not amnesia.
export function restartStall(game) {
  game.score = game.stallSnapshot.score;
  game.ledger.length = game.stallSnapshot.ledgerLength;
  return openStall(game, game.stallIndex);
}

// Where a difference sits in scene coordinates (the prop it mutated).
export function diffPoint(stall, diff) {
  const prop = stall.props[diff.p];
  const shown = mutatedProp(prop, diff);
  return { x: (prop.x + shown.x) / 2, y: prop.y, r: MARKER_RADIUS + prop.s * 0.22 };
}

// One click in scene coordinates on either panel. Returns what happened so
// the presentation layer can answer with sound, rings, and floating score.
export function clickScene(game, x, y, now = 0) {
  if (game.screen !== SCREEN_PLAY) return { kind: 'ignored' };
  const stall = stallOf(game);
  let best = null;
  let bestDist = Infinity;
  let foundBest = null;
  let foundDist = Infinity;
  stall.diffs.forEach((diff, i) => {
    const pt = diffPoint(stall, diff);
    const d = Math.hypot(x - pt.x, y - pt.y);
    if (d > pt.r) return;
    if (game.found.has(i)) {
      if (d < foundDist) { foundBest = i; foundDist = d; }
    } else if (d < bestDist) {
      best = i;
      bestDist = d;
    }
  });
  // Clicking a ring that is already found is not a mistake: the market
  // just repeats the secret it already told, at no cost in time or score.
  if (foundBest !== null && foundDist <= bestDist) {
    game.message = `Already found: ${stall.diffs[foundBest].label}.`;
    return { kind: 'already', index: foundBest };
  }
  game.clicks += 1;
  if (best === null) {
    game.mistakes += 1;
    game.streak = 0;
    game.score = Math.max(0, game.score + SCORE.wrong);
    game.secondsLeft = Math.max(0, game.secondsLeft - SCORE.wrongSeconds);
    game.lastWrong = { x, y, at: now };
    game.message = `Not there — the market keeps its secret. −${SCORE.wrongSeconds}s`;
    return { kind: 'wrong', x, y };
  }
  game.found.add(best);
  game.streak += 1;
  game.bestStreak = Math.max(game.bestStreak, game.streak);
  const gained = SCORE.find + (game.streak - 1) * SCORE.streakStep;
  game.score += gained;
  const diff = stall.diffs[best];
  const pt = diffPoint(stall, diff);
  game.lastFind = { index: best, x: pt.x, y: pt.y, at: now, gained, label: diff.label };
  game.ledger.push({ stall: stall.name, label: diff.label, gained });
  if (game.hintTarget === best) game.hintTarget = null;
  const left = remaining(game);
  game.message = left === 0
    ? 'Stall cleared — every secret found.'
    : `Found: ${diff.label}. ${left} still hiding.`;
  if (left === 0) clearStall(game, now);
  return { kind: 'found', index: best, gained, left };
}

function clearStall(game, now) {
  const bonus = Math.round(game.secondsLeft) * SCORE.timeBonusPerSecond;
  game.score += bonus;
  game.cleared.push({ stall: stallOf(game).id, bonus, secondsLeft: Math.round(game.secondsLeft) });
  game.screen = game.stallIndex >= STALLS.length - 1 ? SCREEN_LEDGER : SCREEN_CLEAR;
  if (game.screen === SCREEN_LEDGER) game.finishedAt = now;
  return bonus;
}

// A lantern hint: pulses around one unfound difference, costs score, and
// there are only three lanterns per stall.
export function useHint(game, now = 0) {
  if (game.screen !== SCREEN_PLAY) return { kind: 'ignored' };
  // One lantern at a time: pressing H again (or a key auto-repeating) while
  // a hint still pulses must not burn the remaining lanterns unseen.
  if (game.hintTarget !== null && now < game.hintUntil) {
    game.message = 'A lantern is already swinging — follow it.';
    return { kind: 'active', index: game.hintTarget };
  }
  if (game.hintsLeft <= 0) {
    game.message = 'No lanterns left at this stall.';
    return { kind: 'empty' };
  }
  const stall = stallOf(game);
  const open = stall.diffs.map((_, i) => i).filter((i) => !game.found.has(i));
  if (open.length === 0) return { kind: 'ignored' };
  const rng = makeRng(game.seed + game.stallIndex * 131 + game.clicks * 17 + game.hintsLeft);
  const pick = open[Math.floor(rng() * open.length)];
  game.hintsLeft -= 1;
  game.hintTarget = pick;
  game.hintUntil = now + HINT_PULSE_SECONDS;
  game.score = Math.max(0, game.score + SCORE.hint);
  game.message = 'A lantern swings toward something…';
  const pt = diffPoint(stall, stall.diffs[pick]);
  return { kind: 'hint', index: pick, x: pt.x, y: pt.y };
}

// Advance the stall clock; running out of time still lets the hunt continue
// at no time bonus, because a market at dawn should stay kind.
export function tickClock(game, dt) {
  if (game.screen !== SCREEN_PLAY) return;
  game.secondsLeft = Math.max(0, game.secondsLeft - dt);
}

export function nextStall(game) {
  if (game.stallIndex >= STALLS.length - 1) {
    game.screen = SCREEN_LEDGER;
    return game;
  }
  return openStall(game, game.stallIndex + 1);
}

export function totalFound(game) {
  return game.ledger.length;
}

export function accuracy(game) {
  if (game.clicks === 0) return 1;
  return clamp((game.clicks - game.mistakes) / game.clicks, 0, 1);
}

// The dawn grade: score against the market's ceiling, softened by accuracy.
export function gradeOf(game) {
  const ceiling = TOTAL_DIFFERENCES * (SCORE.find + 6 * SCORE.streakStep) + STALLS.length * 220;
  const ratio = clamp(game.score / ceiling, 0, 1) * 0.8 + accuracy(game) * 0.2;
  if (ratio >= 0.72) return { mark: 'S', title: 'Eyes of the Dawn Ferry' };
  if (ratio >= 0.58) return { mark: 'A', title: 'Lantern Keeper' };
  if (ratio >= 0.44) return { mark: 'B', title: 'Market Regular' };
  if (ratio >= 0.3) return { mark: 'C', title: 'Sleepy Shopper' };
  return { mark: 'D', title: 'Here for the Noodles' };
}
