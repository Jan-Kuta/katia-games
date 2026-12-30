// Hladové příšerky: každá jí něco jiného. Správné sousto spolkne a odříhne si bubliny, špatné vyplivne.
import { celebrate, random, setupGame, svg } from '../../shared/game.js';
import { playSound, say } from '../../shared/sound.js';
import { categories, COMMON_SETS } from '../../shared/cards.js';
import { chooseSet, createCard, deal, draggable, sprite, tween, wait } from '../../shared/sorting.js';
import { createMonster, MONSTER } from './monster.js';
import { createPaintedMonster } from './malovane.js';

const SETS = [['ovoce', 'zelenina'], ['zelenina', 'sladkosti'], ['jidlo', 'piti'], ['jidlo', 'hracky'], 
  ['doprava', 'ovoce'], ['nadobi', 'umyvarna'], ['uklid', 'priroda'], ...COMMON_SETS];
const CARDS = 6;
// Vzhled příšerek, první je výchozí.
const STYLES = {
  malovane: { title: 'Malované příšerky', names: ['Modrá', 'Fialová'], create: createPaintedMonster },
  kreslene: { title: 'Kreslené příšerky', names: ['Modrá', 'Zelená'], create: createMonster },
};
const STYLE_KEY = 'katia-games:priserky:style';
const BUBBLE_COLORS = ['#ff9ebd', '#8fd9ff', '#ffe37a', '#b9f09a', '#d3b8ff'];

setupGame();
const root = document.querySelector('#scene');
const ground = svg('rect', { fill: '#b9e6a4' });
const stage = svg('g');
const table = svg('g');
const air = svg('g');
root.append(ground, stage, table, air);

let ids;
let style = Object.keys(STYLES)[0];
let monsters = [];
let queue = [];
let card; // kartička na tahu
let busy = true;
let bubbles = [];
let lastPop = -1000;
let view = {};

function layout() {
  const width = innerWidth;
  const height = innerHeight;
  root.setAttribute('viewBox', `0 0 ${width} ${height}`);
  const wide = width > height;
  const tall = MONSTER.bottom - MONSTER.top;
  const scale = wide
    ? Math.min((height - 70) / tall, (width * .36) / MONSTER.width)
    : Math.min((width / 2 - 4) / MONSTER.width, (height * .5) / tall);
  const base = height - Math.max(8, (height - tall * scale - (wide ? 70 : height * .42)) * .5);
  ground.setAttribute('width', width);
  ground.setAttribute('height', height);
  ground.setAttribute('y', base - 34 * scale);
  monsters.forEach((m, i) => m.sprite.set({ x: width * (wide ? [.2, .8] : [.26, .74])[i], y: base - MONSTER.bottom * scale, scale }));
  const top = base - tall * scale;
  view = {
    scale,
    clear: 0,
    x: width / 2,
    y: wide ? height * .42 : 84 + (top - 84) * .46,
    card: Math.min(wide ? width * .24 : width * .6, (wide ? height * .42 : top - 110) * 1.15, 300) / 100,
  };
  view.clear = Math.min(top, view.y - view.card * 40);
  if (card && !card.held) card.set({ x: view.x, y: view.y, scale: view.card });
  showQueue();
}

/** Tečky pod kartičkou: kolik soust ještě zbývá. */
const dots = svg('g');
table.append(dots);
function showQueue() {
  const left = queue.length + (card ? 1 : 0);
  dots.replaceChildren(...(ids ? Array.from({ length: CARDS }, (_, i) => svg('circle', {
    cx: view.x + (i - (CARDS - 1) / 2) * 24, cy: view.y + view.card * 40 + 22, r: 8,
    fill: i < CARDS - left ? '#6cc551' : '#fff', stroke: '#3a3042', 'stroke-width': 2,
  })) : []));
}

const mouthOf = (m) => ({ x: m.sprite.x, y: m.sprite.y + m.mouthY * m.sprite.scale });

