// Chlupatá kočka a krabice v SVG. Kočka má počátek mezi předními tlapkami, na zemi.
import { svg } from '../../shared/game.js';

const FUR = '#a99684';
const DARK = '#75614f';
const LIGHT = '#fbf3e8';
const INK = '#3a3042';

/** Chlupatý obrys elipsy: mezi vlnkami trčí chomáčky srsti. */
function fluff(cx, cy, rx, ry, tufts, depth, fill) {
  const at = (angle, extra) => `${(cx + Math.cos(angle) * (rx + extra)).toFixed(1)} ${(cy + Math.sin(angle) * (ry + extra)).toFixed(1)}`;
  const step = (2 * Math.PI) / tufts;
  let d = `M${at(0, 0)}`;
  for (let i = 0; i < tufts; i++) {
    const a = i * step;
    d += `Q${at(a + step * .35, depth * .5)} ${at(a + step * .62, depth)}Q${at(a + step * .7, 0)} ${at(a + step, 0)}`;
  }
  return svg('path', { d: `${d}z`, fill });
}
const stripes = (d, width = 6) => svg('path', { d, fill: 'none', stroke: DARK, 'stroke-width': width, 'stroke-linecap': 'round' });
const tail = (d) => svg('g', { class: 'tail' },
  svg('path', { d, fill: 'none', stroke: FUR, 'stroke-width': 30, 'stroke-linecap': 'round' }),
  svg('path', { d, fill: 'none', stroke: DARK, 'stroke-width': 28, 'stroke-dasharray': '9 17', opacity: .75 }),
  svg('path', { d, fill: 'none', stroke: FUR, 'stroke-width': 38, 'stroke-dasharray': '3 6', opacity: .55 }));
const paw = (x, y, rx = 15) => svg('g', { transform: `translate(${x} ${y})` },
  svg('ellipse', { cy: -8, rx, ry: 10, fill: LIGHT }),
  svg('path', { d: 'M-5-5v5M4-5v5', stroke: '#cbb8a4', 'stroke-width': 2.500, 'stroke-linecap': 'round' }));

function head(x, y, angle = 0) {
  const ear = (side) => svg('g', { transform: `scale(${side} 1)` },
    svg('path', { d: 'M12-30Q24-66 40-68 50-46 46-14z', fill: FUR }),
    svg('path', { d: 'M22-32Q30-54 38-56 43-42 40-22z', fill: '#f2b3ac' }),
    svg('path', { d: 'M20-28l9-15 2 13 8-11-2 15z', fill: LIGHT }));
  const eye = (side) => svg('g', { transform: `translate(${side * 19} -6)` },
    svg('ellipse', { rx: 11.500, ry: 12.500, fill: INK }),
    svg('ellipse', { rx: 9.500, ry: 10.500, fill: '#9ccf5b' }),
    svg('ellipse', { cy: 1, rx: 5.500, ry: 8.500, fill: INK }),
    svg('circle', { cx: 3, cy: -4, r: 3, fill: '#fff' }));
  return svg('g', { transform: `translate(${x} ${y}) rotate(${angle})` },
    ear(-1), ear(1),
    fluff(0, 0, 47, 38, 22, 8, FUR),
    stripes('M0-36v15M-13-34l3 13M13-34l-3 13M-45 0l13 3M45 0l-13 3M-42 13l12-1M42 13l-12-1', 5),
    fluff(0, 17, 25, 15, 14, 4, LIGHT),
    svg('g', { class: 'eyes' }, eye(-1), eye(1)),
    svg('path', { d: 'M-6 9h12l-6 7z', fill: '#e88b8b', stroke: '#e88b8b', 'stroke-width': 3, 'stroke-linejoin': 'round' }),
    svg('path', { d: 'M0 17v4q-5 7-12 3M0 21q5 7 12 3', fill: 'none', stroke: INK, 'stroke-width': 3, 'stroke-linecap': 'round' }),
    svg('path', { d: 'M-24 14l-32-6M-24 19l-33 4M24 14l32-6M24 19l33 4', stroke: '#fff', 'stroke-width': 2, 'stroke-linecap': 'round' }));
}

