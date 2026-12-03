// Input: mouse clicks on the grid plus keyboard shortcuts.
// Handlers read the live state through getState(), so a restart (which swaps
// the state object) needs no rewiring.
import { pickCell, clearPath, submitWord, shuffleBoard } from './game.js';
import { flashCells } from './render.js';

export function wireInput(getState, hooks) {
  const board = document.getElementById('board');

  board.addEventListener('click', (event) => {
    const state = getState();
    const cell = event.target.closest('.cell');
    if (!cell) return;
    const index = Number(cell.dataset.index);
    if (state.phase !== 'playing') return;
    if (pickCell(state, index)) {
      hooks.onChange();
    } else if (state.path.includes(index) && state.path[state.path.length - 1] === index) {
      // Clicking the last letter again backs it out.
      state.path.pop();
      hooks.onChange();
    }
  });

  document.getElementById('submitBtn').addEventListener('click', () => doSubmit(getState(), hooks));
  document.getElementById('clearBtn').addEventListener('click', () => {
    const state = getState();
    clearPath(state);
    state.lastResult = { kind: 'info', text: 'Cleared — spell a new word.' };
    hooks.onChange();
  });
  document.getElementById('shuffleBtn').addEventListener('click', () => {
    const state = getState();
    if (state.phase !== 'playing') return;
    shuffleBoard(state);
    hooks.onChange();
  });

  document.addEventListener('keydown', (event) => {
    const state = getState();
    if (state.phase !== 'playing') return;
    if (event.key === 'Enter') doSubmit(state, hooks);
    else if (event.key === 'Backspace' || event.key === 'Escape') {
      clearPath(state);
      state.lastResult = { kind: 'info', text: 'Cleared — spell a new word.' };
      hooks.onChange();
    } else if (event.key === 's' || event.key === 'S') {
      shuffleBoard(state);
      hooks.onChange();
    }
  });
}

function doSubmit(state, hooks) {
  if (state.phase !== 'playing') return;
  const used = state.path.slice();
  const result = submitWord(state);
  if (result.ok) flashCells(used, 'pop');
  else flashCells(used, 'shake');
  hooks.onChange();
}
