// Dokonči: tablet začne slovo nebo větu a dítě ji dopoví. Rodič potvrdí, že se to povedlo.
import { shuffle } from '../../shared/game.js';
import { playSound, say } from '../../shared/sound.js';
import { words } from '../../shared/words.js';
import { createDeck, createRounds, html } from '../../shared/rounds.js';
import { sentences } from './sentences.js';

const CHOICES = 3;
const capital = (text) => text[0].toUpperCase() + text.slice(1);

// Úkol: parts = díly v bublinách, shown = kolik jich tablet řekne, joint = čím se spojují.
let task;
let live;
let draw;
let repeat = 0; // Celá věta: tatáž věta se hraje třikrát a tablet pokaždé řekne o slovo méně

const game = createRounds({
  id: 'dokonci',
  round: 6,
  options: [{ key: 'co', title: 'Co dokončit', choices: [
    ['slovo', 'Slovo s obrázkem'], ['vyber', 'Slovo ze 3 obrázků'], ['konec', 'Konec věty'], ['veta', 'Celou větu'],
  ] }],
  buttons: [
    { id: 'hint', icon: 'hint', text: 'Napověz', click: hint },
    { id: 'done', icon: 'done', text: 'Povedlo se', main: true, click: () => succeed() },
    { id: 'skip', icon: 'skip', text: 'Jiné', click: () => { playSound('tap'); repeat = 0; game.next(); } },
  ],
  begin({ co }) {
    repeat = 0;
    // „O…“ samo nic nenapoví, slovo proto musí začínat delší slabikou.
    draw = createDeck({
      konec: sentences,
      veta: sentences.filter((s) => s.words.length === 3),
    }[co] ?? words.filter(({ syllables }) => syllables.length > 1 && syllables[0].length > 1));
  },
  play(isLive) {
    live = isLive;
    const { co } = game.settings;
    if (co === 'slovo' || co === 'vyber') {
      const word = draw();
      task = { item: word, parts: word.syllables, shown: 1, joint: '' };
    } else if (co === 'konec') {
      const item = draw();
      task = { item, parts: item.words, shown: item.words.length - 1, joint: ' ' };
    } else {
      const item = repeat ? task.item : draw();
      task = { item, parts: item.words, shown: 2 - repeat, joint: ' ' };
      repeat = (repeat + 1) % 3;
    }
    showPictures();
    showParts();
    ask();
  },
});

const pictures = html('div', { id: 'pictures' });
const bubble = html('button', { id: 'bubble', type: 'button' });
bubble.setAttribute('aria-label', 'Zopakovat');
game.board.append(pictures, bubble);
bubble.addEventListener('click', ask);

function showPictures() {
  let items = [task.item];
  if (game.settings.co === 'vyber') {
    // Ostatní obrázky začínají jiným písmenem, aby bylo „kro…“ jednoznačné.
    const letters = new Set([task.item.name[0]]);
    for (const word of shuffle(words)) {
      if (items.length === CHOICES) break;
      if (letters.has(word.name[0])) continue;
      letters.add(word.name[0]);
      items.push(word);
    }
    items = shuffle(items);
  }
  pictures.className = items.length > 1 ? 'many' : '';
  pictures.replaceChildren(...items.map((item) => {
    const image = html('img', { className: 'picture', src: item.src, alt: '', draggable: false });
    if (items.length === 1) {
      image.addEventListener('click', ask);
      return image;
    }
    const button = html('button', { type: 'button' }, image);
    button.setAttribute('aria-label', item.name);
    button.dataset.right = item === task.item;
    button.addEventListener('click', () => choose(item, button));
    return button;
  }));
}

function choose(item, button) {
  if (!live()) return;
  if (item === task.item) {
    succeed();
    return;
  }
  playSound('oops');
  button.animate([0, -7, 7, -4, 0].map((angle) => ({ transform: `rotate(${angle}deg)` })), 450);
  const now = live;
  say(`To je ${item.name}.`).then((spoken) => { if (spoken && now()) ask(); });
}

/** Řečené díly jsou plné, na dopovězení čeká bublina s otazníkem. */
function showParts() {
  const { parts, shown, joint } = task;
  // U slova se počet slabik neprozrazuje, u věty je každé slovo jedna bublina.
  const missing = joint ? parts.length - shown : Math.min(1, parts.length - shown);
  bubble.replaceChildren(
    ...parts.slice(0, shown).map((text) => html('span', { textContent: text })),
    ...(task.syllable ? [html('span', { textContent: `${task.syllable}…` })] : []),
    ...Array.from({ length: missing - (task.syllable ? 1 : 0) }, () => html('span', { className: 'missing', textContent: '?' })));
}

const whole = () => capital(task.parts.join(task.joint));

function ask() {
  const { parts, shown, joint } = task;
  if (shown === parts.length) return say(whole());
  if (!shown) return say('Řekni celou větu.');
  const start = parts.slice(0, shown).join(joint);
  return say(`${capital(start)}${task.syllable ? ` ${task.syllable}` : ''}…`);
}

/** Každá nápověda přidá kousek: další slovo nebo slabiku, nakonec řekne celé znění k zopakování. */
function hint() {
  const { parts, joint, item } = task;
  if (task.shown < parts.length) {
    const last = joint && task.shown === parts.length - 1;
    if (last && !task.syllable && item.syllables.length > 1) task.syllable = item.syllables[0];
    else {
      task.syllable = undefined;
      task.shown++;
    }
  }
  showParts();
  ask();
}

function succeed() {
  const text = whole();
  task.shown = task.parts.length;
  task.syllable = undefined;
  showParts();
  for (const button of pictures.querySelectorAll('button')) button.classList.toggle('faded', button.dataset.right !== 'true');
  game.success((isLive) => new Promise((resolve) => {
    setTimeout(async () => { if (isLive()) await say(text); resolve(); }, 650);
  }));
}
