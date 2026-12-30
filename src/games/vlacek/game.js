// Vláčky: jeden jede nahoře, druhý dole, každý do jiné krajiny.
// Zvířátka a věci nastoupí podle toho, kam patří, a vláčky je tam odvezou.
import { celebrate, fitGrid, random, setupGame, svg, throwStars } from '../../shared/game.js';
import { playSound, say } from '../../shared/sound.js';
import { categories, COMMON_SETS } from '../../shared/cards.js';
import { chooseSet, createCard, deal, draggable, smooth, sprite, tween, wait } from '../../shared/sorting.js';
import { createTrain, SEAT, TRAIN_HEIGHT, TRAIN_WIDTH, WAGONS } from './train.js';
import { landscape } from './habitats.js';

const SETS = [['les', 'farma'], ['savana', 'more'], ['rybnik', 'les'], ['farma', 'more'], ['ptaci', 'savana'], ['more', 'ptaci'],
  ['broucci', 'more'], ['savana', 'broucci'], ['broucci', 'farma'], ...COMMON_SETS];
const CARDS = WAGONS * 2;
const TOP = 80; // místo pro tlačítka
const START = 1.8; // délka nástupiště v násobcích šířky obrazovky
const STEP = .12; // o kolik vláček popojede po každém zvířátku

setupGame();
const root = document.querySelector('#scene');
const lanes = svg('g');
const waiting = svg('g');
root.append(lanes, waiting);

let trains = [];
let cards = [];
let selected;
let busy = true;
let view = {};

/** Pruh obrazovky s vlastní krajinou, kolejemi a vláčkem. */
function createLane(id, index) {
  const train = createTrain(id, index);
  const land = svg('g');
  const residents = svg('g'); // zvířátka, která už vystoupila
  const world = svg('g', {}, land, residents);
  const rails = svg('g');
  const shake = svg('g', {}, train.element);
  const element = svg('svg', {}, world, rails, shake);
  lanes.append(element);
  const lane = { ...train, train: train.element, id, element, land, residents, world, rails, shake, riders: [], position: 0, engine: sprite(train.element) };
  train.element.setAttribute('aria-label', categories[id].title);
  train.element.addEventListener('pointerdown', () => {
    if (busy) return;
    if (selected) board(selected, lane); else say(categories[id].title);
  });
  return lane;
}

function drawLand({ land, id, rail, height }) {
  const { width } = view;
  const long = width * START;
  const parts = [svg('rect', { width: long, height, fill: '#cdeeff' })];
  for (let x = 0, i = 0; x < long; x += 260, i++) {
    parts.push(svg('path', { d: 'M-50 25a25 25 0 0 1 0-50 36 36 0 0 1 66-12 30 30 0 0 1 36 12 25 25 0 0 1 0 50z', fill: '#fff', opacity: .85, transform: `translate(${x + 90} ${rail * (i % 2 ? .45 : .25)}) scale(.7)` }));
  }
  const hills = svg('svg', { width: long, height, viewBox: `0 0 ${long} ${height}` });
  for (let x = 0; x < long + 300; x += 300) hills.append(svg('ellipse', { cx: x, cy: rail + 60, rx: 240, ry: 120 + (x % 200) * .3, fill: x % 600 ? '#b6e49b' : '#a8dc8b' }));
  hills.append(svg('rect', { y: rail - 12, width: long, height, fill: '#8fd070' }));
  land.replaceChildren(...parts, hills, landscape(id, { x: long - 1, y: 0, width: width + 2, height }));
}

function layout() {
  const width = innerWidth;
  const height = innerHeight;
  root.setAttribute('viewBox', `0 0 ${width} ${height}`);
  if (!trains.length) return;
  const scale = Math.min((width - 12) / TRAIN_WIDTH, (height * .25) / TRAIN_HEIGHT, 1.8);
  // Na širokém displeji se horní vláček vejde mezi tlačítka.
  const top = TRAIN_WIDTH * scale < width - 300 ? 6 : TOP;
  const rails = [top + TRAIN_HEIGHT * scale, height - Math.max(14, height * .03)];
  const from = rails[0] + 16;
  const to = rails[1] - TRAIN_HEIGHT * scale - 4;
  const middle = (from + to) / 2;
  view = { width, height, scale, from, to };
  trains.forEach((lane, i) => {
    lane.y = i ? middle : 0;
    lane.height = i ? height - middle : middle;
    lane.rail = rails[i] - lane.y;
    // Místo, kde zvířátka vystoupí: pod horním a nad dolním vláčkem.
    lane.space = i ? { y: 6, height: to - middle - 6 } : { y: from, height: middle - from - 6 };
    for (const [key, value] of Object.entries({ x: 0, y: lane.y, width, height: lane.height })) lane.element.setAttribute(key, value);
    lane.engine.set({ x: width / 2 + (TRAIN_WIDTH * scale) / 2 - 4, y: lane.rail, scale });
    lane.rails.replaceChildren(
      ...Array.from({ length: Math.ceil(width / 34) + 1 }, (_, n) => svg('path', { d: `M${n * 34} ${lane.rail - 2}v11`, stroke: '#8a5a32', 'stroke-width': 9 })),
      svg('path', { d: `M0 ${lane.rail + 1}H${width}`, stroke: '#7b8794', 'stroke-width': 5 }));
    drawLand(lane);
    move(lane, lane.position);
  });
  const grid = fitGrid(CARDS, width - 16, (to - from) / .85, 250);
  view.card = (grid.size * .92) / 100;
  cards.forEach((c, i) => {
    c.home = {
      x: width / 2 + (i % grid.columns - (grid.columns - 1) / 2) * grid.size,
      y: middle + (Math.floor(i / grid.columns) - (grid.rows - 1) / 2) * grid.size * .85,
      scale: view.card, angle: 0,
    };
    if (!c.riding && !c.held) c.set(c.home);
  });
}

