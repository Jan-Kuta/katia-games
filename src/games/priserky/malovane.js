// Malované příšerky složené z obrázků v malovane/. Ovládají se stejně jako kreslené v monster.js.
import { svg } from '../../shared/game.js';

// Souřadnice jsou v pixelech původního obrázku, box je [x, y, šířka, výška] výřezu.
const LOOKS = [
  {
    file: 'modra', center: 122, feet: 357, neck: 199, scale: .9, ink: '#1d3a55',
    parts: { telo: [17, 194, 211, 167], hlava: [21, 31, 202, 174], usmev: [49, 146, 143, 47], pusa: [16, 389, 114, 96], vicka: [55, 87, 133, 64], oko: [74, 104, 34, 35] },
    eyes: [[83.7, 118.3, 23.5, 26], [157.7, 118.7, 23.5, 26]], mouth: 149, wide: 1.18, belly: [122, 254],
  },
  {
    file: 'fialova', center: 896, feet: 351, neck: 206, scale: .93, ink: '#4a2f5c',
    parts: { telo: [798, 201, 182, 152], hlava: [808, 35, 166, 177], usmev: [840, 154, 111, 40], pusa: [809, 380, 127, 114], vicka: [851, 83, 93, 91], oko: [874, 105, 49, 50] },
    eyes: [[897.3, 128, 40.5, 39.5]], mouth: 161, wide: .9, belly: [893, 266],
  },
];
let clips = 0;

export function createPaintedMonster(index, pictures) {
  const { file, center, feet, neck, scale, ink, parts, eyes, mouth, wide, belly } = LOOKS[index];
  const image = (part, [x, y, width, height] = parts[part]) => svg('image', { href: `malovane/${file}-${part}.webp`, x, y, width, height });

  // Obrázky na břiše ukazují, co příšerka jí.
  const badge = svg('g', { transform: `translate(${belly})` }, ...pictures.map((href, i) => svg('g', { transform: `translate(0 ${i ? 21 : -21})` },
    svg('rect', { x: -27, y: -20, width: 54, height: 40, rx: 8, fill: '#fff', stroke: ink, 'stroke-opacity': .35, 'stroke-width': 1.5 }),
    svg('image', { href, x: -23, y: -18, width: 46, height: 36, style: 'clip-path: inset(0 round 6px)' }))));
  const body = svg('g', {}, image('telo'), badge);

  const [, , pupilWidth, pupilHeight] = parts.oko;
  const pupils = eyes.map(([x, y, rx, ry]) => {
    const id = `malovane-oko-${clips++}`;
    const pupil = image('oko', [x - pupilWidth / 2, y - pupilHeight / 2, pupilWidth, pupilHeight]);
    return { pupil, rx, ry, element: svg('g', { 'clip-path': `url(#${id})` }, svg('clipPath', { id }, svg('ellipse', { cx: x, cy: y, rx, ry })), pupil) };
  });
  const lids = svg('g', { visibility: 'hidden' }, image('vicka'),
    ...eyes.map(([x, y, rx, ry]) => svg('path', { d: `M${x - rx * .8} ${y + ry * .3}Q${x} ${y - ry * .75} ${x + rx * .8} ${y + ry * .3}`, fill: 'none', stroke: ink, 'stroke-width': 5, 'stroke-linecap': 'round' })));
  const smile = image('usmev');
  const head = svg('g', {}, image('hlava'), ...pupils.map((p) => p.element), lids, smile);

  const hole = image('pusa', [-.5, 0, 1, 1]);
  hole.setAttribute('preserveAspectRatio', 'none');
  const bleh = svg('g', { visibility: 'hidden' },
    svg('path', { d: 'M-15-4v24q0 16 15 16t15-16V-4z', fill: '#e8776a', stroke: '#8f2f35', 'stroke-width': 2.5, 'stroke-linejoin': 'round' }),
    svg('path', { d: 'M0 0v20', fill: 'none', stroke: '#b94a4a', 'stroke-width': 2.5, 'stroke-linecap': 'round' }));
  bleh.setAttribute('transform', `translate(${center} ${mouth + 27})`);
  const figure = svg('g', { transform: `translate(0 130) scale(${scale}) translate(${-center} ${-feet})` }, body, head, hole, bleh);
  const wobble = svg('g', {}, figure);
  const element = svg('g', { class: 'monster' }, wobble);

  const state = { open: 0, fat: 0, look: [0, .4], squash: 0, tilt: 0 };
  const phase = index * 1.7;
  const [, , holeWidth, holeHeight] = parts.pusa;

  function draw(t) {
    const { open, fat, look, squash, tilt } = state;
    const breath = Math.sin(t * 2.2 + phase) * .012;
    wobble.setAttribute('transform', `translate(0 130) rotate(${tilt + Math.sin(t * 1.3 + phase) * 1.2}) scale(${1 - squash * .5 - breath} ${1 + squash + breath}) translate(0 -130)`);
    body.setAttribute('transform', `translate(${center} 0) scale(${1 + fat * .25} 1) translate(${-center} 0)`);
    // Při otevírání pusy se hlava trochu protáhne nahoru.
    const stretch = 1 + open * .08;
    head.setAttribute('transform', `translate(0 ${neck}) scale(1 ${stretch}) translate(0 ${-neck})`);
    pupils.forEach(({ pupil, rx, ry }) => pupil.setAttribute('transform', `translate(${look[0] * (rx - pupilWidth * .32)} ${look[1] * (ry - pupilHeight * .36)})`));
    const closed = open < .04;
    smile.setAttribute('visibility', closed ? 'inherit' : 'hidden');
    hole.setAttribute('visibility', closed ? 'hidden' : 'inherit');
    const top = neck - (neck - mouth) * stretch;
    hole.setAttribute('transform', `translate(${center} ${top}) scale(${holeWidth * wide * (.88 + open * .12)} ${holeHeight * (.36 + open * .54)})`);
  }
  return {
    element, state, draw,
    mouthY: 130 - (feet - mouth - 25) * scale,
    happy: (on) => lids.setAttribute('visibility', on ? 'inherit' : 'hidden'),
    disgusted: (on) => bleh.setAttribute('visibility', on ? 'inherit' : 'hidden'),
  };
}
