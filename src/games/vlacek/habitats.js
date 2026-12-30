// Místa, kam vláčky jedou. Stejný obrázek je na vagónku i na konci cesty.
import { svg } from '../../shared/game.js';
import { COMMON_SETS } from '../../shared/cards.js';

const pine = (x, y, s, c = '#3f8f4a') => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-6 0h12v20H-6z" fill="#8a5a32"/><path d="M0-90L30-40H14L38-4H-38L-14-40H-30z" fill="${c}"/></g>`;
const cloud = (x, y, s) => `<path transform="translate(${x} ${y}) scale(${s})" d="M-50 25a25 25 0 0 1 0-50 36 36 0 0 1 66-12 30 30 0 0 1 36 12 25 25 0 0 1 0 50z" fill="#fff"/>`;
const flower = (x, y, s, c) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 0v80" stroke="#4f8f3b" stroke-width="6"/><g fill="${c}"><circle cy="-17" r="13"/><circle cx="16" cy="-5" r="13"/><circle cx="10" cy="14" r="13"/><circle cx="-10" cy="14" r="13"/><circle cx="-16" cy="-5" r="13"/></g><circle r="10" fill="#ffd54a"/></g>`;
// Obličej na barevném pozadí, hair se kreslí přes něj.
const child = (sky, shirt, hair) => `<path d="M0 0h400v300H0z" fill="${sky}"/><path d="M110 300q0-86 90-86t90 86z" fill="${shirt}"/><circle cx="200" cy="146" r="66" fill="#ffd9b8"/>
    <g fill="#3a3042"><circle cx="177" cy="142" r="7"/><circle cx="223" cy="142" r="7"/></g><g fill="#ff9e9e" opacity=".6"><circle cx="160" cy="164" r="11"/><circle cx="240" cy="164" r="11"/></g><path d="M178 170q22 22 44 0" fill="none" stroke="#3a3042" stroke-width="6" stroke-linecap="round"/>${hair}`;
// Barva: velká kostka.
const paint = (back, color) => `<path d="M0 0h400v300H0z" fill="${back}"/><path d="M200 54l92 40v104l-92 48-92-48V94z" fill="${color}"/><path d="M200 54l92 40-92 42-92-42z" fill="#fff" opacity=".3"/><path d="M200 136l92-42v104l-92 48z" opacity=".16"/>`;

