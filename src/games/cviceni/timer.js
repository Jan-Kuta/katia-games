// Odpočet: housenka postupně sní všechny lístky a promění se v motýla.
import { svg } from '../../shared/game.js';

export const LEAF_SECONDS = 10;
export const TIMER_HEIGHT = 118;
const STEP = 86;
const FIRST = 150;
const BITES = 7;
const LEAF = 'M36 6Q14-36-36-2-10 34 36 6z';

export function leaf() {
  return svg('g', {},
    svg('path', { d: LEAF, fill: '#5fbf4a' }),
    svg('path', { d: 'M34 5Q0-4-26-2M14 1L4-12M-2-2l-9-9M12 2L2 13M-4-1l-8 9', fill: 'none', stroke: '#3f9433', 'stroke-width': 2.500, 'stroke-linecap': 'round' }));
}

export function createTimer(count) {
  const width = FIRST + count * STEP;
  const leaves = Array.from({ length: count }, (_, i) => {
    const bites = svg('g', { fill: '#000' });
    const mask = svg('mask', { id: `bite-${i}`, maskUnits: 'userSpaceOnUse', x: -45, y: -45, width: 90, height: 90 },
      svg('rect', { x: -45, y: -45, width: 90, height: 90, fill: '#fff' }), bites);
    const x = FIRST + i * STEP;
    return {
      x, bites, eaten: 0,
      element: svg('g', { transform: `translate(${x} 48)` }, mask,
        svg('path', { d: 'M34 6Q42 16 40 46', fill: 'none', stroke: '#8a6a45', 'stroke-width': 5 }),
        svg('g', { mask: `url(#bite-${i})` }, leaf())),
    };
  });
  const segments = Array.from({ length: 6 }, (_, i) => svg('g', {},
    svg('path', { d: 'M-4 10v8M5 10v8', stroke: '#e07b2a', 'stroke-width': 4, 'stroke-linecap': 'round' }),
    svg('circle', { r: 13, fill: i % 2 ? '#ffe37a' : '#ffc93d' })));
  const mouth = svg('ellipse', { cx: 8, cy: 8, rx: 4, ry: 3, fill: '#b8465a' });
  const head = svg('g', {},
    svg('path', { d: 'M-5-15Q-9-27-15-27M5-16Q6-28 13-29', fill: 'none', stroke: '#3a2a24', 'stroke-width': 3, 'stroke-linecap': 'round' }),
    svg('circle', { cx: -15, cy: -27, r: 4, fill: '#ff5d73' }), svg('circle', { cx: 13, cy: -29, r: 4, fill: '#ff5d73' }),
    svg('circle', { r: 18, fill: '#ffc93d' }),
    svg('circle', { cx: 0, cy: -4, r: 3.500, fill: '#3a2a24' }), svg('circle', { cx: 11, cy: -4, r: 3.500, fill: '#3a2a24' }),
    svg('circle', { cx: -6, cy: 5, r: 4, fill: '#ff8f8f', opacity: .7 }), mouth);
  const worm = svg('g', {}, ...segments.toReversed(), head);
  const crumbs = svg('g');
  const element = svg('g', {},
    svg('rect', { width, height: TIMER_HEIGHT, rx: 28, fill: '#fff', opacity: .88 }),
    svg('path', { d: `M18 100Q${width / 2} 92 ${width - 18} 99`, fill: 'none', stroke: '#8a6a45', 'stroke-width': 9, 'stroke-linecap': 'round' }),
    ...leaves.map((l) => l.element), worm, crumbs);

  let x = FIRST - 52;
  let previous = 0;

  function bite(item) {
    const front = -36 + (72 * item.eaten) / BITES;
    item.bites.replaceChildren(svg('rect', { x: -45, y: -45, width: front + 38, height: 90 }),
      ...[-22, -7, 8, 23].map((y, i) => svg('circle', { cx: front - 8 + ((item.eaten + i) % 2) * 3, cy: y, r: 9 })));
    if (item.eaten >= BITES) item.bites.append(svg('rect', { x: -45, y: -45, width: 90, height: 90 }));
    for (let i = 0; i < 4; i++) {
      const crumb = svg('circle', { r: 2.500, fill: '#5fbf4a' });
      crumbs.append(crumb);
      const from = [item.x + front, 50];
      crumb.animate([
        { transform: `translate(${from[0]}px, ${from[1]}px)` },
        { transform: `translate(${from[0] + (i - 1.5) * 11}px, ${from[1] + 38}px)`, opacity: 0 },
      ], { duration: 550, easing: 'ease-in' }).finished.then(() => crumb.remove(), () => {});
    }
  }

  /** elapsed = kolik sekund cvičení uběhlo, t = čas animace. Vrátí počet snědených lístků. */
  function update(elapsed, t) {
    const dt = Math.min(.05, Math.max(0, t - previous));
    previous = t;
    const position = Math.min(count, elapsed / LEAF_SECONDS);
    leaves.forEach((item, i) => {
      const eaten = Math.max(0, Math.min(BITES, Math.floor((position - i) * BITES + 1e-6)));
      if (eaten === item.eaten) return;
      item.eaten = eaten;
      bite(item);
    });
    const index = Math.min(count - 1, Math.floor(position));
    const goal = leaves[index].x - 52 + (72 * leaves[index].eaten) / BITES;
    x += (goal - x) * Math.min(1, dt * 5);
    const chew = Math.abs(Math.sin(t * 7));
    head.setAttribute('transform', `translate(${x} ${54 + chew * 2}) rotate(${Math.sin(t * 3.5) * 4})`);
    mouth.setAttribute('ry', 1.5 + chew * 4);
    segments.forEach((segment, i) => {
      const y = i === 0 ? 70 : 80 - Math.max(0, Math.sin(t * 4 + i * 1.1)) * 6;
      segment.setAttribute('transform', `translate(${x - 9 - i * 14.5} ${y})`);
    });
    return Math.floor(position);
  }

  /** Housenka se zabalí do kukly. Vrátí místo, odkud vyletí motýl. */
  async function cocoon() {
    const [px, py] = [Math.min(x - 25, width - 60), 58];
    const shell = svg('g', { transform: `translate(${px} ${py})` });
    const body = svg('g', {},
      svg('ellipse', { rx: 20, ry: 34, fill: '#f3d9a4' }),
      svg('path', { d: 'M-17-16Q0-6 17-18M-20 0Q0 10 20-2M-17 17Q0 26 17 15', fill: 'none', stroke: '#d6b272', 'stroke-width': 4, 'stroke-linecap': 'round' }));
    shell.append(body);
    element.append(shell);
    worm.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 400, fill: 'forwards' });
    await body.animate([{ transform: 'scale(0)' }, { transform: 'scale(1.1)' }, { transform: 'scale(1)' }], { duration: 500 }).finished;
    await body.animate([-8, 8, -10, 10, -12, 12, 0].map((a) => ({ transform: `rotate(${a}deg)` })), { duration: 900 }).finished;
    body.animate([{ transform: 'scale(1)', opacity: 1 }, { transform: 'scale(1.6)', opacity: 0 }], { duration: 300, fill: 'forwards' });
    return [px, py];
  }
  return { element, width, update, cocoon };
}
