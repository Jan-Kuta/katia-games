// Šnek: jedna ruka putuje po spirále na ulitě, druhá hledá stejný tvar vedle. Každá ruka dělá něco jiného.
// Na konci spirály se šnek probudí, zatroubí a odjede.
import { shuffle, svg } from '../../shared/game.js';
import { playSound, say } from '../../shared/sound.js';
import { createRounds, wait } from '../../shared/rounds.js';

const SHELL = 140; // poloměr ulity
const SNAIL = { left: -178, right: 250, top: -150, bottom: 172 };
const GROW_AFTER = 2; // po kolika šnecích se přidá
const LENGTHS = [6, 9, 12];
const SHAPES = {
  kolecko: { name: 'žluté kolečko', color: '#ffc928', d: 'M0-34A34 34 0 1 1-.1-34z' },
  srdicko: { name: 'červené srdíčko', color: '#f4525f', d: 'M0 34C-46 4-36-28-16-28-6-28 0-18 0-14 0-18 6-28 16-28 36-28 46 4 0 34z' },
  trojuhelnik: { name: 'modrý trojúhelník', color: '#4aa3ee', d: 'M0-34L36 28H-36z' },
  ctverec: { name: 'zelený čtverec', color: '#5bb548', d: 'M-29-29H29V29H-29z' },
};

let live;
let length;
let wins = 0;
let first = true;
let state; // { path: [tvar], points: [[x, y]], index, choices }
let view = {};
let busy = true;
let finger; // ukazatel, který drží na spirále
let latched = false; // hra jednou rukou: místo stačí ťuknout

const together = () => game.settings.ruce === 'obe';
const hands = () => (game.settings.strana === 'vpravo' ? ['levou', 'pravou'] : ['pravou', 'levou']);
const instruction = () => (together() ? `Drž prst ${hands()[1]} rukou na šnekovi a ${hands()[0]} rukou ťukni na stejný tvar.` : 'Ťukni na tvar na šnekovi a potom na stejný tvar vedle.');

const game = createRounds({
  id: 'snek',
  round: 3,
  options: [
    { key: 'ruce', title: 'Jak hrát', choices: [['obe', 'Obě ruce najednou'], ['jedna', 'Jednou rukou']] },
    { key: 'kolik', title: 'Kolik tvarů na začátek', choices: LENGTHS.map((n) => [String(n), String(n)]) },
    { key: 'strana', title: 'Kde je šnek', choices: [['vpravo', 'Vpravo'], ['vlevo', 'Vlevo']] },
  ],
  buttons: [
    { id: 'repeat', icon: 'speak', text: 'Zopakuj', main: true, click: () => { if (live() && !busy) { say(instruction()); pulse(stations[state.index]); } } },
    { id: 'skip', icon: 'skip', text: 'Jiný', click: () => { playSound('tap'); game.next(); } },
  ],
  begin({ kolik }) {
    length = Number(kolik);
    wins = 0;
    first = true;
  },
  play(isLive) {
    live = isLive;
    finger = undefined;
    latched = false;
    const choices = shuffle(Object.keys(SHAPES)).slice(0, length > LENGTHS[0] ? 4 : 3);
    const path = [];
    while (path.length < length) {
      const next = choices[Math.floor(Math.random() * choices.length)];
      if (next !== path.at(-1) || Math.random() < .2) path.push(next);
    }
    state = { path, points: spiral(length), index: 0, choices };
    busy = false;
    draw();
    snail.animate([{ transform: `translateX(${-2 * view.width / view.scale}px)` }, { transform: 'none' }], { duration: 900, easing: 'ease-out' });
    if (first) say(instruction());
    first = false;
  },
});

const scene = svg('svg', { id: 'scene' });
const board = svg('g');
scene.append(svg('g', { class: 'ground' }), board);
game.board.append(scene);
let snail;
let stations = [];
let links = []; // čáry mezi místy, links[i] vede z místa i na další
let buttons = [];

