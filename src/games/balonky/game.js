// Balónky: dítě praská jen balónky barvy, kterou slyší a vidí nahoře.
import { celebrate, random, setupGame, shuffle, svg } from '../../shared/game.js';
import { playSound, say } from '../../shared/sound.js';

const GOAL = 10;
// one se říká o jednom balónku, many v pokynu. similar jsou barvy, které se snadno spletou.
const COLORS = {
  red: { fill: '#e8262e', one: 'červený', many: 'červené', similar: ['orange'] },
  orange: { fill: '#ff8c1a', one: 'oranžový', many: 'oranžové', similar: ['red', 'yellow'] },
  yellow: { fill: '#ffdd2e', one: 'žlutý', many: 'žluté', similar: ['orange'] },
  green: { fill: '#3fae3a', one: 'zelený', many: 'zelené', similar: [] },
  blue: { fill: '#2f7fe0', one: 'modrý', many: 'modré', similar: ['purple'] },
  purple: { fill: '#8e4fd0', one: 'fialový', many: 'fialové', similar: ['blue'] },
};
const NAMES = Object.keys(COLORS);
// targets = kolik barev se hledá, others = kolik jiných barev k tomu létá.
const LEVELS = {
  1: { targets: 1, others: 2 },
  2: { targets: 1, others: 5 },
  3: { targets: 2, others: 4 },
  volne: { targets: 0, others: 6 }, // praská se všechno
};
const LEVEL_KEY = 'katia-games:balonky:level';
const GOOD_ROUNDS = 3; // po tolika dobrých kolech se přejde na další úroveň
const MAX_MISTAKES = 3; // s více chybami se kolo nepočítá jako dobré

setupGame();
const scene = document.querySelector('#scene');
const background = svg('g');
const sky = svg('g');
const score = svg('g');
const [startScreen, task, back] = ['#start', '#task', '#back'].map((id) => document.querySelector(id));
scene.append(background, sky, score);

let width;
let height;
let balloons = [];
let popped = []; // barvy prasklých balónků v tomto kole
let level = loadLevel();
let targets = [];
let others = [];
let lastTargets = '';
let mistakes = 0;
let goodRounds = 0;
let playing = false;
let session = 0; // zvýší se při návratu na výběr, rozběhnutá oslava pak nepokračuje
let celebrating = false;
let nextBalloon = 0;

function loadLevel() {
  let saved;
  try { saved = localStorage.getItem(LEVEL_KEY); } catch { /* úložiště je zakázané */ }
  return Object.hasOwn(LEVELS, saved ?? '') ? saved : '1';
}
function setLevel(value) {
  level = String(value);
  goodRounds = 0;
  try { localStorage.setItem(LEVEL_KEY, level); } catch { /* úložiště je zakázané */ }
}

const instruction = () => `Praskej ${targets.map((name) => COLORS[name].many).join(' a ')} balónky!`;

function newRound() {
  popped = [];
  mistakes = 0;
  celebrating = false;
  for (const balloon of balloons) burst(balloon);
  balloons = [];
  nextBalloon = 0;
  const { targets: count, others: rest } = LEVELS[level];
  // Dvakrát po sobě se nehledá totéž.
  do targets = shuffle(NAMES).slice(0, count); while (count && targets.toSorted().join() === lastTargets);
  lastTargets = targets.toSorted().join();
  const free = shuffle(NAMES.filter((name) => !targets.includes(name)));
  // Když létá málo barev, mají být od hledané dobře rozeznatelné.
  const distinct = free.filter((name) => !targets.some((target) => COLORS[target].similar.includes(name)));
  others = (distinct.length >= rest ? distinct : free).slice(0, rest);
  task.hidden = !count;
  showScore();
  if (!count) return;
  task.querySelector('span').textContent = instruction();
  task.querySelector('svg').setAttribute('viewBox', `0 0 ${count * 100} 130`);
  task.querySelector('svg').replaceChildren(...targets.map((name, i) => svg('g', { transform: `translate(${50 + i * 100} 60)` }, ...drawBalloon(COLORS[name].fill))));
  say(instruction());
}

function showScore() {
  score.setAttribute('visibility', playing ? 'visible' : 'hidden');
  const step = Math.min(34, (width - 40) / GOAL);
  score.setAttribute('transform', `translate(${width / 2 - (step * (GOAL - 1)) / 2} ${height - 30})`);
  score.replaceChildren(...Array.from({ length: GOAL }, (_, i) => svg('circle', {
    cx: i * step, r: step * .36, fill: i < popped.length ? COLORS[popped[i]].fill : '#fff', stroke: '#3a3042', 'stroke-width': 2,
  })));
}

