# u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01

[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/faris-ecohomes/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/faris-ecohomes/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

## KEYSTONE — the word game where every word must hold the keystone

A 5×5 letter grid, 3 minutes on the clock, and one big rule: **every word you
score must contain the keystone letter**. Click letters that touch (sideways,
up-down or diagonal) to spell words of 3+ letters from a 2,335-word dictionary.
Good words refill their tiles; three good words rotate in a new keystone letter.
Gold fever letters score double, and chaining valid words without a miss grows
your combo multiplier up to ×3.

## Run it

```sh
node serve.ts
# open http://localhost:8080
```

No install, no network — plain static files (`game/index.html` and its ES
modules). Deterministic screenshot states: `?shot=start|play|end&seed=1`.

## How it is built

- `game/src/config.js` — tunables: grid, timer, letter values, multipliers
- `game/src/words.js` — the 2,335-word dictionary
- `game/src/grid.js` — grid build, refill, adjacency
- `game/src/game.js` — rules: scoring, combos, keystone rotation, timer
- `game/src/render.js` — DOM rendering and start/end overlays
- `game/src/input.js` — mouse + keyboard controls
- `game/src/shots.js` — deterministic screenshot presets
- `game/src/main.js` — bootstrap and clock
- `main.ts` — the make.fun entrypoint: copies `game/` + `screenshots/` and
  writes `dossier.json`
