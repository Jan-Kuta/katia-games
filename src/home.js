import { setupInstall } from './install.js';
import { isSoundOn, playSound, setSoundOn } from './shared/sound.js';

const list = document.querySelector('#games');
const mute = document.querySelector('#mute');
const tiles = new Map();
const ready = new Map();
const FAVORITES_KEY = 'katia-games:oblibene';
const favorites = loadFavorites(); // id her s hvězdičkou, řadí se na začátek

function loadFavorites() {
  try {
    const saved = JSON.parse(localStorage.getItem(FAVORITES_KEY));
    return new Set(Array.isArray(saved) ? saved : []);
  } catch {
    return new Set();
  }
}

/** Oblíbené hry první, uvnitř obou skupin zůstává původní pořadí. */
function sortGames() {
  const cells = [...tiles].map(([id, tile]) => ({ id, cell: tile.parentElement }));
  const sorted = [...cells.filter(({ id }) => favorites.has(id)), ...cells.filter(({ id }) => !favorites.has(id))];
  list.prepend(...sorted.map(({ cell }) => cell));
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
    const cells = [...list.children];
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
  const games = await (await fetch('catalog.json')).json();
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
    list.append(cell);
    tiles.set(id, tile);
  }
  sortGames();
  // Poslední pole není hra, ale úkolníček nápadů pro rodiče.
  const ideas = document.createElement('a');
  ideas.className = 'tile ideas';
  ideas.href = 'napady.html';
  ideas.append(Object.assign(document.createElement('img'), { src: 'napady.svg', alt: '' }), 'Nápady');
  list.append(ideas);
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
