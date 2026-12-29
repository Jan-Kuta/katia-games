// Slova rozdělená na slabiky, s obrázky ze src/shared/obrazky/. Dvojznačná slova (jablko) tu nejsou.
const LIST = {
  zvirata: `pes pes, slon slon, lev lev, hroch hroch, krab krab, kůň kun, myš mys, had had, čáp cap, šnek snek,
    del-fín delfin, ho-lub holub, je-len jelen, je-žek jezek, kach-na kachna, koč-ka kocka, ko-hout kohout, ko-za koza,
    krá-lík kralik, krá-va krava, liš-ka liska, med-věd medved, mo-týl motyl, mou-cha moucha, o-sel osel, ov-ce ovce,
    pra-se prase, ry-ba ryba, so-va sova, váž-ka vazka, vče-la vcela, vrá-na vrana, žel-va zelva, hu-sa husa, la-buť labut,
    be-ruš-ka beruska, je-ze-vec jezevec, ko-byl-ka kobylka, kro-ko-dýl krokodyl, me-dú-za meduza, mra-ve-nec mravenec,
    o-pi-ce opice, pa-pou-šek papousek, sle-pi-ce slepice, vel-ry-ba velryba, ve-ver-ka veverka, vlaš-tov-ka vlastovka,
    ži-ra-fa zirafa, cho-bot-ni-ce chobotnice, no-so-ro-žec nosorozec, su-ri-ka-ta surikata`,
  jidlo: `džus dzus, čaj caj, sýr syr, dort dort, ba-nán banan, hruš-ka hruska, mr-kev mrkev, raj-če rajce, sa-lát salat,
    kvě-ták kvetak, dý-ně dyne, čes-nek cesnek, hrá-šek hrasek, na-nuk nanuk, chle-ba chleba, hous-ky housky, roh-lík rohlik,
    sa-lám salam, ku-ře kure, vo-da voda, mlé-ko mleko, ja-ho-da jahoda, po-me-ranč pomeranc, ma-li-na malina,
    a-na-nas ananas, o-kur-ka okurka, pap-ri-ka paprika, ci-bu-le cibule, zmrz-li-na zmrzlina, lí-zát-ko lizatko,
    va-jíč-ko vajicko, špa-ge-ty spagety, hra-nol-ky hranolky, po-lév-ka polevka, man-da-rin-ka mandarinka,
    bro-ko-li-ce brokolice, ku-ku-ři-ce kukurice`,
  hracky: `míč mic, kost-ky kostky, ply-šák plysak, au-tíč-ko auto, bu-bí-nek bubinek, pa-nen-ka panenka, trum-pe-ta trumpeta`,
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
