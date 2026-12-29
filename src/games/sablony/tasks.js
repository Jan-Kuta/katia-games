// Předlohy k šablonám. Čáry se zapisují jako cesty přes body: 'a b c' spojí a–b a b–c.
import { random, shuffle } from '../../shared/game.js';

export const COLORS = { cervena: '#ff5d73', zluta: '#ffd13d', modra: '#4db6e8', zelena: '#6cc551', oranzova: '#ff9a4d', fialova: '#b07be0' };
const pick = (items) => items[Math.floor(Math.random() * items.length)];

/** '0 2 8' → [[0, 2], [2, 8]]; čárka odděluje samostatné cesty. */
const lines = (text) => text.split(',').flatMap((path) => {
  const points = path.trim().split(/\s+/).map(Number);
  return points.slice(1).map((point, i) => [points[i], point]);
});

// ---- Spojování bodů: mřížka 3 × 3, body 0 až 8 po řádcích ----

const GRID = Array.from({ length: 9 }, (_, i) => [i % 3, Math.floor(i / 3)]);
const GRID_SHAPES = {
  lehci: ['0 1 2 5 8 7 6 3 0', '1 6 7 8 1', '0 3 6 7 8', '1 4 7,3 4 5', '0 4 8,2 4 6', '0 1 2 4 6 7 8', '1 5 7 3 1', '0 3 6 7 8 5 2'],
  tezsi: ['0 1 2 5 8 7 6 3 0 4 8,2 4 6', '0 1 2 5 8 7 6 3 0,1 5 7 3 1', '3 1 5 8 7 6 3 4 5', '0 4 2 5 8 4 6 3 0', '0 1 2 5 8 7 6 3 0,1 4 7,3 4 5', '0 1 2 4 6 7 8 4 0', '3 1 5 7 3 4 5,1 4 7'],
};

// ---- Barevné body: šest až sedm bodů jako na kartičce ----

const { cervena, zluta, modra, zelena, oranzova, fialova } = COLORS;
const SPOTS = [[1, 0, zluta], [0, .75, zelena], [2, .75, cervena], [1, 1.5, modra], [0, 2.25, oranzova], [2, 2.25, fialova], [1, 3, '#4a4a5e']];
const SPOT_SHAPES = {
  lehci: ['1 0 2', '1 3 5', '0 1 4 6', '1 3 2', '4 3 2', '0 2 5 6', '4 6 5'],
  tezsi: ['1 0 2 5 6 4 1', '1 3 5,2 3 4', '0 1 3 5 6', '0 2 3 4 6', '1 3 2 5 3 4 1', '1 0 2 3 1,4 6 5', '0 1 4 6 5 2 0,1 3 5'],
};

// ---- Vzorek v řádku: dvě řady bodů, začátek je předkreslený ----
// step = o kolik sloupců se vzorek posune, unit = cesta jednoho dílu, [sloupec, řada]

const ROWS = {
  lehci: [
    { step: 2, count: 4, unit: [[0, 0], [1, 0], [1, 1], [0, 1], [0, 0]] },
    { step: 2, count: 4, unit: [[0, 1], [1, 0], [2, 1]], joined: true },
    { step: 2, count: 4, unit: [[0, 0], [0, 1], [1, 1]] },
    { step: 3, count: 3, unit: [[0, 0], [2, 0], [2, 1], [0, 1], [0, 0]] },
  ],
  tezsi: [
    { step: 2, count: 4, unit: [[0, 0], [0, 1], [1, 1], [1, 0], [2, 0]], joined: true },
    { step: 2, count: 4, unit: [[0, 0], [1, 0], [1, 1], [0, 0]] },
    { step: 3, count: 3, unit: [[0, 1], [1, 0], [2, 1], [0, 1]] },
    { step: 3, count: 3, unit: [[0, 0], [2, 1], [2, 0], [0, 1], [0, 0]] },
  ],
};

