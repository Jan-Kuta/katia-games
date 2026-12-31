// Malovaná postavička složená z obrázků. Hýbe s ní stejná kostra jako s Dredíkem.
// Popis dílů dodává zajicek.js. Díly „-dal“ jsou tmavší pro vzdálenější nohu.
import { svg } from './game.js';
import { assemble, at, DEG, footFrame, joint, mix, rotate, round } from './kostra.js';
import { createMouth } from './dredik.js';

const FOOT_SIZE = .8;
const BALL = 34; // kde na chodidle začínají prsty
const ANKLE = [-7, -23];
const BONE = 73; // délka stehna i holeně, ve stoji jsou nohy skoro rovné

/** Barva přes druhou, díl 0 až 1. */
const blend = (a, b, p) => `#${[1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - p) + parseInt(b.slice(i, i + 2), 16) * p).toString(16).padStart(2, '0')).join('')}`;

let count = 0;

/** Obyčejný úsměv je namalovaný, ostatní pusy kreslí createMouth(). */
const isPlain = ({ lips, teeth, puff, suck, bump, stick, blow, open = 0, curve = 5 }) =>
  !(lips || teeth || puff || suck || bump || stick || blow || open) && curve >= 4;
/** Radost s otevřenou pusou je namalovaná také. */
const isLaugh = ({ teeth, open = 0, curve = 0, w = 0 }) => !teeth && open > 5 && curve > 6 && w > 16;

/**
 * Složí postavičku podle popisu:
 *   folder, parts   složka s obrázky a jejich výřezy [x, y, šířka, výška] v původním obrázku
 *   textures        malované povrchy: [velikost dílku v souřadnicích postavičky], opakují se jako vzorek
 *   limbs           poloměry končetin a rukávů [začátek, konec]
 *   skin, line      barva prstů a chodidla, barva obrysu; cloth = obrysy trička a kraťasů
 *   hand, thumb, fist, shirt, shorts   umístění dílu, viz place()
 *   head            střed mezi očima, scale, víčka, úsměv, uši, sloty na motýly; side = hlava zboku;
 *                   grimaces = malované pusy, které si póza vyžádá přes face.grimace
 * Končetiny jsou tvary se zakulacenými konci, takže v loktech, kolenou a ramenou navazují v každé poloze.
 * Nejdřív se kreslí obrysy všech dílů a teprve potom výplně, proto v kloubech není vidět spoj.
 */