const PICTURES = {
  les: `<path d="M0 0h400v300H0z" fill="#d5f2df"/>${[[30, .9], [95, 1.1], [300, 1.1], [370, .9]].map(([x, s]) => pine(x, 190, s, '#7dbb84')).join('')}
    <path d="M0 200q200-40 400 0v100H0z" fill="#6fb35c"/>${pine(140, 205, 1.3)}${pine(205, 218, 1.6, '#357e40')}${pine(272, 207, 1.25)}
    <path d="M168 238q14-22 28 0z" fill="#e8434f"/><path d="M178 238h8v12h-8z" fill="#fff"/>`,
  farma: `<path d="M0 0h400v300H0z" fill="#bfe8ff"/>${cloud(80, 60, .6)}${cloud(330, 80, .5)}<path d="M0 190q200-30 400 0v110H0z" fill="#a5d977"/>
    <path d="M130 210v-80l70-50 70 50v80z" fill="#d9483b"/><path d="M118 136l82-60 82 60" fill="none" stroke="#fff" stroke-width="10" stroke-linejoin="round"/>
    <path d="M175 210v-52h50v52zM175 158l50 52M225 158l-50 52" fill="#b5372c" stroke="#fff" stroke-width="5"/><circle cx="200" cy="124" r="13" fill="#fff"/>
    <g stroke="#e0b070" stroke-width="7" stroke-linecap="round"><path d="M10 200v34M50 200v34M90 200v34M4 210h96M4 224h96M310 200v34M350 200v34M390 200v34M304 210h96M304 224h96"/></g>`,
  more: `<path d="M0 0h400v300H0z" fill="#bfeaff"/><circle cx="320" cy="50" r="26" fill="#ffd54a"/><path d="M0 120q25-16 50 0t50 0 50 0 50 0 50 0 50 0 50 0 50 0v180H0z" fill="#4db6e8"/>
    <path d="M0 165q25-16 50 0t50 0 50 0 50 0 50 0 50 0 50 0 50 0v135H0z" fill="#3398d1"/><path d="M0 214q25-16 50 0t50 0 50 0 50 0 50 0 50 0 50 0 50 0v86H0z" fill="#247fb8"/>
    <path d="M150 112h100l-18 28h-64z" fill="#e8434f"/><path d="M200 108V46l40 56z" fill="#fff"/><path d="M194 108V56l-30 46z" fill="#ffd54a"/>`,
  savana: `<path d="M0 0h400v300H0z" fill="#ffdf9e"/><circle cx="110" cy="90" r="38" fill="#ff9a4d"/><path d="M0 185q200-24 400 0v115H0z" fill="#e8bb55"/>
    <path d="M236 205q6-60-6-90M232 150q20-20 40-34M232 150q-18-14-34-30" fill="none" stroke="#7d5230" stroke-width="11" stroke-linecap="round"/>
    <path d="M160 116q10-36 72-40 66 4 76 40-74 14-148 0z" fill="#7fae3f"/><g stroke="#c99536" stroke-width="5" stroke-linecap="round"><path d="M50 230l-8-20M50 230v-24M50 230l8-20M340 240l-8-20M340 240v-24M340 240l8-20"/></g>`,
  rybnik: `<path d="M0 0h400v300H0z" fill="#c9efff"/><path d="M0 130q200-30 400 0v170H0z" fill="#9bdc7a"/><ellipse cx="200" cy="205" rx="180" ry="62" fill="#5bbbe0"/><ellipse cx="190" cy="196" rx="140" ry="38" fill="#7fd0ee"/>
    <g fill="#4fa53c"><ellipse cx="240" cy="205" rx="26" ry="10"/><ellipse cx="150" cy="222" rx="22" ry="8"/></g><circle cx="244" cy="196" r="9" fill="#ff9ebd"/>
    <g stroke="#4f8f3b" stroke-width="5"><path d="M60 190V90M78 196V110M330 186V96M346 192V112"/></g><g stroke="#8a5a32" stroke-width="13" stroke-linecap="round"><path d="M60 92v22M78 112v20M330 98v22M346 114v18"/></g>`,
  ptaci: `<path d="M0 0h400v300H0z" fill="#a9dfff"/>${cloud(90, 70, .8)}${cloud(310, 110, .7)}<path d="M0 268q200-20 400 0v32H0z" fill="#9bdc7a"/>
    <path d="M400 210Q260 180 100 200" fill="none" stroke="#8a5a32" stroke-width="16" stroke-linecap="round"/><g fill="#6cc551"><ellipse cx="110" cy="182" rx="22" ry="11" transform="rotate(-20 110 182)"/><ellipse cx="300" cy="168" rx="22" ry="11"/><ellipse cx="352" cy="226" rx="22" ry="11"/></g>
    <path d="M150 158h100q-6 40-50 40t-50-40z" fill="#b98252"/><path d="M156 170h88M164 183h72" stroke="#8a5a32" stroke-width="5"/><g fill="#fff"><ellipse cx="180" cy="150" rx="14" ry="18"/><ellipse cx="202" cy="146" rx="14" ry="18"/><ellipse cx="224" cy="150" rx="14" ry="18"/></g>`,
  broucci: `<path d="M0 0h400v300H0z" fill="#c9efff"/>${cloud(90, 60, .6)}${cloud(320, 80, .5)}<path d="M0 170q200-30 400 0v130H0z" fill="#a5d977"/>
    ${[[60, 190, 1.1, '#ff9ebd'], [120, 215, .8, '#fff'], [200, 175, 1.5, '#e8434f'], [280, 212, .9, '#b07be0'], [345, 188, 1.1, '#fff']].map((f) => flower(...f)).join('')}
    <path d="M0 262q200-20 400 0v38H0z" fill="#6fb35c"/>`,

  kluk: child('#bfe8ff', '#4a90d9', '<path d="M136 128q-6-66 64-66t64 66q-16-34-64-34t-64 34z" fill="#7a4a2a"/><path d="M168 74l14-20 14 16 16-18 10 22z" fill="#7a4a2a"/>'),
  holka: child('#ffe0ee', '#e8609a', '<g fill="#d98a3d"><path d="M136 134q-8-72 64-72t64 72q-14-32-40-36-50 0-88 36z"/><ellipse cx="116" cy="156" rx="17" ry="34"/><ellipse cx="284" cy="156" rx="17" ry="34"/></g><g fill="#e8434f"><circle cx="124" cy="122" r="9"/><circle cx="276" cy="122" r="9"/></g>'),
  venku: `<path d="M0 0h400v300H0z" fill="#bfe8ff"/>${cloud(110, 70, .6)}<circle cx="330" cy="70" r="28" fill="#ffd54a"/><path d="M0 200q200-30 400 0v100H0z" fill="#8fd070"/>
    <path d="M74 220v-70h20v70z" fill="#8a5a32"/><g fill="#4fae4a"><circle cx="60" cy="130" r="32"/><circle cx="108" cy="130" r="32"/><circle cx="84" cy="100" r="34"/></g>
    <path d="M190 232V110M236 232V110M190 140h46M190 170h46M190 200h46" stroke="#8a5a32" stroke-width="8"/><path d="M236 112q30 0 48 60t62 58" fill="none" stroke="#e8434f" stroke-width="20" stroke-linecap="round"/>`,
  doma: `<path d="M0 0h400v300H0z" fill="#ffe9c9"/><path d="M0 220h400v80H0z" fill="#d9975f"/><path d="M50 60h80v76H50z" fill="#aee3ff" stroke="#fff" stroke-width="9"/><path d="M90 60v76M50 98h80" stroke="#fff" stroke-width="6"/>
    <path d="M170 140q0-20 20-20h110q20 0 20 20v50H170z" fill="#5a9bd5"/><path d="M150 168q0-14 14-14t14 14v14h134v-14q0-14 14-14t14 14v56H150z" fill="#4a7fc0"/><path d="M354 230V110" stroke="#8a5a32" stroke-width="7"/><path d="M336 70h36l14 44h-64z" fill="#ffd54a"/>`,
  kuchyne: `<path d="M0 0h400v300H0z" fill="#ffe9b8"/><path d="M0 230h400v70H0z" fill="#d9975f"/><path d="M50 50h84v190H50z" fill="#eaf4fb" stroke="#a9bfcc" stroke-width="5"/><path d="M50 116h84M120 76v24M120 134v40" stroke="#a9bfcc" stroke-width="6"/>
    <path d="M160 150h200v90H160z" fill="#fff"/><path d="M152 138h216v16H152z" fill="#b98252"/><path d="M210 168h70v58h-70z" fill="#5b6470"/><path d="M222 184h46v32h-46z" fill="#2f3540"/><path d="M212 98h66v38h-66z" fill="#e8434f"/><path d="M204 92h82M238 82h14M202 112h-10M288 112h10" stroke="#a5333c" stroke-width="8" stroke-linecap="round"/>`,
  koupelny: `<path d="M0 0h400v300H0z" fill="#bfe9ee"/><path d="M0 60h400M0 120h400M0 180h400M60 0v240M140 0v240M220 0v240M300 0v240M380 0v240" stroke="#fff" stroke-opacity=".6" stroke-width="4"/><path d="M0 240h400v60H0z" fill="#7fb6c4"/>
    <path d="M86 150h228q0 86-60 86H146q-60 0-60-86z" fill="#fff" stroke="#a9bfcc" stroke-width="5"/><path d="M78 142h244v16H78z" fill="#fff" stroke="#a9bfcc" stroke-width="5"/><g fill="#fff" stroke="#a9dcf0" stroke-width="3"><circle cx="150" cy="130" r="20"/><circle cx="184" cy="118" r="26"/><circle cx="222" cy="128" r="20"/><circle cx="196" cy="78" r="10"/></g><path d="M290 142V92h-28v12" fill="none" stroke="#8d9ba6" stroke-width="9"/>`,
  silnice: `<path d="M0 0h400v300H0z" fill="#cdeeff"/>${cloud(90, 70, .6)}<path d="M0 150q200-30 400 0v150H0z" fill="#9bdc7a"/><path d="M160 138h80l110 162H50z" fill="#6b7280"/><path d="M200 146v18M200 182v26M200 228v36" stroke="#fff" stroke-width="10"/>
    <path d="M320 180v-70" stroke="#8d9ba6" stroke-width="7"/><circle cx="320" cy="92" r="26" fill="#fff" stroke="#e8434f" stroke-width="9"/>`,
  voda: `<path d="M0 0h400v300H0z" fill="#cdeeff"/>${cloud(100, 60, .6)}<circle cx="320" cy="66" r="26" fill="#ffd54a"/>${['#7fd0ee', '#4db6e8', '#3398d1'].map((c, i) => `<path d="M0 ${130 + i * 45}q25-18 50 0t50 0 50 0 50 0 50 0 50 0 50 0 50 0v180H0z" fill="${c}"/>`).join('')}`,
  vzduch: `<path d="M0 0h400v300H0z" fill="#8fd0f7"/><circle cx="330" cy="76" r="30" fill="#ffd54a"/>${cloud(110, 100, 1)}${cloud(280, 160, 1.1)}${cloud(130, 230, .9)}`,
  cervena: paint('#ffd9d6', '#e02f3c'), modra: paint('#d5e6ff', '#2459c7'), zluta: paint('#fff6cf', '#ffd21f'), zelena: paint('#d9f3d3', '#2f9b46'),
  oranzova: paint('#ffe6cf', '#ff8a1f'), fialova: paint('#eddcf7', '#8a35a8'), hneda: paint('#f0e0d2', '#8a5a34'),
};

/** Cílová krajina přes celou šířku. Obličeje, kostky a pokoje by se roztažením ořízly, proto se opakují vedle sebe. */
export function landscape(id, box) {
  if (!COMMON_SETS.flat().includes(id)) return habitat(id, box, 'xMidYMax');
  const count = Math.max(1, Math.round(box.width / (box.height * 4 / 3)));
  const width = box.width / count;
  return svg('g', {}, ...Array.from({ length: count }, (_, i) => habitat(id, { ...box, x: box.x + i * width, width: width + 1 })));
}

export function habitat(id, box, align = 'xMidYMid') {
  const picture = svg('svg', { ...box, viewBox: '0 0 400 300', preserveAspectRatio: `${align} slice` });
  picture.innerHTML = PICTURES[id];
  return picture;
}
