// Raketa: dítě ji postaví v libovolném pořadí z barevných dílů podle předlohy, po paměti nebo podle vzoru.
// Hotová raketa odstartuje a z nebe padají hvězdy, které jde chytat.
import { random, shuffle, svg } from '../../shared/game.js';
import { playSound, say } from '../../shared/sound.js';
import { createRounds, html, wait } from '../../shared/rounds.js';
import { BASE, cloud, engine, nose, NOSE, PART, part, PARTS, slot, star, WIDTH } from './drawings.js';

const NAMES = Object.keys(PARTS);
const MAX = 6;
const GROW_AFTER = 3; // po kolika raketách se přidá
const PATTERNS = { 2: ['ab'], 3: ['abc', 'aab', 'abb'] };
const SAY = { stejne: 'Postav stejnou raketu.', pamet: 'Dobře se dívej a pamatuj si raketu.', vzor: 'Jaký díl bude dál?', chybi: 'Který díl tady chybí?' };

let live;
let size; // počet dílů, u vzoru jeho délka
let wins = 0;
let first = true;
let grown = false;
let last = '';
let state; // { model: [díl odspodu], built: [díl nebo undefined], choices }
let view = {};
let busy = true;
let chosen; // místo, na které dítě samo klepnulo
let peek = 0; // kolikáté ukázání předlohy běží

const mode = () => game.settings.jak;
const byPattern = () => mode() === 'vzor' || mode() === 'chybi';

const game = createRounds({
  id: 'raketa',
  options: [
    { key: 'jak', title: 'Jak hrát', choices: [['stejne', 'Stejná raketa'], ['pamet', 'Po paměti'], ['vzor', 'Co bude dál?'], ['chybi', 'Co chybí?']] },
    { key: 'dilu', title: 'Kolik dílů na začátek', choices: ['2', '3', '4', '5'].map((n) => [n, n]), when: ({ jak }) => jak === 'stejne' || jak === 'pamet' },
  ],
  buttons: [
    { id: 'repeat', icon: 'speak', text: 'Zopakuj', main: true, click: () => { if (live() && !busy) { say(SAY[mode()]); if (mode() === 'pamet') remember(); else hint(); } } },
    { id: 'skip', icon: 'skip', text: 'Jiná', click: () => { playSound('tap'); game.next(); } },
  ],
  begin({ dilu }) {
    size = byPattern() ? 2 : Number(dilu);
    wins = 0;
    first = true;
    grown = false;
  },
  play(isLive) {
    live = isLive;
    busy = false;
    document.body.classList.remove('space');
    layers.air.replaceChildren();
    number.textContent = '';
    do state = createTask(); while (state.model.join() === last);
    last = state.model.join();
    chosen = undefined;
    draw();
    if (first || grown || mode() !== 'stejne') say(`${grown ? (byPattern() ? 'Teď bude vzor delší.' : 'Přidáme díl!') : ''} ${SAY[mode()]}`.trim());
    first = grown = false;
    if (mode() === 'pamet') remember();
  },
});

const scene = svg('svg', { id: 'scene' });
const layers = Object.fromEntries(['ground', 'model', 'own', 'tray', 'air'].map((name) => [name, svg('g', { class: name })]));
scene.append(...Object.values(layers));
const number = html('div', { id: 'number' });
game.board.append(scene, number);

function createTask() {
  const names = shuffle(NAMES);
  if (!byPattern()) {
    const pool = names.slice(0, Math.min(size, 4));
    const model = shuffle(Array.from({ length: size }, (_, i) => pool[i % pool.length]));
    return { model, built: model.map(() => undefined), choices: shuffle(names.slice(0, pool.length + 1)) };
  }
  const pattern = PATTERNS[size][Math.floor(random(0, PATTERNS[size].length))];
  const model = Array.from({ length: MAX }, (_, i) => names['abc'.indexOf(pattern[i % size])]);
  // Vzor je vždy aspoň jednou celý vidět, doplňuje se až po něm.
  const gaps = mode() === 'vzor' ? model.keys() : shuffle([...model.keys()].slice(size)).slice(0, wins < GROW_AFTER ? 1 : 2);
  const empty = new Set([...gaps].filter((i) => i >= size));
  return { model, built: model.map((name, i) => (empty.has(i) ? undefined : name)), choices: shuffle([...new Set(model)]) };
}

