// Příběhy: obrázek po obrázku s větou k opakování, nebo skládání obrázků do řady.
// Na konci jsou otázky pro rodiče, o čem si s dítětem povídat.
import { celebrate, fitGrid, setupGame, shuffle, throwStars } from '../../shared/game.js';
import { playSound, say } from '../../shared/sound.js';
import { html, icon, wait } from '../../shared/rounds.js';
import { stories } from './stories.js';

const MODE_KEY = 'katia-games:pribehy:rezim';
const MODES = [['opakuj', 'Poslouchej a opakuj'], ['skladej', 'Poskládej obrázky']];

setupGame();
let mode = MODES[0][0];
try {
  const saved = localStorage.getItem(MODE_KEY);
  if (MODES.some(([id]) => id === saved)) mode = saved;
} catch { /* úložiště je zakázané */ }

let turn = 0;
let story;
let index = 0;
const src = (i, { id } = story) => `obrazky/${id}${i + 1}.webp`;
const image = (i, from) => html('img', { src: src(i, from), alt: '', draggable: false });
/** Zneplatní rozběhnuté povídání a vrátí hlídač nového. */
function renew() {
  const now = ++turn;
  return () => now === turn;
}

// ---- Výběr příběhu ----

const cards = html('div', { id: 'stories' }, ...stories.map((item) => {
  const card = html('button', { type: 'button' }, image(0, item), html('span', { textContent: item.title }));
  card.style.setProperty('--card', item.color);
  card.addEventListener('click', () => open(item, mode));
  return card;
}));
const modes = html('div', { id: 'modes' }, ...MODES.map(([value, text]) => {
  const input = html('input', { type: 'radio', name: 'mode', value, checked: value === mode });
  input.addEventListener('change', () => {
    mode = value;
    playSound('tap');
    try { localStorage.setItem(MODE_KEY, value); } catch { /* úložiště je zakázané */ }
  });
  return html('label', {}, input, text);
}));
modes.setAttribute('role', 'radiogroup');
modes.setAttribute('aria-label', 'Jak hrát');
const menu = html('div', { id: 'menu' }, modes, cards);

// ---- Příběh ----

const board = html('main', { id: 'board', hidden: true });
const dots = html('div', { id: 'dots', hidden: true });
const back = html('button', { id: 'back', className: 'round-button', type: 'button', hidden: true }, icon('back'));
back.setAttribute('aria-label', 'Zpátky na výběr');
back.addEventListener('click', () => {
  globalThis.speechSynthesis?.cancel();
  playSound('tap');
  showMenu();
});
const bar = html('div', { id: 'buttons', hidden: true });
document.body.append(menu, board, dots, back, bar);

function setButtons(...list) {
  bar.replaceChildren(...list.map(([name, text, click, main]) => {
    const button = html('button', { type: 'button', className: main ? 'main' : '' }, icon(name), text);
    button.addEventListener('click', click);
    return button;
  }));
  bar.hidden = !list.length;
}
function showDots(done) {
  dots.replaceChildren(...story.lines.map((_, i) => html('i', { className: i < done ? 'full' : '' })));
  dots.hidden = false;
}

function showMenu() {
  renew();
  menu.hidden = false;
  board.hidden = dots.hidden = back.hidden = bar.hidden = true;
  layout();
}

function open(item, how) {
  story = item;
  index = 0;
  playSound('tap');
  menu.hidden = true;
  board.hidden = back.hidden = false;
  document.body.classList.toggle('wide', Boolean(item.wide));
  if (how === 'skladej') order(); else tell();
}