function lookAt(x, y) {
  for (const m of monsters) {
    const dx = x - m.sprite.x;
    const dy = y - m.sprite.y + 60 * m.sprite.scale;
    const distance = Math.max(1, Math.hypot(dx, dy));
    m.state.look = [dx / distance, dy / distance];
  }
}

const isNear = (m, x, y) => Math.abs(x - m.sprite.x) < 125 * m.sprite.scale && y > m.sprite.y - 170 * m.sprite.scale;

function introduce() {
  return say(ids.map((id, i) => {
    const { friend, want } = categories[id];
    return `${STYLES[style].names[i]} příšerka ${friend ? `se kamarádí s ${friend}` : `jí ${want}`}.`;
  }).join(' '));
}

async function nextCard() {
  const item = queue.shift();
  if (!item) return finish();
  card = createCard(item);
  table.append(card.element);
  const current = card;
  draggable(card, {
    enabled: () => !busy,
    carry: () => Math.min(view.card, view.scale * 1.05),
    grab: () => say(item.name),
    move(x, y) {
      lookAt(current.x, current.y);
      // Příšerka otevírá pusu, když se k ní jídlo blíží.
      for (const m of monsters) m.target = isNear(m, x, y) && !categories[item.category].friend ? .7 : 0;
    },
    async drop(moved, x, y) {
      for (const m of monsters) m.target = undefined;
      const monster = moved && monsters.find((m) => isNear(m, x, y));
      if (monster) return feed(monster);
      for (const m of monsters) m.state.open = 0;
      busy = true;
      await current.fly({ x: view.x, y: view.y, scale: view.card }, 250);
      busy = false;
    },
  });
  card.set({ x: view.x, y: -100, scale: view.card });
  lookAt(view.x, view.y);
  showQueue();
  await card.fly({ y: view.y }, 450);
  busy = false;
  say(item.name);
}

const chew = (m, times) => tween(times * 260, (p) => {
  const bite = Math.abs(Math.sin(p * Math.PI * times));
  m.state.open = bite * .3;
  m.state.squash = -bite * .05;
});

async function feed(m) {
  if (busy) return;
  if (categories[card.item.category].friend) return hug(m);
  busy = true;
  const eaten = card;
  const mouth = mouthOf(m);
  const from = m.state.open;
  playSound('whoosh');
  await Promise.all([
    tween(260, (p) => { m.state.open = from + (1 - from) * p; }),
    eaten.fly({ x: mouth.x, y: mouth.y + 10, scale: m.sprite.scale * .75 }, 380),
  ]);
  await eaten.fly({ scale: .05, y: mouth.y + 40 * m.sprite.scale }, 220);
  eaten.element.setAttribute('visibility', 'hidden');
  playSound('chew');

  if (eaten.item.category !== m.id) {
    await chew(m, 2);
    m.disgusted(true);
    m.state.look = [0, 1];
    say('Fuj! To nejím!');
    await tween(650, (p) => { m.state.tilt = Math.sin(p * Math.PI * 5) * 7; });
    m.disgusted(false);
    m.state.open = .9;
    playSound('spit');
    eaten.element.setAttribute('visibility', 'visible');
    eaten.angle = m === monsters[0] ? -360 : 360;
    await eaten.fly({ x: view.x, y: view.y, scale: view.card, angle: 0 }, 650, innerHeight * .12);
    m.state.open = 0;
    lookAt(view.x, view.y);
    busy = false;
    return;
  }

  card = undefined;
  eaten.element.remove();
  showQueue();
  await chew(m, 3);
  const fat = m.state.fat;
  m.happy(true);
  await tween(300, (p) => {
    m.state.fat = fat + p * (2 / CARDS);
    m.state.squash = Math.sin(p * Math.PI) * .07;
  });
  if (Math.random() < .6) await burp(m, 6);
  else {
    playSound('laugh');
    blow(m, 3);
    await tween(800, (p) => {
      m.state.open = .35 + Math.abs(Math.sin(p * 19)) * .25;
      m.state.squash = Math.sin(p * 38) * .03;
    });
    m.state.open = 0;
  }
  m.happy(false);
  nextCard();
}

