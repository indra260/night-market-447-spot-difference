// Screenshot scenes (?shot=play|title|late|ledger). Each one is staged by
// playing the real rules forward — clicking real differences at their real
// points — then freezing the market clock, so a screenshot is a frame the
// game itself produced and the same seed always reproduces it.

import { STALLS } from './scenes.js';
import { clickScene, diffPoint, nextStall, startRun, useHint } from './game.js';

function clickDiff(game, index, at) {
  const stall = STALLS[game.stallIndex];
  const pt = diffPoint(stall, stall.diffs[index]);
  return clickScene(game, pt.x, pt.y, at);
}

// Walk the market honestly up to a stall, so the map lanterns behind the
// current stall are lit and the market total counts real finds.
function clearThrough(game, upto) {
  for (let s = 0; s < upto; s += 1) {
    STALLS[s].diffs.forEach((_, i) => clickDiff(game, i, 10 + s * 8 + i));
    nextStall(game);
  }
}

export function stageShot(name, game) {
  if (name === 'title') {
    game.screen = 'title';
    return { t: 12.4 };
  }
  startRun(game, 0);
  if (name === 'late') {
    // Dawn ferry kiosk, deep in the hunt: six rings, five still hiding,
    // a lantern hint swinging, the clock low enough to feel.
    clearThrough(game, 7);
    [0, 2, 4, 6, 8, 10].forEach((i, k) => clickDiff(game, i, 40 + k));
    game.secondsLeft = 38;
    useHint(game, 47);
    game.hintUntil = 60;
    game.message = 'Found: the cat changed its coat. 5 still hiding.';
    return { t: 47.35 };
  }
  if (name === 'ledger') {
    // The whole market walked: every difference clicked, stall by stall.
    for (let s = 0; s < STALLS.length; s += 1) {
      const stall = STALLS[s];
      stall.diffs.forEach((_, i) => clickDiff(game, i, 100 + s * 20 + i));
      if (s < STALLS.length - 1) nextStall(game);
    }
    game.finishedAt = 200;
    return { t: 201.2 };
  }
  // Default cover: Mei's flower buckets mid-hunt, four rings on both
  // pictures, five differences still hiding, streak warm.
  clearThrough(game, 3);
  [0, 3, 5, 8].forEach((i, k) => clickDiff(game, i, 30 + k));
  game.secondsLeft = 74;
  game.message = 'Found: the cat changed its coat. 5 still hiding.';
  return { t: 33.6 };
}
