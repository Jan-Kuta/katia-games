// Cvičení na nožky: dítě si vybere cvik, postavička ho předcvičuje a housenka odpočítává čas.
import { celebrate, fitGrid, setupGame, svg } from '../../shared/game.js';
import { playSound, say } from '../../shared/sound.js';
import { dance, exercises, groups } from './exercises.js';
import { butterfly, GROUND } from '../../shared/kostra.js';
import { createFigure, createPicker } from '../../shared/postavicky.js';
import { createTimer, leaf, LEAF_SECONDS, TIMER_HEIGHT } from './timer.js';

const LENGTHS = [2, 3, 4, 6]; // počet lístků
const DEFAULT_LENGTH = 3;
const GROUP_KEY = 'katia-games:cviceni:group';
const LENGTH_KEY = 'katia-games:cviceni:leaves';
const WINGS = ['#ff7f9f', '#ffb52e', '#4db6e8', '#b07be0', '#6cc551', '#ff8a4c', '#f06ec0', '#35b8a6'];
const VIEW = { x: 40, y: 0, width: 350, height: 415 }; // co musí být z pódia vidět
const LENS = { x: 325, y: 108, r: 62, zoom: 1.9 };

setupGame();
const root = document.querySelector('#scene');
const menu = document.querySelector('#menu');
const cards = document.querySelector('#cards');
const controls = document.querySelector('#controls');
const pauseButton = document.querySelector('#pause');
const task = document.querySelector('#task');

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const finished = new Set();
let leaves = loadLength();
let group = loadGroup();
let session; // právě běžící cvičení

function loadLength() {
  try {
    const saved = Number(localStorage.getItem(LENGTH_KEY));
    if (LENGTHS.includes(saved)) return saved;
  } catch { /* úložiště je zakázané */ }
  return DEFAULT_LENGTH;
}

function loadGroup() {
  try {
    const saved = localStorage.getItem(GROUP_KEY);
    if (Object.hasOwn(groups, saved)) return saved;
  } catch { /* úložiště je zakázané */ }
  return Object.keys(groups)[0];
}
const inGroup = () => exercises.filter((exercise) => exercise.group === group);
// Cviků je víc než barev a míst na hlavě, další motýl si sedne na místo prvního.
const wing = (exercise) => WINGS[exercises.indexOf(exercise) % WINGS.length];
const slot = (figure, exercise) => figure.slots[exercises.indexOf(exercise) % figure.slots.length];

// ---- Výběr cviku ----

function showMenu() {
  menu.hidden = false;
  controls.hidden = true;
  task.hidden = true;
  cards.replaceChildren(...inGroup().map((exercise) => {
    const figure = createFigure();
    const parts = exercise.create();
    figure.behind.append(...parts.behind ?? []);
    figure.front.append(...parts.front ?? []);
    const tip = figure.update(parts.pose(exercise.preview), exercise.preview);
    parts.after?.(tip);
    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'card';
    card.style.setProperty('--card', exercise.color);
    card.append(svg('svg', { viewBox: exercise.frame ?? '42 5 340 415', 'aria-hidden': 'true' }, figure.element), exercise.title);
    if (finished.has(exercise.id)) {
      card.append(svg('svg', { class: 'reward', viewBox: '-28 -26 56 48', 'aria-hidden': 'true' }, butterfly(wing(exercise))));
    }
    card.addEventListener('click', () => start(exercise));
    return card;
  }));
  layoutMenu();
}

function layoutMenu() {
  const { size, columns } = fitGrid(inGroup().length, cards.clientWidth, cards.clientHeight, 300);
  cards.style.setProperty('--size', `${size}px`);
  cards.style.gridTemplateColumns = `repeat(${columns}, ${size}px)`;
  cards.style.gridAutoRows = `${size}px`;
}

document.querySelector('#lengths').append(...LENGTHS.map((count) => {
  const label = document.createElement('label');
  const input = Object.assign(document.createElement('input'), { type: 'radio', name: 'length', value: count, checked: count === leaves });
  input.addEventListener('change', () => {
    leaves = count;
    playSound('tap');
    try { localStorage.setItem(LENGTH_KEY, count); } catch { /* úložiště je zakázané */ }
  });
  const picture = svg('svg', { viewBox: `0 0 ${count * 26 + 14} 40`, 'aria-hidden': 'true' },
    ...Array.from({ length: count }, (_, i) => svg('g', { transform: `translate(${20 + i * 26} 20) scale(.5) rotate(-50)` }, leaf())));
  label.append(input, picture, `${count * LEAF_SECONDS} s`);
  return label;
}));

document.querySelector('#groups').append(...Object.entries(groups).map(([id, title]) => {
  const label = document.createElement('label');
  const input = Object.assign(document.createElement('input'), { type: 'radio', name: 'group', value: id, checked: id === group });
  input.addEventListener('change', () => {
    group = id;
    playSound('tap');
    try { localStorage.setItem(GROUP_KEY, id); } catch { /* úložiště je zakázané */ }
    showMenu();
  });
  label.append(input, title);
  return label;
}));

