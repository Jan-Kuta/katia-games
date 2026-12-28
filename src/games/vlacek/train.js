// Vláček se zvířátky. Jede doprava, počátek je na kolejích u lokomotivy vpravo.
import { svg } from '../../shared/game.js';
import { habitat } from './habitats.js';

const ENGINE = 118;
const WAGON = 126;
const COLORS = ['#ff7f6b', '#5aa9f0', '#7ccf5a'];
export const trainWidth = (wagons) => ENGINE + wagons * WAGON;
export const TRAIN_HEIGHT = 135;

export function createTrain(ids) {
  const wheels = [];
  const wheel = (x, r) => {
    const spokes = svg('g', {}, svg('circle', { r, fill: '#3a3042' }), svg('circle', { r: r * .62, fill: '#ffd54a' }),
      svg('path', { d: `M${-r * .6} 0H${r * .6}M0 ${-r * .6}V${r * .6}`, stroke: '#3a3042', 'stroke-width': 3 }));
    wheels.push({ spokes, r });
    return svg('g', { transform: `translate(${x} ${-r})` }, spokes);
  };
  const smoke = svg('g', { transform: 'translate(-34 -112)' });
  const engine = svg('g', {},
    smoke,
    svg('path', { d: 'M-44-70h20v-34h-20z', fill: '#3a3042' }), svg('path', { d: 'M-50-108h32v10h-32z', fill: '#e8434f' }),
    svg('path', { d: 'M-108-112h52v88h-52z', fill: '#e8434f' }), svg('path', { d: 'M-116-120h66v12h-66z', fill: '#3a3042' }),
    svg('rect', { x: -98, y: -98, width: 32, height: 30, rx: 5, fill: '#d6f1ff' }),
    svg('path', { d: 'M-58-72h42q16 0 16 24t-16 24h-42z', fill: '#4db6e8' }),
    svg('circle', { cx: -12, cy: -48, r: 9, fill: '#ffe37a' }),
    svg('path', { d: 'M-112-28H-2l10 18H-112z', fill: '#3a3042' }),
    wheel(-86, 19), wheel(-46, 14), wheel(-14, 14));
  const wagons = ids.map((id, i) => {
    const seats = svg('g');
    const badge = svg('g', { transform: 'translate(0 -46)' }, svg('g', { class: 'badge' },
      svg('rect', { x: -47, y: -27, width: 94, height: 54, rx: 8, fill: '#fff' }),
      habitat(id, { x: -44, y: -24, width: 88, height: 48 })));
    const x = -ENGINE - WAGON * (ids.length - i - .5) - 4;
    const element = svg('g', { class: 'wagon', transform: `translate(${x} 0)` },
      svg('rect', { x: -60, y: -125, width: 120, height: 125, fill: 'transparent' }),
      seats,
      svg('path', { d: 'M52-22h18', stroke: '#3a3042', 'stroke-width': 7 }),
      svg('path', { d: 'M-58-80H58L52-14H-52z', fill: COLORS[i], stroke: '#3a3042', 'stroke-opacity': .25, 'stroke-width': 2 }),
      badge, wheel(-34, 14), wheel(34, 14));
    return { id, x, element, seats, riders: [] };
  });
  const element = svg('g', {}, engine, ...wagons.map((w) => w.element));
  let angle = 0;
  return {
    element, wagons,
    /** Otočí kola podle ujeté vzdálenosti. */
    roll(distance) {
      angle += distance;
      for (const { spokes, r } of wheels) spokes.setAttribute('transform', `rotate(${(angle / r) * 57.3 % 360})`);
    },
    puff() {
      const cloud = svg('circle', { r: 11, fill: '#fff', opacity: .9 });
      smoke.append(cloud);
      cloud.animate([{ transform: 'none', opacity: .95 }, { transform: 'translate(-60px, -62px) scale(2.6)', opacity: 0 }], { duration: 1300, easing: 'ease-out' })
        .finished.then(() => cloud.remove());
    },
  };
}