// ---- Kreslení ----

const css = ({ x, y, scale }) => `translate(${x} ${y}) scale(${scale})`;
const levelY = (i) => -BASE - i * PART;

function rocket(parts) {
  const slots = parts.map((name, i) => svg('g', { transform: `translate(0 ${levelY(i)})` }, name ? part(name) : slot()));
  return svg('g', { class: 'rocket' }, svg('g', { class: 'shake' }, engine(), ...slots, svg('g', { transform: `translate(0 ${levelY(parts.length)})` }, nose())));
}
const slotOf = (i) => layers.own.firstChild.firstChild.children[i + 1];

function draw() {
  const width = game.board.clientWidth;
  const height = game.board.clientHeight;
  scene.setAttribute('viewBox', `0 0 ${width} ${height}`);
  const { model, built, choices } = state;
  const two = !byPattern();
  const tray = Math.min(height * .25, 116);
  const tall = BASE + model.length * PART + NOSE + 8;
  const scale = Math.min((height - tray - 16) / tall, (width / (two ? 2 : 1) - 8) / WIDTH, 1.6);
  const pick = Math.min((tray - 14) / PART, width / (choices.length * 116), 1.4);
  const ground = height - tray - 8;
  const middle = Math.min(width * .25, 190 * scale);
  view = { width, height, ground, own: { x: width / 2 + (two ? middle : 0), y: ground, scale }, model: { x: width / 2 - middle, y: ground, scale } };
  layers.ground.replaceChildren(svg('rect', { x: -2000, y: ground, width: 6000, height: 3000, fill: '#8fd070' }), svg('rect', { x: -2000, y: ground, width: 6000, height: 7, fill: '#6fb35c' }),
    svg('rect', { x: -2000, y: ground + 14, width: 6000, height: 3000, fill: '#f0dcb4' }));
  layers.model.replaceChildren(...two ? [rocket(model)] : []);
  layers.model.setAttribute('transform', css(view.model));
  layers.own.replaceChildren(rocket(built));
  layers.own.setAttribute('transform', css(view.own));
  built.forEach((_, i) => slotOf(i).addEventListener('pointerdown', () => {
    if (busy || !live() || state.built[i]) return;
    chosen = i;
    playSound('tap');
    markNext();
  }));
  markNext();
  layers.tray.replaceChildren(...choices.map((name, i) => {
    const home = { x: width / 2 + (i - (choices.length - 1) / 2) * Math.min(width / choices.length, 140 * pick), y: height - 6, scale: pick };
    const item = svg('g', { role: 'button', 'aria-label': `${PARTS[name].name} díl`, transform: css(home) }, svg('rect', { x: -57, y: -PART - 12, width: 114, height: PART + 22, fill: 'transparent' }), part(name));
    drag(item, name, home);
    return item;
  }));
}
const nextFree = () => state.built.indexOf(undefined);
/** Místo, o které teď jde. U stejné rakety žádné nesvítí, dokud si ho dítě nevybere: na pořadí nezáleží. */
const current = () => chosen ?? (mode() === 'stejne' ? -1 : nextFree());
function markNext(over = current()) {
  state.built.forEach((name, i) => slotOf(i).classList.toggle('next', !name && i === over));
}

/** Kam díl patří po klepnutí. U stejné rakety si najde volné místo, kam se hodí. */
function slotFor(name) {
  if (current() >= 0) return current();
  const fitting = state.model.findIndex((part, i) => part === name && !state.built[i]);
  return fitting < 0 ? nextFree() : fitting;
}
/** Volné místo nejblíž puštěnému dílu, mimo raketu žádné. */
function slotAt({ x, y, scale }) {
  const { own } = view;
  if (Math.abs(x - own.x) > WIDTH * .6 * own.scale) return undefined;
  const middle = y - (PART / 2) * scale;
  const distance = (i) => Math.abs(own.y + (levelY(i) - PART / 2) * own.scale - middle);
  return [...state.built.keys()].filter((i) => !state.built[i]).sort((a, b) => distance(a) - distance(b))[0];
}

