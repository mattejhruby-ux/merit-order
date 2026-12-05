# Merit order: jak hra funguje a jak s ní pracovat

Návod pro každého, kdo bude hru moderovat nebo upravovat. Technický postup prvního nastavení je
v [README.md](README.md). Tady je princip, běžná práce a co dělat, když něco nejde.

## Co to je

Simulační hra o trhu s elektřinou (merit order) pro 2 až 12 týmů. Moderátor ji promítá na plátno,
týmy hrají na počítačích i telefonech. Každý tým na začátku nakoupí portfolio elektráren a v osmi kolech pak
rozhoduje, kolik jich nasadí. Cenu v každém kole určí poslední potřebný zdroj. Vyhrává tým s nejvyšším
celkovým ziskem.

- **Moderátor:** https://mattejhruby-ux.github.io/merit-order/#moderator
- **Hráči:** https://mattejhruby-ux.github.io/merit-order/#hrac (ve hře je i QR kód)

## Jak to vzniklo

Hra vznikla jako artefakt v Claudovi (claude.ai). Fungovala, ale hrát se dala jen přes Claude
a upravovat ji mohl jen její autor. Proto jsme ji převedli na běžnou webovou aplikaci:

1. Kód hry jsme z artefaktu přenesli do jednoho souboru `index.html`. Herní logika zůstala beze změny.
2. Místo úložiště Clauda teď hra ukládá data do **Firebase** (Google). Přihlašování zajišťuje také Firebase.
3. Kód je v repozitáři na **GitHubu** a odtud se sám zveřejňuje na **GitHub Pages**.

Všechno běží na bezplatných tarifech.

## Jak aplikace běží

```
  GitHub (repozitář)                GitHub Pages                    prohlížeče
  ─────────────────                 ────────────                    ──────────
  index.html          ── push ──▶   automatizace sestaví    ──▶    moderátor (plátno)
  firestore.rules                   stránku a zveřejní ji           týmy (telefony)
  .github/workflows/                                                      │
                                                                          │ čtou a zapisují
                                                                          ▼ stav hry v reálném čase
                                                                   Firebase
                                                                   ────────
                                                                   Authentication (kdo je kdo)
                                                                   Firestore (data hry)
```

**Stránka** je jen soubor HTML s JavaScriptem. Žádný vlastní server nemá. GitHub Pages ji pouze posílá
do prohlížeče.

**Data** jsou ve Firestore, databázi od Googlu. Když moderátor spustí odpočet nebo tým odešle nasazení,
změna se zapíše do databáze a Firestore ji během zlomku sekundy rozešle všem otevřeným prohlížečům.
Proto se plátno i telefony aktualizují samy, bez obnovování stránky.

**Výpočet trhu** dělá prohlížeč moderátora: po uzávěrce kola sečte nabídky týmů, seřadí zdroje podle
ceny, určí cenu a zisky a výsledek uloží do databáze. Týmy výsledek odtud jen čtou.

## Kdo je kdo

| Role | Jak se přihlásí | Co smí |
|---|---|---|
| **Hráč** | nijak; Firebase mu na pozadí přidělí anonymní identitu | vidí stav hry a své vlastní zadání, zapisuje jen svoje zadání |
| **Moderátor** | Googlem na odkazu `#moderator` | řídí hru, vidí zadání všech týmů, skutečné počasí a plán událostí |

Hráčům identita vydrží, dokud používají stejný prohlížeč na stejném telefonu, i po obnovení stránky.

Moderátor se pozná podle e-mailu svého Google účtu (nemusí to být Gmail). Seznam moderátorů je ve Firestore
v kolekci `admins`: každý moderátor tam má jeden dokument a jeho ID je e-mail malými písmeny. Kdo v seznamu
není, uvidí po přihlášení hlášku „Tento účet není moderátor“ a e-mail, který je potřeba zapsat.

**Pravidla přístupu** (soubor `firestore.rules`, ve Firebase na záložce Firestore → Rules) hlídá Firebase
na svém serveru. Ani upravená stránka je neobejde. Proto hráč nemůže číst cizí zadání ani měnit
stav hry.

