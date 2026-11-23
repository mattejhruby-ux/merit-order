# Stav projektu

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
