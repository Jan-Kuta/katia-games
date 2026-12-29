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
zvířátkem: srst, velký čumák, rohy. Místo něj jde vybrat malovaný Zajíček nebo Holčička,
volba je společná pro Cvičení i Povely. Každý cvik i povel musí fungovat se všemi.

| Soubor | Obsah |
| --- | --- |
| `src/shared/kostra.js` | Společná kostra. Póza určuje boky, ruce a chodidla, kolena a lokty se dopočítají. `GROUND` je výška země. |
| `src/shared/dredik.js` | Vzhled Dredíka a kreslená pusa `createMouth()` pro všechny postavičky. |
| `src/shared/malovana.js` | Skládá malovanou postavičku. Hlava, ruce a tričko jsou obrázky, končetiny a chodidla tvary vyplněné malovanou srstí (`kuze-*.webp`), aby byly klouby zakulacené v každé poloze. |
| `src/shared/zajicek.js`, `holcicka.js` | Popisy dílů. Obrázky ve složkách `zajicek/` a `holcicka/` jsou vyřezané z `IGNORE/KatiaGames/zajic*.png` (nejsou v gitu). |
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
- Pusu a jazyk kreslí `createMouth()` v `dredik.js`, použije se jen u pózy s `face`.
  Malované postavičky mají obyčejný úsměv a smích namalovaný. Uši má každá jinde, polohu udává `figure.ear`.
- Výchozí je „Jen slovy“, dítě už je za napodobováním. Ukázka je volba na začátku.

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
- Kdo jsem?: hádanky v `riddles.js`, nápovědy od obecné po prozrazující. `similar` jsou zvířátka,
  která by na hádanku seděla také, a proto se k ní nenabídnou.

## Hry Otázky a Příběhy

- Obrázky jsou vybarvené omalovánky od uživatelky, barvy se volily podle otázek. Děti na nich jsou si
  schválně podobné (dvě modrá trika, jednou s kudrnatými a jednou s rovnými vlasy), aby dítě muselo
  rozumět celé větě. Při změně obrázku projít všechny otázky v `otazky/questions.js`.
- Otázka vyjmenuje všechny správné odpovědi. Po omylu tablet řekne, co je na klepnutém obrázku,
  po druhém správnou odpověď označí a otázka se za chvíli vrátí.
- Příběh v `pribehy/stories.js`: jedna krátká věta na obrázek a `talk`, náměty na povídání pro rodiče.

## Hry Šablony, Nástup a Kočička

- Šablony: druhy úloh jsou v `KINDS` v `sablony/tasks.js`. Čára, která na předloze není, se vůbec nenakreslí,
  stejně tak se nevybarví špatné kolečko. `setting` určuje, která volba z úvodu řídí obtížnost (`when` v `rounds.js`
  ostatní schová). Úlohy s `max` začínají nejlehčí variantou a samy přidávají po třech správných řešeních.
- Nástup! (`nastup`): šablony pro nejmenší. Dítě naloží příšerky do vláčku podle předlohy, nebo pokračuje ve vzoru,
  vláček odjede a praskají se balónky. Kresby jsou v `drawings.js`, příšerky se kromě barvy liší očima a hlavou.
  `icon.svg` je z nich vygenerovaný.
- Kočička (`kocka`): místa v `PLACES` v `kocka/game.js`, `layer` říká, jestli je kočka za krabicí, uvnitř, nebo před ní.
  Kresba kočky a tří podob krabice je v `cat.js`.

## Třídicí hry

Příšerky, Vláčky, Domeček a Práskání sdílejí `src/shared/cards.js` (kategorie a kartičky)
a `src/shared/sorting.js`. Které kategorie se spolu hrají, určuje `SETS` v `game.js` každé hry.

- Nový obrázek: kartička 320×250 WebP do `src/shared/obrazky/<složka>/` a řádek v `cards.js`.
  Věci do domečku jsou SVG 100×100 a potřebují i místo v `domecek/rooms.js`.
- Příšerky mají dva vzhledy (`STYLES` v `game.js`), volí se na úvodní obrazovce: malované
  (`malovane.js`, výchozí) a kreslené SVG (`monster.js`). Oba musí mít stejné rozhraní.
  Díly v `malovane/` jsou vyřezané z `IGNORE/KatiaGames/prisery.png` (není v gitu).
- Příšerky nesmí jíst zvířátka. Zvířátka patří jen do Vláčků a Práskání.
- Vláčky jsou vždy dva, horní a dolní, každý s jednou kategorií. Více kategorií najednou tam nedávat.
- Dopravu nekombinovat s hračkami a broučky s rybníkem, některé věci by patřily do obojího.
- Rybník nekombinovat s mořem, farmou ani ptáky, protože ryba, kachna a čáp by patřily do obojího.
- Chyba je legrace, ne prohra: věc se vrátí a dítě zkouší dál.
- Zdrojová PDF s kartičkami (nejvíc jich je v „Výukové karty_mix“) jsou v `IGNORE/ucitelnice/` (není v gitu).

## Rozcestník

Hry jsou v panelech podle skupin ze `src/skupiny.js`, každá hra má svou v `game.json` (`group`, bez ní
build spadne). Hra s hvězdičkou se přesune do Oblíbených, není na stránce dvakrát. Na tabletu
na šířku se mají všechny skupiny vejít na jednu obrazovku, počítá s tím šířka dlaždice `--w`.

## Další hry (`src/odkazy.html`)

Tipy pro rodiče podle věku: hry bez mobilu s hračkami a odkazy na cizí weby. Seznam je v `src/odkazy.js`.
Je to jediné místo s odkazy ven, hry samotné nikam neodkazují.

## Nápady na další hry

Plánované hry jsou v seznamu `IDEAS` v `src/napady.js`. Hotové se z něj mažou. Když uživatelka nadiktuje další
nápady, patří tam. Vlastní nápady přidané přímo v aplikaci v repozitáři nejsou.

## Ověření změn

Automatické testy nejsou. Po změně spustit `npm run build` (zkontroluje `game.json` a povinné
soubory) a hru projít v prohlížeči: počítač, mobil na výšku (390×844 a 360×640) i na šířku
(844×390). Playwright tu není, snímky jdou pořídit přes `google-chrome --headless=new`
a DevTools protokol z Node. Zvuk, český hlas a zhasínání obrazovky se zkouší na tabletu.
