// Cviky. Každý má název, pokyn, barvu a create(), které vrátí pomůcky a pózu v čase t.
//   sided   = v půlce se vymění noha
//   lens    = ukázat zvětšené chodidlo v lupě
//   group   = skupina ze seznamu groups
//   póza: side = otočení bokem (1 doprava, -1 doleva), nod = náklon hlavy zboku, tilt = zepředu, viz kostra.js
//   preview = čas, ze kterého je obrázek na kartičce, frame = jeho výřez, když se nevejde do běžného
import { svg } from '../../shared/game.js';
import { GROUND } from '../../shared/kostra.js';

const smooth = (p) => { const c = Math.max(0, Math.min(1, p)); return c * c * (3 - 2 * c); };
const swing = (t, period) => .5 - .5 * Math.cos((t / period) * 2 * Math.PI);
const lerp = (a, b, p) => a + (b - a) * p;
const round1 = (n) => Math.round(n * 10) / 10;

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

const SEAT = { side: 1, hip: [155, 308], hands: [[126, 326], [196, 304]], elbows: [-1, -1] };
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
/** Stolek k přidržení. */
const table = () => svg('g', {},
  svg('path', { d: `M262 236V${GROUND + 4}M330 236V${GROUND + 4}`, stroke: '#b2763a', 'stroke-width': 9, 'stroke-linecap': 'round' }),
  svg('rect', { x: 246, y: 226, width: 100, height: 14, rx: 7, fill: '#e8b06c' }));
const teddy = () => svg('g', {},
  svg('circle', { cx: -9, cy: -31, r: 6, fill: '#a9764a' }), svg('circle', { cx: 9, cy: -31, r: 6, fill: '#a9764a' }),
  svg('ellipse', { cy: -9, rx: 13, ry: 11, fill: '#c08a5a' }), svg('circle', { cy: -23, r: 12, fill: '#c08a5a' }),
  svg('ellipse', { cy: -19, rx: 6, ry: 5, fill: '#f0d9bd' }),
  svg('path', { d: 'M-4-25v1M4-25v1M0-21v1', stroke: '#33294a', 'stroke-width': 3, 'stroke-linecap': 'round' }));

/**
 * Obě chodidla zespodu, patami dolů. heart = prsty ohnuté k sobě a chodidla prohnutá do srdíčka,
 * out = paty a klouby pod palci u sebe, prsty vytlačené ven. Čísla popisují pravou půlku, levá je zrcadlo.
 */
