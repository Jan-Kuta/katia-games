// Pokoje v domečku, každý 200 × 150. spots = kam která věc patří: [x, y, velikost], v pořadí vykreslení.
const tiles = Array.from({ length: 11 }, (_, i) => `M${i * 20} 0V122`).join('') + Array.from({ length: 6 }, (_, i) => `M0 ${i * 20 + 14}H200`).join('');
const windowPane = (x, y) => `<rect x="${x}" y="${y}" width="40" height="36" rx="3" fill="#aee3ff" stroke="#fff" stroke-width="4"/><path d="M${x + 20} ${y}v36M${x} ${y + 18}h40" stroke="#fff" stroke-width="3"/>`;

export const rooms = {
  kuchyn: {
    wall: '#ffe9b8', floor: '#d9975f',
    picture: `${windowPane(108, 18)}<path d="M80 90h116v36H80z" fill="#f7f2ea"/><path d="M76 84h124v8H76z" fill="#b98252"/><path d="M82 96h32v28H82zM156 96h36v28h-36z" fill="#e6dccb"/>
      <rect x="118" y="96" width="34" height="28" rx="3" fill="#5b6470"/><rect x="123" y="104" width="24" height="15" rx="2" fill="#2f3540"/><path d="M98 104v6M174 104v6" stroke="#b98252" stroke-width="4" stroke-linecap="round"/>`,
    spots: { lednice: [38, 84, 88], hrnec: [100, 70, 34], hrnek: [136, 74, 23], toustovač: [172, 71, 32] },
  },
  koupelna: {
    wall: '#bfe9ee', floor: '#7fb6c4',
    picture: `<path d="${tiles}" stroke="#fff" stroke-opacity=".55" stroke-width="1.500"/><rect x="138" y="22" width="40" height="42" rx="20" fill="#e9fbff" stroke="#fff" stroke-width="5"/>
      <path d="M128 88h60q-4 22-22 22h-16q-18 0-22-22z" fill="#fff" stroke="#a9bfcc" stroke-width="2"/><path d="M152 108h12v20h-12z" fill="#fff" stroke="#a9bfcc" stroke-width="2"/><path d="M150 88V76h12" fill="none" stroke="#8d9ba6" stroke-width="4" stroke-linecap="round"/>`,
    spots: { ručník: [106, 48, 42], vana: [56, 96, 80], kachnička: [72, 74, 25], kartáček: [177, 76, 27] },
  },
  loznice: {
    wall: '#e3d3ff', floor: '#b48bd0',
    picture: `${windowPane(20, 18)}<path d="M34 24a9 9 0 1 0 10 12 10 10 0 0 1-10-12z" fill="#ffe37a"/><ellipse cx="96" cy="134" rx="64" ry="9" fill="#ff9ebd"/>
      <path d="M126 92h34v36h-34z" fill="#b98252"/><path d="M122 88h42v7h-42z" fill="#99673c"/><circle cx="143" cy="110" r="3" fill="#ffe08a"/><path d="M160 26h34" stroke="#99673c" stroke-width="5" stroke-linecap="round"/><path d="M177 28v6" stroke="#8d9ba6" stroke-width="3"/>`,
    spots: { postel: [62, 92, 96], medvídek: [78, 74, 36], budík: [143, 74, 30], pyžamo: [177, 52, 38] },
  },
  obyvak: {
    wall: '#ffd0bd', floor: '#c98f62',
    picture: `<ellipse cx="124" cy="136" rx="66" ry="9" fill="#8fd9ff"/><path d="M8 98h62v8H8z" fill="#99673c"/><path d="M14 104v24M64 104v24" stroke="#99673c" stroke-width="6"/>
      <rect x="20" y="16" width="34" height="26" rx="2" fill="#fff" stroke="#e0a93b" stroke-width="4"/><path d="M24 38l9-12 7 8 5-5 6 9z" fill="#6cc551"/>`,
    spots: { televize: [39, 74, 54], knihovna: [116, 64, 76], gauč: [122, 101, 66], kytara: [180, 98, 56] },
  },
};
