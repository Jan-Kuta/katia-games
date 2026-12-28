// Zvířecí vláček: zvířátka nastoupí do vagónků podle toho, kde bydlí, a vláček je odveze domů.
import { celebrate, fitGrid, random, setupGame, svg, throwStars } from '../../shared/game.js';
import { playSound, say } from '../../shared/sound.js';
import { categories } from '../../shared/cards.js';
import { chooseSet, createCard, deal, draggable, smooth, sprite, tween, wait } from '../../shared/sorting.js';
import { createTrain, TRAIN_HEIGHT, trainWidth } from './train.js';
import { habitat } from './habitats.js';

const SETS = [['les', 'farma'], ['savana', 'more'], ['rybnik', 'les'], ['les', 'farma', 'more'], ['savana', 'more', 'ptaci']];
const CARDS = 6;
const TOP = 80;
const START = 1.8; // délka nástupiště v násobcích šířky obrazovky
const STEP = .12; // o kolik vláček popojede po každém zvířátku

setupGame();
const root = document.querySelector('#scene');
const world = svg('g'); // krajina, posouvá se
const land = svg('g');
const residents = svg('g'); // zvířátka, která už vystoupila
world.append(land, residents);
const rails = svg('g');
const trainLayer = svg('g');
const waiting = svg('g');
root.append(world, rails, trainLayer, waiting);

let ids;
let train;
let engine; // poloha vláčku
let cards = [];
let selected;
let busy = true;
let position = 0; // ujetá vzdálenost v násobcích šířky
let view = {};

function drawLand() {
  const { width, height, rail } = view;
  const long = width * START;
  const parts = [svg('rect', { width: long, height, fill: '#cdeeff' })];
  for (let x = 0, i = 0; x < long; x += 260, i++) {
    parts.push(svg('path', { d: 'M-50 25a25 25 0 0 1 0-50 36 36 0 0 1 66-12 30 30 0 0 1 36 12 25 25 0 0 1 0 50z', fill: '#fff', opacity: .85, transform: `translate(${x + 90} ${height * (i % 2 ? .3 : .16)}) scale(.8)` }));
  }
  const hills = svg('svg', { width: long, height, viewBox: `0 0 ${long} ${height}` });
  for (let x = 0; x < long + 300; x += 300) hills.append(svg('ellipse', { cx: x, cy: height, rx: 260, ry: height - rail + 90 + (x % 200) * .4, fill: x % 600 ? '#b6e49b' : '#a8dc8b' }));
  hills.append(svg('rect', { y: rail - 14, width: long, height, fill: '#8fd070' }));
  parts.push(hills, ...ids.map((id, i) => habitat(id, { x: long + i * width - 1, y: 0, width: width + 2, height }, 'xMidYMax')));
  land.replaceChildren(...parts);
}

function layout() {
  const width = innerWidth;
  const height = innerHeight;
  root.setAttribute('viewBox', `0 0 ${width} ${height}`);
  if (!ids) return;
  const scale = Math.min((width - 14) / trainWidth(ids.length), (height * .3) / TRAIN_HEIGHT, 1.9);
  const rail = height - Math.max(16, height * .05);
  view = { width, height, scale, rail };
  engine.set({ x: width / 2 + (trainWidth(ids.length) * scale) / 2 - 4, y: rail, scale });
  rails.replaceChildren(
    ...Array.from({ length: Math.ceil(width / 34) + 1 }, (_, i) => svg('path', { d: `M${i * 34} ${rail - 2}v11`, stroke: '#8a5a32', 'stroke-width': 9 })),
    svg('path', { d: `M0 ${rail + 1}H${width}`, stroke: '#7b8794', 'stroke-width': 5 }));
  const space = rail - TRAIN_HEIGHT * scale - TOP;
  const grid = fitGrid(CARDS, width - 16, space / .85, 260);
  view.card = (grid.size * .92) / 100;
  cards.forEach((c, i) => {
    c.home = {
      x: width / 2 + (i % grid.columns - (grid.columns - 1) / 2) * grid.size,
      y: TOP + space / 2 + (Math.floor(i / grid.columns) - (grid.rows - 1) / 2) * grid.size * .85,
      scale: view.card, angle: 0,
    };
    if (!c.riding && !c.held) c.set(c.home);
  });
  drawLand();
  move(position);
}

function move(next) {
  train?.roll(((next - position) * view.width) / view.scale);
  position = next;
  world.setAttribute('transform', `translate(${-position * view.width} 0)`);
}

async function drive(to, ms) {
  const from = position;
  let puffed = 0;
  await tween(ms, (p) => {
    move(from + (to - from) * smooth(p));
    if (p * ms > puffed) { train.puff(); puffed += 260; }
    trainLayer.setAttribute('transform', `translate(0 ${p < 1 ? Math.sin(p * ms / 45) * 1.5 : 0})`);
  });
}

