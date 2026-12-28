// Předložky: „Dej autíčko pod stůl.“ Dítě předmět přetáhne na správné místo ve scéně.
import { celebrate, setupGame, shuffle, svg } from '../../shared/game.js';
import { playSound, say } from '../../shared/sound.js';
import { scenes } from './scenes.js';

const TASKS_PER_ROUND = 5;
const MISTAKES_TO_HINT = 2; // po tolika chybách se správné místo rozsvítí
const TAP = 10; // menší posun prstu je klepnutí, ne tažení
const TOLERANCE = 25; // o kolik smí dítě místo minout (v souřadnicích scény)
const MIX = 'vše';
const TOP = 84;
const GAP = 10;

setupGame();
const root = document.querySelector('#scene');
const startScreen = document.querySelector('#start');
const taskButton = document.querySelector('#task');
const backButton = document.querySelector('#back');
const taskText = taskButton.querySelector('span');

const background = svg('g');
const placed = svg('g');
const hints = svg('g');
const world = svg('g', {}, background, placed, hints); // souřadnice scény
const tray = svg('g');
const hand = svg('g'); // předmět, se kterým dítě právě hýbe
root.append(world, tray, hand);

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
let scene;
let places = [];
let queue = [];
let onPlace = new Map(); // místo → { holder, base } předmětu, který na něm leží
let task;
let done = 0;
let roundLength = TASKS_PER_ROUND;
let mistakes = 0;
let accepting = false;
let session = 0; // zvýší se při návratu na výběr, rozběhlé animace pak skončí
let view = { x: 0, y: 0, scale: 1, trayX: 0, trayY: 0, itemSize: 100 };

function picture(file, size) {
  return svg('image', { href: `obrazky/${file}.webp`, x: -size / 2, y: -size / 2, width: size, height: size });
}

/** Scéna vyplní co nejvíc místa, zásobník je pod ní, nebo na širokém displeji vedle. */
function layout() {
  root.setAttribute('viewBox', `0 0 ${innerWidth} ${innerHeight}`);
  if (!scene) return;
  const height = innerHeight - TOP - GAP;
  const width = innerWidth - 2 * GAP;
  const traySize = Math.max(96, Math.min(180, Math.min(innerWidth, innerHeight) * .26));
  const beside = Math.min((width - traySize - GAP) / scene.width, height / scene.height);
  const below = Math.min(width / scene.width, (height - traySize - GAP) / scene.height);
  const scale = Math.max(beside, below);
  const w = scene.width * scale;
  const h = scene.height * scale;
  const row = beside >= below;
  const x = row ? (innerWidth - w - traySize - GAP) / 2 : (innerWidth - w) / 2;
  const y = TOP + Math.max(0, (height - h - (row ? 0 : traySize + GAP)) / 2);
  view = {
    x, y, scale,
    trayX: row ? x + w + GAP + traySize / 2 : innerWidth / 2,
    trayY: row ? y + h / 2 : y + h + GAP + traySize / 2,
    itemSize: traySize * .68,
  };
  world.setAttribute('transform', `translate(${x} ${y}) scale(${scale})`);
  view.traySize = traySize;
  showTray();
  if (task) moveItem(view.trayX, view.trayY - 8);
}

function showTray() {
  const { trayX, trayY, traySize } = view;
  const step = traySize * .15;
  tray.replaceChildren(
    svg('rect', { x: trayX - traySize / 2, y: trayY - traySize / 2, width: traySize, height: traySize, rx: 22, fill: '#fff', opacity: .85 }),
    ...Array.from({ length: roundLength }, (_, i) => svg('circle', {
      cx: trayX + (i - (roundLength - 1) / 2) * step, cy: trayY + traySize / 2 - 13, r: step * .33,
      fill: i < done ? '#6cc551' : '#fff', stroke: '#3a3042', 'stroke-width': 1.5,
    })));
}

function moveItem(x, y) {
  task.x = x;
  task.y = y;
  task.element.setAttribute('transform', `translate(${x} ${y}) scale(${view.itemSize / 100})`);
}

async function flyBack() {
  const { x, y } = task;
  const { trayX, trayY } = view;
  const started = performance.now();
  const current = session;
  await new Promise((resolve) => {
    requestAnimationFrame(function step(now) {
      if (current !== session) return resolve();
      const t = Math.min(1, Math.max(0, now - started) / 350);
      const eased = 1 - (1 - t) ** 2;
      moveItem(x + (trayX - x) * eased, y + (trayY - 8 - y) * eased);
      if (t < 1) requestAnimationFrame(step); else resolve();
    });
  });
}

const toScene = (x, y) => [(x - view.x) / view.scale, (y - view.y) / view.scale];

