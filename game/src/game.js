// KEYSTONE game state: the rules live here, the screen only shows them.
import {
  GRID_SIZE, GAME_SECONDS, MIN_WORD_LENGTH, WORDS_PER_KEYSTONE,
  LETTER_VALUES, FEVER_MULTIPLIER, lengthMultiplier, comboMultiplier,
} from './config.js';
import { makeRng, pick, shuffle } from './random.js';
import { buildGrid, valueGrid, refillCells, countLetter, areAdjacent } from './grid.js';
import { isWord } from './words.js';

// Keystone candidates: common consonants and vowels that appear in many words.
const KEYSTONE_POOL = 'AEILNORST'.split('');

export function newGame(seed) {
  const rng = makeRng(seed);
  const keystone = pick(rng, KEYSTONE_POOL);
  let cells = buildGrid(rng, keystone);
  cells = valueGrid(cells, rng, LETTER_VALUES);
  return {
    seed,
    rng,
    cells,
    keystone,
    wordsUntilKeystone: WORDS_PER_KEYSTONE,
    path: [], // indexes of the cells in the current word, in order
    score: 0,
    wordsFound: [],
    bestWord: null,
    bestScore: 0,
    combo: 0,
    secondsLeft: GAME_SECONDS,
    phase: 'playing', // 'playing' | 'over'
    lastResult: null, // { kind: 'good'|'bad'|'info', text }
    keystonesSeen: [keystone],
  };
}

export function currentWord(state) {
  return state.path.map((i) => state.cells[i].letter).join('');
}

export function previewScore(state) {
  const word = currentWord(state);
  if (word.length < MIN_WORD_LENGTH) return 0;
  return scoreWord(state, word);
}

export function scoreWord(state, word) {
  let base = 0;
  for (const i of state.path) {
    const cell = state.cells[i];
    base += cell.value * (cell.fever ? FEVER_MULTIPLIER : 1);
  }
  const total = base * lengthMultiplier(word.length) * comboMultiplier(state.combo + 1);
  return Math.round(total);
}

// A cell can join the path when it is free and touches the last picked cell.
export function canPick(state, index) {
  if (state.phase !== 'playing') return false;
  if (state.path.includes(index)) return false;
  if (state.path.length === 0) return true;
  return areAdjacent(state.path[state.path.length - 1], index);
}

export function pickCell(state, index) {
  if (!canPick(state, index)) return false;
  state.path.push(index);
  return true;
}

export function clearPath(state) {
  state.path = [];
}

// Guarantee the keystone letter stays findable: top it up to two cells when
// refills or rotations have eaten it away. Without this a player can be
// stuck with no scorable word at all.
export function ensureKeystoneOnBoard(state) {
  let have = countLetter(state.cells, state.keystone);
  if (have >= 2) return;
  const spots = shuffle(state.rng, state.cells.map((c) => c.index));
  for (const spot of spots) {
    if (have >= 2) break;
    if (state.cells[spot].letter !== state.keystone) {
      state.cells[spot].letter = state.keystone;
      state.cells[spot].value = LETTER_VALUES[state.keystone];
      have++;
    }
  }
}

// Rotate the keystone to a fresh letter that is actually on the board.
export function rotateKeystone(state) {
  const onBoard = [...new Set(state.cells.map((c) => c.letter))];
  const pool = KEYSTONE_POOL.filter((l) => l !== state.keystone && onBoard.includes(l));
  const choices = pool.length > 0 ? pool : KEYSTONE_POOL.filter((l) => l !== state.keystone);
  const next = pick(state.rng, choices);
  state.keystone = next;
  state.keystonesSeen.push(next);
  state.wordsUntilKeystone = WORDS_PER_KEYSTONE;
  ensureKeystoneOnBoard(state);
  return next;
}

function fail(state, text) {
  state.combo = 0;
  state.path = [];
  state.lastResult = { kind: 'bad', text };
  return { ok: false, text };
}

// Submit the current path as a word. Returns { ok, text, points? }.
export function submitWord(state) {
  const word = currentWord(state);
  if (state.phase !== 'playing') return { ok: false, text: '' };
  if (word.length < MIN_WORD_LENGTH) {
    return fail(state, `Too short — words need at least ${MIN_WORD_LENGTH} letters.`);
  }
  if (!word.includes(state.keystone)) {
    return fail(state, `Missing the keystone “${state.keystone}” — every word must hold it!`);
  }
  if (state.wordsFound.some((w) => w.word === word)) {
    return fail(state, `“${word}” already found — find a fresh word!`);
  }
  if (!isWord(word)) {
    return fail(state, `“${word}” is not in the dictionary — combo lost.`);
  }
  const points = scoreWord(state, word);
  const used = state.path.slice();
  state.score += points;
  state.combo += 1;
  state.wordsFound.push({ word, points });
  if (points > state.bestScore) {
    state.bestScore = points;
    state.bestWord = word;
  }
  state.cells = refillCells(state.cells, used, state.rng, LETTER_VALUES);
  ensureKeystoneOnBoard(state);
  state.path = [];
  state.wordsUntilKeystone -= 1;
  let extra = '';
  if (state.wordsUntilKeystone <= 0) {
    const next = rotateKeystone(state);
    extra = ` New keystone: ${next}!`;
  }
  state.lastResult = {
    kind: 'good',
    text: `+${points} — “${word}”!${extra}`,
  };
  return { ok: true, text: state.lastResult.text, points };
}

export function shuffleBoard(state) {
  const letters = shuffle(state.rng, state.cells.map((c) => c.letter));
  state.cells = state.cells.map((cell, i) => ({
    ...cell,
    letter: letters[i],
    value: LETTER_VALUES[letters[i]],
  }));
  state.path = [];
  state.lastResult = { kind: 'info', text: 'Board shuffled — fresh angles!' };
}

export function tick(state) {
  if (state.phase !== 'playing') return;
  state.secondsLeft -= 1;
  if (state.secondsLeft <= 0) {
    state.secondsLeft = 0;
    state.phase = 'over';
    state.path = [];
  }
}

export function formatClock(seconds) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

export { GRID_SIZE };
