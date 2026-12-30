// Pompony: dva kelímky a mezi nimi řada dvojic. Levá ruka bere levou věc, pravá pravou,
// obě najednou, a každá patří do kelímku se stejným obrázkem. Někdy se proto ruce musí překřížit.
import { random, shuffle, svg } from '../../shared/game.js';
import { playSound, say } from '../../shared/sound.js';
import { createRounds, wait } from '../../shared/rounds.js';
import { cup, THINGS } from './drawings.js';

const PAIRS = 6;
const VISIBLE = 4; // kolik dvojic je vidět za sebou
const CUP = { width: 120, height: 130 };

let live;
let state; // { kinds: [věc v levém kelímku, v pravém], queue: [[vlevo, vpravo], …] }
let cups = [];
let front = []; // první dvojice, jen tu jde brát
let view = {};
let busy = true;
let first = true;
let last;

const together = () => game.settings.ruce === 'obe';
const instruction = () => (together() ? 'Vezmi obě věci najednou. Levou rukou levou, pravou rukou pravou.' : 'Dej každou věc do správného kelímku.');

const game = createRounds({
  id: 'pompony',
  round: 3,
  options: [
    { key: 'ruce', title: 'Jak brát', choices: [['obe', 'Obě ruce najednou'], ['jedna', 'Po jedné']] },
    { key: 'krizem', title: 'Kam dávat', choices: [['nekdy', 'Někdy křížem'], ['rovne', 'Jen rovně'], ['porad', 'Pořád křížem']] },
  ],
  buttons: [
    { id: 'repeat', icon: 'speak', text: 'Zopakuj', main: true, click: () => { if (live()) { say(instruction()); call(); } } },
    { id: 'skip', icon: 'skip', text: 'Jiné', click: () => { playSound('tap'); game.next(); } },
  ],
  begin() { first = true; },
  play(isLive) {
    live = isLive;
    const names = Object.keys(THINGS);
    let set;
    do set = names[Math.floor(random(0, names.length))]; while (set === last);
    last = set;
    const { krizem } = game.settings;
    // „Někdy“ je přesně napůl a náhodně promíchané, aby se nedalo jet popaměti.
    const crossed = shuffle(Array.from({ length: PAIRS }, (_, i) => (krizem === 'nekdy' ? i % 2 === 0 : krizem === 'porad')));
    state = { things: shuffle(THINGS[set]), queue: crossed.map((c) => (c ? [1, 0] : [0, 1])) };
    layers.air.replaceChildren();
    layout();
    cups.forEach(({ inside }) => inside.replaceChildren());
    showQueue();
    if (first) { say(instruction()); call(); }
    first = false;
  },
});

const scene = svg('svg', { id: 'scene' });
const layers = Object.fromEntries(['table', 'queue', 'cups', 'front', 'air'].map((name) => [name, svg('g', { class: name })]));
scene.append(...Object.values(layers));
game.board.append(scene);

const css = ({ x, y, scale }) => `translate(${x}px, ${y}px) scale(${scale})`;
const place = (element, at) => { element.style.transform = css(at); };

function layout() {
  const width = game.board.clientWidth;
  const height = game.board.clientHeight;
  scene.setAttribute('viewBox', `0 0 ${width} ${height}`);
  const cupScale = Math.min((width * .27) / CUP.width, (height * .46) / CUP.height, 1.9);
  const size = Math.min((width * .17) / 80, (height * .24) / 80, 1.6);
  view = { width, height, cupScale, size, gap: size * 47, cupY: height * .56, low: height - size * 46 };
  layers.table.replaceChildren(svg('rect', { x: -2000, y: height * .3, width: 6000, height: 3000, fill: '#e9c795' }), svg('rect', { x: -2000, y: height * .3, width: 6000, height: 8, fill: '#cf9f63' }));
  const kept = cups.map(({ inside }) => [...inside.children]);
  cups = [0, 1].map((side) => {
    const made = cup(state.things[side], side);
    made.x = side ? width - (CUP.width / 2 + 6) * cupScale : (CUP.width / 2 + 6) * cupScale;
    made.element.setAttribute('transform', `translate(${made.x} ${view.cupY}) scale(${cupScale})`);
    made.inside.append(...kept[side] ?? []);
    return made;
  });
  layers.cups.replaceChildren(...cups.map((c) => c.element));
}

/** Místo dvojice v řadě: první je nejblíž k dítěti, další jsou dál a menší. */
function spot(row, side) {
  const shrink = .8 ** row;
  let y = view.low;
  for (let i = 0; i < row; i++) y -= view.size * 82 * .8 ** i;
  return { x: view.width / 2 + (side ? 1 : -1) * view.gap * shrink, y, scale: view.size * shrink };
}

function showQueue(ms = 0) {
  layers.front.replaceChildren();
  layers.queue.replaceChildren();
  front = [];
  for (let row = Math.min(VISIBLE, state.queue.length) - 1; row >= 0; row--) {
    state.queue[row].forEach((kind, side) => {
      const element = svg('g', { class: 'thing' }, svg('g', { class: 'toy' }, svg('circle', { r: 46, fill: 'transparent' }), state.things[kind].draw()));
      const home = spot(row, side);
      place(element, home);
      if (ms) element.animate([{ transform: css(spot(row + 1, side)) }, { transform: css(home) }], { duration: ms, easing: 'ease-out' });
      if (row) { layers.queue.append(element); return; }
      const item = { element, kind, side, home, at: home };
      element.setAttribute('role', 'button');
      element.setAttribute('aria-label', state.things[kind].name);
      layers.front.append(element);
      front.push(item);
      grab(item);
    });
  }
  busy = false;
}

