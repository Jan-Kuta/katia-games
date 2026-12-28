// Rozsvícený domeček: věci patří do svých pokojů. Hotový pokoj se rozsvítí a s věcmi si jde hrát.
import { celebrate, random, setupGame, shuffle, svg, throwStars } from '../../shared/game.js';
import { playSound, say } from '../../shared/sound.js';
import { categories } from '../../shared/cards.js';
import { chooseSet, createCard, draggable, tween, wait } from '../../shared/sorting.js';
import { rooms as plans } from './rooms.js';

const SETS = [['kuchyn', 'koupelna'], ['loznice', 'obyvak'], ['kuchyn', 'koupelna', 'loznice'], ['kuchyn', 'koupelna', 'loznice', 'obyvak']];
const VISIBLE = 4; // kolik věcí čeká dole najednou
const ROOM = { width: 200, height: 150 };
const ROOF = 52;
const TOP = 80;
const SOUNDS = { budík: 'ring', kachnička: 'quack', kytara: 'strum', televize: 'light', vana: 'whoosh', hrnec: 'boing', toustovač: 'boing', medvídek: 'laugh' };

setupGame();
const root = document.querySelector('#scene');
const sky = svg('g', { class: 'stars' });
const house = svg('g');
const tray = svg('g');
root.append(sky, house, tray);

let ids;
let rooms = [];
let cards = [];
let queue = [];
let busy = true;
let view = {};

function layout() {
  const width = innerWidth;
  const height = innerHeight;
  root.setAttribute('viewBox', `0 0 ${width} ${height}`);
  if (!sky.childElementCount) {
    for (let i = 0; i < 40; i++) sky.append(svg('circle', { cx: `${random(0, 100)}%`, cy: `${random(0, 70)}%`, r: random(1, 2.6), fill: '#fff', opacity: random(.4, 1) }));
  }
  if (!ids) return;
  const cardWidth = Math.min((width - 16) / (VISIBLE + .2), height * .2, 170);
  const trayY = height - cardWidth * .4 - 14;
  const top = width > 700 ? TOP - 24 : TOP; // na úzkém displeji by střecha zajela pod tlačítka
  const space = trayY - cardWidth * .4 - 14 - top;
  let best = { scale: 0 };
  for (let columns = 1; columns <= rooms.length; columns++) {
    const rows = Math.ceil(rooms.length / columns);
    const scale = Math.min((width - 24) / (columns * ROOM.width + 16), space / (rows * ROOM.height + ROOF));
    // Čtyři pokoje vypadají jako domeček spíš ve dvou patrech než ve sloupci.
    const bonus = columns === 2 && rows === 2 ? 1.15 : 1;
    if (scale * bonus > best.scale * (best.bonus ?? 1) && rooms.length % columns === 0) best = { scale, columns, rows, bonus };
  }
  const { scale, columns, rows } = best;
  const houseWidth = columns * ROOM.width;
  const houseHeight = rows * ROOM.height;
  const x = (width - houseWidth * scale) / 2;
  const y = top + ROOF * scale + (space - (houseHeight + ROOF) * scale) / 2;
  view = { scale, x, y, card: cardWidth / 100, trayY };
  house.setAttribute('transform', `translate(${x} ${y}) scale(${scale})`);
  rooms.forEach((room, i) => {
    room.x = (i % columns) * ROOM.width;
    room.y = Math.floor(i / columns) * ROOM.height;
    room.element.setAttribute('transform', `translate(${room.x} ${room.y})`);
  });
  roof.replaceChildren(
    svg('path', { d: `M${houseWidth * .74} ${-ROOF * .9}h22v${ROOF * .8}h-22z`, fill: '#a5533f' }),
    svg('path', { d: `M-14 2L${houseWidth * .16} ${-ROOF + 6}H${houseWidth * .84}L${houseWidth + 14} 2z`, fill: '#e8604c', stroke: '#c24a38', 'stroke-width': 5, 'stroke-linejoin': 'round' }),
    svg('rect', { x: -5, y: 0, width: houseWidth + 10, height: houseHeight + 6, fill: '#fff6e6' }));
  placeCards();
}

const roof = svg('g');

function placeCards(ms) {
  const step = view.card * 104;
  cards.forEach((card, i) => {
    card.home = { x: innerWidth / 2 + (i - (cards.length - 1) / 2) * step, y: view.trayY, scale: view.card };
    if (card.held || card.flying) return;
    if (ms) card.fly(card.home, ms); else card.set(card.home);
  });
}

