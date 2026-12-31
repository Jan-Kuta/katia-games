# Katia Games

Jednoduché hry pro malé děti. Webová aplikace (PWA), kterou jde nainstalovat na
tablet i telefon a která funguje offline. Bez reklam, sledování a závislostí:
čisté HTML, CSS, JavaScript a SVG.

## Spuštění

Stačí Node.js 20 nebo novější, nic se neinstaluje.

```sh
npm run dev      # vývoj na http://localhost:8000 (bez service workeru)
npm run preview  # hotový build na http://localhost:8001 (včetně offline režimu)
npm run build    # jen vytvoří dist/
```

## Jak přidat hru

Vytvoř složku `src/games/<id>/`, nejsnáz kopií existující hry. Musí obsahovat:

| Soubor | Účel |
| --- | --- |
| `game.json` | `title`, `color` (barva dlaždice), `group` (skupina ze `src/skupiny.js`) a nepovinné `order` |
| `icon.svg` | obrázek na dlaždici |
| `index.html` | samotná hra |

Do rozcestníku i offline režimu se hra zařadí sama. Všechny její soubory musí být
v její složce nebo v `src/shared/` a cesty musí být relativní.

Pomůcky v `src/shared/`:

- `game.js`: `setupGame()`, `svg()`, `celebrate()`, `throwStars()`, `shuffle()`, `random()`, `fitGrid()`
- `sound.js`: `playSound('tap' | 'pop' | 'oops' | 'good' | 'cheer' | 'win')`, `say('text')` (český hlas zařízení)
- `pictures.js`: hotové SVG obrázky s českými názvy
- `cards.js`: kartičky rozdělené do kategorií (ovoce, les, kuchyň…), obrázky jsou v `src/shared/obrazky/`
- `words.js`: slova rozdělená na slabiky s obrázky
- `postavicky.js` a `postavicky.css`: pohyblivá postavička (Dredík nebo Zajíček) a její výběr
- `rounds.js` a `rounds.css`: základ her, kde rodič potvrzuje „Povedlo se“ (nastavení, tlačítka, postup, oslava)
- `listening.js` a `listening.css`: základ her na sluchovou paměť (Poslouchej a Nákup)
- `sorting.js` a `sorting.css`: základ třídicích her, tedy výběr kategorií, rozdání kartiček a tažení

Zásady pro hry: ovládání dotykem bez čtení, velké cíle, žádné prohry ani časový tlak.

## Skupiny a oblíbené hry

Rozcestník dělí hry do skupin: Třídění a barvy, Paměť, Řeč a Pohyb. Názvy, barvy a pořadí skupin
jsou v `src/skupiny.js`. Hvězdička na dlaždici přesune hru do skupiny Oblíbené úplně nahoře,
prázdná skupina se nezobrazuje. Výběr se ukládá jen v zařízení,
pořadí ve skupině určuje `order` v `game.json`.

## Offline režim

Po otevření rozcestníku se na pozadí stáhnou všechny hry. Zelená tečka na dlaždici
znamená, že hra funguje offline. Po změně se stahují znovu jen změněné hry a nová
verze se zapne na rozcestníku, ne uprostřed hry.

## Přidání na plochu

Rozcestník sám nabídne instalaci (`src/install.js`). V Chromu, Edgi a Samsung
Internetu ji spustí tlačítko, na iPhonu a iPadu se ukáže návod. Po odmítnutí se
nabídka měsíc neobjeví. Vyzkoušet jde přes `npm run preview`.

## Stránka o hrách

`src/info.html` se otevírá tlačítkem „i“ na rozcestníku. Adresy GitHubu a Buy Me
a Coffee se vyplňují nahoře v `src/info.js`; prázdný odkaz se nezobrazí.

## Další hry jinde

Pole „Další hry“ na rozcestníku otevírá `src/odkazy.html`: hry bez mobilu a hry na mobilu
od jiných autorů, s filtry podle místa, věku a placení. Seznam je nahoře v `src/odkazy.js`, miniatury v `src/odkazy/`.

## Nápady na hry

Poslední pole na rozcestníku otevírá úkolníček `src/napady.html`. Základní seznam je
nahoře v `src/napady.js`, odškrtnutí a přidané nápady se ukládají jen v zařízení.

## Nasazení

Každý push do `main` nasadí web přes GitHub Actions. V repozitáři je potřeba jednou
nastavit **Settings → Pages → Source: GitHub Actions**.

## Licence

[MIT](LICENSE)
