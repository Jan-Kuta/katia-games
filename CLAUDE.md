# Katia Games

Hry pro malé děti jako offline PWA. Čisté HTML, CSS, JavaScript (ES moduly) a SVG,
žádné závislosti ani bundler. Spuštění, přidání hry, sdílené pomůcky a nasazení
popisuje @README.md.

## Pravidla

- S uživatelkou se mluví česky. Česky jsou i texty ve hrách, komentáře, commity a README.
  Názvy v kódu jsou anglicky, id her a cviků česky bez diakritiky.
- Nepřidávat npm balíčky, externí fonty, CDN ani sledování. Vše musí fungovat offline.
- Hry se ovládají dotykem a bez čtení: velké cíle, pokyny hlasem (`say()`), žádné prohry.
  Odpočet jen hravý, nikdy jako tlak na dítě.
- Soubory hry patří do její složky nebo do `src/shared/`, cesty jsou relativní.
- Postavičky musí být vlastní, ne kopie filmových: web i repozitář jsou veřejné.
- Push do `main` rovnou nasadí web. Commit a push jen na výslovné přání.
- `dist/` je výstup buildu, needitovat. Service worker funguje jen v buildu (`npm run preview`).

## Hra Cvičení (`src/games/cviceni/`)

Cviky na ploché nohy předcvičuje Dredík, modrošedý pakůň s dredy. Má zůstat zjevně
zvířátkem: srst, velký čumák, rohy. Místo něj jde vybrat malovaný Zajíček,
volba je společná pro Cvičení i Povely. Každý cvik i povel musí fungovat s oběma. Holčičku uživatelka nechce, nevracet ji.

| Soubor | Obsah |
| --- | --- |
| `src/shared/kostra.js` | Společná kostra. Póza určuje boky, ruce a chodidla, kolena a lokty se dopočítají. `GROUND` je výška země. |
| `src/shared/dredik.js` | Vzhled Dredíka a kreslená pusa `createMouth()` pro všechny postavičky. |
| `src/shared/malovana.js` | Skládá malovanou postavičku. Hlava, ruce a tričko jsou obrázky, končetiny a chodidla tvary vyplněné malovanou srstí (`kuze-*.webp`), aby byly klouby zakulacené v každé poloze. |
| `src/shared/zajicek.js` | Popis dílů. Obrázky ve složce `zajicek/` jsou vyřezané z `IGNORE/KatiaGames/zajic*.png` (nejsou v gitu). |
| `src/shared/postavicky.js` | Seznam postaviček, `createFigure()` vytvoří vybranou, `createPicker()` je přepínač. |
| `exercises.js` | Skupiny a seznam cviků: texty, pomůcky a `pose(t)`. Nový cvik se přidává sem. |
| `timer.js` | Odpočet: housenka jí lístky (jeden = `LEAF_SECONDS`), pak se změní v motýla. |
| `game.js` | Výběr cviku, průběh, pauza, lupa na chodidlo, odměna. |

- Cvik: `id`, `group` (ze seznamu `groups`), `title`, `text`, `color`, `preview` (čas pro obrázek na kartičce), `frame` (jeho výřez),
  `sided` (v půlce výměna nohy), `lens` (lupa) a `create()`.
- Póza: `side: 1` (doprava) nebo `-1` (doleva) otočí malovanou postavičku bokem i s hlavou, `nod` je pak náklon hlavy.
  Dredík bok nemá a řídí se `tilt`. Ruka `'down'` volně visí. Kdo leží, má ruce natažené podél těla.
- Chodidlo se umísťuje přes `x`/`y`, `ankle`, `heel` nebo `reach` (špička), viz `footFrame()`. Malované postavičky ho mají
  menší než Dredík, proto pomůcky pod prsty umísťovat v `after({ grip })`, ne pevnými čísly.
