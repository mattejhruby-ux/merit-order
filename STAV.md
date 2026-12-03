# Stav projektu

## 3. 12. 2026

Hotovo (zatím jen lokálně, nenahráno):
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