function rowTask(level) {
  const { step, count: full, unit, joined } = pick(ROWS[level]);
  const count = innerWidth < 500 ? full - 1 : full; // na mobilu by body byly moc u sebe
  const columns = step * count + (joined ? 1 : 0) - (joined ? 0 : step - Math.max(...unit.map(([x]) => x)) - 1);
  const points = Array.from({ length: columns * 2 }, (_, i) => [i % columns, Math.floor(i / columns) * 1.2]);
  const edges = [];
  for (let n = 0; n < count; n++) {
    for (let i = 1; i < unit.length; i++) edges.push([unit[i - 1], unit[i]].map(([x, y]) => y * columns + x + n * step));
  }
  const given = edges.slice(0, unit.length - 1);
  // Body, ke kterým nic nevede, by jen mátly.
  const used = new Set(edges.flat());
  return { points, edges, given, hidden: points.map((_, i) => !used.has(i)) };
}

// ---- Kolečka 3 × 3 ----

const BLACK = '#3a3042';
function circles(level, colorful) {
  const filled = colorful ? (level === 'lehci' ? 4 : 9) : Math.floor(level === 'lehci' ? random(2, 5) : random(5, 8));
  const colors = colorful ? shuffle(Object.values(COLORS)).slice(0, level === 'lehci' ? 3 : 5) : [BLACK];
  const cells = shuffle(Array.from({ length: 9 }, (_, i) => (i < filled ? colors[i % colors.length] : '')));
  return { cells, colors };
}

// ---- Řady: tvary a obloučky ----

export const SHAPES = {
  srdce: 'M50 84C8 56 16 20 36 20q10 0 14 13 4-13 14-13c20 0 28 36-14 64z',
  trojuhelnik: 'M50 16L88 82H12z',
  kolecko: 'M50 14a36 36 0 1 1-.1 0z',
  obdelnik: 'M34 12h32v76H34z',
};
const PATTERNS = { lehci: ['ab', 'aab', 'abb'], tezsi: ['abc', 'abcb', 'aabc', 'aabb'] };
export const ARCS = [0, 90, 180, 270]; // natočení oblouku „U“

function sequence(level) {
  const pattern = pick(PATTERNS[level]);
  const names = shuffle(Object.keys(SHAPES));
  const all = Array.from({ length: Math.max(6, pattern.length * 2 + 1) }, (_, i) => names['abc'.indexOf(pattern[i % pattern.length])]);
  return { items: all, given: pattern.length === 2 ? 4 : pattern.length + (level === 'lehci' ? 1 : 0), choices: shuffle([...new Set(all)]) };
}
function arcs(level) {
  const choices = level === 'lehci' ? pick([[0, 180], [90, 270]]) : ARCS;
  const items = [];
  while (new Set(items).size < choices.length) items.splice(0, 8, ...Array.from({ length: 8 }, () => pick(choices)));
  return { items, given: 0, choices };
}

let last = '';
/** Nesmí přijít dvakrát po sobě stejná předloha. */
function fresh(create) {
  for (let i = 0; ; i++) {
    const task = create();
    const key = JSON.stringify(task);
    if (key !== last || i > 8) { last = key; return task; }
  }
}

export const KINDS = {
  body: { title: 'Spoj body', say: 'Spoj body stejně jako na předloze.', type: 'lines', create: (level) => fresh(() => ({ points: GRID, edges: lines(pick(GRID_SHAPES[level])), given: [] })) },
  radek: { title: 'Vzorek', say: 'Kresli vzorek dál až do konce.', type: 'lines', wide: true, create: (level) => fresh(() => rowTask(level)) },
  barevne: { title: 'Barevné body', say: 'Spoj barevné body stejně jako na předloze.', type: 'lines', create: (level) => fresh(() => ({ points: SPOTS, edges: lines(pick(SPOT_SHAPES[level])), given: [] })) },
  kolecka: { title: 'Kolečka', say: 'Vybarvi kolečka stejně jako na předloze.', type: 'circles', create: (level) => fresh(() => circles(level, false)) },
  barvy: { title: 'Barevná kolečka', say: 'Vyber barvu a vybarvi kolečka stejně jako na předloze.', type: 'circles', create: (level) => fresh(() => circles(level, true)) },
  tvary: { title: 'Co bude dál?', say: 'Co bude dál?', type: 'row', wide: true, create: (level) => fresh(() => sequence(level)) },
  obloucky: { title: 'Obloučky', say: 'Kam se oblouček dívá? Dej do něj správnou tečku.', type: 'row', wide: true, create: (level) => fresh(() => arcs(level)) },
};
