// Nástup: dítě naloží příšerky do vagónků stejně jako na předloze, nebo pokračuje ve vzoru.
// Plný vláček odjede a vyletí balónky k praskání.
import { random, shuffle, svg } from '../../shared/game.js';
import { playSound, say } from '../../shared/sound.js';
import { createRounds, wait } from '../../shared/rounds.js';
import { balloon, engine, ENGINE, FLOOR, monster, MONSTERS, TRAIN_HEIGHT, WAGON, wagon } from './drawings.js';

const NAMES = Object.keys(MONSTERS);
const PAINT = ['#4a78c8', '#ff9a4d', '#35b8a6', '#f06ec0', '#8d7cb5', '#b98d55'];
const MAX = 6; // víc vagónků by na mobilu bylo moc malých
const GROW_AFTER = 3; // po kolika vláčcích se přidá
const PATTERNS = { 2: ['ab'], 3: ['abc', 'aab', 'abb'] };
const BALLOON_TIME = 9000; // nejdéle takhle dlouho se čeká, až balónky odletí

let live;
let size; // počet vagónků, u vzoru jeho délka
let wins = 0;
let grown = false;
let first = true;
let last = '';
let state; // { model: [příšerka], loaded: [příšerka nebo undefined], choices }
let view = {};
let busy = true;

const isPattern = () => game.settings.jak === 'vzor';
const instruction = () => (isPattern() ? 'Kdo pojede dál?' : 'Nalož příšerky stejně jako nahoře.');

const game = createRounds({
  id: 'nastup',
  options: [
    { key: 'jak', title: 'Jak hrát', choices: [['stejne', 'Stejný vláček'], ['vzor', 'Co bude dál?']] },
    { key: 'vagonku', title: 'Kolik vagónků na začátek', choices: ['1', '2', '3', '4', '5'].map((n) => [n, n]), when: ({ jak }) => jak === 'stejne' },
  ],
  buttons: [
    { id: 'repeat', icon: 'speak', text: 'Zopakuj', main: true, click: () => { if (live()) { say(instruction()); hint(); } } },
    { id: 'skip', icon: 'skip', text: 'Jiný', click: () => { playSound('tap'); game.next(); } },
  ],
  begin({ jak, vagonku }) {
    size = jak === 'vzor' ? 2 : Number(vagonku);
    wins = 0;
    grown = false;
    first = true;
  },
  play(isLive) {
    live = isLive;
    busy = false;
    do state = createTask(); while (state.model.join() === last && size > 0);
    last = state.model.join();
    draw();
    arrive();
    const more = isPattern() ? 'Teď pojede vzor o třech.' : 'Přidáme vagónek!';
    if (grown || first || isPattern()) say(`${grown ? more : ''} ${instruction()}`.trim());
    grown = first = false;
  },
});

const scene = svg('svg', { id: 'scene' });
const layers = Object.fromEntries(['rails', 'model', 'own', 'platform', 'air'].map((name) => [name, svg('g', { class: name })]));
scene.append(...Object.values(layers));
game.board.append(scene);

function createTask() {
  const names = shuffle(NAMES);
  if (isPattern()) {
    const pattern = PATTERNS[size][Math.floor(random(0, PATTERNS[size].length))];
    const model = Array.from({ length: MAX }, (_, i) => names['abc'.indexOf(pattern[i % size])]);
    return { model, loaded: model.map((name, i) => (i < size ? name : undefined)), choices: shuffle([...new Set(model)]) };
  }
  // V prvních vláčcích je každá příšerka jiná, v delších se můžou opakovat.
  const pool = names.slice(0, Math.min(size, 4));
  const model = shuffle(Array.from({ length: size }, (_, i) => pool[i % pool.length]));
  const extra = names.find((name) => !pool.includes(name));
  return { model, loaded: model.map(() => undefined), choices: shuffle([...pool, extra]) };
}

// ---- Kreslení ----

const put = (element, { x, y, scale }) => element.setAttribute('transform', `translate(${x} ${y}) scale(${scale})`);

function train(riders) {
  const wagons = riders.map((_, i) => wagon(PAINT[i]));
  wagons.forEach(({ element, seat }, i) => {
    element.setAttribute('transform', `translate(${ENGINE + i * WAGON} 0)`);
    if (riders[i]) seat.append(monster(riders[i]));
  });
  return svg('g', { class: 'train' }, engine(), ...wagons.map((w) => w.element));
}
const rail = (y, scale) => svg('g', {},
  svg('path', { d: `M-2000 ${y + 7 * scale}H4000`, stroke: '#8a5a32', 'stroke-width': 11 * scale, 'stroke-dasharray': `${9 * scale} ${22 * scale}` }),
  svg('path', { d: `M-2000 ${y + 2}H4000`, stroke: '#7b8794', 'stroke-width': 5 * scale }));

