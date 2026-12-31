// Kresby pro Raketu: barevné díly, špička, motor a hvězdy.
import { svg } from '../../shared/game.js';

const shape = (d, fill, more = {}) => svg('path', { d, fill, ...more });
const line = (d, stroke, width) => svg('path', { d, fill: 'none', stroke, 'stroke-width': width, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });

export const PART = 56; // výška dílu
export const BASE = 40; // výška motoru
export const NOSE = 76;
export const WIDTH = 176; // i s křidélky
const STAR = 'M0-17l5 11 12 1.500-9 8 2.500 12L0 9.500-10.500 15.500-8 3.500l-9-8L-5-6z';

// Každý díl má kromě barvy i jiný obrázek, aby šel poznat i bez rozlišení barev.
export const PARTS = {
  cervena: { name: 'červený', color: '#f4525f', sign: () => svg('circle', { r: 15, fill: '#d6f0ff', stroke: '#fff', 'stroke-width': 5 }) },
  zluta: { name: 'žlutý', color: '#ffcf33', sign: () => shape(STAR, '#fff') },
  modra: { name: 'modrý', color: '#4aa3ee', sign: () => line('M-34 0q8.500-15 17 0t17 0 17 0 17 0', '#fff', 7) },
  zelena: { name: 'zelený', color: '#6cc551', sign: () => line('M-26-13V13M0-13V13M26-13V13', '#fff', 9) },
  fialova: { name: 'fialový', color: '#a56be0', sign: () => shape('M0 17C-24 0-19-16-9-16-3-16 0-10 0-8 0-10 3-16 9-16 19-16 24 0 0 17z', '#fff') },
};

/** Díl široký 100, stojí na bodě 0,0. */
export const part = (id) => svg('g', { class: 'part' },
  svg('rect', { x: -50, y: -PART + 1, width: 100, height: PART - 2, rx: 9, fill: PARTS[id].color }),
  shape(`M-50 ${-PART + 10}q0-9 9-9h9V-1h-9q-9 0-9-9z`, '#fff', { opacity: .22 }),
  svg('g', { transform: `translate(0 ${-PART / 2})` }, PARTS[id].sign()));

export const slot = () => svg('rect', { class: 'slot', x: -47, y: -PART + 4, width: 94, height: PART - 8, rx: 9, fill: '#fff', 'fill-opacity': .85, stroke: '#4a63c9', 'stroke-width': 5, 'stroke-dasharray': '11 9', 'stroke-linecap': 'round' });

// Motor a špička jsou schválně bledé, aby vynikly jen díly, které se skládají.
const PALE = '#e4eaf3';
const EDGE = { stroke: '#c3cedf', 'stroke-width': 2.5, 'stroke-linejoin': 'round' };

export const engine = () => svg('g', {},
  svg('g', { class: 'flame' }, shape('M-28-4Q-34 40 0 82 34 40 28-4z', '#ff9a4d'), shape('M-15-4Q-18 26 0 50 18 26 15-4z', '#ffe37a')),
  shape(`M-48-${BASE}L-84-6V8l40-10zM48-${BASE}L84-6V8L44-2z`, PALE, EDGE), shape(`M-50-${BASE}H50L38-2H-38z`, '#d3dcea', EDGE), shape('M-38-12h76l-4 10h-68z', '#bcc8da'));

export const nose = () => svg('g', {}, shape(`M-50 0Q-46-52 0-${NOSE} 46-52 50 0z`, PALE, EDGE),
  svg('g', { class: 'pilot', opacity: .45 }, svg('circle', { cy: -26, r: 19, fill: '#d6f0ff', stroke: '#fff', 'stroke-width': 5 }), svg('circle', { cx: -6, cy: -28, r: 3, fill: '#3a3042' }), svg('circle', { cx: 6, cy: -28, r: 3, fill: '#3a3042' }), line('M-7-20q7 7 14 0', '#3a3042', 3)));

export const star = () => svg('g', {}, svg('circle', { r: 46, fill: 'transparent' }), shape(STAR, '#ffd54a', { transform: 'scale(1.9)', stroke: '#fff', 'stroke-width': 2, 'stroke-linejoin': 'round' }));
export const cloud = () => shape('M-62 34a32 32 0 0 1-6-62 44 44 0 0 1 80-20 38 38 0 0 1 54 28 28 28 0 0 1-4 54z', '#fff');
