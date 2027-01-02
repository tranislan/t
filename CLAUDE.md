# Aplicațiile proprii: reguli de lucru

Repo PUBLIC, servit prin GitHub Pages la `https://tranislan.github.io/t/`. Utilizatorul vorbește română; răspunsurile și textele din aplicații sunt în română.

## Reguli fără excepție
- Nicio dată personală necriptată în repo sau în mesajele de commit: meciuri, sume, plăți, adresa de acasă, contacte, nume de parteneri, texte interne.
- Codul de actualizare, cheia GitHub, cheia TomTom și adresa scriptului de calendar stau doar pe dispozitivele utilizatorului. Nu se cer, nu se caută, nu se scriu nicăieri.
- `plt_t_mu_co.m3u` este al utilizatorului: nu se atinge.
- Înainte de push: `git pull --rebase`, test la 390 px și 1280 px, căutare de date personale în diff.

## Ce este unde
| Folder | Rol |
|---|---|
| `app/` | Matchday. Se editează direct: `app.js`, `plus.js` (instrumente), `nav.js` (traseu), `cal.js` (Google Calendar), `shell.js` (instalare, date, sincronizare) |
| `live/` | Navigarea live, un singur `index.html`. Rulează și în interiorul Matchday, într-un iframe. `simplu.html` este rezerva |
| `hub/` | BPF Hub, versiune de test, fără Airtable |
| `date/` | `sinc.js` (modul comun) și datele criptate `*.bin` |
| `unelte/` | `publica.mjs` (criptează datele), `calendar.gs` (scriptul Google) |

## Cum circulă datele
1. **Actualizare**, într-un singur sens: artifactul din Claude → `publica.mjs` → `date/*.bin` → aplicații. Se descuie pe dispozitiv cu codul de actualizare.
2. **Sincronizare**, în ambele sensuri: modificările utilizatorului merg în repo-ul privat `tranislan/date`, câte un fișier JSON pe aplicație. Câștigă ultima modificare a fiecărei înregistrări. Modulul: `SINC.dev` (`start`, `atins`, `run`, `panou`).
3. **Google Calendar**: Matchday trimite lista meciurilor programate scriptului din `unelte/calendar.gs`, după fiecare modificare.

Utilizatorul lucrează în versiunea de pe GitHub, pe Mac și pe iPhone. Versiunea din Claude este sursa datelor preluate automat (vreme, drumuri, clasamente, portal).

## Zona de sus pe iPhone
iOS estompează singur zona ceasului și încă circa 40 px sub ea; nu se poate opri din pagină. Un element `position:fixed` lipit de marginea de sus o transformă în bandă opacă. De aceea navigarea stă într-un iframe `position:absolute`, iar cardul de indicații începe sub zona estompată (`.ios`, `--sx` în `live/index.html`). Iconul utilizatorului a fost instalat cu bara `default`: pagina începe sub ceas, `env(safe-area-inset-top)` este 0, iar în zona ceasului se vede doar conținut derulat. `LIV.sus()` din `shell.js` ridică harta cu acea înălțime.

## La fiecare versiune nouă
Se rulează `python3 unelte/versiune.py`: schimbă versiunile din `sw.js` și adresa navigării; altfel dispozitivele păstrează versiunea veche. Un fișier nou se adaugă și în lista `A`. Aplicația se reîncarcă singură după ce găsește versiunea nouă.

## Aplicație nouă
- **Cu date private**: folder nou aici, cu `date/sinc.js`, după modelul `hub/shell.js`; verificare minimă a datelor în `publica.mjs`.
- **Publică, pentru vizitatori**: repo separat, ca să aibă adresa și limitele ei.
- Artifactele și Airtable se citesc; se modifică numai la cerere.
