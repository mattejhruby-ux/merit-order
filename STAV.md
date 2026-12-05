# Stav projektu

## Finální verze 1.2 (5. 12. 2026) — zakonzervováno

Verze 1.2 (tag `v1.2`) má stejnou kalibraci jako 1.1 a opravuje chyby z celkové kontroly: celá hra odehraná
v lokálním režimu (4 týmy, 8 kol, všechny události, úpravy portfolií, znovuotevření kola, CZ i EN) a nezávislá
kontrola kódu. Opraveno hlavně:
- druhé zařízení týmu (nový telefon, další člen) po uzavření nákupu nevidělo elektrárny a odeslalo nuly;
  moderátorský prohlížeč mu teď portfolio doplní sám,
- výsledky uložené staršími verzemi (bez `lf`, `priceLevels`, se starým počtem týmů, bez `editAfter`) už
  nerozbijí vykreslení,
- uzavřená kola si pamatují nasazení, portfolia a provozní náklady, takže vysvětlení u hráčů sedí i po
  úpravě portfolií nebo po načtení výchozího nastavení; událost uzavřeného kola nejde změnit,
- „Znovu otevřít kolo“ chce druhé potvrzení a po něm se trh zase uzavírá sám,
- zdroj s cenou 0 je v grafech vidět, týmu, který nic nenabídl, to hra řekne, opravená čeština a angličtina.

## Verze 1.1 (5. 12. 2026)

Hra je odehraná naostro a uzavřená jako verze 1.1, v gitu označená tagem `v1.1` (předchozí `v1.0`).
Oproti 1.0 jsou vrácené původní nabídky OZE (1) a provozní náklad plynu (2), které se změnily s kalibrací
z 5. 12. bez výslovné domluvy. Další úpravy zatím nejsou v plánu; když se k hře vrátíme, začni tady.

Výchozí kalibrace verze 1.1:
- rozpočet 40, investice FVE 1 · onshore 2 · offshore 3 · jádro 7 · uhlí 5 · plyn 4,
- provozní náklad 0 · 0 · 0 · 0,2 · 1 · 2, nabídková cena 1 · 1 · 1 · 2 · 2,5 · 3, cena při nedostatku 5,
- load factory OZE v průměru 8 kol: FVE ~1300 h, onshore ~2000 h, offshore ~3300 h,
- poptávka pro 4 týmy 25, 23, 21, 15, 20, 21, 23, 25 (přepočítá se na počet týmů), hra pro 2 až 12 týmů,
- události: II neplánovaná odstávka jádra, V vlna veder, VI plánovaná odstávka jádra, VII drahé povolenky.

Test scénáře 1.1 (500 her, náhodná portfolia, zisk na jednotku rozpočtu FVE / onshore / offshore / jádro / uhlí / plyn):

| týmy | 1.1 | 1.0 (OZE 0, provoz plynu 1) |
|---|---|---|
| 2 | 3,2 / 3,2 / 3,4 / 3,0 / 2,4 / 0,0 | 3,0 / 3,2 / 3,4 / 3,0 / 2,4 / 1,9 |
| 4 | 3,6 / 3,1 / 3,5 / 3,0 / 2,6 / 0,2 | 3,5 / 3,1 / 3,4 / 3,0 / 2,6 / 2,0 |
| 6 | 3,6 / 3,1 / 3,4 / 3,0 / 2,6 / 0,3 | 3,6 / 3,1 / 3,4 / 3,0 / 2,6 / 2,1 |
| 12 | 3,6 / 3,0 / 3,3 / 2,9 / 2,6 / 0,3 | 3,6 / 3,0 / 3,3 / 2,9 / 2,6 / 2,0 |

Portfolio s převahou plynu v 1.1 prakticky nevyhrává (6 týmů: 0 % výher). Nepomáhá ani nabídka plynu 3,5
nebo 4 (0,6 / 0,8), částečně provoz 1,5 (1,2).