const POSES = {
  sit: () => [
    tail('M34-22Q86-12 78-52 72-78 92-84'),
    fluff(0, -52, 45, 52, 26, 8, FUR),
    stripes('M-44-60l15 5M-47-42l15 3M44-60l-15 5M47-42l-15 3'),
    fluff(-30, -22, 21, 20, 14, 5, FUR), fluff(30, -22, 21, 20, 14, 5, FUR),
    fluff(0, -66, 26, 32, 18, 8, LIGHT),
    svg('path', { d: 'M-14-42V-8M14-42V-8', stroke: FUR, 'stroke-width': 23, 'stroke-linecap': 'round' }),
    paw(-15, 0), paw(15, 0),
    head(0, -124),
  ],
  lie: () => [
    tail('M84-26Q122-22 116 14 112 40 126 50'),
    fluff(30, -38, 70, 36, 30, 8, FUR),
    stripes('M34-74l3 21M54-72l1 21M74-65l-3 19M14-72l3 19'),
    fluff(70, -22, 29, 22, 16, 5, FUR), paw(62, 0, 19),
    fluff(-28, -32, 34, 25, 18, 7, LIGHT),
    paw(-52, 0, 18), paw(-14, 0, 18),
    head(-34, -66, -4),
  ],
  // Skok doprava, doleva se jen převrátí.
  jump: () => [
    tail('M-70-66Q-104-88-122-66-134-52-150-62'),
    svg('path', { d: 'M-58-56L-96-28M-44-48L-80-16', stroke: DARK, 'stroke-width': 21, 'stroke-linecap': 'round' }),
    svg('path', { d: 'M40-54L84-34M34-44L74-18', stroke: FUR, 'stroke-width': 21, 'stroke-linecap': 'round' }),
    svg('circle', { cx: -98, cy: -26, r: 12, fill: LIGHT }), svg('circle', { cx: -82, cy: -14, r: 12, fill: LIGHT }),
    svg('circle', { cx: 86, cy: -33, r: 12, fill: LIGHT }), svg('circle', { cx: 76, cy: -17, r: 12, fill: LIGHT }),
    svg('g', { transform: 'rotate(-6 -10 -66)' }, fluff(-10, -66, 68, 31, 30, 8, FUR), stripes('M-36-96l2 20M-16-98l1 20M4-97v19M-54-90l3 17')),
    fluff(34, -58, 24, 22, 14, 7, LIGHT),
    head(58, -92, 6),
  ],
};

export function createCat() {
  const poses = Object.fromEntries(Object.entries(POSES).map(([name, parts]) => [name, svg('g', {}, ...parts())]));
  const element = svg('g', { class: 'cat' }, ...Object.values(poses));
  let shape = '';
  return {
    element,
    /** pose: sit, lie, jump;  side −1 = zrcadlově */
    set([x, y], pose, { side = 1, size = 1, angle = 0 } = {}) {
      if (pose !== shape) for (const [name, part] of Object.entries(poses)) part.setAttribute('visibility', name === pose ? 'visible' : 'hidden');
      shape = pose;
      element.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${angle.toFixed(1)}) scale(${side * size} ${size})`);
    },
  };
}

// ---- Krabice: čelo 285–515 × 310–440, zadní hrana 312–488 ve výšce 268 ----

const CARD = '#d9a566';
const SHADE = '#c08a4c';
const TOP = '#e8bd84';
const INSIDE = '#8f6236';
const flat = (d, fill) => svg('path', { d, fill, stroke: '#a8743c', 'stroke-width': 3, 'stroke-linejoin': 'round' });

/** Každá podoba má zadní a přední vrstvu, kočka může být mezi nimi. */
const BOXES = {
  open: () => [
    [flat('M312 268H488L498 238H302z', TOP), flat('M285 310L312 268H488L515 310z', INSIDE)],
    [
      flat('M285 310H515V440H285z', CARD),
      flat('M285 310L312 268 262 246 228 290z', TOP), flat('M515 310L488 268 538 246 572 290z', TOP),
      flat('M285 310H515L530 346H270z', TOP),
    ],
  ],
  closed: () => [
    [flat('M285 310L312 268H488L515 310z', TOP), flat('M285 310H515V440H285z', CARD), svg('path', { d: 'M388 269h24l4 41v34h-32v-34z', fill: '#f4ddb4' })],
    [],
  ],
  flipped: () => [
    [flat('M285 300H515V440H285z', INSIDE)],
    [
      flat('M285 296L312 258H488L515 296z', TOP), flat('M285 296H515V334H285z', CARD),
      flat('M285 334L268 442H290L300 334z', SHADE), flat('M515 334L532 442H510L500 334z', SHADE),
    ],
  ],
};
export function createBox() {
  const back = svg('g');
  const front = svg('g');
  let look = '';
  return {
    back, front,
    get look() { return look; },
    set(name) {
      if (name === look) return;
      look = name;
      const [behind, before] = BOXES[name]();
      back.replaceChildren(...behind);
      front.replaceChildren(...before);
    },
  };
}