function createSoles() {
  const [skin, line, pad] = ['#fbdcc6', '#cf9a7c', '#f3b79c'];
  const FLAT = [1, 54, 20, 60, 30, 50, 29, 36, 28, 20, 44, 8, 48, -8, 50, -20, 38, -31, 24, -33, 10, -35, 1, -30, 1, -18, 1, -8, 9, 0, 9, 14, 9, 28, 1, 36, 1, 54];
  const HEART = [1, 61, 12, 57, 26, 42, 36, 28, 46, 15, 55, 3, 53, -10, 50, -22, 38, -30, 28, -30, 16, -30, 1, -24, 1, -14, 1, -4, 3, 4, 3, 18, 3, 32, 1, 44, 1, 61];
  // Prsty od palce k malíku: poloměr a [odkud x, y, kam x, y] rovně, v srdíčku a vytlačené ven.
  const TOES = [
    [9.5, [12, -28, 12, -45], [17, -20, 11, -31], [13, -26, 23, -42]],
    [6.6, [26, -30, 28, -44], [27, -28, 25, -43], [27, -29, 39, -40]],
    [6, [35, -26, 39, -38], [36, -26, 38, -41], [35, -25, 48, -33]],
    [5.4, [42, -19, 48, -29], [44, -20, 49, -32], [42, -18, 55, -24]],
    [5, [46, -10, 54, -18], [49, -10, 55, -19], [46, -9, 58, -12]],
  ];
  const feet = [-1, 1].map((side) => {
    const sole = svg('path', { fill: skin, stroke: line, 'stroke-width': 2.5, 'stroke-linejoin': 'round' });
    const shade = svg('path', { fill: 'none', stroke: pad, 'stroke-width': 3, 'stroke-linecap': 'round', opacity: .8 });
    const stroke = (color, width) => svg('path', { fill: 'none', stroke: color, 'stroke-width': width, 'stroke-linecap': 'round' });
    const toes = TOES.map(([r]) => [stroke(line, 2 * r + 2.5), stroke(skin, 2 * r - 2.5)]);
    // Obrys prstů je pod chodidlem, výplň nad ním.
    const element = svg('g', { transform: `scale(${side} 1)` }, ...toes.map(([edge]) => edge), sole, ...toes.map(([, top]) => top), shade);
    return { element, sole, shade, toes };
  });
  const glow = svg('path', { d: 'M0 76C-34 44-72 14-69-20-66-56-24-66 0-44 24-66 66-56 69-20 72 14 34 44 0 76z', fill: '#ff9db0', stroke: '#ff5d73', 'stroke-width': 4, 'stroke-linejoin': 'round' });
  return {
    element: svg('g', {}, glow, ...feet.map((f) => f.element)),
    update(heart, out, t) {
      glow.setAttribute('transform', `scale(${1 + Math.sin(t * 5) * .015})`);
      glow.setAttribute('opacity', heart);
      const n = FLAT.map((v, i) => round1(lerp(v, HEART[i], heart)));
      const curves = [2, 8, 14, 20, 26, 32].map((i) => `C${n.slice(i, i + 6).join(' ')}`).join('');
      for (const { sole, shade, toes } of feet) {
        sole.setAttribute('d', `M${n[0]} ${n[1]}${curves}z`);
        shade.setAttribute('d', `M12-14Q26-6 40-12M${lerp(9, 7, heart)} 46Q${lerp(16, 11, heart)} 50 ${lerp(22, 15, heart)} 45`);
        TOES.forEach(([, flat, curled, spread], i) => {
          const [x1, y1, x2, y2] = flat.map((v, k) => round1(v + heart * (curled[k] - v) + out * (spread[k] - v)));
          for (const part of toes[i]) part.setAttribute('d', `M${x1} ${y1}L${x2} ${y2}`);
        });
      }
    },
  };
}