/** Děti se nejedí: příšerka se s kamarádem pomazlí a on vesele odskáče. */
async function hug(m) {
  busy = true;
  const guest = card;
  const scale = m.sprite.scale * .95;
  playSound('whoosh');
  await guest.fly({ x: m.sprite.x, y: m.sprite.y + 70 * m.sprite.scale, scale }, 450, 30);
  if (guest.item.category !== m.id) {
    playSound('boing');
    say(`Já se kamarádím s ${categories[m.id].friend}.`);
    await tween(650, (p) => { m.state.tilt = Math.sin(p * Math.PI * 5) * 5; });
    await guest.fly({ x: view.x, y: view.y, scale: view.card }, 550, innerHeight * .08);
    lookAt(view.x, view.y);
    busy = false;
    return;
  }
  card = undefined;
  showQueue();
  m.happy(true);
  playSound('laugh');
  blow(m, 4);
  await tween(1100, (p) => {
    const swing = Math.sin(p * Math.PI * 4);
    m.state.tilt = swing * 5;
    guest.set({ angle: swing * 9, scale: scale * (1 + Math.abs(swing) * .06) });
  });
  m.state.tilt = 0;
  await guest.fly({ y: -120, angle: 0 }, 600);
  guest.element.remove();
  m.happy(false);
  nextCard();
}

async function burp(m, count) {
  playSound('burp');
  blow(m, count);
  await tween(780, (p) => {
    m.state.open = Math.sin(p * Math.PI) * .85;
    m.state.squash = Math.sin(p * 60) * .02;
  });
  m.state.open = 0;
}

/** Klepnutí těsně vedle bubliny nebo hned po prasknutí patřilo bublině, ne příšerce. */
const aimedAtBubble = ({ clientX, clientY }) => performance.now() - lastPop < 500
  || bubbles.some((b) => b.delay <= 0 && Math.hypot(b.x - clientX, b.y - clientY) < b.r + 60);

/** Bubliny z pusy rychle vyletí nad příšerky, tam zpomalí a dají se prásknout. */
function blow(m, count) {
  const { x, y } = mouthOf(m);
  for (let i = 0; i < count; i++) {
    const r = random(24, 44) * Math.max(.8, Math.min(1.5, view.scale));
    const color = BUBBLE_COLORS[Math.floor(random(0, BUBBLE_COLORS.length))];
    const element = svg('g', { class: 'bubble' },
      svg('circle', { r: r + 12, fill: 'transparent' }),
      svg('circle', { r, fill: color, 'fill-opacity': .45, stroke: color, 'stroke-width': 3 }),
      svg('path', { d: `M${-r * .6} ${-r * .15}Q${-r * .5} ${-r * .6} ${-r * .1} ${-r * .65}`, fill: 'none', stroke: '#fff', 'stroke-width': r * .16, 'stroke-linecap': 'round' }));
    const bubble = Object.assign(sprite(element, { x, y, scale: .1 }), {
      r, delay: i * random(.03, .1), age: 0, vx: random(-130, 130), vy: random(-260, -160), phase: random(0, 6),
    });
    element.addEventListener('pointerdown', () => pop(bubble));
    air.append(element);
    bubbles.push(bubble);
  }
}

function pop(bubble) {
  if (!bubbles.includes(bubble)) return;
  bubbles = bubbles.filter((b) => b !== bubble);
  lastPop = performance.now();
  playSound('pop');
  const drops = Array.from({ length: 8 }, (_, i) => svg('circle', { cx: Math.cos(i * .785) * bubble.r, cy: Math.sin(i * .785) * bubble.r, r: 6, fill: BUBBLE_COLORS[i % 5] }));
  const burst = svg('g', {}, ...drops);
  bubble.element.replaceChildren(burst);
  burst.animate([{ transform: 'scale(.6)', opacity: 1 }, { transform: 'scale(1.6)', opacity: 0 }], { duration: 320, fill: 'forwards' })
    .finished.then(() => bubble.element.remove());
}