Otevřené body pro případné pokračování:
- plyn je s provozním nákladem 2 skoro bez zisku; jediná páka, která ho vrací, je provozní náklad (1 dává 2,1),
- FVE a offshore vycházejí nejvýhodněji (3,4–3,6),
- chybí zámek proti dvěma současně otevřeným moderátorům.

Návrat k verzi: `git checkout v1.2` (jen pro prohlédnutí) nebo nová větev `git switch -c oprava v1.2`.
Podrobná historie kalibrace je níže a na konci souboru.

## 5. 12. 2026 (noc) — odstávky jádra

- Neplánovaná odstávka (kolo II, po uzávěrce): náhodně 50–80 % všech instalovaných jaderných bloků
  (dosud 1 blok až 40 %).
- Nová událost plánovaná odstávka (kolo VI Srpen, ohlášená): třetina až dvě třetiny bloků, losuje se při
  začátku kola, týmy vidí své bloky v odstávce; uloženo v `game/config` pod `planned`.
- Dopad na jádro (6 týmů, původní investice, skutečné / náhodné počasí):

  | | zisk jádra na jednotku rozpočtu | jak často vyhrává portfolio s převahou jádra |
  |---|---|---|
  | dřívější odstávka (1 blok až 40 %) | 3,7 | 2,2× / 2,0× |
  | jen nová neplánovaná (50–80 %) | 3,5 | 1,4× |
  | obě odstávky | 3,3–3,4 | 0,7–0,8× |

  S oběma odstávkami: FVE 3,3 · onshore 3,4 · offshore 3,8 · jádro 3,3–3,4 · uhlí 3,2 · plyn 2,6–2,8;
  nejvíc zvýhodněný je teď offshore (1,8–1,9×, při 12 týmech 2,2×); nedostatek 1,9 (4 týmy), 1,7–1,8 (6),
  1,5–1,7 (8), 1,4–1,6 (12), protože odstávky ubírají výkon.

## 5. 12. 2026 (pozdě večer) — původní investice + reálné load factory

Investice vrácené na původní hodnoty FVE 1 · onshore 2 · offshore 3 · jádro 7 · uhlí 5 · plyn 4. Ostatní zůstává
z kalibrace: OZE nabízí za 0, provozní náklad plynu 1, cena při nedostatku 7, kola s reálnými load factory.
Výsledky (1500 her, náhodná portfolia, nasazení napůl plné/rozumné, skutečné / náhodné počasí):

| týmů | nedostatek | nejvíc zvýhodněná | zisk na jednotku rozpočtu FVE · on · off · jádro · uhlí · plyn |
|---|---|---|---|
| 4 | 1,4 | jádro 1,8–1,9× | 3,1 · 3,3 · 3,7 · 3,8 · 2,8 · 2,1 |
| 6 | 1,2 | jádro 2,0–2,2× | 3,1 · 3,2 · 3,6 · 3,7 · 2,8 · 2,0 |
| 8 | 1,0–1,1 | jádro 2,0–2,3× | 3,2 · 3,2 · 3,5 · 3,7 · 2,7 · 2,1 |

OZE jsou s reálnými load factory a původními investicemi vyrovnané; straní se jádru, nejslabší je plyn.
Úpravy kol (poptávka ±5 %, vyšší večerní špičky, přesun výpadku jádra) rozdíl zmenší nejvýš na 19 %, ale
nedostatek vyskočí na 1,8 kola. Levnější plyn (2,5) nepomůže: týmy ho koupí víc a výdělek na jednotku klesne.
Plně původní parametry (plyn provoz 2, OZE nabízí za 1, nedostatek 3) dávají plyn do ztráty (−0,3 až −0,5).

## 5. 12. 2026 (večer) — reálné load factory

Průměr OZE za 8 kol odpovídá typickému roku v ČR/DE (dosud FVE ~1750 h, onshore ~2210 h, offshore ~3440 h):

