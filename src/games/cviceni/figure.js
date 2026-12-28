// Dredík: dlouhonohý pakůň s dredy. Kostra se skládá za běhu, póza určuje jen
// polohu boků, rukou a chodidel, kolena a lokty se dopočítají.
import { svg } from '../../shared/game.js';

export const GROUND = 400;
const FUR = '#8fa9c9';
const FAR = '#7690b3';
const LIGHT = '#fbeede';
const HAIR = '#5a4a7d';
const SHORTS = '#ff9a4d';
const FAR_SHORTS = '#e07f35';
const INK = '#33294a';

const DEG = Math.PI / 180;
const round = (n) => Math.round(n * 10) / 10;
const at = ([x, y]) => `${round(x)} ${round(y)}`;
const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const rotate = ([x, y], degrees) => {
  const c = Math.cos(degrees * DEG);
  const s = Math.sin(degrees * DEG);
  return [x * c - y * s, x * s + y * c];
};
const add = (a, b) => [a[0] + b[0], a[1] + b[1]];

function joint(from, to, length, bend) {
  const dx = to[0] - from[0];
  const dy = to[1] - from[1];
  const distance = Math.max(1, Math.hypot(dx, dy));
  const height = Math.sqrt(Math.max(0, length ** 2 - (distance / 2) ** 2)) * bend;
  return [from[0] + dx / 2 + (dy / distance) * height, from[1] + dy / 2 - (dx / distance) * height];
}
const limbPath = (a, b, c) => `M${at(a)}L${at(mix(b, a, .3))}Q${at(b)} ${at(mix(b, c, .3))}L${at(c)}`;

// Prameny: [začátek, ohyb, konec, barva korálku]. Zrcadlí se na druhou stranu.
const BACK_HAIR = [
  [[20, -30], [62, -20], [66, 44], '#ff5d73'],
  [[20, -30], [54, 0], [50, 62], '#ffd54a'],
  [[10, -30], [36, 0], [32, 66]],
];
const FRONT_HAIR = [
  [[4, -48], [58, -52], [59, 18], '#4db6e8'],
  [[2, -48], [44, -48], [46, -2]],
  [[0, -48], [28, -46], [29, -20], '#b07be0'],
  [[0, -48], [12, -42], [10, -23]],
];
const SLOTS = [[0, -58], [-40, -44], [40, -44], [-58, -12], [58, -12], [-62, 24], [62, 24], [0, -32]];

export function butterfly(color) {
  const wing = (side) => svg('g', { transform: `scale(${side} 1)` },
    svg('path', { d: 'M1 0C4-20 26-24 25-9 24 0 12 3 1 1z', fill: color }),
    svg('path', { d: 'M1 1C14 1 20 8 16 14 11 20 3 12 1 3z', fill: color }),
    svg('circle', { cx: 16, cy: -9, r: 4, fill: '#fff', opacity: .8 }));
  return svg('g', { class: 'butterfly' },
    svg('g', { class: 'wings' }, wing(1), wing(-1)),
    svg('path', { d: 'M0-6Q-2-14-7-15M0-6Q2-14 7-15', fill: 'none', stroke: INK, 'stroke-width': 1.5, 'stroke-linecap': 'round' }),
    svg('ellipse', { cy: 2, rx: 2.8, ry: 9, fill: INK }));
}