function drawBackground() {
  width = innerWidth;
  height = innerHeight;
  scene.setAttribute('viewBox', `0 0 ${width} ${height}`);

  const rays = Array.from({ length: 8 }, (_, i) => svg('path', {
    d: 'M0-52V-70', stroke: '#ffc928', 'stroke-width': 8, 'stroke-linecap': 'round', transform: `rotate(${i * 45})`,
  }));
  const sun = svg('g', { class: 'sun' }, ...rays,
    svg('circle', { r: 42, fill: '#ffd54a' }),
    svg('path', { d: 'M-14 8q14 16 28 0M-14-9v1M14-9v1', fill: 'none', stroke: '#4a3a2a', 'stroke-width': 6, 'stroke-linecap': 'round' }));
  sun.addEventListener('pointerdown', () => {
    playSound('good');
    sun.animate([{ transform: 'rotate(0)' }, { transform: 'rotate(360deg)' }], { duration: 900, easing: 'ease-out' });
  });

  const clouds = [[.25, .3], [.7, .5]].map(([x, y]) => {
    const cloud = svg('path', { class: 'cloud', d: 'M-50 25a25 25 0 0 1 0-50 36 36 0 0 1 66-12 30 30 0 0 1 36 12 25 25 0 0 1 0 50z', fill: '#fff' });
    cloud.addEventListener('pointerdown', () => {
      playSound('tap');
      cloud.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.25, .8)' }, { transform: 'scale(.9, 1.15)' }, { transform: 'scale(1)' }], 500);
    });
    return svg('g', { transform: `translate(${width * x} ${height * y})` }, cloud);
  });

  background.replaceChildren(
    svg('g', { transform: `translate(${width - 90} 95)` }, sun),
    ...clouds,
    svg('ellipse', { cx: width * .25, cy: height + 20, rx: width * .6, ry: 110, fill: '#9bdc7a' }),
    svg('ellipse', { cx: width * .85, cy: height + 30, rx: width * .55, ry: 100, fill: '#7fcb5e' }));
  showScore();
}

function drawBalloon(fill) {
  return [
    svg('path', { d: 'M0 54l-9 14h18z', fill }),
    svg('ellipse', { rx: 46, ry: 57, fill }),
    svg('ellipse', { cx: -17, cy: -22, rx: 9, ry: 15, fill: '#fff', opacity: .55 }),
  ];
}

/** Hledaných je asi polovina a aspoň dva jsou vždy ve hře. Ze dvou barev přijde ta, které létá méně. */
function nextColor() {
  const flying = (name) => balloons.filter((b) => b.name === name).length;
  const wanted = targets.reduce((sum, name) => sum + flying(name), 0);
  if (targets.length && (wanted < 2 || Math.random() < .5)) return shuffle(targets).sort((a, b) => flying(a) - flying(b))[0];
  return others[Math.floor(random(0, others.length))];
}

function addBalloon() {
  const name = nextColor();
  const size = Math.max(.9, Math.min(1.5, Math.min(width, height) / 480)) * random(.9, 1.15);
  const element = svg('g', { class: 'balloon' },
    // Neviditelný větší kruh, aby se malé prsty trefily.
    svg('circle', { r: 72, fill: 'transparent' }),
    svg('path', { d: 'M0 62q12 25 0 48t0 40', fill: 'none', stroke: '#6b5d52', 'stroke-width': 2 }),
    svg('g', { class: 'body' }, ...drawBalloon(COLORS[name].fill)));
  const margin = 60 * size;
  const balloon = {
    element, name, size,
    x: random(margin, width - margin), y: height + 80 * size,
    speed: random(60, 105), phase: random(0, 6),
  };
  element.addEventListener('pointerdown', press);
  balloons.push(balloon);
  sky.append(element);
}

const isWanted = ({ name }) => !targets.length || celebrating || targets.includes(name);

/** Balónky se překrývají, proto se chyba počítá jen při klepnutí přímo na špatný balónek. */
function press({ clientX, clientY }) {
  const distance = (b, rx, ry) => Math.hypot((clientX - b.left) / rx, (clientY - b.y) / ry) / b.size;
  const direct = balloons.findLast((b) => distance(b, 46, 57) <= 1);
  const near = balloons.filter((b) => isWanted(b) && distance(b, 72, 72) <= 1)
    .sort((a, b) => distance(a, 1, 1) - distance(b, 1, 1))[0];
  const balloon = direct ?? near;
  if (!balloon) return;
  if (isWanted(balloon)) pop(balloon);
  else refuse(balloon);
}