// Výběr je v menu, takže se při cvičení schová s ním.
menu.append(createPicker(showMenu));

// ---- Cvičení ----

const scrollSpacing = 130;
function createMeadow() {
  const flowers = Array.from({ length: 40 }, (_, i) => {
    const x = (i - 20) * scrollSpacing;
    const color = ['#ff8fb0', '#fff', '#ffd54a'][((i % 3) + 3) % 3];
    return svg('g', { transform: `translate(${x} ${GROUND - 18})` },
      svg('path', { d: 'M0 0v-15M22 2l-4-10M22 2l3-12', stroke: '#4f9f3b', 'stroke-width': 3, 'stroke-linecap': 'round' }),
      ...[0, 72, 144, 216, 288].map((a) => svg('circle', { cy: -5, r: 4, fill: color, transform: `translate(0 -18) rotate(${a})` })),
      svg('circle', { cy: -18, r: 3, fill: '#ff9f43' }));
  });
  const moving = svg('g', {}, ...flowers);
  return {
    element: svg('g', {},
      svg('ellipse', { cx: -150, cy: GROUND + 60, rx: 620, ry: 150, fill: '#c4ebaa' }),
      svg('ellipse', { cx: 700, cy: GROUND + 60, rx: 560, ry: 190, fill: '#b6e49b' }),
      svg('rect', { x: -3000, y: GROUND - 20, width: 6000, height: 3000, fill: '#9bdc7a' }),
      moving),
    // Květiny se opakují, takže stačí posun o jednu trojici.
    scroll: (x) => moving.setAttribute('transform', `translate(${-(x % (scrollSpacing * 3))} 0)`),
  };
}

function start(exercise) {
  playSound('good');
  const figure = createFigure();
  const parts = exercise.create();
  figure.behind.append(...parts.behind ?? []);
  figure.front.append(...parts.front ?? []);
  for (const done of exercises) if (finished.has(done.id)) slot(figure, done).replaceChildren(butterfly(wing(done)));
  figure.element.id = 'figure';
  const meadow = createMeadow();
  const world = svg('g', {}, meadow.element, figure.element);
  const lens = exercise.lens && createLens();
  if (lens) world.append(lens.element);
  const timer = createTimer(leaves);
  root.replaceChildren(world, timer.element);

  session = {
    exercise, figure, parts, meadow, world, timer, lens,
    length: leaves * LEAF_SECONDS, elapsed: 0, time: 0, eaten: 0,
    counting: false, paused: false, dancing: false, half: false, sideStart: 0,
  };
  menu.hidden = true;
  controls.hidden = false;
  task.hidden = false;
  task.querySelector('span').textContent = exercise.text;
  showPause();
  layout();
  keepAwake();
  introduce(session);
}

/** Lupa ukazuje zvětšené chodidlo a plynule ho sleduje. */
function createLens() {
  const { r, zoom } = LENS;
  let focus;
  const picture = svg('g', {},
    svg('rect', { x: -500, y: GROUND - 2, width: 1500, height: 100, fill: '#9bdc7a' }),
    svg('use', { href: '#figure' }));
  const element = svg('g', { transform: `translate(${LENS.x} ${LENS.y})` },
    svg('clipPath', { id: 'lens' }, svg('circle', { r })),
    svg('circle', { r, fill: '#e9f8ff' }),
    svg('g', { 'clip-path': 'url(#lens)' }, picture),
    svg('circle', { r, fill: 'none', stroke: '#fff', 'stroke-width': 7 }));
  return {
    element,
    follow([x, y], dt) {
      const goal = [x - 22, y - 8];
      focus = focus ? focus.map((v, i) => v + (goal[i] - v) * Math.min(1, dt * 6)) : goal;
      picture.setAttribute('transform', `scale(${zoom}) translate(${-focus[0]} ${-focus[1]})`);
    },
  };
}

async function introduce(current) {
  // Čas běží, až když dítě ví, co má dělat.
  await Promise.all([say(current.exercise.text), wait(2500)]);
  while (current === session && current.paused) await wait(200);
  if (current !== session) return;
  playSound('good');
  current.counting = true;
}

function layout() {
  root.setAttribute('viewBox', `0 0 ${innerWidth} ${innerHeight}`);
  if (!session) return;
  const { world, timer } = session;
  const top = task.getBoundingClientRect().bottom + 8;
  const timerScale = Math.min((innerWidth - 24) / timer.width, (innerHeight * .2) / TIMER_HEIGHT, 1.6);
  const timerTop = innerHeight - TIMER_HEIGHT * timerScale - 14;
  timer.element.setAttribute('transform', `translate(${(innerWidth - timer.width * timerScale) / 2} ${timerTop}) scale(${timerScale})`);
  const height = timerTop - 12 - top;
  const scale = Math.min(innerWidth / VIEW.width, height / VIEW.height);
  const y = top + (height - VIEW.height * scale) * .75;
  world.setAttribute('transform', `translate(${innerWidth / 2 - (VIEW.x + VIEW.width / 2) * scale} ${y - VIEW.y * scale}) scale(${scale})`);
}