function createFoot(color) {
  const sole = svg('path', { fill: LIGHT });
  const top = svg('path', { fill: color });
  const toes = svg('g', {},
    svg('ellipse', { cx: 9, cy: -13, rx: 9, ry: 7, fill: color }),
    svg('ellipse', { cx: 11, cy: -8.5, rx: 11, ry: 8.500, fill: LIGHT }),
    svg('ellipse', { cx: 17, cy: -11, rx: 3.500, ry: 2.500, fill: '#fff', opacity: .8 }));
  const element = svg('g', {}, toes, sole, top);

  /**
   * x = kotník nad zemí, y = výška podložky. angle > 0 zvedá patu, < 0 špičku.
   * toe = úhel prstů, arch = vyklenutí klenby, turn a mirror = celé chodidlo jinak.
   */
  function update({ x, y = GROUND, angle = 0, toe = angle > 0 ? -angle : 0, arch = 0, turn = 0, mirror = 1 }) {
    const squeeze = arch * .8;
    const pivot = angle > 0 ? [34 - squeeze, 0] : [-14, 0];
    const move = ([px, py]) => {
      const [rx, ry] = rotate(add(rotate([px - pivot[0], py - pivot[1]], angle), pivot), turn);
      return [x + rx * mirror, y + ry];
    };
    const origin = move([0, 0]);
    element.setAttribute('transform', `translate(${at(origin)}) scale(${mirror} 1) rotate(${round(turn + angle)})`);
    const ball = 34 - squeeze;
    sole.setAttribute('d', `M-19-9Q-20 0-10 0Q${ball / 2 - 2} ${-4 - arch * 1.6} ${ball} 0Q${ball + 7}-4 ${ball + 4}-13L-6-22z`);
    top.setAttribute('d', `M-13-32Q-24-10-18-6Q${ball / 2} ${-9 - arch * 1.6} ${ball + 5}-7Q${ball + 5}-17 ${ball - 6} ${-19 - arch * .5}Q14 ${-24 - arch} 12-32z`);
    toes.setAttribute('transform', `translate(${round(ball)} 0) rotate(${round(toe)} 0 -6)`);
    return { ankle: move([0, -27]), tip: move(add([ball, -6], rotate([14, 4], toe))) };
  }
  return { element, update };
}

function createLeg(color, shortsColor) {
  const foot = createFoot(color);
  const limb = svg('path', { fill: 'none', stroke: color, 'stroke-width': 23, 'stroke-linecap': 'round' });
  const shorts = svg('path', { fill: 'none', stroke: shortsColor, 'stroke-width': 32, 'stroke-linecap': 'round' });
  return {
    element: svg('g', {}, limb, foot.element, shorts),
    update(hip, pose) {
      const { ankle, tip } = foot.update(pose);
      const knee = pose.knee ?? joint(hip, ankle, 76, 1);
      limb.setAttribute('d', limbPath(hip, knee, ankle));
      shorts.setAttribute('d', `M${at(hip)}L${at(mix(hip, knee, .42))}`);
      return tip;
    },
  };
}

function createArm(color) {
  const limb = svg('path', { fill: 'none', stroke: color, 'stroke-width': 18, 'stroke-linecap': 'round' });
  const hand = svg('g', {},
    svg('circle', { r: 13, fill: color }),
    ...[-28, 0, 28].map((a) => svg('ellipse', { cy: 11, rx: 5, ry: 8, fill: color, transform: `rotate(${a})` })),
    svg('ellipse', { cx: -11, cy: -1, rx: 7, ry: 4.500, fill: color, transform: 'rotate(35)' }));
  return {
    element: svg('g', {}, limb, hand),
    update(shoulder, target, bend) {
      const elbow = joint(shoulder, target, 62, bend);
      limb.setAttribute('d', limbPath(shoulder, elbow, target));
      const angle = Math.atan2(target[1] - elbow[1], target[0] - elbow[0]) / DEG - 90;
      hand.setAttribute('transform', `translate(${at(target)}) rotate(${round(angle)})`);
    },
  };
}

function createStrand([start, bend, end, bead], side) {
  const line = svg('path', { fill: 'none', stroke: HAIR, 'stroke-width': 13, 'stroke-linecap': 'round' });
  const twist = svg('path', { fill: 'none', stroke: '#8d7cb5', 'stroke-width': 11, 'stroke-dasharray': '2 8', opacity: .75 });
  const element = svg('g', {}, line, twist);
  const ring = bead && svg('rect', { x: -8, y: -5, width: 16, height: 9, rx: 4, fill: bead });
  if (ring) element.append(ring);
  return {
    element,
    update(sway, bounce) {
      const length = end[1] - start[1];
      const tip = [end[0] * side + sway * length * .4, end[1] + bounce * length * .12];
      const middle = [bend[0] * side + sway * length * .08, bend[1]];
      const d = `M${start[0] * side} ${start[1]}Q${at(middle)} ${at(tip)}`;
      line.setAttribute('d', d);
      twist.setAttribute('d', d);
      const direction = Math.atan2(tip[1] - middle[1], tip[0] - middle[0]) / DEG - 90;
      ring?.setAttribute('transform', `translate(${at(mix(tip, middle, .06))}) rotate(${round(direction)})`);
    },
  };
}

