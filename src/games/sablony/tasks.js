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

// ---- Barevné body: sedm míst na kartičce, vidět je jen tolik bodů, kolik se jich spojuje ----

const SPOTS = [[1, 0], [0, .75], [2, .75], [1, 1.5], [0, 2.25], [2, 2.25], [1, 3]];

const side = ([ax, ay], [bx, by], [px, py]) => Math.sign((bx - ax) * (py - ay) - (by - ay) * (px - ax));
const between = (a, b, p) => side(a, b, p) === 0 && Math.min(a[0], b[0]) <= p[0] && p[0] <= Math.max(a[0], b[0]) && Math.min(a[1], b[1]) <= p[1] && p[1] <= Math.max(a[1], b[1]);
const crosses = ([a, b], [c, d]) => side(a, b, c) * side(a, b, d) < 0 && side(c, d, a) * side(c, d, b) < 0;

/** Jedna cesta přes count bodů. Čára nevede přes cizí bod a do čtyř bodů se nekříží. */
function spotTask(count) {
  for (;;) {
    const spots = shuffle(SPOTS).slice(0, count);
    const segments = spots.slice(1).map((spot, i) => [spots[i], spot]);
    if (segments.some(([a, b]) => spots.some((p) => p !== a && p !== b && between(a, b, p)))) continue;
    if (count <= 4 && segments.some((s, i) => segments.slice(i + 1).some((other) => crosses(s, other)))) continue;
    const colors = shuffle([...Object.values(COLORS), '#4a4a5e']);
    return { points: spots.map((spot, i) => [...spot, colors[i]]), edges: segments.map((_, i) => [i, i + 1]), given: [], size: [2, 3] };
  }
}

// ---- Vzorek: předloha nahoře a pod ní několik stejných řádků k opakování ----
// Cesta přes dvě řady bodů, [sloupec, řada].

const ROWS = {
  lehci: [
    [[0, 0], [1, 0], [1, 1], [0, 1], [0, 0]],
    [[0, 1], [1, 0], [2, 1]],
    [[0, 0], [1, 1], [2, 0]],
    [[0, 0], [0, 1], [1, 1]],
    [[0, 0], [2, 0], [2, 1], [0, 1], [0, 0]],
    [[0, 0], [1, 0], [1, 1], [2, 1]],
  ],
  tezsi: [
    [[0, 0], [1, 1], [2, 0], [3, 1], [4, 0]],
    [[0, 0], [0, 1], [1, 1], [1, 0], [2, 0], [2, 1], [3, 1]],
    [[0, 1], [1, 0], [2, 1], [0, 1]],
    [[0, 0], [2, 1], [2, 0], [0, 1], [0, 0]],
    [[0, 1], [1, 0], [2, 1], [3, 0], [4, 1], [0, 1]],
    [[0, 0], [1, 0], [1, 1], [2, 1], [2, 0], [3, 0], [3, 1]],
  ],
};
const LINE = 2.1; // vzdálenost řádků pod sebou

function rowTask(level) {
  const unit = pick(ROWS[level]);
  const lines = innerHeight < 480 ? 3 : 5; // i s předlohou, na nízkém displeji by body byly moc malé
  const own = [...new Map(unit.map((point) => [String(point), point])).values()];
  const index = ([x, y]) => own.findIndex(([ox, oy]) => ox === x && oy === y);
  const points = [];
  const edges = [];
  for (let line = 0; line < lines; line++) {
    points.push(...own.map(([x, y]) => [x, y + line * LINE]));
    for (let i = 1; i < unit.length; i++) edges.push([unit[i - 1], unit[i]].map((point) => index(point) + line * own.length));
  }
  return { points, edges, given: edges.slice(0, unit.length - 1), bands: { count: lines, step: LINE, points: own.length } };
}

// ---- Kolečka 3 × 3 ----

const BLACK = '#3a3042';
const FILLED = [0, 3, 4, 5, 7, 9]; // kolik koleček je vybarvených podle počtu barev
/** colorCount = 0 je černobílá verze. */
function circles(filled, colorCount) {
  const colors = colorCount ? shuffle(Object.values(COLORS)).slice(0, colorCount) : [BLACK];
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
export const SHAPE_NAMES = { srdce: 'srdce', trojuhelnik: 'trojúhelník', kolecko: 'kolečko', obdelnik: 'obdélník' };
const PATTERNS = { 2: ['ab'], 3: ['abc', 'aab', 'abb'], 4: ['abcb', 'aabb', 'aabc'] };
export const ARCS = [0, 90, 180, 270]; // natočení oblouku „U“

/** Ukázka je jen jeden vzor, zbytek doplní dítě. */
function sequence(size) {
  const pattern = pick(PATTERNS[size]);
  const names = shuffle(Object.keys(SHAPES));
  const all = Array.from({ length: size === 4 ? 8 : size * 3 }, (_, i) => names['abc'.indexOf(pattern[i % size])]);
  return { items: all, given: size, columns: size === 2 ? 6 : size, choices: shuffle([...new Set(all)]) };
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

// setting = která volba z úvodu určuje obtížnost.
// max = obtížnost sama roste po několika správných řešeních až sem, more se při tom řekne.
export const KINDS = {
  body: { title: 'Spoj body', say: 'Spoj body stejně jako na předloze.', type: 'lines', setting: 'uroven', create: (level) => fresh(() => ({ points: GRID, edges: lines(pick(GRID_SHAPES[level])), given: [] })) },
  radek: { title: 'Vzorek', say: 'Nakresli stejný vzorek do každého řádku.', type: 'lines', wide: true, setting: 'uroven', create: (level) => fresh(() => rowTask(level)) },
  barevne: { title: 'Barevné body', say: 'Spoj barevné body stejně jako na předloze.', type: 'lines', setting: 'bodu', max: 7, more: 'Přidáme další bod!', create: (count) => fresh(() => spotTask(count)) },
  kolecka: { title: 'Kolečka', say: 'Vybarvi kolečka stejně jako na předloze.', type: 'circles', setting: 'uroven', create: (level) => fresh(() => circles(Math.floor(level === 'lehci' ? random(2, 5) : random(5, 8)), 0)) },
  barvy: { title: 'Barevná kolečka', say: 'Vybarvi kolečka stejně jako na předloze.', type: 'circles', setting: 'barev', create: (count) => fresh(() => circles(FILLED[count], count)) },
  tvary: {
    title: 'Co bude dál?', type: 'row', wide: true, setting: 'tvaru', max: 4, more: 'Teď bude vzor delší!', create: (size) => fresh(() => sequence(size)),
    tell: ({ items, given }) => `${items.slice(0, given).map((item) => SHAPE_NAMES[item]).join(', ')}. Co bude dál?`,
  },
  obloucky: { title: 'Obloučky', say: 'Kam se oblouček dívá? Dej do něj správnou tečku.', type: 'row', wide: true, setting: 'uroven', create: (level) => fresh(() => arcs(level)) },
};