function select(card) {
  selected?.element.classList.remove('selected');
  selected = card;
  root.classList.toggle('choosing', Boolean(card));
  card?.element.classList.add('selected');
}

const toTrain = (x, y) => ({ x: (x - engine.x) / engine.scale, y: (y - engine.y) / engine.scale });
const wagonAt = (x, y) => {
  const p = toTrain(x, y);
  return p.y > -TRAIN_HEIGHT - 25 && train.wagons.find((w) => Math.abs(p.x - w.x) < 63);
};
/** Místo ve vagónku v souřadnicích obrazovky. */
const seat = (w, i) => ({
  x: engine.x + (w.x + (i - 1) * 35) * engine.scale, y: engine.y - 96 * engine.scale, scale: .46 * engine.scale, angle: random(-7, 7),
});

async function board(card, wagon) {
  busy = true;
  select();
  waiting.append(card.element);
  const right = card.item.category === wagon.id;
  const place = seat(wagon, wagon.riders.length % 3);
  playSound('whoosh');
  await card.fly(place, 520, innerHeight * .1);
  if (!right) {
    playSound('boing');
    say('Tady nebydlím!');
    await tween(700, (p) => card.set({ angle: Math.sin(p * Math.PI * 6) * 16 }));
    await card.fly(card.home, 520, innerHeight * .12);
    busy = false;
    return;
  }
  // Zvířátko se posadí do vagónku a od teď jede s ním.
  card.riding = true;
  wagon.riders.push(card);
  wagon.seats.append(card.element);
  card.set({ x: (wagon.riders.length - 2) * 35, y: -96, scale: .46 });
  playSound('toot');
  await drive(position + STEP, 1000);
  if (cards.every((c) => c.riding)) return deliver();
  busy = false;
}

/** Vláček projede krajinami a zvířátka v nich vystoupí. */
async function deliver() {
  say('Jedeme domů!');
  for (const [i, wagon] of train.wagons.entries()) {
    await drive(START + i, 2300);
    playSound('toot');
    const count = wagon.riders.length;
    const space = view.rail - TRAIN_HEIGHT * view.scale - TOP;
    const size = Math.min((view.width / count) * .85, space * .9, 280) / 100;
    say(categories[wagon.id].title);
    await Promise.all(wagon.riders.map(async (card, n) => {
      const from = { x: engine.x + (wagon.x + card.x) * engine.scale, y: engine.y + card.y * engine.scale };
      residents.append(card.element);
      const offset = position * view.width;
      card.set({ x: offset + from.x, y: from.y, scale: card.scale * engine.scale });
      await wait(n * 220);
      const x = offset + (view.width * (n + .5)) / count;
      const y = TOP + space * (.5 + (n % 2 ? .1 : -.04));
      await card.fly({ x, y, scale: size, angle: 0 }, 650, innerHeight * .1);
      playSound('pop');
      throwStars([x - offset, y], 9);
      await tween(700, (p) => card.set({ y: y - Math.abs(Math.sin(p * Math.PI * 2)) * 22 }));
      card.set({ y });
    }));
    await wait(700);
  }
  await celebrate();
  startRound();
}

function startRound() {
  residents.replaceChildren();
  waiting.replaceChildren();
  for (const wagon of train.wagons) { wagon.riders = []; wagon.seats.replaceChildren(); }
  position = 0;
  cards = deal(ids, CARDS).map((item) => {
    const card = createCard(item);
    waiting.append(card.element);
    draggable(card, {
      enabled: () => !busy && !card.riding,
      carry: () => Math.min(view.card, view.scale * .8),
      grab() { waiting.append(card.element); say(item.name); },
      async drop(moved, x, y) {
        const wagon = moved && wagonAt(x, y);
        if (wagon) return board(card, wagon);
        if (moved) return card.fly(card.home, 250);
        playSound('tap');
        select(card);
        await tween(350, (p) => card.set({ y: card.home.y - Math.sin(p * Math.PI) * 18 }));
      },
    });
    return card;
  });
  layout();
  busy = false;
}

const introduce = () => say(`Do vláčku nastupují ${ids.map((id) => categories[id].want).join(', ')}.`);

addEventListener('resize', () => { layout(); setTimeout(layout, 700); }); // podruhé kvůli kartičkám, které zrovna letěly
layout();
ids = await chooseSet(SETS, { repeat: () => { introduce(); } });
train = createTrain(ids);
engine = sprite(train.element);
trainLayer.append(train.element);
for (const wagon of train.wagons) {
  wagon.element.addEventListener('pointerdown', () => {
    if (busy) return;
    if (selected) board(selected, wagon); else say(categories[wagon.id].title);
  });
}
startRound();
introduce();
