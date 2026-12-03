// Rendering: paint the state onto the page, and show the start/end overlays.
import { formatClock, currentWord, previewScore } from './game.js';
import { dictionarySize } from './words.js';
import { GAME_SECONDS, MIN_WORD_LENGTH, WORDS_PER_KEYSTONE } from './config.js';

const $ = (id) => document.getElementById(id);

export function renderBoard(state) {
  const board = $('board');
  if (board.childElementCount !== state.cells.length) {
    board.innerHTML = '';
    for (const cell of state.cells) {
      const el = document.createElement('div');
      el.className = 'cell';
      el.dataset.index = String(cell.index);
      board.appendChild(el);
    }
  }
  for (const cell of state.cells) {
    const el = board.children[cell.index];
    el.textContent = cell.letter;
    const val = document.createElement('span');
    val.className = 'val';
    val.textContent = String(cell.value);
    el.appendChild(val);
    el.classList.toggle('is-keystone', cell.letter === state.keystone);
    el.classList.toggle('is-fever', cell.fever);
    el.classList.toggle('selected', state.path.includes(cell.index));
  }
}

export function renderHud(state) {
  $('score').textContent = String(state.score);
  $('wordCount').textContent = String(state.wordsFound.length);
  const combo = state.combo <= 0 ? 1 : Math.min(1 + 0.25 * (state.combo - 1), 3);
  $('combo').textContent = `×${combo.toFixed(2).replace(/0$/, '')}`;
  $('clock').textContent = formatClock(state.secondsLeft);
  $('clock').parentElement.classList.toggle('low', state.secondsLeft <= 30);
  $('keystone').textContent = state.keystone;
  $('keystoneNote').textContent =
    state.wordsUntilKeystone === WORDS_PER_KEYSTONE
      ? `${WORDS_PER_KEYSTONE} more words until a new keystone`
      : state.wordsUntilKeystone === 1
        ? '1 more word until a new keystone'
        : `${state.wordsUntilKeystone} more words until a new keystone`;

  const wordEl = $('currentWord');
  const word = currentWord(state);
  if (word.length === 0) {
    wordEl.textContent = 'Tap letters to spell a word';
    wordEl.classList.add('hint');
    $('wordScore').textContent = '';
  } else {
    wordEl.textContent = word;
    wordEl.classList.remove('hint');
    const preview = previewScore(state);
    $('wordScore').textContent = preview > 0 ? `≈ ${preview} pts` : '';
  }

  const fb = $('feedback');
  if (state.lastResult) {
    fb.textContent = state.lastResult.text;
    fb.className = `feedback ${state.lastResult.kind}`;
  }

  const list = $('foundList');
  list.innerHTML = '';
  for (const found of state.wordsFound.slice(-12)) {
    const chip = document.createElement('span');
    chip.className = 'found-chip';
    chip.innerHTML = '';
    chip.appendChild(document.createTextNode(`${found.word} `));
    const b = document.createElement('b');
    b.textContent = `+${found.points}`;
    chip.appendChild(b);
    list.appendChild(chip);
  }
}

export function renderAll(state) {
  renderBoard(state);
  renderHud(state);
}

export function flashCells(indexes, kind) {
  for (const i of indexes) {
    const el = document.querySelector(`.cell[data-index="${i}"]`);
    if (!el) continue;
    el.classList.remove('shake', 'pop');
    void el.offsetWidth; // restart the animation
    el.classList.add(kind);
  }
}

export function showStartOverlay(onStart) {
  const overlay = $('overlay');
  const card = $('overlayCard');
  card.innerHTML = '';
  const h1 = document.createElement('h1');
  h1.textContent = 'KEYSTONE';
  const h2 = document.createElement('h2');
  h2.textContent = 'Every word must hold the keystone letter';
  const p = document.createElement('p');
  p.textContent = `A 5×5 letter grid, ${GAME_SECONDS / 60} minutes on the clock, and one big rule: ` +
    `every word you score must contain the keystone letter. ${dictionarySize().toLocaleString()} words in the dictionary.`;
  const rules = document.createElement('ul');
  rules.className = 'rules';
  const items = [
    `Click letters that touch (sideways, up-down, diagonal) to spell ${MIN_WORD_LENGTH}+ letter words.`,
    'Every word MUST contain the keystone letter — shown big, top left.',
    'Submit with the button or Enter. Good words refill their tiles; 3 good words rotate a new keystone.',
    'Gold fever letters score double. Chain valid words to grow your combo multiplier up to ×3.',
    'Mouse to click, Enter to submit, Backspace to clear, S to shuffle the board.',
  ];
  for (const text of items) {
    const li = document.createElement('li');
    li.textContent = text;
    rules.appendChild(li);
  }
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.textContent = '▶ START PLAYING';
  btn.addEventListener('click', onStart);
  card.append(h1, h2, p, rules, btn);
  overlay.classList.remove('hidden');
}

export function showEndOverlay(state, onRestart) {
  const overlay = $('overlay');
  const card = $('overlayCard');
  card.innerHTML = '';
  const h1 = document.createElement('h1');
  h1.textContent = 'TIME UP!';
  const h2 = document.createElement('h2');
  h2.textContent = 'How did your keystone run go?';
  const score = document.createElement('div');
  score.className = 'big-score';
  score.textContent = `${state.score} pts`;
  const grid = document.createElement('div');
  grid.className = 'stat-grid';
  const stats = [
    [`${state.wordsFound.length}`, 'words found'],
    [state.bestWord ?? '—', 'best word'],
    [`${state.bestScore}`, 'best word pts'],
    [`${state.keystonesSeen.length}`, 'keystones played'],
  ];
  for (const [value, label] of stats) {
    const div = document.createElement('div');
    const b = document.createElement('b');
    b.textContent = value;
    div.appendChild(b);
    div.appendChild(document.createTextNode(label));
    grid.appendChild(div);
  }
  const words = document.createElement('p');
  words.textContent = state.wordsFound.length > 0
    ? `Your words: ${state.wordsFound.map((w) => w.word).join(', ')}`
    : 'No words found this time — the keystone is a harsh mistress. Try again!';
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.textContent = '↻ PLAY AGAIN';
  btn.addEventListener('click', onRestart);
  card.append(h1, h2, score, grid, words, btn);
  overlay.classList.remove('hidden');
}

export function hideOverlay() {
  $('overlay').classList.add('hidden');
}
