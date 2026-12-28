// Cviky. Každý má název, pokyn, barvu a create(), které vrátí pomůcky a pózu v čase t.
//   sided   = v půlce se vymění noha
//   lens    = ukázat zvětšené chodidlo v lupě
//   preview = čas, ze kterého je obrázek na kartičce
import { svg } from '../../shared/game.js';
import { GROUND } from '../../shared/dredik.js';

const smooth = (p) => { const c = Math.max(0, Math.min(1, p)); return c * c * (3 - 2 * c); };
const swing = (t, period) => .5 - .5 * Math.cos((t / period) * 2 * Math.PI);
const lerp = (a, b, p) => a + (b - a) * p;

/** Nahoru, výdrž, dolů, odpočinek. Vrací 0 až 1. */
function hold(t, up, stay, down, rest) {
  const p = t % (up + stay + down + rest);
  if (p < up) return smooth(p / up);
  if (p < up + stay) return 1;
  return 1 - smooth((p - up - stay) / down);
}
/** Plynulý průchod body [čas, hodnota…]. */
function track(t, keys) {
  const next = keys.findIndex((k) => k[0] > t);
  if (next < 0) return keys.at(-1).slice(1);
  if (next === 0) return keys[0].slice(1);
  const a = keys[next - 1];
  const b = keys[next];
  const p = smooth((t - a[0]) / (b[0] - a[0]));
  return a.slice(1).map((v, i) => lerp(v, b[i + 1], p));
}

const stump = () => svg('g', {},
  svg('path', { d: `M112 332L104 ${GROUND + 6}Q155 ${GROUND + 16} 206 ${GROUND + 6}L198 332z`, fill: '#b98252' }),
  svg('path', { d: 'M126 350l-3 36M150 354v42M178 350l3 30', stroke: '#99673c', 'stroke-width': 4, 'stroke-linecap': 'round' }),
  svg('ellipse', { cx: 155, cy: 332, rx: 45, ry: 12, fill: '#e8bd8a' }),
  svg('ellipse', { cx: 155, cy: 332, rx: 24, ry: 6, fill: 'none', stroke: '#c9955f', 'stroke-width': 3 }));

const SEAT = { hip: [155, 312], hands: [[112, 322], [206, 296]] };
const sit = (t, pose) => ({
  ...SEAT, lean: 3, tilt: 4 + Math.sin(t * 1.3) * 3, rest: { x: 190 }, ...pose,
});

/** Krok na místě, země ubíhá dozadu. */
function step(t, period, reach) {
  const p = (((t / period) % 1) + 1) % 1;
  if (p < .5) return { x: reach - p * 4 * reach, lift: 0 };
  const q = (p - .5) * 2;
  return { x: -reach + smooth(q) * 2 * reach, lift: Math.sin(q * Math.PI) };
}