/** Místa na spirále od okraje ke středu, všude stejně daleko od sebe. */
function spiral(count) {
  const turns = count > 9 ? 2.4 : count > 6 ? 2 : 1.6;
  const outer = SHELL - 26;
  const inner = count > 9 ? 24 : 18;
  const all = Array.from({ length: 600 }, (_, i) => {
    const p = i / 599;
    const angle = Math.PI * .3 + p * turns * Math.PI * 2;
    const r = outer + (inner - outer) * p;
    return [Math.cos(angle) * r, Math.sin(angle) * r];
  });
  const lengths = [0];
  for (let i = 1; i < all.length; i++) lengths.push(lengths[i - 1] + Math.hypot(all[i][0] - all[i - 1][0], all[i][1] - all[i - 1][1]));
  const step = lengths.at(-1) / (count - 1);
  const points = Array.from({ length: count }, (_, i) => all[Math.max(0, lengths.findIndex((l) => l >= i * step - .01))]);
  // Spojnice sousedních míst a šipka uprostřed každé z nich.
  const index = (distance) => { const i = lengths.findIndex((l) => l >= distance - .01); return i < 0 ? all.length - 1 : i; };
  points.links = Array.from({ length: count - 1 }, (_, i) => {
    const middle = index((i + .5) * step + 2);
    const [[x, y], [a, b]] = [all[middle - 3], all[middle]];
    return {
      d: all.slice(index(i * step), index((i + 1) * step) + 1).map(([px, py], k) => `${k ? 'L' : 'M'}${px.toFixed(1)} ${py.toFixed(1)}`).join(''),
      arrow: `translate(${a.toFixed(1)} ${b.toFixed(1)}) rotate(${(Math.atan2(b - y, a - x) * 180 / Math.PI).toFixed(0)})`,
    };
  });
  // Místa se nesmí dotýkat sousedů na spirále ani na vedlejším závitu.
  let near = Infinity;
  points.forEach(([x, y], i) => points.slice(i + 1).forEach(([a, b]) => { near = Math.min(near, Math.hypot(a - x, b - y)); }));
  // Mezi sousedy na spirále musí zbýt místo na spojovací čáru.
  points.radius = Math.min(26, near / 2 - 1, step * .4);
  return points;
}

const shape = (name, scale = 1) => svg('path', { d: SHAPES[name].d, fill: SHAPES[name].color, stroke: SHAPES[name].color, 'stroke-width': 5, 'stroke-linejoin': 'round', transform: `scale(${scale})` });
const line = (d, stroke, width) => svg('path', { d, fill: 'none', stroke, 'stroke-width': width, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });

function drawSnail() {
  const { points, path } = state;
  stations = path.map((name, i) => svg('g', { class: 'station', transform: `translate(${points[i]})` },
    svg('g', { class: 'spot' }, svg('circle', { r: points.radius, fill: '#fff' }), shape(name, points.radius / 58))));
  links = points.links.map(({ d, arrow }) => svg('g', { class: 'link' }, svg('path', { class: 'dashes', d }), svg('path', { class: 'tip', d: 'M-4-5L3 0L-4 5', transform: arrow })));
  const eye = (x, y) => svg('g', { transform: `translate(${x} ${y})` },
    svg('g', { class: 'asleep' }, svg('circle', { r: 15, fill: '#b5d98a' }), line('M-9 0q9 8 18 0', '#3a3042', 4)),
    svg('g', { class: 'awake' }, svg('circle', { r: 16, fill: '#fff', stroke: '#8dbb5c', 'stroke-width': 3 }), svg('circle', { cx: 4, r: 8, fill: '#3a3042' }), svg('circle', { cx: 7, cy: -3, r: 3, fill: '#fff' })));
  return svg('g', { class: 'snail' },
    line('M188 60L176 6M214 60L228 4', '#a5cf76', 11),
    svg('path', { d: 'M-176 166Q-120 128-40 134L110 136Q150 134 158 88 164 48 200 48 240 50 238 96 234 166 150 168H-170q-8 0-6-2z', fill: '#a5cf76' }),
    line('M196 104q14 12 28 0', '#3a3042', 5), svg('circle', { cx: 184, cy: 98, r: 8, fill: '#ff9e9e', opacity: .7 }),
    eye(175, 0), eye(230, -2),
    svg('circle', { r: SHELL, fill: '#f6ead7', stroke: '#e0cba9', 'stroke-width': 5 }), ...links, ...stations);
}

function draw() {
  const width = game.board.clientWidth;
  const height = game.board.clientHeight;
  scene.setAttribute('viewBox', `0 0 ${width} ${height}`);
  const right = game.settings.strana === 'vpravo';
  const wide = width > height * .95;
  const { choices } = state;
  const snailWidth = SNAIL.right - SNAIL.left;
  const snailHeight = SNAIL.bottom - SNAIL.top;
  // Na šířku jsou tvary vedle šneka, na výšku pod ním u ruky, která na ně ťuká.
  const size = wide ? Math.min(height / choices.length - 8, width * .2, 150) : Math.min((width - 8) / choices.length - 8, height * .2, 130);
  const scale = wide ? Math.min((width - size - 30) / snailWidth, height / snailHeight, 2) : Math.min(width / snailWidth, (height - size - 26) / snailHeight);
  const free = wide ? width - size - 20 : width;
  const x = (wide && right ? size + 20 : 0) + (free - snailWidth * scale) / 2 - SNAIL.left * scale;
  const y = (wide ? height : height - size - 20) / 2 - ((SNAIL.top + SNAIL.bottom) / 2) * scale;
  view = { width, height, x, y, scale };
  snail = drawSnail();
  const ground = y + 150 * scale;
  scene.firstChild.replaceChildren(svg('rect', { x: -2000, y: ground, width: 6000, height: 3000, fill: '#9bdc7a' }), svg('rect', { x: -2000, y: ground, width: 6000, height: 8, fill: '#7fc45e' }));
  buttons = choices.map((name, i) => {
    const step = size + 8;
    const at = wide
      ? [right ? size / 2 + 4 : width - size / 2 - 4, height / 2 + (i - (choices.length - 1) / 2) * step]
      : [right ? size / 2 + 4 + i * step : width - size / 2 - 4 - (choices.length - 1 - i) * step, height - size / 2 - 4];
    const button = svg('g', { class: 'shape', role: 'button', 'aria-label': SHAPES[name].name, transform: `translate(${at}) scale(${size / 100})` },
      svg('g', { class: 'spot' }, svg('rect', { x: -50, y: -50, width: 100, height: 100, rx: 24, fill: '#fff' }), shape(name, .95)));
    button.addEventListener('pointerdown', () => choose(name, button));
    return button;
  });
  board.replaceChildren(svg('g', { transform: `translate(${x} ${y}) scale(${scale})` }, snail), ...buttons);
  mark();
}

