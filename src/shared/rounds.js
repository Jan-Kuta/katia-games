// Společný základ her, kde úkol zadává tablet a rodič potvrzuje: nastavení na začátku,
// tlačítka dole, tečky postupu, oslava a návrat na nastavení. Vzhled je v rounds.css.
import { celebrate, setupGame, shuffle, throwStars } from './game.js';
import { playSound, say } from './sound.js';

export const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/** html('div', { className: 'x' }, dítě, …) */
export function html(name, properties = {}, ...children) {
  const element = Object.assign(document.createElement(name), properties);
  element.append(...children);
  return element;
}

const ICONS = {
  play: '<path d="M8 5l11 7-11 7z"/>',
  back: '<path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z"/>',
  prev: '<path d="M15 4l-8 8 8 8"/>',
  done: '<path d="M4 13l6 6L20 6"/>',
  skip: '<path d="M5 5l9 7-9 7zM19 5v14"/>',
  hint: '<path d="M9 18h6M10 21h4M8 14.500a6 6 0 1 1 8 0q-1 1-1 3.500H9q0-2.500-1-3.500z"/>',
  show: '<path d="M2 12q10-13 20 0-10 13-20 0z"/><circle cx="12" cy="12" r="3" fill="currentColor"/>',
  speak: '<path d="M4 9v6h4l5 4V5L8 9z" fill="currentColor"/><path d="M16 8.500q3 3.500 0 7M18.500 6q5 6 0 12"/>',
};
export function icon(name) {
  const box = html('span', { className: 'icon' });
  box.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${ICONS[name]}</svg>`;
  return box;
}

/** Bere položky náhodně a neopakuje je, dokud se všechny nevystřídají. */
export function createDeck(items) {
  let queue = [];
  let last;
  return () => {
    if (!queue.length) {
      queue = shuffle(items);
      if (queue.at(-1) === last && queue.length > 1) queue.reverse();
    }
    last = queue.pop();
    return last;
  };
}

/**
 * options  [{ key, title, choices: [[hodnota, text, obrázek], …], when }], první volba je výchozí,
 *          obrázek je nepovinný, volba s ním se po klepnutí i vysloví,
 *          when(settings) říká, kdy má volba smysl
 * buttons  [{ id, icon, text, main, click }]
 * begin(settings)  začátek hry;  play(live)  nový úkol, live() je false, jakmile už neplatí
 */
export function createRounds({ id, options, buttons, round = 5, begin, play }) {
  setupGame();
  const key = (name) => `katia-games:${id}:${name}`;
  const settings = {};
  let turn = 0;
  let done = 0;

  const board = html('main', { id: 'board', hidden: true });
  const dots = html('div', { id: 'dots', hidden: true });
  const back = html('button', { id: 'back', className: 'round-button', type: 'button', hidden: true }, icon('back'));
  back.setAttribute('aria-label', 'Zpátky na nastavení');
  const bar = html('div', { id: 'buttons', hidden: true }, ...buttons.map((button) => {
    const element = html('button', { id: button.id, type: 'button', className: button.main ? 'main' : '' }, icon(button.icon), button.text);
    element.addEventListener('click', button.click);
    return element;
  }));
  const start = html('div', { id: 'start' });
  const playButton = html('button', { id: 'play', type: 'button' }, icon('play'));
  playButton.setAttribute('aria-label', 'Hrát');
  const showOptions = () => options.forEach(({ when }, i) => { rows[i].hidden = Boolean(when) && !when(settings); });
  const rows = options.map((option) => {
    let saved;
    try { saved = localStorage.getItem(key(option.key)); } catch { /* úložiště je zakázané */ }
    settings[option.key] = option.choices.some(([value]) => value === saved) ? saved : option.choices[0][0];
    const row = html('div', {}, ...option.choices.map(([value, text, image]) => {
      const input = html('input', { type: 'radio', name: option.key, value, checked: settings[option.key] === value });
      input.addEventListener('change', () => {
        settings[option.key] = value;
        showOptions();
        if (image) say(text);
        try { localStorage.setItem(key(option.key), value); } catch { /* úložiště je zakázané */ }
      });
      return html('label', {}, input, ...image ? [html('img', { src: image, alt: '', draggable: false })] : [], text);
    }));
    row.setAttribute('role', 'radiogroup');
    row.setAttribute('aria-label', option.title);
    return html('div', {}, html('p', { textContent: option.title }), row);
  });
  start.append(playButton, html('div', { id: 'options' }, ...rows));
  showOptions();
  document.body.append(board, dots, back, bar, start);

  function showDots() {
    dots.replaceChildren(...Array.from({ length: round }, (_, i) => html('i', { className: i < done ? 'full' : '' })));
  }
  function setPlaying(on) {
    turn++;
    start.hidden = on;
    board.hidden = dots.hidden = back.hidden = bar.hidden = !on;
  }
  const enable = (on) => { for (const button of bar.children) button.disabled = !on; };

  /** Zneplatní všechno rozběhnuté a vrátí hlídač nového úkolu. */
  function renew() {
    const now = ++turn;
    return () => now === turn;
  }
  function next() {
    enable(true);
    play(renew());
  }
  /** Povedlo se: hvězdičky, potom reveal() (třeba celé slovo) a další úkol. */
  async function success(reveal) {
    const live = renew();
    enable(false);
    done++;
    showDots();
    playSound('cheer');
    throwStars([innerWidth / 2, innerHeight * .6]);
    await Promise.all([reveal?.(live), wait(1700)]);
    if (!live()) return;
    if (done >= round) {
      await celebrate();
      if (!live()) return;
      done = 0;
      showDots();
    }
    next();
  }

  playButton.addEventListener('click', () => {
    playSound('tap');
    done = 0;
    showDots();
    setPlaying(true);
    begin?.(settings);
    next();
  });
  back.addEventListener('click', () => {
    globalThis.speechSynthesis?.cancel();
    playSound('tap');
    setPlaying(false);
  });
  return { board, settings, next, renew, success };
}
