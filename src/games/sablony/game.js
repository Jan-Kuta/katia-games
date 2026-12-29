// Šablony: dítě zopakuje předlohu. Spojuje body, vybarvuje kolečka nebo pokračuje v řadě.
import { svg } from '../../shared/game.js';
import { playSound, say } from '../../shared/sound.js';
import { createRounds, html, wait } from '../../shared/rounds.js';
import { ARCS, COLORS, KINDS, SHAPES } from './tasks.js';

const STEP = 100; // vzdálenost bodů ve výkresu
const REACH = 40; // jak blízko k bodu stačí prst
const ARC_COLORS = Object.values(COLORS);

let kind;
let live;
let clear = () => {}; // smaže rozdělanou práci

const game = createRounds({
  id: 'sablony',
  options: [
    { key: 'co', title: 'Co budeme dělat', choices: Object.entries(KINDS).map(([id, { title }]) => [id, html('span', { className: 'kind' }, preview(id), title)]) },
    { key: 'uroven', title: 'Jak těžké', choices: [['lehci', 'Lehčí'], ['tezsi', 'Těžší']] },
  ],
  buttons: [
    { id: 'repeat', icon: 'speak', text: 'Zopakuj', click: () => say(kind.say) },
    { id: 'clear', icon: 'prev', text: 'Znovu', click: () => { playSound('tap'); clear(); } },
    { id: 'skip', icon: 'skip', text: 'Jiná', click: () => { playSound('tap'); game.next(); } },
  ],
  begin({ co }) {
    kind = KINDS[co];
    say(kind.say);
  },
  play(isLive) {
    live = isLive;
    game.board.className = `${kind.type}${kind.wide ? ' wide' : ''}`;
    ({ lines: playLines, circles: playCircles, row: playRow })[kind.type](kind.create(game.settings.uroven));
  },
});

