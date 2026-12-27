// Obrázky společné pro více her, kreslené v souřadnicích -40 až 40.
// Klíč je název, který se zobrazuje čtečkám a který hry umí vyslovit.
export const pictures = {
  slunce: `<g stroke="#ffb400" stroke-width="6" stroke-linecap="round"><path d="M0-37V-30M0 37V30M-37 0H-30M37 0H30M-26-26l5 5M26 26l-5-5M-26 26l5-5M26-26l-5 5"/></g>
    <circle r="23" fill="#ffd54a"/><path d="M-8 5q8 9 16 0M-8-5v1M8-5v1" fill="none" stroke="#4a3a2a" stroke-width="4" stroke-linecap="round"/>`,
  ryba: `<path d="M18 0l19-18v36z" fill="#ff7a2f"/><ellipse cx="-6" rx="29" ry="20" fill="#ff9f43"/>
    <path d="M0-17q9 17 0 34" fill="none" stroke="#fff" stroke-width="6"/><circle cx="-20" cy="-5" r="5" fill="#fff"/><circle cx="-21" cy="-5" r="2.500" fill="#222"/>`,
  kočka: `<path d="M-28-34l4 34h48l4-34-18 13h-20z" fill="#8c7bd8"/><ellipse cy="5" rx="29" ry="26" fill="#8c7bd8"/>
    <circle cx="-11" cy="0" r="5" fill="#fff"/><circle cx="11" cy="0" r="5" fill="#fff"/><circle cx="-11" cy="0" r="2.500"/><circle cx="11" cy="0" r="2.500"/>
    <path d="M-4 9h8l-4 5z" fill="#ff9db5"/><path d="M0 14q-4 7-9 3M0 14q4 7 9 3M-18 11l-18-3M-18 15l-17 4M18 11l18-3M18 15l17 4" fill="none" stroke="#3a3042" stroke-width="2" stroke-linecap="round"/>`,
  kytka: `<path d="M0 5V38M0 28q15-1 18-13-16 0-18 13" fill="#5bb548" stroke="#5bb548" stroke-width="5"/>
    <g fill="#ff6f9c"><circle cy="-26" r="11"/><circle cx="14" cy="-15" r="11"/><circle cx="9" cy="2" r="11"/><circle cx="-9" cy="2" r="11"/><circle cx="-14" cy="-15" r="11"/></g><circle cy="-11" r="10" fill="#ffd54a"/>`,
  auto: `<path d="M-37 14V0l12-4 8-17h27l11 17 16 4v14z" fill="#e8434f"/><path d="M-17-4l5-11h8v11zM2-4v-11h6l7 11z" fill="#d6f1ff"/>
    <g fill="#333"><circle cx="-20" cy="15" r="10"/><circle cx="20" cy="15" r="10"/></g><g fill="#ddd"><circle cx="-20" cy="15" r="4"/><circle cx="20" cy="15" r="4"/></g>`,
  dům: `<rect x="-25" y="-6" width="50" height="40" fill="#ffe0a3"/><path d="M-36-4L0-36 36-4z" fill="#d9534f"/><path d="M-7 34V12H7v22z" fill="#9a6238"/>
    <g fill="#8fd6ff"><rect x="-21" y="3" width="10" height="10"/><rect x="11" y="3" width="10" height="10"/></g>`,
  jablko: `<path d="M0-16C-14-28-34-16-31 6-29 26-14 38 0 31 14 38 29 26 31 6 34-16 14-28 0-16z" fill="#6cc551"/>
    <path d="M0-16q0-12 6-20" fill="none" stroke="#7a4a2a" stroke-width="5" stroke-linecap="round"/><ellipse cx="-17" cy="-4" rx="5" ry="9" fill="#fff" opacity=".5"/>`,
  loď: `<path d="M-2-36V8" stroke="#7a4a2a" stroke-width="5"/><path d="M2-34L30 4H2z" fill="#4db6e8"/><path d="M-6-24V4h-20z" fill="#ffd54a"/>
    <path d="M-35 10h70L23 30h-46z" fill="#9a6238"/><path d="M-38 35q9.500-9 19 0t19 0 19 0 19 0" fill="none" stroke="#2f86c9" stroke-width="5" stroke-linecap="round"/>`,
  míč: `<circle r="31" fill="#fff"/><path d="M0-31A31 31 0 0 1 27-15Q12-8 0 0zM27 15A31 31 0 0 1 0 31V0Q12 8 27 15z" fill="#4db6e8"/>
    <path d="M-27-15A31 31 0 0 0-27 15Q-12 8 0 0-12-8-27-15z" fill="#ff5d73"/><circle r="31" fill="none" stroke="#3a3042" stroke-width="3"/><circle r="6" fill="#ffd54a"/>`,
  hvězda: `<path d="M0-31l9 20 22 3-16 15 4 22-19-11-19 11 4-22-16-15 22-3z" fill="#ffc928" stroke="#ffc928" stroke-width="8" stroke-linejoin="round"/>
    <path d="M-6 6q6 6 12 0M-7-3v1M7-3v1" fill="none" stroke="#4a3a2a" stroke-width="4" stroke-linecap="round"/>`,
  strom: `<path d="M-6 36V4H6V36z" fill="#8a5a34"/><g fill="#4fae4a"><circle cx="-15" cy="-4" r="17"/><circle cx="15" cy="-4" r="17"/><circle cy="-19" r="19"/></g>
    <g fill="#ff5d73"><circle cx="-14" cy="-6" r="4"/><circle cx="12" cy="0" r="4"/><circle cx="3" cy="-22" r="4"/></g>`,
  hrnek: `<path d="M18-10h7a11 11 0 0 1 0 24h-7" fill="none" stroke="#b07be0" stroke-width="7"/><path d="M-27-17h46v36a13 13 0 0 1-13 13h-20a13 13 0 0 1-13-13z" fill="#b07be0"/>
    <circle cx="-4" cy="7" r="9" fill="#fff" opacity=".7"/><path d="M-14-24q-5-6 0-12M4-24q-5-6 0-12" fill="none" stroke="#9aa5b1" stroke-width="4" stroke-linecap="round"/>`,
};
