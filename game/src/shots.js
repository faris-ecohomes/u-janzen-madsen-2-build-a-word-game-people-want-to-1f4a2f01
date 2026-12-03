// Screenshot presets: deterministic game states for ?shot=start|play|end.
// The shots run the real game code (same grid, scoring and rendering) with a
// fixed seed, so each capture is the game itself, not a mock-up.
import { newGame, pickCell, submitWord, currentWord } from './game.js';
import { GAME_SECONDS } from './config.js';

// Play a scripted sequence of valid words against the live rules until we
// have found `count` words, trying adjacent paths on the board.
export function playScriptedWords(state, count) {
  const found = [];
  let guard = 0;
  while (found.length < count && guard < 400) {
    guard++;
    const path = findWordPath(state);
    if (!path) break;
    state.path = [];
    for (const index of path) pickCell(state, index);
    const result = submitWord(state);
    if (result.ok) found.push(currentWord(state));
  }
  return found;
}

// Search the board for any dictionary word (3-6 letters) that holds the
// keystone, walking adjacent cells breadth-first (short words first, so a
// 3-letter word is found before the search wanders into long dead ends).
// Bounded: at most 20,000 dequeues, so an unlucky seed can never hang the
// screenshot.
export function findWordPath(state) {
  const keystone = state.keystone;
  const cells = state.cells;
  const foundWords = state.wordsFound.map((w) => w.word);
  const queue = [];
  for (let i = 0; i < cells.length; i++) {
    queue.push([i]);
  }
  const seen = new Set();
  let budget = 20000;
  let head = 0;
  while (head < queue.length && budget-- > 0) {
    const path = queue[head++];
    const word = path.map((i) => cells[i].letter).join('');
    if (word.length >= 3 && word.length <= 6 && word.includes(keystone)) {
      if (!foundWords.includes(word) && isWordLocal(word)) return path;
    }
    if (path.length >= 6) continue;
    // Prune: one expansion per distinct letter sequence is enough.
    if (seen.has(word)) continue;
    seen.add(word);
    const last = path[path.length - 1];
    for (let j = 0; j < cells.length; j++) {
      if (path.includes(j)) continue;
      if (!adjacentLocal(last, j)) continue;
      queue.push([...path, j]);
    }
  }
  return null;
}

function adjacentLocal(a, b) {
  const ra = Math.floor(a / 5);
  const ca = a % 5;
  const rb = Math.floor(b / 5);
  const cb = b % 5;
  return Math.abs(ra - rb) <= 1 && Math.abs(ca - cb) <= 1 && a !== b;
}

// Local dictionary check: wordSet is loaded by loadDictionary() before any
// search runs.
let wordSet = null;

function isWordLocal(word) {
  return wordSet ? wordSet.has(word.toLowerCase()) : false;
}

export async function loadDictionary() {
  const mod = await import('./words.js');
  wordSet = mod.WORD_SET;
}

// Build the state a screenshot query asks for.
export async function stateForShot(shot, seed) {
  await loadDictionary();
  if (shot === 'start') {
    const state = newGame(seed);
    state.phase = 'start';
    return state;
  }
  if (shot === 'end') {
    const state = newGame(seed);
    playScriptedWords(state, 6);
    state.secondsLeft = 0;
    state.phase = 'over';
    return state;
  }
  // 'play': a game already in progress, mid-word on the board.
  const state = newGame(seed);
  playScriptedWords(state, 2);
  state.secondsLeft = GAME_SECONDS - 47;
  const path = findWordPath(state);
  if (path) {
    state.path = [];
    for (const index of path.slice(0, 3)) pickCell(state, index);
  }
  state.lastResult = {
    kind: 'good',
    text: `+${state.wordsFound.length > 0 ? state.wordsFound[state.wordsFound.length - 1].points : 0} — keep the chain going!`,
  };
  return state;
}
