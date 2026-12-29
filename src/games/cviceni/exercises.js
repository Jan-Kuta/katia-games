// Cviky. Každý má název, pokyn, barvu a create(), které vrátí pomůcky a pózu v čase t.
//   sided   = v půlce se vymění noha
//   lens    = ukázat zvětšené chodidlo v lupě
//   group   = skupina ze seznamu groups
//   preview = čas, ze kterého je obrázek na kartičce, frame = jeho výřez, když se nevejde do běžného
import { svg } from '../../shared/game.js';
import { GROUND } from '../../shared/kostra.js';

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

const SEAT = { hip: [155, 312], hands: [[112, 322], [206, 296]], elbows: [-1, 1] };
const sit = (t, pose) => ({
  ...SEAT, lean: 3, tilt: 4 + Math.sin(t * 1.3) * 3, rest: { x: 190 }, ...pose,
});

const place = (element, [x, y], angle = 0, size = 1) => element.setAttribute('transform', `translate(${x} ${y}) rotate(${angle}) scale(${size})`);

function ball(r, fill = '#ff5d73') {
  const k = r * .55;
  return svg('g', {}, svg('circle', { r, fill }),
    svg('path', { d: `M${-r} 0Q0 ${-k} ${r} 0M${-r} 0Q0 ${k} ${r} 0`, fill: 'none', stroke: '#fff', 'stroke-width': r * .22 }));
}
/** Srolovaný ručník z boku. */
const towel = (r = 16) => svg('g', {},
  svg('rect', { x: -r - 7, y: -r + 3, width: 2 * r + 14, height: 2 * r - 6, rx: 9, fill: '#c9584f' }),
  svg('circle', { r, fill: '#ef7f72' }),
  svg('path', { d: `M0 0q5-5 7 1t-7 8-12-7 9-14 15 9`, fill: 'none', stroke: '#fff', 'stroke-width': 2.500, 'stroke-linecap': 'round' }));
const tissue = () => svg('g', {},
  svg('path', { d: 'M-17-4Q-12-15-3-10 4-19 11-10 20-9 16 1 19 9 8 9 0 15-7 9-19 9-17-4z', fill: '#fff', stroke: '#a9b7d1', 'stroke-width': 2.500 }),
  svg('path', { d: 'M-8-3Q0 2 8-4M-4 6Q3 1 9 5', fill: 'none', stroke: '#a9b7d1', 'stroke-width': 2, 'stroke-linecap': 'round' }));
const teddy = () => svg('g', {},
  svg('circle', { cx: -9, cy: -31, r: 6, fill: '#a9764a' }), svg('circle', { cx: 9, cy: -31, r: 6, fill: '#a9764a' }),
  svg('ellipse', { cy: -9, rx: 13, ry: 11, fill: '#c08a5a' }), svg('circle', { cy: -23, r: 12, fill: '#c08a5a' }),
  svg('ellipse', { cy: -19, rx: 6, ry: 5, fill: '#f0d9bd' }),
  svg('path', { d: 'M-4-25v1M4-25v1M0-21v1', stroke: '#33294a', 'stroke-width': 3, 'stroke-linecap': 'round' }));

const LYING = -90;
/** Leh na zádech: hlava vlevo, h = jak vysoko je zvednutá pánev. Ramena zůstávají na zemi. */
function lie(t, h, pose) {
  const angle = Math.asin(h / 132) * (180 / Math.PI);
  return { hip: [92 + Math.cos(angle * Math.PI / 180) * 132, 376 - h], lean: LYING - angle, tilt: 84 + angle + Math.sin(t * 1.5) * 3, ...pose };
}
/** Dřep: p = 0 stoj, 1 úplně dole. */
const squat = (p, pose) => ({
  hip: [lerp(186, 164, p), lerp(232, 338, p)], lean: p * 14, tilt: -p * 10,
  work: { x: 176 }, rest: { x: 204 }, ...pose,
});

