// Věty k obrázkům: soubor v src/shared/obrazky/slovesa/ a věta. Spojovník dělí slabiky posledního
// slova pro nápovědu. Věty o třech slovech se používají i v úrovni „Celá věta“.
import { picture } from '../../shared/words.js';

export const sentences = Object.entries({
  cte: 'Kluk čte kni-hu', stavi: 'Holka staví kost-ky', 'ji-jablko': 'Holka jí jabl-ko', 'ji-polevku': 'Kluk jí po-lév-ku',
  kresli: 'Holka kreslí ob-rá-zek', myje: 'Holka myje ru-ce', ridi: 'Pán řídí au-to', 'pije-vodu': 'Kluk pije vo-du',
  'pije-mleko': 'Miminko pije mlé-ko', pere: 'Paní pere prád-lo', vesi: 'Holka věší bun-du', uklizi: 'Kluk uklízí hrač-ky',
  kraji: 'Pán krájí bram-bo-ry', loupe: 'Holka loupe ba-nán', krmi: 'Maminka krmí mi-min-ko', pece: 'Pán peče ko-láč',
  zaleva: 'Holka zalévá kyt-ku', sazi: 'Kluk sází kyt-ku', otevira: 'Pán otevírá dve-ře', objima: 'Holka objímá med-víd-ka',
  utira: 'Holka utírá stůl', nadobi: 'Maminka uklízí ná-do-bí', zapina: 'Holka zapíná mi-ki-nu', cese: 'Holka češe vla-sy',
  jazyk: 'Kluk ukazuje ja-zyk', vari: 'Pán vaří o-běd',
  zuby: 'Kluk si čistí zu-by', kolo: 'Kluk jede na ko-le', kolobezka: 'Holka jede na ko-lo-běž-ce', mic: 'Kluk kope do mí-če',
  louze: 'Kluk skáče do lou-že', trampolina: 'Holka skáče na tram-po-lí-ně',
}).map(([file, text]) => ({
  words: text.replaceAll('-', '').split(' '),
  syllables: text.split(' ').at(-1).split('-'),
  src: picture(`slovesa/${file}.webp`),
}));
