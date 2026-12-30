// Tipy na hry jinde: bez mobilu s obyčejnými hračkami a na cizích webech. Nová položka se přidává sem.
//   image = miniatura v odkazy/ (vlastní kresba, ne cizí logo);  short = jeden řádek, text = podrobnosti po rozkliknutí
//   ages = pro jaký věk, pay = jak se platí (klíče z FILTERS), price = cena slovy;  url a need jsou nepovinné
const FILTERS = {
  kde: { title: 'Kde se hraje', choices: { vse: 'Všechno', offline: 'Bez mobilu', online: 'Na mobilu' } },
  vek: { title: 'Pro koho', choices: { vse: 'Všichni', predskolak: 'Předškoláci', prvnak: '1. a 2. třída', skolak: '3. třída a víc' } },
  cena: { title: 'Jak se platí', choices: { vse: 'Jakkoli', zdarma: 'Zdarma', predplatne: 'Předplatné', jednorazove: 'Jednorázově' } },
};

const OFFLINE = [
  {
    title: 'Vláčky s písmenky', image: 'vlacky', skill: 'Skládání slabik', ages: ['predskolak', 'prvnak'], pay: ['zdarma'], price: 'Zdarma',
    short: 'Z písmenek M a O je vláček MO.',
    need: 'Vláčky, papírky s písmenky a lepicí páska',
    text: 'Na mašinky nalep souhlásky (M, T, L), na vagónky samohlásky (A, E, I, O, U). Řekni, jaký vláček se má vypravit, třeba MO, MA nebo TA. Dítě najde mašinku, připojí správný vagónek a pošle vláček k tobě, třeba z kopce dolů.',
  },
];
// Ceny z prosince 2026. Výukové kartičky jsou podle uživatelky, jejich web se nepodařilo dohledat.
const ONLINE = [
  {
    title: 'Logopadix', image: 'logopadix', skill: 'Výslovnost', ages: ['predskolak', 'prvnak'], pay: ['zdarma'], price: 'Zdarma',
    url: 'https://play.google.com/store/apps/details?id=com.tomdev.logopadix&hl=cs',
    short: 'Logopedie doma hrou.',
    text: 'Cvičení na výslovnost, zrak, sluch a rytmus. Aplikace pro Android.',
  },
  {
    title: 'Vyslovuj', image: 'vyslovuj', skill: 'Výslovnost', ages: ['predskolak', 'prvnak', 'skolak'], pay: ['zdarma', 'predplatne'], price: 'Část zdarma, pak 79 Kč měsíčně',
    url: 'https://www.vyslovuj.cz',
    short: 'Cvičení řeči a slovíček.',
    text: 'Přes 3000 cvičení na výslovnost, slovní zásobu, čtení a počítání pro děti od 3 do 10 let. K tomu výuková videa a cvičební listy k vytištění. Nejdřív jde vyzkoušet zdarma.',
  },
  {
    title: 'Výukové kartičky', image: 'karticky', skill: 'Slovní zásoba', ages: ['predskolak', 'prvnak'], pay: ['predplatne'], price: '150 Kč půl roku, 200 Kč rok',
    short: 'Obrázky na učení slov.',
    text: 'Kartičky s obrázky, na kterých si dítě rozšiřuje slovní zásobu. Platí se předem na půl roku, nebo na celý rok.',
  },
  {
    title: 'Bimi Boo: Hry pro batolata', image: 'bimiboo', skill: 'Třídění a logika', ages: ['predskolak'], pay: ['jednorazove'], price: 'Jednorázově, asi 200 Kč',
    url: 'https://play.google.com/store/apps/details?id=com.bimiboo.playandlearn&hl=cs',
    short: '30 her: barvy, tvary, vzory, stíny.',
    text: 'Třídění podle barev, tvarů a velikostí, rozpoznávání vzorů, doplňování do stínů, puzzle, paměť a počítání do tří. Pro děti od 2 do 5 let, bez reklam. Pár her jde vyzkoušet zdarma, všechny se odemknou jednou platbou. Pozor na Bimi Boo Pass, to je předplatné na všechny jejich aplikace a není potřeba.',
  },
  {
    title: 'ScioBot', image: 'sciobot', skill: 'Počítání', ages: ['prvnak', 'skolak'], pay: ['zdarma'], price: 'Zdarma', url: 'https://www.sciobot.cz/funkce/tabule',
    short: 'Raketa na příklady pro dva.',
    text: 'Hra na tabuli pro dva: za správné příklady se tankuje raketa, a když mají plno oba, odstartuje. Bez přihlášení.',
  },
  {
    title: 'Vibemaker', image: 'vibemaker', skill: 'Programování, logika, fyzika', ages: ['skolak'], pay: ['zdarma'], price: 'Zdarma', url: 'https://vibemaker.cz',
    short: 'Výukové aplikace pro školáky.',
    text: 'Sbírka výukových aplikací pro školáky, třeba programování robota nebo skládání elektrických obvodů.',
  },
];

