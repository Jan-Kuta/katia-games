// Sluchová paměť: zazní řada věcí a dítě je ve stejném pořadí vyťuká.
import { celebrate, fitGrid, random, setupGame, shuffle, svg } from '../../shared/game.js';
import { canSpeak, isSoundOn, playSound, say } from '../../shared/sound.js';
import { pictures } from '../../shared/pictures.js';
import { animals } from './animals.js';
import { MAX_WAGONS, createTrain } from './train.js';

const FIRST_LENGTH = 1; // zahřívací kolo, na kterém dítě pochopí pravidla
const MAX_LENGTH = 9;
const DEFAULT_GOAL = 3; // kolik vagónků prodlouží řadu (1 až 8), mění se posuvníkem
const GOAL_KEY = 'katia-games:poslouchej:goal';
const VERSION_KEY = 'katia-games:poslouchej:version';
const THING_COUNT = 12; // kolik věcí je najednou na obrazovce
const TOP = 80; // místo pro tlačítka
const DOTS = 40; // místo pro ukazatel postupu v řadě

setupGame();
const scene = document.querySelector('#scene');
const replay = document.querySelector('#replay');
const startScreen = document.querySelector('#start');
const notice = document.querySelector('#notice');
const goalSlider = document.querySelector('#goal');
const trainPanel = document.querySelector('#train');
const train = createTrain(trainPanel);
const field = svg('g');
const progress = svg('g');
scene.append(field, progress);

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
let length = FIRST_LENGTH;
let sequence = [];
let position = 0; // kolik věcí z řady už dítě vyťukalo
let goal = loadGoal();
let streak = 0; // obsazené vagónky: úspěch přidá, chyba ubere
let accepting = false;
let progressY = 0;

function load(key) {
  try { return localStorage.getItem(key); } catch { return null; } // úložiště je zakázané
}
function save(key, value) {
  try { localStorage.setItem(key, value); } catch { /* úložiště je zakázané */ }
}

function loadGoal() {
  const saved = Number(load(GOAL_KEY));
  return Number.isInteger(saved) && saved >= 1 && saved <= MAX_WAGONS ? saved : DEFAULT_GOAL;
}

// Verze hry: z čeho se vybírá a jak se to kreslí (v souřadnicích -50 až 50).
const versions = {
  veci: {
    names: Object.keys(pictures),
    spread: 1,
    draw(name) {
      const picture = svg('g');
      picture.innerHTML = pictures[name];
      return [svg('circle', { class: 'glow', r: 56, fill: '#fff6b0' }), picture];
    },
  },
  zvirata: {
    names: Object.keys(animals),
    spread: .3, // kartičky jsou větší, rozházet se dají jen trochu
    draw(name) {
      return [
        svg('rect', { class: 'glow', x: -55, y: -45, width: 110, height: 90, rx: 14, fill: '#ffc928' }),
        svg('g', {},
          svg('rect', { x: -49, y: -39, width: 98, height: 78, rx: 10, fill: '#fff' }),
          svg('image', { class: 'photo', href: `zvirata/${animals[name]}.webp`, x: -47, y: -36.7, width: 94, height: 73.4 })),
      ];
    },
  },
};
let version = Object.hasOwn(versions, load(VERSION_KEY) ?? '') ? load(VERSION_KEY) : 'veci';
let things = [];

function makeThing(name) {
  const { draw, spread } = versions[version];
  const [glow, picture] = draw(name);
  const element = svg('g', { class: 'thing', role: 'button', tabindex: 0, 'aria-label': name },
    svg('circle', { r: 50, fill: 'transparent' }), // větší plocha pro malé prsty
    svg('g', { class: 'body' }, glow, picture));
  const thing = {
    name, element, picture, slot: svg('g', {}, element),
    dx: random(-.09, .09) * spread, dy: random(-.09, .09) * spread, angle: random(-14, 14) * spread,
  };
  element.addEventListener('pointerdown', () => choose(thing));
  element.addEventListener('keydown', (event) => {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    event.preventDefault();
    choose(thing);
  });
  return thing;
}

function makeThings() {
  things = shuffle(versions[version].names).slice(0, THING_COUNT).map(makeThing);
  field.replaceChildren(...things.map((thing) => thing.slot));
}

