import { celebrate, fitGrid, setupGame, shuffle, svg } from '../../shared/game.js';
import { playSound, say } from '../../shared/sound.js';
import { pictures } from '../../shared/pictures.js';
import { similar } from './similar.js';

const PAIRS_KEY = 'katia-games:pexeso:pairs';
const FIRST_PAIRS = 2;
const MAX_PAIRS = 8;
// Kolik chyb na jednu dvojici ještě stačí na postup. Chyba je každá otočená dvojice, která k sobě
// nepatří. Část jich je nevyhnutelná, protože dítě karty poprvé jen odkrývá.
const MISTAKES_PER_PAIR = 1.5;
const TOP = 80; // místo pro tlačítko domů

setupGame();
const scene = document.querySelector('#scene');
const score = document.querySelector('#mistakes');
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function drawing(name) {
  const picture = svg('g');
  picture.innerHTML = pictures[name];
  return picture;
}
function photo(file) {
  return svg('g', {}, svg('image', { href: `podobne/${file}.webp`, x: -44, y: -34.4, width: 88, height: 68.8 }));
}

// Verze hry: názvy, ze kterých se vybírá, a dvojice obrázků pro daný název.
const versions = {
  stejne: {
    names: Object.keys(pictures),
    pair: (name) => [drawing(name), drawing(name)],
  },
  podobne: {
    names: Object.keys(similar),
    pair(name) {
      const [file, count] = similar[name];
      const numbers = shuffle(Array.from({ length: count }, (_, i) => i + 1));
      return [photo(`${file}-${numbers[0]}`), photo(`${file}-${numbers[1]}`)];
    },
  },
};
let version;
let pairs = loadPairs(); // po kole s málo chybami přibude jedna dvojice, pamatuje se do příště
let mistakes = 0;
let cards = [];
let open = [];
let found = 0;

function makeCard(name, picture) {
  const element = svg('g', { class: 'card', role: 'button', tabindex: 0, 'aria-label': 'Kartička' },
    svg('g', { class: 'back' },
      svg('rect', { x: -46, y: -46, width: 92, height: 92, rx: 14, fill: '#7b6fd6' }),
      svg('circle', { r: 24, fill: '#a89ff0' }),
      svg('circle', { r: 11, fill: '#7b6fd6' })),
    svg('g', { class: 'front' },
      svg('rect', { x: -46, y: -46, width: 92, height: 92, rx: 14, fill: '#fff' }),
      picture));
  const card = { name, element, picture, slot: svg('g', {}, element) };
  element.addEventListener('pointerdown', () => turn(card));
  element.addEventListener('keydown', (event) => {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    event.preventDefault();
    turn(card);
  });
  return card;
}

function loadPairs() {
  let saved;
  try { saved = Number(localStorage.getItem(PAIRS_KEY)); } catch { /* úložiště je zakázané */ }
  return Number.isInteger(saved) && saved >= FIRST_PAIRS && saved <= MAX_PAIRS ? saved : FIRST_PAIRS;
}

function setPairs(value) {
  pairs = Math.max(FIRST_PAIRS, Math.min(MAX_PAIRS, value));
  try { localStorage.setItem(PAIRS_KEY, pairs); } catch { /* úložiště je zakázané */ }
}

const allowedMistakes = () => Math.floor(pairs * MISTAKES_PER_PAIR);

function showMistakes() {
  score.textContent = `Chyby: ${mistakes} (max. ${allowedMistakes()})`;
}

/** Rozmístí karty do mřížky, ve které budou co největší. */
function layout() {
  const width = innerWidth;
  const height = innerHeight - TOP;
  scene.setAttribute('viewBox', `0 0 ${innerWidth} ${innerHeight}`);
  const { size, columns, rows } = fitGrid(cards.length, width - 20, height - 20, 240);
  cards.forEach(({ slot }, i) => {
    const x = width / 2 + (i % columns - (columns - 1) / 2) * size;
    const y = TOP + height / 2 + (Math.floor(i / columns) - (rows - 1) / 2) * size;
    slot.setAttribute('transform', `translate(${x} ${y}) scale(${size / 100})`);
  });
}

function wiggle({ picture }) {
  picture.animate([{ transform: 'rotate(0)' }, { transform: 'rotate(-14deg) scale(1.12)' },
    { transform: 'rotate(14deg) scale(1.12)' }, { transform: 'rotate(0)' }], 500);
}

async function turn(card) {
  if (card.matched) { // nalezené obrázky si jde dál pohladit
    playSound('tap');
    wiggle(card);
    return;
  }
  if (open.length === 2 || open.includes(card)) return;
  open.push(card);
  playSound('tap');
  card.element.classList.add('open');
  card.element.setAttribute('aria-label', card.name);
  if (open.length < 2) return;

  const [first, second] = open;
  if (first.name === second.name) {
    first.matched = second.matched = true;
    open = [];
    found++;
    const finished = found === cards.length / 2;
    await wait(350);
    playSound('good');
    wiggle(first);
    wiggle(second);
    const spoken = say(card.name);
    if (!finished) return;
    await Promise.all([spoken, wait(600)]);
    // Při mnoha chybách se hraje znovu se stejným počtem karet. Uloží se hned, i kdyby dítě při oslavě odešlo.
    if (mistakes <= allowedMistakes()) setPairs(pairs + 1);
    await celebrate();
    start();
  } else {
    mistakes++;
    showMistakes();
    await wait(1100);
    for (const { element } of open) {
      element.classList.remove('open');
      element.setAttribute('aria-label', 'Kartička');
    }
    open = [];
  }
}

function start() {
  const { names, pair } = versions[version];
  const chosen = shuffle(names).slice(0, pairs);
  cards = shuffle(chosen.flatMap((name) => pair(name).map((picture) => makeCard(name, picture))));
  open = [];
  found = 0;
  mistakes = 0;
  score.hidden = false;
  showMistakes();
  scene.replaceChildren(...cards.map((card) => card.slot));
  layout();
}

const slider = document.querySelector('#pairs');
const pairsValue = document.querySelector('#pairs-value');
Object.assign(slider, { min: FIRST_PAIRS, max: MAX_PAIRS, value: pairs });
pairsValue.textContent = pairs;
slider.addEventListener('input', () => {
  setPairs(Number(slider.value));
  pairsValue.textContent = pairs;
});

for (const button of document.querySelectorAll('#start button')) {
  button.addEventListener('click', () => {
    version = button.value;
    document.querySelector('#start').hidden = true;
    playSound('tap');
    start();
  });
}
addEventListener('resize', layout);
