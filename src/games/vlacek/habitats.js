// Krajiny, kde zvířátka bydlí. Stejný obrázek je na vagónku i na konci cesty.
import { svg } from '../../shared/game.js';

const pine = (x, y, s, c = '#3f8f4a') => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-6 0h12v20H-6z" fill="#8a5a32"/><path d="M0-90L30-40H14L38-4H-38L-14-40H-30z" fill="${c}"/></g>`;
const cloud = (x, y, s) => `<path transform="translate(${x} ${y}) scale(${s})" d="M-50 25a25 25 0 0 1 0-50 36 36 0 0 1 66-12 30 30 0 0 1 36 12 25 25 0 0 1 0 50z" fill="#fff"/>`;
const flower = (x, y, s, c) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 0v80" stroke="#4f8f3b" stroke-width="6"/><g fill="${c}"><circle cy="-17" r="13"/><circle cx="16" cy="-5" r="13"/><circle cx="10" cy="14" r="13"/><circle cx="-10" cy="14" r="13"/><circle cx="-16" cy="-5" r="13"/></g><circle r="10" fill="#ffd54a"/></g>`;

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
};

export function habitat(id, box, align = 'xMidYMid') {
  const picture = svg('svg', { ...box, viewBox: '0 0 400 300', preserveAspectRatio: `${align} slice` });
  picture.innerHTML = PICTURES[id];
  return picture;
}
