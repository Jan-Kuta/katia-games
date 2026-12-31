// Povely. text se říká (musí jít spojit: „Zatleskej a potom dupni“), how je vysvětlení k ukázce.
//   group   pusa = obličej zblízka, telo = celá postava nebo horní půlka
//   pose(t, figure) póza v čase t (figure.ear = kde má postavička ucho), face(t) jen pusa (viz createMouth v src/shared/dredik.js)
//   card    kroky [obrázek jazyka, sekundy, šipka] pro kartičku z tongue.js
//   beats   zvuk ukázky: [zvuk, perioda, časy v periodě]
//   show    předvádí se vždycky, bez ukázky by povel nedával smysl
//   alone   nehodí se do řady více povelů
import { GROUND } from '../../shared/kostra.js';

const TAU = Math.PI * 2;
const osc = (t, period) => Math.sin((t / period) * TAU);
const swing = (t, period) => .5 - .5 * Math.cos((t / period) * TAU);
const smooth = (p) => { const c = Math.max(0, Math.min(1, p)); return c * c * (3 - 2 * c); };
/** Plynule přejde na 1, chvíli vydrží a vrátí se. */
const hold = (t, period = 3) => { const p = t % period; return smooth(p / .45) * (1 - smooth((p - period + .55) / .45)); };
/** Střídá -1 a 1 s krátkou výdrží na krajích. */
const sides = (t, period) => Math.max(-1, Math.min(1, osc(t, period) * 1.8));

// Lokty: OUT ohne visící nebo pokrčené ruce ven od těla, UP ruce zvednuté nad ramena.
const OUT = [-1, 1];
const UP = [1, -1];
const elbows = (to, p) => OUT.map((from, i) => from + (to[i] - from) * p);

export const stand = (extra = {}) => ({
  elbows: OUT,
  hip: [190, 234], tilt: 0, hands: [[134, 256], [246, 256]], work: { x: 172 }, rest: { x: 200 }, face: {}, ...extra,
});
/** Ucho na dané straně, hlava ve stoji sedí na [190, 102]. */
const ear = (side) => ({ ear: [x, y] }) => [190 + side * x, 102 + y];
/** Levá ruka (na obrazovce) se dotkne místa, pravá visí. */
const touch = (place) => (t, figure) => {
  const [x, y] = place(figure);
  const p = hold(t);
  return stand({ elbows: elbows(y < 150 ? UP : OUT, p), hands: [[134 + (x - 134) * p, 256 + (y - 256) * p - Math.sin(p * Math.PI) * 10], [246, 256]], face: { curve: 6 } });
};
const both = (left, right, extra) => (t) => {
  const p = hold(t);
  const go = (from, to) => [from[0] + (to[0] - from[0]) * p, from[1] + (to[1] - from[1]) * p];
  return stand({ handsFront: true, elbows: elbows(left[1] < 150 ? UP : OUT, p), hands: [go([134, 256], left), go([246, 256], right)], ...extra?.(p, t) });
};

const mouth = (id, text, how, face, more) => ({ id, group: 'pusa', camera: 'face', text, how, pose: (t) => stand({ tilt: osc(t, 5) * 1.5, face: face(t) }), ...more });
/** Povely na jazyk: postavička se jen usmívá a mrká, polohu jazyka ukazuje kartička z tongue.js. */
const tongue = (id, text, how, card, more) => ({
  id, group: 'pusa', camera: 'bust', length: 6, text, how, card,
  pose: (t) => stand({ tilt: osc(t, 5) * 2, face: { curve: 6, eyes: t % 2.4 > 2.2 ? 'closed' : 'open' } }), ...more,
});
const body = (id, text, how, pose, more) => ({ id, group: 'telo', camera: 'body', text, how, pose, ...more });