/** Předloha se ukáže a potom ji zakryje mrak. Klepnutím na mrak se ukáže znovu. */
async function remember() {
  const now = live;
  const mine = ++peek;
  layers.model.querySelector('.cover')?.remove();
  await wait(1800 + state.model.length * 900);
  if (!now() || mine !== peek || !layers.model.firstChild) return;
  const tall = BASE + state.model.length * PART + NOSE;
  const cover = svg('g', { class: 'cover', role: 'button', 'aria-label': 'Ukázat znovu' },
    ...Array.from({ length: Math.ceil(tall / 74) }, (_, i) => svg('g', { transform: `translate(${i % 2 ? 7 : -5} ${-36 - i * 74}) scale(1.25)` }, cloud())));
  cover.addEventListener('pointerdown', () => { if (!busy && now()) { playSound('whoosh'); remember(); } });
  cover.animate([{ opacity: 0 }, { opacity: 1 }], 400);
  layers.model.append(cover);
  say('Teď ji postav.');
}

// ---- Stavění ----

/** Přetažený díl jde na místo, kam ho dítě pustí. Po klepnutí doletí sám, viz slotFor(). */
function drag(element, name, home) {
  let start;
  const place = (event) => ({ ...home, x: home.x + event.clientX - start.x, y: home.y + event.clientY - start.y });
  element.addEventListener('pointerdown', (event) => {
    if (busy || !live()) return;
    start = { x: event.clientX, y: event.clientY };
    element.setPointerCapture(event.pointerId);
    playSound('tap');
  });
  element.addEventListener('pointermove', (event) => {
    if (!start) return;
    const at = place(event);
    element.setAttribute('transform', css(at));
    markNext(slotAt(at));
  });
  const end = (event) => {
    if (!start) return;
    const at = place(event);
    const moved = Math.hypot(at.x - home.x, at.y - home.y) > 14;
    start = undefined;
    element.setAttribute('transform', css(home));
    if (busy || !live()) return;
    markNext();
    if (event.type === 'pointercancel') return;
    if (moved && at.y > view.ground + 30) return; // zůstal dole
    build(name, at, (moved ? slotAt(at) : undefined) ?? slotFor(name));
  };
  element.addEventListener('pointerup', end);
  element.addEventListener('pointercancel', end);
}

async function build(name, from, index) {
  const now = live;
  busy = true;
  playSound('whoosh');
  const { x, y, scale } = view.own;
  const to = { x, y: y + levelY(index) * scale, scale };
  const flyer = svg('g', {}, part(name));
  layers.air.append(flyer);
  const at = (p) => ({ transform: `translate(${p.x}px, ${p.y}px) scale(${p.scale})` });
  await flyer.animate([at(from), at(to)], { duration: 420, easing: 'ease-in-out', fill: 'both' }).finished;
  if (!now()) { flyer.remove(); return; }
  if (name !== state.model[index]) {
    // Omyl je legrace: díl se zatřese a spadne zpátky.
    playSound('boing');
    await flyer.firstChild.animate([{ transform: 'none' }, { transform: 'rotate(-12deg)' }, { transform: 'rotate(12deg)' }, { transform: `translateY(${(view.height - to.y) / scale + 90}px) rotate(80deg)` }], { duration: 750, easing: 'ease-in' }).finished;
    flyer.remove();
    if (!now()) return;
    say(mode() === 'pamet' ? 'Hihi, tam byl jiný. Podívej se ještě jednou.' : 'Hihi, sem patří jiný.');
    busy = false;
    if (mode() === 'pamet') remember(); else hint(index);
    return;
  }
  flyer.remove();
  state.built[index] = name;
  chosen = undefined;
  playSound('good');
  const piece = part(name);
  slotOf(index).replaceChildren(piece);
  piece.animate([{ transform: 'scale(1.12, .8)' }, { transform: 'scale(.95, 1.08)' }, { transform: 'none' }], 300);
  markNext();
  busy = false;
  if (nextFree() < 0) launch();
}

