// Legrační příšerka. Kreslí se kolem bodu mezi očima a pusou, vysoká je asi 280 jednotek.
import { svg } from '../../shared/game.js';

export const MONSTER = { width: 230, top: -160, bottom: 135 };
const INK = '#3a3042';
const LOOKS = [
  { color: '#5aa9f0', dark: '#3b86cf', light: '#bfe0ff', eyes: [[0, -68, 30]], hair: 'horns' },
  { color: '#7ccf5a', dark: '#57a838', light: '#d9f5c4', eyes: [[-42, -66, 19], [0, -84, 22], [42, -66, 19]], hair: 'antennae' },
];

export function createMonster(index, pictures) {
  const { color, dark, light, eyes, hair } = LOOKS[index];
  const top = hair === 'horns'
    ? svg('path', { d: 'M-62-92Q-92-110-84-150-52-138-34-108zM62-92Q92-110 84-150 52-138 34-108z', fill: '#ffe08a', stroke: '#e8b84a', 'stroke-width': 3, 'stroke-linejoin': 'round' })
    : svg('g', {},
      svg('path', { d: 'M-24-104Q-30-132-52-140M24-104Q30-132 52-140', fill: 'none', stroke: dark, 'stroke-width': 7, 'stroke-linecap': 'round' }),
      svg('circle', { cx: -54, cy: -142, r: 11, fill: '#ff8fb0' }), svg('circle', { cx: 54, cy: -142, r: 11, fill: '#ff8fb0' }));
  const arms = [-1, 1].map((side) => svg('path', { fill: 'none', stroke: dark, 'stroke-width': 20, 'stroke-linecap': 'round', 'data-side': side }));
  const body = svg('path', { d: 'M-84 92C-108-30-72-112 0-112S108-30 84 92Q64 118 0 118T-84 92z', fill: color });
  const spots = svg('g', { fill: dark, opacity: .35 },
    svg('circle', { cx: -66, cy: -14, r: 9 }), svg('circle', { cx: -74, cy: 14, r: 6 }), svg('circle', { cx: 68, cy: -20, r: 7 }), svg('circle', { cx: 74, cy: 6, r: 10 }));
  // Obrázky na břiše ukazují, co příšerka jí.
  const badge = svg('g', { transform: 'translate(0 80)' },
    svg('rect', { x: -62, y: -29, width: 124, height: 58, rx: 26, fill: '#fff' }),
    ...pictures.map((href, i) => svg('image', { href, x: i ? 2 : -52, y: -20, width: 50, height: 40, style: 'clip-path: inset(0 round 8px)' })));
  const belly = svg('g', {}, body, spots, svg('ellipse', { cy: 76, rx: 72, ry: 38, fill: light, opacity: .6 }), badge);
  const pupils = [];
  const eyeballs = eyes.map(([x, y, r]) => {
    const pupil = svg('g', {}, svg('circle', { r: r * .52, fill: INK }), svg('circle', { cx: r * .18, cy: -r * .2, r: r * .17, fill: '#fff' }));
    pupils.push({ pupil, x, y, r });
    return svg('g', { transform: `translate(${x} ${y})` }, svg('circle', { r, fill: '#fff', stroke: dark, 'stroke-width': 3 }), pupil);
  });
  const face = svg('g', {}, ...eyeballs);
  const lids = svg('g', { fill: 'none', stroke: INK, 'stroke-width': 6, 'stroke-linecap': 'round', visibility: 'hidden' },
    ...eyes.map(([x, y, r]) => svg('path', { d: `M${x - r * .7} ${y + r * .2}Q${x} ${y - r * .8} ${x + r * .7} ${y + r * .2}` })));
  const hole = svg('path', { fill: '#7a1f3d', stroke: INK, 'stroke-width': 4, 'stroke-linejoin': 'round' });
  const tongue = svg('ellipse', { fill: '#ff7f9f' });
  const teeth = svg('path', { fill: '#fff' });
  const smile = svg('path', { fill: 'none', stroke: INK, 'stroke-width': 6, 'stroke-linecap': 'round' });
  const bleh = svg('path', { d: 'M-12-8v24q0 13 13 13t13-13V-8z', fill: '#ff7f9f', stroke: INK, 'stroke-width': 3, visibility: 'hidden' });
  const mouth = svg('g', {}, hole, tongue, teeth, bleh, smile);
  const feet = svg('g', { fill: dark }, svg('ellipse', { cx: -40, cy: 118, rx: 30, ry: 15 }), svg('ellipse', { cx: 40, cy: 118, rx: 30, ry: 15 }));
  const wobble = svg('g', {}, top, ...arms, feet, belly, face, lids, mouth);
  const element = svg('g', { class: 'monster' }, wobble);

  const state = { open: 0, fat: 0, look: [0, .4], squash: 0, tilt: 0 };
  const phase = index * 1.7;

  function draw(t) {
    const { open, fat, look, squash, tilt } = state;
    const breath = Math.sin(t * 2.2 + phase) * .012;
    wobble.setAttribute('transform', `translate(0 118) rotate(${tilt + Math.sin(t * 1.3 + phase) * 1.2}) scale(${1 - squash * .5 - breath} ${1 + squash + breath}) translate(0 -118)`);
    belly.setAttribute('transform', `translate(0 100) scale(${1 + fat * .3} ${1 + fat * .04}) translate(0 -100)`);
    for (const { pupil, r } of pupils) pupil.setAttribute('transform', `translate(${look[0] * r * .4} ${look[1] * r * .4})`);
    const width = 46 + open * 28;
    const up = -14 - open * 16;
    const down = -14 + open * 82;
    const closed = open < .04;
    hole.setAttribute('visibility', closed ? 'hidden' : 'inherit');
    tongue.setAttribute('visibility', closed ? 'hidden' : 'inherit');
    teeth.setAttribute('visibility', open < .15 ? 'hidden' : 'inherit');
    smile.setAttribute('visibility', closed ? 'inherit' : 'hidden');
    smile.setAttribute('d', 'M-44-16Q0 20 44-16');
    hole.setAttribute('d', `M${-width} ${up}Q0 ${up - 8} ${width} ${up}Q${width} ${down} 0 ${down}T${-width} ${up}z`);
    tongue.setAttribute('cy', down - open * 20);
    tongue.setAttribute('rx', width * .5);
    tongue.setAttribute('ry', Math.max(1, open * 15));
    const tooth = (x) => `M${x - 9} ${up - 1}h18l-5 ${8 + open * 9}q-4 4-8 0z`;
    teeth.setAttribute('d', [-width * .62, -width * .2, width * .2, width * .62].map(tooth).join(''));
    for (const arm of arms) {
      const side = Number(arm.dataset.side);
      const lift = open * 62 + Math.sin(t * 2 + phase + side) * 4;
      const edge = 78 + fat * 22;
      arm.setAttribute('d', `M${side * edge} 30Q${side * (edge + 26)} ${40 - lift * .4} ${side * (edge + 24)} ${62 - lift * 1.6}`);
    }
  }
  return {
    element, state, draw,
    mouthY: 14,
    happy: (on) => { lids.setAttribute('visibility', on ? 'inherit' : 'hidden'); face.setAttribute('visibility', on ? 'hidden' : 'inherit'); },
    disgusted: (on) => bleh.setAttribute('visibility', on ? 'inherit' : 'hidden'),
  };
}
