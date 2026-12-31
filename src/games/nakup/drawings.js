// Kresby pro Nákup: košík, pokladna s pásem, taška a batůžek.
import { svg } from '../../shared/game.js';

const INK = '#3a3042';

function draw(markup) {
  const group = svg('g');
  group.innerHTML = markup;
  return group;
}

/** Věci leží mezi zadní a přední stranou, items je místo pro ně. */
const layers = (back, front) => {
  const items = svg('g');
  return { element: svg('g', {}, draw(back), items, draw(front)), items };
};

/** Košík v rámečku 200×130, otvor má kolem [100, 58]. */
export const createBasket = () => layers(
  `<path d="M36 58Q100-34 164 58" fill="none" stroke="${INK}" stroke-width="15" stroke-linecap="round"/><path d="M36 58Q100-34 164 58" fill="none" stroke="#ff5d73" stroke-width="9" stroke-linecap="round"/>
  <ellipse cx="100" cy="60" rx="86" ry="14" fill="#a92f45" stroke="${INK}" stroke-width="4"/>`,
  `<path d="M14 60Q100 84 186 60L168 118Q166 126 158 126H42Q34 126 32 118z" fill="#ff5d73" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
  <path d="M52 82L58 112M84 86L86 114M116 86L114 114M148 82L142 112" stroke="#a92f45" stroke-width="9" stroke-linecap="round"/>
  <path d="M14 60Q100 84 186 60" fill="none" stroke="#ff9aa8" stroke-width="7" stroke-linecap="round"/>`);

// Taška i batůžek stojí na [0, 0] a otvor mají v [0, -120].
const bag = () => layers(
  `<path d="M-32-118Q-32-178 0-178 32-178 32-118" fill="none" stroke="#8a5a34" stroke-width="9" stroke-linecap="round"/>
  <path d="M-62-122H62L56-96H-56z" fill="#b98148" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>`,
  `<path d="M-62-122L-54-108-44-120-32-107-20-120-8-107 4-120 16-107 28-120 40-107 52-119 62-122 56-6Q56 0 50 0H-50Q-56 0-56-6z" fill="#e5b273" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
  <path d="M0-28C-34-52-24-82 0-66 24-82 34-52 0-28z" fill="#ff5d73"/>`);
const backpack = () => layers(
  `<path d="M-16-128Q-16-152 0-152 16-152 16-128" fill="none" stroke="${INK}" stroke-width="9" stroke-linecap="round"/>
  <path d="M-58-96Q-58-134 0-134 58-134 58-96L50-84H-50z" fill="#2f7fb5" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>`,
  `<path d="M-58-70Q-76-60-72-14H-54M58-70Q76-60 72-14H54" fill="#2f7fb5" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
  <path d="M-58-100Q0-84 58-100L62-16Q62 0 46 0H-46Q-62 0-62-16z" fill="#4db6e8" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
  <path d="M-40-52H40V-20Q40-10 30-10H-30Q-40-10-40-20z" fill="#ffd54a" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><path d="M-40-42H40" stroke="${INK}" stroke-width="3"/>
  <circle cx="-9" cy="-29" r="3" fill="${INK}"/><circle cx="9" cy="-29" r="3" fill="${INK}"/><path d="M-7-21q7 6 14 0" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>`);

/** Do čeho se nákup zabalí: jídlo do tašky, hračky do batůžku. */
export const createBag = (version) => (version === 'hracky' ? backpack() : bag());

export const BELT = 262; // horní hrana pásu
export const SCANNER = 320; // kde se pípá

/** Pokladna v souřadnicích 600×440. Vrstvy: behind za věcmi, front před nimi. */
export function createCheckout() {
  const display = svg('text', { x: SCANNER, y: 76, 'text-anchor': 'middle', 'font-size': 40, 'font-weight': 700, fill: '#8dffb0' });
  const behind = svg('g', {}, draw(`<rect x="${SCANNER - 62}" y="24" width="124" height="74" rx="14" fill="#5b6b8c" stroke="${INK}" stroke-width="4"/>
    <rect x="${SCANNER - 48}" y="38" width="96" height="46" rx="8" fill="#22304a"/>
    <path d="M${SCANNER - 74} ${BELT}V122Q${SCANNER - 74} 98 ${SCANNER - 50} 98H${SCANNER + 50}Q${SCANNER + 74} 98 ${SCANNER + 74} 122V${BELT}z" fill="#8fa3c7" stroke="${INK}" stroke-width="4"/>
    <path d="M${SCANNER - 56} ${BELT}V130Q${SCANNER - 56} 116 ${SCANNER - 42} 116H${SCANNER + 42}Q${SCANNER + 56} 116 ${SCANNER + 56} 130V${BELT}z" fill="#dfe8f7"/>`), display);
  const light = svg('rect', { class: 'light', x: SCANNER - 72, y: 100, width: 144, height: 16, rx: 8 });
  const beam = svg('path', { class: 'beam', d: `M${SCANNER} 118V${BELT}` });
  const stripes = svg('path', { class: 'stripes', d: `M-2000 ${BELT + 17}H424` });
  const counter = svg('g', {}, draw(`<rect x="-2000" y="${BELT + 30}" width="2446" height="2000" fill="#f3c78d" stroke="${INK}" stroke-width="4"/>
    <rect x="430" y="346" width="3000" height="2000" fill="#e9b676" stroke="${INK}" stroke-width="4"/><rect x="430" y="346" width="3000" height="16" fill="#fff" opacity=".45"/>
    <rect x="-2000" y="${BELT}" width="2446" height="34" rx="17" fill="#4a4458" stroke="${INK}" stroke-width="4"/>`), stripes);
  return { behind, front: svg('g', {}, beam, light), counter, display };
}
