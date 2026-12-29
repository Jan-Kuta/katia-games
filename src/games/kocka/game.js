// Kočka a krabice: předložky v, na, pod, vedle, za, před a skákání do krabice a z krabice.
import { isCalm, shuffle, svg } from '../../shared/game.js';
import { playSound, say } from '../../shared/sound.js';
import { createDeck, createRounds, html, wait } from '../../shared/rounds.js';
import { createBox, createCat } from './cat.js';

const FLOOR = 446;
const WAIT = [180, FLOOR]; // kde kočka čeká na začátku
// at = kde kočka skončí, layer = mezi čím je vidět, from = odkud pořád dokola skáče
const PLACES = [
  { id: 'na', text: ['Kočka je ', 'na', ' krabici.'], box: 'closed', at: [385, 296], pose: 'lie', layer: 'front' },
  { id: 'v', text: ['Kočka je ', 'v', ' krabici.'], box: 'open', at: [400, 402], pose: 'sit', layer: 'inside' },
  { id: 'pod', text: ['Kočka je ', 'pod', ' krabicí.'], box: 'flipped', at: [378, 436], pose: 'lie', layer: 'inside', size: .82 },
  { id: 'vedle', text: ['Kočka je ', 'vedle', ' krabice.'], box: 'open', at: [626, FLOOR], pose: 'sit', layer: 'front' },
  { id: 'za', text: ['Kočka je ', 'za', ' krabicí.'], box: 'open', at: [400, 352], pose: 'sit', layer: 'behind' },
  { id: 'pred', text: ['Kočka je ', 'před', ' krabicí.'], box: 'open', at: [400, 482], pose: 'sit', layer: 'front' },
  { id: 'do', text: ['Kočka skáče ', 'do', ' krabice.'], box: 'open', at: [400, 402], pose: 'sit', layer: 'inside', from: [640, FLOOR], still: { at: [510, 262], side: -1, angle: -14 } },
  { id: 'z', text: ['Kočka skáče ', 'z', ' krabice.'], box: 'open', at: [160, FLOOR], pose: 'sit', layer: 'front', from: [400, 402], still: { at: [300, 262], side: -1, angle: 14 } },
];
const sentence = ({ text }) => text.join('');

function createScene() {
  const cat = createCat();
  const box = createBox();
  const layers = { behind: svg('g'), inside: svg('g'), front: svg('g') };
  const whole = svg('g', { class: 'box' }, layers.behind, box.back, layers.inside, box.front);
  const element = svg('svg', { viewBox: '50 110 700 400', 'aria-hidden': 'true' },
    svg('ellipse', { cx: 400, cy: 452, rx: 330, ry: 42, fill: '#f0c790', opacity: .55 }), whole, layers.front);
  let place = WAIT;
  let run = 0;
  const put = (layer) => { if (cat.element.parentNode !== layers[layer]) layers[layer].append(cat.element); };

  /** Hotový obrázek bez pohybu. */
  function show({ box: look, at, pose, layer, size, still }) {
    run++;
    box.set(look);
    put(still ? 'front' : layer);
    if (still) cat.set(still.at, 'jump', still); else cat.set(at, pose, { size });
    place = at;
  }
  function reset() {
    run++;
    box.set('open');
    put('front');
    place = WAIT;
    cat.set(place, 'sit');
  }
  /** Skok obloukem. Vrstva se mění nahoře nad krabicí. */
  function leap(to, { pose, layer, size = 1 }) {
    const now = run;
    const from = place;
    const start = performance.now();
    const length = isCalm() ? 1 : 850;
    const top = Math.min(from[1], to[1], 330) - 130;
    const side = to[0] < from[0] ? -1 : 1;
    playSound('boing');
    return new Promise((resolve) => {
      requestAnimationFrame(function step(time) {
        if (now !== run) { resolve(); return; }
        const p = Math.min(1, Math.max(0, time - start) / length);
        const q = 1 - p;
        // Řídicí bod je tak vysoko, aby vrchol oblouku vyšel do top.
        const peak = 2 * top - (from[1] + to[1]) / 2;
        const y = q * q * from[1] + 2 * q * p * peak + p * p * to[1];
        const x = from[0] + (to[0] - from[0]) * p;
        if (p > .5) put(layer);
        if (p < 1) cat.set([x, y], 'jump', { side, angle: side * (p - .5) * 60 });
        else cat.set(to, pose, { size });
        if (p < 1) { requestAnimationFrame(step); return; }
        place = to;
        resolve();
      });
    });
  }
  async function go(target) {
    run++;
    const now = run;
    if (box.look !== target.box) {
      // Kočka z krabice nejdřív vyskočí, pak se krabice zavře, otevře nebo převrátí.
      if (place !== WAIT) {
        await leap(WAIT, { pose: 'sit', layer: 'front' });
        if (now !== run) return;
      }
      whole.animate([{ transform: 'none' }, { transform: 'scale(1.08, .7)' }, { transform: 'scale(.95, 1.1)' }, { transform: 'none' }], 450);
      playSound('pop');
      await wait(150);
      if (now !== run) return;
      box.set(target.box);
      await wait(350);
      if (now !== run) return;
    }
    if (target.from) {
      const start = { pose: 'sit', layer: target.id === 'z' ? 'inside' : 'front' };
      for (let i = 0; i < 3; i++) {
        if (place !== target.from) await leap(target.from, start);
        await wait(350);
        if (now !== run) return;
        await leap(target.at, target);
        await wait(900);
        if (now !== run) return;
      }
      return;
    }
    await leap(target.at, target);
  }
  reset();
  return { element, show, reset, go };
}