export const exercises = [
  {
    id: 'spicky', title: 'Na špičky', color: '#ffe08a', preview: 1.5,
    text: 'Vytáhni se na špičky, vydrž a pomalu dolů.',
    create: () => ({
      pose(t) {
        const p = hold(t, 1.1, 1.5, 1.1, .7);
        const angle = p * 42;
        const y = 232 - p * 25;
        return {
          hip: [190, y], tilt: Math.sin(t * 1.2) * 2, happy: p > .9,
          hands: [[lerp(136, 98, p), lerp(258, 58, p)], [lerp(244, 282, p), lerp(258, 58, p)]],
          elbows: [1, -1],
          work: { x: 172, angle }, rest: { x: 200, angle },
        };
      },
    }),
  },
  {
    id: 'paty', title: 'Po patách', color: '#b5e3a1', preview: .3,
    text: 'Choď po patách, špičky koukají nahoru.',
    create: () => ({
      pose(t) {
        const period = 1.7;
        const a = step(t, period, 26);
        const b = step(t + period / 2, period, 26);
        const bob = Math.abs(Math.sin((t / period) * 2 * Math.PI)) * 4;
        return {
          hip: [190, 234 - bob], lean: -3, tilt: Math.sin((t / period) * 2 * Math.PI) * 4,
          hands: [[106 + a.x * .4, 212], [276 - a.x * .4, 212]],
          work: { x: 184 + a.x, y: GROUND - a.lift * 20, angle: -27, toe: -8 },
          rest: { x: 184 + b.x, y: GROUND - b.lift * 20, angle: -27, toe: -8 },
          scroll: (t / period) * 104,
        };
      },
    }),
  },
  {
    id: 'cap', title: 'Čáp', color: '#a9dcf5', preview: 2, sided: true,
    text: 'Stůj na jedné noze jako čáp.',
    create: () => ({
      pose(t) {
        const p = smooth(t / 1.2);
        const wobble = Math.sin(t * 1.9) * 2.2 * p;
        return {
          hip: [190 + wobble, 230], lean: wobble, tilt: -wobble * 1.5,
          hands: [[lerp(135, 92, p), lerp(256, 160 + wobble * 5, p)], [lerp(245, 290, p), lerp(256, 160 - wobble * 5, p)]],
          rest: { x: 178, arch: 3 + wobble },
          work: { x: lerp(172, 205, p), y: lerp(GROUND, 338, p), angle: 14 * p, toe: 4 },
        };
      },
    }),
  },
  {
    id: 'micek', title: 'Míček', color: '#ffb3c7', preview: .4, sided: true, lens: true,
    text: 'Kutálej míček pod chodidlem, dopředu a dozadu.',
    create() {
      const ball = svg('g', {},
        svg('circle', { r: 17, fill: '#ff5d73' }),
        svg('path', { d: 'M-17 0Q0-9 17 0M-17 0Q0 9 17 0', fill: 'none', stroke: '#fff', 'stroke-width': 4 }));
      return {
        behind: [stump()], front: [ball],
        pose(t) {
          const x = lerp(-34, 34, swing(t, 2.6));
          const center = 262 + x / 2;
          ball.setAttribute('transform', `translate(${center} ${GROUND - 17}) rotate(${(x / 2 / 17) * 57})`);
          return sit(t, { work: { x: 250 + x, y: GROUND - 33, angle: x * -.12, toe: 6 + x * .2, arch: 3 } });
        },
      };
    },
  },
  {
    id: 'pidalka', title: 'Píďalka', color: '#c3b5f5', preview: .75, sided: true, lens: true,
    text: 'Krč a natahuj chodidlo, ať leze jako píďalka.',
    create: () => ({
      behind: [stump()],
      pose(t) {
        const steps = 4;
        const beat = 1.5;
        const move = 17;
        const p = t % (steps * beat + 1.2);
        if (p > steps * beat) {
          const back = (p - steps * beat) / 1.2;
          return sit(t, { work: { x: 212 + steps * move * (1 - smooth(back)), y: GROUND - Math.sin(back * Math.PI) * 16 } });
        }
        const index = Math.floor(p / beat);
        const q = (p % beat) / beat;
        // Nejdřív se pata přitáhne k prstům, pak se prsty natáhnou dopředu.
        const arch = 21 * (q < .5 ? smooth(q * 2) : 1 - smooth(q * 2 - 1));
        return sit(t, { work: { x: 212 + index * move + move * smooth(q * 2), arch, toe: arch * 1.2 } });
      },
    }),
  },
  {
    id: 'sbirani', title: 'Sbírání', color: '#ffc9a3', preview: 1.9, sided: true, lens: true,
    text: 'Chytej bambulky do prstů a dávej je do košíku.',
    create() {
      const colors = ['#ff5d73', '#4db6e8', '#ffb52e'];
      const home = [[262, GROUND - 9], [283, GROUND - 9], [304, GROUND - 9]];
      const target = [[338, GROUND - 28], [362, GROUND - 28], [350, GROUND - 34]];
      const balls = colors.map((fill) => svg('g', {},
        svg('circle', { r: 10, fill }),
        svg('circle', { r: 8, fill: 'none', stroke: '#fff', 'stroke-width': 3, 'stroke-dasharray': '1 5', opacity: .7 })));
      const basket = svg('g', {},
        svg('path', { d: `M322 ${GROUND - 26}h56l-7 34h-42z`, fill: '#d89b55' }),
        svg('path', { d: `M325 ${GROUND - 13}h50M328 ${GROUND - 2}h44`, stroke: '#b2763a', 'stroke-width': 4 }),
        svg('rect', { x: 318, y: GROUND - 31, width: 64, height: 9, rx: 4.500, fill: '#e8b06c' }));
      const carried = { index: -1 };
      const place = (element, [x, y]) => element.setAttribute('transform', `translate(${x} ${y})`);
      return {
        behind: [stump()], front: [...balls, basket],
        pose(t) {
          const beat = 3.4;
          const total = t % (beat * 3 + .8);
          const index = Math.min(2, Math.floor(total / beat));
          const p = total - index * beat;
          const x = home[index][0] - 46;
          const [fx, fy, angle, toe] = track(p, [
            [0, 206, GROUND, 0, 0],
            [.7, x, GROUND - 14, 0, -25],
            [1.1, x, GROUND - 4, 4, 38],
            [1.5, x, GROUND - 4, 4, 42],
            [2.2, 296, GROUND - 50, -8, 42],
            [2.5, 296, GROUND - 50, -4, -15],
            [3.3, 206, GROUND, 0, 0],
          ]);
          carried.index = p > 1.1 && p < 2.35 ? index : -1;
          balls.forEach((ball, i) => {
            if (i === index && p >= 2.35) place(ball, [target[i][0], lerp(GROUND - 52, target[i][1], smooth((p - 2.35) / .25))]);
            else place(ball, i < index ? target[i] : home[i]);
          });
          return sit(t, { work: { x: fx, y: fy, angle, toe }, happy: p > 2.35 });
        },
        // Bambulka se drží prstů, jejich polohu zná až hotová kostra.
        after([x, y]) {
          if (carried.index >= 0) place(balls[carried.index], [x + 1, Math.min(y + 4, GROUND - 9)]);
        },
      };
    },
  },
  {
    id: 'tleskani', title: 'Tleskání', color: '#ffd0e8', preview: .9,
    text: 'Posaď se a tleskej chodidly o sebe.',
    create() {
      const clap = svg('g', { stroke: '#ffb52e', 'stroke-width': 5, 'stroke-linecap': 'round' },
        svg('path', { d: 'M200 336v-14M184 340l-7-11M216 340l7-11' }));
      return {
        front: [clap],
        pose(t) {
          const p = hold(t, .45, .35, .45, .25);
          const gap = lerp(36, 1, p);
          clap.setAttribute('opacity', p > .97 ? 1 : 0);
          const foot = (side) => ({
            x: 200 + side * gap, y: 392, turn: -90 + (1 - p) * -14, mirror: -side,
            knee: [200 + side * (96 - p * 4), 372 - p * 8],
          });
          return {
            floor: true, hip: [200, 346], tilt: Math.sin(t * 2) * 4, spread: 26, happy: p > .9,
            hands: [[106 + p * 4, 340], [294 - p * 4, 340]], elbows: [1, -1],
            work: foot(-1), rest: foot(1),
          };
        },
      };
    },
  },
  {
    id: 'krouzky', title: 'Kroužky', color: '#bfe8e0', preview: 2.2, sided: true, lens: true,
    text: 'Zvedni nohu a maluj špičkou kroužky.',
    create() {
      const colors = ['#ff5d73', '#ffb52e', '#6cc551', '#4db6e8', '#b07be0'];
      const ring = colors.map((stroke, i) => svg('ellipse', {
        cx: 322, cy: 318, rx: 24, ry: 30, fill: 'none', stroke, 'stroke-width': 6, 'stroke-linecap': 'round',
        pathLength: 100, 'stroke-dasharray': '20.5 100', 'stroke-dashoffset': -i * 20,
      }));
      return {
        behind: [stump()], front: ring,
        pose(t) {
          const angle = (t / 2.6) * 2 * Math.PI;
          const drawn = ((t / 2.6) % 1) * 5;
          ring.forEach((arc, i) => arc.setAttribute('opacity', t > 2.6 || drawn > i + .5 ? .85 : 0));
          return sit(t, {
            lean: -4,
            work: { x: 268 + Math.cos(angle) * 11, y: 352 + Math.sin(angle) * 9, angle: -18 + Math.sin(angle) * 20, toe: Math.sin(angle) * 10 },
          });
        },
      };
    },
  },
];

/** Radost po docvičení. */
export function dance(t) {
  const p = Math.sin(t * 7);
  const jump = Math.abs(Math.sin(t * 7)) * 16;
  return {
    hip: [190 + p * 6, 234 - jump], lean: p * 5, tilt: -p * 9, happy: true,
    hands: [[98 + p * 8, 70 - jump], [282 + p * 8, 70 - jump]],
    work: { x: 172, y: GROUND - jump, angle: jump }, rest: { x: 200, y: GROUND - jump, angle: jump },
  };
}