function insideScene(x, y) {
  const [sx, sy] = toScene(x, y);
  return sx >= 0 && sy >= 0 && sx <= scene.width && sy <= scene.height;
}

/** Vrátí nejbližší stanoviště úkolu, na které předmět nebo prst dopadl. */
function findSpot(points) {
  let best;
  for (const spot of task.place.spots) {
    const [x1, y1, x2, y2] = spot.area;
    for (const [px, py] of points) {
      const [x, y] = toScene(px, py);
      if (x < x1 - TOLERANCE || x > x2 + TOLERANCE || y < y1 - TOLERANCE || y > y2 + TOLERANCE) continue;
      const distance = Math.hypot(x - (x1 + x2) / 2, y - (y1 + y2) / 2);
      if (!best || distance < best.distance) best = { spot, distance };
    }
  }
  return best?.spot;
}

function showHint() {
  hints.replaceChildren(...task.place.spots.map(({ area: [x1, y1, x2, y2] }) => svg('rect', {
    class: 'hint', x: x1, y: y1, width: x2 - x1, height: y2 - y1, rx: 36,
    fill: '#ffe45c', stroke: '#ff9f43', 'stroke-width': 8,
  })));
}

/** Položí předmět na stanoviště. Obrázek stojí spodní hranou na bodu base. */
function putDown(spot) {
  const { item, place } = task;
  const size = Math.min(item.size, spot.max ?? Infinity);
  const image = svg('image', {
    href: `obrazky/${item.file}.webp`, x: spot.base[0] - size / 2, y: spot.base[1] - size,
    width: size, height: size, preserveAspectRatio: 'xMidYMax meet',
  });
  const holder = svg('g', {}, image);
  if (spot.clip) {
    const id = `clip-${place.where.replaceAll(' ', '-')}`;
    holder.prepend(svg('clipPath', { id }, svg('polygon', { points: spot.clip.join(' ') })));
    image.setAttribute('clip-path', `url(#${id})`);
  }
  // Nová věc nahradí tu, která leží na stejném místě (třeba na poličce i pod obrazem).
  for (const [key, other] of onPlace) {
    const near = Math.abs(other.base[0] - spot.base[0]) < 45 && Math.abs(other.base[1] - spot.base[1]) < 45;
    if (key !== place && !near) continue;
    other.holder.remove();
    onPlace.delete(key);
  }
  onPlace.set(place, { holder, base: spot.base });
  placed.append(holder);
}

const sentence = (text) => text[0].toUpperCase() + text.slice(1);
const instruction = () => `Dej ${task.item.whom} ${task.place.where}.`;

function nextTask() {
  // Fronta promíchaných míst: nic se neopakuje, dokud se nevystřídají všechna.
  if (queue.length === 0) {
    queue = shuffle(places);
    if (queue.length > 1 && queue[0] === task?.place) queue.push(queue.shift());
  }
  const place = queue.shift();
  const items = shuffle(place.preposition === 'za'
    ? scene.items.filter((i) => scene.tall.includes(i.file))
    : scene.items);
  const item = items.find((i) => !usedItems.has(i)) ?? items[0];
  usedItems.add(item);

  const element = svg('g', { class: 'item' }, svg('circle', { r: 65, fill: 'transparent' }), picture(item.file, 100));
  element.addEventListener('pointerdown', grab);
  hand.replaceChildren(element);
  hints.replaceChildren();
  task = { item, place, element, x: 0, y: 0 };
  mistakes = 0;
  moveItem(view.trayX, view.trayY - 8);
  taskText.textContent = instruction();
  accepting = true;
  say(instruction());
}
const usedItems = new Set();

function grab(event) {
  if (!accepting || task.pointer !== undefined) return;
  const { element } = task;
  const offsetX = task.x - event.clientX;
  const offsetY = task.y - event.clientY;
  const start = [event.clientX, event.clientY];
  let moved = false;
  const current = session;
  task.pointer = event.pointerId;
  element.setPointerCapture(event.pointerId);
  element.classList.add('held');
  playSound('tap');

  const move = (e) => {
    if (current !== session || e.pointerId !== task.pointer) return;
    moved ||= Math.hypot(e.clientX - start[0], e.clientY - start[1]) > TAP;
    if (moved) moveItem(e.clientX + offsetX, e.clientY + offsetY);
  };
  const release = (e) => {
    if (current !== session || e.pointerId !== task.pointer) return;
    element.removeEventListener('pointermove', move);
    element.removeEventListener('pointerup', release);
    element.removeEventListener('pointercancel', release);
    element.classList.remove('held');
    task.pointer = undefined;
    if (!moved) {
      if (e.type === 'pointerup') say(instruction()); // klepnutí na věc zopakuje zadání
      return;
    }
    drop(e.type === 'pointerup' ? [[task.x, task.y], [e.clientX, e.clientY]] : []);
  };
  element.addEventListener('pointermove', move);
  element.addEventListener('pointerup', release);
  element.addEventListener('pointercancel', release);
}