/** Jedna věta: tablet ji řekne a dítě zopakuje. */
function tell() {
  const live = renew();
  const text = story.lines[index];
  const line = html('button', { id: 'line', type: 'button', textContent: text });
  line.addEventListener('click', () => say(text));
  const picture = html('div', { id: 'big' }, image(index));
  board.className = 'telling';
  board.replaceChildren(picture, line);
  picture.animate([{ transform: 'translateX(40px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 350, easing: 'ease-out' });
  showDots(index + 1);
  setButtons(
    ...index ? [['prev', 'Zpátky', () => { playSound('tap'); index--; tell(); }]] : [],
    ['speak', 'Zopakuj', () => say(text)],
    ['play', 'Dál', () => {
      if (!live()) return;
      playSound('pop');
      if (++index < story.lines.length) tell(); else finish();
    }, true],
  );
  say(text);
}

/** Obrázky leží zamíchané, dítě na ně klepe v pořadí, jak šly za sebou. */
function order() {
  let live = renew();
  const count = story.lines.length;
  const slots = story.lines.map((_, i) => html('div', { className: 'slot', textContent: i + 1 }));
  let mixed = shuffle([...story.lines.keys()]);
  if (mixed.every((v, i) => v === i)) mixed = mixed.toReversed();
  const pieces = mixed.map((i) => {
    const button = html('button', { type: 'button', className: 'piece' }, image(i));
    button.setAttribute('aria-label', story.lines[i]);
    button.addEventListener('click', () => pick(i, button));
    return button;
  });
  board.className = 'ordering';
  board.style.setProperty('--count', count);
  board.replaceChildren(html('div', { id: 'slots' }, ...slots), html('div', { id: 'pieces' }, ...pieces));
  showDots(0);
  const question = () => (index ? 'Co bylo potom?' : 'Co bylo první?');
  setButtons(
    ['hint', 'Napověz', () => { if (live()) say(story.lines[index]); }],
    ['speak', 'Zopakuj', () => { if (live()) say(question()); }, true],
  );
  say(`Poskládej příběh. ${question()}`);

  async function pick(i, button) {
    if (!live() || button.disabled) return;
    if (i !== index) {
      playSound('oops');
      button.animate([0, -7, 7, -4, 0].map((angle) => ({ transform: `rotate(${angle}deg)` })), 450);
      say(`To bylo až později. ${question()}`);
      return;
    }
    live = renew();
    const now = live;
    playSound('pop');
    const from = button.getBoundingClientRect();
    const placed = html('div', { className: 'placed' }, image(i));
    const slot = slots[index];
    slot.replaceChildren(placed);
    const to = slot.getBoundingClientRect();
    placed.animate([{ transform: `translate(${from.x - to.x}px, ${from.y - to.y}px) scale(${from.width / to.width})` }, { transform: 'none' }], { duration: 450, easing: 'ease-in-out' });
    button.disabled = true;
    index++;
    showDots(index);
    const last = index === count;
    await Promise.all([say(story.lines[i]), wait(last ? 1200 : 700)]);
    if (!now()) return;
    if (last) replay(slots); else say(question());
  }
}

/** Hotová řada se přehraje celá od začátku. */
async function replay(slots) {
  const live = renew();
  setButtons();
  board.classList.add('ready');
  throwStars([innerWidth / 2, innerHeight * .5]);
  playSound('cheer');
  await wait(1300);
  for (const [i, slot] of slots.entries()) {
    if (!live()) return;
    slot.classList.add('current');
    await Promise.all([say(story.lines[i]), wait(1300)]);
    slot.classList.remove('current');
  }
  if (live()) finish();
}

/** Oslava a povídání s rodičem. */
function finish() {
  renew();
  setButtons();
  dots.hidden = true;
  board.className = 'talking';
  board.replaceChildren(
    html('div', { id: 'strip' }, ...story.lines.map((line, i) => {
      const button = html('button', { type: 'button' }, image(i));
      button.setAttribute('aria-label', line);
      button.addEventListener('click', () => say(line));
      return button;
    })),
    html('section', { id: 'talk' }, html('h2', { textContent: 'Povídejte si o tom' }), html('ul', {}, ...story.talk.map((text) => html('li', { textContent: text })))),
  );
  board.scrollTop = 0;
  say('Hotovo! To byl celý příběh.');
  setButtons(
    ['speak', 'Znovu', () => open(story, 'opakuj')],
    ['back', 'Skládat', () => open(story, 'skladej')],
    ['done', 'Jiný příběh', () => { playSound('tap'); showMenu(); }, true],
  );
  celebrate();
}

function layout() {
  if (menu.hidden) return;
  const { size, columns } = fitGrid(stories.length, cards.clientWidth, cards.clientHeight, 260);
  cards.style.gridTemplateColumns = `repeat(${columns}, ${size}px)`;
  cards.style.gridAutoRows = `${size}px`;
  cards.style.setProperty('--size', `${size}px`);
}
addEventListener('resize', layout);
showMenu();