const mouthCommands = [
  mouth('rty', 'Schovej oba rty', 'Dej rty k sobě a schovej je dovnitř.', (t) => (hold(t) > .5 ? { lips: 'hidden', w: 13, curve: 0 } : {})),
  mouth('ret', 'Přetáhni spodní ret přes horní', 'Spodní ret schová ten horní.', (t) => (hold(t) > .5 ? { lips: 'over', w: 14 } : {})),
  tongue('konik', 'Udělej koníka', 'Přitiskni jazyk na patro a mlaskni: klap, klap, klap.', [['patro', .45, 'nahoru'], ['patro-dole', .3, 'dolu']], { beats: ['cluck', .75, [.45]] }),
  tongue('konik-drz', 'Udělej pomalého koníka', 'Přisaj jazyk na patro, drž ho tam a potom mlaskni.', [['patro', 2.2, 'nahoru'], ['patro-dole', .6, 'dolu']], { beats: ['cluck', 2.8, [2.2]] }),
  tongue('tukani', 'Ťukej jazykem nahoru a dolů', 'Špičkou jazyka ťukni doprostřed horního rtu a pak dolního.', [['nahoru', .7, 'nahoru'], ['ven', .7, 'dolu']]),
  mouth('drivko', 'Drž dřívko mezi rty', 'Vezmi dřívko od nanuku, dej ho mezi rty a drž.', () => ({ w: 14, curve: 0, stick: true }), { alone: true }),
  tongue('olizni', 'Olízni si rty dokola', 'Jazyk udělá po rtech celé kolečko.', [['nahoru', .7, 'kolem'], ['vpravo', .7, 'kolem'], ['ven', .7, 'kolem'], ['vlevo', .7, 'kolem']]),
  tongue('certik', 'Udělej čertíka', 'Kmitej jazykem rychle ven a zpátky.', [['ven', .3, 'dolu'], ['otevrena', .3, 'nahoru']]),
  mouth('tvare', 'Nafoukni tváře', 'Zavři pusu a nafoukni tváře jako balónek.', (t) => ({ w: 9, curve: 0, puff: hold(t) })),
  mouth('zuby', 'Usměj se, ať jsou vidět zuby', 'Udělej široký úsměv a ukaž všechny zuby.', (t) => { const p = hold(t); return { w: 15 + p * 11, curve: 5 + p * 3, open: p * 8, teeth: true, grimace: p > .4 ? 'zuby' : 'usmev' }; }),
  mouth('usmev', 'Usměj se bez zubů', 'Udělej široký úsměv se zavřenou pusou.', (t) => { const p = hold(t); return { w: 14 + p * 12, curve: 4 + p * 6 }; }),
  tongue('jazyk-nos', 'Ukaž jazykem na nos', 'Vyplázni jazyk a natáhni ho nahoru k nosu.', [['otevrena', .7], ['nahoru', 2.3, 'nahoru']]),
  tongue('jazyk-brada', 'Ukaž jazykem na bradu', 'Vyplázni jazyk a natáhni ho dolů k bradě.', [['otevrena', .7], ['dolu', 2.3, 'dolu']]),
  tongue('malir', 'Udělej malíře', 'Otevři pusu a maluj špičkou jazyka po patře dopředu a dozadu.', [['patro', .8, 'nahoru'], ['patro-vzadu', .8, 'dolu']]),
  tongue('houpacka', 'Udělej houpačku', 'Jazyk se houpe z jednoho koutku pusy do druhého.', [['vlevo', .9, 'houpy-vlevo'], ['vpravo', .9, 'houpy-vpravo']]),
  tongue('zvonecek', 'Udělej zvoneček', 'Jazykem se dotkni jednoho koutku pusy a pak druhého: cink, cink.', [['vlevo', .7, 'vlevo'], ['vpravo', .7, 'vpravo']], { beats: ['tap', 1.4, [.05, .75]] }),
  mouth('svestka', 'Udělej švestku', 'Zavři pusu a udělej jazykem bouli na tváři.', (t) => { const s = sides(t, 3.4); return { w: 11, curve: 2, bump: Math.abs(s) > .3 ? [s * 27, 35] : undefined }; }),
  mouth('boule-brada', 'Udělej jazykem bouli v bradě', 'Zavři pusu a dej jazyk mezi zuby a spodní ret.', (t) => ({ w: 12, curve: -1, bump: hold(t) > .4 ? [0, 48] : undefined })),
  mouth('kapr', 'Udělej kapra', 'Našpul pusu a vtáhni tváře dovnitř.', (t) => ({ lips: 'pucker', suck: hold(t), grimace: 'spulka' })),
  tongue('jazyk', 'Ukaž jazyk', 'Vyplázni jazyk, jak nejdál to jde.', [['otevrena', .7], ['ven', 2.3, 'dolu']]),
  tongue('kartacek', 'Udělej kartáček', 'Přejížděj jazykem po zubech zvenku, nahoře i dole.', [['zuby-nahore', 2.4, 'strany'], ['zuby-dole', 2.4, 'strany']]),
  mouth('pusinka', 'Pošli pusinku', 'Našpul rty a udělej mlask.', (t) => (t % 1.6 < 1 ? { lips: 'pucker', grimace: 'spulka' } : {}), { beats: ['pop', 1.6, [1]] }),
  mouth('foukej', 'Foukej, jako když sfoukáváš svíčku', 'Našpul rty a dlouze foukni.', (t) => ({ lips: 'pucker', puff: .25, blow: hold(t, 2.4), grimace: 'spulka' })),
  mouth('lev', 'Otevři pusu jako lev', 'Otevři pusu, co nejvíc to jde.', (t) => { const p = hold(t); return { open: p * 17, w: 14 + p * 5, curve: 1, teeth: true, grimace: p > .3 ? 'lev' : 'usmev' }; }),
];