async function drop(points) {
  accepting = false;
  const current = session;
  const spot = findSpot(points);
  if (!spot) {
    // Puštění mimo scénu není chyba, předmět se jen vrátí.
    const mistake = points.length > 0 && insideScene(...points[0]);
    if (mistake) playSound('oops');
    await flyBack();
    if (current !== session) return;
    accepting = true;
    if (!mistake) return;
    mistakes++;
    if (mistakes >= MISTAKES_TO_HINT) showHint();
    say(instruction());
    return;
  }

  const { item, place, element } = task;
  element.remove();
  hints.replaceChildren();
  putDown(spot);
  done++;
  showTray();
  playSound('good');
  const answer = `${sentence(item.who)} ${item.verb} ${place.at}.`;
  taskText.textContent = answer;
  await wait(450);
  if (current !== session) return;
  await Promise.all([say(answer), wait(1800)]);
  if (current !== session) return;

  if (done === roundLength) {
    await celebrate();
    if (current !== session) return;
    clearRound();
  }
  nextTask();
}

function clearRound() {
  done = 0;
  onPlace = new Map();
  usedItems.clear();
  placed.replaceChildren();
  showTray();
}

// --- Úvodní obrazovka ---

const load = (key, allowed) => {
  let saved;
  try { saved = localStorage.getItem(`katia-games:predlozky:${key}`); } catch { /* úložiště je zakázané */ }
  return allowed.includes(saved) ? saved : allowed[0];
};
const save = (key, value) => {
  try { localStorage.setItem(`katia-games:predlozky:${key}`, value); } catch { /* úložiště je zakázané */ }
};

function radio(name, value, checked, onChange, ...content) {
  const label = document.createElement('label');
  const input = document.createElement('input');
  Object.assign(input, { type: 'radio', name, value, checked });
  input.addEventListener('change', () => { save(name, value); onChange(value); });
  label.append(input, ...content);
  return label;
}

/** Nabídne jen předložky, které mají ve scéně aspoň dvě místa. */
function prepositionsIn(id) {
  const all = scenes[id].places.map((p) => p.preposition);
  return [...new Set(all)].filter((p) => all.filter((q) => q === p).length > 1).concat(MIX);
}

let sceneId = load('scene', Object.keys(scenes));
let preposition;

function showPrepositions() {
  const choices = prepositionsIn(sceneId);
  preposition = load('preposition', choices);
  document.querySelector('#prepositions').replaceChildren(...choices.map((choice) =>
    radio('preposition', choice, choice === preposition, (value) => { preposition = value; }, choice)));
}

document.querySelector('#scenes').append(...Object.entries(scenes).map(([id, { title }]) => {
  const image = document.createElement('img');
  image.src = `obrazky/${id}.webp`;
  image.alt = '';
  return radio('scene', id, id === sceneId, (value) => { sceneId = value; showPrepositions(); }, image, title);
}));
showPrepositions();

document.querySelector('#play').addEventListener('click', () => {
  scene = scenes[sceneId];
  places = scene.places.filter((p) => preposition === MIX || p.preposition === preposition);
  roundLength = Math.min(TASKS_PER_ROUND, Math.max(3, places.length));
  background.replaceChildren(
    svg('rect', { width: scene.width, height: scene.height, rx: 30, fill: '#fff' }),
    svg('image', { href: `obrazky/${sceneId}.webp`, width: scene.width, height: scene.height, style: 'clip-path: inset(0 round 30px)' }));
  if (scene.extra) {
    const extra = svg('g');
    extra.innerHTML = scene.extra;
    background.append(extra);
  }
  startScreen.hidden = true;
  taskButton.hidden = false;
  backButton.hidden = false;
  layout();
  clearRound();
  playSound('tap');
  nextTask();
});
/** Zpátky na výběr scény a předložky. */
backButton.addEventListener('click', () => {
  session++;
  accepting = false;
  task = undefined;
  scene = undefined;
  queue = [];
  globalThis.speechSynthesis?.cancel();
  playSound('tap');
  for (const layer of [background, placed, hints, tray, hand]) layer.replaceChildren();
  taskButton.hidden = true;
  backButton.hidden = true;
  startScreen.hidden = false;
});
taskButton.addEventListener('click', () => {
  if (accepting) say(instruction());
});

layout();
addEventListener('resize', layout);