- Každý cvik má jednoho motýla, sedá si na kytku vedle postavičky (`createPlant()`), ne na hlavu. `WINGS` a místa na kytce
  mají po osmi položkách, u dalších cviků se opakují dokola. V Povelech si motýli sedají na hlavu (`slots` u postavičky).
- `icon.svg` je vygenerovaný z `createDredik()` ve stoji na jedné noze. Po změně vzhledu ho vytvořit znovu.
- Cviky jsou podle podkladů uživatelky (`IGNORE/KatiaGames/ploche nohy` a `cviceni`, nejsou v gitu).
  „Tři hlavní“ a „Další na nožky“ jsou na ploché nohy, „Další cvičení“ je na hraní s míčkem a kapesníkem.
  Vlastní cviky bez jejího podkladu nepřidávat. Fotky cizích lidí z podkladů se nesmí použít, jen překreslit.

## Hra Povely (`src/games/povely/`)

Postavička řekne povel, dítě ho splní a rodič potvrdí „Povedlo se“. Seznam je v `commands.js`.

- Povel: `text` (musí jít spojit přes „a potom“), `how` (vysvětlení), `group` (`pusa`/`telo`),
  `camera` (`face`/`bust`/`body`), `pose(t, figure)`, případně `beats` (zvuky), `show` a `alone`.
- Jazyk se na postavičce nekreslí nikdy, vypadalo to hrozivě. Postavička se usmívá a mrká a vedle ní je kartička
  s malovanou pusou zajíčka a šipkami (`tongue.js`, obrázky v `jazyk/`). Povel na jazyk má místo pózy kroky `card`.
- Ostatní pusy kreslí `createMouth()` v `dredik.js`, použije se jen u pózy s `face`. Zajíček má úsměv, smích
  a grimasy (`face.grimace`: `zuby`, `lev`, `spulka`) vyřezané z kreseb. Uši má každá jinde, polohu udává `figure.ear`.
- Výchozí je „Jen slovy“, dítě už je za napodobováním. Ukázka je volba na začátku.

## Hry na sluchovou paměť: Poslouchej a Nákup

- Pravidla, režimy (tablet, tablet bez obrázků, rodič) i nastavení jsou společné v `src/shared/listening.js`.
  Hra dodá věci, ukazatel postupu a odměnu. Změnu pravidel vyzkoušet v obou.
- Nákup (`nakup`): jídlo a hračky z `cards.js`. Věci padají do košíku, pak jedou po pásu, dítě je klepnutím napípá
  (když neklepne, pípnou samy) a skončí v tašce, hračky v batůžku. Podobné věci v `similar` se nenabídnou spolu.

## Hra Balónky (`src/games/balonky/`)

Procvičuje barvy: dítě praská jen hledanou barvu, jiná se zavrtí a řekne, jaká je. Úrovně jsou
v `LEVELS`, `volne` je původní praskání všeho. Barvy v `COLORS` musí zůstat čisté a dobře
rozeznatelné, `similar` hlídá, aby se v první úrovni nepotkaly podobné.

## Hry na řeč: Bubnování, Dokonči, Kdo jsem?

Složky `vytleskavani`, `dokonci`, `hadej`. Sdílejí `src/shared/rounds.js` (nastavení, tlačítka,
postup, oslava) a `src/shared/words.js` (slova se slabikami, spojovník dělí slabiky).

- Řeč dítěte aplikace nerozpoznává, splnění potvrzuje rodič.
- Asynchronní kroky musí po každém `await` ověřit `live()`, jinak poběží i po přeskočení úkolu.
- Dokonči: věty a obrázky sloves jsou v `sentences.js`. „Celá věta“ bere jen věty o třech slovech
  a hraje každou třikrát, pokaždé tablet řekne o slovo méně. Trénují se tříslovné věty.
- Kdo jsem?: hádanky v `riddles.js` ve čtyřech kategoriích (`groups`), nápovědy od obecné po prozrazující. `similar` jsou
  věci, které by na hádanku seděly také, a proto se k ní nenabídnou. Ke každé musí zbýt aspoň pět jiných.