function createRoom(id) {
  const { wall, floor, picture } = plans[id];
  const inside = svg('g');
  inside.innerHTML = picture;
  const things = svg('g');
  const slots = Object.keys(plans[id].spots).map((name) => svg('g', { 'data-name': name }));
  things.append(...slots);
  const dark = svg('rect', { class: 'dark', width: 200, height: 150, fill: '#1d2450', opacity: .5, 'pointer-events': 'none' });
  const element = svg('g', { class: 'room', role: 'button', 'aria-label': categories[id].title },
    svg('rect', { width: 200, height: 150, fill: wall }),
    svg('rect', { y: 122, width: 200, height: 28, fill: floor }),
    inside, things,
    svg('path', { class: 'glow', d: 'M100 12L176 150H24z', fill: '#fff3b0', 'fill-opacity': .28, 'pointer-events': 'none' }),
    dark,
    svg('path', { d: 'M100 0v7', stroke: '#3a3042', 'stroke-width': 3 }),
    svg('path', { class: 'bulb', d: 'M88 16q2-11 12-11t12 11z', fill: '#8b8fa8' }),
    svg('rect', { width: 200, height: 150, fill: 'none', stroke: '#fff6e6', 'stroke-width': 7, 'pointer-events': 'none' }));
  const room = { id, element, slots, missing: slots.length };
  element.addEventListener('pointerdown', () => say(categories[id].title));
  return room;
}

function dealCards() {
  while (cards.length < VISIBLE && queue.length) {
    const item = queue.shift();
    const card = createCard(item);
    tray.append(card.element);
    card.set({ x: innerWidth + 100, y: view.trayY, scale: view.card });
    draggable(card, {
      enabled: () => !busy && !card.flying,
      grab() { tray.append(card.element); say(item.name); },
      async drop(moved, x, y) {
        const room = moved && roomAt(x, y);
        if (room) return put(card, room);
        playSound('tap');
        card.fly(card.home, 250);
      },
    });
    cards.push(card);
  }
  placeCards(350);
}

function roomAt(x, y) {
  const hx = (x - view.x) / view.scale;
  const hy = (y - view.y) / view.scale;
  return rooms.find((r) => hx >= r.x && hx <= r.x + ROOM.width && hy >= r.y && hy <= r.y + ROOM.height);
}

async function put(card, room) {
  const { item } = card;
  card.flying = true;
  if (item.category !== room.id) {
    playSound('boing');
    say(`${item.name} sem nepatří.`);
    const { x } = card;
    await tween(450, (p) => card.set({ x: x + Math.sin(p * Math.PI * 5) * 12 }));
    await card.fly(card.home, 450, innerHeight * .06);
    card.flying = false;
    return;
  }
  const [sx, sy, size] = plans[room.id].spots[item.name];
  cards = cards.filter((c) => c !== card);
  dealCards();
  // Papírek zmizí a samotná věc přiletí na své místo.
  card.element.querySelector('rect').setAttribute('visibility', 'hidden');
  playSound('whoosh');
  await card.fly({ x: view.x + (room.x + sx) * view.scale, y: view.y + (room.y + sy) * view.scale, scale: (size / 70) * view.scale }, 450, innerHeight * .05);
  card.element.remove();
  const picture = svg('image', { href: item.src, x: -size / 2, y: -size / 2, width: size, height: size });
  const thing = svg('g', { class: 'placed', transform: `translate(${sx} ${sy})` }, picture);
  room.slots.find((s) => s.dataset.name === item.name).replaceChildren(thing);
  thing.addEventListener('pointerdown', (event) => {
    event.stopPropagation();
    playSound(SOUNDS[item.name] ?? 'tap');
    wiggle(picture);
    setTimeout(() => say(item.name), 500);
  });
  playSound('good');
  wiggle(picture);
  room.missing--;
  if (!room.missing) await light(room);
  if (rooms.every((r) => !r.missing)) finish();
}

const wiggle = (picture) => picture.animate(
  ['none', 'scale(1.25) rotate(-8deg)', 'scale(1.2) rotate(8deg)', 'scale(1.1) rotate(-4deg)', 'none'].map((transform) => ({ transform })), 600);

async function light(room) {
  await wait(350);
  room.element.classList.add('lit');
  playSound('light');
  throwStars([view.x + (room.x + 100) * view.scale, view.y + (room.y + 75) * view.scale], 20);
  for (const slot of room.slots) {
    wiggle(slot.querySelector('image'));
    await wait(200);
  }
  await wait(700);
}

async function finish() {
  if (busy) return;
  busy = true;
  document.body.classList.add('day');
  say('Celý domeček svítí!');
  await celebrate();
  // Hrát si s domečkem jde, dokud dítě nezačne znovu.
  const again = document.createElement('button');
  again.id = 'again';
  again.type = 'button';
  again.setAttribute('aria-label', 'Hrát znovu');
  again.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5l11 7-11 7z"/></svg>';
  again.addEventListener('click', () => { playSound('tap'); again.remove(); startRound(); });
  document.body.append(again);
}

function startRound() {
  document.body.classList.remove('day');
  rooms = ids.map(createRoom);
  house.replaceChildren(roof, ...rooms.map((r) => r.element));
  tray.replaceChildren();
  cards = [];
  // Míchá se po čtveřicích, aby dole neležely věci jen z jednoho pokoje.
  const piles = ids.map((id) => shuffle(categories[id].items));
  queue = piles[0].flatMap((_, i) => shuffle(piles.map((pile) => pile[i])));
  layout();
  dealCards();
  busy = false;
}

const introduce = () => say('Kam to patří? Dej každou věc do správného pokoje.');

addEventListener('resize', () => { layout(); setTimeout(layout, 700); }); // podruhé kvůli kartičkám, které zrovna letěly
layout();
ids = await chooseSet(SETS, { repeat: () => { introduce(); } });
startRound();
introduce();