function createHead() {
  const both = (strands) => strands.flatMap((s) => [createStrand(s, -1), createStrand(s, 1)]);
  const back = both(BACK_HAIR);
  const front = both(FRONT_HAIR);
  const mirror = (...build) => [-1, 1].map((side) => svg('g', { transform: `scale(${side} 1)` }, ...build.map((b) => b())));
  const eyes = svg('g', {}, ...[-18, 18].map((x) => svg('g', { transform: `translate(${x} -8) scale(1.12)` },
    svg('ellipse', { rx: 9.500, ry: 11, fill: '#fff' }),
    svg('ellipse', { cx: 1, cy: 1, rx: 6.500, ry: 8.500, fill: INK }),
    svg('circle', { cx: 3.500, cy: -3, r: 2.800, fill: '#fff' }),
    svg('circle', { cx: -1, cy: 4.500, r: 1.400, fill: '#fff' }))));
  const mouth = svg('path', { fill: '#b8465a', stroke: INK, 'stroke-width': 3, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
  const slots = SLOTS.map(([x, y]) => svg('g', { transform: `translate(${x} ${y}) scale(.75)` }));
  const element = svg('g', {},
    svg('g', {}, ...back.map((s) => s.element)),
    ...mirror(
      () => svg('path', { d: 'M24-36C44-44 62-46 60-66 78-50 66-24 32-22z', fill: '#f6e6c4', stroke: '#d9bf8f', 'stroke-width': 2 }),
      () => svg('path', { d: 'M36-8Q66-20 76 2 58 18 36 8z', fill: FUR }),
      () => svg('path', { d: 'M42-4Q60-11 68 1 56 10 42 5z', fill: '#f2a9a0' })),
    svg('path', { d: 'M0-52C32-52 46-30 44-4 43 12 40 22 36 32 28 48-28 48-36 32-40 22-43 12-44-4-46-30-32-52 0-52z', fill: FUR }),
    svg('path', { d: 'M-22 38Q-24 58-14 54-10 68 0 58 10 68 14 54 24 58 22 38z', fill: HAIR }),
    svg('ellipse', { cy: 27, rx: 40, ry: 25, fill: LIGHT }),
    svg('path', { d: 'M-19 12Q0 1 19 12 17 24 0 25-17 24-19 12z', fill: '#f09aa8' }),
    svg('ellipse', { cx: -7, cy: 16, rx: 3, ry: 4, fill: '#b85f72' }),
    svg('ellipse', { cx: 7, cy: 16, rx: 3, ry: 4, fill: '#b85f72' }),
    svg('ellipse', { cx: -34, cy: 24, rx: 7, ry: 5, fill: '#ff8f8f', opacity: .6 }),
    svg('ellipse', { cx: 34, cy: 24, rx: 7, ry: 5, fill: '#ff8f8f', opacity: .6 }),
    mouth, eyes,
    svg('g', {}, ...front.map((s) => s.element)),
    svg('g', {}, ...slots));
  return {
    element, slots,
    update(t, sway, bounce, happy) {
      for (const strand of [...back, ...front]) strand.update(sway, bounce);
      const blink = t % 3.7 > 3.55 ? .12 : 1;
      eyes.setAttribute('transform', `translate(0 ${-3 * (1 - blink)}) scale(1 ${blink})`);
      mouth.setAttribute('d', happy ? 'M-15 31Q0 35 15 31 11 47 0 47-11 47-15 31z' : 'M-13 33Q0 42 13 33 0 42-13 33z');
    },
  };
}

/** Postavička. behind a front jsou vrstvy na pomůcky za ní a před ní. */
export function createFigure() {
  const farArm = createArm(FAR);
  const nearArm = createArm(FUR);
  const farLeg = createLeg(FAR, FAR_SHORTS);
  const nearLeg = createLeg(FUR, SHORTS);
  const head = createHead();
  const tail = svg('path', { fill: 'none', stroke: FAR, 'stroke-width': 7, 'stroke-linecap': 'round' });
  const tuft = svg('ellipse', { rx: 8, ry: 13, fill: HAIR });
  const torso = svg('g', {},
    svg('path', { d: 'M-24-84Q-44-30-36 6-20 24 0 24 20 24 36 6 44-30 24-84 0-98-24-84z', fill: FUR }),
    svg('path', { d: 'M-24-62l7-8 5 6 7-9 7 9 7-8 7 9 8-5Q32-20 22 0 4 8-16 0-30-26-24-62z', fill: LIGHT }),
    svg('path', { d: 'M-39-10Q0 4 39-10L37 6Q20 25 0 25-20 25-37 6z', fill: SHORTS }),
    svg('path', { d: 'M-39-11Q0 3 39-11', fill: 'none', stroke: '#fff', 'stroke-width': 6, 'stroke-linecap': 'round' }));
  const behind = svg('g');
  const front = svg('g');
  const element = svg('g', {}, farArm.element, behind, tail, tuft, farLeg.element, torso, nearLeg.element, front, head.element, nearArm.element);

  let last;
  let sway = 0;
  let swaySpeed = 0;
  let bounce = 0;
  let bounceSpeed = 0;

  /** Nastaví pózu, t je čas v sekundách. Vrátí konec prstů cvičící nohy. */
  function update(pose, t) {
    // V sedu na zemi jsou obě nohy před tělem.
    if (pose.floor && farLeg.element.previousSibling !== torso) torso.after(farLeg.element);
    if (!pose.floor && torso.previousSibling !== farLeg.element) torso.before(farLeg.element);
    const { hip, lean = 0, tilt = 0, hands, work, rest, other = false, happy = false } = pose;
    const up = (x, y) => add(hip, rotate([x, y], lean));
    const neck = up(0, -132);

    // Dredy se za hlavou zpožďují jako na pružince.
    if (last && t > last.t) {
      const dt = Math.min(.04, t - last.t);
      const speedX = (neck[0] - last.neck[0]) / dt + (tilt - last.tilt) / dt;
      const speedY = (neck[1] - last.neck[1]) / dt;
      swaySpeed += (-speedX * .16 - sway * 60 - swaySpeed * 6) * dt;
      bounceSpeed += (-speedY * .3 - bounce * 80 - bounceSpeed * 7) * dt;
      sway = Math.max(-1, Math.min(1, sway + swaySpeed * dt));
      bounce = Math.max(-1, Math.min(1, bounce + bounceSpeed * dt));
    }
    last = { t, neck, tilt };

    torso.setAttribute('transform', `translate(${at(hip)}) rotate(${round(lean)})`);
    head.element.setAttribute('transform', `translate(${at(neck)}) rotate(${round(lean + tilt)})`);
    head.update(t, sway + Math.sin(t * 1.7) * .03, bounce, happy);

    const wag = Math.sin(t * 2.6) * 8;
    const root = up(-32, 0);
    const end = [root[0] - 34 + wag * .4, root[1] + 26 + wag];
    tail.setAttribute('d', `M${at(root)}Q${at([root[0] - 28, root[1] - 8])} ${at(end)}`);
    tuft.setAttribute('transform', `translate(${at(end)}) rotate(${round(20 + wag)})`);

    nearArm.update(up(-27, -72), hands[0], pose.elbows?.[0] ?? 1);
    farArm.update(up(27, -72), hands[1], pose.elbows?.[1] ?? -1);
    const spread = pose.spread ?? 9;
    const nearTip = nearLeg.update(up(-spread, 4), other ? rest : work);
    const farTip = farLeg.update(up(spread, 4), other ? work : rest);
    return other ? farTip : nearTip;
  }
  return { element, behind, front, slots: head.slots, update };
}