## Kde co je

| Místo | Co tam je | Kdo má přístup |
|---|---|---|
| GitHub `mattejhruby-ux/merit-order` | kód hry, pravidla, automatizace, tento návod | veřejně čitelný; měnit smějí jen přizvaní spolupracovníci |
| GitHub → Settings → Secrets | `FIREBASE_CONFIG`, tedy připojení stránky k Firebase | vlastník repozitáře; obsah už nejde zobrazit, jen přepsat |
| Firebase projekt `merit-order-game` | databáze, přihlašování, seznam moderátorů | vlastník projektu a lidé, které přizve |

Připojení k Firebase (`firebase-config.js`) v repozitáři záměrně není. Automatizace ho při každém
zveřejnění vytvoří z tajné proměnné `FIREBASE_CONFIG`. Hodnoty v něm nejsou hesla, slouží jen
k identifikaci projektu. Do repozitáře ale klíče zásadně nedáváme.

### Data v databázi

Každý dokument má jediné pole `v` s textem ve formátu JSON. Firestore neumí vnořené seznamy,
které hra používá, proto se stav ukládá jako text.

- `game/config`: stav hry (fáze, kolo, nastavení, výsledky)
- `hidden/actuals`, `hidden/portfolios`: skutečné počasí a zmrazená portfolia, jen pro moderátora
- `entries/<identita>`: zadání jednoho zařízení týmu (název firmy, nákup, nasazení)
- `admins/<e-mail>`: seznam moderátorů; tady na obsahu nezáleží, stačí, že dokument existuje

## Průběh hry z pohledu moderátora

1. Otevřít odkaz `#moderator`, přihlásit se Googlem, při první hře zvolit počet týmů a **Založit hru**.
2. **Nákup:** promítnout QR kód. Týmy si vyberou číslo týmu, pojmenují firmu a nakoupí elektrárny.
   Moderátor vidí, kdo už nakoupil. Pak **Uzavřít nákup a ukázat trh**.
3. **Kola I až VIII:** spustit odpočet (2 minuty). Týmy odešlou nasazení. Trh se uzavře sám, když odešlou
   všichni nebo vyprší čas. Pak odhalit výsledek a pokračovat dalším kolem.
4. Po kole IV je možné otevřít **úpravy portfolií** (drobné změny do limitu).
5. **Události** ve výchozím nastavení:
   - kolo II, *neplánovaná odstávka jádra*: až po uzávěrce se náhodně odstaví 50–80 % všech jaderných bloků
     na trhu; zasažené nasazené bloky nic nevyrobí a neplatí provoz,
   - kolo V, *vlna veder*: po uzávěrce se ukáže, že poptávka je o 20 % vyšší,
   - kolo VI, *plánovaná odstávka jádra* (letní výměna paliva): ohlášená předem; jakmile kolo začne, hra
     vylosuje třetinu až dvě třetiny všech jaderných bloků a každý tým vidí, kolik jich má v odstávce
     a kolik smí nasadit; víc jaderných bloků hráč ani moderátor nezadá (pole má strop a uložení ho
     ořízne), dokud se nevylosuje, nejde nasadit žádný; „Vyplnit vše“ nasadí jen bloky v provozu,
   - kolo VII, *drahé povolenky*: ohlášené předem, uhlí má provozní náklad o 1,5 vyšší a nabízí za 4.
6. **Výsledky** ukazují průběžné a konečné pořadí. Moderátor tam vidí i cenu a zisk týmů po kolech a dvě
   tabulky po technologiích, sčítané kolo po kole: dodanou elektřinu a zisk (tržby minus provozní náklady).
7. **Na telefonu týmu** se po každém vyhodnoceném kole ukáže výsledek firmy (cena, prodej, tržba, náklady,
   zisk), krátké vysvětlení (kdo určil cenu, nedostatek, odchylka počasí, co se neprodalo nebo co zbytečně
   zůstalo nenasazené), tabulka po zdrojích, celkové pořadí, zisk po kolech, ceny v kolech a rozbalovací
   přehled trhu podle technologií.

