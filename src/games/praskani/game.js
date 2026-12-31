// Práskací třídění: „Práskni ovoce!“ Správný balónek praskne, špatný se jen zachichotá a odskočí.
import { celebrate, random, setupGame, shuffle, svg } from '../../shared/game.js';
import { playSound, say } from '../../shared/sound.js';
import { categories, COLOR_CHOICE, COMMON_SETS } from '../../shared/cards.js';
import { chooseSet, createCard, sprite, tween, wait } from '../../shared/sorting.js';

const SETS = [['ovoce', 'zelenina'], ['les', 'farma'], ['jidlo', 'hracky'], ['more', 'savana'], ['piti', 'sladkosti'], ['ptaci', 'savana'],
  ['doprava', 'broucci'], ['priroda', 'nabytek'], ['broucci', 'farma'], 
  ...COMMON_SETS.filter((ids) => !COLOR_CHOICE.ids.includes(ids[0]))]; // barvy si dítě nebo rodič vybere samo
const MAX_GOAL = 6;
const COLORS = ['#ff5d73', '#ff9f43', '#ffd54a', '#6cc551', '#4db6e8', '#b07be0'];

setupGame();
const root = document.querySelector('#scene');
const task = document.querySelector('#task');
const hills = svg('g');
const shelf = svg('g'); // políčka na posbírané obrázky
const sky = svg('g');
const falling = svg('g');
root.append(hills, shelf, sky, falling);

let ids;
let target; // co se má praskat
let balloons = [];
let collected = [];
let goal = MAX_GOAL; // malá kategorie má míň políček, aby na výhru stačily obrázky
let found = 0;
let playing = false;
let nextBalloon = 0;
let piles = {};
let view = {};

function layout() {
  const width = innerWidth;
  const height = innerHeight;
  root.setAttribute('viewBox', `0 0 ${width} ${height}`);
  const step = Math.min((width - 12) / goal, 130);
  const size = (step * .92) / 100;
  view = { step, size, y: height - size * 40 - 12, balloon: Math.max(.9, Math.min(1.7, Math.min(width, height) / 430)) };
  hills.replaceChildren(
    svg('ellipse', { cx: width * .25, cy: height + 20, rx: width * .6, ry: size * 80 + 70, fill: '#9bdc7a' }),
    svg('ellipse', { cx: width * .85, cy: height + 30, rx: width * .55, ry: size * 80 + 60, fill: '#7fcb5e' }));
  shelf.replaceChildren(...(ids ? Array.from({ length: goal }, (_, i) => svg('rect', {
    x: slotX(i) - size * 50, y: view.y - size * 40, width: size * 100, height: size * 80, rx: size * 10, fill: '#fff', opacity: .45,
  })) : []));
  collected.forEach((card, i) => { if (!card.flying) card.set({ x: slotX(i), y: view.y, scale: size }); });
}
const slotX = (i) => innerWidth / 2 + (i - (goal - 1) / 2) * view.step;

/** Další obrázek z kategorie, který zrovna neletí a není posbíraný. Když žádný není, vrátí undefined. */
function draw(id) {
  const isFree = (item) => !balloons.some((b) => b.item === item) && !collected.some((c) => c.item === item);
  if (!piles[id]?.some(isFree)) piles[id] = shuffle(categories[id].items);
  const index = piles[id].findIndex(isFree);
  return index < 0 ? undefined : piles[id].splice(index, 1)[0];
}

function addBalloon() {
  const wanted = balloons.filter((b) => b.item.category === target).length;
  const others = ids.filter((id) => id !== target);
  const id = wanted < 2 || Math.random() < .45 ? target : others[Math.floor(random(0, others.length))];
  const item = draw(id) ?? draw(others[0]);
  if (!item) return;
  const color = COLORS[Math.floor(random(0, COLORS.length))];
  const card = createCard(item);
  card.set({ y: -4, scale: .88 });
  const body = svg('g', {},
    svg('path', { d: 'M0 74q12 22 0 44t0 34', fill: 'none', stroke: '#6b5d52', 'stroke-width': 2 }),
    svg('path', { d: 'M0 66l-10 15h20z', fill: color }),
    svg('ellipse', { rx: 62, ry: 70, fill: color }),
    svg('ellipse', { cx: -26, cy: -48, rx: 9, ry: 13, fill: '#fff', opacity: .55, transform: 'rotate(35 -26 -48)' }),
    card.element);
  const element = svg('g', { class: 'balloon' }, svg('ellipse', { rx: 72, ry: 80, fill: 'transparent' }), body);
  const margin = 72 * view.balloon;
  // Z několika náhodných míst vyhraje to nejdál od ostatních balónků.
  const place = Array.from({ length: 6 }, () => random(margin, innerWidth - margin))
    .map((x) => ({ x, gap: Math.min(...balloons.map((b) => Math.hypot(b.baseX - x, b.y - innerHeight - 90)), 9999) }))
    .sort((a, b) => b.gap - a.gap)[0].x;
  const balloon = Object.assign(sprite(element, { x: place, y: innerHeight + 90 * view.balloon, scale: view.balloon }), {
    item, card, color, body, baseX: place, push: 0, speed: random(68, 105) * Math.max(.8, innerHeight / 800), phase: random(0, 6),
  });
  element.addEventListener('pointerdown', () => touch(balloon));
  balloons.push(balloon);
  sky.append(element);
}

