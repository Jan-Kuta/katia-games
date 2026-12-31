// Nákup: sluchová paměť jako Poslouchej, ale vyťukané věci padají do košíku.
// Celý nákup pak jede po pásu, dítě ho napípá a skončí v tašce nebo v batůžku.
import { celebrate, isCalm, random, svg, throwStars } from '../../shared/game.js';
import { playSound, say } from '../../shared/sound.js';
import { categories } from '../../shared/cards.js';
import { drawCard, startListening } from '../../shared/listening.js';
import { BELT, SCANNER, createBag, createBasket, createCheckout } from './drawings.js';

const MAX_GOAL = 5;
const SCAN_WAIT = 2600; // když dítě neklepne, pokladna po chvíli pípne sama
const CARD_Y = BELT - 43; // střed kartičky stojící na pásu
const BAG = [522, 352];

const $ = (id) => document.querySelector(`#${id}`);
const checkout = $('checkout');
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const sources = {};
const version = (...ids) => {
  const items = ids.flatMap((id) => categories[id].items);
  for (const { name, src } of items) sources[name] = src;
  return { names: items.map(({ name }) => name), spread: .3, draw: (name) => drawCard(sources[name]) };
};

// ---- Košík a taštičky za hotové nákupy ----

const basket = createBasket();
$('basket').append(basket.element);
const bags = Array.from({ length: MAX_GOAL }, () => {
  const icon = svg('svg', { viewBox: '-70 -184 140 190' }, createBag('jidlo').element);
  $('bags').append(icon);
  return icon;
});
let taken = [];

function show(full, total) {
  bags.forEach((bag, i) => {
    bag.toggleAttribute('hidden', i >= total);
    bag.classList.toggle('full', i < full);
  });
  $('bags').setAttribute('aria-label', `Nákupy: ${full} z ${total}`);
}

function start() {
  for (const { slot } of taken) slot.removeAttribute('visibility');
  taken = [];
  basket.items.replaceChildren();
}

/** Natočená kartička vykukující z košíku nebo tašky. */
const tucked = (name, x, y, size) => svg('g', { transform: `translate(${x} ${y}) rotate(${random(-16, 16)}) scale(${size})` }, ...drawCard(sources[name]).slice(1));

/** Věc obloukem přeletí do košíku. */
async function pick(thing) {
  taken.push(thing);
  const from = thing.element.getBoundingClientRect();
  const to = $('basket').getBoundingClientRect();
  const x = to.left + to.width / 2;
  const y = to.top + to.height * .45;
  const size = from.width / 110;
  const [startX, startY] = [from.left + from.width / 2, from.top + from.height / 2];
  const flying = svg('g', {}, ...drawCard(sources[thing.name]).slice(1));
  const layer = svg('svg', { class: 'confetti', viewBox: `0 0 ${innerWidth} ${innerHeight}` }, flying);
  document.body.append(layer);
  thing.slot.setAttribute('visibility', 'hidden');
  await flying.animate([
    { transform: `translate(${startX}px, ${startY}px) scale(${size})`, easing: 'ease-out' },
    { transform: `translate(${(startX + x) / 2}px, ${Math.min(startY, y) - 60}px) rotate(180deg) scale(${size * 1.1})`, easing: 'ease-in' },
    { transform: `translate(${x}px, ${y}px) rotate(360deg) scale(${to.width / 330})` },
  ], { duration: isCalm() ? 1 : 650 }).finished;
  layer.remove();
  if (!taken.includes(thing)) return; // řada mezitím začala znovu
  basket.items.append(tucked(thing.name, 100 + ((taken.indexOf(thing) % 3) - 1) * 42, 46, .62));
  playSound('pop');
  $('basket').animate([{ transform: 'none' }, { transform: 'translateY(6px) scale(1.06, .94)' }, { transform: 'none' }], 260);
}

// ---- Pokladna ----

/** Projede body [x, y, otočení, velikost] a na posledním zůstane. */
const travel = (element, duration, easing, ...points) => element.animate(
  points.map(([x, y, turn = 0, size = 1]) => ({ transform: `translate(${x}px, ${y}px) rotate(${turn}deg) scale(${size})` })),
  { duration, easing, fill: 'forwards' }).finished;

/** Počká na klepnutí kamkoli na pokladnu, nejdéle SCAN_WAIT. */
const tapped = () => new Promise((resolve) => {
  const finish = () => { clearTimeout(timer); checkout.removeEventListener('pointerdown', finish); resolve(); };
  const timer = setTimeout(finish, SCAN_WAIT);
  checkout.addEventListener('pointerdown', finish);
});

let explained = false;

