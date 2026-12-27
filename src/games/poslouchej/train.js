// Vláček z token boardu: za každý úspěch se připojí jeden vagónek se zvířátkem.
export const MAX_WAGONS = 8;

export function createTrain(element) {
  const row = document.createElement('div');
  row.className = 'row';
  element.append(row);

  const picture = (name) => {
    const image = document.createElement('img');
    image.src = `vlacek/${name}.webp`;
    image.alt = '';
    image.draggable = false;
    return image;
  };
  const wagons = Array.from({ length: MAX_WAGONS }, (_, i) => picture(`vagonek-${i + 1}`));
  row.append(picture('masinka'), ...wagons);

  return {
    /** Ukáže vlak s celkovým počtem vagónků, z nichž prvních pár je už obsazených. */
    show(full, total) {
      wagons.forEach((wagon, i) => {
        wagon.hidden = i >= total;
        wagon.classList.toggle('full', i < full);
      });
      element.setAttribute('aria-label', `Vláček: ${full} z ${total}`);
    },
    /** Nadskočení právě připojeného vagónku. */
    hop(index) {
      return wagons[index].animate([
        { transform: 'none' }, { transform: 'translateY(-35%) scale(1.15)' },
        { transform: 'none' }, { transform: 'translateY(-10%)' }, { transform: 'none' },
      ], { duration: 700, easing: 'ease-out' }).finished;
    },
    /** Plný vlak odjede doleva. Zpátky ho vrátí arrive(). */
    depart() {
      return row.animate([{ transform: 'none' }, { transform: 'translateX(-110vw)' }],
        { duration: 1800, easing: 'ease-in', fill: 'forwards' }).finished;
    },
    arrive() {
      row.getAnimations().forEach((animation) => animation.cancel());
      return row.animate([{ transform: 'translateX(110vw)' }, { transform: 'none' }],
        { duration: 900, easing: 'ease-out' }).finished;
    },
  };
}
