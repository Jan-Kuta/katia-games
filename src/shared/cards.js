// Kartičky pro třídicí hry. Obrázky jsou v src/shared/obrazky/.
// Název se vyslovuje. want je 4. pád: „Práskni …“, „Příšerka jí …“.
const files = (folder, items, type = 'webp') => Object.entries(items).map(([name, file]) => ({
  name, src: new URL(`obrazky/${folder}/${file}.${type}`, import.meta.url).href,
}));

export const categories = {
  ovoce: { title: 'Ovoce', want: 'ovoce', items: files('jidlo', {
    banán: 'banan', jablko: 'jablko', hruška: 'hruska', jahoda: 'jahoda', pomeranč: 'pomeranc',
    mandarinka: 'mandarinka', 'hroznové víno': 'hrozny', malina: 'malina', kiwi: 'kiwi', ananas: 'ananas',
  }) },
  zelenina: { title: 'Zelenina', want: 'zeleninu', items: files('jidlo', {
    mrkev: 'mrkev', rajče: 'rajce', okurka: 'okurka', paprika: 'paprika', ředkvičky: 'redkvicky', salát: 'salat',
    brokolice: 'brokolice', květák: 'kvetak', cuketa: 'cuketa', lilek: 'lilek', dýně: 'dyne', cibule: 'cibule',
    česnek: 'cesnek', brambory: 'brambory', celer: 'celer', řepa: 'repa', kukuřice: 'kukurice', hrášek: 'hrasek',
  }) },
  sladkosti: { title: 'Sladkosti', want: 'sladkosti', items: files('jidlo', {
    zmrzlina: 'zmrzlina', bonbóny: 'bonbony', dort: 'dort', lízátko: 'lizatko', nanuk: 'nanuk',
  }) },
  jidlo: { title: 'Jídlo', want: 'jídlo', items: files('jidlo', {
    chleba: 'chleba', housky: 'housky', rohlík: 'rohlik', vajíčko: 'vajicko', salám: 'salam', sýr: 'syr',
    špagety: 'spagety', kuře: 'kure', hranolky: 'hranolky', 'párek v rohlíku': 'parek', polévka: 'polevka',
  }) },
  piti: { title: 'Pití', want: 'pití', items: files('jidlo', {
    voda: 'voda', mléko: 'mleko', kakao: 'kakao', džus: 'dzus', čaj: 'caj',
  }) },
  hracky: { title: 'Hračky', want: 'hračky', items: files('hracky', {
    autíčko: 'auto', bubínek: 'bubinek', kostky: 'kostky', míč: 'mic', panenka: 'panenka', trumpeta: 'trumpeta', plyšák: 'plysak',
  }) },

  kuchyn: { title: 'Kuchyň', want: 'věci do kuchyně', items: files('domov', {
    lednice: 'lednice', hrnec: 'hrnec', hrnek: 'hrnek', toustovač: 'toustovac',
  }, 'svg') },
  koupelna: { title: 'Koupelna', want: 'věci do koupelny', items: files('domov', {
    vana: 'vana', kartáček: 'kartacek', ručník: 'rucnik', kachnička: 'kachnicka',
  }, 'svg') },
  loznice: { title: 'Ložnice', want: 'věci do ložnice', items: files('domov', {
    postel: 'postel', budík: 'budik', medvídek: 'medvidek', pyžamo: 'pyzamo',
  }, 'svg') },
  obyvak: { title: 'Obývák', want: 'věci do obýváku', items: files('domov', {
    televize: 'televize', gauč: 'gauc', knihovna: 'knihovna', kytara: 'kytara',
  }, 'svg') },

  les: { title: 'Les', want: 'zvířátka z lesa', items: files('zvirata', {
    jelen: 'jelen', liška: 'liska', medvěd: 'medved', vlk: 'vlk', veverka: 'veverka', jezevec: 'jezevec',
    ježek: 'jezek', sova: 'sova', 'divoké prase': 'divocak',
  }) },
  farma: { title: 'Farma', want: 'zvířátka z farmy', items: files('zvirata', {
    kráva: 'krava', koza: 'koza', ovce: 'ovce', kůň: 'kun', prase: 'prase', kohout: 'kohout', slepice: 'slepice',
    králík: 'kralik', osel: 'osel', husa: 'husa',
  }) },
  more: { title: 'Moře', want: 'zvířátka z moře', items: files('zvirata', {
    medúza: 'meduza', chobotnice: 'chobotnice', delfín: 'delfin', velryba: 'velryba', krab: 'krab', humr: 'humr',
    hvězdice: 'hvezdice', 'mořský koník': 'morsky-konik', želva: 'zelva',
  }) },
  savana: { title: 'Savana', want: 'zvířátka ze savany', items: files('zvirata', {
    slon: 'slon', lev: 'lev', žirafa: 'zirafa', nosorožec: 'nosorozec', surikata: 'surikata', hroch: 'hroch',
  }) },
  // Rybník se nesmí potkat s mořem, farmou ani ptáky: ryba, kachna a čáp by patřily do obojího.
  rybnik: { title: 'Rybník', want: 'zvířátka od rybníka', items: files('zvirata', {
    kachna: 'kachna', labuť: 'labut', čáp: 'cap', vážka: 'vazka', vydra: 'vydra', ryba: 'ryba',
  }) },
  ptaci: { title: 'Ptáci', want: 'ptáčky', items: files('zvirata', {
    vrabec: 'vrabec', vrána: 'vrana', strakapoud: 'strakapoud', vlaštovka: 'vlastovka', papoušek: 'papousek', holub: 'holub',
  }) },
};
for (const [id, category] of Object.entries(categories)) {
  for (const item of category.items) item.category = id;
}
