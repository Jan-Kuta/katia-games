// Malovaná postavička složená z obrázků. Hýbe s ní stejná kostra jako s Dredíkem.
// Popis dílů dodává zajicek.js a holcicka.js. Díly „-dal“ jsou tmavší pro vzdálenější nohu.
import { svg } from './game.js';
import { add, assemble, at, DEG, GROUND, joint, mix, rotate, round } from './kostra.js';
import { createMouth } from './dredik.js';

const FOOT = { x: 845, y: 994, scale: .585 }; // kde je v obrázku chodidla počátek
const HEEL = -19;
const BALL = 34;
const STRIPS = 6;

let count = 0;

/** Obyčejný úsměv je namalovaný, ostatní pusy kreslí createMouth(). */
const isPlain = ({ lips, tongue, teeth, puff, suck, bump, stick, blow, open = 0, curve = 5 }) =>
  !(lips || tongue || teeth || puff || suck || bump || stick || blow || open) && curve >= 4;
/** Radost s otevřenou pusou je namalovaná také. */
const isLaugh = ({ tongue, teeth, open = 0, curve = 0, w = 0 }) => !(tongue || teeth) && open > 5 && curve > 6 && w > 16;

/**
 * Složí postavičku podle popisu:
 *   folder, parts   složka s obrázky a jejich výřezy [x, y, šířka, výška] v původním obrázku
 *   segments        natažené díly: [začátek, konec, měřítko napříč]
 *   disc            kolečko srsti nebo kůže na klouby a krk: střed a měřítka
 *   hand, thumb, fist, shirt, shorts   umístění dílu, viz place()
 *   head            střed mezi očima, scale, víčka, úsměv, uši, sloty na motýly
 */