export const groups = {
  hlavni: 'Tři hlavní',
  nozky: 'Další na nožky',
  dalsi: 'Další cvičení',
};

export const exercises = [
  {
    id: 'pest', group: 'hlavni', title: 'Pěst z nožky', color: '#ffd0e8', preview: 1.2, sided: true, lens: true,
    text: 'Zatni prsty na noze v pěst. A zase je pořádně natáhni.',
    create: () => ({
      behind: [stump()],
      pose(t) {
        const p = hold(t, .7, 1.1, .7, .7);
        return sit(t, { work: { x: 246, angle: -20, toe: lerp(-32, 52, p), arch: p * 17 }, happy: p > .9 });
      },
    }),
  },
  {
    id: 'sbirani', group: 'hlavni', title: 'Sbírání', color: '#ffc9a3', preview: 1.9, sided: true, lens: true,
    text: 'Chytej bambulky prsty u nohou a dávej je do košíku.',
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
    id: 'rucnik', group: 'hlavni', title: 'Ručník', color: '#ffe0b8', preview: .4, sided: true, lens: true,
    text: 'Stoupni klenbou na srolovaný ručník a masíruj ji dopředu a dozadu.',
    create() {
      const roll = towel();
      return {
        behind: [stump()], front: [roll],
        pose(t) {
          const x = lerp(-28, 28, swing(t, 2.8));
          place(roll, [262 + x / 2, GROUND - 14], (x / 2 / 16) * 57);
          return sit(t, { work: { x: 250 + x, y: GROUND - 27, angle: x * -.12, toe: 10 + x * .2, arch: 6 } });
        },
      };
    },
  },
  {
    id: 'spicky', group: 'nozky', title: 'Na špičky', color: '#ffe08a', preview: 1.5,
    text: 'Paty nahoru, palce drží na zemi. Vydrž a pomalu dolů.',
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
    id: 'micky', group: 'nozky', title: 'Podávání míčků', color: '#b5e3a1', preview: 1.6,
    text: 'Chodidla k sobě, kolena od sebe. Podávej míček dokola.',
    create() {
      const toy = ball(15);
      return {
        front: [toy],
        pose(t) {
          // Míček přijde zprava, projde rukama a pokračuje doleva.
          const [x, y] = track(t % 4.2, [[0, 400, 385], [.9, 296, 300], [1.6, 214, 318], [2, 186, 318], [2.7, 104, 300], [3.6, 0, 385], [4.2, 0, 385]]);
          place(toy, [x, y], x * 3);
          const foot = (side) => ({ x: 200 + side, y: 392, turn: -90, mirror: -side, knee: [200 + side * 92, 364] });
          return {
            floor: true, handsFront: true, hip: [200, 346], tilt: (x - 200) * .05, spread: 26, happy: x > 100 && x < 300,
            hands: [[Math.max(104, Math.min(178, x - 16)), y > 330 ? 330 : y + 12], [Math.min(296, Math.max(222, x + 16)), y > 330 ? 330 : y + 12]], elbows: [-1, 1],
            work: foot(-1), rest: foot(1),
          };
        },
      };
    },
  },
  {
    id: 'drepy', group: 'nozky', title: 'Dřepy', color: '#ffe08a', preview: 1.4,
    text: 'Chytněte se za ruce a střídejte se ve dřepech.',
    create: () => ({
      pose(t) {
        const p = hold(t, 1, .7, 1, .8) * .8;
        const y = lerp(172, 262, p);
        return squat(p, { hands: [[288, y + 8], [306, y]], elbows: [-1, -1], happy: p < .1 });
      },
    }),
  },
  {
    id: 'palce', group: 'nozky', title: 'Palce k sobě', color: '#ffb3c7', preview: 1.4,
    text: 'Dej chodidla k sobě a dotkni se palci. Uděláš srdíčko.',
    create() {
      const toes = [[-13, -45, 11.500], [5, -45, 7], [16, -40, 6], [24, -32, 5.500], [30, -23, 5]];
      const sole = (side) => svg('g', {}, svg('g', { transform: `scale(${side} 1)` },
        svg('path', { d: 'M-20-30Q0-46 24-26 34-4 20 18 24 52 4 54-16 54-14 28-10 6-20-30z', fill: '#fbdcc6', stroke: '#d9a88c', 'stroke-width': 2.500 }),
        ...toes.map(([cx, cy, r]) => svg('circle', { cx, cy, r, fill: '#fbdcc6', stroke: '#d9a88c', 'stroke-width': 2.500 }))));
      const [left, right] = [sole(-1), sole(1)];
      const heart = svg('path', { d: 'M0 18C-30-2-20-22-9-20q7 1 9 9 2-8 9-9C20-22 30-2 0 18z', fill: '#ff5d73' });
      const bubble = svg('g', { transform: 'translate(322 102)' }, svg('circle', { r: 72, fill: '#e9f8ff', stroke: '#fff', 'stroke-width': 7 }), left, right, heart);
      return {
        behind: [stump()], front: [bubble],
        pose(t) {
          const p = hold(t, .8, 1.2, .8, .7);
          left.setAttribute('transform', `translate(${lerp(-33, -25, p)} 6) rotate(${lerp(-8, 6, p)} 0 50)`);
          right.setAttribute('transform', `translate(${lerp(33, 25, p)} 6) rotate(${lerp(8, -6, p)} 0 50)`);
          place(heart, [0, -32], 0, p > .9 ? .8 + Math.sin(t * 6) * .06 : 0);
          return { ...sit(t, { work: { x: 218 }, rest: { x: 226 } }), happy: p > .9 };
        },
      };
    },
  },
  {
    id: 'koleno', group: 'nozky', title: 'Koleno nahoru', color: '#a9dcf5', preview: 1.3, sided: true,
    text: 'Stůj na jedné noze. Zvedni koleno vysoko a dotkni se ho rukama.',
    create: () => ({
      pose(t) {
        const p = hold(t, .9, .9, .9, .5);
        return {
          hip: [190, 230], lean: p * 5, tilt: p * 4, happy: p > .9,
          hands: [[lerp(134, 236, p), lerp(256, 212, p)], [lerp(246, 262, p), lerp(256, 214, p)]], elbows: [-1, lerp(1, -1, p)],
          rest: { x: 184 }, work: { x: lerp(172, 236, p), y: lerp(GROUND, 306, p), angle: 10 * p },
        };
      },
    }),
  },
  {
    id: 'hracky', group: 'nozky', title: 'Most s hračkou', color: '#ffc9a3', preview: 1.6, frame: '10 70 400 390',
    text: 'Lehni si na záda. Zvedni zadek a podej hračku pod tělem.',
    create() {
      const toy = teddy();
      return {
        behind: [toy],
        pose(t) {
          const p = hold(t, .8, 1.7, .8, .8);
          const x = track(t % 4.1, [[0, 262], [.9, 262], [2.3, 170], [4.1, 170]])[0];
          place(toy, [Math.floor(t / 4.1) % 2 ? 432 - x : x, GROUND + 2]);
          return lie(t, p * 62, {
            hands: [[lerp(236, 222, p), 398], [lerp(240, 226, p), 390]], elbows: [1, 1], happy: p > .9,
            work: { x: 296 }, rest: { x: 310 },
          });
        },
      };
    },
  },
  {
    id: 'klek', group: 'nozky', title: 'Prsty do špičky', color: '#c3b5f5', preview: .8, lens: true,
    text: 'Klekni si, prsty ohni do špičky a posaď se na paty.',
    create: () => ({
      pose(t) {
        const p = hold(t, 1, 1.6, 1, .5);
        const leg = (x) => ({ x: x - 8, y: GROUND, angle: 62, toe: -62, knee: [x + 84, 386] });
        return {
          hip: [lerp(196, 166, p), lerp(312, 334, p)], tilt: Math.sin(t * 1.4) * 3, happy: p > .9,
          hands: [[lerp(140, 196, p), lerp(330, 356, p)], [lerp(252, 236, p), lerp(330, 356, p)]], elbows: [-1, 1],
          work: leg(142), rest: leg(152),
        };
      },
    }),
  },
  {
    id: 'balon', group: 'nozky', title: 'Balón mezi nohy', color: '#bfe8e0', preview: 1.2, frame: '10 70 400 390',
    text: 'Lehni si. Chytni balón mezi chodidla, zvedni ho a zase polož.',
    create() {
      const toy = ball(27, '#ff8fb0');
      return {
        front: [toy],
        pose(t) {
          const p = hold(t, 1, .8, 1, .6);
          const x = lerp(318, 292, p);
          const y = lerp(GROUND, 292, p);
          place(toy, [x + 34, y - 22], p * 60);
          return lie(t, 0, {
            hands: [[256, 400], [262, 386]], elbows: [1, 1], happy: p > .9,
            work: { x, y, angle: -30 - p * 20 }, rest: { x: x + 12, y: y - 6, angle: -30 - p * 20 },
          });
        },
      };
    },
  },
  {
    id: 'kyvani', group: 'nozky', title: 'Kývání s balónem', color: '#d9f0a8', preview: .7, frame: '10 70 400 390',
    text: 'Lehni si, nohy s balónem nahoru a kývej ze strany na stranu.',
    create() {
      const toy = ball(27, '#4db6e8');
      return {
        front: [toy],
        pose(t) {
          const a = Math.sin(t * 1.9) * 24;
          const x = 230 + Math.sin(a * Math.PI / 180) * 132;
          const y = 380 - Math.cos(a * Math.PI / 180) * 132;
          place(toy, [x + 10, y - 30], a * 2);
          return lie(t, 0, {
            hands: [[256, 400], [262, 386]], elbows: [1, 1], happy: true,
            work: { x: x - 8, y: y + 4, turn: a - 50 }, rest: { x: x + 8, y, turn: a - 50 },
          });
        },
      };
    },
  },
  {
    id: 'valecek', group: 'nozky', title: 'Zvedni kapesník', color: '#ffd9b0', preview: 1.9, sided: true, lens: true,
    text: 'Chytni kapesník prsty u nohy, zvedni ho a zase pusť.',
    create() {
      const cloth = tissue();
      let held = false;
      return {
        behind: [stump()], front: [cloth],
        pose(t) {
          const p = t % 4.2;
          const [y, angle, toe] = track(p, [[0, GROUND - 14, 0, -26], [.5, GROUND - 4, 4, -20], [.9, GROUND - 4, 4, 42], [1.7, GROUND - 58, -8, 44], [2.6, GROUND - 58, -8, 44], [2.8, GROUND - 56, -6, -20], [4.2, GROUND - 14, 0, -26]]);
          held = p > .9 && p < 2.7;
          if (!held) place(cloth, [278, p >= 2.7 ? lerp(GROUND - 52, GROUND - 9, smooth((p - 2.7) / .5)) : GROUND - 9]);
          return sit(t, { work: { x: 232, y, angle, toe }, happy: p > 1.7 && p < 2.7 });
        },
        after([x, y]) {
          if (held) place(cloth, [x + 2, Math.min(y + 5, GROUND - 9)]);
        },
      };
    },
  },
  {
    id: 'rytir', group: 'nozky', title: 'Rytíř', color: '#cfe0ff', preview: 1.2, sided: true,
    text: 'Klekni si jako rytíř a podávej míček pod kolenem.',
    create() {
      const toy = ball(14, '#ffb52e');
      return {
        behind: [toy],
        pose(t) {
          // Míček krouží: pod kolenem na druhou stranu a vrchem zpátky.
          const a = -(t / 3.4) * 2 * Math.PI;
          const [x, y] = [232 + Math.cos(a) * 58, 312 - Math.sin(a) * 40];
          place(toy, [x, y], a * 60);
          const left = x < 232;
          return {
            hip: [172, 312], lean: 6, tilt: 4 + Math.sin(a) * 4, happy: y < 300,
            hands: [left ? [x - 6, y] : [184, 286], left ? [276, 296] : [x + 6, y]], elbows: [-1, -1],
            work: { x: 246, knee: [250, 316] }, rest: { x: 98, y: GROUND, angle: 60, toe: -60, knee: [178, 386] },
          };
        },
      };
    },
  },
  {
    id: 'pejsek', group: 'nozky', title: 'Pejsek', color: '#f3d3b0', preview: 1.1, sided: true,
    text: 'Klekni si na všechny čtyři a zvedej nohu jako pejsek.',
    create: () => ({
      pose(t) {
        const p = hold(t, .8, .9, .8, .5);
        return {
          hip: [246, 304], lean: -72, tilt: 74 - p * 4, happy: p > .9, spread: 6,
          hands: [[150, 392], [172, 386]], elbows: [1, 1],
          rest: { x: 320, y: GROUND, angle: 20, knee: [252, 384] },
          work: { x: lerp(326, 352, p), y: lerp(GROUND, 296, p), angle: 20, turn: p * 20, knee: [lerp(258, 312, p), lerp(388, 324, p)] },
        };
      },
    }),
  },
  {
    id: 'zaba', group: 'nozky', title: 'Žába', color: '#a8dfa0', preview: 1.2,
    text: 'Dřepni si na bobek jako žába a zase se zvedni.',
    create: () => ({
      pose(t) {
        const p = hold(t, 1, 1.2, 1, .5);
        return squat(p, {
          hands: [[lerp(134, 222, p), lerp(256, 384, p)], [lerp(246, 262, p), lerp(256, 386, p)]], elbows: [-1, 1], happy: p > .9,
        });
      },
    }),
  },
  {
    id: 'vyskok', group: 'nozky', title: 'Výskok', color: '#ffe9a0', preview: 1.45,
    text: 'Udělej dřep a vyskoč nahoru!',
    create: () => ({
      pose(t) {
        const [p, jump] = track(t % 2.6, [[0, 0, 0], [.8, .8, 0], [1.1, .8, 0], [1.4, 0, 46], [1.75, .3, 0], [2.1, 0, 0], [2.6, 0, 0]]);
        const pose = squat(p, { happy: jump > 5 });
        const foot = (x) => ({ x, y: GROUND - jump, angle: jump * .8 });
        const up = jump / 46;
        return {
          ...pose, hip: [pose.hip[0], pose.hip[1] - jump],
          hands: [[lerp(140, 104, up), lerp(256 + p * 70, 40, up)], [lerp(250, 276, up), lerp(256 + p * 70, 40, up)]],
          elbows: [lerp(-1, 1, up), lerp(1, -1, up)],
          work: foot(176), rest: foot(204),
        };
      },
    }),
  },
  {
    id: 'most', group: 'dalsi', title: 'Míček pod mostem', color: '#c9ecff', preview: 1.5,
    text: 'Udělej most. Míček pod tebou projede!',
    create() {
      const toy = ball(15, '#b9d92e');
      return {
        behind: [toy],
        pose(t) {
          const p = hold(t, .9, 2, .9, .6);
          const x = track(t % 4.4, [[0, 480], [.8, 440], [3, -60], [4.4, -60]])[0];
          place(toy, [x, GROUND - 15], x * 3.6);
          const y = lerp(GROUND, GROUND, p);
          return {
            hip: [lerp(250, 228, p), lerp(312, 236, p)], lean: lerp(-72, -112, p), tilt: lerp(74, 96, p), spread: 6, happy: p > .9,
            hands: [[lerp(158, 96, p), 392], [lerp(180, 112, p), 388]], elbows: [1, 1],
            work: { x: lerp(318, 296, p), y, angle: lerp(20, 12, p), ...p < .5 ? { knee: [256, 384 - p * 60] } : {} },
            rest: { x: lerp(326, 308, p), y, angle: lerp(20, 12, p), ...p < .5 ? { knee: [264, 384 - p * 60] } : {} },
          };
        },
      };
    },
  },
  {
    id: 'sklenice', group: 'dalsi', title: 'Chyť míček', color: '#ffe3a6', preview: 1.75,
    text: 'Pošlete si míček po zemi a chyť ho do sklenice.',
    create() {
      const toy = ball(12, '#b9d92e');
      const glass = svg('g', {},
        svg('path', { d: 'M-24-19H18Q23 0 18 19H-24z', fill: '#bfe6ff', opacity: .75, stroke: '#6fb6df', 'stroke-width': 3, 'stroke-linejoin': 'round' }),
        svg('ellipse', { cx: -24, rx: 6, ry: 19, fill: '#e9f8ff', stroke: '#6fb6df', 'stroke-width': 3 }));
      return {
        front: [toy, glass],
        pose(t) {
          // Míček se přikutálí, sklenice ho přiklopí a potom ho pošle zpátky.
          const p = t % 4.4;
          const x = track(p, [[0, 460], [1.6, 306], [2.8, 306], [4.2, 470], [4.4, 470]])[0];
          const [gx, gy, turn] = track(p, [[0, 276, 330, 150], [1.2, 288, 350, 170], [1.7, 302, 380, 180], [2.7, 302, 380, 180], [3.1, 276, 340, 150], [4.4, 276, 330, 150]]);
          place(toy, [x, GROUND - 12], x * 4.5);
          place(glass, [gx, gy], turn);
          const foot = (side) => ({ x: 200 + side, y: 392, turn: -90, mirror: -side, knee: [200 + side * 84, 366] });
          return {
            floor: true, handsFront: true, hip: [190, 346], lean: 4, tilt: 6, spread: 26, happy: p > 1.7 && p < 2.8,
            hands: [[112, 344], [gx - 14, gy - 10]], elbows: [-1, -1], work: foot(-1), rest: foot(1),
          };
        },
      };
    },
  },
  {
    id: 'kapesnik', group: 'dalsi', title: 'Padá kapesník', color: '#e3d6ff', preview: 1.5,
    text: 'Někdo pustí kapesník. Chyť ho do mísy, než spadne!',
    create() {
      const cloth = tissue();
      const bowl = svg('g', {},
        svg('path', { d: 'M-42-10H42Q38 26 0 26-38 26-42-10z', fill: '#4db6e8' }),
        svg('ellipse', { cy: -10, rx: 42, ry: 9, fill: '#2f8fc0' }));
      return {
        front: [cloth, bowl],
        pose(t) {
          // Pokaždé padá jinam, postavička pro něj dojde s mísou.
          const round = Math.floor(t / 3.6);
          const p = t % 3.6;
          const goal = [270, 130, 300, 110][round % 4];
          const before = round ? [270, 130, 300, 110][(round - 1) % 4] : 200;
          const x = lerp(before, goal, smooth((p - .3) / 1.3));
          const move = Math.sin(Math.PI * smooth((p - .3) / 1.3));
          const caught = p > 2;
          const down = smooth(p / 2);
          const deep = caught ? 1 - smooth((p - 2.2) / .8) : smooth((p - 1.2) / .7);
          const y = 268 + deep * 52;
          place(cloth, caught ? [x, y - 16] : [goal + Math.sin(p * 5) * 22 * (1 - down), lerp(20, y - 16, down)], caught ? 0 : Math.sin(p * 5) * 24);
          place(bowl, [x, y]);
          const steps = Math.sin(p * 14) * move;
          const hip = x - 10;
          return {
            handsFront: true, hip: [hip, 232 + deep * 48], lean: deep * 5, tilt: caught ? 4 : -6, happy: caught,
            hands: [[x - 42, y - 2], [x + 42, y - 2]], elbows: [-1, 1],
            work: { x: hip - 14 + steps * 8, y: GROUND - Math.max(0, steps) * 14 }, rest: { x: hip + 14 - steps * 8, y: GROUND - Math.max(0, -steps) * 14 },
          };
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
