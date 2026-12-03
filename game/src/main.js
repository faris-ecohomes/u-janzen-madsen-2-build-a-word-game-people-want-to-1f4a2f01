// KEYSTONE bootstrap: read ?seed= and ?shot=, build the state, run the clock.
import { newGame, tick } from './game.js';
import { renderAll, showStartOverlay, showEndOverlay, hideOverlay } from './render.js';
import { wireInput } from './input.js';
import { stateForShot } from './shots.js';
import { randomSeed } from './random.js';

const params = new URLSearchParams(window.location.search);
const seed = Number(params.get('seed') ?? randomSeed()) >>> 0;
const shot = params.get('shot');

// One mutable binding: input handlers read it through () => state, so a
// restart that swaps the state object keeps working without rewiring.
let state = newGame(seed);
let timerId = null;

function refresh() {
  renderAll(state);
}

function startClock() {
  stopClock();
  timerId = window.setInterval(() => {
    tick(state);
    refresh();
    if (state.phase === 'over') {
      stopClock();
      showEndOverlay(state, restart);
    }
  }, 1000);
}

function stopClock() {
  if (timerId !== null) {
    window.clearInterval(timerId);
    timerId = null;
  }
}

function restart() {
  stopClock();
  state = newGame(randomSeed());
  hideOverlay();
  refresh();
  startClock();
}

async function boot() {
  if (shot) {
    // Screenshot mode: a deterministic state, no clock, no start overlay.
    state = await stateForShot(shot, seed);
    renderAll(state);
    if (shot === 'start') {
      showStartOverlay(() => {});
    } else if (shot === 'end') {
      showEndOverlay(state, () => {});
    }
    return;
  }
  wireInput(() => state, { onChange: refresh });
  renderAll(state);
  showStartOverlay(() => {
    hideOverlay();
    refresh();
    startClock();
  });
}

boot();
