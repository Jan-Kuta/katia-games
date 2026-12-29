// Holčička: malovaná postavička z obrázků v holcicka/, význam hodnot je v malovana.js.
import { createPainted } from './malovana.js';

const PARTS = {
  usmev: [923, 145, 47, 20],
  vicka: [905, 104, 83, 29],
  hlava: [844, 24, 199, 174],
  smich: [1281, 699, 33, 18],
  triko: [1317, 181, 74, 94],
  rukav: [1299, 185, 28, 41],
  kratasy: [891, 300, 108, 40],
  nohavice: [884, 325, 63, 68],
  'nohavice-dal': [884, 325, 63, 68],
  paze: [874, 245, 30, 38],
  predlokti: [862, 267, 39, 73],
  ruka: [1265, 347, 31, 49],
  palec: [1416, 347, 35, 45],
  stehno: [898, 395, 43, 50],
  lytko: [901, 443, 35, 85],
  koleno: [904, 463, 31, 31],
  'stehno-dal': [898, 395, 43, 50],
  'lytko-dal': [901, 443, 35, 85],
  'koleno-dal': [904, 463, 31, 31],
  pest: [1077, 538, 65, 57],
  chodidlo: [812, 934, 97, 62],
  prsty: [894, 957, 47, 39],
  'chodidlo-dal': [812, 934, 97, 62],
  'prsty-dal': [894, 957, 47, 39],
};

export const createHolcicka = () => createPainted({
  folder: 'holcicka', parts: PARTS, ink: '#5a3a26', ear: [44, 8],
  segments: {
    stehno: [[919, 371], [919, 440], .6], lytko: [[920, 449], [918, 524], .65], nohavice: [[917.5, 325], [915.5, 391], .7],
    paze: [[897, 224], [885, 278], .72], predlokti: [[886, 274], [872, 336], .74], rukav: [[1321, 191], [1307.5, 217.5], 1.1],
  },
  disc: { x: 919, y: 478, knee: .62, elbow: .45, neck: '1.25 .9' },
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
    slots: [[0, -62], [-34, -50], [34, -50], [-58, -14], [58, -14], [-56, 26], [56, 26], [0, -40]],
  },
});
