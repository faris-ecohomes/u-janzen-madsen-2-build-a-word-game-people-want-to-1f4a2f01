// The letter grid: build it, refill used cells, and answer adjacency questions.
import { GRID_SIZE, LETTER_FREQUENCY, FEVER_CELL_COUNT } from './config.js';
import { pick, shuffle } from './random.js';

export function cellCount() {
  return GRID_SIZE * GRID_SIZE;
}

export function rowOf(index) {
  return Math.floor(index / GRID_SIZE);
}

export function colOf(index) {
  return index % GRID_SIZE;
}

// Two cells touch when they are neighbours in any of the 8 directions.
export function areAdjacent(a, b) {
  const dr = Math.abs(rowOf(a) - rowOf(b));
  const dc = Math.abs(colOf(a) - colOf(b));
  return dr <= 1 && dc <= 1 && !(dr === 0 && dc === 0);
}

// Draw one fresh letter from the frequency bag.
export function drawLetter(rng) {
  return pick(rng, LETTER_FREQUENCY.split(''));
}

// Build a fresh grid that already contains the keystone letter at least twice,
// so the player is never stuck on the first word.
export function buildGrid(rng, keystone) {
  const letters = [];
  for (let i = 0; i < cellCount(); i++) letters.push(drawLetter(rng));
  let placed = letters.filter((l) => l === keystone).length;
  const spots = shuffle(rng, [...Array(cellCount()).keys()]);
  for (const spot of spots) {
    if (placed >= 2) break;
    if (letters[spot] !== keystone) {
      letters[spot] = keystone;
      placed++;
    }
  }
  return letters.map((letter, index) => ({
    index,
    letter,
    value: 0, // filled in by valueGrid below
    fever: false,
  }));
}

// Assign Scrabble values and pick fever cells (gold, double points).
export function valueGrid(cells, rng, values) {
  const feverSpots = new Set(shuffle(rng, [...Array(cells.length).keys()]).slice(0, FEVER_CELL_COUNT));
  return cells.map((cell) => ({
    ...cell,
    value: values[cell.letter] ?? 1,
    fever: feverSpots.has(cell.index),
  }));
}

// Refill the used cells with fresh letters, keeping fever spots on fresh cells.
export function refillCells(cells, usedIndexes, rng, values) {
  const fresh = cells.map((cell) => ({ ...cell }));
  for (const i of usedIndexes) {
    fresh[i] = { index: i, letter: drawLetter(rng), value: 0, fever: false };
  }
  // Fever moves: clear old fever, crown new random cells (never on used ones twice).
  for (const cell of fresh) cell.fever = false;
  const candidates = shuffle(rng, fresh.map((c) => c.index));
  for (const i of candidates.slice(0, FEVER_CELL_COUNT)) fresh[i].fever = true;
  for (const cell of fresh) cell.value = values[cell.letter] ?? 1;
  return fresh;
}

// Count how many cells currently hold a letter.
export function countLetter(cells, letter) {
  return cells.filter((c) => c.letter === letter).length;
}
