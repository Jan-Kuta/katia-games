// Bubnování: slovo se rozdělí na slabiky a dítě na každou jednou bouchne do bubnu.
import { playSound, say } from '../../shared/sound.js';
import { words } from '../../shared/words.js';
import { createDeck, createRounds, html, wait } from '../../shared/rounds.js';

const LENGTHS = { 2: [1, 2], 3: [2, 3], 4: [3, 4] }; // nastavení → počet slabik
const PAUSE = 1700; // po takové pauze se bubnování bere jako hotové
const capital = (text) => text[0].toUpperCase() + text.slice(1);

let draw;
let word;
let hits = 0;
let live;
let ready = false; // dítě může bubnovat
let timer;

const game = createRounds({
  id: 'vytleskavani',
  options: [
    { key: 'jak', title: 'Jak bubnovat', choices: [['spolu', 'Spolu'], ['sam', 'Bez pomoci']] },
    { key: 'delka', title: 'Kolik slabik', choices: [['2', '1–2'], ['3', '2–3'], ['4', '3–4']] },
  ],
  buttons: [
    { id: 'show', icon: 'show', text: 'Ukaž', click: () => demo() },
    { id: 'skip', icon: 'skip', text: 'Jiné', click: () => { playSound('tap'); game.next(); } },
  ],
  begin({ delka }) {
    draw = createDeck(words.filter(({ syllables }) => LENGTHS[delka].includes(syllables.length)));
  },
  async play(isLive) {
    live = isLive;
    word = draw();
    picture.src = word.src;
    picture.alt = word.name;
    restart();
    demoing = false;
    ready = false;
    await say(capital(word.name));
    // Kdo bubnuje dřív, než slovo dozní, toho hra nezdržuje.
    if (live()) ready = true;
  },
});

const picture = html('img', { className: 'picture', draggable: false });
const beads = html('div', { id: 'beads' });
const drum = html('button', { id: 'drum', type: 'button' });
drum.setAttribute('aria-label', 'Buben');
drum.innerHTML = `<svg viewBox="0 0 240 170" aria-hidden="true"><path d="M20 52v66c0 24 45 44 100 44s100-20 100-44V52z" fill="#e8484f"/>
  <path d="M22 70l33 78 33-66 32 78 32-78 33 66 33-78" fill="none" stroke="#fff" stroke-width="6" stroke-linejoin="round"/>
  <path d="M20 112c0 24 45 44 100 44s100-20 100-44v10c0 24-45 44-100 44S20 146 20 122z" fill="#ffc928"/>
  <ellipse cx="120" cy="52" rx="104" ry="44" fill="#ffc928"/><ellipse cx="120" cy="49" rx="93" ry="36" fill="#fff6e3"/>
  <ellipse cx="120" cy="49" rx="52" ry="19" fill="#ffe7bd"/></svg>`;
game.board.append(html('div', { id: 'word' }, picture, beads), drum);

function restart() {
  clearTimeout(timer);
  hits = 0;
  ready = true;
  showBeads();
}

/** Spolu: kuličky se slabikami předem. Bez pomoci: přibývají prázdné, jak dítě bubnuje. */
function showBeads(syllables = game.settings.jak === 'spolu') {
  const count = syllables ? word.syllables.length : hits;
  beads.replaceChildren(...Array.from({ length: count }, (_, i) => html('span', {
    className: i < hits ? 'full' : '', textContent: syllables ? word.syllables[i] : '',
  })));
}

function beat() {
  playSound('drum');
  drum.firstElementChild.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.06, .88)' }, { transform: 'scale(1)' }], 180);
}

drum.addEventListener('pointerdown', hit);
drum.addEventListener('keydown', (event) => {
  if (event.repeat || (event.key !== 'Enter' && event.key !== ' ')) return;
  event.preventDefault();
  hit();
});
function hit() {
  beat();
  if (!live?.()) return; // po úspěchu jde bubnovat jen tak
  if (!ready) {
    if (demoing) return;
    ready = true;
  }
  if (game.settings.jak === 'spolu') {
    if (hits >= word.syllables.length) return;
    say(word.syllables[hits]);
    hits++;
    showBeads();
    if (hits === word.syllables.length) game.success(finish);
    return;
  }
  hits++;
  showBeads();
  clearTimeout(timer);
  timer = setTimeout(check, PAUSE);
}

async function finish(isLive) {
  await wait(700);
  showBeads(true);
  if (isLive()) await say(capital(word.name));
}

async function check() {
  if (!live()) return;
  if (hits === word.syllables.length) {
    game.success(finish);
    return;
  }
  // Jiný počet není chyba: buben to předvede a dítě to zkusí znovu.
  await demo();
}

let demoing = false;
/** Buben sám předvede slovo po slabikách. */
async function demo() {
  live = game.renew();
  const isLive = live;
  clearTimeout(timer);
  ready = false;
  demoing = true;
  hits = 0;
  showBeads(true);
  await wait(300);
  for (const syllable of word.syllables) {
    if (!isLive()) return;
    beat();
    hits++;
    showBeads(true);
    await Promise.all([say(syllable), wait(650)]);
  }
  if (!isLive()) return;
  await wait(400);
  if (!isLive()) return;
  await say('A teď ty!');
  if (!isLive()) return;
  demoing = false;
  restart();
}

picture.addEventListener('pointerdown', () => say(capital(word.name)));