const LYING = -90;
/** Leh na zádech: hlava vlevo, ruce podél těla, h = jak vysoko je zvednutá pánev. Ramena zůstávají na zemi. */
function lie(t, h, pose) {
  const angle = Math.asin(h / 132) * (180 / Math.PI);
  return {
    side: 1, hip: [136 + Math.cos(angle * Math.PI / 180) * 132, 373 - h], lean: LYING + 5 - angle, tilt: 84 + angle + Math.sin(t * 1.5) * 3, nod: 5 + angle + Math.sin(t * 1.5) * 2,
    hands: [[319, 391], [314, 384]], elbows: [1, 1], ...pose,
  };
}
/** Dřep: p = 0 stoj, 1 úplně dole. */
const squat = (p, pose) => ({
  side: 1, hip: [lerp(186, 160, p), lerp(227, 334, p)], lean: p * 20, tilt: -p * 12,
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
    text: 'Sedni si a natáhni nohy. Zatni prsty v pěst. A zase je pořádně roztáhni.',
    create: () => ({
      // Sed na zemi, chodidla míří nahoru. Hýbou se hlavně prsty.
      pose(t) {
        const p = hold(t, .7, 1.1, .7, .7);
        const foot = { heel: [286, GROUND - 1], turn: -90 };
        return {
          side: 1, hip: [128, 374], lean: -8, tilt: 6 + Math.sin(t * 1.3) * 2, happy: p > .9,
          hands: [[84, 390], [104, 384]], elbows: [-1, -1],
          work: { ...foot, toe: lerp(-22, 50, p), arch: p * 4 }, rest: { ...foot, heel: [298, GROUND - 5] },
        };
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
        // Bambulky jsou za nohou, aby je prsty přikryly.
        behind: [stump(), ...balls], front: [basket],
        pose(t) {
          const beat = 3.4;
          const total = t % (beat * 3 + .8);
          const index = Math.min(2, Math.floor(total / beat));
          const p = total - index * beat;
          const reach = home[index][0] + 3;
          const [to, fy, angle, toe] = track(p, [
            [0, 246, GROUND, 0, 0],
            [.7, reach, GROUND - 24, 0, -25],
            [1.1, reach, GROUND - 17, 0, 30],
            [1.5, reach, GROUND - 17, 0, 36],
            [2.2, 344, GROUND - 58, 0, 36],
            [2.5, 344, GROUND - 58, 0, -25],
            [3.3, 246, GROUND, 0, 0],
          ]);
          carried.index = p > 1.1 && p < 2.35 ? index : -1;
          balls.forEach((ball, i) => {
            if (i === index && p >= 2.35) place(ball, [target[i][0], lerp(GROUND - 48, target[i][1], smooth((p - 2.35) / .25))]);
            else place(ball, i < index ? target[i] : home[i]);
          });
          return sit(t, { work: { reach: to, y: fy, angle, toe }, happy: p > 2.35 });
        },
        // Bambulka se drží pod prsty, jejich polohu zná až hotová kostra.
        after({ grip: [x, y] }) {
          if (carried.index >= 0) place(balls[carried.index], [x, Math.min(y, GROUND - 9)]);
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
    text: 'Přidrž se stolu. Paty nahoru, palce drží na zemi. Vydrž a pomalu dolů.',
    create: () => ({
      behind: [table()],
      pose(t) {
        const p = hold(t, 1.1, 1.5, 1.1, .7);
        const angle = p * 42;
        return {
          side: 1, hip: [182 + p * 5, 227 - p * 22], tilt: Math.sin(t * 1.2) * 2, happy: p > .9,
          hands: ['down', [264, 220]], elbows: [-1, 1],
          work: { x: 172, angle }, rest: { x: 186, angle },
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
    text: 'Udělej dřep, paty nech na zemi. A zase se zvedni.',
    create: () => ({
      pose(t) {
        const p = hold(t, 1, .7, 1, .8) * .8;
        return squat(p, { hands: ['down', 'down'], happy: p < .1 });
      },
    }),
  },
  {
    id: 'palce', group: 'nozky', title: 'Srdíčko', color: '#ffb3c7', preview: 1.4,
    text: 'Dej chodidla k sobě. Prsty ohni k sobě, uděláš srdíčko. A teď paty a klouby u sebe a prsty roztáhni ven.',
    create() {
      const soles = createSoles();
      return {
        behind: [stump()], front: [svg('g', { transform: 'translate(314 104) scale(1.02)' }, svg('circle', { r: 76, fill: '#e9f8ff', stroke: '#fff', 'stroke-width': 7 }), soles.element)],
        pose(t) {
          // Srdíčko, narovnat, prsty ven, narovnat.
          const [heart, out] = track(t % 7.6, [[0, 0, 0], [1.1, 1, 0], [2.9, 1, 0], [3.8, 0, 0], [4.9, 0, 1], [6.6, 0, 1], [7.6, 0, 0]]);
          soles.update(heart, out, t);
          return { ...sit(t, { work: { x: 222 }, rest: { x: 230 } }), happy: heart > .9 };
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
          side: 1, hip: [190, 227], lean: p * 5, tilt: p * 4, happy: p > .9,
          hands: [[lerp(192, 240, p), lerp(268, 212, p)], [lerp(206, 262, p), lerp(262, 214, p)]], elbows: [-1, -1],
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
          const x = track(t % 4.1, [[0, 306], [.9, 306], [2.3, 206], [4.1, 206]])[0];
          place(toy, [Math.floor(t / 4.1) % 2 ? 512 - x : x, GROUND + 6]);
          return lie(t, p * 62, {
            hands: [[lerp(319, 304, p), 391], [lerp(314, 299, p), 384]], happy: p > .9,
            work: { x: 330 }, rest: { x: 340 },
          });
        },
      };
    },
  },
  {
    id: 'klek', group: 'nozky', title: 'Prsty do špičky', color: '#c3b5f5', preview: .8, lens: true,
    text: 'Klekni si, prsty na nohou opři o zem a posaď se na paty. A vydrž!',
    create: () => ({
      // Jen se sedí a čeká, hýbe se dech a hlava.
      pose(t) {
        const breath = Math.sin(t * 1.6);
        const leg = (x) => ({ ankle: [x, 361], angle: 78, toe: -78, knee: [x + 66, 385] });
        return {
          side: 1, hip: [164, 334 + breath * .8], lean: 2, tilt: breath * 2, happy: t % 6 > 3,
          hands: [[212, 352], [222, 350]], elbows: [-1, -1], work: leg(158), rest: leg(166),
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
        behind: [toy],
        pose(t) {
          const p = hold(t, 1, .8, 1, .6);
          const [x, y] = [lerp(338, 322, p), lerp(384, 274, p)];
          const turn = lerp(-30, -62, p);
          place(toy, [x + lerp(26, 24, p), y - lerp(12, 14, p)], p * 60);
          return lie(t, 0, { happy: p > .9, work: { ankle: [x, y], turn }, rest: { ankle: [x + 8, y - 6], turn } });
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
        behind: [toy],
        pose(t) {
          const a = 8 + Math.sin(t * 1.9) * 22;
          const [x, y] = [272 + Math.sin(a * Math.PI / 180) * 142, 382 - Math.cos(a * Math.PI / 180) * 142];
          place(toy, [x + 20, y - 24], a * 2);
          const turn = a - 45;
          return lie(t, 0, { happy: true, work: { ankle: [x - 3, y], turn }, rest: { ankle: [x + 5, y], turn } });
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
        behind: [stump(), cloth],
        pose(t) {
          const p = t % 4.2;
          const [y, angle, toe] = track(p, [[0, GROUND - 26, 0, -26], [.5, GROUND - 18, 0, -20], [.9, GROUND - 17, 0, 36], [1.7, GROUND - 66, 0, 38], [2.6, GROUND - 66, 0, 38], [2.8, GROUND - 64, 0, -20], [4.2, GROUND - 26, 0, -26]]);
          held = p > .9 && p < 2.7;
          if (!held) place(cloth, [278, p >= 2.7 ? lerp(GROUND - 56, GROUND - 9, smooth((p - 2.7) / .5)) : GROUND - 9]);
          return sit(t, { work: { reach: 281, y, angle, toe }, happy: p > 1.7 && p < 2.7 });
        },
        after({ grip: [x, y] }) {
          if (held) place(cloth, [x, Math.min(y + 1, GROUND - 9)]);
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
            side: 1, hip: [172, 310], lean: 6, tilt: 4 + Math.sin(a) * 4, happy: y < 300,
            hands: [left ? [x - 6, y] : [184, 286], left ? [276, 296] : [x + 6, y]], elbows: [-1, -1],
            work: { x: 246, knee: [250, 316] }, rest: { ankle: [116, 372], angle: 62, toe: -62, knee: [178, 386] },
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
        // Chodidlo leží nártem na zemi, zvednutá noha se otáčí celá od kyčle.
        const lift = p * 48;
        const knee = [lerp(244, 296, p), lerp(385, 288, p)];
        const [dx, dy] = [Math.cos(lift * Math.PI / 180) * 70, Math.sin(lift * Math.PI / 180) * 70];
        return {
          side: -1, hip: [232, 306], lean: -74, tilt: 74 - p * 4, nod: 62 + p * 4, happy: p > .9, spread: 6,
          hands: [[150, 386], [166, 381]], elbows: [1, 1],
          rest: { ankle: [314, 388], turn: 180, mirror: -1, knee: [246, 385] },
          work: { ankle: [knee[0] + dx, knee[1] + 4 * (1 - p) - dy], turn: 180 + lift, mirror: -1, knee },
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
          hands: [[lerp(192, 238, p), lerp(268, 384, p)], [lerp(204, 256, p), lerp(264, 380, p)]], elbows: [-1, -1], happy: p > .9,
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
          // Ruce švihnou dopředu.
          hands: [[lerp(192, 294, up), lerp(268 + p * 100, 112, up)], [lerp(204, 306, up), lerp(264 + p * 100, 100, up)]],
          elbows: [-1, -1],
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
            hip: [lerp(250, 228, p), lerp(312, 236, p)], side: -1, lean: lerp(-72, -112, p), tilt: lerp(74, 96, p), nod: lerp(58, 50, p), spread: 6, happy: p > .9,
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
