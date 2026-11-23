# Stav projektu

## 23. 11. 2026

Hotovo:
- kód hry převzatý z artefaktu v Claudovi (originál v `archiv/`),
- vrstva `Store` přepsaná z Clauda na Firebase (Firestore + Authentication), bez Firebase běží lokální režim,
- přihlašování: hráči anonymně a automaticky, moderátor Googlem a jeho e-mail musí být v kolekci `admins`,
- `firestore.rules`, `firebase-config.js` (zatím prázdný), `README.md` s postupem nastavení.

Ověřeno: lokální režim (založení hry, nákup, QR kód) a obrazovky přihlášení moderátora a chyby připojení.
Neověřeno: provoz se skutečným projektem ve Firebase. Ten zatím neexistuje.

Firebase (projekt `merit-order-game`) je nastavený: Firestore, pravidla s moderátory podle e-mailu,
přihlašování Google a Anonymous (Anonymous ověřit, že je Enabled), kolekce `admins` se dvěma moderátory,
registrovaná webová aplikace, `firebase-config.js` vyplněný.

Ověřeno 23. 11. z localhost: anonymní přihlášení funguje, hráč čte stav hry, nesmí zapisovat stav hry
ani číst skryté údaje, smí zapsat vlastní zadání. Při testu zůstal v kolekci `entries` jeden testovací
dokument (pole `test: true`), smazat v konzoli.

Rozhodnuto: `firebase-config.js` (obsahuje apiKey) není v repozitáři (`.gitignore`). Na webu ho vytváří
workflow `.github/workflows/deploy.yml` z tajné proměnné `FIREBASE_CONFIG`. Lokálně soubor zůstává.

Další kroky:
1. Smazat testovací kolekci `entries` ve Firestore.
2. Založit repozitář `merit-order` na osobním GitHubu, nahrát soubory, zadat secret `FIREBASE_CONFIG`,
   v Pages zvolit Source *GitHub Actions*, přidat `<účet>.github.io` do Authorized domains ve Firebase.
3. Vyzkoušet celou hru naostro: moderátor na počítači a dva telefony jako týmy.
4. Kalibrace parametrů: aby nevyhrávala jedna technologie a cena nestála pořád na 3.