function draw() {
  const width = game.board.clientWidth;
  const height = game.board.clientHeight;
  scene.setAttribute('viewBox', `0 0 ${width} ${height}`);
  const { model, loaded, choices } = state;
  const long = ENGINE + model.length * WAGON;
  const only = isPattern();
  const own = Math.min((width - 8) / long, (height * (only ? .5 : .37)) / TRAIN_HEIGHT, 1.7);
  const small = Math.min(own * .8, (height * .3) / TRAIN_HEIGHT);
  const stand = Math.min((height * .26) / 112, width / (choices.length * 104), 1.7);
  // Volné místo se rozdělí mezi vláčky a nástupiště.
  const used = TRAIN_HEIGHT * (own + (only ? 0 : small)) + 112 * stand;
  const gap = Math.max(4, (height - used) / (only ? 3 : 4));
  const modelY = gap * .6 + TRAIN_HEIGHT * small;
  const ownY = only ? gap + TRAIN_HEIGHT * own : modelY + gap + TRAIN_HEIGHT * own;
  const standY = height - Math.max(6, gap * .5);
  view = { width, height, own: { x: (width - long * own) / 2, y: ownY, scale: own }, model: { x: (width - long * small) / 2, y: modelY, scale: small }, stand };

  layers.rails.replaceChildren(...only ? [] : [rail(modelY, small)], rail(ownY, own),
    svg('rect', { x: -2000, y: standY - 18 * stand, width: 6000, height: 2000, fill: '#e9c795' }), svg('rect', { x: -2000, y: standY - 18 * stand, width: 6000, height: 7, fill: '#cf9f63' }));
  layers.model.replaceChildren(...only ? [] : [train(model)]);
  put(layers.model, view.model);
  layers.own.replaceChildren(train(loaded));
  put(layers.own, view.own);
  markNext();
  layers.platform.replaceChildren(...choices.map((name, i) => {
    const place = { x: width / 2 + (i - (choices.length - 1) / 2) * Math.min(width / choices.length, 150 * stand), y: standY, scale: stand };
    // Průhledný obdélník zvětší místo, na které se dá klepnout.
    const waiting = svg('g', { class: 'waiting', role: 'button', 'aria-label': `${MONSTERS[name].name} příšerka` },
      svg('rect', { x: -50, y: -116, width: 100, height: 126, fill: 'transparent' }), monster(name));
    put(waiting, place);
    drag(waiting, name, place);
    return waiting;
  }));
}
/** Vagónek, který je na řadě, se nenápadně pohupuje. */
function markNext() {
  const next = state.loaded.indexOf(undefined);
  [...layers.own.firstChild.children].slice(1).forEach((element, i) => element.firstChild.parentNode.classList.toggle('next', i === next));
}

const slide = (element, from, to, ms, easing) => element.animate([{ transform: `translateX(${from}px)` }, { transform: `translateX(${to}px)` }], { duration: ms, easing, fill: 'both' }).finished.catch(() => {});
function arrive() {
  for (const layer of [layers.model, layers.own]) {
    if (layer.firstChild) slide(layer.firstChild, 2 * view.width, 0, 900, 'cubic-bezier(.2, .7, .3, 1)');
  }
}

// ---- Nastupování ----

const seatOf = (index, { x, y, scale }) => ({ x: x + (ENGINE + index * WAGON + 50) * scale, y: y + FLOOR * scale, scale });

/** Klepnutí nebo přetažení: obojí posadí příšerku do vagónku. */
function drag(element, name, home) {
  let start;
  let moved = false;
  const point = ({ clientX, clientY }) => {
    const box = scene.getBoundingClientRect();
    return [clientX - box.x, clientY - box.y];
  };
  element.addEventListener('pointerdown', (event) => {
    if (busy || !live()) return;
    start = point(event);
    moved = false;
    element.setPointerCapture(event.pointerId);
    playSound('tap');
    say(MONSTERS[name].name);
  });
  element.addEventListener('pointermove', (event) => {
    if (!start) return;
    const [x, y] = point(event);
    if (Math.hypot(x - start[0], y - start[1]) > 14) moved = true;
    if (moved) put(element, { x: home.x + x - start[0], y: home.y + y - start[1], scale: home.scale });
  });
  const end = (event) => {
    if (!start) return;
    const [x, y] = point(event);
    const at = { x: home.x + x - start[0], y: home.y + y - start[1], scale: home.scale };
    start = undefined;
    put(element, home);
    if (event.type === 'pointercancel' || busy || !live()) return;
    if (!moved) { board(name, home, nextFree()); return; }
    if (y > view.own.y + 30) return; // zůstala na nástupišti
    const over = Math.floor(((x - view.own.x) / view.own.scale - ENGINE) / WAGON);
    board(name, at, over in state.loaded && !state.loaded[over] ? over : nextFree());
  };
  element.addEventListener('pointerup', end);
  element.addEventListener('pointercancel', end);
}
const nextFree = () => state.loaded.indexOf(undefined);

async function fly(name, from, to) {
  const flyer = svg('g', {}, monster(name));
  layers.air.append(flyer);
  const css = ({ x, y, scale }, turn = 0) => `translate(${x}px, ${y}px) scale(${scale}) rotate(${turn}deg)`;
  const top = { x: (from.x + to.x) / 2, y: Math.min(from.y, to.y) - 60 * to.scale, scale: (from.scale + to.scale) / 2 };
  await flyer.animate([{ transform: css(from) }, { transform: css(top, -14) }, { transform: css(to) }], { duration: 480, easing: 'ease-in-out', fill: 'both' }).finished;
  return flyer;
}

