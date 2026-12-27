import { celebrate, random, setupGame, svg } from '../../shared/game.js';
import { playSound } from '../../shared/sound.js';

const GOAL = 10;
const COLORS = ['#ff5d73', '#ff9f43', '#ffd54a', '#6cc551', '#4db6e8', '#b07be0'];

setupGame();
const scene = document.querySelector('#scene');
const background = svg('g');
const sky = svg('g');
const score = svg('g');
scene.append(background, sky, score);

let width;
let height;
let balloons = [];
let popped = 0;
let celebrating = false;
let nextBalloon = 0;

function showScore() {
  const step = Math.min(34, (width - 40) / GOAL);
  score.setAttribute('transform', `translate(${width / 2 - (step * (GOAL - 1)) / 2} ${height - 30})`);
  score.replaceChildren(...Array.from({ length: GOAL }, (_, i) => svg('circle', {
    cx: i * step, r: step * .36, fill: i < popped ? '#ffd54a' : '#fff', stroke: '#3a3042', 'stroke-width': 2,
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

function addBalloon() {
  const color = COLORS[Math.floor(random(0, COLORS.length))];
  const size = Math.max(.9, Math.min(1.5, Math.min(width, height) / 480)) * random(.9, 1.15);
  const element = svg('g', { class: 'balloon' },
    // Neviditelný větší kruh, aby se malé prsty trefily.
    svg('circle', { r: 72, fill: 'transparent' }),
    svg('path', { d: 'M0 62q12 25 0 48t0 40', fill: 'none', stroke: '#6b5d52', 'stroke-width': 2 }),
    svg('path', { d: 'M0 54l-9 14h18z', fill: color }),
    svg('ellipse', { rx: 46, ry: 57, fill: color }),
    svg('ellipse', { cx: -17, cy: -22, rx: 9, ry: 15, fill: '#fff', opacity: .55 }));
  const margin = 60 * size;
  const balloon = {
    element, color, size,
    x: random(margin, width - margin), y: height + 80 * size,
    speed: random(60, 105), phase: random(0, 6),
  };
  element.addEventListener('pointerdown', () => pop(balloon));
  balloons.push(balloon);
  sky.append(element);
}

async function pop(balloon) {
  if (balloon.popped) return;
  balloon.popped = true;
  balloons = balloons.filter((b) => b !== balloon);
  playSound('pop');
  balloon.element.classList.add('popped');
  const pieces = Array.from({ length: 10 }, (_, i) => svg('circle', {
    cx: Math.cos(i * .628) * 52, cy: Math.sin(i * .628) * 52, r: 9, fill: balloon.color,
  }));
  const burst = svg('g', { class: 'burst' }, ...pieces);
  balloon.element.replaceChildren(burst);
  burst.animate([{ transform: 'scale(.4)', opacity: 1 }, { transform: 'scale(1.7)', opacity: 0 }],
    { duration: 380, easing: 'ease-out', fill: 'forwards' }).finished.then(() => balloon.element.remove());

  if (celebrating) return;
  popped++;
  showScore();
  if (popped < GOAL) return;
  celebrating = true;
  await celebrate();
  popped = 0;
  celebrating = false;
  showScore();
}

let last = performance.now();
function frame(now) {
  const elapsed = Math.min(.05, (now - last) / 1000);
  last = now;
  nextBalloon -= elapsed;
  if (nextBalloon <= 0 && balloons.length < 7) {
    addBalloon();
    nextBalloon = random(.6, 1.2);
  }
  for (const balloon of balloons) {
    balloon.y -= balloon.speed * elapsed;
    const x = balloon.x + Math.sin(now / 900 + balloon.phase) * 14;
    balloon.element.setAttribute('transform', `translate(${x} ${balloon.y}) scale(${balloon.size})`);
    if (balloon.y < -160 * balloon.size) balloon.element.remove();
  }
  balloons = balloons.filter((b) => b.element.isConnected);
  requestAnimationFrame(frame);
}

drawBackground();
addEventListener('resize', drawBackground);
requestAnimationFrame(frame);
