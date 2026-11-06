<div align="center">

<img src="public/icons/icon128.png" alt="" width="80" height="80">

# Kick Chat Translator

Čítaj chat každého streamu na Kicku vo svojom jazyku a odpovedaj v jazyku kanála.<br>
Zadarmo, bez účtu, nič sa nenastavuje. 43 jazykov, v chate aj v samotnom rozšírení.

**[Pridať do Chrome, Brave alebo Edge](https://chromewebstore.google.com/detail/kick-chat-translator/nkkjmbkmacbdkboijmnhjnblcaiclhni)** &nbsp;·&nbsp; **[Pridať do Firefoxu](https://addons.mozilla.org/firefox/addon/kick-chat-translator/)** &nbsp;·&nbsp; [Discord](https://discord.gg/udDzxQRyQ9)

[![Chrome Web Store](https://img.shields.io/chrome-web-store/v/nkkjmbkmacbdkboijmnhjnblcaiclhni?label=Chrome%20Web%20Store&color=53fc18)](https://chromewebstore.google.com/detail/kick-chat-translator/nkkjmbkmacbdkboijmnhjnblcaiclhni)
[![Chrome users](https://img.shields.io/chrome-web-store/users/nkkjmbkmacbdkboijmnhjnblcaiclhni?label=users&color=53fc18)](https://chromewebstore.google.com/detail/kick-chat-translator/nkkjmbkmacbdkboijmnhjnblcaiclhni)
[![Firefox Add-on](https://img.shields.io/amo/v/kick-chat-translator?label=Firefox%20Add-on&color=53fc18)](https://addons.mozilla.org/firefox/addon/kick-chat-translator/)
[![CI](https://github.com/kilworks/kick-chat-translator/actions/workflows/ci.yml/badge.svg)](https://github.com/kilworks/kick-chat-translator/actions/workflows/ci.yml)
[![MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

[English](README.md) · [Français](README.fr.md) · [Español](README.es.md) · [Português (Portugal)](README.pt-PT.md) · [Português (Brasil)](README.pt-BR.md) · [Deutsch](README.de.md) · [Italiano](README.it.md) · [Nederlands](README.nl.md) · [Polski](README.pl.md) · [Svenska](README.sv.md) · [Čeština](README.cs.md) · [Română](README.ro.md) · [Русский](README.ru.md) · [Українська](README.uk.md) · [Türkçe](README.tr.md) · [العربية](README.ar.md) · [עברית](README.he.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [简体中文](README.zh-CN.md) · [繁體中文](README.zh-TW.md) · [ไทย](README.th.md) · [Tiếng Việt](README.vi.md) · [Bahasa Indonesia](README.id.md) · [हिन्दी](README.hi.md) · [Suomi](README.fi.md) · [Norsk](README.no.md) · [Dansk](README.da.md) · [Ελληνικά](README.el.md) · [Magyar](README.hu.md) · [Български](README.bg.md) · [Català](README.ca.md) · [Slovenščina](README.sl.md) · [Eesti](README.et.md) · [Lietuvių](README.lt.md) · [Latviešu](README.lv.md) · [فارسی](README.fa.md) · [বাংলা](README.bn.md) · [தமிழ்](README.ta.md) · [Bahasa Melayu](README.ms.md) · [Filipino](README.tl.md) · [粵語](README.yue.md)

<img src="screenshots/demo.gif" alt="Španielske správy v chate prichádzajú jedna po druhej, každá s anglickým prekladom pod sebou; potom sa píše odpoveď po anglicky, nad poľom chatu sa objaví španielsky náhľad a Tab ho vloží" width="360">

[Pozri si to v skutočnom chate](https://www.youtube.com/watch?v=NoGJeUrwy9o)

</div>

## Ako to funguje

1. Nainštaluj rozšírenie a otvor ľubovoľný stream na Kicku. Zelená lišta navrchu chatu ukazuje, že beží.
2. Každá správa dostane preklad hneď pod sebou, len čo príde, v jazyku tvojho prehliadača. Pri živých
   streamoch aj pri záznamoch VOD.
3. Odpoveď napíš vo svojom jazyku. Náhľad nad poľom chatu ju ukáže v jazyku kanála: stlač Tab alebo naň
   klikni a táto verzia nahradí to, čo si napísal.

Jazyk kanála sa zisťuje priamo z Kicku, takže nie je čo nastavovať. Oba jazyky sa dajú zmeniť v nastaveniach
a jazyk čítania si možno nechať zapamätať pre každý kanál zvlášť.

## Čo dostaneš

- **43 jazykov**, aj tie písané sprava doľava (arabčina, hebrejčina, perzština), s oddelenými regionálnymi
  variantmi (brazílska a európska portugalčina, zjednodušená a tradičná čínština, kantónčina)
- **Rozšírenie nimi hovorí aj samo**: nastavenia, vyskakovacie okno aj lišta chatu vo všetkých 43, na výber
  z ponuky s vlajkami
- **Zadarmo hneď po inštalácii** cez Google Translate. Pridaj si vlastný bezplatný kľúč DeepL pre lepšie
  európske jazyky; keď prekladač zlyhá, prevezmú to MyMemory a Lingva
- **Preklad priamo v zariadení** v Chrome a Edge, ak ho prehliadač ponúka: 22 ms namiesto 1,6 s a text
  nikdy neopustí tvoj počítač
- **Filtre**: preskakovanie botov, stlmenie používateľov alebo kanálov, skrývanie riadkov so zadaným slovom,
  preklad len vybraných jazykov
- **Robené pre rýchle chaty**: emotes z 7TV ostanú také, aké sú, spam emoji a odkazy sa odstránia skôr, než sa
  niečo odošle, slovník pre mená, ktoré prekladače komolia, a vyrovnávacia pamäť prekladov
- **Štyri štýly zobrazenia**: pod správou, na tom istom riadku, namiesto nej, alebo len pri nabehnutí myšou
- **Pozastav jeden kanál** z lišty chatu bez zastavenia ostatných. Prepnutie kanála alebo aktualizácia
  rozšírenia nechá otvorené karty ďalej prekladať, bez obnovenia stránky
- Chrome, Brave, Edge a Firefox

| Chat preložený za behu | Vyskakovacie okno na paneli |
|---|---|
| <img src="screenshots/chat.png" alt="Chat na Kicku, v ktorom každá španielska správa má pod sebou anglický preklad, so stavovou lištou rozšírenia nad zoznamom" width="360"> | <img src="screenshots/popup.png" alt="Vyskakovacie okno rozšírenia s cieľovým jazykom, spôsobom zobrazenia, zoznamom poskytovateľov a dnešným počtom požiadaviek" width="360"> |

| Čo píšeš, ešte než to odošleš | Vyber jazyk, alebo ho nechaj vybrať |
|---|---|
| <img src="screenshots/compose.png" alt="Pole na písanie s anglickou správou a nad ním náhľad španielskej verzie, ktorá sa odošle" width="360"> | <img src="screenshots/languages.png" alt="Vyhľadávacia mriežka vlajok a názvov jazykov, s jazykom kanála na prvom mieste" width="360"> |

<sub>Nasnímané z vydaného buildu v chatovacej miestnosti, ktorú si tento repozitár vytvára sám: používateľské
mená a správy sú vymyslené a preklady sa odpovedajú lokálne, takže sa na túto stránku nedostane prezývka
žiadneho skutočného človeka.</sub>

## Inštalácia

[Chrome, Brave, Edge: Chrome Web Store](https://chromewebstore.google.com/detail/kick-chat-translator/nkkjmbkmacbdkboijmnhjnblcaiclhni)
&nbsp;·&nbsp;
[Firefox: Mozilla Add-ons](https://addons.mozilla.org/firefox/addon/kick-chat-translator/)

Kópie z obchodov sa aktualizujú samy.

<details>
<summary>Ručná inštalácia zo zipu vydania</summary>

Stiahni si zip pre svoj prehliadač z [Releases](https://github.com/kilworks/kick-chat-translator/releases/latest) a rozbaľ ho.

- Chrome, Brave, Edge (`…-chromium.zip`): otvor `chrome://extensions`, zapni režim pre vývojárov, klikni na Načítať rozbalené, vyber priečinok.
- Firefox 121+ (`…-firefox.zip`): otvor `about:debugging#/runtime/this-firefox`, klikni na Načítať dočasný doplnok, vyber `manifest.json`.

Ak je nainštalovaná aj verzia z obchodu, najprv ju vypni, inak sa každá správa preloží dvakrát. Kópia
nainštalovaná takto sa sama neaktualizuje: keď existuje novšia verzia, na jej ikone sa zobrazí odznak
a vyskakovacie okno odkazuje do obchodu.

</details>

## Prekladače

Štyria poskytovatelia za sebou: keď jeden zlyhá, prevezme ďalší. Poradie si nastavuješ ty.

| Poskytovateľ | Kľúč | Poznámka |
|---|---|---|
| Google | žiadny | predvolený, funguje hneď |
| DeepL | bezplatný | najlepšia kvalita, [bezplatný kľúč](https://www.deepl.com/pro-api) na 1 milión znakov mesačne |
| MyMemory | žiadny | záloha |
| Lingva | žiadny | záloha, na verejnej inštancii, kým ju nenasmeruješ na vlastnú |

Vstavaný prekladač Chromia je rýchlejší než všetky ostatné. Namerané na živom kanáli: 22 ms od zobrazenia
správy po preklad na obrazovke, oproti 1618 ms cez reťazec v cloude, bez siete a bez limitu. Chrome a Edge od
verzie 138 ho môžu ponúkať, no nie každá kópia ho má a každý jazykový pár potrebuje jednorazové stiahnutie
modelu, jedným kliknutím z lišty. Firefox ho nemá. Všade, kde chýba, prevezme reťazec v cloude a nič sa
nepokazí.

## Nastavenia

Klikni na ozubené koliesko na lište chatu alebo klikni pravým tlačidlom na ikonu rozšírenia a vyber Možnosti.

- **Poskytovatelia**: poradie prekladačov, tvoj kľúč DeepL a režim: najprv v zariadení, najprv cloud, alebo len v zariadení
- **Zobrazenie**: cieľový jazyk, štýl zobrazenia, pôvodný text a odznak jazyka, veľkosť textu, riadkovanie,
  písmo, farba zvýraznenia, motív chatu, náhľad pri písaní a čo sa stane po kliknutí naň
- **Filtre**: boti, používatelia, kanály, kľúčové slová, zdrojové jazyky a slovník náhrad
- **Rozšírené**: veľkosť a životnosť vyrovnávacej pamäte, súbežné požiadavky, limit požiadaviek na kanál, záloha a obnova
- **Aktivita**: preložené správy, zásahy vo vyrovnávacej pamäti, každý jazyk videný v chate a dôvod, prečo sa
  každý z posledných 50 riadkov preložil alebo preskočil
- **Klávesnica**: Alt+T zapína a vypína preklad chatu, Alt+W náhľad pri písaní
- Tlačidlo jazyka na lište akcií chatu: jedno kliknutie prepína medzi jazykom kanála a naposledy
  zvoleným, podržanie otvorí zoznam, napísanie dvoch písmen ho prefiltruje

## Podporované jazyky

angličtina · francúzština · španielčina · portugalčina · portugalčina (Brazília) · nemčina · taliančina · holandčina · poľština · švédčina · čeština · slovenčina · rumunčina · ruština · ukrajinčina · turečtina · arabčina · hebrejčina · japončina · kórejčina · čínština (zjednodušená) · čínština (tradičná) · thajčina · vietnamčina · indonézština · hindčina · fínčina · nórčina · dánčina · gréčtina · maďarčina · bulharčina · katalánčina · slovinčina · estónčina · litovčina · lotyština · perzština · bengálčina · tamilčina · malajčina · filipínčina · kantónčina

Chat sa dá preložiť do ktoréhokoľvek z nich a rozhranie samotného rozšírenia je dostupné v každom z nich.

## Súkromie

Žiadny účet, žiadny môj server a žiadne analýzy, pokiaľ sa neprihlásite do denného anonymného počítania odosielaného do služby Google Analytics (použité motory, chyby, rýchlosť, nikdy nie vaše správy, mená alebo kanály). Správy z chatu idú k poskytovateľovi prekladu, ktorého si
vybral, a nikam inam, a v režime v zariadení ani tam nie. Kópia nainštalovaná z obchodu nerobí žiadne iné
požiadavky. Ručne nainštalovaná kópia sa pýta GitHubu na tag najnovšieho vydania, najviac raz za šesť hodín,
aby vedela, či má ukázať odznak aktualizácie. [Podrobnosti](PRIVACY.md)

## FAQ

**Správy sa neprekladajú.**
Otvor kartu Aktivita v nastaveniach a stlač "Načítať rozhodnutia": zobrazí posledných 50 riadkov a dôvod, prečo
sa každý preložil alebo preskočil. Väčšina preskočených riadkov sa preskakuje zámerne. Pri jednej živej relácii
bolo 213 z 234 ten istý používateľ, čo sa opakoval, 9 bolo príliš krátkych, 7 boli len emoji alebo smiech
a 1 bol už v jazyku čítania. Ak karta nezobrazuje vôbec nič, rozšírenie chat nevidí: otvor, prosím, issue.

**Zelená lišta zmizla.**
Obnov stránku. Ak sa to zopakuje, otvor [issue](https://github.com/kilworks/kick-chat-translator/issues)
s názvom kanála a tým, čo si robil predtým.

**Ako dosiahnuť lepšie preklady?**
Pridaj v nastaveniach bezplatný kľúč DeepL. Bezplatný limit pokryje milión znakov mesačne a DeepL sa používa
len pri jazykových pároch, kde poráža bezplatné prekladače.

**Aký štýl zobrazenia mám použiť?**
Pod správou. Ostatné tri fungujú, ale stále sa dolaďujú.

**Môžem rozšírenie používať vo svojom jazyku?**
Áno. Riadi sa jazykom tvojho prehliadača a ponuka navrchu nastavení ho prepne na ktorýkoľvek zo 43.

**Funguje to aj pri záznamoch VOD?**
Áno, rovnako ako pri živých streamoch.

**Po aktualizácii Kicku to prestalo fungovať.**
Kick občas zmení, ako je jeho chat postavený. Otvor [issue](https://github.com/kilworks/kick-chat-translator/issues)
a opraví sa to.

**Robí to Kick?**
Nie. Je to nezávislý open-source projekt, nepridružený ku Kicku.

## Čo je nové

Vo verzii 3.2.0:

- Nastavenia, vyskakovacie okno a lišta chatu hovoria vo všetkých 43 jazykoch, do ktorých rozšírenie prekladá, nie v 10, pričom hebrejčina a perzština sa píšu sprava doľava ako arabčina
- Desať jazykov, ktoré už ovládalo, sa prepísalo tak, aby znelo, akoby bolo písané priamo v danom jazyku, a nie slovo po slove z angličtiny
- Ponuka jazyka rozhrania ukazuje vlajku každého jazyka a funguje z klávesnice

Každé vydanie, s tým, čo sa zmenilo, a meraním, ktoré za tým stojí:
[Releases](https://github.com/kilworks/kick-chat-translator/releases) a [CHANGELOG.md](CHANGELOG.md).

## Vývoj

```bash
git clone https://github.com/kilworks/kick-chat-translator.git
cd kick-chat-translator
npm ci
npm run release:check    # typecheck, lint, unit tests, build: the gate every package goes through
npm run build:firefox    # Firefox build, same dist/ folder
npm run package:all      # both zips, in release/
npm run dev              # HMR
```

Buildy sú reprodukovateľné: ten istý commit dá na ktoromkoľvek stroji bajt po bajte rovnaké zipy, čo sa
overuje zostavením `git archive` tagu v prázdnom priečinku a porovnaním hashov.

Okrem unit testov 42 offline brán načíta zostavené rozšírenie do skutočného prehliadača, ovláda ho
a overuje, čo robí, pričom stránka sa servuje lokálne a prekladač odpovedá lokálne. Potrebujú Playwright,
ktorý zámerne nie je závislosťou: nasmeruj `UX_KIT` na priečinok, v ktorého `node_modules` je, alebo spusti
`npm i -D playwright`.

```bash
node test/e2e/run-gates.mjs --headless                  # all 42, no window
node test/e2e/store-shots-fixture.mjs --lang=ja         # the store screenshots, in one listing language
node test/e2e/store-shots-fixture.mjs --gif             # English store screenshots, the README images and this GIF
```

Texty rozhrania sú v `src/shared/i18n/` (vyskakovacie okno a možnosti, kľúčované anglickým textom)
a `src/content/i18n/` (lišta chatu, kľúčovaná id s anglickým textom ako zálohou), jeden súbor na jazyk;
testy vyžadujú od každého súboru plnú sadu kľúčov. Texty pre obchody
sú v [store/](store/) a vydanie je tag verzie: CI ho zostaví, skontroluje a zverejní v oboch obchodoch.

Stack: Manifest V3, Vite, TypeScript, Preact, Tailwind.

## Súvisiace projekty

- [kick-ad-blocker](https://github.com/kilworks/kick-ad-blocker), blokuje pre-roll a overlay reklamy na Kicku
- [kick-core](https://github.com/kilworks/kick-core), klient realtime brány zdieľaný týmito rozšíreniami
- [kickbus](https://github.com/kilworks/kickbus), oficiálne webhooky Kicku preposielané lokálnym botom cez SSE
- [kick-drops-miner](https://github.com/kilworks/kick-drops-miner), aplikácia pre Windows, ktorá posúva čas sledovania pre dropy na Kicku

## Licencia

MIT. Nepridružené ku Kicku.
