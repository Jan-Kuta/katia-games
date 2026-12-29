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

/**
 * Poloha chodidla. Obvykle ji určuje x (pod kotníkem) a y (výška podložky), místo nich jde zadat bod,
 * kde má být kotník (ankle), dolní konec paty (heel) nebo jen vodorovně špička (reach).
 * size = velikost chodidla, ball = kde začínají prsty, joint = kotník v souřadnicích chodidla.
 */
export function footFrame({ x = 0, y = GROUND, angle = 0, turn = 0, mirror = 1, ankle, heel, reach }, { size = 1, ball, joint: center }) {
  const pivot = angle > 0 ? [ball, 0] : [-14, 0];
  const local = ([px, py]) => {
    const [rx, ry] = rotate(add(rotate([px - pivot[0], py - pivot[1]], angle), pivot), turn);
    return [rx * mirror * size, ry * size];
  };
  let origin = [x, y];
  const pin = (target, point) => { const [px, py] = local(point); origin = [target[0] - px, target[1] - py]; };
  if (ankle) pin(ankle, center);
  if (heel) pin(heel, [-19, -4]);
  if (reach !== undefined) origin = [reach - 48 * size, y];
  const move = (point) => add(origin, local(point));
  return { move, transform: `translate(${at(move([0, 0]))}) scale(${round(mirror * size * 10) / 10} ${size}) rotate(${round(turn + angle)})` };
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
 * profile = postavička se umí otočit bokem (pose.side: 1 doprava, -1 doleva). Trup má pak element, shirt a turn().
 */
export function assemble({ farArm, nearArm, farLeg, nearLeg, head, torso, tail, ear, spread: hips = 9, profile = false }) {
  const body = torso.element ? torso : { element: torso };
  const behind = svg('g');
  const front = svg('g');
  const element = svg('g', {}, farArm.element, behind, tail.element, farLeg.element, ...[nearLeg.under, body.element, nearLeg.element, body.shirt].filter(Boolean), front, head.element, nearArm.element);

  let last;
  let sway = 0;
  let swaySpeed = 0;
  let bounce = 0;
  let bounceSpeed = 0;
  let onFloor = false;

  /** Nastaví pózu, t je čas v sekundách. Vrátí místa na cvičícím chodidle: tip, grip (pod prsty) a middle. */
  function update(pose, t) {
    // V sedu na zemi jsou obě nohy před tělem.
    // Když se obě ruce dotýkají obličeje nebo těla, musí být vidět i ta vzdálenější.
    if (pose.handsFront && farArm.element !== element.lastChild) element.append(farArm.element);
    if (!pose.handsFront && farArm.element !== element.firstChild) element.prepend(farArm.element);
    if (Boolean(pose.floor) !== onFloor) {
      onFloor = Boolean(pose.floor);
      if (onFloor) body.element.after(farLeg.element); else tail.element.after(farLeg.element);
    }
    const side = profile ? pose.side ?? 0 : 0;
    const { hip, lean = 0, hands, work, rest, other = false, happy = false } = pose;
    const up = (x, y) => add(hip, rotate([x, y], lean));
    const tilt = (side ? pose.nod : undefined) ?? pose.tilt ?? 0;
    const neck = up(side * 3, -132);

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

    for (const part of [body.element, body.shirt]) part?.setAttribute('transform', `translate(${at(hip)}) rotate(${round(lean)})${side < 0 ? ' scale(-1 1)' : ''}`);
    body.turn?.(side);
    head.element.setAttribute('transform', `translate(${at(neck)}) rotate(${round(lean + tilt)})${side < 0 ? ' scale(-1 1)' : ''}`);
    head.update(t, sway + Math.sin(t * 1.7) * .03, bounce, happy, pose.face, side);

    tail.update(up, Math.sin(t * 2.6) * 8, side);

    [nearArm, farArm].forEach((arm, i) => {
      const shoulder = side ? up((i ? 5 : -2) * side, -73) : up(i ? 27 : -27, -72);
      // 'down' = ruka volně visí podél těla.
      const hangs = hands[i] === 'down';
      const target = hangs ? [shoulder[0] + (side ? side * (i ? 16 : 7) : (i ? 14 : -14)), Math.min(shoulder[1] + 115, GROUND - 14)] : hands[i];
      arm.update(shoulder, target, (hangs ? (side ? -side : (i ? 1 : -1)) : pose.elbows?.[i]) ?? (i ? -1 : 1), pose.gestures?.[i]);
    });
    const spread = pose.spread ?? hips;
    const nearTip = nearLeg.update(side ? up(-4 * side, 7) : up(-spread, 4), other ? rest : work, side);
    const farTip = farLeg.update(side ? up(2 * side, 7) : up(spread, 4), other ? work : rest, side);
    return other ? farTip : nearTip;
  }
  return { element, behind, front, slots: head.slots, ear, update };
}
