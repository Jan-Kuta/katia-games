// Zajíček: malovaná postavička z obrázků v zajicek/, význam hodnot je v malovana.js.
import { createPainted } from './malovana.js';

const PARTS = {
  'ucho-l': [41, 11, 96, 118],
  'ucho-p': [153, 10, 95, 117],
  usmev: [108, 183, 77, 23],
  vicka: [90, 131, 110, 41],
  bok: [658, 24, 122, 165],
  hlava: [41, 83, 220, 134],
  smich: [747, 153, 69, 37],
  zuby: [83, 140, 124, 91],
  lev: [98.5, 157, 93, 68.2],
  spulka: [77, 130, 136, 100],
  ruka: [670, 504, 52, 71],
  palec: [1084, 435, 55, 82],
  pest: [1077, 538, 65, 57],
  triko: [572, 189, 79, 98],
  kratasy: [559, 376, 94, 44],
  ocas: [505, 603, 58, 59],
};

export const createZajicek = () => createPainted({
  folder: 'zajicek', parts: PARTS, ink: '#5d3a22', ear: [46, -52],
  textures: { 'kuze-ruka': [30, 19], 'kuze-noha': [27, 20], latka: [50, 52.4], dzinovina: [20, 22] },
  limbs: { stehno: [15, 12.5], lytko: [12.5, 8.5], paze: [11, 10], predlokti: [10, 8.5], rukav: [14, 13.5], nohavice: [17.5, 18] },
  skin: '#fbe2c6', line: '#8a5a34', cloth: ['#7d98a3', '#69734d'],
  hand: 'scale(.68) translate(-693 -538)',
  thumb: 'scale(.62) translate(-1111 -486)',
  fist: 'scale(.62) translate(-1110 -566)',
  shirt: 'translate(0 -88) scale(.92) translate(-612 -189)',
  shorts: 'translate(0 -14) scale(.78 .84) translate(-606 -378)',
  tail: 'scale(.5) translate(-534 -632)',
  head: {
    x: 144.6, y: 151.7, scale: .72,
    lids: [[108.7, 154, 14], [180.3, 153, 14]],
    laugh: 'translate(-636 60.2) scale(1 .8)',
    mouth: 'translate(0 -4) scale(.9)',
    grimaces: ['zuby', 'lev', 'spulka'],
    puff: ['#fdf1de', '#e3bd8c', '#c99a68'],
    ears: [{ name: 'ucho-l', side: -1, base: [107, 113] }, { name: 'ucho-p', side: 1, base: [182, 113] }], earScale: .56,
    side: [58, 111, .95],
    slots: [[0, -44], [-30, -34], [30, -34], [-50, -56], [50, -56], [-46, 26], [46, 26], [0, -22]],
  },
});