## Hry Otázky a Příběhy

- Obrázky jsou vybarvené omalovánky od uživatelky, barvy se volily podle otázek. Děti na nich jsou si
  schválně podobné (dvě modrá trika, jednou s kudrnatými a jednou s rovnými vlasy), aby dítě muselo
  rozumět celé větě. Při změně obrázku projít všechny otázky v `otazky/questions.js`.
- Otázka vyjmenuje všechny správné odpovědi. Po omylu tablet řekne, co je na klepnutém obrázku,
  po druhém správnou odpověď označí a otázka se za chvíli vrátí.
- Příběh v `pribehy/stories.js`: jedna krátká věta na obrázek a `talk`, náměty na povídání pro rodiče.

## Hry Šablony, Nástup, Raketa a Kočička

- Šablony: druhy úloh jsou v `KINDS` v `sablony/tasks.js`. Čára, která na předloze není, se vůbec nenakreslí,
  stejně tak se nevybarví špatné kolečko. `setting` určuje, která volba z úvodu řídí obtížnost (`when` v `rounds.js`
  ostatní schová). Úlohy s `max` začínají nejlehčí variantou a samy přidávají po třech správných řešeních.
- Nástup! (`nastup`): šablony pro nejmenší. Dítě naloží příšerky do vláčku podle předlohy, nebo pokračuje ve vzoru,
  vláček odjede a praskají se balónky. Kresby jsou v `drawings.js`, příšerky se kromě barvy liší očima a hlavou.
  `icon.svg` je z nich vygenerovaný.
- Raketa (`raketa`): díly jdou doplňovat v libovolném pořadí, přetažením na místo nebo klepnutím na místo a na díl. U stejné rakety
  si díl po klepnutí najde místo sám, jinde jde na to, které svítí. Motor a špička zůstávají bledé, aby nerušily. Čtyři způsoby hry: podle předlohy, po paměti (předlohu
  zakryje mrak), pokračování vzoru a chybějící díl. Na konci odstartuje a padají hvězdy.
- Hry na vzory a předlohy mají na konci něco, co odjede nebo odletí. Je to hlavní odměna, u dalších to dodržet.
- Kočička (`kocka`): místa v `PLACES` v `kocka/game.js`, `layer` říká, jestli je kočka za krabicí, uvnitř, nebo před ní.
  Kresba kočky a tří podob krabice je v `cat.js`.

## Hry pro obě ruce: Pompony a Šnek

- Výchozí je „Obě ruce najednou“ (dva prsty na displeji), volba po jedné je pro začátek a pro myš.
  Která ruka se dotýká, tablet nepozná, hlídá to rodič.
- Pompony (`pompony`): první dvojice jde zvednout, až když ji drží oba prsty. Dvojice věcí jsou v `THINGS` v `drawings.js`.
- Šnek (`snek`): prst jedné ruky drží na spirále, druhá ruka ťuká na stejný tvar. Prst smí po spirále klouzat.
  Ulita je bledá a tvary spojuje čárkovaná čára se šipkami, hotová část zezelená. Nic výraznějšího do pozadí nedávat.
- Netvrdit, že hry „propojují hemisféry“ nebo zlepšují řeč, výzkum to nedokládá. Trénují souhru rukou a křížení středu těla.

## Hra Rozdíly (`src/games/rozdily/`)

- Obrázky v `pictures.js` jsou složené z dílů, u každého je napsáno, čím se smí lišit (barva, chybí, velikost, směr, tvar).
  Rozdíl vzniká náhodně. Náměty a druhy rozdílů jsou z PDF „Hledání rozdílů“ od uživatelky.
- Nová barva dílu musí být na obrázku na první pohled jiná a díl v ní nesmí splynout s podkladem.

## Třídicí hry

Příšerky, Vláčky, Domeček a Práskání sdílejí `src/shared/cards.js` (kategorie a kartičky)
a `src/shared/sorting.js`. Které kategorie se spolu hrají, určuje `SETS` v `game.js` každé hry.

