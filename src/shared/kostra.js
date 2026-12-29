// Společná kostra postaviček. Póza určuje jen polohu boků, rukou a chodidel,
// kolena a lokty se dopočítají. Vzhled dodávají dredik.js a zajicek.js.
import { svg } from './game.js';

export const GROUND = 400;
const INK = '#33294a';

export const DEG = Math.PI / 180;
export const round = (n) => Math.round(n * 10) / 10;
export const at = ([x, y]) => `${round(x)} ${round(y)}`;
export const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
export const rotate = ([x, y], degrees) => {
  const c = Math.cos(degrees * DEG);
  const s = Math.sin(degrees * DEG);
  return [x * c - y * s, x * s + y * c];
};
export const add = (a, b) => [a[0] + b[0], a[1] + b[1]];

export function joint(from, to, length, bend) {
  const dx = to[0] - from[0];
  const dy = to[1] - from[1];
  const distance = Math.max(1, Math.hypot(dx, dy));
  const height = Math.sqrt(Math.max(0, length ** 2 - (distance / 2) ** 2)) * bend;
  return [from[0] + dx / 2 + (dy / distance) * height, from[1] + dy / 2 - (dx / distance) * height];
}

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

/**
 * Složí postavičku z dílů (ruce, nohy, hlava, trup, ocas). Vrstvy behind a front jsou na pomůcky.
 * ear = poloha ucha od krku pro povely, spread = vzdálenost nohou od osy těla.
 */
export function assemble({ farArm, nearArm, farLeg, nearLeg, head, torso, tail, ear, spread: hips = 9 }) {
  const behind = svg('g');
  const front = svg('g');
  const element = svg('g', {}, farArm.element, behind, tail.element, farLeg.element, torso, nearLeg.element, front, head.element, nearArm.element);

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

    // Dredy nebo uši se za hlavou zpožďují jako na pružince.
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

    tail.update(up, Math.sin(t * 2.6) * 8);

    nearArm.update(up(-27, -72), hands[0], pose.elbows?.[0] ?? 1, pose.gestures?.[0]);
    farArm.update(up(27, -72), hands[1], pose.elbows?.[1] ?? -1, pose.gestures?.[1]);
    const spread = pose.spread ?? hips;
    const nearTip = nearLeg.update(up(-spread, 4), other ? rest : work);
    const farTip = farLeg.update(up(spread, 4), other ? work : rest);
    return other ? farTip : nearTip;
  }
  return { element, behind, front, slots: head.slots, ear, update };
}