**Cena při nedostatku (výchozí 5).** Když všechny nasazené elektrárny dohromady na poptávku nestačí, cenu
neurčí žádná elektrárna, protože běží všechny. Cenu určí strana spotřeby: v hodině nedostatku cena vyskočí
na úroveň, za kterou velcí odběratelé omezí spotřebu, a provozovatel soustavy nasadí drahé rezervy. Stejně
na skutečné burze v hodinách nedostatku cena prudce roste. Ve hře dostanou cenu nedostatku všichni, kdo v kole vyrábějí, a prodá se všechno. Hráči
to mají vysvětlené v pravidlech, moderátor u pole v Nastavení.

Proč 5: původní 3 se rovnaly nabídce plynu, takže nedostatek nic nepřidal a plyn i uhlí byly ztrátové.
Kalibrace na 7 je oživila, ale jedno kolo s nedostatkem pak příliš rozhodovalo o pořadí. 4 by se rovnala
uhlí s drahou povolenkou a nedostatek by nepřinesl prémii navíc.

Ve verzi 1.1 jsou vrácené původní nabídky OZE (1) a provozní náklad plynu (2). Test scénáře pak dává
(6 týmů, zisk na jednotku rozpočtu) FVE 3,6, onshore 3,1, offshore 3,4, jádro 3,0, uhlí 2,6, plyn 0,3:
plyn na každé neprodané jednotce ztrácí 2, při ceně 3 vydělá jen 1 a portfolio s převahou plynu prakticky
nevyhrává. To je hlavní otevřený bod.

Na záložce **Nastavení** jsou parametry hry (ceny, poptávka, počasí, plán událostí) a tlačítko
**Začít hru znovu**. To smaže nákupy, nasazení a výsledky a nastavení ponechá. Záložku Nastavení
nepromítat: je na ní skutečné počasí. Proto se otevře až po potvrzení „Obrazovka se nepromítá“ a po
odchodu na jinou záložku se zase zamkne. Při zkoušení lze zaškrtnout „Na tomto počítači se už neptat“;
tlačítko „Zamknout a zase se ptát“ to vrátí.

Zadání firem (portfolia a nasazení všech týmů) jsou na záložkách Portfolia a Kolo schovaná pod nenápadným
odkazem „Zadání firem (jen pro moderátora)“; když jsou odkrytá, svítí nad nimi upozornění.

## Jak hru upravit

1. Upravit soubor `index.html`: ručně, v libovolném editoru, s jakýmkoli AI nástrojem, nebo přímo
   na webu GitHubu (otevřít soubor → ikona tužky → **Commit changes**).
2. Změnu uložit do větve `main` (commit a push, nebo uložení na webu GitHubu).
3. Automatizace (záložka **Actions** v repozitáři) stránku za minutu zveřejní. Zelená fajfka znamená
   hotovo, červený křížek znamená, že je potřeba se podívat do výpisu.

Výpočet trhu (merit order, ceny, odstávky) je v souboru `engine.js`, který používá hra i tester.
Výchozí parametry nové hry jsou tam ve funkcích `defaultConfig` (ceny, rozpočet, kola, předpovědi)
a `defaultActuals` (skutečné počasí). Během hry je moderátor mění na záložce Nastavení.
Do rozehrané hry je načte tlačítko **Načíst výchozí nastavení pro N týmů** pod tabulkou kol v Nastavení
(dvě kliknutí): přepíše kola včetně událostí a skutečného počasí, provozní náklady, ceny a cenu při
nedostatku a poptávku přepočte na počet týmů. Uzavřená kola nechá, investice změní jen ve fázi nákupu.

**Test scénáře ve hře:** záložka **Nastavení**, oddíl „Test scénáře“ pod tabulkou kol. Odehraje
stovky her s tím, co je právě nastavené (počet týmů, ceny, kola, skutečné počasí), nic neukládá
a týmy ho nevidí. Dva režimy:
- *náhodná portfolia*: před nákupem, když znáte jen počet týmů. Ukáže, jestli hra některé technologii
  nestraní: zisk technologií na jednotku rozpočtu po kolech i za celou hru, kolik kol skončí
  nedostatkem a jak často vyhrává portfolio s převahou které technologie,