/** Místo na řadě svítí, hotová jsou vybarvená i s cestou mezi nimi. */
function mark() {
  links.forEach((link, i) => link.classList.toggle('done', i < state.index));
  stations.forEach((station, i) => {
    station.classList.toggle('now', i === state.index);
    station.classList.toggle('done', i < state.index);
    station.classList.toggle('held', i === state.index && (finger !== undefined || latched));
  });
}
const pulse = (element) => element?.querySelector('.spot').animate([{ transform: 'none' }, { transform: 'scale(1.3)' }, { transform: 'none' }, { transform: 'scale(1.3)' }, { transform: 'none' }], 800);

function onSpot(event) {
  const target = state?.points[state.index];
  if (!target) return false;
  const box = scene.getBoundingClientRect();
  const dx = event.clientX - box.x - view.x - target[0] * view.scale;
  const dy = event.clientY - box.y - view.y - target[1] * view.scale;
  return Math.hypot(dx, dy) < Math.max(46, state.points.radius * view.scale * 1.5);
}
scene.addEventListener('pointerdown', (event) => {
  if (busy || !live() || event.target.closest('.shape') || !onSpot(event)) return;
  if (finger === undefined) playSound('tap');
  finger = event.pointerId;
  latched = !together();
  mark();
});
// Prst může po spirále jen klouzat, nemusí se zvedat. Na dalším místě se chytí sám.
let sliding;
addEventListener('pointermove', (event) => {
  if (busy || !together() || (event.pointerType === 'mouse' && !event.buttons)) return;
  if (finger !== undefined && event.pointerId !== finger) return;
  if (finger === undefined && event.pointerId !== sliding) return;
  const on = onSpot(event);
  if (on === (finger !== undefined)) return;
  if (on) playSound('tap');
  finger = on ? event.pointerId : undefined;
  sliding = event.pointerId;
  mark();
});
for (const type of ['pointerup', 'pointercancel']) {
  addEventListener(type, (event) => {
    if (event.pointerId === sliding) sliding = undefined;
    if (event.pointerId !== finger) return;
    finger = undefined;
    if (state) mark();
  });
}

function choose(name, button) {
  if (busy || !live()) return;
  if (finger === undefined && !latched) {
    playSound('oops');
    pulse(stations[state.index]);
    say(together() ? 'Druhá ruka drží prst na šnekovi.' : 'Nejdřív ťukni na šneka.');
    return;
  }
  const wanted = state.path[state.index];
  if (name !== wanted) {
    playSound('laugh');
    button.firstChild.animate([0, -10, 10, -6, 0].map((angle) => ({ transform: `rotate(${angle}deg)` })), 450);
    say(`Hledej ${SHAPES[wanted].name}.`);
    pulse(stations[state.index]);
    return;
  }
  playSound('good');
  button.firstChild.animate([{ transform: 'none' }, { transform: 'scale(1.15)' }, { transform: 'none' }], 250);
  sliding = finger;
  finger = undefined;
  latched = false;
  state.index++;
  mark();
  if (state.index === state.path.length) finish();
}

function finish() {
  busy = true;
  wins++;
  if (wins % GROW_AFTER === 0) length = LENGTHS[Math.min(LENGTHS.indexOf(length) + 1, LENGTHS.length - 1)];
  game.success(async (isLive) => {
    snail.classList.add('up');
    say('Šnek se probudil!');
    await wait(1100);
    if (!isLive()) return;
    playSound('toot');
    const far = (view.width + 400) / view.scale;
    await snail.animate([{ transform: 'none' }, { transform: `translateX(${far * .08}px) scaleX(.94)`, offset: .2 }, { transform: `translateX(${far * .25}px) scaleX(1.05)`, offset: .4 }, { transform: `translateX(${far}px)` }], { duration: 2400, easing: 'ease-in', fill: 'both' }).finished;
  });
}

addEventListener('resize', () => { if (state && !game.board.hidden && !busy) draw(); });