async function board(name, from, index) {
  const now = live;
  busy = true;
  playSound('whoosh');
  const seat = seatOf(index, view.own);
  const flyer = await fly(name, from, seat);
  if (!now()) { flyer.remove(); return; }
  if (name !== state.model[index]) {
    // Omyl je legrace: příšerka se zasměje a seskočí zpátky.
    playSound('laugh');
    await flyer.firstChild.animate([0, -14, 14, -10, 10, 0].map((angle) => ({ transform: `rotate(${angle}deg)` })), 500).finished;
    flyer.remove();
    if (!now()) return;
    say('Hihi, tady jede někdo jiný.');
    hint(index);
    busy = false;
    return;
  }
  flyer.remove();
  state.loaded[index] = name;
  playSound('boing');
  const wagonElement = layers.own.firstChild.children[index + 1];
  wagonElement.children[2].append(monster(name));
  wagonElement.children[2].firstChild.animate([{ transform: 'scale(1.15, .75)' }, { transform: 'scale(.93, 1.1)' }, { transform: 'none' }], 320);
  markNext();
  busy = false;
  if (nextFree() < 0) depart();
}

/** Na předloze poskočí příšerka, která je na řadě. U vzoru poskočí postupně celý vzor. */
function hint(index = nextFree()) {
  if (index < 0) return;
  const hop = (element, delay = 0) => element?.animate([{ transform: 'none' }, { transform: 'translateY(-26px)' }, { transform: 'none' }, { transform: 'translateY(-26px)' }, { transform: 'none' }], { duration: 900, delay });
  if (isPattern()) state.model.slice(0, size).forEach((_, i) => hop(layers.own.firstChild.children[i + 1].children[2].firstChild, i * 350));
  else hop(layers.model.firstChild.children[index + 1].children[2].firstChild);
}

// ---- Odjezd a balónky ----

function depart() {
  busy = true;
  wins++;
  if (wins % GROW_AFTER === 0 && size < (isPattern() ? 3 : MAX)) {
    size++;
    grown = true;
  }
  game.success(async (isLive) => {
    say('Jedeme!');
    await wait(500);
    if (!isLive()) return;
    playSound('toot');
    for (const layer of [layers.model, layers.own]) {
      if (!layer.firstChild) continue;
      layer.firstChild.classList.add('going');
      slide(layer.firstChild, 0, -(view.width + 300) / view.own.scale, 2100, 'cubic-bezier(.6, 0, .8, .6)');
    }
    await wait(1500);
    if (isLive()) await balloons(isLive);
  });
}

/** Vyletí balónky v barvách cestujících. Končí se, když jsou všechny prasklé nebo pryč. */
function balloons(isLive) {
  layers.platform.replaceChildren();
  say('Praskej balónky!');
  const colors = shuffle([...state.model, ...state.model, ...shuffle(NAMES)]).slice(0, 7);
  const scale = Math.max(.75, Math.min(view.width, view.height) / 430);
  const flights = colors.map((name, i) => new Promise((resolve) => {
    const toy = svg('g', { class: 'balloon' }, svg('circle', { r: 72, fill: 'transparent' }), balloon(MONSTERS[name].color));
    const flyer = svg('g', {}, toy);
    layers.air.append(flyer);
    const x = ((i + .5) / colors.length) * view.width;
    const css = (dx, y) => `translate(${x + dx}px, ${y}px) scale(${scale})`;
    const low = view.height + 180 * scale;
    const high = -240 * scale;
    const flight = flyer.animate([0, .25, .5, .75, 1].map((p, k) => ({ transform: css(k % 2 ? 22 : -10, low + (high - low) * p) })),
      { duration: random(5200, 7200), delay: random(0, 1300), fill: 'both' });
    flight.finished.then(() => { flyer.remove(); resolve(); }, () => {});
    toy.addEventListener('pointerdown', () => {
      if (toy.classList.contains('popped')) return;
      toy.classList.add('popped');
      playSound('pop');
      flight.pause();
      const drops = svg('g', {}, ...Array.from({ length: 10 }, (_, k) => svg('circle', { cx: Math.cos(k * .628) * 50, cy: Math.sin(k * .628) * 50, r: 9, fill: MONSTERS[name].color })));
      toy.replaceChildren(drops);
      drops.animate([{ transform: 'scale(.4)', opacity: 1 }, { transform: 'scale(1.7)', opacity: 0 }], { duration: 350, fill: 'forwards' }).finished.then(() => { flyer.remove(); resolve(); });
    });
  }));
  const gone = (async () => { while (isLive()) await wait(200); })(); // rodič odešel na nastavení
  return Promise.race([Promise.all(flights), wait(BALLOON_TIME), gone]).then(() => { layers.air.replaceChildren(); });
}

addEventListener('resize', () => { if (state && !game.board.hidden && !busy) draw(); });
