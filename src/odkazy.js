// Tipy na hry jinde: bez mobilu s obyčejnými hračkami a na cizích webech. Nová položka se přidává sem.
//   ages = pro jaký věk (klíče z AGES);  url mají jen hry na internetu
const AGES = { vse: 'Všechno', predskolak: 'Předškoláci', prvnak: '1. a 2. třída', skolak: '3. třída a víc' };

const OFFLINE = [
  {
    title: 'Vláčky s písmenky', skill: 'Skládání slabik', ages: ['predskolak', 'prvnak'],
    need: 'Vláčky, papírky s písmenky a lepicí páska',
    text: 'Na mašinky nalep souhlásky (M, T, L), na vagónky samohlásky (A, E, I, O, U). Řekni, jaký vláček se má vypravit, třeba MO, MA nebo TA. Dítě najde mašinku, připojí správný vagónek a pošle vláček k tobě, třeba z kopce dolů.',
  },
];
const ONLINE = [
  { title: 'ScioBot', skill: 'Počítání', ages: ['prvnak', 'skolak'], url: 'https://www.sciobot.cz/funkce/tabule', text: 'Hra na tabuli pro dva: za správné příklady se tankuje raketa, a když mají plno oba, odstartuje. Zdarma a bez přihlášení.' },
  { title: 'Vibemaker', skill: 'Programování, logika, fyzika', ages: ['skolak'], url: 'https://vibemaker.cz', text: 'Sbírka výukových aplikací pro školáky, třeba programování robota nebo skládání elektrických obvodů.' },
];

const KEY = 'katia-games:odkazy:vek';
let age = 'vse';
try {
  const saved = localStorage.getItem(KEY);
  if (Object.hasOwn(AGES, saved)) age = saved;
} catch { /* úložiště je zakázané */ }

const element = (name, properties, ...children) => {
  const result = Object.assign(document.createElement(name), properties);
  result.append(...children);
  return result;
};

function card({ title, skill, ages, need, text, url }) {
  return element('article', {},
    element('h3', { textContent: title }),
    element('p', { className: 'tags' }, ...[skill, ...ages.map((a) => AGES[a])].map((tag) => element('span', { textContent: tag }))),
    ...need ? [element('p', {}, element('b', { textContent: 'Potřebuješ: ' }), need)] : [],
    element('p', { textContent: text }),
    ...url ? [element('a', { className: 'link', href: url, target: '_blank', rel: 'noopener noreferrer', textContent: `Otevřít ${new URL(url).hostname.replace('www.', '')}` })] : []);
}

function show() {
  for (const [id, items] of [['offline', OFFLINE], ['online', ONLINE]]) {
    const chosen = items.filter(({ ages }) => age === 'vse' || ages.includes(age));
    const section = document.getElementById(id);
    section.hidden = !chosen.length;
    section.querySelector('.games').replaceChildren(...chosen.map(card));
  }
}

document.querySelector('#ages').append(...Object.entries(AGES).map(([id, text]) => {
  const input = element('input', { type: 'radio', name: 'age', value: id, checked: id === age });
  input.addEventListener('change', () => {
    age = id;
    try { localStorage.setItem(KEY, id); } catch { /* úložiště je zakázané */ }
    show();
  });
  return element('label', {}, input, text);
}));
show();