| | FVE | onshore | offshore |
|---|---|---|---|
| předpověď, průměr 8 kol | 12 % · 1050 h | 23 % · 2010 h | 38 % · 3320 h |
| skutečnost, průměr 8 kol | 12 % · 1050 h | 23 % · 1990 h | 38 % · 3300 h |

Se starými investicemi by FVE spadla na 2,2 a fosilní zdroje vyskočily na 4,1 (zisk na jednotku rozpočtu).
**Nahrané jsou jen load factory, investice zůstaly (FVE 1,7 · onshore 2,5 · offshore 4)** — o investicích
se ještě bude diskutovat. S nimi hra teď straní fosilním zdrojům.
Návrh k diskusi (nenahraný): investice FVE 1,2 · onshore 2,3 · offshore 3,6 (jádro 8, uhlí 4,5, plyn 2,5
beze změny); poměr FVE : onshore : offshore = 1 : 1,9 : 3 odpovídá reálným investičním nákladům na MW.
Výsledky s návrhem (1500 her, skutečné / náhodné počasí): nedostatek 1,7/1,6 (4 týmy), 1,3 (6), 1,2/1,1 (8), 0,9/0,8 (12);
nejvíc zvýhodněná technologie 1,3–1,5× (12 týmů se skutečným počasím 1,7×, plyn); zisk na jednotku rozpočtu
FVE 2,7 · onshore 2,9 · offshore 3,1 · jádro 3,4 · uhlí 3,4 · plyn 2,5–2,7 (6 týmů). Nižší poptávka zkoušena,
snižuje nedostatek, ale plyn pak spadne na 1,4–1,6.
Pod tabulkou kol v Nastavení přibyl řádek s průměrem za kola a přepočtem na hodiny za rok.

## 5. 12. 2026 (odpoledne)

- Tlačítko „Obnovit výchozí poptávku“ nahrazeno tlačítkem „Načíst výchozí nastavení pro N týmů“: načte celou
  kalibraci (kola, události, počasí, náklady, ceny), poptávku přepočte na počet týmů; dosud se nová kalibrace
  dostala jen do úplně nově založené hry.
- FVE investice 1,5 → 1,7: při 8 a více týmech portfolia s převahou FVE vyhrávala 1,8–2,7× častěji.
- Kontrola výchozího nastavení podle počtu týmů (1500 her, náhodná portfolia, nasazení napůl plné/rozumné,
  skutečné / náhodné počasí):

  | týmů | nedostatek (kol na hru) | nejvíc zvýhodněná technologie | zisk na jednotku rozpočtu |
  |---|---|---|---|
  | 4 | 1,9 / 1,8 | 1,4× | 3,0–3,6, plyn 2,5–3,0 |
  | 6 | 1,5 / 1,4 | 1,4× | 3,0–3,5, plyn 2,7–2,9 |
  | 8 | 1,3 / 1,2 | 1,4× | 2,9–3,4, plyn 2,6–2,9 |
  | 12 | 1,1 / 0,9 | 1,5–1,9× | 2,8–3,3, plyn 2,6–3,1 |

  Vítr je ve všech variantách mírně pod průměrem. Nesplněno: nedostatek u malých her (4–6 týmů); nižší
  poptávka ho snižuje, ale pak prodělává plyn a vyhrává jádro, proto zůstala.

## 5. 12. 2026

Návrh kalibrace zapsaný do výchozích parametrů hry (`engine.js`) a do pravidel doplněná věta,
proč OZE nabízí za 0. Platí pro **nově založenou hru**; rozehraná hra si drží svoje nastavení.
Otevřené body beze změny: provozní náklad plynu, nedostatek 1,3 kola u náhodných portfolií.

