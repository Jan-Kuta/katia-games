// Sluchová paměť s vláčkem: za každou zopakovanou řadu přibude vagónek. Pravidla jsou v shared/listening.js.
import { celebrate, isCalm, svg, throwStars } from '../../shared/game.js';
import { playSound } from '../../shared/sound.js';
import { pictures } from '../../shared/pictures.js';
import { drawCard, startListening } from '../../shared/listening.js';
import { animals } from './animals.js';
import { MAX_WAGONS, createTrain } from './train.js';

const panel = document.querySelector('#train');
const train = createTrain(panel);

startListening({
  id: 'poslouchej',
  versions: {
    veci: {
      names: Object.keys(pictures),
      spread: 1,
      draw(name) {
        const picture = svg('g');
        picture.innerHTML = pictures[name];
        return [svg('circle', { class: 'glow', r: 56, fill: '#fff6b0' }), picture];
      },
    },
    zvirata: {
      names: Object.keys(animals),
      spread: .3, // kartičky jsou větší, rozházet se dají jen trochu
      draw: (name) => drawCard(`../../shared/obrazky/zvirata/${animals[name]}.webp`),
    },
  },
  firstLength: 1, // první hra začíná zahřívacím kolem, na kterém dítě pochopí pravidla
  maxLength: 9,
  panel,
  maxGoal: MAX_WAGONS,
  show: train.show,
  /** Z vagónku vytrysknou hvězdičky a všechny věci si poskočí. */
  async cheer(streak, { things }) {
    playSound('cheer');
    if (!isCalm()) {
      things.forEach(({ picture }, i) => picture.animate(
        ['none', 'translateY(-26px) scale(1.15) rotate(-10deg)', 'none', 'translateY(-14px) rotate(10deg)', 'none'].map((transform) => ({ transform })),
        { duration: 800, delay: i * 40, easing: 'ease-out' }));
    }
    throwStars(train.center(streak - 1));
    await train.hop(streak - 1);
  },
  levelUp: () => Promise.all([celebrate(), train.depart()]),
  ready: train.arrive,
});