function solved() {
  game.success(async () => {
    await wait(300);
    await say('Výborně!');
  });
}
const wobble = (element) => element.animate([0, -7, 7, -4, 0].map((angle) => ({ transform: `rotate(${angle}deg)` })), 450);
const arrow = () => {
  const box = html('div', { className: 'arrow' });
  box.append(svg('svg', { viewBox: '0 0 60 60', 'aria-hidden': 'true' }, svg('path', { d: 'M6 30h44M34 14l16 16-16 16', fill: 'none', stroke: '#4a78c8', 'stroke-width': 8, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' })));
  return box;
};
const sheet = (className, ...children) => html('div', { className: `sheet ${className}` }, ...children);

// ---- Spojování bodů ----

function drawing({ points, hidden = [] }) {
  const xs = points.map(([x]) => x * STEP);
  const ys = points.map(([, y]) => y * STEP);
  const box = [-46, -46, Math.max(...xs) + 92, Math.max(...ys) + 92];
  const strokes = svg('g', { fill: 'none', 'stroke-width': 13, 'stroke-linecap': 'round' });
  const dots = points.map(([x, y, color], i) => svg('circle', { cx: x * STEP, cy: y * STEP, r: color ? 21 : 12, fill: color ?? '#3a3042', visibility: hidden[i] ? 'hidden' : 'visible' }));
  const element = svg('svg', { viewBox: box.join(' ') }, strokes, ...dots);
  element.style.setProperty('--ratio', box[2] / box[3]);
  const line = ([a, b], color) => {
    const path = svg('path', { d: `M${xs[a]} ${ys[a]}L${xs[b]} ${ys[b]}`, stroke: color });
    strokes.append(path);
    return path;
  };
  return { element, line, strokes, at: (i) => [xs[i], ys[i]] };
}
const edgeKey = ([a, b]) => (a < b ? `${a}-${b}` : `${b}-${a}`);

function playLines(task) {
  const { points, edges, given, hidden = [] } = task;
  const work = drawing(task);
  const needed = new Set(edges.map(edgeKey));
  const drawn = new Set();
  const draw = (edge, color) => { drawn.add(edgeKey(edge)); return work.line(edge, color); };
  clear = () => {
    drawn.clear();
    work.strokes.replaceChildren();
    for (const edge of given) draw(edge, '#a9b7d1');
  };
  clear();

  const surface = work.element;
  surface.classList.add('work');
  const rubber = svg('path', { fill: 'none', stroke: '#ffb52e', 'stroke-width': 11, 'stroke-linecap': 'round', opacity: .6 });
  surface.prepend(rubber);
  let from; // bod, ze kterého se právě táhne
  let success; // nakreslil tenhle tah něco?
  let missed;
  const place = (event) => {
    const point = new DOMPoint(event.clientX, event.clientY).matrixTransform(surface.getScreenCTM().inverse());
    return [point.x, point.y];
  };
  const near = ([x, y]) => points.findIndex((_, i) => !hidden[i] && Math.hypot(work.at(i)[0] - x, work.at(i)[1] - y) < REACH);
  const stop = () => {
    if (from !== undefined && missed && !success) playSound('oops');
    from = undefined;
    rubber.removeAttribute('d');
  };
  surface.addEventListener('pointerdown', (event) => {
    if (!live()) return;
    const start = near(place(event));
    if (start < 0) return;
    from = start;
    success = missed = false;
    surface.setPointerCapture(event.pointerId);
    playSound('tap');
  });
  surface.addEventListener('pointermove', (event) => {
    if (from === undefined || !live()) return;
    const finger = place(event);
    const to = near(finger);
    rubber.setAttribute('d', `M${work.at(from).join(' ')}L${finger.join(' ')}`);
    if (to < 0 || to === from) return;
    const key = edgeKey([from, to]);
    // Čára, která na předloze není, se nenakreslí a prst může pokračovat dál.
    if (!needed.has(key)) { missed = true; return; }
    if (!drawn.has(key)) {
      draw([from, to], '#4a78c8');
      success = true;
      playSound('pop');
    }
    from = to;
    if (drawn.size === needed.size) { stop(); solved(); }
  });
  surface.addEventListener('pointerup', stop);
  surface.addEventListener('pointercancel', stop);

  if (kind.wide) {
    game.board.replaceChildren(sheet('mine', surface));
    return;
  }
  const model = drawing(task);
  for (const edge of edges) model.line(edge, '#3a3042');
  game.board.replaceChildren(sheet('model', model.element), arrow(), sheet('mine', surface));
}

// ---- Vybarvování koleček ----

function playCircles({ cells, colors }) {
  const mine = cells.map(() => '');
  let brush = colors[0];
  const grid = (values) => html('div', { className: 'grid' }, ...values.map((color) => {
    const cell = html('i');
    cell.style.background = color || '#fff';
    return cell;
  }));
  const work = html('div', { className: 'grid' }, ...cells.map((_, i) => {
    const cell = html('button', { type: 'button' });
    cell.setAttribute('aria-label', `Kolečko ${i + 1}`);
    cell.addEventListener('click', () => {
      if (!live()) return;
      mine[i] = mine[i] === brush ? '' : brush;
      cell.style.background = mine[i] || '#fff';
      playSound(mine[i] ? 'pop' : 'tap');
      if (mine.every((color, k) => color === cells[k])) solved();
    });
    return cell;
  }));
  clear = () => {
    mine.fill('');
    for (const cell of work.children) cell.style.background = '#fff';
  };
  game.board.replaceChildren(sheet('model', grid(cells)), arrow(), sheet('mine', work));
  if (colors.length > 1) {
    const palette = html('div', { className: 'palette brushes' }, ...colors.map((color) => {
      const button = html('button', { type: 'button' });
      button.style.setProperty('--color', color);
      button.setAttribute('aria-label', Object.keys(COLORS).find((name) => COLORS[name] === color));
      button.setAttribute('aria-pressed', String(color === brush));
      button.addEventListener('click', () => {
        brush = color;
        playSound('tap');
        for (const other of palette.children) other.setAttribute('aria-pressed', String(other === button));
      });
      return button;
    }));
    game.board.append(palette);
  }
}

// ---- Řady ----

function symbol(item, filled = true) {
  if (typeof item === 'string') {
    return svg('svg', { viewBox: '0 0 100 100', 'aria-hidden': 'true' }, svg('path', { d: SHAPES[item], fill: ARC_COLORS[Object.keys(SHAPES).indexOf(item)], stroke: '#3a3042', 'stroke-width': 5, 'stroke-linejoin': 'round' }));
  }
  return svg('svg', { viewBox: '0 0 100 100', 'aria-hidden': 'true' },
    svg('path', { d: 'M20 18v30a30 30 0 0 0 60 0V18', fill: 'none', stroke: '#3a3042', 'stroke-width': 9, 'stroke-linecap': 'round', transform: `rotate(${item} 50 50)` }),
    ...filled ? [svg('circle', { cx: 50, cy: 45, r: 15, fill: ARC_COLORS[ARCS.indexOf(item)], transform: `rotate(${item} 50 50)` })] : []);
}

function playRow({ items, given, choices }) {
  const isArc = typeof items[0] === 'number';
  let index;
  const slots = items.map(() => html('div', { className: 'slot' }));
  const show = () => slots.forEach((slot, i) => {
    slot.classList.toggle('next', i === index);
    if (i < index) slot.replaceChildren(symbol(items[i]));
    else slot.replaceChildren(...isArc ? [symbol(items[i], false)] : []);
  });
  clear = () => { index = given; show(); };
  clear();
  const row = html('div', { className: `row${isArc ? ' arcs' : items.length > 7 ? ' long' : ''}` }, ...slots);
  row.style.setProperty('--count', isArc ? 4 : items.length);
  const palette = html('div', { className: 'palette' }, ...choices.map((choice) => {
    const button = html('button', { type: 'button' }, symbol(choice));
    button.setAttribute('aria-label', String(choice));
    button.addEventListener('click', () => {
      if (!live()) return;
      if (choice !== items[index]) {
        playSound('oops');
        wobble(button);
        return;
      }
      playSound('pop');
      index++;
      show();
      slots[index - 1].animate([{ transform: 'scale(.6)' }, { transform: 'scale(1.12)' }, { transform: 'none' }], 300);
      if (index === items.length) solved();
    });
    return button;
  }));
  game.board.replaceChildren(sheet('mine', row), palette);
}

/** Obrázek k volbě na začátku, aby šlo vybírat i bez čtení. */
function preview(id) {
  const dot = (x, y, fill = '#3a3042', r = 4) => svg('circle', { cx: x, cy: y, r, fill });
  const path = (d, stroke = '#4a78c8') => svg('path', { d, fill: 'none', stroke, 'stroke-width': 4, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
  const { cervena, zluta, modra, zelena } = COLORS;
  const pictures = {
    body: () => [path('M12 12h36v36H12zM12 12l36 36'), ...[12, 30, 48].flatMap((x) => [12, 30, 48].map((y) => dot(x, y)))],
    radek: () => [path('M6 42V20h12v22h12V20h12v22h12'), ...[6, 18, 30, 42, 54].flatMap((x) => [dot(x, 20, undefined, 3), dot(x, 42, undefined, 3)])],
    barevne: () => [path('M12 20L30 34 48 20M30 34v18'), dot(12, 20, zelena, 8), dot(48, 20, cervena, 8), dot(30, 34, modra, 8), dot(30, 52, zluta, 8)],
    kolecka: () => [12, 30, 48].flatMap((x, i) => [12, 30, 48].map((y, j) => svg('circle', { cx: x, cy: y, r: 7, fill: (i + j) % 2 ? '#fff' : '#3a3042', stroke: '#3a3042', 'stroke-width': 2 }))),
    barvy: () => [12, 30, 48].flatMap((x, i) => [12, 30, 48].map((y, j) => dot(x, y, [cervena, zluta, modra, zelena][(i * 2 + j) % 4], 8))),
    tvary: () => [dot(14, 30, zluta, 10), svg('path', { d: 'M30 20l10 20H20z', fill: cervena, transform: 'translate(3)' }), path('M46 22h12v16H46z', '#a9b7d1')],
    obloucky: () => [path('M8 18v12a10 10 0 0 0 20 0V18', '#3a3042'), dot(18, 26, zluta, 6), path('M34 44V32a10 10 0 0 1 20 0v12', '#3a3042'), dot(44, 38, modra, 6)],
  };
  return svg('svg', { viewBox: '0 0 60 60', 'aria-hidden': 'true' }, ...pictures[id]());
}
