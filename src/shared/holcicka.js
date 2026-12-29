// Holčička: malovaná postavička z obrázků v holcicka/, význam hodnot je v malovana.js.
import { createPainted } from './malovana.js';

const PARTS = {
  usmev: [923, 145, 47, 20],
  vicka: [905, 104, 83, 29],
  bok: [1393, 40, 131, 144],
  hlava: [844, 24, 199, 174],
  smich: [1281, 699, 33, 18],
  triko: [1317, 181, 74, 94],
  kratasy: [891, 300, 108, 40],
  ruka: [1265, 347, 31, 49],
  palec: [1416, 347, 35, 45],
  pest: [1077, 538, 65, 57],
};

export const createHolcicka = () => createPainted({
  folder: 'holcicka', parts: PARTS, ink: '#5a3a26', ear: [44, 8],
  textures: { 'kuze-ruka': [36, 9], 'kuze-noha': [36, 9], latka: [48, 60], dzinovina: [22, 24] },
  limbs: { stehno: [13.5, 11], lytko: [11, 7.5], paze: [9, 8], predlokti: [8, 6.5], rukav: [13, 13.5], nohavice: [17, 18] },
  skin: '#fdd6b4', line: '#b9764e', cloth: ['#b9a893', '#44607e'],
  hand: 'scale(.82) translate(-1280 -373)',
  thumb: 'scale(.95) translate(-1433 -374)',
  fist: 'scale(.58) translate(-1110 -566)',
  shirt: 'translate(0 -88) translate(-1354.5 -182)',
  shorts: 'translate(0 -12) scale(.74 .85) translate(-945.5 -300)',
  head: {
    x: 946, y: 118.5, scale: .76,
    lids: [[922.5, 118, 12], [969.5, 117.5, 12]],
    laugh: 'translate(946 154) rotate(8) scale(1.45) translate(-1297 -707.5)',
    mouth: 'translate(0 -2) scale(.8)',
    puff: ['#fde3cb', '#f3b893', '#d98f68'],
    side: [62, 68, 1.02],
    slots: [[0, -62], [-34, -50], [34, -50], [-58, -14], [58, -14], [-56, 26], [56, 26], [0, -40]],
  },
});
