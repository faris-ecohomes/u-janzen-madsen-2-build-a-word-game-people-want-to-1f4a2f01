// KEYSTONE configuration: one clear place for every tunable number.
export const GRID_SIZE = 5;
export const GAME_SECONDS = 180;
export const MIN_WORD_LENGTH = 3;
export const WORDS_PER_KEYSTONE = 3;
export const FEVER_CELL_COUNT = 3;
export const FEVER_MULTIPLIER = 2;

// Scrabble-style letter values, shown as small numbers on each tile.
export const LETTER_VALUES = {
  A: 1, B: 3, C: 3, D: 2, E: 1, F: 4, G: 2, H: 4, I: 1, J: 8, K: 5, L: 1,
  M: 3, N: 1, O: 1, P: 3, Q: 10, R: 1, S: 1, T: 1, U: 1, V: 4, W: 4, X: 8,
  Y: 4, Z: 10,
};

// English letter frequency, used to draw fresh tiles that feel like real words.
export const LETTER_FREQUENCY =
  'EEEEEEEEEEEEAAAAAAAAAIIIIIIIIIOOOOOOOONNNNNNRRRRRRTTTTTTLLLLSSSSUUUUDDDDGGGGBBCCMMPPFFHHVVWWYYKJXQZ';

// Length bonus: longer words pay more per letter.
export function lengthMultiplier(wordLength) {
  if (wordLength <= 3) return 1;
  if (wordLength === 4) return 1.5;
  if (wordLength === 5) return 2;
  return 2.5;
}

// Combo multiplier: each consecutive valid word without a miss adds 25%, capped at x3.
export function comboMultiplier(combo) {
  return Math.min(1 + 0.25 * Math.max(0, combo - 1), 3);
}
