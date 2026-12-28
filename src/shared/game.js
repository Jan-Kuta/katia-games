// Společné věci pro všechny hry.
import { playSound } from './sound.js';

const SVG_NS = 'http://www.w3.org/2000/svg';

/** Vytvoří SVG prvek: svg('circle', { r: 10 }, dítě, dítě…) */
export function svg(name, attributes = {}, ...children) {
  const element = document.createElementNS(SVG_NS, name);
  for (const [key, value] of Object.entries(attributes)) element.setAttribute(key, value);
  element.append(...children);
  return element;
}

export const random = (min, max) => min + Math.random() * (max - min);

export function shuffle(items) {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

/** Najde mřížku, ve které bude mít count políček co největší velikost. */
export function fitGrid(count, width, height, maxSize = Infinity) {
  let best = { size: 0 };
  for (let columns = 1; columns <= count; columns++) {
    const rows = Math.ceil(count / columns);
    const size = Math.min(width / columns, height / rows, maxSize);
    // Při stejné velikosti vyhrává mřížka bez prázdných míst.
    const empty = columns * rows - count;
    if (size > best.size || (size === best.size && empty < best.empty)) best = { size, columns, rows, empty };
  }
  return best;
}

/** Přidá tlačítko domů a vypne dlouhý stisk. Volá se jednou na začátku hry. */
export function setupGame() {
  const home = document.createElement('a');
  home.className = 'home-button round-button';
  home.href = new URL('../', import.meta.url).href;
  home.setAttribute('aria-label', 'Domů');
  home.append(svg('svg', { viewBox: '0 0 24 24' }, svg('path', { d: 'M3 11l9-8 9 8M5.5 9.500V20h13V9.500M10 20v-6h4v6' })));
  document.body.prepend(home);
  addEventListener('contextmenu', (event) => event.preventDefault());
}

export const isCalm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Fanfára a konfety. Vrátí Promise, který se splní po skončení. */
export async function celebrate() {
  playSound('win');
  const width = innerWidth;
  const height = innerHeight;
  const layer = svg('svg', { class: 'confetti', viewBox: `0 0 ${width} ${height}` });
  document.body.append(layer);
  const colors = ['#ff5d73', '#ffd54a', '#4db6e8', '#6cc551', '#b07be0'];
  const pieces = Array.from({ length: isCalm() ? 0 : 70 }, (_, i) => {
    const piece = svg('rect', { width: 14, height: 14, rx: i % 2 ? 7 : 2, fill: colors[i % colors.length] });
    layer.append(piece);
    const x = random(0, width);
    return piece.animate([
      { transform: `translate(${x}px, -30px) rotate(0deg)` },
      { transform: `translate(${x + random(-80, 80)}px, ${height + 30}px) rotate(${random(-720, 720)}deg)` },
    ], { duration: random(1300, 2200), delay: random(0, 400), fill: 'both', easing: 'ease-in' }).finished;
  });
  await Promise.all([...pieces, new Promise((resolve) => setTimeout(resolve, 2200))]);
  layer.remove();
}

/** Z bodu na obrazovce vytrysknou hvězdičky. */
export function throwStars([x, y], count = 34) {
  if (isCalm()) return;
  const layer = svg('svg', { class: 'confetti', viewBox: `0 0 ${innerWidth} ${innerHeight}` });
  document.body.append(layer);
  const colors = ['#ffd54a', '#ff5d73', '#4db6e8', '#6cc551', '#b07be0'];
  const flights = Array.from({ length: count }, (_, i) => {
    const star = svg('path', {
      d: 'M0-15L4.500-5 15-4 7 3.500 9.500 14 0 8.500-9.500 14-7 3.500-15-4-4.500-5z',
      fill: colors[i % colors.length], stroke: '#fff', 'stroke-width': 2, 'stroke-linejoin': 'round',
    });
    layer.append(star);
    const dx = random(-.5, .5) * Math.min(innerWidth, 900);
    const up = random(.3, .8) * innerHeight;
    const size = random(.8, 1.9);
    const turn = random(-360, 360);
    return star.animate([
      { transform: `translate(${x}px, ${y}px) scale(.2)`, opacity: 1, easing: 'cubic-bezier(.1, .7, .4, 1)' },
      { transform: `translate(${x + dx * .8}px, ${y - up}px) rotate(${turn}deg) scale(${size})`, opacity: 1, offset: .55, easing: 'ease-in' },
      { transform: `translate(${x + dx}px, ${y - up * .45}px) rotate(${turn * 1.6}deg) scale(${size * .6})`, opacity: 0 },
    ], { duration: random(1100, 1700), delay: random(0, 150), fill: 'both' }).finished;
  });
  Promise.all(flights).then(() => layer.remove());
}
