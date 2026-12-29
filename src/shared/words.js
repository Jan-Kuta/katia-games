// Slova rozdělená na slabiky, s obrázky ze src/shared/obrazky/. Dvojznačná slova (jablko) tu nejsou.
const LIST = {
  zvirata: `pes pes, slon slon, lev lev, hroch hroch, krab krab, kůň kun, myš mys, had had, čáp cap, šnek snek,
    del-fín delfin, ho-lub holub, je-len jelen, je-žek jezek, kach-na kachna, koč-ka kocka, ko-hout kohout, ko-za koza,
    krá-lík kralik, krá-va krava, liš-ka liska, med-věd medved, mo-týl motyl, mou-cha moucha, o-sel osel, ov-ce ovce,
    pra-se prase, ry-ba ryba, so-va sova, váž-ka vazka, vče-la vcela, vrá-na vrana, žel-va zelva, hu-sa husa, la-buť labut,
    be-ruš-ka beruska, je-ze-vec jezevec, ko-byl-ka kobylka, kro-ko-dýl krokodyl, me-dú-za meduza, mra-ve-nec mravenec,
    o-pi-ce opice, pa-pou-šek papousek, sle-pi-ce slepice, vel-ry-ba velryba, ve-ver-ka veverka, vlaš-tov-ka vlastovka,
    ži-ra-fa zirafa, cho-bot-ni-ce chobotnice, no-so-ro-žec nosorozec, su-ri-ka-ta surikata, brouk brouk, ko-már komar, hou-sen-ka housenka`,
  jidlo: `džus dzus, čaj caj, sýr syr, dort dort, ba-nán banan, hruš-ka hruska, mr-kev mrkev, raj-če rajce, sa-lát salat,
    kvě-ták kvetak, dý-ně dyne, čes-nek cesnek, hrá-šek hrasek, na-nuk nanuk, chle-ba chleba, hous-ky housky, roh-lík rohlik,
    sa-lám salam, ku-ře kure, vo-da voda, mlé-ko mleko, ja-ho-da jahoda, po-me-ranč pomeranc, ma-li-na malina,
    a-na-nas ananas, o-kur-ka okurka, pap-ri-ka paprika, ci-bu-le cibule, zmrz-li-na zmrzlina, lí-zát-ko lizatko,
    va-jíč-ko vajicko, špa-ge-ty spagety, hra-nol-ky hranolky, po-lév-ka polevka, man-da-rin-ka mandarinka,
    bro-ko-li-ce brokolice, ku-ku-ři-ce kukurice`,
  hracky: `míč mic, kost-ky kostky, ply-šák plysak, au-tíč-ko auto, bu-bí-nek bubinek, pa-nen-ka panenka, trum-pe-ta trumpeta, vlá-ček vlacek, xy-lo-fon xylofon,
    mo-de-lí-na modelina`,
  doprava: `vlak vlak, loď lod, ko-lo kolo, trak-tor traktor, tram-vaj tramvaj, au-to-bus autobus, le-tad-lo letadlo, sa-nit-ka sanitka,
    ka-mi-on kamion, vr-tul-ník vrtulnik, bul-do-zer buldozer, ko-lo-běž-ka kolobezka, pla-chet-ni-ce plachetnice`,
  priroda: `strom strom, list list, keř ker, mech mech, hou-ba houba, šiš-ka siska, kyt-ka kytka, trá-va trava, vě-tev vetev,
    pa-řez parez, ka-me-ny kameny, pam-pe-liš-ka pampeliska`,
  nadobi: `nůž nuz, džbán dzban, hr-nec hrnec, hr-nek hrnek, ta-líř talir, lží-ce lzice, mis-ka miska, vid-lič-ka vidlicka,
    pán-vič-ka panvicka, skle-ni-ce sklenice, kon-vi-ce konvice`,
  umyvarna: `fén fen, mýd-lo mydlo, hře-ben hreben, šam-pon sampon, kar-tá-ček kartacek, ka-pes-ní-ky kapesniky`,
  uklid: `mop mop, koš-tě koste, vy-sa-vač vysavac`,
  nabytek: `skříň skrin, lam-pa lampa, vě-šák vesak, bot-ník botnik, po-lič-ka policka`,
  'domov.svg': `gauč gauc, pos-tel postel, bu-dík budik, ruč-ník rucnik, led-ni-ce lednice, ky-ta-ra kytara, py-ža-mo pyzamo,
    te-le-vi-ze televize`,
};

export const picture = (path) => new URL(`obrazky/${path}`, import.meta.url).href;

export const words = Object.entries(LIST).flatMap(([group, text]) => {
  const [folder, type = 'webp'] = group.split('.');
  return text.split(',').map((entry) => {
    const [split, file] = entry.trim().split(' ');
    return { name: split.replaceAll('-', ''), syllables: split.split('-'), src: picture(`${folder}/${file}.${type}`) };
  });
});
