// Skupiny her na rozcestníku, v tomto pořadí. Hra se zařadí přes "group" v game.json.
// Soubor čte i build (scripts/catalog.mjs), proto tu nesmí být nic z prohlížeče.
export const FAVORITES = 'oblibene'; // plní se hvězdičkou, v game.json se neuvádí

export const groups = {
  [FAVORITES]: { title: 'Oblíbené', color: '#fff3c4', icon: '<path d="M12 3l2.7 5.8 6.3.8-4.6 4.4 1.2 6.2L12 17.2 6.4 20.2l1.2-6.2L3 9.6l6.3-.8z" fill="#ffc928"/>' },
  trideni: { title: 'Třídění a barvy', color: '#ffe3e8', icon: '<circle cx="7" cy="7" r="4" fill="#ff5d73"/><path d="M13 3h8v8h-8z" fill="#4db6e8"/><path d="M7 13l5 8H2z" fill="#ffd54a"/><circle cx="17" cy="17" r="4" fill="#6cc551"/>' },
  pamet: { title: 'Paměť', color: '#e6defc', icon: '<rect x="2" y="6" width="11" height="14" rx="2" fill="#b07be0" transform="rotate(-8 7 13)"/><rect x="11" y="5" width="11" height="14" rx="2" fill="#fff"/><path d="M16.5 15l-3-3a1.7 1.7 0 0 1 3-1.5 1.7 1.7 0 0 1 3 1.5z" fill="#ff5d73"/>' },
  rec: { title: 'Řeč', color: '#d8effc', icon: '<path d="M12 3c6 0 10 3 10 7.5S18 18 12 18l-6 4 1-5C4 16 2 13.5 2 10.5 2 6 6 3 12 3z" fill="#fff"/><path d="M7 10.5h.01M12 10.5h.01M17 10.5h.01" stroke-width="3"/>' },
  pohyb: { title: 'Pohyb', color: '#ffe6cc', icon: '<circle cx="12" cy="4.5" r="2.5" fill="#ff9f43"/><path d="M4 7l8 3 8-3M12 10v5M12 15l-5 7M12 15l5 7" fill="none" stroke-width="2.5"/>' },
};