function move(lane, next) {
  lane.roll(((next - lane.position) * view.width) / view.scale);
  lane.position = next;
  lane.world.setAttribute('transform', `translate(${-next * view.width} 0)`);
}

async function drive(lane, to, ms) {
  const from = lane.position;
  let puffed = 0;
  await tween(ms, (p) => {
    move(lane, from + (to - from) * smooth(p));
    if (p * ms > puffed) { lane.puff(); puffed += 260; }
    lane.shake.setAttribute('transform', `translate(0 ${p < 1 ? Math.sin(p * ms / 45) * 1.5 : 0})`);
  });
}

function select(card) {
  selected?.element.classList.remove('selected');
  selected = card;
  root.classList.toggle('choosing', Boolean(card));
  card?.element.classList.add('selected');
}

/** Vláček pod prstem. Stačí se trefit do jeho pruhu, ne přesně do vagónku. */
const trainAt = (y) => trains[y < view.from + 10 ? 0 : y > view.to - 10 ? 1 : -1];

/** Místo ve vagónku v souřadnicích obrazovky. */
const seat = (lane, i) => ({
  x: lane.engine.x + lane.wagons[i].x * view.scale,
  y: lane.y + lane.engine.y + SEAT.y * view.scale,
  scale: SEAT.scale * view.scale, angle: 0,
});

async function board(card, lane) {
  busy = true;
  select();
  waiting.append(card.element);
  const right = card.item.category === lane.id;
  const index = Math.min(lane.riders.length, WAGONS - 1);
  const place = seat(lane, index);
  playSound('whoosh');
  await card.fly(right ? place : { ...place, y: place.y - 14 * view.scale }, 520, 30);
  if (!right) {
    playSound('boing');
    say(card.item.animal ? 'Tady nebydlím!' : 'Sem nepatřím!');
    await tween(700, (p) => card.set({ angle: Math.sin(p * Math.PI * 6) * 14 }));
    await card.fly(card.home, 520, 30);
    busy = false;
    return;
  }
  // Zvířátko se posadí do vagónku a od teď jede s ním.
  card.riding = true;
  lane.riders.push(card);
  lane.wagons[index].seats.append(card.element);
  card.set({ x: 0, y: SEAT.y, scale: SEAT.scale, angle: random(-4, 4) });
  playSound('toot');
  await drive(lane, lane.position + STEP, 1000);
  if (cards.every((c) => c.riding)) return deliver();
  busy = false;
}

/** Vláčky dojedou do svých krajin a zvířátka tam vystoupí. */
async function deliver() {
  say(cards.every((c) => c.item.animal) ? 'Jedeme domů!' : 'Jedeme!');
  for (const lane of trains) {
    await drive(lane, START, 2300);
    playSound('toot');
    say(categories[lane.id].title);
    const { space, riders } = lane;
    const size = Math.min((view.width / riders.length) * .85, space.height * 1.15, 280) / 100;
    const offset = lane.position * view.width;
    await Promise.all(riders.map(async (card, n) => {
      lane.residents.append(card.element);
      card.set({ x: offset + lane.engine.x + lane.wagons[n].x * view.scale, y: lane.engine.y + SEAT.y * view.scale, scale: SEAT.scale * view.scale });
      await wait(n * 220);
      const x = offset + (view.width * (n + .5)) / riders.length;
      const y = space.y + space.height / 2;
      await card.fly({ x, y, scale: size, angle: 0 }, 650, 20);
      playSound('pop');
      throwStars([x - offset, lane.y + y], 9);
      await tween(700, (p) => card.set({ y: y - Math.abs(Math.sin(p * Math.PI * 2)) * 14 }));
      card.set({ y });
    }));
    await wait(500);
  }
  await celebrate();
  startRound();
}

function startRound() {
  waiting.replaceChildren();
  for (const lane of trains) {
    lane.residents.replaceChildren();
    for (const wagon of lane.wagons) wagon.seats.replaceChildren();
    lane.riders = [];
    lane.position = 0;
  }
  cards = deal(trains.map((lane) => lane.id), CARDS).map((item) => {
    const card = createCard(item);
    waiting.append(card.element);
    draggable(card, {
      enabled: () => !busy && !card.riding,
      carry: () => Math.min(view.card, view.scale * 1.05),
      grab() { waiting.append(card.element); say(item.name); },
      async drop(moved, x, y) {
        const lane = moved && trainAt(y);
        if (lane) return board(card, lane);
        if (moved) return card.fly(card.home, 250);
        playSound('tap');
        select(card);
        await tween(350, (p) => card.set({ y: card.home.y - Math.sin(p * Math.PI) * 14 }));
      },
    });
    return card;
  });
  layout();
  busy = false;
}

const introduce = () => say(`Horní vláček veze ${categories[trains[0].id].want}. Dolní vláček veze ${categories[trains[1].id].want}.`);

addEventListener('resize', () => { layout(); setTimeout(layout, 700); }); // podruhé kvůli kartičkám, které zrovna letěly
layout();
const ids = await chooseSet(SETS, { repeat: () => { introduce(); } });
trains = ids.map(createLane);
startRound();
introduce();
