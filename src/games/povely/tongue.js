// Kartička s malovanou pusou zajíčka: ukazuje, kam patří jazyk, a šipkou směr pohybu.
// Obrázky v jazyk/ jsou složené z kreseb v IGNORE/KatiaGames/zajic*.png, nos mají na stejném místě.
import { svg } from '../../shared/game.js';

const WIDTH = 600;
const HEIGHT = 440;
export const CARD_RATIO = WIDTH / HEIGHT;
const PICTURES = ['otevrena', 'nahoru', 'dolu', 'ven', 'vlevo', 'vpravo', 'patro', 'patro-vzadu', 'patro-dole', 'zuby-nahore', 'zuby-dole'];

// Šipka: čára a hroty [x, y, úhel ve stupních, 0 = doprava].
const ARROWS = {
  nahoru: ['M462 352V232', [462, 232, -90]],
  dolu: ['M462 252V372', [462, 372, 90]],
  vlevo: ['M172 318H72', [72, 318, 180]],
  vpravo: ['M428 318H528', [528, 318, 0]],
  'houpy-vlevo': ['M290 412Q178 408 132 338', [132, 338, -123]],
  'houpy-vpravo': ['M310 412Q422 408 468 338', [468, 338, -57]],
  strany: ['M200 398H400', [200, 398, 180], [400, 398, 0]],
  kolem: ['M440 227A195 105 0 1 1 160 227', [160, 227, -38]],
};

function createArrow([line, ...tips]) {
  const heads = tips.map(([x, y, angle]) => {
    const [a, b] = [140, -140].map((turn) => (angle + turn) * Math.PI / 180);
    return `M${x + Math.cos(a) * 38} ${y + Math.sin(a) * 38}L${x} ${y}L${x + Math.cos(b) * 38} ${y + Math.sin(b) * 38}`;
  }).join('');
  return svg('g', { class: 'arrow', fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' },
    svg('path', { d: line + heads, stroke: '#fff', 'stroke-width': 30 }),
    svg('path', { d: line + heads, stroke: '#2478c8', 'stroke-width': 17 }));
}

export function createCard() {
  const pictures = Object.fromEntries(PICTURES.map((name) => [name, svg('image', { href: `jazyk/${name}.webp`, width: WIDTH, height: HEIGHT, class: 'mouth', visibility: 'hidden' })]));
  const arrows = Object.fromEntries(Object.entries(ARROWS).map(([name, arrow]) => [name, createArrow(arrow)]));
  const element = svg('g', { display: 'none' },
    svg('rect', { x: -14, y: -14, width: WIDTH + 28, height: HEIGHT + 28, rx: 46, fill: '#fff', stroke: '#6cc551', 'stroke-width': 10 }),
    ...Object.values(pictures), ...Object.values(arrows));
  return {
    element,
    /** Kroky [obrázek, sekundy, šipka] se opakují dokola. Šipky ostatních kroků zůstanou bledé. */
    update(steps, t) {
      const total = steps.reduce((sum, [, seconds]) => sum + seconds, 0);
      let rest = t % total;
      const [picture, , arrow] = steps.find(([, seconds]) => (rest < seconds ? true : (rest -= seconds, false))) ?? steps[0];
      const used = new Set(steps.map((step) => step[2]));
      for (const [name, image] of Object.entries(pictures)) image.setAttribute('visibility', name === picture ? 'inherit' : 'hidden');
      // Dvě šipky na stejném místě by se překrývaly, z dvojice nahoru a dolů je proto vidět jen ta, která platí.
      const single = used.has('nahoru') && used.has('dolu');
      for (const [name, part] of Object.entries(arrows)) {
        part.setAttribute('visibility', name === arrow || (used.has(name) && !single) ? 'inherit' : 'hidden');
        part.setAttribute('opacity', name === arrow ? 1 : .3);
      }
    },
  };
}