- *skutečná portfolia týmů*: po uzavření nákupu. Uzavřená kola bere ze skutečných výsledků, zbytek
  přehraje a ukáže očekávaný zisk a šanci na výhru každého týmu. Tohle nepromítat.
Postup ladění: spustit test, v tabulce po kolech najít kolo, kde technologie vydělává nepřiměřeně,
upravit v tabulce předpověď, skutečné počasí, poptávku nebo událost a test spustit znovu.

**Samostatný tester scénářů:** `https://mattejhruby-ux.github.io/merit-order/tester.html`, dílna
na hlubší rozbory mimo hru. Počítá stejným kódem jako hra, nic neukládá a do hry nezasahuje. Umí:
- nastavit parametry (technologie, kola, poptávka, předpovědi, skutečné počasí, nejistota počasí)
  a uložit si je jako JSON,
- přehrát jednu hru se zadanými portfolii (předvolby, např. „hra s kolegou“) a strategií nasazení,
- hromadný test: stovky her s náhodnými portfolii a počasím a souhrn, jestli je hra vyvážená
  (počet kol s nedostatkem, která technologie vyhrává, zisk na jednotku rozpočtu, rozptyl cen),
- rovnováhu trhu: k jakému mixu elektráren by trh dospěl, kdyby týmy kupovaly víc toho, co vydělává;
  ve technologicky neutrální hře se uplatní všechny zdroje,
- tlačítko **Výchozí hodnoty hry** nahraje výchozí kalibraci (popis v `STAV.md`).
Parametry, které se v testeru osvědčí, se pak přepíšou do `defaultConfig` v `engine.js`.

**Zkouška na vlastním počítači:** stačí otevřít `index.html` v prohlížeči. Bez souboru
`firebase-config.js` hra běží v lokálním režimu jen v tomto jednom prohlížeči a do databáze
nesahá. S Firebase viz README. Pozor, lokální zkouška s Firebase pracuje s ostrou databází.

**Změna pravidel přístupu:** upravit `firestore.rules` v repozitáři a stejný text vložit ve Firebase
na Firestore → Rules → **Publish**. Firebase si pravidla z GitHubu sám nebere.

## Běžné úkony

- **Přidat moderátora:** Firebase → Firestore → Data → kolekce `admins` → **Add document**, ID = e-mail
  malými písmeny, jedno libovolné pole (např. `jmeno`). Uložit.
- **Přizvat spolupracovníka ke kódu:** GitHub → repozitář → Settings → Collaborators → **Add people**.
- **Přizvat do Firebase** (správa databáze, pravidel): Firebase → Settings → Users and permissions.

## Když něco nejde

| Příznak | Příčina a řešení |
|---|---|
| Moderátor po přihlášení vidí „Tento účet není moderátor“ | e-mail není v `admins` nebo je zapsaný s velkými písmeny či překlepem; hra ukáže, co zapsat |
| Přihlášení Googlem skončí chybou | doména stránky musí být ve Firebase v Authentication → Settings → Authorized domains |
| Hráči vidí „Hru se nepodařilo spustit“ | ve Firebase je vypnuté přihlašování Anonymous, nebo je problém s připojením |
| Po změně se stránka nezměnila | záložka Actions na GitHubu: doběhla automatizace? Pak obnovit stránku (Ctrl+F5) |
| Automatizace hlásí chybějící `FIREBASE_CONFIG` | v Settings → Secrets and variables → Actions chybí tajná proměnná |

## Limity a náklady

Firebase běží na bezplatném tarifu Spark: zhruba 50 000 čtení a 20 000 zápisů do databáze denně.
Jedna hra se třídou spotřebuje zlomek. GitHub Pages je pro veřejné repozitáře zdarma. Placený tarif
by byl potřeba jen pro automatické zálohy databáze, které hra nepotřebuje: data jsou jen stav
rozehrané partie a kód je zálohovaný na GitHubu.