function update(dt) {
  const s = session;
  s.time += dt;
  if (s.counting) s.elapsed = Math.min(s.length, s.elapsed + dt);

  if (!s.half && s.elapsed >= s.length / 2) {
    s.half = true;
    if (s.exercise.sided) {
      s.sideStart = s.time;
      playSound('good');
      say('A teď druhá noha!');
    } else say('Jde ti to skvěle!');
  }
  const pose = s.dancing ? dance(s.time) : s.parts.pose(s.time - s.sideStart);
  pose.other = s.half && Boolean(s.exercise.sided) && !s.dancing;
  const tip = s.figure.update(pose, s.time);
  if (!s.dancing) {
    s.parts.after?.(tip);
    s.lens?.follow(tip, dt);
  }
  if (pose.scroll) s.meadow.scroll(pose.scroll);

  const eaten = s.timer.update(s.elapsed, s.time);
  if (eaten > s.eaten) {
    s.eaten = eaten;
    playSound('pop');
  }
  if (s.counting && s.elapsed >= s.length) finish(s);
}

async function finish(s) {
  s.counting = false;
  s.dancing = true;
  controls.hidden = true;
  for (const layer of [s.figure.behind, s.figure.front]) layer.replaceChildren();
  s.lens?.element.remove();
  task.querySelector('span').textContent = 'Hurá! Housenka se mění v motýla!';
  say('Hurá! Housenka se mění v motýla!');

  const from = await s.timer.cocoon();
  await fly(from, s);
  finished.add(s.exercise.id);
  await celebrate();
  if (s !== session) return;
  stop();
}

/** Motýl doletí z odpočtu na hlavu postavičky a zůstane tam. */
async function fly([x, y], s) {
  const target = slot(s.figure, s.exercise);
  const wings = butterfly(wing(s.exercise));
  const flyer = svg('g', {}, wings);
  root.append(flyer);
  const begin = s.timer.element.getCTM();
  const from = [begin.e + x * begin.a, begin.f + y * begin.a];
  const started = performance.now();
  await new Promise((resolve) => {
    requestAnimationFrame(function step(now) {
      const p = Math.min(1, Math.max(0, now - started) / 2200);
      const eased = p * p * (3 - 2 * p);
      const end = target.getCTM();
      const loop = Math.sin(p * Math.PI);
      const px = from[0] + (end.e - from[0]) * eased + Math.sin(p * 9) * 50 * loop;
      const py = from[1] + (end.f - from[1]) * eased + Math.cos(p * 11) * 26 * loop;
      const size = Math.hypot(end.a, end.b) * (1 + loop * 1.3);
      flyer.setAttribute('transform', `translate(${px} ${py}) scale(${size}) rotate(${Math.sin(p * 9) * 18 * loop})`);
      if (p < 1) requestAnimationFrame(step); else resolve();
    });
  });
  flyer.remove();
  target.replaceChildren(wings);
}

function stop() {
  session = undefined;
  wakeLock?.release().catch(() => {});
  wakeLock = undefined;
  root.replaceChildren();
  showMenu();
}

function showPause() {
  pauseButton.classList.toggle('paused', session.paused);
  pauseButton.setAttribute('aria-label', session.paused ? 'Pokračovat' : 'Pauza');
}
function setPaused(paused) {
  if (!session || session.dancing) return;
  session.paused = paused;
  showPause();
}
pauseButton.addEventListener('click', () => { playSound('tap'); setPaused(!session.paused); });
document.querySelector('#back').addEventListener('click', () => { playSound('tap'); globalThis.speechSynthesis?.cancel(); stop(); });
task.addEventListener('click', () => say(task.textContent.trim()));

// Tablet při cvičení leží bez dotyku, obrazovka nesmí zhasnout.
let wakeLock;
async function keepAwake() {
  try {
    const lock = await navigator.wakeLock?.request('screen');
    if (session) wakeLock = lock; else lock?.release();
  } catch { /* prohlížeč to nedovolil */ }
}
document.addEventListener('visibilitychange', () => {
  if (document.hidden) setPaused(true);
  else if (session) keepAwake();
});

let last = performance.now();
requestAnimationFrame(function frame(now) {
  const dt = Math.min(.05, Math.max(0, now - last) / 1000);
  last = now;
  if (session && !session.paused) update(dt);
  requestAnimationFrame(frame);
});
addEventListener('resize', () => { layout(); if (!menu.hidden) layoutMenu(); });
showMenu();