function touch(balloon) {
  if (!playing || balloon.done) return;
  if (balloon.item.category === target) return burst(balloon);
  // Špatný balónek nepraskne, jen se zachichotá a odskočí.
  playSound('laugh');
  say(`Ne, ne. To je ${balloon.item.name}.`);
  balloon.push = (balloon.x < innerWidth / 2 ? 1 : -1) * 150;
  balloon.body.animate(['none', 'scale(1.25, .75)', 'scale(.8, 1.2) rotate(-12deg)', 'scale(1.12, .9) rotate(12deg)', 'none'].map((transform) => ({ transform })), 800);
}

async function burst(balloon) {
  balloon.done = true;
  balloons = balloons.filter((b) => b !== balloon);
  playSound('pop');
  const { x, y, color, item } = balloon;
  const pieces = svg('g', {}, ...Array.from({ length: 12 }, (_, i) => svg('circle', { cx: Math.cos(i * .524) * 58, cy: Math.sin(i * .524) * 58, r: 10, fill: color })));
  balloon.element.replaceChildren(pieces);
  pieces.animate([{ transform: 'scale(.5)', opacity: 1 }, { transform: 'scale(1.8)', opacity: 0 }], { duration: 400, easing: 'ease-out', fill: 'forwards' })
    .finished.then(() => balloon.element.remove());

  const index = found++;
  const done = found === goal;
  if (done) playing = false;
  const card = createCard(item);
  falling.append(card.element);
  collected.push(card);
  card.flying = true;
  card.set({ x, y, scale: view.balloon * .88 });
  say(item.name);
  if (item.animal || categories[item.category].friend) await parachute(card, index);
  else await card.fly({ x: slotX(index), y: view.y, scale: view.size, angle: 360 }, 750, 60);
  card.flying = false;
  card.set({ x: slotX(index), y: view.y, scale: view.size, angle: 0 });
  playSound('tap');
  if (done) finish();
}

/** Zvířátko nebo dítě se snese na padáčku. */
async function parachute(card, index) {
  const canopy = svg('g', {},
    svg('path', { d: 'M-56-88L-30-38M0-92V-40M56-88L30-38', fill: 'none', stroke: '#6b5d52', 'stroke-width': 2 }),
    svg('path', { d: 'M-62-86Q-58-150 0-150T62-86Q46-98 31-88 16-100 0-90-16-100-31-88-46-98-62-86z', fill: '#ff7f9f' }),
    svg('path', { d: 'M-31-88Q-26-142 0-150 26-142 31-88 16-100 0-90-16-100-31-88z', fill: '#fff' }));
  card.element.prepend(canopy);
  const from = { x: card.x, y: card.y, scale: card.scale };
  await tween(1500, (p) => card.set({
    x: from.x + (slotX(index) - from.x) * p + Math.sin(p * Math.PI * 3) * 26 * (1 - p),
    y: from.y + (view.y - from.y) * p,
    scale: from.scale + (view.size - from.scale) * p,
    angle: Math.sin(p * Math.PI * 4) * 12 * (1 - p),
  }));
  canopy.remove();
}

async function finish() {
  // Zbylé balónky vesele odletí.
  for (const b of balloons) b.speed = 520;
  tween(1500, (p) => { for (const card of collected) card.set({ y: view.y - Math.abs(Math.sin(p * Math.PI * 3)) * 22 }); });
  await celebrate();
  falling.replaceChildren();
  startRound();
}

// Děti se nepráskají, praskají jen jejich balónky.
const order = () => `Práskni ${categories[target].friend ? `balónky s ${categories[target].friend}` : categories[target].want}!`;

function introduce() {
  return say(order());
}

async function startRound() {
  // Příště se praská ta druhá kategorie.
  target = target ? ids[(ids.indexOf(target) + 1) % ids.length] : ids[0];
  goal = Math.min(MAX_GOAL, categories[target].items.length);
  collected = [];
  found = 0;
  task.textContent = order();
  task.hidden = false;
  layout();
  playing = true;
  await Promise.all([introduce(), wait(300)]);
}
task.addEventListener('click', introduce);

let last = performance.now();
requestAnimationFrame(function frame(now) {
  const dt = Math.min(.05, Math.max(0, now - last) / 1000);
  last = now;
  nextBalloon -= dt;
  if (playing && nextBalloon <= 0 && balloons.length < (innerWidth > 700 ? 8 : 5)) {
    addBalloon();
    nextBalloon = random(.7, 1.3);
  }
  for (const b of balloons) {
    b.y -= b.speed * dt;
    b.baseX = Math.max(70, Math.min(innerWidth - 70, b.baseX + b.push * dt));
    b.push *= 1 - dt * 2;
    b.set({ x: b.baseX + Math.sin(now / 900 + b.phase) * 12 });
    if (b.y < -160 * b.scale) { b.element.remove(); b.done = true; }
  }
  balloons = balloons.filter((b) => !b.done);
  requestAnimationFrame(frame);
});
addEventListener('resize', () => { layout(); setTimeout(layout, 700); }); // podruhé kvůli kartičkám, které zrovna letěly
layout();
ids = await chooseSet(SETS, { pair: COLOR_CHOICE, repeat: () => { introduce(); } });
startRound();
