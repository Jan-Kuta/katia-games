// Kresby pro Nástup: barevné příšerky, vagónky, mašinka a balónky.
import { svg } from '../../shared/game.js';

const INK = '#3a3042';
const shape = (d, fill, more = {}) => svg('path', { d, fill, ...more });
const line = (d, stroke, width) => svg('path', { d, fill: 'none', stroke, 'stroke-width': width, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });

// Každá příšerka má kromě barvy i jiné oči a hlavu, aby šla poznat i bez rozlišení barev.
export const MONSTERS = {
  cervena: { name: 'červená', color: '#f4525f', dark: '#c4323f', eyes: [[0, -58, 17]], top: () => [shape('M-26-80Q-42-92-36-110-18-104-12-88zM26-80Q42-92 36-110 18-104 12-88z', '#ffe08a')] },
  zluta: { name: 'žlutá', color: '#ffcf33', dark: '#dba200', eyes: [[-15, -58, 12], [15, -58, 12]], top: () => [line('M0-86V-106M-12-86L-20-102M12-86L20-102', '#dba200', 7)] },
  modra: { name: 'modrá', color: '#4aa3ee', dark: '#2a78bd', eyes: [[-20, -56, 10], [0, -66, 11], [20, -56, 10]], top: () => [line('M-12-86Q-16-102-28-104M12-86Q16-102 28-104', '#2a78bd', 5), svg('circle', { cx: -29, cy: -105, r: 7, fill: '#ffcf33' }), svg('circle', { cx: 29, cy: -105, r: 7, fill: '#ffcf33' })] },
  zelena: { name: 'zelená', color: '#6cc551', dark: '#479a2f', eyes: [[-17, -82, 13], [17, -82, 13]], top: () => [svg('circle', { cx: -17, cy: -82, r: 18, fill: '#6cc551' }), svg('circle', { cx: 17, cy: -82, r: 18, fill: '#6cc551' })] },
  fialova: { name: 'fialová', color: '#a56be0', dark: '#7c44b8', eyes: [[-14, -58, 14], [18, -60, 9]], top: () => [shape('M-34-68Q-54-84-44-104-24-98-16-82zM34-68Q54-84 44-104 24-98 16-82z', '#a56be0'), shape('M-34-76Q-42-86-39-95-28-92-24-82zM34-76Q42-86 39-95 28-92 24-82z', '#f3b6d6')] },
};

/** Stojí na bodě 0,0, je vysoká asi 105 a široká 84. */
export function monster(id) {
  const { color, dark, eyes, top } = MONSTERS[id];
  return svg('g', { class: 'monster' },
    svg('ellipse', { cx: -17, cy: -4, rx: 14, ry: 7, fill: dark }), svg('ellipse', { cx: 17, cy: -4, rx: 14, ry: 7, fill: dark }),
    line('M-36-34Q-50-30-46-18M36-34Q50-30 46-18', dark, 9),
    ...top(),
    shape('M-38-12Q-46-88 0-90 46-88 38-12 28 0 19-8 9 1 0-7-9 1-19-8-28 0-38-12z', color),
    svg('ellipse', { cy: -22, rx: 22, ry: 14, fill: '#fff', opacity: .35 }),
    svg('g', { class: 'eyes' }, ...eyes.flatMap(([cx, cy, r]) => [
      svg('circle', { cx, cy, r, fill: '#fff' }), svg('circle', { cx, cy: cy + 1, r: r * .55, fill: INK }), svg('circle', { cx: cx + r * .2, cy: cy - r * .2, r: r * .2, fill: '#fff' })])),
    shape('M-15-37Q0-31 15-37 12-19 0-19-12-19-15-37z', '#7a1f3d'), shape('M-9-36l5 1v6zM9-36l-5 1v6z', '#fff'));
}

const wheel = (cx, r = 14) => svg('g', { transform: `translate(${cx} ${-r})` }, svg('g', { class: 'wheel' },
  svg('circle', { r, fill: '#4a4a5e' }), svg('circle', { r: r * .55, fill: '#ffd54a' }), line(`M0 ${-r * .8}V${r * .8}M${-r * .8} 0H${r * .8}`, '#4a4a5e', 3)));

export const WAGON = 112; // rozteč vagónků
export const ENGINE = 150;
export const FLOOR = -44; // kde ve vagónku příšerka stojí
export const TRAIN_HEIGHT = 158;

/** Mašinka jede doleva, první vagónek je hned za ní. Koleje jsou v y = 0. */
export const engine = () => svg('g', {},
  svg('g', { class: 'smoke' }, ...[[34, -128, 9], [48, -140, 12], [68, -150, 15]].map(([cx, cy, r]) => svg('circle', { cx, cy, r, fill: '#fff' }))),
  shape('M22-112h26l-5 34H27z', '#4a4a5e'), svg('rect', { x: 12, y: -84, width: 80, height: 58, rx: 24, fill: '#ef5a5a' }),
  svg('rect', { x: 76, y: -118, width: 60, height: 92, rx: 8, fill: '#ef5a5a' }), svg('rect', { x: 68, y: -126, width: 76, height: 13, rx: 6, fill: '#4a78c8' }),
  svg('rect', { x: 88, y: -104, width: 36, height: 32, rx: 6, fill: '#d6f0ff' }),
  svg('circle', { cx: 12, cy: -56, r: 9, fill: '#ffe08a' }), shape('M-2-10L14-30V-10z', '#4a4a5e'),
  svg('rect', { x: 10, y: -32, width: 134, height: 12, rx: 5, fill: '#4a4a5e' }),
  wheel(34), wheel(72), wheel(116, 20));

/** Vagónek o šířce 100 od nuly doprava. Příšerka je ve skupině seat mezi zadkem a čelem. */
export function wagon(color) {
  const seat = svg('g', { transform: `translate(50 ${FLOOR})` });
  const element = svg('g', {},
    line('M-14-24H4', '#4a4a5e', 7), svg('rect', { x: 6, y: -62, width: 88, height: 34, rx: 8, fill: '#3a3042', opacity: .35 }), seat,
    shape('M2-58H98L92-20H8z', color, { stroke: '#fff', 'stroke-width': 4, 'stroke-linejoin': 'round' }), wheel(26), wheel(74));
  return { element, seat };
}

export const balloon = (fill) => svg('g', {},
  line('M0 60q9 20 0 42', '#6b5d52', 2), shape('M0 54l-9 14h18z', fill), svg('ellipse', { rx: 46, ry: 57, fill }),
  svg('ellipse', { cx: -17, cy: -22, rx: 9, ry: 15, fill: '#fff', opacity: .55 }));
