// Povely: postavička (Dredík nebo Zajíček) řekne, co má dítě udělat, a rodič potvrdí, že se to povedlo.
import { celebrate, setupGame, shuffle, svg, throwStars } from '../../shared/game.js';
import { playSound, say } from '../../shared/sound.js';
import { butterfly, GROUND } from '../../shared/kostra.js';
import { createFigure, createPicker } from '../../shared/postavicky.js';
import { cheer, commands, stand } from './commands.js';
import { CARD_RATIO, createCard } from './tongue.js';

const ROUND = 5; // po tolika povelech je velká oslava
const DEMO = 3.6; // délka jedné ukázky v sekundách
const WINGS = ['#ff7f9f', '#ffb52e', '#4db6e8', '#b07be0', '#6cc551', '#ff8a4c', '#f06ec0', '#35b8a6'];
// Výřezy scény: střed a rozměr, který musí být vidět.
const CAMERAS = {
  face: { x: 190, y: 116, width: 150, height: 140 },
  bust: { x: 190, y: 138, width: 230, height: 220 },
  body: { x: 190, y: 208, width: 260, height: 410 },
};
const OPTIONS = [
  { key: 'jak', title: 'Jak na to', choices: [['slovy', 'Jen slovy'], ['ukazka', 'S ukázkou']] },
  { key: 'co', title: 'Co cvičit', choices: [['vse', 'Všechno'], ['pusa', 'Pusa a jazyk'], ['telo', 'Tělo']] },
  { key: 'kolik', title: 'Kolik povelů najednou', choices: [['1', '1'], ['2', '2'], ['3', '3']] },
];

setupGame();
const root = document.querySelector('#scene');
const $ = (id) => document.querySelector(`#${id}`);
const [task, back, buttons, startScreen] = ['task', 'back', 'buttons', 'start'].map($);
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

let figure = createFigure();
const world = svg('g', {},
  svg('ellipse', { cx: -60, cy: GROUND + 40, rx: 420, ry: 120, fill: '#c4ebaa' }),
  svg('ellipse', { cx: 520, cy: GROUND + 40, rx: 420, ry: 150, fill: '#b6e49b' }),
  svg('rect', { x: -3000, y: GROUND - 20, width: 6000, height: 3000, fill: '#9bdc7a' }),
  figure.element);
const dots = svg('g');
const card = createCard();
root.append(world, card.element, dots);

const settings = Object.fromEntries(OPTIONS.map(({ key, choices }) => {
  let saved;
  try { saved = localStorage.getItem(`katia-games:povely:${key}`); } catch { /* úložiště je zakázané */ }
  return [key, choices.some(([value]) => value === saved) ? saved : choices[0][0]];
}));

let playing = false;
let turn = 0; // zvýší se s každým povelem, starší hlášky a ukázky pak skončí
let current = [];
let queue = [];
let demo; // { list, time, loop } běžící ukázka
let happy = false;
let clock = 0;
let done = 0;
let butterflies = 0;
let area = { x: 0, y: 0, width: 1, height: 1 }; // volné místo pro postavičku
let camera = { ...CAMERAS.body };
let split = 0; // 0 až 1, jak moc postavička uhnula kartičce s jazykem

// ---- Povely ----

/** Spojí povely do věty: „Zatleskej a potom se dotkni nosu“. */
const spoken = (list) => list.map(({ text }, i) => (i
  ? (text[0].toLowerCase() + text.slice(1)).replace(/^(\S+) (se|si)\b/, '$2 $1') : text)).join(' a potom ');

function pick() {
  const count = Number(settings.kolik);
  const pool = commands.filter((c) => (settings.co === 'vse' || c.group === settings.co) && (count === 1 || !c.alone));
  const list = [];
  while (list.length < count) {
    if (!queue.length) queue = shuffle(pool);
    const next = queue.shift();
    if (!list.includes(next)) list.push(next);
  }
  return list;
}

async function nextCommand() {
  const now = ++turn;
  current = pick();
  demo = undefined;
  happy = false;
  // Vysvětlení je vidět hned, aby rodič věděl, co má dítě udělat.
  task.querySelector('strong').textContent = `${spoken(current)}.`;
  task.querySelector('small').textContent = current.length === 1 ? current[0].how : '';
  $('done').disabled = $('skip').disabled = $('show').disabled = false;
  layout();
  await say(`${spoken(current)}.`);
  if (now !== turn) return;
  if (settings.jak === 'ukazka') startDemo(true);
  else if (current[0].show) startDemo(false);
}

function startDemo(loop) {
  demo = { list: current, time: 0, loop };
  // Rytmus musí být slyšet, do něj se nemluví.
  if (current.length === 1 && !current[0].show) say(current[0].how);
}

async function success() {
  const now = ++turn;
  demo = undefined;
  happy = true;
  clock = 0;
  done++;
  $('done').disabled = $('skip').disabled = $('show').disabled = true;
  showDots();
  playSound('cheer');
  throwStars([innerWidth / 2, innerHeight * .65]);
  await wait(1900);
  if (now !== turn) return;
  if (done === ROUND) {
    // Za každé kolo sedne postavičce na hlavu motýl.
    const slot = figure.slots[butterflies % figure.slots.length];
    slot.replaceChildren(butterfly(WINGS[butterflies % WINGS.length]));
    butterflies++;
    say('Hurá! To se ti povedlo!');
    await celebrate();
    if (now !== turn) return;
    done = 0;
    showDots();
  }
  nextCommand();
}

function showDots() {
  // Na úzkém displeji jsou kolečka až nad tlačítky.
  const base = innerWidth < 480 ? area.y + area.height : innerHeight;
  dots.replaceChildren(...(playing ? Array.from({ length: ROUND }, (_, i) => svg('circle', {
    cx: 24, cy: base - 24 - i * 24, r: 8, fill: i < done ? '#ffd54a' : '#fff', stroke: '#3a3042', 'stroke-width': 2,
  })) : []));
}

