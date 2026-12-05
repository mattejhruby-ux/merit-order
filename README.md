# Merit order – simulační hra

Hra o trhu s elektřinou pro 2 až 12 týmů. Moderátor ji promítá na plátno, týmy hrají na počítačích i telefonech.
Je to jedna statická stránka (`index.html`). Data se sdílejí přes Firebase (Firestore a Authentication),
stránka se zveřejňuje přes GitHub Pages.

Jak hra funguje, jak ji moderovat a upravovat: **[NAVOD.md](NAVOD.md)**.

- odkaz pro moderátora: `https://<účet>.github.io/merit-order/#moderator` (přihlášení Googlem)
- odkaz pro hráče: `https://<účet>.github.io/merit-order/#hrac` (bez přihlášení, QR kód je ve hře)

Bez souboru `firebase-config.js` běží hra v **lokálním režimu**: jen v jednom prohlížeči na jednom
zařízení. Hodí se na zkoušení, ve třídě ne.

## Soubory

| Soubor | Co v něm je |
|---|---|
| `index.html` | celá hra (obrazovky, ukládání, přihlašování) |
| `engine.js` | výpočet trhu a výchozí parametry; sdílí ho hra i tester |
| `tester.html` | tester scénářů a kalibrace parametrů, `…/merit-order/tester.html` |
| `firebase-config.example.js` | vzor připojení k Firebase |
| `firebase-config.js` | skutečné připojení; **není v repozitáři** (`.gitignore`), na webu ho vytváří workflow |
| `.github/workflows/deploy.yml` | zveřejnění na GitHub Pages po každé změně ve větvi `main` |
| `firestore.rules` | kdo smí co číst a zapisovat |
| `archiv/` | původní verze z artefaktu v Claudovi; jen lokálně, není v repozitáři |

## Jednorázové nastavení

### 1. Firebase (osobní Google účet)

1. Na <https://console.firebase.google.com> založte projekt (Google Analytics nejsou potřeba).
2. **Build → Firestore Database → Create database**: produkční režim, umístění `eur3 (europe-west)`.
3. **Firestore → Rules**: nahraďte obsah souborem `firestore.rules` a dejte **Publish**.
4. **Build → Authentication → Get started → Sign-in method**: zapněte **Anonymous** a **Google**.
5. **Authentication → Settings → Authorized domains**: přidejte `<účet>.github.io`.
6. **Project settings → Your apps → Web (`</>`)**: zaregistrujte aplikaci (Firebase Hosting nezaškrtávat).
   Objekt `firebaseConfig` budete potřebovat v dalším kroku.

### 2. GitHub Pages

1. Repozitář nahrajte na svůj osobní GitHub (bez `firebase-config.js`, hlídá to `.gitignore`).
2. **Settings → Secrets and variables → Actions → New repository secret**: Name `FIREBASE_CONFIG`,
   Secret = objekt z Firebase od `{` po `}` včetně, tedy `{ apiKey: "...", authDomain: "...", … }`.
3. **Settings → Pages → Build and deployment → Source**: *GitHub Actions*.
4. Záložka **Actions**: workflow *Deploy to GitHub Pages* se spustí po každé změně ve větvi `main`
   (poprvé ho jde spustit ručně tlačítkem *Run workflow*). Za minutu je hra na
   `https://<účet>.github.io/merit-order/`.

### 3. Moderátoři

Moderátor se pozná podle e-mailu svého Google účtu (nemusí to být Gmail, stačí jakýkoli Google účet).

1. Ve Firebase konzoli: **Firestore → Data → Start collection**, Collection ID `admins`.
2. Document ID = e-mail moderátora **malými písmeny** (např. `jan.novak@gmail.com`). Dokument musí mít
   aspoň jedno pole, stačí třeba `jmeno` (string) = `Jan`. Uložit.
3. Další moderátor = další dokument v kolekci `admins` (**Add document**).
4. Moderátor otevře `…/#moderator` a přihlásí se Googlem. Pokud ještě v seznamu není,
   hra mu ukáže e-mail, který je potřeba zapsat.

## Úpravy

Hru upravujete v `index.html` a `engine.js`, ručně nebo s libovolným AI nástrojem. Parametry hry
(ceny, poptávka, počasí, události) jsou v `engine.js` ve funkcích `defaultConfig` a `defaultActuals`,
za běhu je moderátor mění na záložce Nastavení. Dopad změn si ověříte v `tester.html`.

Lokální zkouška bez Firebase: otevřete `index.html` v prohlížeči. S Firebase zkopírujte
`firebase-config.example.js` na `firebase-config.js`, vyplňte hodnoty, stránku servírujte přes http
(např. `python -m http.server`) a otevřete ji jako `http://localhost:…` (`localhost` je v Authorized domains
ve výchozím stavu, `127.0.0.1` ne). Pozor: lokální zkouška pracuje s ostrou databází.

## Jak se ukládají data

Každý dokument ve Firestore má jediné pole `v` s JSON textem. Firestore neumí vnořená pole
(seznam seznamů), která hra používá, takže stav se ukládá jako text. Kolekce:

- `game/config`: stav hry, čtou všichni přihlášení, zapisuje moderátor
- `hidden/actuals`, `hidden/portfolios`: skutečné počasí a zmrazená portfolia, jen moderátor
- `entries/<ID uživatele>`: zadání jednoho zařízení týmu, vidí ho jen jeho autor a moderátor
- `admins/<e-mail>`: seznam moderátorů (e-mail malými písmeny), zakládá se ručně v konzoli; tento
  dokument je výjimka, jeho obsah hra nečte, stačí, že existuje
