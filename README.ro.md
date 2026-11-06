<div align="center">

<img src="public/icons/icon128.png" alt="" width="80" height="80">

# Kick Chat Translator

Citește chatul oricărui stream de pe Kick în limba ta și răspunde în limba canalului.<br>
Gratuit, fără cont, nimic de configurat. 43 de limbi, în chat și în extensia însăși.

**[Adaugă în Chrome, Brave sau Edge](https://chromewebstore.google.com/detail/kick-chat-translator/nkkjmbkmacbdkboijmnhjnblcaiclhni)** &nbsp;·&nbsp; **[Adaugă în Firefox](https://addons.mozilla.org/firefox/addon/kick-chat-translator/)** &nbsp;·&nbsp; [Discord](https://discord.gg/udDzxQRyQ9)

[![Chrome Web Store](https://img.shields.io/chrome-web-store/v/nkkjmbkmacbdkboijmnhjnblcaiclhni?label=Chrome%20Web%20Store&color=53fc18)](https://chromewebstore.google.com/detail/kick-chat-translator/nkkjmbkmacbdkboijmnhjnblcaiclhni)
[![Utilizatori Chrome](https://img.shields.io/chrome-web-store/users/nkkjmbkmacbdkboijmnhjnblcaiclhni?label=utilizatori&color=53fc18)](https://chromewebstore.google.com/detail/kick-chat-translator/nkkjmbkmacbdkboijmnhjnblcaiclhni)
[![Firefox Add-on](https://img.shields.io/amo/v/kick-chat-translator?label=Firefox%20Add-on&color=53fc18)](https://addons.mozilla.org/firefox/addon/kick-chat-translator/)
[![CI](https://github.com/kilworks/kick-chat-translator/actions/workflows/ci.yml/badge.svg)](https://github.com/kilworks/kick-chat-translator/actions/workflows/ci.yml)
[![MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

[English](README.md) · [Français](README.fr.md) · [Español](README.es.md) · [Português (Portugal)](README.pt-PT.md) · [Português (Brasil)](README.pt-BR.md) · [Deutsch](README.de.md) · [Italiano](README.it.md) · [Nederlands](README.nl.md) · [Polski](README.pl.md) · [Svenska](README.sv.md) · [Čeština](README.cs.md) · [Slovenčina](README.sk.md) · [Русский](README.ru.md) · [Українська](README.uk.md) · [Türkçe](README.tr.md) · [العربية](README.ar.md) · [עברית](README.he.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [简体中文](README.zh-CN.md) · [繁體中文](README.zh-TW.md) · [ไทย](README.th.md) · [Tiếng Việt](README.vi.md) · [Bahasa Indonesia](README.id.md) · [हिन्दी](README.hi.md) · [Suomi](README.fi.md) · [Norsk](README.no.md) · [Dansk](README.da.md) · [Ελληνικά](README.el.md) · [Magyar](README.hu.md) · [Български](README.bg.md) · [Català](README.ca.md) · [Slovenščina](README.sl.md) · [Eesti](README.et.md) · [Lietuvių](README.lt.md) · [Latviešu](README.lv.md) · [فارسی](README.fa.md) · [বাংলা](README.bn.md) · [தமிழ்](README.ta.md) · [Bahasa Melayu](README.ms.md) · [Filipino](README.tl.md) · [粵語](README.yue.md)

<img src="screenshots/demo.gif" alt="Mesaje de chat în spaniolă sosesc pe rând, fiecare cu traducerea în engleză dedesubt; apoi se tastează un răspuns în engleză, apare o previzualizare în spaniolă deasupra casetei de chat, iar Tab o pune în locul textului" width="360">

[Vezi-l pe un chat real](https://www.youtube.com/watch?v=NoGJeUrwy9o)

</div>

## Cum funcționează

1. Instalează-o și deschide orice stream de pe Kick. O bară verde în partea de sus a chatului arată că e pornită.
2. Fiecare mesaj primește traducerea chiar dedesubt, pe măsură ce sosește, în limba browserului tău. Atât la
   streamurile live, cât și la reluările VOD.
3. Scrie un răspuns în limba ta. O previzualizare deasupra casetei de chat îl arată în limba canalului:
   apasă Tab sau dă clic pe ea, iar varianta aceea înlocuiește ce ai scris.

Limba canalului e citită chiar de la Kick, așa că nu ai nimic de configurat. Ambele limbi se pot schimba din
setări, iar limba de citire poate fi ținută minte separat pentru fiecare canal.

## Ce primești

- **43 de limbi**, inclusiv cele scrise de la dreapta la stânga (araba, ebraica, persana), cu variantele
  regionale păstrate separat (portugheza braziliană și cea europeană, chineza simplificată și cea tradițională,
  cantoneza)
- **Extensia le vorbește și ea**: setările, fereastra popup și bara din chat sunt în toate cele 43, alese dintr-un
  meniu cu steaguri
- **Gratuit din prima** cu Google Translate. Adaugă propria cheie DeepL gratuită pentru limbi europene mai bune;
  MyMemory și Lingva preiau când un motor cade
- **Traducere pe dispozitiv** în Chrome și Edge, acolo unde o oferă browserul: 22 ms în loc de 1,6 s, iar textul
  nu iese niciodată din calculatorul tău
- **Filtre**: ignoră boții, dă mute utilizatorilor sau canalelor, ascunde rândurile care conțin un cuvânt, tradu
  doar limbile alese de tine
- **Făcut pentru chaturi rapide**: emote-urile 7TV rămân cum sunt, spamul de emoji și linkurile sunt eliminate
  înainte să se trimită ceva, un glosar pentru nume pe care motoarele le strică, un cache de traduceri
- **Patru stiluri de afișare**: sub mesaj, pe același rând, în locul lui sau doar la trecerea cursorului
- **Pauză pe un singur canal** din bara chatului, fără să le oprești pe celelalte. Schimbarea canalului sau
  actualizarea extensiei lasă filele deschise să traducă în continuare, fără reîncărcare
- Chrome, Brave, Edge și Firefox

| Chatul, tradus pe măsură ce derulează | Fereastra popup din bara de instrumente |
|---|---|
| <img src="screenshots/chat.png" alt="Chat Kick în care fiecare mesaj în spaniolă are dedesubt traducerea în engleză, cu bara de stare a extensiei deasupra listei" width="360"> | <img src="screenshots/popup.png" alt="Fereastra popup a extensiei cu limba țintă, modul de afișare, lista de servicii și numărul de cereri din ziua respectivă" width="360"> |

| Ce scrii, înainte să trimiți | Alege o limbă sau las-o să aleagă singură |
|---|---|
| <img src="screenshots/compose.png" alt="Caseta de scriere cu un mesaj în engleză și, deasupra ei, o previzualizare cu varianta în spaniolă care va fi trimisă" width="360"> | <img src="screenshots/languages.png" alt="O grilă cu steaguri și nume de limbi, cu căutare, în care limba canalului însuși apare prima" width="360"> |

<sub>Capturile sunt făcute cu versiunea finală, într-o cameră de chat pe care acest repository o inventează:
numele de utilizator și mesajele sunt inventate, iar traducerile sunt răspunse local, așa că numele niciunei
persoane reale nu ajunge pe această pagină.</sub>

## Instalare

[Chrome, Brave, Edge: Chrome Web Store](https://chromewebstore.google.com/detail/kick-chat-translator/nkkjmbkmacbdkboijmnhjnblcaiclhni)
&nbsp;·&nbsp;
[Firefox: Mozilla Add-ons](https://addons.mozilla.org/firefox/addon/kick-chat-translator/)

Versiunile din magazine se actualizează singure.

<details>
<summary>Instalare manuală, dintr-un zip de release</summary>

Descarcă zipul pentru browserul tău de la [Releases](https://github.com/kilworks/kick-chat-translator/releases/latest) și dezarhivează-o.

- Chrome, Brave, Edge (`…-chromium.zip`): deschide `chrome://extensions`, pornește modul dezvoltator, dă clic pe Load unpacked și alege folderul.
- Firefox 121+ (`…-firefox.zip`): deschide `about:debugging#/runtime/this-firefox`, dă clic pe Load Temporary Add-on și alege `manifest.json`.

Dacă e instalată și versiunea din magazin, oprește-o mai întâi, altfel fiecare mesaj e tradus de două ori. O
copie instalată așa nu se actualizează singură: pictograma ei afișează o insignă când există o versiune mai
nouă, iar fereastra popup trimite la magazin.

</details>

## Motoare de traducere

Patru servicii înlănțuite: când unul cade, îl preia următorul. Ordinea o stabilești tu.

| Serviciu | Cheie | Notă |
|---|---|---|
| Google | niciuna | cel implicit, merge din prima |
| DeepL | gratuită | cea mai bună calitate, [cheie gratuită](https://www.deepl.com/pro-api) pentru 1 milion de caractere pe lună |
| MyMemory | niciuna | de rezervă |
| Lingva | niciuna | de rezervă, pe o instanță publică, dacă nu îl îndrepți spre a ta |

Traducătorul integrat al Chromium e mai rapid decât toate. Măsurat pe un canal live: 22 ms de la apariția unui
mesaj până la traducerea lui pe ecran, față de 1618 ms prin lanțul din cloud, fără rețea și fără cotă. Chrome și
Edge 138 și mai noi îl pot oferi, deși nu toate copiile îl au, iar pentru fiecare pereche de limbi modelul trebuie
descărcat o singură dată, cu un clic din bară. Firefox nu îl are. Oriunde lipsește, preia lanțul din cloud și
nimic nu se strică.

## Setări

Dă clic pe rotița din bara chatului sau clic dreapta pe pictograma extensiei și alege „Setări”.

- **Servicii**: ordinea motoarelor, cheia ta DeepL și modul: întâi pe dispozitiv, întâi cloud sau doar pe dispozitiv
- **Afișare**: limba țintă, stilul de afișare, textul original și eticheta limbii, dimensiunea textului,
  spațierea între rânduri, fontul, culoarea de accent, tema chatului, previzualizarea la scriere și ce face clicul pe ea
- **Filtre**: boți, utilizatori, canale, cuvinte-cheie, limbi sursă și un glosar de înlocuiri
- **Avansat**: dimensiunea și durata de viață a cache-ului, cereri simultane, o limită de cereri pe canal,
  copie de rezervă și restaurare
- **Activitate**: mesaje traduse, accesări ale cache-ului, fiecare limbă văzută în chat și de ce fiecare dintre
  ultimele 50 de rânduri a fost tradus sau lăsat în pace
- **Tastatură**: Alt+T pornește sau oprește traducerea chatului, Alt+W previzualizarea la scriere
- Butonul de limbă din bara de acțiuni a chatului: un clic comută între limba canalului și ultima ta alegere,
  menținerea apăsată deschide lista, iar două litere tastate o filtrează

## Limbi acceptate

engleză · franceză · spaniolă · portugheză · portugheză (Brazilia) · germană · italiană · olandeză · poloneză · suedeză · cehă · slovacă · română · rusă · ucraineană · turcă · arabă · ebraică · japoneză · coreeană · chineză (simplificată) · chineză (tradițională) · thailandeză · vietnameză · indoneziană · hindi · finlandeză · norvegiană · daneză · greacă · maghiară · bulgară · catalană · slovenă · estonă · lituaniană · letonă · persană · bengaleză · tamilă · malaeză · filipineză · cantoneză

Chatul se traduce în oricare dintre ele, iar interfața extensiei însăși este disponibilă în fiecare.

## Confidențialitate

Niciun cont, nici un server de-al meu și nicio analiză, cu excepția cazului în care vă înscrieți pentru un număr anonim zilnic trimis către Google Analytics (motoare utilizate, erori, viteză, niciodată mesajele, numele sau canalele dvs.). Mesajele din chat merg la serviciul de traducere ales de tine și
nicăieri altundeva, iar în modul pe dispozitiv nici acolo. O copie instalată dintr-un magazin nu face nicio altă
cerere. O copie instalată manual întreabă GitHub care e ultimul tag de versiune, cel mult o dată la șase ore, ca
să știe dacă afișează insigna de actualizare. [Detalii](PRIVACY.md)

## Întrebări frecvente

**Mesajele nu se traduc.**
Deschide fila Activitate din setări și apasă „Citește deciziile”: listează ultimele 50 de rânduri și spune de ce
fiecare a fost tradus sau lăsat în pace. Cele mai multe rânduri sărite sunt sărite intenționat. Într-o sesiune
live, 213 din 234 erau același utilizator care se repeta, 9 erau prea scurte, 7 erau doar emoji sau râsete, iar 1
era deja în limba de citire. Dacă fila nu arată nimic, extensia nu vede chatul: te rog deschide un issue.

**Bara verde a dispărut.**
Reîmprospătează pagina. Dacă se întâmplă din nou, deschide un [issue](https://github.com/kilworks/kick-chat-translator/issues)
cu canalul și ce ai făcut înainte.

**Cum obțin traduceri mai bune?**
Adaugă o cheie DeepL gratuită în setări. Planul gratuit acoperă un milion de caractere pe lună, iar DeepL e
folosit doar pentru perechile de limbi la care întrece motoarele gratuite.

**Ce stil de afișare să folosesc?**
Sub mesaj. Celelalte trei merg, dar sunt încă în curs de ajustare.

**Pot folosi extensia în limba mea?**
Da. Urmează limba browserului, iar meniul din partea de sus a setărilor o schimbă în oricare dintre cele 43.

**Merge la reluările VOD?**
Da, la fel ca la streamurile live.

**S-a stricat după o actualizare Kick.**
Kick își schimbă uneori felul în care e construit chatul. Deschide un [issue](https://github.com/kilworks/kick-chat-translator/issues)
și se repară.

**E făcută de Kick?**
Nu. E un proiect open-source independent, fără legătură cu Kick.

## Noutăți

În 3.2.0:

- Setările, fereastra popup și bara din chat vorbesc toate cele 43 de limbi în care traduce extensia, nu 10, cu ebraica și persana de la dreapta la stânga, ca araba
- Cele zece limbi pe care le vorbea deja au fost rescrise ca să sune ca scrise direct în limba respectivă, nu cuvânt cu cuvânt din engleză
- Meniul limbii interfeței arată steagul fiecărei limbi și merge de la tastatură

Fiecare versiune, cu ce s-a schimbat și măsurătoarea din spate:
[Releases](https://github.com/kilworks/kick-chat-translator/releases) și [CHANGELOG.md](CHANGELOG.md).

## Dezvoltare

```bash
git clone https://github.com/kilworks/kick-chat-translator.git
cd kick-chat-translator
npm ci
npm run release:check    # typecheck, lint, unit tests, build: the gate every package goes through
npm run build:firefox    # Firefox build, same dist/ folder
npm run package:all      # both zips, in release/
npm run dev              # HMR
```

Build-urile sunt reproductibile: același commit dă zipuri identice octet cu octet pe orice mașină, verificat
construind un `git archive` al tagului într-un folder gol și comparând hash-urile.

Pe lângă testele unitare, 42 de verificări offline încarcă extensia construită într-un browser real, o folosesc
și verifică ce face, cu pagina servită local și motorul de traducere răspunzând local. Au nevoie de Playwright,
care nu e dependență în mod deliberat: indică în `UX_KIT` un folder al cărui `node_modules` îl conține, sau
rulează `npm i -D playwright`.

```bash
node test/e2e/run-gates.mjs --headless                  # all 42, no window
node test/e2e/store-shots-fixture.mjs --lang=ja         # the store screenshots, in one listing language
node test/e2e/store-shots-fixture.mjs --gif             # English store screenshots, the README images and this GIF
```

Textele interfeței stau în `src/shared/i18n/` (popup și setări, cu textul englezesc drept cheie) și în
`src/content/i18n/` (bara din chat, cu id drept cheie și textul englezesc ca rezervă), un fișier pe limbă;
testele cer fiecărui fișier setul complet de chei. Textele pentru magazine sunt în [store/](store/), iar o
versiune este un tag de versiune: CI-ul o construiește, o verifică și o publică în ambele magazine.

Stack: Manifest V3, Vite, TypeScript, Preact, Tailwind.

## Proiecte înrudite

- [kick-ad-blocker](https://github.com/kilworks/kick-ad-blocker), blochează reclamele pre-roll și cele suprapuse de pe Kick
- [kick-core](https://github.com/kilworks/kick-core), clientul gateway-ului în timp real, comun acestor extensii
- [kickbus](https://github.com/kilworks/kickbus), webhook-urile oficiale Kick, retransmise către boți locali prin SSE
- [kick-drops-miner](https://github.com/kilworks/kick-drops-miner), aplicație Windows care avansează timpul de vizionare pentru drops Kick

## Licență

MIT. Fără legătură cu Kick.
