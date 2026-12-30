// Obrázky pro Rozdíly, plocha 200 × 200. base je společný základ, parts jsou díly, které se můžou lišit.
// Díl: [kresba v okolí nuly, x, y, čím se smí lišit, další vlastnosti]
//   kresba(barva) vrací SVG, barva se bere z fill;  rot = natočení, s = velikost, flip = zrcadlově
//   can: b barva, c chybí, v velikost, s směr, t tvar (kresba je v alt)
//   to = barvy, na které se smí změnit;  turn = o kolik se otočí při změně směru („flip“ = zrcadlově)
const INK = '#3a3042';
const LINE = `stroke="${INK}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
const path = (d, fill = 'none', more = '') => `<path d="${d}" fill="${fill}" ${LINE} ${more}/>`;
const circle = (r) => (fill) => `<circle r="${r}" fill="${fill}" ${LINE}/>`;
const square = (r) => (fill) => `<rect x="${-r}" y="${-r}" width="${r * 2}" height="${r * 2}" rx="2" fill="${fill}" ${LINE}/>`;
const plain = (r) => (fill) => `<circle r="${r}" fill="${fill}"/>`;
const stroke = (d) => () => path(d);
const eyes = (x1, x2, y, r = 3.5) => `<circle cx="${x1}" cy="${y}" r="${r}" fill="${INK}"/><circle cx="${x2}" cy="${y}" r="${r}" fill="${INK}"/>`;

const RED = '#f4525f', ORANGE = '#ff9a4d', YELLOW = '#ffd13d', GREEN = '#6cc551', BLUE = '#5ab4ee', PURPLE = '#b07be0', WHITE = '#fff', BROWN = '#a9703f';
const leaf = (fill) => path('M0 0C-13-10-11-26 0-36 11-26 13-10 0 0z', fill) + path('M0-2V-20');
const drop = (fill) => path('M0-13C9-1 9 11 0 11S-9-1 0-13z', fill);
const star = (fill) => path('M0-13l4 8.500 9 1-6.500 6 2 9L0 7l-8.500 4.500 2-9-6.500-6 9-1z', fill);
const fish = (fill) => path('M24 0l20-13v26z', fill) + path('M-30 0Q-4-26 28 0-4 26-30 0z', fill) + `<circle cx="-16" cy="-3" r="3" fill="${INK}"/>` + path('M-3-11q7 11 0 22');
const smile = stroke('M-9-3q9 11 18 0');
const wheel = (r) => () => `<circle r="${r}" fill="#59607a" ${LINE}/><circle r="${r * .42}" fill="#fff"/>`;
const windowPane = (w, h) => (fill) => `<rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="2" fill="${fill}" ${LINE}/>${path(`M0 ${-h / 2}v${h}M${-w / 2} 0h${w}`)}`;
const ray = (fill) => path('M-6 0L0-22 6 0z', fill);
const around = (count, r, make) => Array.from({ length: count }, (_, i) => {
  const angle = (i / count) * 360;
  const a = (angle - 90) * Math.PI / 180;
  return make(Math.cos(a) * r, Math.sin(a) * r, angle);
});

export const pictures = {
  houba: { base: path('M80 108q-4 46-14 62 34 14 68 0-10-16-14-62z', '#f3dcb8') + path('M22 110Q24 36 100 32q76 4 78 78-78 18-156 0z', RED),
    parts: [[62, 72], [100, 54], [138, 74], [82, 100], [124, 100]].map(([x, y]) => [plain(11), x, y, 'bcvt', { fill: WHITE, to: [YELLOW, BLUE], alt: (f) => `<rect x="-10" y="-10" width="20" height="20" fill="${f}"/>` }]) },
  strom: { base: path('M92 188l3-62-33-26M95 126l5-74M98 118l36-30M98 148l-30-16M100 140l32-14', 'none', 'style="stroke:#7a4a2a;stroke-width:8"'),
    parts: [[100, 54, 0], [62, 100, -50], [134, 88, 45], [82, 78, -30], [116, 74, 28], [68, 132, -75], [132, 126, 72]].map(([x, y, rot]) => [leaf, x, y, 'bcvs', { fill: ORANGE, to: [GREEN, PURPLE], rot, turn: 150, hit: [Math.sin(rot * Math.PI / 180) * 18, -Math.cos(rot * Math.PI / 180) * 18] }]) },
  ryby: { base: path('M20 186q12-8 24 0t24 0 24 0 24 0 24 0 24 0 24 0'),
    parts: [[90, 38, BLUE], [112, 92, ORANGE], [88, 146, GREEN]].map(([x, y, fill]) => [fish, x, y, 'bcvs', { fill, to: [YELLOW, PURPLE], turn: 'flip' }]) },
  kytka: { base: path('M100 100V190', 'none', 'style="stroke:#4f9a3a;stroke-width:7"'),
    parts: [...around(7, 33, (x, y, rot) => [(f) => path('M0 6C-20-4-16-34 0-34S20-4 0 6z', f), 100 + x * .55, 76 + y * .55, 'bcv', { fill: PURPLE, to: [YELLOW, BLUE], rot, hit: [x * .75, y * .75] }]),
      [circle(18), 100, 76, 'bt', { fill: YELLOW, to: [RED, GREEN], alt: square(16) }],
      [leaf, 101, 160, 'bcvs', { fill: GREEN, to: [ORANGE, BLUE], rot: 60, turn: 'flip', hit: [18, -10] }]] },
  masinka: { base: path('M22 100h78v50H22z', RED) + path('M100 56h66v94h-66z', RED) + path('M92 44h82v13H92z', '#59607a') + path('M16 150h158l8 14H8z', '#59607a'),
    parts: [[(f) => `<rect x="-19" y="-17" width="38" height="34" rx="4" fill="${f}" ${LINE}/>`, 134, 86, 'bvt', { fill: '#d6f0ff', to: [YELLOW, GREEN], alt: circle(18) }],
      [(f) => path('M-9 0L-14-34h28L9 0z', f), 50, 99, 'bc', { fill: '#59607a', to: [YELLOW, BLUE], hit: [0, -16] }],
      [wheel(15), 40, 168, 'cv'], [wheel(15), 82, 168, 'cv'], [wheel(20), 136, 164, 'c'], [circle(8), 22, 122, 'bcv', { fill: YELLOW, to: [BLUE, GREEN] }],
      [circle(9), 60, 48, 'cv', { fill: WHITE }], [circle(12), 76, 24, 'cv', { fill: WHITE }]] },
  auto: { base: path('M14 140v-30q2-14 24-16l22-34q4-8 16-8h52q10 0 16 8l20 34q20 4 22 18v28z', BLUE) + path('M14 128h172'),
    parts: [[(f) => path('M-17 15L0-15H18V15z', f), 74, 78, 'bct', { fill: WHITE, to: [YELLOW, GREEN], alt: circle(14) }], [(f) => path('M-17-15H1L18 15H-17z', f), 122, 78, 'bct', { fill: WHITE, to: [YELLOW, GREEN], alt: circle(14) }],
      [wheel(21), 54, 142, 'cv'], [wheel(21), 146, 142, 'cv'], [circle(8), 20, 112, 'bcv', { fill: YELLOW, to: [RED, WHITE] }], [stroke('M-7 0H7'), 104, 106, 'c'],
      [stroke('M0 0L10-26'), 120, 52, 'cs', { turn: 'flip', hit: [5, -13] }]] },
  svetr: { base: path('M66 34L30 56 14 150l26 6 12-58v80h96V98l12 58 26-6-16-94-36-22q-34 30-68 0z', GREEN) + path('M100 48V178') + path('M52 164h96'),
    parts: [...[72, 96, 120, 144].map((y) => [circle(6.5), 100, y, 'bct', { fill: YELLOW, to: [RED, BLUE], alt: square(6.5) }]),
      ...[72, 128].map((x) => [(f) => path('M-13-10h26v18q-13 7-26 0z', f), x, 134, 'bc', { fill: '#4f9a3a', to: [YELLOW, PURPLE] }])] },
  slunce: { base: `<circle cx="100" cy="100" r="46" fill="${YELLOW}" ${LINE}/>${eyes(84, 116, 92)}`,
    parts: [...around(9, 54, (x, y, rot) => [ray, 100 + x, 100 + y, 'bcv', { fill: YELLOW, to: [RED, BLUE], rot, hit: [x * .2, y * .2] }]),
      [smile, 100, 114, 's', { turn: 180 }]] },
  housenka: { base: path('M58 146v14M88 152v14M118 152v14M148 148v14M166 142v14'),
    parts: [[164, 126], [140, 130], [112, 132], [84, 128]].map(([x, y]) => [circle(20), x, y, 'b', { fill: GREEN, to: [YELLOW, RED, BLUE] }]).concat([
      [circle(28), 50, 106, 'b', { fill: GREEN, to: [YELLOW, BLUE], hit: [-10, -20] }], [() => eyes(-9, 9, 0), 46, 100, ''],
      [smile, 46, 114, 's', { turn: 180 }],
      [(f) => path('M0 0Q-2-18-12-24') + `<circle cx="-12" cy="-25" r="5" fill="${f}" ${LINE}/>`, 38, 81, 'bcs', { fill: RED, to: [BLUE], turn: 'flip', hit: [-8, -18] }],
      [(f) => path('M0 0Q2-18 12-24') + `<circle cx="12" cy="-25" r="5" fill="${f}" ${LINE}/>`, 62, 81, 'bc', { fill: RED, to: [BLUE], hit: [8, -18] }]]) },
  mrak: { base: path('M48 104a30 30 0 0 1-2-60 44 44 0 0 1 80-14 32 32 0 0 1 36 28 24 24 0 0 1-6 46z', '#bfe6ff') + eyes(86, 114, 68) + path('M92 80q8 7 16 0'),
    parts: [[56, 128], [84, 134], [112, 128], [142, 132], [70, 168], [100, 172], [130, 168]].map(([x, y]) => [drop, x, y, 'bcvst', { fill: BLUE, to: [YELLOW, RED], turn: 180, alt: circle(9) }]) },
  noc: { base: '<rect width="200" height="200" rx="24" fill="#3b4a8f"/>' + path('M126 34a66 66 0 1 0 46 108 54 54 0 1 1-46-108z', YELLOW),
    parts: [[40, 38, 1.2], [84, 30, .9], [34, 92, .9], [150, 88, 1.3], [36, 160, 1.1], [120, 100, .9]].map(([x, y, s]) => [star, x, y, 'bcvt', { fill: YELLOW, to: [RED, WHITE], s, alt: circle(9) }]) },
  domek: { base: path('M34 92h132v92H34z', YELLOW),
    parts: [[(f) => path('M-8 0v-34H12V16z', f), 142, 60, 'bc', { fill: BROWN, to: [BLUE, GREEN], hit: [2, -16] }],
      [(f) => path('M-84 0L0-62 84 0z', f), 100, 92, 'b', { fill: RED, to: [GREEN, BLUE], hit: [0, -26] }],
      [windowPane(32, 30), 64, 122, 'bct', { fill: BLUE, to: [RED, GREEN], alt: circle(16) }], [windowPane(32, 30), 138, 122, 'bct', { fill: BLUE, to: [RED, GREEN], alt: circle(16) }],
      [(f) => `<rect x="-14" y="-44" width="28" height="44" fill="${f}" ${LINE}/>`, 100, 184, 'b', { fill: BROWN, to: [PURPLE, GREEN], hit: [0, -22] }], [circle(3), 108, 164, 'c', { fill: WHITE }],
      [circle(10), 100, 66, 'cvt', { fill: WHITE, alt: square(9) }]] },
  beruska: { base: path('M76 54a26 26 0 0 1 48 0z', INK) + path('M100 48c46 0 66 34 66 68s-26 66-66 66-66-32-66-66 20-68 66-68z', RED) + path('M100 48V182'),
    parts: [...[[70, 84], [130, 84], [58, 122], [142, 122], [78, 154], [122, 154]].map(([x, y]) => [plain(10), x, y, 'bcvt', { fill: INK, to: [WHITE, YELLOW], alt: (f) => `<rect x="-10" y="-10" width="20" height="20" fill="${f}"/>` }]),
      [stroke('M0 0Q-4-18-18-20'), 88, 36, 'cs', { turn: 'flip', hit: [-10, -12] }], [stroke('M0 0Q4-18 18-20'), 112, 36, 'c', { hit: [10, -12] }]] },
  stromecek: { base: path('M90 170h20v20H90z', BROWN) + path('M100 26l34 44h-16l30 40h-18l34 60H36l34-60H52l30-40H66z', '#4fa552'),
    parts: [...[[100, 66], [82, 100], [116, 104], [66, 150], [100, 142], [134, 152]].map(([x, y], i) => [circle(9), x, y, 'bcvt', { fill: [RED, YELLOW, BLUE, YELLOW, RED, PURPLE][i], to: [WHITE, ORANGE], alt: square(8) }]),
      [star, 100, 22, 'bcv', { fill: YELLOW, to: [RED, BLUE], s: 1.3 }]] },
  snehulak: { base: `<circle cx="100" cy="142" r="46" fill="#fff" ${LINE}/><circle cx="100" cy="74" r="32" fill="#fff" ${LINE}/>${eyes(88, 112, 66)}`,
    parts: [...[116, 138, 160].map((y) => [circle(5.5), 100, y, 'bct', { fill: INK, to: [RED, BLUE], alt: square(5.5) }]),
      [(f) => path('M-4-5L26 2-4 7z', f), 100, 76, 'bs', { fill: ORANGE, to: [BLUE, GREEN], turn: 'flip', hit: [8, 0] }],
      [(f) => path('M-32 0H32M-20 0v-28H20V0z', f), 100, 46, 'bc', { fill: PURPLE, to: [RED, GREEN], hit: [0, -14] }],
      [stroke('M0 0L-34-20M-24-14l-2-12'), 58, 128, 'cs', { turn: -50, hit: [-20, -10] }], [stroke('M0 0L34-20M24-14l2-12'), 142, 128, 'c', { hit: [20, -10] }]] },
};

export const KINDS = { b: 'Jiná barva!', c: 'Tady něco chybí!', v: 'Tady je jiná velikost!', s: 'Tady je to otočené!', t: 'Tady je jiný tvar!' };

/** Vlastnosti dílu po změně. Chybějící díl má gone. */
export function change([draw, x, y, , more = {}], kind) {
  if (kind === 'c') return { gone: true };
  if (kind === 'b') return { fill: more.to[Math.floor(Math.random() * more.to.length)] };
  if (kind === 'v') return { s: (more.s ?? 1) * .55 };
  if (kind === 's') return more.turn === 'flip' ? { flip: true } : { rot: (more.rot ?? 0) + more.turn };
  return { draw: more.alt };
}

export function markup({ base, parts }, changes = new Map()) {
  return base + parts.map((part, i) => {
    const [draw, x, y, , more = {}] = part;
    const now = { draw, ...more, ...changes.get(i) };
    if (now.gone) return '';
    return `<g transform="translate(${x} ${y})${now.flip ? ' scale(-1 1)' : ''} rotate(${now.rot ?? 0}) scale(${now.s ?? 1})">${now.draw(now.fill)}</g>`;
  }).join('');
}
/** Kde díl opticky je, pro klepnutí a kroužek. */
export const spotOf = ([, x, y, , more = {}]) => [x + (more.hit?.[0] ?? 0), y + (more.hit?.[1] ?? 0)];
