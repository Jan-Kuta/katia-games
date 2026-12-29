import { setupInstall } from './install.js';
import { FAVORITES, groups } from './skupiny.js';
import { isSoundOn, playSound, setSoundOn } from './shared/sound.js';

const list = document.querySelector('#games');
const mute = document.querySelector('#mute');
const tiles = new Map();
const sections = new Map();
let games = [];
const ready = new Map();
const FAVORITES_KEY = 'katia-games:oblibene';
const favorites = loadFavorites(); // id her s hvězdičkou, mají vlastní skupinu

function loadFavorites() {
  try {
    const saved = JSON.parse(localStorage.getItem(FAVORITES_KEY));
    return new Set(Array.isArray(saved) ? saved : []);
  } catch {
    return new Set();
  }
}

/** Panel skupiny s nadpisem. Prázdný se nezobrazuje. */
function createSection({ title, color, icon }) {
  const element = document.createElement('section');
  element.style.setProperty('--group', color);
  const heading = document.createElement('h2');
  heading.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${icon}</svg>`;
  heading.append(title);
  const row = document.createElement('div');
  row.className = 'row';
  element.append(heading, row);
  list.append(element);
  return { element, row };
}

/** Hry s hvězdičkou patří do Oblíbených, ostatní do své skupiny. Pořadí je všude původní. */
function sortGames() {
  for (const [group, { element, row }] of sections) {
    const cells = games.filter(({ id, group: own }) => group === (favorites.has(id) ? FAVORITES : own))
      .map(({ id }) => tiles.get(id).parentElement);
    row.append(...cells);
    element.hidden = !cells.length;
  }
}

function createStar(id, title) {
  const star = document.createElement('button');
  star.type = 'button';
  star.className = 'star';
  star.setAttribute('aria-label', `Oblíbená hra: ${title}`);
  star.setAttribute('aria-pressed', String(favorites.has(id)));
  star.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l2.7 5.8 6.3.8-4.6 4.400 1.200 6.200L12 17.200 6.400 20.200l1.200-6.200L3 9.600l6.300-.8z"/></svg>';
  star.addEventListener('click', () => {
    if (!favorites.delete(id)) favorites.add(id);
    try { localStorage.setItem(FAVORITES_KEY, JSON.stringify([...favorites])); } catch { /* úložiště je zakázané */ }
    star.setAttribute('aria-pressed', String(favorites.has(id)));
    playSound('pop');
    // Dlaždice na nové místo plynule přejedou, aby bylo vidět, kam se hra přesunula.
    const cells = [...list.querySelectorAll('.cell')];
    const before = cells.map((cell) => cell.getBoundingClientRect());
    sortGames();
    star.focus({ preventScroll: true });
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    cells.forEach((cell, i) => {
      const after = cell.getBoundingClientRect();
      const [x, y] = [before[i].x - after.x, before[i].y - after.y];
      if (x || y) cell.animate([{ transform: `translate(${x}px, ${y}px)` }, { transform: 'none' }], { duration: 450, easing: 'ease-in-out' });
    });
  });
  return star;
}

function showSound() {
  mute.setAttribute('aria-pressed', String(isSoundOn()));
}
mute.addEventListener('click', () => {
  setSoundOn(!isSoundOn());
  showSound();
  playSound('pop');
});
showSound();

function showStatus() {
  for (const [id, tile] of tiles) {
    tile.classList.toggle('ready', ready.get(id) === true);
    tile.classList.toggle('unavailable', !navigator.onLine && ready.get(id) === false);
  }
}

async function showGames() {
  games = await (await fetch('catalog.json')).json();
  for (const { id, title, color } of games) {
    const tile = document.createElement('a');
    tile.className = 'tile';
    tile.href = `games/${id}/`;
    tile.style.setProperty('--tile', color);
    const icon = document.createElement('img');
    icon.src = `games/${id}/icon.svg`;
    icon.alt = '';
    tile.append(icon, title);
    const cell = document.createElement('div');
    cell.className = 'cell';
    cell.append(tile, createStar(id, title));
    tiles.set(id, tile);
  }
  for (const [id, group] of Object.entries(groups)) sections.set(id, createSection(group));
  sortGames();
  // Poslední pole nejsou hry, ale stránky pro rodiče.
  const parents = document.createElement('div');
  parents.className = 'parents';
  parents.append(...[['odkazy', 'Další hry'], ['napady', 'Nápady']].map(([page, title]) => {
    const tile = document.createElement('a');
    tile.className = `tile ${page}`;
    tile.href = `${page}.html`;
    tile.append(Object.assign(document.createElement('img'), { src: `${page}.svg`, alt: '' }), title);
    return tile;
  }));
  list.append(parents);
  showStatus();
}

async function startOffline() {
  if (!('serviceWorker' in navigator)) return;
  const sw = navigator.serviceWorker;
  const downloadGames = async () => (await sw.ready).active.postMessage('download-games');

  sw.addEventListener('message', ({ data }) => {
    if (data?.type !== 'game-status') return;
    ready.set(data.id, data.ready);
    showStatus();
  });

  // Nová verze se zapíná jen tady na rozcestníku, nikdy uprostřed hry.
  const hadController = Boolean(sw.controller);
  sw.addEventListener('controllerchange', () => {
    if (hadController) location.reload();
  });
  const registration = await sw.register('sw.js');
  const activateWaiting = () => {
    if (sw.controller) registration.waiting?.postMessage('activate');
  };
  activateWaiting();
  registration.addEventListener('updatefound', () => {
    registration.installing?.addEventListener('statechange', activateWaiting);
  });

  await downloadGames();
  addEventListener('online', () => { showStatus(); downloadGames(); });
  addEventListener('offline', showStatus);
}

setupInstall();
showGames();
startOffline().catch((err) => console.info('Offline režim není dostupný:', err.message));