export function createPainted({ folder, parts, textures, limbs, skin, line, cloth, hand: palm, thumb: up, fist: closedFist, shirt, shorts: pants, head: face, ink, ear, tail }) {
  const own = `malovana-${count++}`;
  const url = (name) => new URL(`${folder}/${name}.webp`, import.meta.url).href;
  const image = (name) => {
    const [x, y, width, height] = parts[name];
    return svg('image', { href: url(name), x, y, width, height });
  };
  const stops = (...list) => list.map(([offset, color, opacity]) => svg('stop', { offset, 'stop-color': color, 'stop-opacity': opacity }));
  const texture = (id, name, turn = 0) => {
    const [width, height] = textures[name];
    return svg('pattern', { id: `${own}-${id}`, patternUnits: 'userSpaceOnUse', x: -26, y: -90, width, height, patternTransform: `rotate(${turn})` },
      svg('image', { href: url(name), width: width + .6, height: height + .6, preserveAspectRatio: 'none' }));
  };
  const defs = svg('defs', {},
    texture('ruka', 'kuze-ruka'), texture('noha', 'kuze-noha'), texture('triko', 'latka'), texture('rukav', 'latka', 90), texture('kratasy', 'dzinovina'),
    svg('linearGradient', { id: `${own}-oblost`, x2: 0, y2: 1 }, ...stops([0, line, .3], [.3, line, 0], [.62, line, 0], [1, line, .38])),
    svg('linearGradient', { id: `${own}-trup` }, ...stops([0, cloth[0], .4], [.35, cloth[0], 0], [.75, cloth[0], 0], [1, cloth[0], .25])),
    svg('linearGradient', { id: `${own}-nart`, gradientUnits: 'userSpaceOnUse', x1: 0, x2: 25 }, ...stops([0, skin, 0], [1, skin, 1])));
  const fill = (id) => `url(#${own}-${id})`;

  /** Obrys, výplň a stín jednoho tvaru. d se mění pohybem. */
  function shape(texture, edge, far, d = '', shade = 'oblost') {
    const under = svg('path', { d, fill: edge, stroke: edge, 'stroke-width': 2.6, 'stroke-linejoin': 'round' });
    const layers = [fill(texture), fill(shade)].map((paint) => svg('path', { d, fill: paint }));
    if (far) layers.push(svg('path', { d, fill: ink, opacity: .16 }));
    const element = svg('g', {}, ...layers);
    return { under, element, layers, draw(path) { for (const part of [under, ...layers]) part.setAttribute('d', path); } };
  }

  /** Díl končetiny mezi dvěma body. bulge = vyklenutí lýtka, cut = rovný konec s lemem. */
  function limb(texture, [r0, r1], { far = false, edge = line, bulge = 0, cut = false } = {}) {
    const part = shape(texture, edge, far);
    const hem = cut && svg('path', { fill: 'none', stroke: edge, 'stroke-width': 1.2, opacity: .7 });
    if (hem) part.element.append(hem);
    return {
      ...part,
      update(from, to, flip = 1) {
        const length = Math.hypot(to[0] - from[0], to[1] - from[1]);
        const [front, back] = flip > 0 ? [0, bulge] : [bulge, 0];
        const [a, b] = [round(length * .3), round(length * .7)];
        const end = cut ? `Q${round(length + 3)} 0 ${round(length)} ${r1}` : `A${r1} ${r1} 0 0 1 ${round(length)} ${r1}`;
        part.draw(`M0 ${-r0}C${a} ${-r0 - front} ${b} ${-r1 - front * .5} ${round(length)} ${-r1}${end}C${b} ${r1 + back * .5} ${a} ${r0 + back} 0 ${r0}A${r0} ${r0} 0 0 1 0 ${-r0}z`);
        if (hem) hem.setAttribute('d', `M${round(length - 5)} ${-r1}Q${round(length - 2)} 0 ${round(length - 5)} ${r1}`);
        const place = `translate(${at(from)}) rotate(${round(Math.atan2(to[1] - from[1], to[0] - from[0]) / DEG)})`;
        part.under.setAttribute('transform', place);
        part.element.setAttribute('transform', place);
      },
    };
  }

  function createFoot(far) {
    const toeSkin = far ? blend(skin, ink, .16) : skin;
    const sole = shape('noha', line, false);
    const cream = svg('path', { fill: fill('nart') });
    // Prsty mají dva články, aby se uměly skrčit. Palec je nejblíž, ostatní vykukují za ním.
    const toes = [[11.5, -5, 8, 5, 4.6], [8.5, -3.8, 9, 5.5, 5.2], [4.8, -2.3, 10, 6, 5.8], [0, 0, 11, 7, 7.2]].map(([x, y, first, second, r]) => {
      const strokes = [[line, 2 * r + 2.4], [toeSkin, 2 * r]].map(([stroke, width]) => svg('path', { fill: 'none', stroke, 'stroke-width': width, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }));
      const nail = svg('ellipse', { rx: r * .42, ry: r * .28, fill: '#fff3ea', stroke: line, 'stroke-width': .6, 'stroke-opacity': .6 });
      return { x, y, first, second, r, nail, strokes };
    });
    const shade = far ? [svg('path', { fill: ink, opacity: .16 })] : [];
    const element = svg('g', {}, sole.under, ...toes.slice(0, 3).flatMap((toe) => [...toe.strokes, toe.nail]),
      toes[3].strokes[0], sole.element, cream, ...shade, toes[3].strokes[1], toes[3].nail);
    const r = round(limbs.lytko[1] / FOOT_SIZE);

    function update(pose) {
      const { angle = 0, toe = angle > 0 ? -angle : 0, arch = 0 } = pose;
      const ball = BALL - arch * .5;
      const { move, transform } = footFrame(pose, { size: FOOT_SIZE, ball, joint: ANKLE });
      element.setAttribute('transform', transform);
      // Horní okraj je kruh kolem kotníku, holeň z něj proto vychází hladce pod každým úhlem.
      const [x, y] = ANKLE;
      const d = `M${x - r} ${y}C${x - r} ${y + 8} -21-12-19-6Q-17 0-9 0Q${ball / 2} ${round(-3 - arch * 1.5)} ${ball} 0Q${ball + 6}-1 ${ball + 6}-8Q${ball + 4}-15 ${ball - 5} ${round(-17 - arch * .3)}Q${x + r + 8} ${round(-19 - arch * .4)} ${x + r} ${y}A${r} ${r} 0 0 0 ${x - r} ${y}z`;
      sole.draw(d);
      cream.setAttribute('d', d);
      for (const part of shade) part.setAttribute('d', d);
      for (const { x: dx, y: dy, first, second, strokes, nail, r: size } of toes) {
        // Zadní prsty jsou posunuté ve směru ohnutí, na špičkách proto leží na zemi všechny.
        const [ox, oy] = rotate([dx, dy], toe);
        const root = [ball - 1 + ox, -7.6 + oy];
        const bend = toe > 0 ? [toe * .5, toe * 1.9] : [toe, toe];
        const middle = [root[0] + rotate([first, 0], bend[0])[0], root[1] + rotate([first, 0], bend[0])[1]];
        const step = rotate([second, 0], bend[1]);
        const end = [middle[0] + step[0], middle[1] + step[1]];
        for (const stroke of strokes) stroke.setAttribute('d', `M${at(root)}L${at(middle)}L${at(end)}`);
        const [nx, ny] = rotate([size * .35, -size * .55], bend[1]);
        nail.setAttribute('transform', `translate(${at([end[0] + nx, end[1] + ny])}) rotate(${round(bend[1] + 25)})`);
      }
      return { ankle: move(ANKLE), tip: move([ball + 14, -6]), grip: move([ball + 9, 6]), middle: move([24, -7]) };
    }
    return { element, update };
  }

  function createLeg(far) {
    const foot = createFoot(far);
    const thigh = limb('noha', limbs.stehno, { far });
    const shin = limb('noha', limbs.lytko, { far, bulge: 3.5 });
    const shorts = limb('kratasy', limbs.nohavice, { far, edge: cloth[1], cut: true });
    return {
      // Obrys nohavice bližší nohy patří pod trup, aby kyčel plynule přešla do kraťasů.
      under: far ? undefined : shorts.under,
      element: svg('g', {}, shin.under, thigh.under, foot.element, shin.element, thigh.element, ...far ? [shorts.under] : [], shorts.element),
      update(hip, pose, side) {
        const spots = foot.update(pose);
        const knee = pose.knee ?? joint(hip, spots.ankle, BONE, 1);
        thigh.update(hip, knee);
        shin.update(knee, spots.ankle, side < 0 ? -1 : 1);
        shorts.update(hip, mix(hip, knee, .58));
        return spots;
      },
    };
  }

  function createArm(side, far) {
    const upper = limb('ruka', limbs.paze, { far });
    const lower = limb('ruka', limbs.predlokti, { far });
    const sleeve = limb('rukav', limbs.rukav, { far, edge: cloth[0], cut: true });
    const hand = svg('g', {}, image('ruka'));
    const thumb = svg('g', { visibility: 'hidden', transform: up }, image('palec'));
    const fist = svg('g', { visibility: 'hidden', transform: closedFist }, image('pest'));
    const closed = svg('g', {}, thumb, fist);
    return {
      element: svg('g', {}, lower.under, upper.under, lower.element, upper.element, sleeve.under, sleeve.element, hand, closed),
      update(shoulder, target, bend, gesture) {
        hand.setAttribute('visibility', gesture ? 'hidden' : 'inherit');
        thumb.setAttribute('visibility', gesture === 'thumb' ? 'inherit' : 'hidden');
        fist.setAttribute('visibility', gesture === 'fist' ? 'inherit' : 'hidden');
        closed.setAttribute('transform', `translate(${at(target)}) scale(${side} 1)`);
        const elbow = joint(shoulder, target, 62, bend);
        upper.update(shoulder, elbow);
        lower.update(elbow, mix(target, elbow, .2));
        sleeve.update(shoulder, mix(shoulder, elbow, .55));
        const angle = Math.atan2(target[1] - elbow[1], target[0] - elbow[0]) / DEG - 90;
        hand.setAttribute('transform', `translate(${at(target)}) rotate(${round(angle)}) scale(${side} 1) ${palm}`);
      },
    };
  }

  function createHead() {
    // Nafouknuté tváře a boule jsou stínované, aby seděly k malované hlavě.
    const id = `${own}-tvar`;
    const shading = svg('radialGradient', { id, cy: .4 },
      svg('stop', { offset: .3, 'stop-color': face.puff[0] }), svg('stop', { offset: 1, 'stop-color': face.puff[1] }));
    const place = `scale(${face.scale}) translate(${-face.x} ${-face.y})`;
    const ears = (face.ears ?? []).map((ear) => ({ ...ear, element: svg('g', {}, image(ear.name)) }));
    const lids = svg('g', { visibility: 'hidden' }, image('vicka'),
      ...face.lids.map(([x, y, w]) => svg('path', { d: `M${x - w} ${y - 2}Q${x} ${y + w * .85} ${x + w} ${y - 2}`, fill: 'none', stroke: ink, 'stroke-width': w / 4, 'stroke-linecap': 'round' })));
    const smile = image('usmev');
    const laugh = svg('g', { transform: face.laugh }, image('smich'));
    const grimaces = (face.grimaces ?? []).map((name) => ({ name, element: image(name) }));
    const mouth = createMouth({ skin: `url(#${id})`, edge: face.puff[2], lump: `url(#${id})`, shade: face.puff[2] });
    mouth.element.setAttribute('transform', face.mouth);
    const slots = face.slots.map(([x, y]) => svg('g', { transform: `translate(${x} ${y}) scale(.75)` }));
    const front = svg('g', {}, ...ears.map((e) => e.element),
      svg('g', { transform: place }, image('hlava'), smile, laugh, ...grimaces.map((g) => g.element), lids), mouth.element);
    const [, , width, height] = parts.bok;
    const [cx, cy, size] = face.side;
    const profile = svg('g', { visibility: 'hidden', transform: `scale(${size}) translate(${-cx} ${-cy})` }, svg('image', { href: url('bok'), width, height }));
    const element = svg('g', {}, shading, front, profile, ...slots);
    const show = (part, on) => part.setAttribute('visibility', on ? 'inherit' : 'hidden');
    return {
      element, slots,
      update(t, sway, bounce, happy, look, side) {
        front.setAttribute('display', side ? 'none' : 'inline');
        show(profile, side);
        if (side) return;
        for (const { side, base, element: ear } of ears) {
          const [x, y] = [(base[0] - face.x) * face.scale, (base[1] - face.y) * face.scale];
          const flick = Math.max(0, Math.sin(t * 1.1 + side) - .93) * 60 * side;
          ear.setAttribute('transform', `translate(${round(x)} ${round(y)}) rotate(${round(sway * -22 + bounce * 14 * side + flick)}) scale(${face.earScale}) translate(${-base[0]} ${-base[1]})`);
        }
        const glad = look ? isLaugh(look) : happy;
        // Malovaná grimasa nahradí kreslenou pusu, foukání a vtažené tváře se k ní přikreslí.
        const grimace = grimaces.find((g) => g.name === look?.grimace);
        const plain = !grimace && (!look || glad || look.grimace === 'usmev' || isPlain(look));
        for (const g of grimaces) show(g.element, g === grimace);
        show(lids, look?.eyes === 'closed' || t % 3.7 > 3.55);
        show(smile, plain && !glad);
        show(laugh, plain && glad);
        show(mouth.element, !plain);
        if (!plain) mouth.update(grimace ? { suck: look.suck, blow: look.blow, lips: 'none' } : look);
      },
    };
  }

  const tailPart = svg('g', {}, ...(tail ? [image('ocas')] : []));
  const neck = shape('ruka', line, false, 'M-10-104H10V-80Q0-74-10-80z');
  const hipsFront = svg('g', { transform: pants }, image('kratasy'));
  const shirtFront = svg('g', { transform: shirt }, image('triko'));
  const hips = shape('kratasy', cloth[1], false, 'M-21-14Q-33 0-28 15-22 27-3 25 19 25 22 10L22-14z');
  const back = shape('triko', cloth[0], false, 'M-9-88Q2-83 12-87 20-80 22-62 26-32 23 1 0 8-25 2-27-20-23-45-25-78-9-88z', 'trup');
  const collar = svg('path', { d: 'M-9-88Q2-83 12-87', fill: 'none', stroke: cloth[0], 'stroke-width': 4, 'stroke-linecap': 'round' });
  const hipsSide = svg('g', {}, hips.under, hips.element);
  const shirtSide = svg('g', {}, back.under, back.element, collar);
  return assemble({
    farArm: createArm(-1, true), nearArm: createArm(1, false), farLeg: createLeg(true), nearLeg: createLeg(false),
    head: createHead(), ear, spread: 13, profile: true,
    torso: {
      element: svg('g', {}, defs, neck.under, neck.element, hipsFront, hipsSide),
      shirt: svg('g', {}, shirtFront, shirtSide),
      turn(side) {
        for (const part of [hipsFront, shirtFront]) part.setAttribute('visibility', side ? 'hidden' : 'inherit');
        for (const part of [hipsSide, shirtSide]) part.setAttribute('visibility', side ? 'inherit' : 'hidden');
      },
    },
    tail: {
      element: tailPart,
      update(place, wag, side) { if (tail) tailPart.setAttribute('transform', `translate(${at(place(side ? -31 * side : -37, 4))}) rotate(${round(wag)}) ${tail}`); },
    },
  });
}