Tester zabudovaný do hry: záložka Nastavení, oddíl „Test scénáře“. Režim náhodných portfolií (před
nákupem) a skutečných portfolií týmů (po nákupu, dohraje zbývající kola a ukáže šance na výhru).
Simulační kód (`simulate`, `scenarioTest`, `randomPortfolio`) je teď v `engine.js`, samostatný tester ho sdílí.

## 3. 12. 2026

### Návrh kalibrace (v testeru tlačítko „Návrh kalibrace 12/2026“)

| | FVE | Onshore | Offshore | Jádro | Uhlí | Plyn |
|---|---|---|---|---|---|---|
| investice (dnes) | 1,5 (1) | 2,5 (2) | 4 (3) | 8 (7) | 4,5 (5) | 2,5 (4) |
| provozní náklad (dnes) | 0 | 0 | 0 | 0,2 | 1 | **1** (2) |
| nabídková cena (dnes) | **0** (1) | **0** (1) | **0** (1) | 2 | 2,5 | 3 |

Dál: cena při nedostatku 7 (dnes 3); kola I a VII přesunutá na večerní špičku (Leden večer, Říjen večer);
poptávka pro 4 týmy 25/23/20/15/19/21/23/25; reálnější vytížení OZE (onshore v průměru asi 25 %).

Principy: OZE má nulový mezní náklad, při přebytku slunce a větru srazí cenu k nule (kanibalizace);
pevné zdroje se zaplatí ve špičce a při nedostatku (cena 7); plyn je flexibilní, proto levný provoz
v pohotovosti. Sporný bod k debatě: provozní náklad plynu 1 je nízký; při 1,5–2 plyn v testu prodělává,
protože jako poslední zdroj se prodá jen zčásti a provoz platí za celé nasazení.

Výsledky (6 týmů, náhodné počasí, nominace napůl plná/rozumná):
- hromadný test, náhodná portfolia: zisk na jednotku rozpočtu FVE 3,27 · onshore 3,01 · offshore 3,04 ·
  jádro 3,33 · uhlí 3,16 · plyn 2,25; žádná technologie nevyhrává víc než 1,3× častěji, než odpovídá podílu;
  vedoucí po kole IV nevyhraje ve 48 % her; nedostatek 1,3 kola na hru (cíl 1, nesplněno: náhodná
  portfolia mívají málo pevných zdrojů na večer),
- rovnováha trhu: mix FVE 18 · onshore 11 · offshore 12 · jádro 30 · uhlí 12 · plyn 17 %, výnosy se liší
  o 10 %, nedostatek 0,6 kola na hru; ceny 0 až 7, nejčastěji 3,
- při čistě „rozumné“ nominaci je FVE ještě zvýhodněná (2× častější výhra).

Hotovo a nahráno (commit 94877fd):
- výpočet trhu vyčleněný do `engine.js`, hra i tester počítají stejným kódem,
- `tester.html`: parametry, jedna hra s portfolii, hromadný test vyváženosti; přehraná hra s kolegou
  sedí přesně (týmy bez jádra na desetinu bodu, jádro se liší jen náhodnou odstávkou),
- workflow zveřejňuje i `engine.js` a `tester.html`.

Výchozí stav (1000 her, náhodná portfolia, náhodné počasí, 6 týmů, plné nasazení):
- zisk na jednotku rozpočtu: FVE 5,3 · vítr onshore 4,0 · offshore 3,4 · jádro 2,9 · uhlí 1,8 · plyn −1,3,
- portfolia s převahou FVE vyhrávají 3,5× častěji, než odpovídá jejich podílu, onshore 2,3×, plyn nikdy,
- cena stojí téměř vždy na 3 (nedostatek nebo plyn), průměr 2,88; nedostatek v průměru 0,6 kola na hru,
- vedoucí tým po kole IV nakonec prohraje ve 29 % her.
Příčina: OZE nemá provozní náklad a cena je skoro pořád nahoře, takže každá jednotka OZE vydělá nejvíc.

