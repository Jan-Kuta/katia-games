// Scény, předměty a místa. Souřadnice míst odpovídají obrázku scény (šířka 1200).
//
// Předmět: kdo/co (je), koho/co (dej), slovesný tvar a šířka ve scéně.
// Vysoké předměty (tall) se jako jediné dávají za něco, nízké by nebylo vidět.
// Místo: předložka, kam (dej…), kde (je…) a jedno nebo více stanovišť:
//   area  kam smí dítě předmět pustit [x1, y1, x2, y2]
//   base  bod, na kterém bude předmět stát
//   clip  viditelná oblast, když předmět něco zakrývá (v koši, za kládou)
//   max   největší rozměr předmětu, když je místa málo
// Scéna může mít extra: SVG dokreslené do obrázku (třeba polička pod věc vedle hodin).

const item = (file, who, whom, size = 100, verb = 'je') => ({ file, who, whom, size, verb });
const spot = (area, base, extra = {}) => ({ area, base, ...extra });
const place = (preposition, where, at, ...spots) => ({ preposition, where, at, spots });

export const scenes = {
  pokoj: {
    title: 'Pokoj',
    width: 1200,
    height: 800,
    extra: '<path d="M590 297v14M638 297v14" stroke="#c79a63" stroke-width="6"/><path d="M578 288h70v10h-70z" fill="#e2bb86"/><path d="M578 296h70v3h-70z" fill="#c79a63"/>',
    items: [
      item('auto', 'autíčko', 'autíčko'),
      item('mic', 'míč', 'míč', 80),
      item('knizka', 'knížka', 'knížku', 90),
      item('kocka', 'kočka', 'kočku', 120),
      item('panenka', 'panenka', 'panenku', 105),
      item('kralicek', 'králíček', 'králíčka', 105),
      item('susenka', 'sušenka', 'sušenku', 80),
      item('bubinek', 'bubínek', 'bubínek'),
      item('morce', 'morče', 'morče', 90),
      item('kostky', 'kostky', 'kostky', 95, 'jsou'),
    ],
    places: [
      place('na', 'na postel', 'na posteli', spot([80, 450, 345, 650], [262, 605])),
      place('na', 'na stůl', 'na stole', spot([360, 380, 680, 510], [425, 494])),
      place('na', 'na židli', 'na židli', spot([460, 480, 585, 605], [518, 588], { max: 82 })),
      place('na', 'na poličku', 'na poličce', spot([225, 170, 565, 285], [298, 277], { max: 90 }), spot([575, 215, 650, 300], [613, 289], { max: 66 })),
      place('na', 'na koberec', 'na koberci', spot([270, 685, 1030, 800], [640, 780])),
      place('na', 'na skříň', 'na skříni', spot([980, 10, 1200, 150], [1125, 119])),
      place('na', 'na krabici', 'na krabici', spot([770, 0, 915, 115], [843, 99], { max: 86 })),
      place('pod', 'pod stůl', 'pod stolem', spot([365, 530, 670, 675], [425, 660], { max: 84 })),
      place('pod', 'pod židli', 'pod židlí', spot([455, 600, 590, 695], [518, 668], { max: 62 })),
      place('pod', 'pod postel', 'pod postelí',
        spot([190, 610, 360, 790], [280, 716], { clip: [[208, 684], [346, 612], [420, 612], [420, 800], [208, 800]] })),
      place('pod', 'pod obraz', 'pod obrazem', spot([255, 185, 370, 290], [313, 277], { max: 78 })),
      place('pod', 'pod okno', 'pod oknem', spot([10, 425, 145, 565], [88, 548], { max: 88 })),
      place('do', 'do koše', 'v koši',
        spot([680, 520, 768, 660], [724, 636], { max: 84, clip: [[600, 400], [850, 400], [850, 592], [600, 592]] })),
      place('do', 'do knihovny', 'v knihovně', spot([785, 165, 970, 555], [870, 546], { max: 88 })),
      place('do', 'do šuplíku', 'v šuplíku',
        spot([965, 540, 1085, 695], [1026, 646], { max: 74, clip: [[940, 480], [1110, 480], [1110, 621], [1034, 616], [975, 584], [940, 565]] })),
      place('vedle', 'vedle koše', 'vedle koše',
        spot([610, 580, 700, 730], [652, 700], { max: 84 }), spot([745, 580, 840, 730], [797, 700], { max: 84 })),
      place('vedle', 'vedle lampy', 'vedle lampy', spot([500, 370, 700, 505], [560, 494], { max: 84 })),
      place('vedle', 'vedle kytky', 'vedle kytky', spot([1020, 600, 1170, 800], [1096, 752], { max: 95 })),
      place('vedle', 'vedle židle', 'vedle židle',
        spot([580, 590, 685, 725], [628, 690], { max: 84 }), spot([375, 590, 462, 725], [418, 690], { max: 80 })),
      place('vedle', 'vedle postele', 'vedle postele', spot([215, 650, 440, 800], [305, 770], { max: 95 })),
      place('vedle', 'vedle knížek na poličce', 'vedle knížek na poličce',
        spot([225, 180, 362, 290], [318, 277], { max: 80 }), spot([497, 180, 570, 290], [528, 277], { max: 56 })),
      place('vedle', 'vedle skříně', 'vedle skříně',
        spot([880, 600, 995, 770], [932, 716], { max: 84 }), spot([1070, 600, 1200, 800], [1106, 766], { max: 90 })),
      place('vedle', 'vedle hodin', 'vedle hodin', spot([570, 190, 655, 310], [613, 289], { max: 66 })),
      place('vedle', 'vedle krabice', 'vedle krabice', spot([893, 60, 990, 175], [934, 160], { max: 70 })),
      place('mezi', 'mezi postel a stůl', 'mezi postelí a stolem', spot([285, 580, 440, 750], [358, 712], { max: 84 })),
      place('před', 'před skříň', 'před skříní', spot([930, 600, 1140, 800], [1010, 760])),
      place('před', 'před knihovnu', 'před knihovnou', spot([770, 600, 985, 780], [875, 735])),
      place('před', 'před stůl', 'před stolem',
        spot([360, 655, 480, 800], [418, 742]), spot([570, 655, 690, 800], [628, 742])),
      place('před', 'před židli', 'před židlí', spot([435, 660, 615, 800], [522, 762])),
      place('před', 'před postel', 'před postelí', spot([0, 680, 240, 800], [104, 795], { max: 92 })),
      place('před', 'před koš', 'před košem', spot([665, 630, 785, 790], [724, 738], { max: 88 })),
    ],
  },
  les: {
    title: 'Les',
    width: 1200,
    height: 789,
    items: [
      item('houba', 'houba', 'houbu', 95),
      item('siska', 'šiška', 'šišku', 85),
      item('jezek', 'ježek', 'ježka', 105),
      item('snek', 'šnek', 'šneka', 100),
      item('veverka', 'veverka', 'veverku', 125),
      item('myska', 'myška', 'myšku', 95),
      item('ptacek', 'ptáček', 'ptáčka', 115),
      item('list', 'list', 'list', 90),
      item('konev', 'konev', 'konev', 115),
      item('batoh', 'batoh', 'batoh', 120),
      item('trumpeta', 'trumpeta', 'trumpetu', 105),
    ],
    tall: ['houba', 'siska', 'jezek', 'veverka', 'konev', 'batoh'],
    places: [
      place('na', 'na větev', 'na větvi', spot([90, 120, 480, 290], [205, 242])),
      place('na', 'na kládu', 'na kládě', spot([240, 380, 690, 530], [420, 490])),
      place('na', 'na pařez', 'na pařezu', spot([130, 510, 310, 650], [217, 622])),
      place('na', 'na kámen', 'na kameni',
        spot([895, 480, 1080, 655], [985, 594]), spot([1060, 620, 1160, 735], [1106, 688], { max: 75 })),
      place('na', 'na strom', 'na stromě', spot([525, 0, 1200, 330], [962, 306])),
      place('na', 'na cestu', 'na cestě', spot([380, 600, 880, 789], [600, 730])),
      place('pod', 'pod kládu', 'pod kládou', spot([290, 520, 520, 630], [398, 604], { max: 66 })),
      place('pod', 'pod strom', 'pod stromem',
        spot([700, 400, 925, 600], [800, 582]), spot([985, 400, 1180, 585], [1075, 572])),
      place('vedle', 'vedle pařezu', 'vedle pařezu',
        spot([300, 610, 460, 770], [385, 728]), spot([0, 610, 145, 770], [62, 728], { max: 90 })),
      place('vedle', 'vedle kamene', 'vedle kamene',
        spot([780, 560, 910, 720], [850, 668], { max: 95 }), spot([1070, 540, 1200, 670], [1130, 650], { max: 85 })),
      place('mezi', 'mezi kameny', 'mezi kameny', spot([960, 630, 1110, 780], [1035, 738], { max: 80 })),
      place('před', 'před kládu', 'před kládou', spot([320, 580, 710, 710], [560, 668])),
      place('před', 'před pařez', 'před pařezem', spot([120, 670, 320, 789], [218, 780], { max: 90 })),
      place('za', 'za kládu', 'za kládou',
        spot([380, 380, 690, 540], [560, 552], { clip: [[400, 300], [760, 300], [760, 494], [640, 497], [610, 503], [560, 506], [500, 502], [450, 490], [400, 487]] })),
      place('za', 'za pařez', 'za pařezem',
        spot([130, 500, 310, 650], [217, 648], { clip: [[60, 400], [380, 400], [380, 640], [277, 625], [262, 612], [217, 604], [172, 610], [155, 625], [60, 640]] })),
    ],
  },
};
