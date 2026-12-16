# The 4:47 Night Market — 8 Stalls, 72 Differences, 3 Lantern Hints, 1 Patient Cat

[![make.fun competition](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/c/best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/indra260/night-market-447-spot-difference/rank.svg)](https://make.fun/c/best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/indra260/night-market-447-spot-difference/reward.svg)](https://make.fun/c/best-spot-the-difference-game-20261216-0400)

A spot-the-difference game set in a night market one minute before dawn.
Every stall is shown twice — 4:47 AM as it was, 4:48 AM as it is — and
something always changes: a kettle loses its stripe, a fish turns around,
the cat changes its coat. Find every difference before the clock runs down.

## What's inside

- **8 hand-placed stalls** — noodle cart, lantern seller, fishmonger, flower
  buckets, tea corner, fruit pyramid, pinwheel toys, and the dawn ferry
  kiosk — each with its own palette, awning, and crowd of 25+ drawn props.
- **72 labelled differences** (7 rising to 11 per stall), each one a small
  story the dawn ledger reads back: "the blue kettle lost its stripe".
- **3 lantern hints per stall** that swing a pulsing ring toward a hiding
  difference, at a score cost.
- **Time pressure you can feel**: a draining bar, wrong clicks costing
  4 seconds, streak bonuses for finds in a row, and a time bonus per stall.
- **A market map** of eight lanterns that light as stalls clear, a running
  counter of found vs. remaining, and a final ledger with a stamped grade
  (S "Eyes of the Dawn Ferry" down to D "Here for the Noodles").
- **1 very patient cat**, asleep somewhere in every stall.
- Mouse and keyboard play (arrows + Enter, Tab swaps picture, H hint,
  L loupe magnifier, M sound, R restart stall), synthesized sound effects,
  zero network requests, zero dependencies.

## Run it

Serve `game/` with any static server, or:

```sh
node serve.ts        # then open http://localhost:8080
```

Hand in with `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts`, which
copies `game/` and `screenshots/` to `out/` and writes `out/dossier.json`.

## Layout

- `game/src/scenes.js` — the eight stalls and their 72 mutations
- `game/src/props.js` — 25 prop painters (lanterns to the cat)
- `game/src/game.js` — rules, scoring, streaks, hints, grades (DOM-free)
- `game/src/render.js` — panels, counter, market map, title, ledger
- `game/src/input.js`, `audio.js`, `shots.js`, `main.js` — input, synth
  sound, deterministic screenshot staging, boot loop

MIT licensed. Built for the make.fun spot-the-difference bounty.