/** Obě věci zamávají, že se mají vzít. */
function call(items = front) {
  for (const { element, done } of items) {
    if (!done) element.firstChild.animate([{ transform: 'none' }, { transform: 'scale(1.22)' }, { transform: 'none' }, { transform: 'scale(1.22)' }, { transform: 'none' }], 900);
  }
}

function grab(item) {
  const { element } = item;
  let start;
  const other = () => front.find((one) => one !== item);
  /** Zvednout jde až ve chvíli, kdy drží obě ruce. Když je druhá věc v kelímku, stačí jedna. */
  const lift = () => {
    if (!together() || other().done) item.lifted = true;
    else if (other().held) item.lifted = other().lifted = true;
    element.classList.toggle('lifted', Boolean(item.lifted));
    other().element.classList.toggle('lifted', Boolean(other().lifted && other().held));
  };
  element.addEventListener('pointerdown', (event) => {
    if (busy || item.done || item.held || !live()) return;
    element.setPointerCapture(event.pointerId);
    item.held = true;
    start = { id: event.pointerId, x: event.clientX, y: event.clientY };
    element.classList.add('held');
    playSound('tap');
    lift();
    if (!item.lifted) call([other()]);
  });
  element.addEventListener('pointermove', (event) => {
    if (!start || event.pointerId !== start.id || !item.lifted) return;
    item.at = { ...item.home, x: item.home.x + event.clientX - start.x, y: item.home.y + event.clientY - start.y };
    place(element, item.at);
  });
  const end = (event) => {
    if (!start || event.pointerId !== start.id) return;
    start = undefined;
    item.held = false;
    element.classList.remove('held', 'lifted');
    if (!item.lifted || !live()) {
      if (live() && together()) say('Vezmi obě najednou.');
      return;
    }
    item.lifted = false;
    drop(item, event.type === 'pointercancel' ? undefined : cupAt(item.at));
  };
  element.addEventListener('pointerup', end);
  element.addEventListener('pointercancel', end);
}

/** Stačí pustit věc zhruba nad kelímkem. */
function cupAt({ x, y }) {
  const reach = CUP.width * .5 * view.cupScale + 26 * view.size;
  const side = cups.findIndex((c) => Math.abs(x - c.x) < reach);
  return side >= 0 && y < view.cupY + CUP.height * .75 * view.cupScale ? side : undefined;
}

const fly = (item, to, ms, easing = 'ease-out') => {
  const from = css(item.at);
  item.at = to;
  place(item.element, to);
  return item.element.animate([{ transform: from }, { transform: css(to) }], { duration: ms, easing }).finished;
};

async function drop(item, side) {
  const now = live;
  if (side === undefined) { fly(item, item.home, 260); return; }
  const target = cups[side];
  if (side !== item.kind) {
    // Kelímek věc vyplivne zpátky.
    playSound('boing');
    target.element.firstChild.animate([0, -9, 9, -5, 0].map((angle) => ({ transform: `rotate(${angle}deg)` })), 450);
    say('Hihi, do druhého!');
    fly(item, item.home, 480);
    return;
  }
  item.done = true;
  item.element.style.pointerEvents = 'none';
  const rim = view.cupY - CUP.height * .55 * view.cupScale;
  await fly(item, { x: target.x, y: rim - 16 * view.cupScale, scale: view.size * .8 }, 160);
  await fly(item, { x: target.x, y: view.cupY - 10 * view.cupScale, scale: view.cupScale * .5 }, 200, 'ease-in');
  if (!now()) return;
  item.element.remove();
  playSound('pop');
  fill(target, item.kind);
  target.element.firstChild.animate([{ transform: 'none' }, { transform: 'scale(1.1, .9)' }, { transform: 'none' }], 260);
  if (busy || !front.every((one) => one.done)) return;
  busy = true;
  state.queue.shift();
  await wait(180);
  if (!now()) return;
  if (state.queue.length) showQueue(320); else finish();
}

/** Věci v kelímku vykukují přes okraj. */
function fill({ inside }, kind) {
  const n = inside.childElementCount;
  const toy = svg('g', { transform: `translate(${[-26, 0, 26][n % 3]} ${[-60, -66, -60][n % 3] - Math.floor(n / 3) * 20}) scale(.44)` }, state.things[kind].draw());
  inside.prepend(toy);
}

/** Kelímky zatroubí a vystřelí všechno do vzduchu. */
function finish() {
  game.success(async (isLive) => {
    await wait(350);
    if (!isLive()) return;
    playSound('toot');
    const flights = cups.flatMap((c, side) => {
      c.element.firstChild.animate([{ transform: 'none' }, { transform: 'scale(1.15, .75)' }, { transform: 'scale(.9, 1.2)' }, { transform: 'none' }], { duration: 420, iterations: 3 });
      c.inside.replaceChildren();
      return Array.from({ length: PAIRS }, (_, i) => {
        const toy = svg('g', {}, state.things[side].draw());
        layers.air.append(toy);
        const top = view.cupY - 60 * view.cupScale;
        const dx = random(-.32, .32) * view.width + (side ? -1 : 1) * view.width * .12;
        const at = (x, y, turn) => ({ transform: `translate(${x}px, ${y}px) rotate(${turn}deg) scale(${view.size * .75})` });
        return toy.animate([{ ...at(c.x, top, 0), easing: 'ease-out' }, { ...at(c.x + dx * .6, random(-.05, .2) * view.height, 180), offset: .45, easing: 'ease-in' }, at(c.x + dx, view.height + 260, 420)],
          { duration: random(1500, 2200), delay: i * 150, fill: 'both' }).finished.then(() => toy.remove());
      });
    });
    await Promise.all(flights);
  });
}

addEventListener('resize', () => { if (state && !game.board.hidden && !busy) { layout(); showQueue(); } });
