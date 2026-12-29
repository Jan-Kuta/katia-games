// Výběr postavičky, která předcvičuje a dává povely. Volba platí pro všechny hry.
import { svg } from './game.js';
import { playSound } from './sound.js';
import { createDredik } from './dredik.js';
import { createZajicek } from './zajicek.js';
import { createHolcicka } from './holcicka.js';

const KEY = 'katia-games:postavicka';
const FIGURES = {
  dredik: { title: 'Dredík', create: createDredik },
  zajicek: { title: 'Zajíček', create: createZajicek },
  holcicka: { title: 'Holčička', create: createHolcicka },
};

let current = Object.keys(FIGURES)[0];
try {
  const saved = localStorage.getItem(KEY);
  if (Object.hasOwn(FIGURES, saved)) current = saved;
} catch { /* úložiště je zakázané */ }

/** Vytvoří právě vybranou postavičku. */
export const createFigure = () => FIGURES[current].create();

/** Tlačítka s obličeji, změna zavolá onChange(). */
export function createPicker(onChange) {
  const picker = document.createElement('div');
  picker.id = 'postavicka';
  picker.setAttribute('role', 'radiogroup');
  picker.setAttribute('aria-label', 'Postavička');
  picker.append(...Object.entries(FIGURES).map(([id, { title, create }]) => {
    const input = Object.assign(document.createElement('input'), { type: 'radio', name: 'postavicka', value: id, checked: id === current });
    input.setAttribute('aria-label', title);
    input.addEventListener('change', () => {
      current = id;
      playSound('tap');
      try { localStorage.setItem(KEY, id); } catch { /* úložiště je zakázané */ }
      onChange();
    });
    const figure = create();
    figure.update({ hip: [190, 234], hands: [[134, 256], [246, 256]], work: { x: 172 }, rest: { x: 200 } }, 0);
    const label = document.createElement('label');
    label.append(input, svg('svg', { viewBox: '112 10 156 146', 'aria-hidden': 'true' }, figure.element));
    return label;
  }));
  return picker;
}