async function finish() {
  // Společné říhnutí na závěr, dohromady šest bublin.
  await wait(300);
  for (const m of monsters) m.happy(true);
  await Promise.all(monsters.map((m) => burp(m, 3)));
  await tween(900, (p) => { for (const m of monsters) m.state.fat = (1 - p) * m.state.fat; });
  const until = performance.now() + 12000;
  while (bubbles.length && performance.now() < until) await wait(150);
  await celebrate();
  for (const m of monsters) m.happy(false);
  startRound();
}

function startRound() {
  queue = deal(ids, CARDS, (item) => !item.animal); // příšerky nejedí zvířátka
  for (const m of monsters) m.state.fat = 0;
  nextCard();
}

let last = performance.now();
requestAnimationFrame(function frame(now) {
  const dt = Math.min(.05, Math.max(0, now - last) / 1000);
  last = now;
  for (const m of monsters) {
    if (m.target !== undefined) m.state.open += (m.target - m.state.open) * Math.min(1, dt * 12);
    m.draw(now / 1000);
  }
  for (const b of bubbles) {
    b.delay -= dt;
    if (b.delay > 0) continue;
    b.age += dt;
    b.vx *= 1 - dt * .9;
    // Před příšerkou ani kartičkou se nezdržují, pomalu plavou až nad nimi.
    b.vy += (b.y > view.clear ? -innerHeight * 1.1 - b.vy : -65 - b.vy) * dt * 7;
    b.x = Math.max(b.r, Math.min(innerWidth - b.r, b.x + (b.vx + Math.sin(b.age * 2 + b.phase) * 22) * dt));
    b.y += b.vy * dt;
    b.scale = Math.min(1, b.age * 3 + .1);
    b.show();
    if (b.y < -60) { b.element.remove(); b.gone = true; }
  }
  bubbles = bubbles.filter((b) => !b.gone);
  requestAnimationFrame(frame);
});
addEventListener('resize', () => { layout(); setTimeout(layout, 700); }); // podruhé kvůli kartičkám, které zrovna letěly
layout();

/** Výběr vzhledu příšerek na úvodní obrazovce. */
function createStylePicker() {
  try {
    const saved = localStorage.getItem(STYLE_KEY);
    if (Object.hasOwn(STYLES, saved)) style = saved;
  } catch { /* úložiště je zakázané */ }
  const picker = document.createElement('div');
  picker.id = 'style';
  picker.setAttribute('role', 'radiogroup');
  picker.setAttribute('aria-label', 'Vzhled příšerek');
  picker.append(...Object.entries(STYLES).map(([id, { title, create }]) => {
    const input = Object.assign(document.createElement('input'), { type: 'radio', name: 'style', value: id, checked: id === style });
    input.setAttribute('aria-label', title);
    input.addEventListener('change', () => {
      style = id;
      playSound('tap');
      try { localStorage.setItem(STYLE_KEY, id); } catch { /* úložiště je zakázané */ }
    });
    const label = document.createElement('label');
    label.append(input, svg('svg', { viewBox: '-120 -168 460 308', 'aria-hidden': 'true' }, ...[0, 1].map((i) => {
      const monster = create(i, []);
      monster.draw(0);
      return svg('g', { transform: `translate(${i * 220} 0)` }, monster.element);
    })));
    return label;
  }));
  return picker;
}

const choice = chooseSet(SETS, { repeat: () => { introduce(); } });
document.querySelector('#sorting-start').append(createStylePicker());
ids = await choice;
monsters = ids.map((id, i) => {
  const m = STYLES[style].create(i, categories[id].items.filter((item) => !item.animal).slice(0, 2).map((item) => item.src));
  m.id = id;
  m.sprite = sprite(m.element);
  // Klepnutí na příšerku ji nakrmí, tažení není nutné.
  m.element.addEventListener('pointerdown', (event) => { if (card && !card.held && !aimedAtBubble(event)) feed(m); });
  stage.append(m.element);
  return m;
});
layout();
await Promise.all([introduce(), wait(1200)]);
startRound();