async function pay(streak, { sequence, version: kind, manual }) {
  await wait(300); // poslední věc ještě letí do košíku
  const { behind, front, counter, display } = createCheckout();
  const full = createBasket();
  const bag = createBag(kind);
  const bagPlace = svg('g', {}, bag.element);
  const shop = svg('g', { transform: `translate(14 ${BELT - 118}) scale(.92)` }, full.element);
  const goods = svg('g');
  const waiting = sequence.map(({ name }, i) => tucked(name, 100 + ((i % 3) - 1) * 42, 46, .62));
  full.items.append(...waiting);
  // Taška je mezi pultem a věcmi, padající věc se do ní přesune, aby zapadla za přední stranu.
  checkout.replaceChildren(behind, shop, counter, bagPlace, goods, front);
  bagPlace.setAttribute('transform', `translate(${BAG})`);
  display.textContent = 0;
  checkout.removeAttribute('hidden');
  await checkout.animate([{ opacity: 0 }, { opacity: 1 }], 300).finished;

  const packed = [];
  for (const [i, { name }] of sequence.entries()) {
    const card = svg('g', {}, ...drawCard(sources[name]));
    waiting[i].remove();
    goods.append(card);
    playSound('whoosh');
    await travel(card, 480, 'ease-in-out', [106, 180, -10, .62], [150, 100, 8, .9], [206, CARD_Y]);
    checkout.classList.add('moving');
    await travel(card, 650, 'linear', [206, CARD_Y], [SCANNER, CARD_Y]);
    checkout.classList.remove('moving');
    checkout.classList.add('ready');
    if (!explained && !manual) say('Klepni, ať to pípne.');
    explained = true;
    await tapped();
    checkout.classList.remove('ready');
    playSound('beep');
    display.textContent = i + 1;
    checkout.classList.add('scanned');
    setTimeout(() => checkout.classList.remove('scanned'), 350);
    await card.animate([{ scale: 1 }, { scale: 1.12 }, { scale: 1 }], 260).finished;
    packed.push(pack(card, bag, bagPlace, i));
  }
  await Promise.all(packed);

  playSound('cheer');
  const { left, top, width } = bagPlace.getBoundingClientRect();
  throwStars([left + width / 2, top]);
  await bag.element.animate([{ transform: 'none' }, { transform: 'translateY(-46px) rotate(-7deg)' }, { transform: 'none' }, { transform: 'translateY(-24px) rotate(6deg)' }, { transform: 'none' }], { duration: 900, easing: 'ease-in-out' }).finished;
  // Hotový nákup odhopká z obchodu.
  const away = (innerWidth / Math.min(innerWidth / 600, innerHeight / 440)) / 2 + 100;
  await bag.element.animate(Array.from({ length: 7 }, (_, i) => ({ transform: `translate(${away * i / 6}px, ${i % 2 ? -34 : 0}px) rotate(${i % 2 ? 6 : 0}deg)` })),
    { duration: 1300, easing: 'linear', fill: 'forwards' }).finished;
  start();
  await checkout.animate([{ opacity: 1 }, { opacity: 0 }], 250).finished;
  checkout.setAttribute('hidden', '');
  checkout.replaceChildren();
}

/** Napípaná věc dojede na konec pásu a skočí do tašky. */
async function pack(card, bag, place, i) {
  checkout.classList.add('moving');
  await travel(card, 420, 'linear', [SCANNER, CARD_Y], [406, CARD_Y]);
  checkout.classList.remove('moving');
  const [x, y] = [BAG[0] + ((i % 3) - 1) * 24, BAG[1]];
  await travel(card, 330, 'ease-out', [406, CARD_Y], [x - 20, 150, 12, .8]);
  bag.items.append(card); // souřadnice jsou teď od paty tašky
  await travel(card, 280, 'ease-in', [x - 20 - BAG[0], 150 - y, 12, .8], [x - BAG[0], -112, (i % 3 - 1) * 12, .62]);
  playSound('pop');
  place.firstChild.animate([{ transform: 'none' }, { transform: 'scale(1.06, .94)' }, { transform: 'none' }], 240);
}

startListening({
  id: 'nakup',
  versions: {
    jidlo: {
      ...version('ovoce', 'zelenina', 'sladkosti', 'jidlo', 'piti'),
      similar: [['pomeranč', 'mandarinka'], ['okurka', 'cuketa'], ['rohlík', 'housky', 'párek v rohlíku'], ['nanuk', 'zmrzlina'], ['kakao', 'čaj']],
    },
    hracky: version('hracky'),
  },
  firstLength: 2,
  maxLength: 6,
  panel: $('panel'),
  maxGoal: MAX_GOAL,
  fresh: true,
  show, start, pick,
  cheer: pay,
  levelUp: celebrate,
});