// ---- Kreslení ----

function layout() {
  root.setAttribute('viewBox', `0 0 ${innerWidth} ${innerHeight}`);
  const low = innerHeight <= 480;
  const top = playing ? task.getBoundingClientRect().bottom + 8 : 80;
  const bottom = playing && !low ? buttons.getBoundingClientRect().top - 10 : innerHeight - 10;
  area = { x: 0, y: top, width: innerWidth - (playing && low ? 150 : 0), height: Math.max(60, bottom - top) };
  showDots();
}

function draw(dt) {
  clock += dt;
  let pose = happy ? cheer(clock) : stand({ tilt: Math.sin(clock * 1.2) * 2, face: { curve: 6 } });
  let view = 'body';
  let steps;
  if (demo) {
    const length = (c) => c.length ?? DEMO;
    const total = demo.list.reduce((sum, c) => sum + length(c), 0);
    const before = demo.time;
    demo.time += dt;
    if (demo.time >= total && !demo.loop) demo = undefined;
    else {
      let t = demo.time % total;
      const index = demo.list.findIndex((c) => (t < length(c) ? true : (t -= length(c), false)));
      const command = demo.list[Math.max(0, index)];
      pose = command.pose(t, figure);
      view = command.camera;
      steps = command.card;
      if (steps) card.update(steps, t);
      if (command.beats && before !== demo.time) {
        const [sound, period, times] = command.beats;
        const p = t % period;
        if (times.some((beat) => p >= beat && p - dt < beat)) playSound(sound);
      }
    }
  } else if (!happy && playing && current.length === 1) view = current[0].camera;
  figure.update(pose, clock);

  // Kamera plynule přejíždí mezi celou postavou a obličejem.
  const goal = CAMERAS[view];
  for (const key of Object.keys(goal)) camera[key] += (goal[key] - camera[key]) * Math.min(1, dt * 5);
  split += ((steps ? 1 : 0) - split) * Math.min(1, dt * 6);
  const { width, height } = placeCard();
  const scale = Math.min(width / camera.width, height / camera.height);
  world.setAttribute('transform', `translate(${area.x + width / 2 - camera.x * scale} ${area.y + height / 2 - camera.y * scale}) scale(${scale})`);
}

/** Umístí kartičku vedle postavičky nebo pod ni a vrátí místo, které postavičce zbylo. */
function placeCard() {
  card.element.setAttribute('display', split > .02 ? 'inline' : 'none');
  const wide = area.width > area.height;
  const gap = wide ? 34 : 24;
  const left = wide ? gap : 48; // na výšku jsou vlevo kolečka postupu
  const size = wide
    ? Math.min(area.width * .5, (area.height - 2 * gap) * CARD_RATIO)
    : Math.min(area.width - left - gap, (area.height * .56 - 2 * gap) * CARD_RATIO);
  const width = left + size + gap;
  const height = size / CARD_RATIO + 2 * gap;
  const x = wide ? area.x + area.width - width * split : area.x + Math.max(0, (area.width - width) / 2);
  const y = wide ? area.y + (area.height - height) / 2 : area.y + area.height - height * split;
  card.element.setAttribute('transform', `translate(${x + left} ${y + gap}) scale(${size / 600})`);
  card.element.setAttribute('opacity', Math.min(1, split * 1.2));
  return { width: area.width - (wide ? width * split : 0), height: area.height - (wide ? 0 : height * split) };
}

// ---- Ovládání ----

$('options').append(...OPTIONS.map(({ key, title, choices }) => {
  const group = document.createElement('div');
  const heading = Object.assign(document.createElement('p'), { textContent: title });
  const row = document.createElement('div');
  row.setAttribute('role', 'radiogroup');
  row.setAttribute('aria-label', title);
  row.append(...choices.map(([value, text]) => {
    const label = document.createElement('label');
    const input = Object.assign(document.createElement('input'), { type: 'radio', name: key, value, checked: settings[key] === value });
    input.addEventListener('change', () => {
      settings[key] = value;
      try { localStorage.setItem(`katia-games:povely:${key}`, value); } catch { /* úložiště je zakázané */ }
    });
    label.append(input, text);
    return label;
  }));
  group.append(heading, row);
  return group;
}));

startScreen.append(createPicker(() => {
  const next = createFigure();
  figure.element.replaceWith(next.element);
  figure = next;
  butterflies = 0;
  figure.element.setAttribute('visibility', 'hidden');
}));

function setPlaying(on) {
  playing = on;
  startScreen.hidden = on;
  task.hidden = back.hidden = buttons.hidden = !on;
  figure.element.setAttribute('visibility', on ? 'visible' : 'hidden');
}

$('play').addEventListener('click', () => {
  playSound('tap');
  queue = [];
  done = 0;
  setPlaying(true);
  nextCommand();
});
back.addEventListener('click', () => {
  turn++;
  demo = undefined;
  happy = false;
  globalThis.speechSynthesis?.cancel();
  playSound('tap');
  setPlaying(false);
  layout();
});
task.addEventListener('click', () => say(`${spoken(current)}.`));
$('show').addEventListener('click', () => { playSound('tap'); startDemo(settings.jak === 'ukazka'); });
$('done').addEventListener('click', success);
$('skip').addEventListener('click', () => { playSound('tap'); nextCommand(); });

let last = performance.now();
requestAnimationFrame(function frame(now) {
  const dt = Math.min(.05, Math.max(0, now - last) / 1000);
  last = now;
  draw(dt);
  requestAnimationFrame(frame);
});
addEventListener('resize', layout);
setPlaying(false);
layout();