const draw = createDeck(PLACES);
const scene = createScene();
let place;
let live;

const game = createRounds({
  id: 'kocka',
  options: [{ key: 'jak', title: 'Jak hrát', choices: [['opakuj', 'Klepni a opakuj'], ['najdi', 'Najdi obrázek'], ['rekni', 'Řekni, kde je kočka']] }],
  buttons: [
    { id: 'repeat', icon: 'speak', text: 'Zopakuj', click: () => repeat() },
    { id: 'done', icon: 'done', text: 'Povedlo se', main: true, click: () => reveal() },
    { id: 'skip', icon: 'skip', text: 'Jiné', click: () => { playSound('tap'); game.next(); } },
  ],
  begin({ jak }) {
    document.querySelector('#done').hidden = jak === 'najdi'; // obrázek vybírá dítě samo
    document.querySelector('#skip').hidden = jak === 'opakuj'; // tady si místo vybírá dítě
    scene.reset();
  },
  play(isLive) {
    live = isLive;
    const { jak } = game.settings;
    game.board.className = jak;
    if (jak === 'opakuj') {
      showCards(PLACES);
      if (place && isShown) return; // po úspěchu se zvolená věta nechá
      place = undefined;
      showText('Kam má kočka skočit?');
      say('Kam má kočka skočit?');
      return;
    }
    place = draw();
    if (jak === 'najdi') {
      // Skok do krabice a kočka v krabici jsou si moc podobné.
      const twins = { do: 'v', v: 'do' };
      const others = shuffle(PLACES.filter((p) => p !== place && p.id !== twins[place.id])).slice(0, 3);
      scene.reset();
      showCards(shuffle([place, ...others]));
      showText(place);
      say(sentence(place));
    } else {
      cards.replaceChildren();
      showText('Kde je kočka?');
      scene.go(place);
      ask(isLive);
    }
  },
});
let isShown = false;

const stage = html('div', { id: 'stage' });
stage.append(scene.element);
const line = html('button', { id: 'line', type: 'button' });
line.addEventListener('click', () => repeat());
const cards = html('div', { id: 'cards' });
game.board.append(html('div', { id: 'main' }, stage, line), cards);

function showText(target) {
  isShown = typeof target !== 'string';
  if (isShown) line.replaceChildren(target.text[0], html('b', { textContent: target.text[1] }), target.text[2]);
  else line.replaceChildren(target);
}
async function ask(isLive) {
  await wait(1100);
  if (isLive()) say(question());
}
const question = () => (place?.from ? 'Co dělá kočka?' : 'Kde je kočka?');
function repeat() {
  if (!place) say('Kam má kočka skočit?');
  else say(isShown ? sentence(place) : question());
}

function showCards(places) {
  cards.className = `pick-${places.length}`;
  if (cards.children.length === places.length && places === PLACES) return;
  cards.replaceChildren(...places.map((target) => {
    const picture = createScene();
    picture.show(target);
    picture.element.setAttribute('viewBox', '120 130 610 349'); // na malém obrázku je kočka větší
    const button = html('button', { type: 'button' }, picture.element);
    button.setAttribute('aria-label', sentence(target));
    button.addEventListener('click', () => choose(target, button));
    return button;
  }));
}

function choose(target, button) {
  if (!live()) return;
  if (game.settings.jak === 'opakuj') {
    place = target;
    showText(target);
    scene.go(target);
    say(sentence(target));
    return;
  }
  if (target === place) {
    button.classList.add('right');
    reveal();
    return;
  }
  playSound('oops');
  button.animate([0, -7, 7, -4, 0].map((angle) => ({ transform: `rotate(${angle}deg)` })), 450);
  button.classList.add('faded');
  live = game.renew();
  const now = live;
  Promise.all([say(`Ne, tady ${sentence(target).replace('Kočka je', 'je kočka').replace('Kočka skáče', 'kočka skáče')}`), wait(1200)])
    .then(() => { if (now()) say(sentence(place)); });
}

/** Povedlo se: kočka předvede, co se řeklo. */
function reveal() {
  if (!place) return;
  const { jak } = game.settings;
  showText(place);
  if (jak === 'najdi') scene.go(place);
  const target = place;
  game.success(async (isLive) => {
    await wait(500);
    if (isLive()) await Promise.all([say(sentence(target)), wait(jak === 'najdi' ? 2400 : 1500)]);
  });
}
