// Úkolníček nápadů na nové hry. Základní seznam je tady, odškrtnutí a vlastní nápady
// se ukládají jen v zařízení. id se nesmí měnit, jinak se ztratí odškrtnutí.
const IDEAS = [
  { id: 'nepatri', text: 'Co sem nepatří?' },
  { id: 'hlasky', text: 'P jako pes', example: 'sluchové rozlišování: která hláska je ve slově první' },
  { id: 'posledni-hlaska', text: 'Co slyšíš na konci?', example: 'sluchové rozlišování: která hláska je ve slově poslední' },
  { id: 'skladani-hlasek', text: 'Uhodni slovo po hláskách', example: 'tablet řekne p – e – s, dítě najde obrázek psa' },
  { id: 'rozklad-hlasek', text: 'Rozlož slovo na hlásky', example: 'krátké slovo o jedné slabice, za každou hlásku jeden kamínek' },
  { id: 'delka-slova', text: 'Jak dlouhé je slovo?', example: 'slova o jedné slabice: kolik v nich je hlásek, které je delší (pes – most)' },
  { id: 'slabikovy-vlacek', text: 'Vláček se slabikami', example: 'k mašince M připoj vagónek O a vyprav vláček MO' },
  { id: 'lego', text: 'Textová návodka pro rodiče', example: 'hra s Lego postavičkami a domečkem' },
];
const KEY = 'katia-games:napady';

const list = document.querySelector('#ideas');
const input = document.querySelector('#text');
const state = load(); // { done: [id], own: [{ id, text }] }

function load() {
  try {
    const { done, own } = JSON.parse(localStorage.getItem(KEY)) ?? {};
    return { done: Array.isArray(done) ? done : [], own: Array.isArray(own) ? own : [] };
  } catch {
    return { done: [], own: [] };
  }
}
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* úložiště je zakázané */ }
}

function row({ id, text, example }, own) {
  const item = document.createElement('li');
  const label = document.createElement('label');
  const check = Object.assign(document.createElement('input'), { type: 'checkbox', checked: state.done.includes(id) });
  check.addEventListener('change', () => {
    state.done = state.done.filter((d) => d !== id);
    if (check.checked) state.done.push(id);
    save();
  });
  const words = document.createElement('span');
  words.append(text);
  if (example) words.append(Object.assign(document.createElement('small'), { textContent: example }));
  label.append(check, words);
  item.append(label);
  if (own) {
    const remove = Object.assign(document.createElement('button'), { type: 'button', className: 'round-button remove' });
    remove.setAttribute('aria-label', `Smazat: ${text}`);
    remove.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
    remove.addEventListener('click', () => {
      if (!confirm(`Smazat nápad „${text}“?`)) return;
      state.own = state.own.filter((idea) => idea.id !== id);
      state.done = state.done.filter((d) => d !== id);
      save();
      show();
    });
    item.append(remove);
  }
  return item;
}

function show() {
  list.replaceChildren(...IDEAS.map((idea) => row(idea, false)), ...state.own.map((idea) => row(idea, true)));
}

document.querySelector('#add').addEventListener('submit', (event) => {
  event.preventDefault();
  const text = input.value.trim();
  if (!text) return;
  state.own.push({ id: `vlastni-${Date.now()}`, text });
  save();
  input.value = '';
  show();
});
show();
