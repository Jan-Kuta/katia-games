// Kdo jsem? Zvířátko nebo věc o sobě říká nápovědy a dítě hádá: vybere obrázek, nebo ho řekne nahlas.
import { shuffle } from '../../shared/game.js';
import { playSound, say } from '../../shared/sound.js';
import { picture } from '../../shared/words.js';
import { createDeck, createRounds, html, wait } from '../../shared/rounds.js';
import { groups } from './riddles.js';

const FIRST = 2; // kolik nápověd zazní hned
const src = ({ file }) => picture(`${file}.webp`);
let riddles; // hádanky vybrané kategorie
let draw;
let riddle;
let shown = 0;
let live;

const game = createRounds({
  id: 'hadej',
  options: [{ key: 'co', title: 'Co hádat', choices: Object.entries(groups).map(([id, { title, riddles: [first] }]) => [id, title, src(first)]) },
    { key: 'jak', title: 'Jak hádat', choices: [['3', 'Ze 3 obrázků'], ['6', 'Ze 6 obrázků'], ['slovy', 'Bez obrázků']] }],
  buttons: [
    { id: 'more', icon: 'hint', text: 'Napověz', click: () => tell(1) },
    { id: 'done', icon: 'done', text: 'Povedlo se', main: true, click: () => reveal() },
    { id: 'skip', icon: 'skip', text: 'Jiné', click: () => { playSound('tap'); game.next(); } },
  ],
  begin({ co, jak }) {
    riddles = groups[co].riddles;
    draw = createDeck(riddles);
    document.querySelector('#done').hidden = jak !== 'slovy'; // z obrázků vybírá dítě samo
  },
  async play(isLive) {
    live = isLive;
    riddle = draw();
    shown = 0;
    clues.replaceChildren();
    showAnimals();
    await say(game.settings.co === 'zvirata' ? 'Hádej, kdo jsem!' : 'Hádej, co jsem!');
    if (isLive()) tell(FIRST);
  },
});

const animals = html('div', { id: 'animals' });
const clues = html('div', { id: 'clues' });
game.board.append(animals, clues);

function showAnimals() {
  const count = Number(game.settings.jak) || 0;
  animals.className = count ? `pick-${count}` : 'secret';
  if (!count) {
    animals.replaceChildren(html('div', { className: 'picture question', textContent: '?' }));
    return;
  }
  const others = shuffle(riddles.filter((r) => r !== riddle && !riddle.similar.includes(r.name))).slice(0, count - 1);
  animals.replaceChildren(...shuffle([riddle, ...others]).map((animal) => {
    const button = html('button', { type: 'button' }, html('img', { className: 'picture', src: src(animal), alt: '', draggable: false }));
    button.setAttribute('aria-label', animal.name);
    button.addEventListener('click', () => choose(animal, button));
    return button;
  }));
}

function choose(animal, button) {
  if (!live()) return;
  if (animal === riddle) {
    reveal();
    return;
  }
  playSound('oops');
  button.animate([0, -7, 7, -4, 0].map((angle) => ({ transform: `rotate(${angle}deg)` })), 450);
  button.classList.add('faded');
  tell(1, `Ne, já nejsem ${animal.name}.`);
}

/** Řekne další nápovědy. Když už zazněly všechny, zopakuje je. */
async function tell(count, before) {
  live = game.renew(); // předchozí povídání skončí
  const now = live;
  if (before) {
    await say(before);
    if (!now()) return;
  }
  const from = shown === riddle.clues.length ? 0 : shown;
  const to = from === 0 && shown ? shown : Math.min(from + count, riddle.clues.length);
  for (let i = from; i < to; i++) {
    shown = Math.max(shown, i + 1);
    showClues(i);
    await Promise.all([say(riddle.clues[i]), wait(900)]);
    if (!now()) return;
  }
  showClues();
}

function showClues(current) {
  clues.replaceChildren(...riddle.clues.map((text, i) => {
    const clue = html('button', { type: 'button', textContent: i < shown ? text : '?', disabled: i >= shown });
    if (i === current) clue.className = 'current';
    clue.addEventListener('click', () => {
      if (live()) { // během oslavy se jen přečte, nic se nepřerušuje
        live = game.renew();
        showClues();
      }
      say(text);
    });
    return clue;
  }));
}

function reveal() {
  const found = html('img', { className: 'picture found', src: src(riddle), alt: riddle.name, draggable: false });
  animals.className = 'secret';
  animals.replaceChildren(found);
  found.animate([{ transform: 'scale(.4) rotate(-8deg)' }, { transform: 'scale(1.06) rotate(3deg)', offset: .7 }, { transform: 'none' }], { duration: 600, easing: 'ease-out' });
  shown = riddle.clues.length;
  showClues();
  game.success(async (isLive) => {
    await wait(650);
    if (isLive()) await Promise.all([say(`Ano, jsem ${riddle.name}!`), wait(1500)]);
  });
}
