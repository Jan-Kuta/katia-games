// Dredík: dlouhonohý pakůň s dredy. Kostra se skládá za běhu, póza určuje jen
// polohu boků, rukou a chodidel, kolena a lokty se dopočítají.
import { svg } from './game.js';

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
  // Zavřená pěst, případně se zdviženým palcem. Kreslí se vždy zpříma.
  const thumb = svg('path', { d: 'M-5-8V-25', stroke: color, 'stroke-width': 11, 'stroke-linecap': 'round' });
  const fist = svg('g', { visibility: 'hidden' }, thumb,
    svg('rect', { x: -15, y: -13, width: 30, height: 27, rx: 11, fill: color }),
    svg('path', { d: 'M1-6h11M1 0h12M1 6h11', stroke: INK, 'stroke-opacity': .4, 'stroke-width': 2.500, 'stroke-linecap': 'round' }));
  return {
    element: svg('g', {}, limb, hand, fist),
    update(shoulder, target, bend, gesture) {
      hand.setAttribute('visibility', gesture ? 'hidden' : 'inherit');
      fist.setAttribute('visibility', gesture ? 'inherit' : 'hidden');
      thumb.setAttribute('visibility', gesture === 'thumb' ? 'inherit' : 'hidden');
      fist.setAttribute('transform', `translate(${at(target)}) scale(1.25)`);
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

let mouths = 0;

/**
 * Pohyblivá pusa pro povely. Souřadnice jsou v hlavě: nos má y = 18, rty 36, brada 52.
 *   w, open, curve  šířka, otevření a úsměv
 *   lips    'show', 'hidden' (schované), 'over' (spodní přes horní), 'pucker' (našpulené)
 *   teeth   ukázat zuby;  tongue [x, y] = špička jazyka, undefined = schovaný
 *   puff    nafouknuté tváře;  suck = vtažené tváře;  bump [x, y] = boule od jazyka
 *   stick   dřívko mezi rty;  blow 0 až 1 = foukání
 */
function createMouth() {
  const id = `pusa-${mouths++}`;
  const cheeks = [-1, 1].map((side) => ({ side, element: svg('circle', { fill: LIGHT, stroke: '#e2c9ae', 'stroke-width': 1.500 }) }));
  const hollows = svg('path', { d: 'M-29 22Q-15 34-27 47M29 22Q15 34 27 47', fill: 'none', stroke: '#d3b394', 'stroke-width': 5, 'stroke-linecap': 'round' });
  const bump = svg('circle', { r: 9.500, fill: '#fff6ea', stroke: '#d3b394', 'stroke-width': 2.500 });
  const lips = svg('path', { fill: 'none', stroke: '#ea8f9f', 'stroke-width': 7, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' });
  const hole = svg('path', { fill: '#8a2843', stroke: INK, 'stroke-width': 1.600, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' });
  const clip = svg('path');
  const upper = svg('path', { fill: '#fff', stroke: '#cfd4de', 'stroke-width': .8 });
  const lower = svg('path', { fill: '#fff', stroke: '#cfd4de', 'stroke-width': .8 });
  const teeth = svg('g', { 'clip-path': `url(#${id})` }, upper, lower);
  const tongue = svg('path', { fill: 'none', stroke: '#ff6f93', 'stroke-width': 12, 'stroke-linecap': 'round' });
  const groove = svg('path', { fill: 'none', stroke: '#d94f74', 'stroke-width': 1.800, 'stroke-linecap': 'round' });
  const over = svg('path', { fill: '#ea8f9f', stroke: INK, 'stroke-width': 1.600, 'stroke-linejoin': 'round' });
  const kiss = svg('g', {}, svg('path', { d: 'M0-9C5-12 11-7 9 0 11 7 5 12 0 9-5 12-11 7-9 0-11-7-5-12 0-9z', fill: '#ea8f9f', stroke: INK, 'stroke-width': 1.400 }),
    svg('path', { d: 'M0-7v3M0 7V4M-6 0h2M6 0H4', stroke: '#b85f72', 'stroke-width': 1.500, 'stroke-linecap': 'round' }), svg('ellipse', { rx: 2.600, ry: 3, fill: '#8a2843' }));
  const stick = svg('rect', { x: -26, y: -3.500, width: 52, height: 7, rx: 3.500, fill: '#e8c48f', stroke: '#b98d55', 'stroke-width': 1.200 });
  const air = svg('path', { d: 'M12 0h20M11 5l17 7M11-5l17-7', fill: 'none', stroke: '#7fc8ee', 'stroke-width': 3, 'stroke-linecap': 'round' });
  const visible = (element, on) => element.setAttribute('visibility', on ? 'inherit' : 'hidden');
  const row = (y, h, w) => Array.from({ length: 8 }, (_, i) => `M${-w + (i * w) / 4} ${y}h${w / 4}v${h}h${-w / 4}z`).join('');
  return {
    element: svg('g', {}, svg('clipPath', { id }, clip), hollows, ...cheeks.map((c) => c.element), bump, lips, hole, teeth, tongue, groove, over, kiss, stick, air),
    update({ w = 15, open = 0, curve = 5, lips: look = 'show', teeth: bare = false, tongue: tip, puff = 0, suck = 0, bump: lump, stick: holds = false, blow = 0 }) {
      const y = 36;
      const pucker = look === 'pucker';
      const corner = y - curve * .4;
      const d = `M${-w} ${corner}Q0 ${y + curve * 1.2 - open * .5} ${w} ${corner}Q${w * .75} ${y + curve + open * 1.5} 0 ${y + curve * .8 + open * 1.1}T${-w} ${corner}z`;
      const shut = open < .5;
      const line = `M${-w} ${corner}Q0 ${y + curve * 1.4} ${w} ${corner}`;
      lips.setAttribute('d', shut ? line : d);
      hole.setAttribute('d', shut ? line : d);
      hole.setAttribute('fill', shut ? 'none' : '#8a2843');
      hole.setAttribute('stroke-width', look === 'hidden' ? 2.6 : 1.600);
      clip.setAttribute('d', d);
      upper.setAttribute('d', row(y - 9, 9 + curve * .6 + open * .28, w));
      lower.setAttribute('d', row(y + curve * .6 + open * .34, 20, w));
      over.setAttribute('d', `M${-w} ${y + 1}Q0 ${y - 13} ${w} ${y + 1}Q0 ${y + 13} ${-w} ${y + 1}z`);
      kiss.setAttribute('transform', `translate(0 ${y})`);
      visible(lips, look === 'show');
      visible(hole, !pucker && look !== 'over');
      visible(teeth, bare && !shut);
      visible(over, look === 'over');
      visible(kiss, pucker);
      visible(tongue, Boolean(tip));
      visible(groove, Boolean(tip));
      if (tip) {
        const root = [tip[0] * .25, y + curve * .6 + open * .75];
        const bend = [tip[0] * .5, (root[1] + tip[1]) / 2 + (tip[1] < y ? 3 : 0)];
        tongue.setAttribute('d', `M${at(root)}Q${at(bend)} ${at(tip)}`);
        groove.setAttribute('d', `M${at(root)}Q${at(bend)} ${at(mix(root, tip, .8))}`);
      }
      for (const { side, element } of cheeks) {
        visible(element, puff > .05);
        element.setAttribute('cx', side * (25 + puff * 7));
        element.setAttribute('cy', 32);
        element.setAttribute('r', 7 + puff * 10);
      }
      visible(hollows, suck > .3);
      visible(bump, Boolean(lump));
      if (lump) { bump.setAttribute('cx', round(lump[0])); bump.setAttribute('cy', round(lump[1])); }
      visible(stick, holds);
      stick.setAttribute('transform', `translate(0 ${y + 1})`);
      visible(air, blow > .1);
      air.setAttribute('transform', `translate(${blow * 6} ${y})`);
      air.setAttribute('opacity', blow);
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
  const rich = createMouth();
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
    mouth, rich.element, eyes,
    svg('g', {}, ...front.map((s) => s.element)),
    svg('g', {}, ...slots));
  return {
    element, slots,
    update(t, sway, bounce, happy, face) {
      for (const strand of [...back, ...front]) strand.update(sway, bounce);
      const blink = face?.eyes === 'closed' || t % 3.7 > 3.55 ? .12 : 1;
      mouth.setAttribute('visibility', face ? 'hidden' : 'inherit');
      rich.element.setAttribute('visibility', face ? 'inherit' : 'hidden');
      if (face) rich.update(face);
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
    // Když se obě ruce dotýkají obličeje nebo těla, musí být vidět i ta vzdálenější.
    if (pose.handsFront && farArm.element !== element.lastChild) element.append(farArm.element);
    if (!pose.handsFront && farArm.element !== element.firstChild) element.prepend(farArm.element);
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
    head.update(t, sway + Math.sin(t * 1.7) * .03, bounce, happy, pose.face);

    const wag = Math.sin(t * 2.6) * 8;
    const root = up(-32, 0);
    const end = [root[0] - 34 + wag * .4, root[1] + 26 + wag];
    tail.setAttribute('d', `M${at(root)}Q${at([root[0] - 28, root[1] - 8])} ${at(end)}`);
    tuft.setAttribute('transform', `translate(${at(end)}) rotate(${round(20 + wag)})`);

    nearArm.update(up(-27, -72), hands[0], pose.elbows?.[0] ?? 1, pose.gestures?.[0]);
    farArm.update(up(27, -72), hands[1], pose.elbows?.[1] ?? -1, pose.gestures?.[1]);
    const spread = pose.spread ?? 9;
    const nearTip = nearLeg.update(up(-spread, 4), other ? rest : work);
    const farTip = farLeg.update(up(spread, 4), other ? work : rest);
    return other ? farTip : nearTip;
  }
  return { element, behind, front, slots: head.slots, update };
}