/** Jiná barva nepraskne, jen se zavrtí a řekne se, jaká je. */
function refuse({ name, element }) {
  mistakes++;
  playSound('oops');
  element.querySelector('.body').animate([0, -16, 14, -9, 0].map((angle) => ({ transform: `rotate(${angle}deg)` })), 500);
  say(`To je ${COLORS[name].one}. ${instruction()}`);
}

function burst(balloon) {
  balloon.element.classList.add('popped');
  const pieces = Array.from({ length: 10 }, (_, i) => svg('circle', {
    cx: Math.cos(i * .628) * 52, cy: Math.sin(i * .628) * 52, r: 9, fill: COLORS[balloon.name].fill,
  }));
  const splash = svg('g', { class: 'burst' }, ...pieces);
  balloon.element.replaceChildren(splash);
  splash.animate([{ transform: 'scale(.4)', opacity: 1 }, { transform: 'scale(1.7)', opacity: 0 }],
    { duration: 380, easing: 'ease-out', fill: 'forwards' }).finished.then(() => balloon.element.remove());

}

async function pop(balloon) {
  balloons = balloons.filter((b) => b !== balloon);
  playSound('pop');
  burst(balloon);
  if (celebrating) return;
  popped.push(balloon.name);
  showScore();
  if (targets.length) say(COLORS[balloon.name].one);
  if (popped.length < GOAL) return;
  celebrating = true;
  if (mistakes <= MAX_MISTAKES) goodRounds++;
  if (goodRounds >= GOOD_ROUNDS && LEVELS[Number(level) + 1]) setLevel(Number(level) + 1);
  const now = session;
  await celebrate();
  if (now === session) newRound();
}

let last = performance.now();
function frame(now) {
  const elapsed = Math.min(.05, (now - last) / 1000);
  last = now;
  nextBalloon -= elapsed;
  if (playing && nextBalloon <= 0 && balloons.length < 7) {
    addBalloon();
    nextBalloon = random(.6, 1.2);
  }
  for (const balloon of balloons) {
    balloon.y -= balloon.speed * elapsed;
    balloon.left = balloon.x + Math.sin(now / 900 + balloon.phase) * 14;
    balloon.element.setAttribute('transform', `translate(${balloon.left} ${balloon.y}) scale(${balloon.size})`);
    if (balloon.y < -160 * balloon.size) balloon.element.remove();
  }
  balloons = balloons.filter((b) => b.element.isConnected);
  requestAnimationFrame(frame);
}

// ---- Výběr úrovně ----

function setPlaying(on) {
  playing = on;
  session++;
  startScreen.hidden = on;
  back.hidden = !on;
  task.hidden = true;
  for (const button of startScreen.children) button.setAttribute('aria-current', button.value === level);
  showScore();
}

/** Obrázek na tlačítku: hledané balónky jsou velké, ostatní malé. */
function preview(big, small) {
  const place = (names, y, scale, step) => names.map((name, i) => svg('g', {
    transform: `translate(${100 + (i - (names.length - 1) / 2) * step} ${y}) scale(${scale})`,
  }, ...drawBalloon(COLORS[name].fill)));
  return svg('svg', { viewBox: '0 0 200 150', 'aria-hidden': 'true' }, ...place(big, 50, .8, 84), ...place(small, 126, .32, 36));
}
const PREVIEWS = {
  1: [['red'], ['blue', 'green']],
  2: [['red'], ['orange', 'yellow', 'green', 'blue', 'purple']],
  3: [['green', 'blue'], ['red', 'orange', 'yellow', 'purple']],
  volne: [['yellow', 'red'], []],
};
for (const button of startScreen.children) {
  button.prepend(preview(...PREVIEWS[button.value]));
  button.addEventListener('click', () => {
    playSound('tap');
    setLevel(button.value);
    setPlaying(true);
    newRound();
  });
}
back.addEventListener('click', () => {
  globalThis.speechSynthesis?.cancel();
  playSound('tap');
  for (const { element } of balloons) element.remove();
  balloons = [];
  setPlaying(false);
});
task.addEventListener('click', () => say(instruction()));

drawBackground();
setPlaying(false);
addEventListener('resize', drawBackground);
requestAnimationFrame(frame);
