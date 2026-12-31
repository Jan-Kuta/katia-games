// Zvuky se skládají za běhu přes Web Audio, takže nejsou potřeba žádné soubory.
const KEY = 'katia-games:sound';
let context;

export function isSoundOn() {
  try { return localStorage.getItem(KEY) !== 'off'; } catch { return true; }
}
export function setSoundOn(on) {
  try { localStorage.setItem(KEY, on ? 'on' : 'off'); } catch { /* úložiště je zakázané */ }
}

// Řada krátkých tónů za sebou: steps(kolik, rozestup, (i) => [od, do, délka, druh])
const steps = (count, gap, tone) => Array.from({ length: count }, (_, i) => {
  const [from, to, length, type] = tone(i);
  return [from, to, i * gap, length, type];
});

// [frekvence na začátku, na konci, začátek v s, délka v s, nepovinně druh vlny]
const SOUNDS = {
  tap: [[420, 520, 0, .08]],
  pop: [[700, 160, 0, .12]],
  oops: [[330, 260, 0, .16], [260, 210, .16, .22]],
  good: [[523, 523, 0, .14], [784, 784, .12, .22]],
  cheer: [[523, 523, 0, .12], [659, 659, .1, .12], [784, 784, .2, .12], [1047, 1047, .3, .3], [1319, 1319, .3, .3], [1568, 2093, .55, .35]],
  chew: steps(3, .22, () => [190, 120, .09, 'square']),
  burp: steps(17, .042, (i) => [135 - i * 3.5 + (i % 3) * 14, 80 - i * 1.500, .06, 'sawtooth']),
  laugh: steps(6, .13, (i) => [620 - i * 35, 430 - i * 20, .1]),
  spit: [[320, 70, 0, .22, 'sawtooth'], [500, 900, .2, .16]],
  toot: [[392, 392, 0, .28, 'square'], [494, 494, 0, .28, 'square'], [392, 392, .36, .6, 'square'], [494, 494, .36, .6, 'square']],
  boing: [[170, 420, 0, .14], [420, 210, .14, .2]],
  quack: [[520, 330, 0, .13, 'sawtooth'], [500, 310, .19, .15, 'sawtooth']],
  ring: steps(10, .07, (i) => [i % 2 ? 1500 : 1200, i % 2 ? 1500 : 1200, .06]),
  strum: [[196, 196, 0, .7], [247, 247, .06, .7], [294, 294, .12, .7], [392, 392, .18, .9]],
  beep: [[1800, 1800, 0, .16]],
  clap: [[1500, 900, 0, .09, 'noise']],
  cluck: [[1500, 420, 0, .05], [500, 260, .04, .05]],
  drum: [[190, 62, 0, .24], [900, 500, 0, .04, 'noise']],
  stomp: [[130, 45, 0, .16]],
  rocket: [[70, 420, 0, 1.8, 'sawtooth'], ...steps(7, .22, (i) => [300 + i * 90, 300, .5, 'noise'])],
  whoosh: [[260, 900, 0, .25]],
  light: [[523, 523, 0, .2], [659, 659, .15, .2], [784, 784, .3, .2], [659, 659, .45, .2], [784, 784, .6, .2], [1047, 1047, .75, .6], [1319, 1319, .75, .6]],
  win: [[523, 523, 0, .16], [659, 659, .15, .16], [784, 784, .3, .16], [1047, 1047, .45, .45]],
};

/** Přehraje zvuk ze seznamu SOUNDS. */
export function playSound(name) {
  if (!isSoundOn() || !globalThis.AudioContext) return;
  context ??= new AudioContext();
  if (context.state !== 'running') context.resume();
  for (const [from, to, delay, length, type = 'triangle'] of SOUNDS[name]) {
    const start = context.currentTime + delay;
    const volume = context.createGain();
    if (type === 'noise') { // šum přes filtr, třeba tlesknutí
      const buffer = context.createBuffer(1, Math.ceil(context.sampleRate * length), context.sampleRate);
      buffer.getChannelData(0).forEach((_, i, data) => { data[i] = Math.random() * 2 - 1; });
      const noise = context.createBufferSource();
      const filter = context.createBiquadFilter();
      noise.buffer = buffer;
      filter.type = 'bandpass';
      filter.frequency.value = from;
      volume.gain.setValueAtTime(.7, start);
      volume.gain.exponentialRampToValueAtTime(.001, start + length);
      noise.connect(filter).connect(volume).connect(context.destination);
      noise.start(start);
      continue;
    }
    const tone = context.createOscillator();
    tone.type = type;
    tone.frequency.setValueAtTime(from, start);
    tone.frequency.exponentialRampToValueAtTime(to, start + length);
    volume.gain.setValueAtTime(type === 'triangle' ? .2 : .08, start); // ostré vlny jsou hlasitější
    volume.gain.exponentialRampToValueAtTime(.001, start + length);
    tone.connect(volume).connect(context.destination);
    tone.start(start);
    tone.stop(start + length);
  }
}

const speech = globalThis.speechSynthesis;
speech?.getVoices(); // prohlížeč začne hlasy načítat až po prvním dotazu
globalThis.addEventListener('pagehide', () => speech?.cancel());

function czechVoice() {
  const voices = (speech?.getVoices() ?? []).filter((v) => /^cs\b|^cs_/i.test(v.lang));
  // Hlasy ze sítě bez připojení nefungují.
  return voices.find((v) => v.localService) ?? (navigator.onLine ? voices[0] : undefined);
}

export const canSpeak = () => Boolean(czechVoice());

/** Řekne text česky. Vrátí Promise s true, pokud se to povedlo. Nová věta přeruší předchozí. */
export function say(text) {
  const voice = czechVoice();
  if (!isSoundOn() || !voice) return Promise.resolve(false);
  return new Promise((resolve) => {
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.voice = voice;
    utterance.lang = 'cs-CZ';
    utterance.rate = .85;
    // Některé prohlížeče občas konec neohlásí, hra se kvůli tomu nesmí zaseknout.
    const timeout = setTimeout(() => resolve(false), 8000);
    const finish = (ok) => { clearTimeout(timeout); resolve(ok); };
    utterance.onend = () => finish(true);
    utterance.onerror = ({ error }) => finish(error === 'interrupted' || error === 'canceled');
    if (speech.speaking || speech.pending) speech.cancel();
    speech.speak(utterance);
  });
}
