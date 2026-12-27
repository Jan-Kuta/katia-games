// Sluchová paměť: zazní řada věcí a dítě je ve stejném pořadí vyťuká.
import { celebrate, fitGrid, random, setupGame, shuffle, svg } from '../../shared/game.js';
import { canSpeak, isSoundOn, playSound, say } from '../../shared/sound.js';
import { pictures } from '../../shared/pictures.js';

const FIRST_LENGTH = 1; // zahřívací kolo, na kterém dítě pochopí pravidla
const MAX_LENGTH = 9;
const MISTAKES_TO_EASE = 2; // po tolika chybách v jedné řadě se řada zkrátí
const TOP = 80; // místo pro tlačítka
const BOTTOM = 60; // místo pro ukazatel postupu

setupGame();
const scene = document.querySelector('#scene');
const replay = document.querySelector('#replay');
const startScreen = document.querySelector('#start');
const notice = document.querySelector('#notice');
const field = svg('g');
const progress = svg('g');
scene.append(field, progress);

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
let length = FIRST_LENGTH;
let sequence = [];
let position = 0; // kolik věcí z řady už dítě vyťukalo
let mistakes = 0;
let accepting = false;

const things = shuffle(Object.keys(pictures)).map((name) => {
  const picture = svg('g');
  picture.innerHTML = pictures[name];
  const body = svg('g', { class: 'body' }, picture);
  const element = svg('g', { class: 'thing', role: 'button', tabindex: 0, 'aria-label': name },
    svg('circle', { class: 'glow', r: 56, fill: '#fff6b0' }),
    svg('circle', { r: 50, fill: 'transparent' }), // větší plocha pro malé prsty
    body);
  const thing = {
    name, element, picture, slot: svg('g', {}, element),
    dx: random(-.09, .09), dy: random(-.09, .09), angle: random(-14, 14),
  };
  element.addEventListener('pointerdown', () => choose(thing));
  element.addEventListener('keydown', (event) => {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    event.preventDefault();
    choose(thing);
  });
  field.append(thing.slot);
  return thing;
});

/** Věci leží v neviditelné mřížce s náhodným posunem, aby působily rozházeně, ale nepřekrývaly se. */
function layout() {
  const width = innerWidth;
  const height = innerHeight - TOP - BOTTOM;
  scene.setAttribute('viewBox', `0 0 ${innerWidth} ${innerHeight}`);
  const { size, columns, rows } = fitGrid(things.length, width - 16, height);
  const cellWidth = Math.min((width - 16) / columns, size * 1.5);
  const cellHeight = Math.min(height / rows, size * 1.5);
  things.forEach(({ slot, dx, dy, angle }, i) => {
    const x = width / 2 + (i % columns - (columns - 1) / 2 + dx) * cellWidth;
    const y = TOP + height / 2 + (Math.floor(i / columns) - (rows - 1) / 2 + dy) * cellHeight;
    slot.setAttribute('transform', `translate(${x} ${y}) rotate(${angle}) scale(${size / 112})`);
  });
  showProgress();
}

function showProgress() {
  const step = Math.min(38, (innerWidth - 40) / MAX_LENGTH);
  progress.setAttribute('transform',
    `translate(${innerWidth / 2 - (step * (sequence.length - 1)) / 2} ${innerHeight - BOTTOM / 2})`);
  progress.replaceChildren(...sequence.map((_, i) => svg('circle', {
    cx: i * step, r: step * .36, fill: i < position ? '#6cc551' : '#fff', stroke: '#3a3042', 'stroke-width': 2,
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
  mistakes = 0;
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
    mistakes++;
    await wait(900);
    if (mistakes >= MISTAKES_TO_EASE && length > FIRST_LENGTH) {
      length--;
      await newRound();
    } else {
      await playSequence();
    }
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
  if (length === FIRST_LENGTH) {
    playSound('good');
    await wait(700);
  } else {
    await celebrate();
  }
  length = Math.min(length + 1, MAX_LENGTH);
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

layout();
showNotice();
setTimeout(showNotice, 1500); // hlasy se někdy načtou až po chvíli
globalThis.speechSynthesis?.addEventListener?.('voiceschanged', showNotice);
addEventListener('resize', layout);
