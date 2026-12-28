// Nabídka přidání aplikace na plochu. Zobrazuje se jen na rozcestníku v prohlížeči.
const KEY = 'katia-games:install-dismissed';
const PAUSE = 30 * 24 * 60 * 60 * 1000; // po odmítnutí měsíc neotravuj

const bar = document.querySelector('#install');
const hint = document.querySelector('#install-hint');
const accept = document.querySelector('#install-accept');
let offer = null;

function isPaused() {
  try { return Date.now() - Number(localStorage.getItem(KEY)) < PAUSE; } catch { return false; }
}

function dismiss() {
  bar.hidden = true;
  try { localStorage.setItem(KEY, String(Date.now())); } catch { /* úložiště je zakázané */ }
}

export function setupInstall() {
  // Chrome, Edge a Samsung Internet: událost přijde, jen když aplikace ještě není nainstalovaná.
  addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault(); // místo vlastní lišty prohlížeče ukážeme naši
    offer = event;
    accept.hidden = false;
    bar.hidden = isPaused();
  });
  addEventListener('appinstalled', () => { bar.hidden = true; });

  accept.addEventListener('click', async () => {
    if (!offer) return;
    const event = offer;
    offer = null; // každou nabídku jde použít jen jednou
    bar.hidden = true;
    await event.prompt();
    if ((await event.userChoice).outcome === 'dismissed') dismiss();
  });
  document.querySelector('#install-dismiss').addEventListener('click', dismiss);

  // iPhone a iPad instalaci z webu nabídnout neumí, zbývá návod.
  // navigator.standalone existuje jen tam a false znamená otevřeno v prohlížeči.
  if (navigator.standalone === false) {
    hint.textContent = 'Klepněte na Sdílet a pak na „Přidat na plochu“.';
    accept.hidden = true;
    bar.hidden = isPaused();
  }
}