Další kroky: kalibrace → čtvrtá událost (plánovaná odstávka jádra v létě) → zámek „Řídím hru“
pro dva moderátory → nahrání a společná zkouška.

## 23. 11. 2026

Hotovo:
- kód hry převzatý z artefaktu v Claudovi do `index.html`,
- ukládání dat přepsané z Clauda na Firebase (Firestore + Authentication); bez `firebase-config.js` běží lokální režim,
- přihlašování: hráči anonymně a automaticky, moderátor Googlem, jeho e-mail musí být v kolekci `admins`,
- Firebase projekt `merit-order-game`: Firestore, pravidla, přihlašování Google a Anonymous, dva moderátoři,
- repozitář https://github.com/mattejhruby-ux/merit-order a zveřejňování přes GitHub Pages
  (`.github/workflows/deploy.yml`); `firebase-config.js` se vytváří z tajné proměnné `FIREBASE_CONFIG`,
  v repozitáři není,
- návod pro moderátory a spolupracovníky: `NAVOD.md`.

Hra běží na https://mattejhruby-ux.github.io/merit-order/

Ověřeno: lokální režim; pravidla přístupu (hráč nesmí měnit stav hry ani číst skryté údaje); na webu se
hráčská stránka připojí k Firebase. Moderátor podle prvních zkoušek funguje.

Další kroky:
1. Vyzkoušet celou hru naostro: moderátor na počítači a několik telefonů jako týmy.
2. Kalibrace parametrů: aby nevyhrávala jedna technologie a cena nestála pořád na 3.

## 5. 12. 2026 — FVE ~1300 h

Na přání zvýšen výchozí load factor FVE z ~1050 h na ~1300 h (předpověď 15 %, skutečnost 15 %), vítr beze změny.
Poptávka pro 4 týmy v kolech III a V o 1 vyšší (25, 23, 21, 15, 20, 21, 23, 25).
Test scénáře (400 her, náhodná portfolia, zisk na jednotku rozpočtu FVE / onshore / offshore / jádro / uhlí / plyn):

| týmy | před | po |
|---|---|---|
| 4 | 3,0 / 3,5 / 3,8 / 3,3 / 3,0 / 2,3 | 3,5 / 3,5 / 3,8 / 3,3 / 3,0 / 2,2 |
| 6 | 3,1 / 3,4 / 3,7 / 3,2 / 3,0 / 2,3 | 3,7 / 3,3 / 3,6 / 3,2 / 2,9 / 2,2 |
| 12 | 3,1 / 3,3 / 3,6 / 3,1 / 2,9 / 2,3 | 3,7 / 3,2 / 3,5 / 3,1 / 2,9 / 2,2 |

Nedostatek výroby za hru (6 týmů): 1,24 → 1,13 kola.

## 5. 12. 2026 — cena při nedostatku 5

Výchozí cena při nedostatku snížena ze 7 na 5, ostatní parametry beze změny. Test scénáře (500 her,
náhodná portfolia, strategie mixed, zisk na jednotku rozpočtu FVE / onshore / offshore / jádro / uhlí / plyn):

| cena při nedostatku | 6 týmů | změna vedoucího |
|---|---|---|
| 3 | 3,2 / 2,8 / 3,1 / 2,7 / 2,2 / 1,7 | 0,33 |
| 4 | 3,4 / 2,9 / 3,2 / 2,9 / 2,4 / 1,9 | 0,39 |
| **5** | 3,6 / 3,1 / 3,4 / 3,0 / 2,6 / 2,1 | 0,44 |
| 7 | 4,0 / 3,4 / 3,8 / 3,3 / 3,1 / 2,5 | 0,49 |

Varianta k diskusi (nenahraná): 4 + provozní náklad uhlí a plynu 0,5 dává 3,4 / 2,9 / 3,2 / 2,9 / 3,2 / 2,7.
Zdůvodnění ceny nedostatku je v pravidlech pro hráče, u pole v Nastavení a v NAVOD.md.
