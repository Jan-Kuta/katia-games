// Kresby pro Pompony: věci k přebírání, každá zhruba v kruhu o poloměru 38, a kelímek.
import { svg } from '../../shared/game.js';

const draw = (markup) => () => {
  const element = svg('g');
  element.innerHTML = markup;
  return element;
};
const pompom = (color, dark) => draw(`<path d="${Array.from({ length: 18 }, (_, i) => {
  const [a, b] = [i / 18, (i + .5) / 18].map((p) => p * Math.PI * 2);
  return `${i ? 'L' : 'M'}${(38 * Math.cos(a)).toFixed(1)} ${(38 * Math.sin(a)).toFixed(1)}L${(30 * Math.cos(b)).toFixed(1)} ${(30 * Math.sin(b)).toFixed(1)}`;
}).join('')}z" fill="${color}" stroke="${color}" stroke-width="6" stroke-linejoin="round"/><path d="M-18-14l6 9M4-24v10M20-8l-9 5M-22 10l10-3M-4 24l2-10M16 18l-6-8M-2-4l5 5" stroke="${dark}" stroke-width="4" stroke-linecap="round" opacity=".55"/>`);

const red = { name: 'červený pompon', draw: pompom('#f4525f', '#b52a38') };
const yellow = { name: 'žlutý pompon', draw: pompom('#ffcf33', '#cf9500') };
const blue = { name: 'modrý pompon', draw: pompom('#4aa3ee', '#2069ad') };
const green = { name: 'zelený pompon', draw: pompom('#6cc551', '#3d8a28') };

// Dvojice, které se hrají spolu. Obě věci se musí na první pohled lišit.
export const THINGS = {
  cervenaZluta: [red, yellow],
  modraZelena: [blue, green],
  stromekCizrna: [
    { name: 'stromeček', draw: draw('<path d="M-6 24H6v14H-6z" fill="#8a5a32"/><path d="M0-38L18-12H9L25 8H13L30 28H-30L-13 8H-25L-9-12H-18z" fill="#3f9a4a" stroke="#3f9a4a" stroke-width="4" stroke-linejoin="round"/>') },
    { name: 'cizrna', draw: draw('<path d="M2-30C26-30 34-8 30 8 26 26 6 34-10 28-30 22-34 0-26-14-22-22-16-20-10-26-6-31-2-30 2-30z" fill="#e8c07a"/><path d="M-10-26Q0-10-4 6M10-14q8 8 6 18" fill="none" stroke="#b98a42" stroke-width="4" stroke-linecap="round"/>') },
  ],
  hvezdaSrdce: [
    { name: 'hvězda', draw: draw('<path d="M0-34l10 22 24 3-18 16 5 24L0 19l-21 12 5-24-18-16 24-3z" fill="#ffc928" stroke="#ffc928" stroke-width="6" stroke-linejoin="round"/>') },
    { name: 'srdíčko', draw: draw('<path d="M0 34C-46 4-36-28-16-28-6-28 0-18 0-14 0-18 6-28 16-28 36-28 46 4 0 34z" fill="#f06ea9"/>') },
  ],
  kastanList: [
    { name: 'kaštan', draw: draw('<ellipse cy="2" rx="35" ry="31" fill="#8a4a22"/><path d="M-26 18Q0 4 26 18 14 34 0 33-16 33-26 18z" fill="#dcb58a"/><ellipse cx="-12" cy="-12" rx="9" ry="6" fill="#fff" opacity=".4" transform="rotate(-25 -12 -12)"/>') },
    { name: 'lísteček', draw: draw('<path d="M0 38V22" stroke="#7a4a2a" stroke-width="5" stroke-linecap="round"/><path d="M0-38C34-20 34 14 0 28-34 14-34-20 0-38z" fill="#7ac74f"/><path d="M0-24V26M0 0l14-10M0 0l-14-10M0 15l14-9M0 15l-14-9" fill="none" stroke="#4d9430" stroke-width="3.500" stroke-linecap="round"/>') },
  ],
};

/** Kelímek 120 × 130 se středem v počátku. Na štítku je věc, která do něj patří. */
export function cup(thing, side) {
  const inside = svg('g');
  const color = ['#8fc7f2', '#c9a6ec'][side];
  const label = svg('g', { transform: 'translate(0 8) scale(.72)' }, thing.draw());
  const element = svg('g', {}, svg('g', { class: 'cup' },
    svg('ellipse', { cy: -58, rx: 58, ry: 11, fill: '#3a3042', opacity: .35 }), inside,
    svg('path', { d: 'M-60-58Q0-36 60-58L46 60Q0 74-46 60z', fill: color, stroke: '#fff', 'stroke-width': 5, 'stroke-linejoin': 'round' }),
    svg('circle', { cy: 8, r: 34, fill: '#fff', opacity: .9 }), label,
    svg('path', { d: 'M-12 51q12 9 24 0', fill: 'none', stroke: '#3a3042', 'stroke-width': 4, 'stroke-linecap': 'round' }),
    svg('circle', { cx: -28, cy: 47, r: 4, fill: '#3a3042' }), svg('circle', { cx: 28, cy: 47, r: 4, fill: '#3a3042' })));
  return { element, inside };
}