/** Na předloze poskočí díl, o který jde. U vzoru se postupně ukáže celý vzor. */
function hint(index = chosen ?? nextFree()) {
  const jump = (element, delay = 0) => element?.animate([{ transform: 'none' }, { transform: 'scale(1.22)' }, { transform: 'none' }, { transform: 'scale(1.22)' }, { transform: 'none' }], { duration: 900, delay });
  if (byPattern()) state.model.slice(0, size).forEach((_, i) => jump(slotOf(i).firstChild, i * 350));
  else jump(layers.model.firstChild.firstChild.children[index + 1]?.firstChild);
}

// ---- Start ----

function launch() {
  busy = true;
  wins++;
  if (wins % GROW_AFTER === 0 && size < (byPattern() ? 3 : MAX)) {
    size++;
    grown = true;
  }
  peek++;
  layers.model.querySelector('.cover')?.remove();
  game.success(async (isLive) => {
    layers.tray.replaceChildren();
    for (const [digit, word] of [[3, 'Tři'], [2, 'dva'], [1, 'jedna']]) {
      number.textContent = digit;
      number.animate([{ transform: 'scale(.4)', opacity: 0 }, { transform: 'scale(1)', opacity: 1, offset: .3 }, { transform: 'scale(1.2)', opacity: 0 }], { duration: 850, fill: 'forwards' });
      say(word);
      await wait(850);
      if (!isLive()) return;
    }
    number.textContent = '';
    say('Start!');
    playSound('rocket');
    document.body.classList.add('space');
    for (const layer of [layers.model, layers.own]) {
      if (!layer.firstChild) continue;
      layer.firstChild.classList.add('going');
      layer.firstChild.animate([{ transform: 'none' }, { transform: 'translateY(-12px)', offset: .25 }, { transform: `translateY(${-(view.height + 260) / view.own.scale - 200}px)` }], { duration: 2400, easing: 'ease-in', fill: 'both' });
    }
    await wait(2200);
    if (isLive()) await stars(isLive);
  });
}

/** Z nebe se snášejí hvězdy. Kdo chce, chytá je, nic se nestane, když odletí. */
function stars(isLive) {
  say('Chytej hvězdy!');
  const count = 7;
  const scale = Math.max(.8, Math.min(view.width, view.height) / 430);
  const flights = shuffle([...Array(count).keys()]).map((column, i) => new Promise((resolve) => {
    const toy = svg('g', { class: 'star' }, star());
    const flyer = svg('g', {}, toy);
    layers.air.append(flyer);
    const x = ((column + .5) / count) * view.width;
    const fall = flyer.animate([0, .5, 1].map((p, k) => ({ transform: `translate(${x + (k % 2 ? 24 : -10)}px, ${-140 + (view.height + 320) * p}px) scale(${scale}) rotate(${p * 160}deg)` })),
      { duration: random(4200, 5800), delay: i * 260, fill: 'both' });
    fall.finished.then(() => { flyer.remove(); resolve(); }, () => {});
    toy.addEventListener('pointerdown', () => {
      if (toy.dataset.caught) return;
      toy.dataset.caught = 'yes';
      playSound('good');
      fall.pause();
      toy.animate([{ transform: 'scale(1)', opacity: 1 }, { transform: 'scale(2.2) rotate(120deg)', opacity: 0 }], { duration: 380, fill: 'forwards' }).finished.then(() => { flyer.remove(); resolve(); });
    });
  }));
  const gone = (async () => { while (isLive()) await wait(200); })(); // rodič odešel na nastavení
  return Promise.race([Promise.all(flights), wait(8500), gone]).then(() => { layers.air.replaceChildren(); });
}

addEventListener('resize', () => { if (state && !game.board.hidden && !busy) { draw(); if (mode() === 'pamet') remember(); } });