const chosen = {};
for (const [key, { choices }] of Object.entries(FILTERS)) {
  chosen[key] = 'vse';
  try {
    const saved = localStorage.getItem(`katia-games:odkazy:${key}`);
    if (Object.hasOwn(choices, saved)) chosen[key] = saved;
  } catch { /* úložiště je zakázané */ }
}

const element = (name, properties, ...children) => {
  const result = Object.assign(document.createElement(name), properties);
  result.append(...children);
  return result;
};

/** V řádku je jen to hlavní, zbytek se ukáže po rozkliknutí. */
function card({ title, image, skill, ages, price, short, need, text, url }) {
  const tags = [skill, ...ages.map((age) => FILTERS.vek.choices[age])];
  return element('details', { className: 'game' },
    element('summary', {},
      element('img', { src: `odkazy/${image}.svg`, alt: '', width: 76, height: 76 }),
      element('div', {},
        element('h3', { textContent: title }),
        element('p', { className: 'tags' }, ...tags.map((tag) => element('span', { textContent: tag }))),
        element('p', { className: 'price', textContent: price }),
        element('p', { className: 'short', textContent: short }))),
    element('div', { className: 'more' },
      ...need ? [element('p', {}, element('b', { textContent: 'Potřebuješ: ' }), need)] : [],
      element('p', { textContent: text }),
      ...url ? [element('a', { className: 'link', href: url, target: '_blank', rel: 'noopener noreferrer', textContent: `Otevřít ${new URL(url).hostname.replace('www.', '')}` })] : []));
}

function show() {
  const fits = (value, list) => value === 'vse' || list.includes(value);
  let count = 0;
  for (const [id, items] of [['offline', OFFLINE], ['online', ONLINE]]) {
    const found = fits(chosen.kde, [id]) ? items.filter(({ ages, pay }) => fits(chosen.vek, ages) && fits(chosen.cena, pay)) : [];
    const section = document.getElementById(id);
    section.hidden = !found.length;
    section.querySelector('.games').replaceChildren(...found.map(card));
    count += found.length;
  }
  document.querySelector('#nothing').hidden = count > 0;
}

document.querySelector('#filters').append(...Object.entries(FILTERS).map(([key, { title, choices }]) => {
  const row = element('div', { className: 'filter' }, ...Object.entries(choices).map(([value, text]) => {
    const input = element('input', { type: 'radio', name: key, value, checked: value === chosen[key] });
    input.addEventListener('change', () => {
      chosen[key] = value;
      try { localStorage.setItem(`katia-games:odkazy:${key}`, value); } catch { /* úložiště je zakázané */ }
      show();
    });
    return element('label', {}, input, text);
  }));
  row.setAttribute('role', 'radiogroup');
  row.setAttribute('aria-label', title);
  return element('div', {}, element('p', { textContent: title }), row);
}));
show();
