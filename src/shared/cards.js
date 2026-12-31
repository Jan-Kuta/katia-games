// Kartičky pro třídicí hry. Obrázky jsou v src/shared/obrazky/.
// Název se vyslovuje. want je 4. pád: „Práskni …“, „Příšerka jí …“.
// friend mají lidé: příšerky je nejedí, jen se s nimi kamarádí („… se kamarádí s kluky“).
const files = (folder, items, type = 'webp') => Object.entries(items).map(([name, file]) => ({
  name, src: new URL(`obrazky/${folder}/${file}.${type}`, import.meta.url).href, animal: folder === 'zvirata',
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
    vláček: 'vlacek', puzzle: 'puzzle', xylofon: 'xylofon', kroužky: 'krouzky', vkládačka: 'vkladacka', modelína: 'modelina',
    pokladna: 'pokladna', kuchyňka: 'kuchynka', bábovičky: 'babovicky', 'domeček pro panenky': 'domecek', 'kačenka na provázku': 'kachnicka',
  }) },

  // Doprava se nesmí potkat s hračkami: autíčko a vláček by patřily do obojího.
  doprava: { title: 'Doprava', want: 'auta, vlaky, lodě a letadla', items: files('doprava', {
    auto: 'auto', letadlo: 'letadlo', vlak: 'vlak', autobus: 'autobus', tramvaj: 'tramvaj', traktor: 'traktor', bagr: 'bagr',
    buldozer: 'buldozer', kamion: 'kamion', dodávka: 'dodavka', 'hasičské auto': 'hasici', 'policejní auto': 'policie',
    sanitka: 'sanitka', 'popelářské auto': 'popelari', vrtulník: 'vrtulnik', balón: 'balon', loď: 'lod', plachetnice: 'plachetnice',
    kolo: 'kolo', koloběžka: 'kolobezka',
  }) },
  priroda: { title: 'Příroda', want: 'věci z přírody', items: files('priroda', {
    strom: 'strom', houba: 'houba', list: 'list', šiška: 'siska', kytka: 'kytka', pampeliška: 'pampeliska', smrk: 'jehlicnan',
    keř: 'ker', tráva: 'trava', větev: 'vetev', pařez: 'parez', kameny: 'kameny', mech: 'mech', jeřabiny: 'bobule',
  }) },
  // Nádobí, umývárna, úklid a nábytek se nekombinují s kuchyní, koupelnou ani dalšími pokoji z Domečku.
  nadobi: { title: 'Nádobí', want: 'nádobí', items: files('nadobi', {
    hrnec: 'hrnec', talíř: 'talir', hrnek: 'hrnek', lžíce: 'lzice', vidlička: 'vidlicka', nůž: 'nuz', miska: 'miska',
    sklenice: 'sklenice', pánvička: 'panvicka', džbán: 'dzban', konvice: 'konvice',
  }) },
  umyvarna: { title: 'Umývárna', want: 'věci do umývárny', items: files('umyvarna', {
    kartáček: 'kartacek', mýdlo: 'mydlo', hřeben: 'hreben', 'zubní pasta': 'pasta', šampon: 'sampon', ručník: 'rucnik',
    'kartáč na vlasy': 'kartac', fén: 'fen', kapesníky: 'kapesniky', 'toaletní papír': 'toaletak',
  }) },
  uklid: { title: 'Úklid', want: 'věci na uklízení', items: files('uklid', {
    vysavač: 'vysavac', koště: 'koste', mop: 'mop', 'smetáček a lopatka': 'smetacek', 'robotický vysavač': 'robot',
  }) },
  nabytek: { title: 'Nábytek', want: 'nábytek', items: files('nabytek', {
    postel: 'postel', skříň: 'skrin', stoleček: 'stul', 'jídelní stůl': 'jidelni-stul', polička: 'policka', lampa: 'lampa',
    zrcadlo: 'zrcadlo', věšák: 'vesak', skříňka: 'skrinka', botník: 'botnik',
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
  // Vážka patří i k rybníku, proto se broučci s rybníkem nepotkávají.
  broucci: { title: 'Hmyz', want: 'hmyz', items: files('zvirata', {
    beruška: 'beruska', motýl: 'motyl', včela: 'vcela', mravenec: 'mravenec', kobylka: 'kobylka', moucha: 'moucha',
    housenka: 'housenka', brouk: 'brouk', komár: 'komar', vážka: 'vazka',
  }) },

  // Jen obrázky ze sloves, kde je na první pohled vidět, jestli je to kluk, nebo holka.
  kluk: { title: 'Kluk', want: 'kluky', friend: 'kluky', items: files('slovesa', {
    'kluk, který se směje': 'smeje', 'kluk, který čte': 'cte', 'kluk, který kope do míče': 'mic', 'kluk, který zpívá': 'zpiva',
    'kluk, který si čistí zuby': 'zuby', 'kluk, který pije vodu': 'pije-vodu', 'kluk, který skáče': 'louze', 'kluk, který sedí': 'sedi',
    'kluk, který jí polévku': 'ji-polevku', 'kluk, který sází kytku': 'sazi',
  }) },
  holka: { title: 'Holka', want: 'holky', friend: 'holkami', items: files('slovesa', {
    'holka, která se češe': 'cese', 'holka, která kreslí': 'kresli', 'holka, která jí jablko': 'ji-jablko', 'holka, která si myje ruce': 'myje',
    'holka, která zalévá kytku': 'zaleva', 'holka, která skáče': 'trampolina', 'holka, která objímá medvídka': 'objima',
    'holka, která si zapíná mikinu': 'zapina', 'holka, která staví kostky': 'stavi', 'holka, která utírá stůl': 'utira',
  }) },

  // Pro třídění. Domeček má vlastní kreslenou kuchyň a koupelnu, protože v něm má každá věc své místo.
  kuchyne: { title: 'Kuchyň', want: 'věci do kuchyně', items: [...files('kuchyne', {
    sporák: 'sporak', lednice: 'lednice', dřez: 'drez', topinkovač: 'topinkovac', kávovar: 'kavovar', mixér: 'mixer', myčka: 'mycka',
  }), ...files('nadobi', { hrnec: 'hrnec', pánvička: 'panvicka', talíř: 'talir', vidlička: 'vidlicka', konvice: 'konvice' })] },
  koupelny: { title: 'Koupelna', want: 'věci do koupelny', items: [...files('koupelna', {
    vana: 'vana', sprcha: 'sprcha', umyvadlo: 'umyvadlo', záchod: 'zachod', pračka: 'pracka',
  }), ...files('umyvarna', {
    kartáček: 'kartacek', mýdlo: 'mydlo', hřeben: 'hreben', 'zubní pasta': 'pasta', šampon: 'sampon', fén: 'fen', 'toaletní papír': 'toaletak',
  })] },

  // Tramvaj a vlak jezdí po kolejích, na silnici proto nejsou.
  silnice: { title: 'Silnice', want: 'to, co jezdí po silnici', items: files('doprava', {
    auto: 'auto', autobus: 'autobus', kamion: 'kamion', dodávka: 'dodavka', 'hasičské auto': 'hasici', 'policejní auto': 'policie',
    sanitka: 'sanitka', 'popelářské auto': 'popelari', traktor: 'traktor',
  }) },
  voda: { title: 'Voda', want: 'to, co pluje po vodě', items: files('doprava', { loď: 'lod', plachetnice: 'plachetnice', loďka: 'lodka' }) },
  vzduch: { title: 'Vzduch', want: 'to, co létá ve vzduchu', items: files('doprava', {
    letadlo: 'letadlo', vrtulník: 'vrtulnik', balón: 'balon', padák: 'padak', 'malé letadlo': 'letadylko',
  }) },

  venku: { title: 'Venku', want: 'to, co je venku', items: files('venku', {
    skluzavka: 'skluzavka', pískoviště: 'piskoviste', houpačka: 'houpacka', lavička: 'lavicka', fontána: 'fontana', plot: 'plot',
    popelnice: 'popelnice', semafor: 'semafor', krmítko: 'krmitko',
  }).concat(files('priroda', { strom: 'strom' })) },
  doma: { title: 'Doma', want: 'to, co je doma', items: files('nabytek', {
    postel: 'postel', gauč: 'gauc', televize: 'televize', lampa: 'lampa', skříň: 'skrin', zrcadlo: 'zrcadlo', věšák: 'vesak',
  }).concat(files('koupelna', { vana: 'vana', pračka: 'pracka' }), files('kuchyne', { lednice: 'lednice', sporák: 'sporak' })) },

  // Barvy z různých kategorií, první je vždy kostka. Jen věci, které mají opravdu jednu barvu.
  // Zvířátka jsou na konci, příšerky je vynechají, takže musí zbýt aspoň tři jiné věci.
  cervena: { title: 'Červená', want: 'červené věci', items: [...files('barvy', { 'červená kostka': 'cervena', 'vlčí mák': 'mak', stopka: 'stopka' }),
    ...files('jidlo', { rajče: 'rajce', jahoda: 'jahoda' }), ...files('doprava', { 'hasičské auto': 'hasici' }), ...files('zvirata', { beruška: 'beruska' })] },
  modra: { title: 'Modrá', want: 'modré věci', items: [...files('barvy', { 'modrá kostka': 'modra', kšiltovka: 'ksiltovka', 'světle modrá kostka': 'svetle-modra' }),
    ...files('doprava', { odrážedlo: 'odrazedlo' }), ...files('zvirata', { velryba: 'velryba', vážka: 'vazka' })] },
  zluta: { title: 'Žlutá', want: 'žluté věci', items: [...files('barvy', { 'žlutá kostka': 'zluta' }), ...files('jidlo', { banán: 'banan', kukuřice: 'kukurice' }),
    ...files('priroda', { pampeliška: 'pampeliska' }), ...files('doprava', { sanitka: 'sanitka' }), ...files('hracky', { 'kačenka na provázku': 'kachnicka' })] },
  zelena: { title: 'Zelená', want: 'zelené věci', items: [...files('barvy', { 'zelená kostka': 'zelena' }), ...files('jidlo', { okurka: 'okurka', hrášek: 'hrasek', brokolice: 'brokolice' }),
    ...files('doprava', { autobus: 'autobus', auto: 'auto' }), ...files('priroda', { smrk: 'jehlicnan' }), ...files('venku', { konvička: 'konvicka' }),
    ...files('zvirata', { žába: 'zaba', kobylka: 'kobylka', krokodýl: 'krokodyl' })] },
  oranzova: { title: 'Oranžová', want: 'oranžové věci', items: [...files('barvy', { 'oranžová kostka': 'oranzova' }), ...files('jidlo', { mrkev: 'mrkev', pomeranč: 'pomeranc', dýně: 'dyne' }),
    ...files('doprava', { 'popelářské auto': 'popelari', vrtulník: 'vrtulnik' }), ...files('zvirata', { liška: 'liska', krab: 'krab' })] },
  fialova: { title: 'Fialová', want: 'fialové věci', items: [...files('barvy', { 'fialová kostka': 'fialova', zvonky: 'zvonky' }), ...files('jidlo', { lilek: 'lilek', 'hroznové víno': 'hrozny' })] },
  hneda: { title: 'Hnědá', want: 'hnědé věci', items: [...files('barvy', { 'hnědá kostka': 'hneda' }), ...files('priroda', { šiška: 'siska' }), ...files('nabytek', { skříňka: 'skrinka' }),
    ...files('jidlo', { chleba: 'chleba' }), ...files('zvirata', { medvěd: 'medved', kůň: 'kun' })] },
};

// Dvojice společné pro Vláčky, Práskání a Příšerky. Podobné barvy (červená a oranžová, žlutá a oranžová,
// modrá a fialová, hnědá a oranžová) se spolu nepotkávají.
export const COMMON_SETS = [['kluk', 'holka'], ['venku', 'doma'], ['kuchyne', 'koupelny'], ['silnice', 'voda'], ['silnice', 'vzduch'], ['vzduch', 'voda'],
  ['cervena', 'modra'], ['zluta', 'zelena'], ['oranzova', 'fialova'], ['cervena', 'zelena'], ['zluta', 'modra'], ['hneda', 'zelena']];

/** Barvy na volný výběr a dvojice, které jsou si moc podobné, aby se hrály spolu. */
export const COLOR_CHOICE = {
  title: 'Vyber dvě barvy',
  ids: ['cervena', 'oranzova', 'zluta', 'zelena', 'modra', 'fialova', 'hneda'],
  clashes: [['cervena', 'oranzova'], ['zluta', 'oranzova'], ['modra', 'fialova'], ['hneda', 'oranzova']],
};

for (const [id, category] of Object.entries(categories)) {
  for (const item of category.items) item.category = id;
}
