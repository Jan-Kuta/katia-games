// Společné části třídicích her: výběr kategorií, rozdání kartiček, pohyb a tažení.
import { shuffle, svg } from './game.js';
import { playSound } from './sound.js';
import { categories } from './cards.js';

export const CARD_RATIO = .8;
export const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
export const smooth = (p) => p * p * (3 - 2 * p);

/** Volá step(0 až 1) po dobu ms. */
export function tween(ms, step) {
  const started = performance.now();
  return new Promise((resolve) => {
    requestAnimationFrame(function frame(now) {
      const p = Math.min(1, Math.max(0, now - started) / ms);
      step(p);
      if (p < 1) requestAnimationFrame(frame); else resolve();
    });
  });
}

/** Rozdá count kartiček, z každé kategorie zhruba stejně. allow vyřadí obrázky, které se do hry nehodí. */
export function deal(ids, count, allow = () => true) {
  const piles = ids.map((id) => shuffle(categories[id].items.filter(allow)));
  return shuffle(Array.from({ length: count }, (_, i) => piles[i % piles.length][Math.floor(i / piles.length)]).filter(Boolean));
}

/** Pohyblivý prvek s polohou v pixelech obrazovky. */
export function sprite(element, values = {}) {
  const s = { element, x: 0, y: 0, scale: 1, angle: 0, ...values };
  s.show = () => element.setAttribute('transform', `translate(${s.x} ${s.y}) rotate(${s.angle}) scale(${s.scale})`);
  s.set = (next) => { Object.assign(s, next); s.show(); };
  /** Přeletí jinam. arc = o kolik pixelů se cestou zvedne. */
  s.fly = (next, ms = 400, arc = 0) => {
    const from = { ...s };
    return tween(ms, (p) => {
      const e = smooth(p);
      for (const key of ['x', 'y', 'scale', 'angle']) if (key in next) s[key] = from[key] + (next[key] - from[key]) * e;
      s.y -= Math.sin(p * Math.PI) * arc;
      s.show();
      if ('y' in next) return;
      s.y = from.y;
    });
  };
  s.show();
  return s;
}

/** Kartička široká 100 jednotek se středem v počátku. */
export function createCard(item) {
  const drawing = item.src.endsWith('.svg');
  const element = svg('g', { class: 'card', role: 'button', 'aria-label': item.name },
    svg('rect', { x: -50, y: -40, width: 100, height: 80, rx: 9, fill: '#fff', stroke: '#3a3042', 'stroke-opacity': .18, 'stroke-width': 1.5 }),
    svg('image', { href: item.src, x: drawing ? -35 : -47, y: drawing ? -35 : -36.7, width: drawing ? 70 : 94, height: drawing ? 70 : 73.4, style: 'clip-path: inset(0 round 7px)' }));
  return Object.assign(sprite(element), { item });
}

/** Tažení prstem. carry = velikost při tažení, drop dostane moved = false, když šlo jen o klepnutí. */
export function draggable(s, { enabled = () => true, carry, grab, move, drop }) {
  s.element.addEventListener('pointerdown', (event) => {
    if (!enabled() || s.held) return;
    event.preventDefault();
    s.held = true;
    const id = event.pointerId;
    const start = { x: event.clientX, y: event.clientY, dx: s.x - event.clientX, dy: s.y - event.clientY };
    let moved = false;
    s.element.classList.add('held');
    grab?.();
    const onMove = (e) => {
      if (e.pointerId !== id) return;
      moved ||= Math.hypot(e.clientX - start.x, e.clientY - start.y) > 12;
      if (!moved) return;
      // Zmenšená kartička jede přímo pod prstem, jinak drží tam, kde ji dítě chytlo.
      if (carry) s.set({ x: e.clientX, y: e.clientY, scale: carry() });
      else s.set({ x: e.clientX + start.dx, y: e.clientY + start.dy });
      move?.(e.clientX, e.clientY);
    };
    const onEnd = (e) => {
      if (e.pointerId !== id) return;
      removeEventListener('pointermove', onMove);
      removeEventListener('pointerup', onEnd);
      removeEventListener('pointercancel', onEnd);
      s.held = false;
      s.element.classList.remove('held');
      drop(moved, e.clientX, e.clientY);
    };
    addEventListener('pointermove', onMove);
    addEventListener('pointerup', onEnd);
    addEventListener('pointercancel', onEnd);
  });
}

function control(label, icon, onClick) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'round-button';
  button.setAttribute('aria-label', label);
  button.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${icon}</svg>`;
  button.addEventListener('click', onClick);
  return button;
}

/** „Les, moře a farma“ */
function titleOf(ids) {
  const names = ids.map((id, i) => (i ? categories[id].title.toLowerCase() : categories[id].title));
  return names.length > 1 ? `${names.slice(0, -1).join(', ')} a ${names.at(-1)}` : names[0];
}

/** Rámeček, ve kterém se klepnutím vyberou dvě kategorie. Po první zblednou ty, které se k ní nehodí. */
function createPairPicker({ title, ids, clashes }, choose) {
  const panel = document.createElement('div');
  panel.className = 'pair';
  let first;
  const buttons = ids.map((id) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.append(Object.assign(document.createElement('img'), { src: categories[id].items[0].src, alt: '' }), categories[id].title);
    button.addEventListener('click', () => {
      if (first && first !== id) return choose([first, id]);
      first = first ? undefined : id; // druhé klepnutí na totéž výběr zruší
      playSound('tap');
      ids.forEach((other, i) => {
        buttons[i].setAttribute('aria-pressed', other === first);
        buttons[i].disabled = clashes.some((pair) => pair.includes(first) && pair.includes(other) && other !== first);
      });
    });
    button.setAttribute('aria-pressed', false);
    return button;
  });
  const heading = Object.assign(document.createElement('p'), { textContent: title });
  const row = document.createElement('div');
  row.append(...buttons);
  panel.append(heading, row);
  return panel;
}

/** Úvodní výběr. Každá sada je seznam kategorií, klepnutím se rovnou hraje. pair přidá volný výběr dvojice. */
export function chooseSet(sets, { labels, repeat, pair }) {
  const screen = document.createElement('div');
  screen.id = 'sorting-start';
  document.body.append(screen);
  return new Promise((resolve) => {
    const choose = (ids) => {
      playSound('tap');
      screen.remove();
      const controls = document.createElement('div');
      controls.id = 'sorting-controls';
      controls.append(
        control('Zopakovat', '<path d="M4 9v6h4l5 4V5L8 9z" fill="currentColor"/><path d="M16 8.5q3 3.5 0 7M18.5 6q5 6 0 12"/>', repeat),
        control('Vybrat jiné obrázky', '<path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z"/>', () => location.reload()));
      document.body.append(controls);
      resolve(ids);
    };
    if (pair) screen.append(createPairPicker(pair, choose));
    screen.append(...sets.map((ids, i) => {
      const button = document.createElement('button');
      button.type = 'button';
      const pictures = document.createElement('div');
      pictures.className = 'pictures';
      pictures.append(...ids.map((id) => Object.assign(document.createElement('img'), { src: categories[id].items[0].src, alt: '' })));
      button.append(pictures, labels?.[i] ?? titleOf(ids));
      button.addEventListener('click', () => choose(ids));
      return button;
    }));
  });
}
