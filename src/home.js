import { setupInstall } from './install.js';
import { isSoundOn, playSound, setSoundOn } from './shared/sound.js';

const list = document.querySelector('#games');
const mute = document.querySelector('#mute');
const tiles = new Map();
const ready = new Map();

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
    list.append(tile);
    tiles.set(id, tile);
  }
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
