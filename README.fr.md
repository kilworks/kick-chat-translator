<div align="center">

<img src="public/icons/icon128.png" alt="" width="80" height="80">

# Kick Chat Translator

Lis le chat de n'importe quel stream Kick dans ta langue, et réponds dans celle de la chaîne.<br>
Gratuit, sans compte, rien à configurer. 43 langues, dans le chat et dans l'extension elle-même.

**[Ajouter à Chrome, Brave ou Edge](https://chromewebstore.google.com/detail/kick-chat-translator/nkkjmbkmacbdkboijmnhjnblcaiclhni)** &nbsp;·&nbsp; **[Ajouter à Firefox](https://addons.mozilla.org/firefox/addon/kick-chat-translator/)** &nbsp;·&nbsp; [Discord](https://discord.gg/udDzxQRyQ9)

[![Chrome Web Store](https://img.shields.io/chrome-web-store/v/nkkjmbkmacbdkboijmnhjnblcaiclhni?label=Chrome%20Web%20Store&color=53fc18)](https://chromewebstore.google.com/detail/kick-chat-translator/nkkjmbkmacbdkboijmnhjnblcaiclhni)
[![Utilisateurs Chrome](https://img.shields.io/chrome-web-store/users/nkkjmbkmacbdkboijmnhjnblcaiclhni?label=utilisateurs&color=53fc18)](https://chromewebstore.google.com/detail/kick-chat-translator/nkkjmbkmacbdkboijmnhjnblcaiclhni)
[![Firefox Add-on](https://img.shields.io/amo/v/kick-chat-translator?label=Firefox%20Add-on&color=53fc18)](https://addons.mozilla.org/firefox/addon/kick-chat-translator/)
[![CI](https://github.com/kilworks/kick-chat-translator/actions/workflows/ci.yml/badge.svg)](https://github.com/kilworks/kick-chat-translator/actions/workflows/ci.yml)
[![MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

[English](README.md) · [Español](README.es.md) · [Português (Portugal)](README.pt-PT.md) · [Português (Brasil)](README.pt-BR.md) · [Deutsch](README.de.md) · [Italiano](README.it.md) · [Nederlands](README.nl.md) · [Polski](README.pl.md) · [Svenska](README.sv.md) · [Čeština](README.cs.md) · [Slovenčina](README.sk.md) · [Română](README.ro.md) · [Русский](README.ru.md) · [Українська](README.uk.md) · [Türkçe](README.tr.md) · [العربية](README.ar.md) · [עברית](README.he.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [简体中文](README.zh-CN.md) · [繁體中文](README.zh-TW.md) · [ไทย](README.th.md) · [Tiếng Việt](README.vi.md) · [Bahasa Indonesia](README.id.md) · [हिन्दी](README.hi.md) · [Suomi](README.fi.md) · [Norsk](README.no.md) · [Dansk](README.da.md) · [Ελληνικά](README.el.md) · [Magyar](README.hu.md) · [Български](README.bg.md) · [Català](README.ca.md) · [Slovenščina](README.sl.md) · [Eesti](README.et.md) · [Lietuvių](README.lt.md) · [Latviešu](README.lv.md) · [فارسی](README.fa.md) · [বাংলা](README.bn.md) · [தமிழ்](README.ta.md) · [Bahasa Melayu](README.ms.md) · [Filipino](README.tl.md) · [粵語](README.yue.md)

<img src="screenshots/demo.gif" alt="Des messages de chat en espagnol arrivent un à un, chacun avec sa traduction anglaise en dessous ; puis une réponse en anglais est tapée, un aperçu en espagnol apparaît au-dessus de la boîte de chat, et Tab le met à la place" width="360">

[Voir sur un vrai chat](https://www.youtube.com/watch?v=NoGJeUrwy9o)

</div>

## Comment ça marche

1. Installe-la et ouvre n'importe quel stream Kick. Une barre verte en haut du chat indique qu'elle tourne.
2. Chaque message reçoit sa traduction juste en dessous dès son arrivée, dans la langue de ton navigateur.
   Ça marche en live comme en replay (VOD).
3. Écris une réponse dans ta langue. Un aperçu au-dessus de la boîte de chat la montre dans la langue de la
   chaîne : appuie sur Tab ou clique dessus, et cette version remplace ce que tu as tapé.

La langue de la chaîne est lue depuis Kick lui-même, donc rien à configurer. Les deux langues se changent
dans les réglages, et une langue de lecture peut être retenue par chaîne.

## Ce que tu obtiens

- **43 langues**, écritures de droite à gauche comprises (arabe, hébreu, persan), avec les variantes
  régionales bien séparées (portugais du Brésil et d'Europe, chinois simplifié et traditionnel, cantonais)
- **L'extension les parle aussi** : réglages, popup et barre du chat dans les 43, au choix dans un menu avec drapeaux
- **Gratuit d'emblée** avec Google Traduction. Ajoute ta propre clé DeepL gratuite pour de meilleures langues
  européennes ; MyMemory et Lingva prennent le relais quand un moteur échoue
- **Traduction en local** dans Chrome et Edge quand le navigateur la propose : 22 ms au lieu de 1,6 s, et
  le texte ne quitte jamais ta machine
- **Filtres** : ignorer les bots, mettre en sourdine des utilisateurs ou des chaînes, masquer les lignes
  contenant un mot, ne traduire que les langues que tu choisis
- **Pensée pour les chats rapides** : emotes 7TV laissées telles quelles, spam d'emojis et liens retirés avant
  tout envoi, un glossaire pour les noms que les moteurs massacrent, un cache de traductions
- **Quatre styles d'affichage** : sous le message, sur la même ligne, à sa place, ou seulement au survol
- **Mets une chaîne en pause** depuis la barre du chat sans arrêter les autres. Changer de chaîne ou mettre à
  jour l'extension laisse les onglets ouverts continuer à traduire, sans recharger
- Chrome, Brave, Edge et Firefox

| Le chat, traduit au fil du défilement | Le popup de la barre d'outils |
|---|---|
| <img src="screenshots/chat.png" alt="Chat Kick où chaque message en espagnol porte sa traduction anglaise en dessous, avec la barre d'état de l'extension au-dessus de la liste" width="360"> | <img src="screenshots/popup.png" alt="Le popup de l'extension avec la langue cible, le mode d'affichage, la liste des moteurs et le nombre de requêtes du jour" width="360"> |

| Ce que tu écris, avant de l'envoyer | Choisis une langue, ou laisse-le choisir |
|---|---|
| <img src="screenshots/compose.png" alt="La boîte de chat contenant un message en anglais, avec au-dessus un aperçu de la version espagnole qui sera envoyée" width="360"> | <img src="screenshots/languages.png" alt="Une grille avec recherche de drapeaux et de noms de langues, la langue de la chaîne en premier" width="360"> |

<sub>Captures prises sur la version publiée, dans un salon de chat que ce dépôt invente : les pseudos et les
messages sont fictifs et les traductions sont servies en local, donc aucun pseudo réel ne se retrouve sur cette page.</sub>

## Installation

[Chrome, Brave, Edge : Chrome Web Store](https://chromewebstore.google.com/detail/kick-chat-translator/nkkjmbkmacbdkboijmnhjnblcaiclhni)
&nbsp;·&nbsp;
[Firefox : Mozilla Add-ons](https://addons.mozilla.org/firefox/addon/kick-chat-translator/)

Les copies des stores se mettent à jour toutes seules.

<details>
<summary>Installer à la main, depuis un zip de release</summary>

Télécharge le zip de ton navigateur sur [Releases](https://github.com/kilworks/kick-chat-translator/releases/latest) et décompresse-le.

- Chrome, Brave, Edge (`…-chromium.zip`) : ouvre `chrome://extensions`, active le mode développeur, clique sur Charger l'extension non empaquetée, choisis le dossier.
- Firefox 121+ (`…-firefox.zip`) : ouvre `about:debugging#/runtime/this-firefox`, clique sur Charger un module complémentaire temporaire, choisis `manifest.json`.

Si la version du store est aussi installée, désactive-la d'abord, sinon chaque message est traduit deux fois.
Une copie installée ainsi ne se met pas à jour toute seule : son icône affiche un badge quand une version plus
récente existe, et le popup renvoie vers le store.

</details>

## Moteurs de traduction

Quatre moteurs en chaîne : quand l'un échoue, le suivant prend le relais. L'ordre est le tien.

| Moteur | Clé | Note |
|---|---|---|
| Google | aucune | le défaut, fonctionne d'emblée |
| DeepL | gratuite | la meilleure qualité, [clé gratuite](https://www.deepl.com/pro-api) pour 1 million de caractères par mois |
| MyMemory | aucune | secours |
| Lingva | aucune | secours, sur une instance publique sauf si tu pointes vers la tienne |

Le traducteur intégré de Chromium est plus rapide que tous les autres. Mesuré sur une chaîne en direct : 22 ms
entre l'apparition d'un message et sa traduction à l'écran, contre 1618 ms par la chaîne cloud, sans réseau et
sans quota. Chrome et Edge 138 et suivants peuvent le proposer, mais pas toutes les copies, et chaque paire de
langues demande de télécharger son modèle une fois, en un clic depuis la barre. Firefox ne l'a pas. Là où il
manque, la chaîne cloud prend le relais et rien ne casse.

## Réglages

Clique sur l'engrenage de la barre du chat, ou fais un clic droit sur l'icône de l'extension et choisis Options.

- **Moteurs** : ordre des moteurs, ta clé DeepL, et le mode : local d'abord, cloud d'abord, ou local uniquement
- **Affichage** : langue cible, style d'affichage, texte original et badge de langue, taille du texte,
  interligne, police, couleur d'accent, thème du chat, l'aperçu d'écriture et ce que fait un clic dessus
- **Filtres** : bots, utilisateurs, chaînes, mots-clés, langues source, et un glossaire de remplacements
- **Avancé** : taille et durée de vie du cache, requêtes simultanées, limite par chaîne, sauvegarde et restauration
- **Activité** : messages traduits, succès du cache, chaque langue vue dans le chat, et pourquoi chacune des 50
  dernières lignes a été traduite ou laissée de côté
- **Clavier** : Alt+T active ou désactive la traduction du chat, Alt+W l'aperçu d'écriture
- Le bouton de langue dans la barre d'actions du chat : un clic bascule entre la langue de la chaîne et ton
  dernier choix, un appui long ouvre la liste, taper deux lettres la filtre

## Langues prises en charge

Anglais · Français · Espagnol · Portugais · Portugais (Brésil) · Allemand · Italien · Néerlandais · Polonais · Suédois · Tchèque · Slovaque · Roumain · Russe · Ukrainien · Turc · Arabe · Hébreu · Japonais · Coréen · Chinois (simplifié) · Chinois (traditionnel) · Thaï · Vietnamien · Indonésien · Hindi · Finnois · Norvégien · Danois · Grec · Hongrois · Bulgare · Catalan · Slovène · Estonien · Lituanien · Letton · Persan · Bengali · Tamoul · Malais · Filipino · Cantonais

Le chat se traduit vers n'importe laquelle, et l'interface de l'extension existe dans chacune.

## Confidentialité

Pas de compte, pas de serveur à moi, et pas d'analytics sauf si tu acceptes un comptage quotidien anonyme envoyé à Google Analytics (moteurs utilisés, erreurs, vitesse, jamais tes messages, pseudos ou chaînes). Les messages du chat vont au moteur de traduction que tu
as choisi et nulle part ailleurs, et en mode local pas même là. Une copie installée depuis un store ne fait
aucune autre requête. Une copie installée à la main demande à GitHub le dernier tag de release, au plus toutes
les six heures, pour savoir s'il faut afficher son badge de mise à jour. [Détails](PRIVACY.md)

## FAQ

**Les messages ne sont pas traduits.**
Ouvre l'onglet Activité dans les réglages et appuie sur « Lire les décisions » : il liste les 50 dernières
lignes et dit pourquoi chacune a été traduite ou laissée de côté. La plupart des lignes ignorées le sont
volontairement. Sur une session en direct, 213 lignes sur 234 étaient le même utilisateur qui se répétait, 9
étaient trop courtes, 7 n'étaient que des emojis ou des rires, et 1 était déjà dans la langue de lecture. Si
l'onglet n'affiche rien du tout, l'extension ne voit pas le chat : ouvre une issue.

**La barre verte a disparu.**
Actualise la page. Si ça se reproduit, ouvre une [issue](https://github.com/kilworks/kick-chat-translator/issues)
avec la chaîne et ce que tu as fait juste avant.

**Comment avoir de meilleures traductions ?**
Ajoute une clé DeepL gratuite dans les réglages. L'offre gratuite couvre un million de caractères par mois, et
DeepL n'est dépensé que sur les paires de langues où il bat les moteurs gratuits.

**Quel style d'affichage choisir ?**
Sous le message. Les trois autres fonctionnent, et sont encore en cours de réglage.

**Je peux utiliser l'extension dans ma langue ?**
Oui. Elle suit la langue de ton navigateur, et le menu en haut des réglages la passe dans n'importe laquelle
des 43.

**Ça marche sur les replays VOD ?**
Oui, comme sur les lives.

**Ça a cassé après une mise à jour de Kick.**
Kick change parfois la façon dont son chat est construit. Ouvre une [issue](https://github.com/kilworks/kick-chat-translator/issues)
et ça sera corrigé.

**C'est fait par Kick ?**
Non. C'est un projet open source indépendant, sans lien avec Kick.

## Nouveautés

Dans la 3.2.0 :

- Les réglages, la fenêtre de l'icône et la barre du chat parlent les 43 langues vers lesquelles l'extension traduit, et non plus 10, avec l'hébreu et le persan de droite à gauche comme l'arabe
- Les dix langues déjà parlées ont été réécrites pour se lire comme écrites dans cette langue, pas mot à mot depuis l'anglais
- Le menu de la langue de l'interface affiche le drapeau de chaque langue et se commande au clavier

Chaque version, avec ce qui a changé et la mesure derrière :
[Releases](https://github.com/kilworks/kick-chat-translator/releases) et [CHANGELOG.md](CHANGELOG.md).

## Développement

```bash
git clone https://github.com/kilworks/kick-chat-translator.git
cd kick-chat-translator
npm ci
npm run release:check    # typecheck, lint, tests unitaires, build : le contrôle par lequel passe chaque paquet
npm run build:firefox    # build Firefox, dans le même dossier dist/
npm run package:all      # les deux zips, dans release/
npm run dev              # HMR
```

Les builds sont reproductibles : le même commit donne des zips identiques à l'octet sur n'importe quelle
machine, vérifié en construisant un `git archive` du tag dans un dossier vide et en comparant les hashs.

En plus des tests unitaires, 42 gates hors ligne chargent l'extension construite dans un vrai navigateur, la
pilotent et vérifient ce qu'elle fait, avec la page servie en local et le moteur de traduction répondu en
local. Elles ont besoin de Playwright, qui n'est volontairement pas une dépendance : pointe `UX_KIT` vers un
dossier dont le `node_modules` le contient, ou lance `npm i -D playwright`.

```bash
node test/e2e/run-gates.mjs --headless                  # les 42, sans fenêtre
node test/e2e/store-shots-fixture.mjs --lang=ja         # les captures du store, dans une langue de fiche
node test/e2e/store-shots-fixture.mjs --gif             # captures du store en anglais, les images du README et ce GIF
```

Les textes de l'interface vivent dans `src/shared/i18n/` (popup et options, indexés par le texte anglais) et
`src/content/i18n/` (barre du chat, indexés par id avec le texte anglais en repli), un fichier par langue ;
les tests imposent à chaque fichier le jeu de clés complet. Les textes des stores vivent dans
[store/](store/), et une release est un tag de version : la CI la construit, la vérifie et la publie sur les
deux stores.

Stack : Manifest V3, Vite, TypeScript, Preact, Tailwind.

## Projets liés

- [kick-ad-blocker](https://github.com/kilworks/kick-ad-blocker), bloque les pubs pre-roll et les overlays de Kick
- [kick-core](https://github.com/kilworks/kick-core), le client de la gateway temps réel partagé entre ces extensions
- [kickbus](https://github.com/kilworks/kickbus), webhooks officiels de Kick relayés vers des bots locaux par SSE
- [kick-drops-miner](https://github.com/kilworks/kick-drops-miner), application Windows qui fait avancer le temps de visionnage des drops Kick

## Licence

MIT. Sans lien avec Kick.