export function createPainted({ folder, parts, segments, disc, hand: palm, thumb: up, fist: closedFist, shirt, shorts: pants, head: face, ink, ear, tail }) {
  const image = (name) => {
    const [x, y, width, height] = parts[name];
    return svg('image', { href: new URL(`${folder}/${name}.webp`, import.meta.url).href, x, y, width, height });
  };

  /** Obrázek natažený mezi dva body: a a b jsou místa v obrázku, width je měřítko napříč. */
  function segment(name, mirror = 1) {
    const [a, b, width] = segments[name.replace('-dal', '')];
    const element = image(name);
    const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const angle = Math.atan2(b[1] - a[1], b[0] - a[0]) / DEG;
    return {
      element,
      update(from, to) {
        const now = Math.hypot(to[0] - from[0], to[1] - from[1]);
        const turn = Math.atan2(to[1] - from[1], to[0] - from[0]) / DEG;
        element.setAttribute('transform', `translate(${at(from)}) rotate(${round(turn)}) scale(${(now / length).toFixed(3)} ${width * mirror}) rotate(${-angle}) translate(${-a[0]} ${-a[1]})`);
      },
    };
  }

  function createFoot(suffix) {
    // Chodidlo je z proužků, aby se klenba uměla vyklenout.
    const step = (BALL + 7 - HEEL) / STRIPS;
    const strips = Array.from({ length: STRIPS }, (_, i) => {
      const from = HEEL - .5 + i * step;
      const box = { x: from, y: -46, width: step + .7, height: 50 };
      return { from, element: svg('svg', { ...box, viewBox: `${box.x} ${box.y} ${box.width} ${box.height}` },
        svg('g', { transform: `scale(${FOOT.scale}) translate(${-FOOT.x} ${-FOOT.y})` }, image(`chodidlo${suffix}`))) };
    }).map((strip) => ({ ...strip, holder: svg('g', {}, strip.element) }));
    const toes = svg('g', {}, svg('g', { transform: `scale(${FOOT.scale}) translate(${-FOOT.x} ${-FOOT.y})` }, image(`prsty${suffix}`)));
    const element = svg('g', {}, ...strips.map((s) => s.holder), toes);

    /** Stejné hodnoty jako u Dredíka, viz createFoot() v dredik.js. */
    function update({ x, y = GROUND, angle = 0, toe = angle > 0 ? -angle : 0, arch = 0, turn = 0, mirror = 1 }) {
      const ball = BALL - arch * .8;
      const pivot = angle > 0 ? [ball, 0] : [-14, 0];
      const move = ([px, py]) => {
        const [rx, ry] = rotate(add(rotate([px - pivot[0], py - pivot[1]], angle), pivot), turn);
        return [x + rx * mirror, y + ry];
      };
      element.setAttribute('transform', `translate(${at(move([0, 0]))}) scale(${mirror} 1) rotate(${round(turn + angle)})`);
      const narrow = (ball - HEEL) / (BALL - HEEL);
      const lift = (px) => -arch * .75 * Math.sin(Math.max(0, Math.min(1, (px + 8) / (BALL + 8))) * Math.PI);
      for (const { from, holder } of strips) {
        const slope = (lift(from + step) - lift(from)) / step;
        holder.setAttribute('transform', `matrix(${narrow.toFixed(3)} ${slope.toFixed(4)} 0 1 ${round(HEEL - HEEL * narrow)} ${(lift(from) - slope * from).toFixed(2)})`);
      }
      toes.setAttribute('transform', `translate(${round(ball)} 0) rotate(${round(toe)} 0 -6) translate(${-BALL} 0)`);
      return { ankle: move([0, -27]), tip: move(add([ball, -6], rotate([14, 4], toe))) };
    }
    return { element, update };
  }

  function createLeg(suffix, side) {
    const foot = createFoot(suffix);
    const thigh = segment(`stehno${suffix}`);
    const shin = segment(`lytko${suffix}`);
    const knee = svg('g', {}, image(`koleno${suffix}`));
    const shorts = segment(`nohavice${suffix}`, side);
    return {
      element: svg('g', {}, foot.element, shin.element, knee, thigh.element, shorts.element),
      update(hip, pose) {
        const { ankle, tip } = foot.update(pose);
        const bend = pose.knee ?? joint(hip, ankle, 76, 1);
        thigh.update(hip, mix(bend, hip, -.08));
        shin.update(mix(bend, ankle, -.06), mix(ankle, bend, -.06));
        knee.setAttribute('transform', `translate(${at(bend)}) scale(${disc.knee}) translate(${-disc.x} ${-disc.y})`);
        shorts.update(mix(hip, bend, -.04), mix(hip, bend, .56));
        return tip;
      },
    };
  }

  function createArm(side) {
    const upper = segment('paze', side);
    const lower = segment('predlokti', side);
    const sleeve = segment('rukav', side);
    const joints = svg('g', {}, image('koleno'));
    const hand = svg('g', {}, image('ruka'));
    const thumb = svg('g', { visibility: 'hidden', transform: up }, image('palec'));
    const fist = svg('g', { visibility: 'hidden', transform: closedFist }, image('pest'));
    const closed = svg('g', {}, thumb, fist);
    return {
      element: svg('g', {}, joints, lower.element, upper.element, sleeve.element, hand, closed),
      update(shoulder, target, bend, gesture) {
        hand.setAttribute('visibility', gesture ? 'hidden' : 'inherit');
        thumb.setAttribute('visibility', gesture === 'thumb' ? 'inherit' : 'hidden');
        fist.setAttribute('visibility', gesture === 'fist' ? 'inherit' : 'hidden');
        closed.setAttribute('transform', `translate(${at(target)}) scale(${side} 1)`);
        const elbow = joint(shoulder, target, 62, bend);
        joints.setAttribute('transform', `translate(${at(elbow)}) scale(${disc.elbow}) translate(${-disc.x} ${-disc.y})`);
        const wrist = mix(target, elbow, .16);
        upper.update(shoulder, mix(elbow, shoulder, -.06));
        lower.update(mix(elbow, wrist, -.04), mix(wrist, elbow, -.04));
        sleeve.update(mix(shoulder, elbow, -.12), mix(shoulder, elbow, .46));
        const angle = Math.atan2(target[1] - elbow[1], target[0] - elbow[0]) / DEG - 90;
        hand.setAttribute('transform', `translate(${at(target)}) rotate(${round(angle)}) scale(${side} 1) ${palm}`);
      },
    };
  }

  function createHead() {
    // Nafouknuté tváře a boule jsou stínované, aby seděly k malované hlavě.
    const id = `malovana-tvar-${count++}`;
    const shading = svg('radialGradient', { id, cy: .4 },
      svg('stop', { offset: .3, 'stop-color': face.puff[0] }), svg('stop', { offset: 1, 'stop-color': face.puff[1] }));
    const place = `scale(${face.scale}) translate(${-face.x} ${-face.y})`;
    const ears = (face.ears ?? []).map((ear) => ({ ...ear, element: svg('g', {}, image(ear.name)) }));
    const lids = svg('g', { visibility: 'hidden' }, image('vicka'),
      ...face.lids.map(([x, y, w]) => svg('path', { d: `M${x - w} ${y - 2}Q${x} ${y + w * .85} ${x + w} ${y - 2}`, fill: 'none', stroke: ink, 'stroke-width': w / 4, 'stroke-linecap': 'round' })));
    const smile = image('usmev');
    const laugh = svg('g', { transform: face.laugh }, image('smich'));
    const mouth = createMouth({ skin: `url(#${id})`, edge: face.puff[2], lump: `url(#${id})`, shade: face.puff[2] });
    mouth.element.setAttribute('transform', face.mouth);
    const slots = face.slots.map(([x, y]) => svg('g', { transform: `translate(${x} ${y}) scale(.75)` }));
    const element = svg('g', {}, shading, ...ears.map((e) => e.element),
      svg('g', { transform: place }, image('hlava'), smile, laugh, lids), mouth.element, ...slots);
    const show = (part, on) => part.setAttribute('visibility', on ? 'inherit' : 'hidden');
    return {
      element, slots,
      update(t, sway, bounce, happy, look) {
        for (const { side, base, element: ear } of ears) {
          const [x, y] = [(base[0] - face.x) * face.scale, (base[1] - face.y) * face.scale];
          const flick = Math.max(0, Math.sin(t * 1.1 + side) - .93) * 60 * side;
          ear.setAttribute('transform', `translate(${round(x)} ${round(y)}) rotate(${round(sway * -22 + bounce * 14 * side + flick)}) scale(${face.earScale}) translate(${-base[0]} ${-base[1]})`);
        }
        const glad = look ? isLaugh(look) : happy;
        const plain = !look || glad || isPlain(look);
        show(lids, look?.eyes === 'closed' || t % 3.7 > 3.55);
        show(smile, plain && !glad);
        show(laugh, plain && glad);
        show(mouth.element, !plain);
        if (!plain) mouth.update(look);
      },
    };
  }

  const tailPart = svg('g', {}, ...(tail ? [image('ocas')] : []));
  const torso = svg('g', {},
    svg('g', { transform: pants }, image('kratasy')),
    svg('g', { transform: shirt }, image('triko')),
    svg('g', { transform: `translate(0 -86) scale(${disc.neck}) translate(${-disc.x} ${-disc.y})` }, image('koleno')));
  return assemble({
    farArm: createArm(-1), nearArm: createArm(1), farLeg: createLeg('-dal', -1), nearLeg: createLeg('', 1),
    head: createHead(), torso, ear, spread: 13,
    tail: {
      element: tailPart,
      update(place, wag) { if (tail) tailPart.setAttribute('transform', `translate(${at(place(-37, 4))}) rotate(${round(wag)}) ${tail}`); },
    },
  });
}
