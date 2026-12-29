// Otázky: tablet se zeptá a dítě ukáže na obrázku, koho nebo co otázka myslí.
import { shuffle } from '../../shared/game.js';
import { playSound, say } from '../../shared/sound.js';
import { createDeck, createRounds, html, wait } from '../../shared/rounds.js';
import { pictures, questions } from './questions.js';

const ROUND = 6;
const HELP_AFTER = 2; // po kolika omylech se správná odpověď sama ukáže
const LEVELS = Object.keys(questions); // od nejlehčí
const decks = Object.fromEntries(LEVELS.map((level) => [level, createDeck(questions[level])]));

let turn = 0;
let again = []; // [kolikátá otázka, otázka]: co nešlo, se za chvilku vrátí
let question;
let mistakes = 0;
let live;

const game = createRounds({
  id: 'otazky',
  round: ROUND,
  options: [{
    key: 'uroven', title: 'Na co se ptát', choices: [
      ['kdo', 'Kdo co dělá'], ['komu', 'Komu, on a ona'], ['jaky', 'Jaký je'], ['neni', 'Není a nemá'],
      ['dve', 'Dvě věci najednou'], ['tezke', 'Dvě věci a ne'], ['mix', 'Od lehké po těžkou'],
    ],
  }],
  buttons: [
    { id: 'repeat', icon: 'speak', text: 'Zopakuj', main: true, click: () => ask() },
    { id: 'skip', icon: 'skip', text: 'Jiná', click: () => { playSound('tap'); game.next(); } },
  ],
  begin() {
    turn = 0;
    again = [];
  },
  play(isLive) {
    live = isLive;
    mistakes = 0;
    const { uroven } = game.settings;
    const waiting = again.findIndex(([when]) => when <= turn);
    question = waiting >= 0 ? again.splice(waiting, 1)[0][1] : decks[uroven === 'mix' ? LEVELS[turn % LEVELS.length] : uroven]();
    turn++;
    showPictures();
    ask();
  },
});

const sentence = html('button', { id: 'sentence', type: 'button' });
const grid = html('div', { id: 'pictures' });
sentence.addEventListener('click', () => ask());
game.board.append(sentence, grid);

function ask() {
  sentence.textContent = question.text;
  say(question.text);
}

const isAnswer = (picture, part) => question.answers.some((answer) => answer === picture || answer === `${picture}.${part}`);

function showPictures() {
  const { shown } = question;
  grid.className = `pick-${shown.length}`;
  grid.replaceChildren(...shuffle(shown).map((id) => {
    const card = html('div', { className: 'card' }, html('img', { src: `obrazky/${id}.webp`, alt: '', draggable: false }));
    let from = 0;
    for (const [part, to, tell] of pictures[id].parts) {
      const button = html('button', { type: 'button' });
      button.style.left = `${from * 100}%`;
      button.style.width = `${(to - from) * 100}%`;
      button.setAttribute('aria-label', tell);
      button.classList.toggle('answer', isAnswer(id, part));
      button.addEventListener('click', () => choose(id, part, button, tell));
      card.append(button);
      from = to;
    }
    // Když je odpovědí celý obrázek, orámuje se celý.
    card.classList.toggle('answer', question.answers.includes(id));
    return card;
  }));
}

async function choose(id, part, button, tell) {
  if (!live()) return;
  if (isAnswer(id, part)) {
    grid.classList.remove('help');
    grid.classList.add('solved');
    (question.answers.includes(id) ? button.parentElement : button).classList.add('chosen');
    game.success(async (isLive) => {
      await wait(500);
      if (isLive()) await Promise.all([say('Ano, výborně!'), wait(1200)]);
    });
    return;
  }
  mistakes++;
  if (mistakes === 1 && !again.some(([, q]) => q === question)) again.push([turn + 2, question]);
  live = game.renew();
  const now = live;
  playSound('oops');
  button.parentElement.animate([0, -4, 4, -2, 0].map((angle) => ({ transform: `rotate(${angle}deg)` })), 400);
  if (mistakes >= HELP_AFTER) grid.classList.add('help');
  sentence.textContent = tell;
  await Promise.all([say(tell), wait(1800)]);
  if (now()) ask();
}