- `COMMON_SETS` v `cards.js` jsou dvojice společné pro Vláčky, Práskání a Příšerky (kluk a holka, venku a doma, barvy…).
  Každá kategorie v nich potřebuje krajinu v `vlacek/habitats.js` a aspoň tři obrázky, které nejsou zvířátka.
- Podobné barvy (červená a oranžová, modrá a fialová…) spolu nekombinovat.
- V Práskání se dvě barvy vybírají volně (`COLOR_CHOICE` v `cards.js`, `pair` v `chooseSet()`), podobné po výběru první zblednou.
- Domeček má kreslené `kuchyn` a `koupelna`, ostatní hry `kuchyne` a `koupelny` s více obrázky.
- Nový obrázek: kartička 320×250 WebP do `src/shared/obrazky/<složka>/` a řádek v `cards.js`.
  Věci do domečku jsou SVG 100×100 a potřebují i místo v `domecek/rooms.js`.
- Příšerky mají dva vzhledy (`STYLES` v `game.js`), volí se na úvodní obrazovce: malované
  (`malovane.js`, výchozí) a kreslené SVG (`monster.js`). Oba musí mít stejné rozhraní.
  Díly v `malovane/` jsou vyřezané z `IGNORE/KatiaGames/prisery.png` (není v gitu).
- Příšerky nesmí jíst zvířátka ani děti. Zvířátka z barev vynechají, s dětmi (`friend`) se jen kamarádí.
- Vláčky jsou vždy dva, horní a dolní, každý s jednou kategorií. Více kategorií najednou tam nedávat.
- Dopravu nekombinovat s hračkami a hmyz (`broucci`) s rybníkem, některé věci by patřily do obojího.
- Rybník nekombinovat s mořem, farmou ani ptáky, protože ryba, kachna a čáp by patřily do obojího.
- Příšerky: na bubliny se nečeká, další kartička přijde hned. Bubliny proto rychle vyletí nad příšerky a klepnutí
  těsně vedle nich příšerku nenakrmí (`aimedAtBubble`).
- Chyba je legrace, ne prohra: věc se vrátí a dítě zkouší dál.
- Zdrojová PDF s kartičkami (nejvíc jich je v „Výukové karty_mix“) jsou v `IGNORE/ucitelnice/` (není v gitu).

## Rozcestník

Hry jsou v panelech podle skupin ze `src/skupiny.js`, každá hra má svou v `game.json` (`group`, bez ní
build spadne). Hra s hvězdičkou se přesune do Oblíbených, není na stránce dvakrát. Na tabletu
na šířku se mají všechny skupiny vejít na jednu obrazovku, počítá s tím šířka dlaždice `--w`.

## Další hry (`src/odkazy.html`)

Tipy pro rodiče: hry bez mobilu s hračkami a hry na mobilu (cizí weby a aplikace). Seznam a filtry (kde, věk, placení)
jsou v `src/odkazy.js`. V řádku je název, štítky, cena a jeden řádek popisu, zbytek až po rozkliknutí.
Miniatury v `src/odkazy/` jsou vlastní kresby, ne cizí loga.
Je to jediné místo s odkazy ven, hry samotné nikam neodkazují.

## Nápady na další hry

Plánované hry jsou v seznamu `IDEAS` v `src/napady.js`. Hotové se z něj mažou. Když uživatelka nadiktuje další
nápady, patří tam. Vlastní nápady přidané přímo v aplikaci v repozitáři nejsou.

## Ověření změn

Automatické testy nejsou. Po změně spustit `npm run build` (zkontroluje `game.json` a povinné
soubory) a hru projít v prohlížeči: počítač, mobil na výšku (390×844 a 360×640) i na šířku
(844×390). Playwright tu není, snímky jdou pořídit přes `google-chrome --headless=new`
a DevTools protokol z Node. Zvuk, český hlas a zhasínání obrazovky se zkouší na tabletu.
