// Rozdíly: dva skoro stejné obrázky, dítě ukáže, co je jinak. Základ je jediný rozdíl na obrázek.
import { shuffle } from '../../shared/game.js';
import { playSound, say } from '../../shared/sound.js';
import { createDeck, createRounds, html, wait } from '../../shared/rounds.js';
import { change, KINDS, markup, pictures, spotOf } from './pictures.js';

const EASY = 'bc'; // barva a chybějící díl jsou vidět nejlépe
const APART = 40; // dva rozdíly nesmí být u sebe
const HELP_AFTER = 3; // po kolika omylech se rozdíl sám připomene
const draw = createDeck(Object.keys(pictures));

let live;
let found = [];
let differences = []; // [{ kind, at: [x, y] }]
let mistakes = 0;

const instruction = () => (game.settings.kolik === '1' ? 'Co je jinak? Ukaž na to.' : 'Najdi všechno, co je jinak.');

const game = createRounds({
  id: 'rozdily',
  options: [
    { key: 'jake', title: 'Jaké rozdíly', choices: [['lehke', 'Lehké'], ['vsechny', 'Všechny druhy']] },
    { key: 'kolik', title: 'Kolik rozdílů', choices: ['1', '2', '3'].map((n) => [n, n]) },
  ],
  buttons: [
    { id: 'repeat', icon: 'speak', text: 'Zopakuj', main: true, click: () => say(instruction()) },
    { id: 'hint', icon: 'hint', text: 'Napověz', click: () => { if (live()) hint(); } },
    { id: 'skip', icon: 'skip', text: 'Jiný', click: () => { playSound('tap'); game.next(); } },
  ],
  play(isLive) {
    live = isLive;
    mistakes = 0;
    create();
    say(instruction());
  },
});

const cards = [0, 1].map(() => html('button', { className: 'card', type: 'button' }));
const progress = html('div', { id: 'left' });
game.board.append(...cards, progress);
cards.forEach((card) => {
  card.setAttribute('aria-label', 'Obrázek');
  card.addEventListener('pointerdown', (event) => touch(card, event));
});

function create() {
  const picture = pictures[draw()];
  const allowed = game.settings.jake === 'lehke' ? EASY : Object.keys(KINDS).join('');
  const changes = [new Map(), new Map()];
  differences = [];
  // Nejdřív se losuje druh rozdílu, jinak by skoro pořád vycházela barva.
  const options = shuffle(picture.parts.flatMap((part, index) => [...part[3]].filter((kind) => allowed.includes(kind)).map((kind) => ({ kind, index, part }))));
  const kinds = shuffle([...new Set(options.map(({ kind }) => kind))]);
  for (let i = 0; differences.length < Number(game.settings.kolik) && i < 40; i++) {
    const kind = kinds[i % kinds.length];
    const pick = options.find((o) => o.kind === kind && differences.every(({ at }) => Math.hypot(at[0] - spotOf(o.part)[0], at[1] - spotOf(o.part)[1]) > APART));
    if (!pick) continue;
    changes[Math.random() < .5 ? 0 : 1].set(pick.index, change(pick.part, kind));
    differences.push({ kind, at: spotOf(pick.part) });
  }
  found = [];
  cards.forEach((card, i) => { card.innerHTML = `<svg viewBox="0 0 200 200" aria-hidden="true"><g class="drawing">${markup(picture, changes[i])}</g><g class="marks"></g></svg>`; });
  showProgress();
}

function showProgress() {
  progress.hidden = differences.length < 2;
  progress.replaceChildren(...differences.map((_, i) => html('i', { className: i < found.length ? 'full' : '' })));
}

const open = () => differences.filter((d) => !found.includes(d));

function touch(card, event) {
  if (!live()) return;
  const box = card.firstChild.getBoundingClientRect();
  const scale = box.width / 200;
  const x = (event.clientX - box.x) / scale;
  const y = (event.clientY - box.y) / scale;
  const reach = Math.max(26, 34 / scale);
  const distance = ({ at }) => Math.hypot(at[0] - x, at[1] - y);
  const hit = open().sort((a, b) => distance(a) - distance(b))[0];
  if (hit && distance(hit) < reach) { find(hit); return; }
  if (found.some((d) => distance(d) < reach)) return;
  // Omyl je jen zavrtění, zkouší se dál.
  playSound('oops');
  card.animate([0, -3, 3, -2, 0].map((angle) => ({ transform: `rotate(${angle}deg)` })), 350);
  mistakes++;
  if (mistakes % HELP_AFTER === 0) hint(); else say('Tady je to stejné.');
}

const ring = (at, name) => cards.forEach((card) => {
  card.querySelector('.marks').insertAdjacentHTML('beforeend', `<circle class="${name}" cx="${at[0]}" cy="${at[1]}" r="25"/>`);
});

/** Na obou obrázcích se na chvíli objeví kroužek kolem rozdílu. */
async function hint() {
  const [target] = open();
  if (!target) return;
  say('Podívej se sem.');
  ring(target.at, 'hint');
  await wait(1700);
  document.querySelectorAll('.hint').forEach((mark) => mark.remove());
}

async function find(difference) {
  found.push(difference);
  document.querySelectorAll('.hint').forEach((mark) => mark.remove());
  ring(difference.at, 'found');
  showProgress();
  if (open().length) {
    playSound('good');
    say(`${KINDS[difference.kind]} Hledej dál.`);
    return;
  }
  game.success(async (isLive) => {
    say(`Ano! ${KINDS[difference.kind]}`);
    await wait(1500);
    if (!isLive()) return;
    playSound('boing');
    cards.forEach((card) => card.querySelector('.drawing').animate([{ transform: 'none' }, { transform: 'translateY(6px) scale(1.05, .92)' }, { transform: 'translateY(-16px) scale(.96, 1.05)' }, { transform: 'none' }], { duration: 520, iterations: 2 }));
    await wait(1200);
  });
}