/** Věci leží v neviditelné mřížce s náhodným posunem, aby působily rozházeně, ale nepřekrývaly se. */
function layout() {
  const width = innerWidth;
  const bottom = DOTS + innerHeight - trainPanel.getBoundingClientRect().top;
  const height = innerHeight - TOP - bottom;
  scene.setAttribute('viewBox', `0 0 ${innerWidth} ${innerHeight}`);
  const { size, columns, rows } = fitGrid(things.length, width - 16, height);
  const cellWidth = Math.min((width - 16) / columns, size * 1.5);
  const cellHeight = Math.min(height / rows, size * 1.5);
  things.forEach(({ slot, dx, dy, angle }, i) => {
    const x = width / 2 + (i % columns - (columns - 1) / 2 + dx) * cellWidth;
    const y = TOP + height / 2 + (Math.floor(i / columns) - (rows - 1) / 2 + dy) * cellHeight;
    slot.setAttribute('transform', `translate(${x} ${y}) rotate(${angle}) scale(${size / 112})`);
  });
  progressY = innerHeight - bottom + DOTS / 2;
  showProgress();
}

function showProgress() {
  const step = Math.min(38, (innerWidth - 40) / MAX_LENGTH);
  progress.setAttribute('transform',
    `translate(${innerWidth / 2 - (step * (sequence.length - 1)) / 2} ${progressY})`);
  progress.replaceChildren(...sequence.map((_, i) => svg('circle', {
    cx: i * step, r: step * .32, fill: i < position ? '#6cc551' : '#fff', stroke: '#3a3042', 'stroke-width': 2,
  })));
}

function setAccepting(value) {
  accepting = value;
  replay.disabled = !value;
  field.classList.toggle('listening', !value);
}

/** Postupně zvýrazní a pojmenuje celou řadu, potom je na tahu dítě. */
async function playSequence() {
  setAccepting(false);
  position = 0;
  showProgress();
  await wait(600);
  for (const thing of sequence) {
    field.append(thing.slot); // zvětšená věc musí být nad sousedními
    thing.element.classList.add('active');
    const [spoken] = await Promise.all([say(thing.name), wait(900)]);
    if (!spoken) await wait(300);
    thing.element.classList.remove('active');
    await wait(350);
  }
  setAccepting(true);
}

function newRound() {
  // Nová řada se liší od předchozí aspoň první věcí.
  const previous = sequence[0];
  sequence = shuffle(things).slice(0, length);
  if (sequence[0] === previous) sequence[0] = things.find((t) => !sequence.includes(t));
  return playSequence();
}

function animate({ picture }, ...transforms) {
  picture.animate(transforms.map((transform) => ({ transform })), 450);
}

async function choose(thing) {
  if (!accepting) return;
  if (thing !== sequence[position]) {
    setAccepting(false);
    playSound('oops');
    animate(thing, 'none', 'translateX(-9px)', 'translateX(9px)', 'translateX(-6px)', 'none');
    // Chyba ubere jeden vagónek. Řada se zkrátí, až když už není co ubrat.
    if (streak > 0) streak--;
    else length = Math.max(length - 1, FIRST_LENGTH);
    train.show(streak, goal);
    await wait(900);
    await newRound();
    return;
  }

  position++;
  showProgress();
  playSound('tap');
  animate(thing, 'none', 'scale(1.3)', 'none');
  const finished = position === sequence.length;
  if (finished) setAccepting(false);
  const spoken = say(thing.name);
  if (!finished) return;

  await Promise.all([spoken, wait(500)]);
  streak++;
  train.show(streak, goal);
  playSound('good');
  await train.hop(streak - 1);
  if (streak === goal) {
    await Promise.all([celebrate(), train.depart()]);
    streak = 0;
    length = Math.min(length + 1, MAX_LENGTH);
    train.show(streak, goal);
    await train.arrive();
  }
  await newRound();
}

function showNotice() {
  if (!isSoundOn()) notice.textContent = 'Zvuk je vypnutý. Zapnete ho na úvodní obrazovce.';
  else if (!canSpeak()) notice.textContent = 'Zařízení nemá český hlas, věci se budou jen zvýrazňovat. Hlas přidáte v nastavení převodu textu na řeč.';
  else notice.textContent = '';
}

// Prohlížeče dovolí mluvit až po klepnutí, proto hra začíná tlačítkem.
startScreen.querySelector('button').addEventListener('click', () => {
  startScreen.hidden = true;
  replay.hidden = false;
  playSound('tap');
  newRound();
});
replay.addEventListener('click', () => {
  if (accepting) playSequence();
});

goalSlider.value = goal;
goalSlider.addEventListener('input', () => {
  goal = Number(goalSlider.value);
  train.show(streak, goal);
  save(GOAL_KEY, goal);
});

for (const input of document.querySelectorAll('input[name="version"]')) {
  input.checked = input.value === version;
  input.addEventListener('change', () => {
    version = input.value;
    save(VERSION_KEY, version);
    makeThings();
    layout();
  });
}

makeThings();
train.show(streak, goal);
layout();
showNotice();
setTimeout(showNotice, 1500); // hlasy se někdy načtou až po chvíli
globalThis.speechSynthesis?.addEventListener?.('voiceschanged', showNotice);
addEventListener('resize', layout);