/** Rytmus ze seznamu mezer mezi tlesknutími v sekundách. */
function rhythm(id, gaps, how) {
  const times = gaps.reduce((all, gap) => [...all, all.at(-1) + gap], [.6]);
  const period = times.at(-1) + 1.6;
  return body(id, 'Zatleskej jako já', how, (t) => {
    const p = t % period;
    const near = Math.min(...times.map((beat) => Math.abs(p - beat)));
    const apart = Math.min(1, near / .16) * 30;
    return stand({ handsFront: true, hands: [[184 - apart, 208], [196 + apart, 208]], face: { curve: 7, w: 17 } });
  }, { camera: 'bust', beats: ['clap', period, times], show: true, alone: true, length: period });
}

const bodyCommands = [
  body('oci', 'Zakryj si oči', 'Dej dlaně na oči.', both([166, 100], [214, 100], (p) => ({ face: { eyes: p > .8 ? 'closed' : 'open' } })), { camera: 'bust' }),
  body('usi', 'Zakryj si uši', 'Dej dlaně na uši.', (t, figure) => both(ear(-1)(figure), ear(1)(figure))(t), { camera: 'bust' }),
  body('palec', 'Ukaž palec nahoru', 'Zavři ruku a zvedni palec.', (t) => stand({ elbows: [1, 1], hands: [[112, 178 - hold(t) * 12], [246, 256]], gestures: ['thumb'], face: { curve: 8, w: 18 } }), { camera: 'bust' }),
  body('pest', 'Udělej pěst', 'Schovej všechny prsty do dlaně.', (t) => stand({ elbows: [1, 1], hands: [[112, 170], [246, 256]], gestures: [hold(t) > .4 ? 'fist' : undefined] }), { camera: 'bust' }),
  rhythm('rytmus-1', [.6, .6], 'Tlesk, tlesk, tlesk.'),
  rhythm('rytmus-2', [.3, .8, .3], 'Dvakrát rychle, pauza, dvakrát rychle.'),
  rhythm('rytmus-3', [.8, .3, .3], 'Jednou pomalu a třikrát rychle.'),
  rhythm('rytmus-4', [.3, .3, .8], 'Třikrát rychle a jednou pomalu.'),
  body('tvar', 'Dotkni se tváře', 'Polož ruku na tvář.', touch(() => [152, 134]), { camera: 'bust' }),
  body('krk', 'Dotkni se krku', 'Polož ruku na krk.', touch(() => [186, 168]), { camera: 'bust' }),
  body('brada', 'Dotkni se brady', 'Polož ruku na bradu.', touch(() => [186, 154]), { camera: 'bust' }),
  body('rameno', 'Dotkni se ramene', 'Polož ruku na rameno.', touch(() => [216, 170]), { camera: 'bust' }),
  body('ucho', 'Dotkni se ucha', 'Chyť se za ucho.', touch(ear(-1)), { camera: 'bust' }),
  body('nos', 'Dotkni se nosu', 'Dej prst na nos.', touch(() => [182, 124]), { camera: 'bust' }),
  body('ruce', 'Zvedni ruce nahoru', 'Obě ruce vysoko nad hlavu.', both([112, 48], [268, 48], () => ({ handsFront: false, face: { curve: 8, w: 18 } }))),
  body('bricho', 'Pohlaď si bříško', 'Kroužky rukou po bříšku.', (t) => stand({ hands: [[188 + osc(t, 1.4) * 14, 204 + Math.cos((t / 1.4) * TAU) * 12], [246, 256]] })),
  body('boky', 'Dej ruce v bok', 'Obě ruce na boky.', both([150, 226], [230, 226])),
  body('mavej', 'Zamávej', 'Zvedni ruku a mávej.', (t) => stand({ elbows: [1, 1], hands: [[104 + osc(t, .7) * 16, 92], [246, 256]], face: { curve: 8, w: 18 } })),
  body('dupni', 'Dupni', 'Zvedni nohu a pořádně dupni.', (t) => {
    const lift = Math.max(0, osc(t, 1.2));
    return stand({ work: { x: 172 + lift * 12, y: GROUND - lift * 46 } });
  }, { beats: ['stomp', 1.2, [.6]] }),
  body('skok', 'Vyskoč', 'Odraz se oběma nohama.', (t) => {
    const up = Math.max(0, osc(t, 1.3)) * 44;
    const bend = Math.max(0, -osc(t, 1.3)) * 14;
    return stand({ elbows: elbows(UP, up / 44), hip: [190, 238 - up + bend], hands: [[126, 240 - up * 2], [254, 240 - up * 2]], work: { x: 172, y: GROUND - up, angle: up * .7 }, rest: { x: 200, y: GROUND - up, angle: up * .7 }, face: { curve: 8, w: 17 } });
  }, { beats: ['stomp', 1.3, [.65]] }),
  body('drep', 'Udělej dřep', 'Pokrč kolena a zase se narovnej.', (t) => {
    const p = swing(t, 2.2);
    return stand({ hip: [190 - p * 22, 234 + p * 66], hands: [[134 + p * 24, 256 - p * 20], [246 + p * 20, 256 - p * 20]] });
  }),
  body('noha', 'Stoupni si na jednu nohu', 'Zvedni nohu a drž rovnováhu.', (t) => {
    const p = hold(t, 4);
    return stand({ elbows: elbows(UP, p), hands: [[134 - p * 42, 256 - p * 90], [246 + p * 42, 256 - p * 90]], work: { x: 172 + p * 32, y: GROUND - p * 60, angle: p * 14 }, rest: { x: 200 - p * 20 } });
  }),
  body('obejmi', 'Obejmi se', 'Dej ruce křížem na ramena.', both([222, 184], [158, 184]), { camera: 'bust' }),
  body('ne', 'Zavrť hlavou, že ne', 'Hlava jde ze strany na stranu.', (t) => stand({ tilt: osc(t, .9) * 13, face: { curve: 0 } }), { camera: 'bust' }),
  body('oci-zavri', 'Zavři oči', 'Zavři oči a chvilku počkej.', (t) => stand({ face: { eyes: hold(t) > .4 ? 'closed' : 'open' } }), { camera: 'bust' }),
];

export const commands = [...mouthCommands, ...bodyCommands];

export function cheer(t) {
  const jump = Math.abs(osc(t, .9)) * 20;
  return stand({
    elbows: UP, hip: [190 + osc(t, .9) * 6, 234 - jump], tilt: osc(t, .9) * -9, face: { curve: 7, w: 18, open: 9 },
    hands: [[100, 70 - jump], [280, 70 - jump]], work: { x: 172, y: GROUND - jump, angle: jump }, rest: { x: 200, y: GROUND - jump, angle: jump },
  });
}
