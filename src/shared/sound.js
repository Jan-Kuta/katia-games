// Zvuky se skládají za běhu přes Web Audio, takže nejsou potřeba žádné soubory.
const KEY = 'katia-games:sound';
let context;

export function isSoundOn() {
  try { return localStorage.getItem(KEY) !== 'off'; } catch { return true; }
}
export function setSoundOn(on) {
  try { localStorage.setItem(KEY, on ? 'on' : 'off'); } catch { /* úložiště je zakázané */ }
}

// [frekvence na začátku, na konci, začátek v s, délka v s]
const SOUNDS = {
  tap: [[420, 520, 0, .08]],
  pop: [[700, 160, 0, .12]],
  oops: [[330, 260, 0, .16], [260, 210, .16, .22]],
  good: [[523, 523, 0, .14], [784, 784, .12, .22]],
  cheer: [[523, 523, 0, .12], [659, 659, .1, .12], [784, 784, .2, .12], [1047, 1047, .3, .3], [1319, 1319, .3, .3], [1568, 2093, .55, .35]],
  win: [[523, 523, 0, .16], [659, 659, .15, .16], [784, 784, .3, .16], [1047, 1047, .45, .45]],
};

/** Přehraje 'tap', 'pop', 'oops', 'good', 'cheer' nebo 'win'. */
export function playSound(name) {
  if (!isSoundOn() || !globalThis.AudioContext) return;
  context ??= new AudioContext();
  if (context.state !== 'running') context.resume();
  for (const [from, to, delay, length] of SOUNDS[name]) {
    const start = context.currentTime + delay;
    const tone = context.createOscillator();
    const volume = context.createGain();
    tone.type = 'triangle';
    tone.frequency.setValueAtTime(from, start);
    tone.frequency.exponentialRampToValueAtTime(to, start + length);
    volume.gain.setValueAtTime(.2, start);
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
