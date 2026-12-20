<div align="center">

<img src="public/icons/icon128.png" alt="" width="96" height="96">

# Kick Chat Translator

**Read any Kick chat in your own language, and reply in the channel's.**<br>
Free, no account, nothing to set up. 43 languages, in the chat and in the extension itself.

[![Add to Chrome, Brave or Edge](https://img.shields.io/badge/Add_to-Chrome%2C_Brave%2C_Edge-4285F4?style=for-the-badge&logo=googlechrome&logoColor=white)](https://chromewebstore.google.com/detail/kick-chat-translator/nkkjmbkmacbdkboijmnhjnblcaiclhni)
[![Add to Firefox](https://img.shields.io/badge/Add_to-Firefox-FF7139?style=for-the-badge&logo=firefoxbrowser&logoColor=white)](https://addons.mozilla.org/firefox/addon/kick-chat-translator/)
[![Join the Discord](https://img.shields.io/badge/Join_the-Discord-5865F2?style=for-the-badge&logo=discord&logoColor=white)](https://discord.gg/udDzxQRyQ9)

[![Chrome Web Store](https://img.shields.io/chrome-web-store/v/nkkjmbkmacbdkboijmnhjnblcaiclhni?label=Chrome%20Web%20Store&color=53fc18)](https://chromewebstore.google.com/detail/kick-chat-translator/nkkjmbkmacbdkboijmnhjnblcaiclhni)
[![Chrome users](https://img.shields.io/endpoint?url=https%3A%2F%2Fraw.githubusercontent.com%2Fkilworks%2Fkick-chat-translator%2Fstats%2Fusers.json&label=users&color=53fc18)](https://chromewebstore.google.com/detail/kick-chat-translator/nkkjmbkmacbdkboijmnhjnblcaiclhni)
[![Firefox Add-on](https://img.shields.io/amo/v/kick-chat-translator?label=Firefox%20Add-on&color=53fc18)](https://addons.mozilla.org/firefox/addon/kick-chat-translator/)
[![CI](https://github.com/kilworks/kick-chat-translator/actions/workflows/ci.yml/badge.svg)](https://github.com/kilworks/kick-chat-translator/actions/workflows/ci.yml)
[![OpenSSF Scorecard](https://api.securityscorecards.dev/projects/github.com/kilworks/kick-chat-translator/badge)](https://scorecard.dev/viewer/?uri=github.com/kilworks/kick-chat-translator)
[![MITNC-1.0](https://img.shields.io/badge/license-MITNC--1.0-blue.svg)](LICENSE)

<img src="screenshots/demo.gif" alt="Spanish chat messages arrive one by one, each with its English translation underneath; then an English reply is typed, a Spanish preview appears above the chat box, and Tab swaps it in" width="360">

[Watch it on a real chat](https://www.youtube.com/watch?v=Kg1bu-LjDpY) &nbsp;·&nbsp; Watching Twitch too? [Twitch Chat Translator](https://github.com/kilworks/twitch-chat-translator) does the same there.

Know GitHub Actions, InstaBox or Modal well? [The problems my projects are stuck on](https://discord.gg/jXSfz4sp9c) are listed with the exact errors, and anyone can answer.

<details>
<summary>Read this page in another language</summary>
<br>

[Français](README.fr.md) · [Español](README.es.md) · [Português (Portugal)](README.pt-PT.md) · [Português (Brasil)](README.pt-BR.md) · [Deutsch](README.de.md) · [Italiano](README.it.md) · [Nederlands](README.nl.md) · [Polski](README.pl.md) · [Svenska](README.sv.md) · [Čeština](README.cs.md) · [Slovenčina](README.sk.md) · [Română](README.ro.md) · [Русский](README.ru.md) · [Українська](README.uk.md) · [Türkçe](README.tr.md) · [العربية](README.ar.md) · [עברית](README.he.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [简体中文](README.zh-CN.md) · [繁體中文](README.zh-TW.md) · [ไทย](README.th.md) · [Tiếng Việt](README.vi.md) · [Bahasa Indonesia](README.id.md) · [हिन्दी](README.hi.md) · [Suomi](README.fi.md) · [Norsk](README.no.md) · [Dansk](README.da.md) · [Ελληνικά](README.el.md) · [Magyar](README.hu.md) · [Български](README.bg.md) · [Català](README.ca.md) · [Slovenščina](README.sl.md) · [Eesti](README.et.md) · [Lietuvių](README.lt.md) · [Latviešu](README.lv.md) · [فارسی](README.fa.md) · [বাংলা](README.bn.md) · [தமிழ்](README.ta.md) · [Bahasa Melayu](README.ms.md) · [Filipino](README.tl.md) · [粵語](README.yue.md)

</details>

</div>

## How it works

1. Install it and open any Kick stream. A green bar at the top of the chat says it is on.
2. Every message gets its translation right underneath as it arrives, in your browser's language. Live
   streams and VOD replays alike.
3. Type a reply in your own language. A preview above the chat box shows it in the channel's language:
   press Tab or click it, and that version replaces what you typed.

The channel's language is read from Kick itself, so there is nothing to configure. Both languages can be
changed in the settings, and a reading language can be remembered per channel.

## Features

- **43 languages**, right to left included (Arabic, Hebrew, Persian), with regional variants kept apart
  (Brazilian and European Portuguese, Simplified and Traditional Chinese, Cantonese)
- **The extension speaks them too**: settings, popup and chat bar in all 43, picked from a menu with flags
- **Free out of the box** with Google Translate. Add your own free DeepL key for better European languages;
  MyMemory takes over when an engine fails or gives no answer within 8 seconds (and you can point Lingva at your own `https://` server)
- **On-device translation** in Chrome and Edge where the browser offers it, as a fallback by default or
  first if you pick it: 22 ms instead of 1.6 s and the text never leaves your computer, but measured less
  accurate than Google on all six languages tested
- **Filters**: skip bots, mute users or channels, hide lines containing a word, translate only the
  languages you pick
- **Made for fast chats**: 7TV emotes kept as they are, emoji spam and links stripped before anything is
  sent, a glossary for names the engines mangle, a translation cache
- **Four display styles**: under the message, on the same line, in place of it, or only on hover
- **Pause one channel** from the chat bar without stopping the others. Switching channels or updating the
  extension keeps open tabs translating, no reload
- **Start on demand**: an option leaves every new channel untranslated until you switch it on from the chat bar
  or the toolbar popup; the choice lasts for that tab and nothing is added to a list
- **Chinese, Japanese and Cantonese chat**: a line written only with Han characters is settled by the
  language the channel speaks, Traditional and Simplified Chinese are told apart, and a mostly Cantonese chat
  is recognised. The measurements are public: [docs/han-detection.md](docs/han-detection.md)
- **Chrome, Brave, Edge and Firefox**

| Chat, translated as it scrolls | The toolbar popup |
|---|---|
| <img src="screenshots/chat.png" alt="Kick chat where each Spanish message carries an English translation underneath, with the extension's status bar above the list" width="360"> | <img src="screenshots/popup.png" alt="The extension popup with target language, display mode, provider list and the day's request counts" width="360"> |

| What you type, before you send it | Pick a language, or let it pick |
|---|---|
| <img src="screenshots/compose.png" alt="The compose box holding an English message, with a preview above it showing the Spanish version that will be sent" width="360"> | <img src="screenshots/languages.png" alt="A searchable grid of language flags and names, with the channel's own language first" width="360"> |

<sub>Taken from the shipping build in a chat room this repository makes up: the usernames and messages are
invented and the translations are answered locally, so no real person's handle ends up on this page.</sub>

## Privacy

No account, no server of its own, and no analytics unless you opt in to a daily anonymous count sent to Google
Analytics (engines used, errors, speed, why lines were left alone, never your messages, names or channels). Chat messages go to the
translation provider you picked and nowhere else, and in on-device mode not even there. A copy installed from
a store makes no other request. A copy installed by hand asks GitHub for the latest release tag, at most every
six hours, to know whether to show its update badge. [Details](PRIVACY.md)

## Install

Use the buttons at the top. Store copies update themselves.

<details>
<summary><b>Install by hand</b>, from a release zip</summary>
<br>

Download the zip for your browser from [Releases](https://github.com/kilworks/kick-chat-translator/releases/latest) and unzip it.

- Chrome, Brave, Edge 111+ (`…-chromium.zip`): open `chrome://extensions`, turn on Developer mode, click Load unpacked, pick the folder.
- Firefox 121+ (`…-firefox.zip`): open `about:debugging#/runtime/this-firefox`, click Load Temporary Add-on, pick `manifest.json`.

If the store version is installed too, turn it off first, or every message is translated twice. A copy
installed this way does not update itself: its icon shows a badge when a newer version exists, and the
popup links to the store.

</details>

## Details

<details>
<summary><b>Translation engines</b>: four providers, chained, and the browser's own translator</summary>
<br>

When one provider fails, the next takes over. The order is yours to set.

| Provider | Key | Note |
|---|---|---|
| Google | none | the default, works out of the box |
| DeepL | free | the best quality, [free key](https://www.deepl.com/pro-api) for 1 million characters a month |
| MyMemory | none | fallback (add an optional contact email in Options to raise the free limit from 5,000 to 50,000 words/day) |
| Lingva | none | optional fallback, off by default; add your own `https://` Lingva server in Options to enable it |

Chromium's built-in translator is faster than all of them. Measured on a live channel: 22 ms from a message
appearing to its translation on screen, against 1618 ms through the cloud chain, with no network and no
quota. Chrome and Edge 138 and later can offer it, though not every copy does, and each language pair needs
its model downloaded once, with one click from the bar. Firefox does not have it. Wherever it is missing,
the cloud chain takes over and nothing breaks.

</details>

<details>
<summary><b>Settings</b>: what each tab of the options page holds</summary>
<br>

Click the gear on the chat bar, or right-click the extension icon and choose Options. The page opens on
Display.

- **Display**: target language, display style, original text and language badge, text size, line spacing,
  typeface, density, accent colour, chat theme, the compose preview, what clicking it does, which key
  swaps in the translation, and whether channels start on their own or on demand
- **Providers**: engine order with each engine's state, the mode (on-device first, cloud first, or
  on-device only), your DeepL key once DeepL is in the order, optional MyMemory contact email, and custom Lingva server URL once Lingva is added
- **Filters**: bots, users, channels, keywords (matched as whole words), source languages, and a glossary of
  replacements
- **Advanced**: cache size and lifetime, concurrent requests, a per-channel rate limit, backup and restore
  (the file never holds your DeepL key, MyMemory email or Lingva address, and importing one keeps those, and your
  usage statistics choice, as they are on this device; it does hold your channel and user lists, so read it before sharing)
- **Activity**: messages translated, cache hits, every language seen in chat, and why each of the last 50
  lines was translated or left alone
- **About**: this copy's version, how a message becomes a translation, and the research behind it, with links to
  the public repositories
- **Keyboard**: Alt+T turns chat translation on or off, Alt+W the compose preview
- The language button in the chat's action bar: one click switches between the channel's language and
  your last pick, press and hold opens the list, typing two letters filters it

</details>

<details>
<summary><b>Supported languages</b>: all 43</summary>
<br>

English · French · Spanish · Portuguese · Portuguese (Brazil) · German · Italian · Dutch · Polish · Swedish · Czech · Slovak · Romanian · Russian · Ukrainian · Turkish · Arabic · Hebrew · Japanese · Korean · Chinese (Simplified) · Chinese (Traditional) · Thai · Vietnamese · Indonesian · Hindi · Finnish · Norwegian · Danish · Greek · Hungarian · Bulgarian · Catalan · Slovenian · Estonian · Lithuanian · Latvian · Persian · Bengali · Tamil · Malay · Filipino · Cantonese

Chat is translated into any of them, and the extension's own interface is available in each one.

</details>

## FAQ

<details>
<summary><b>Messages aren't being translated.</b></summary>
<br>

Open the Activity tab in the settings and press "Read decisions": it lists the last 50 lines and says why
each one was translated or left alone. Most skipped lines are skipped on purpose: the same user repeating
themselves, commands for a chat bot, lines too short, only emoji or laughter, or already in your reading
language. A small filter mark in the chat bar means your source language allowlist
is holding lines back: the popup links straight to it. If the tab shows nothing at all, the extension is not
seeing the chat: please open an issue.

</details>

<details>
<summary><b>The green bar disappeared.</b></summary>
<br>

Refresh the page. If it happens again, open an [issue](https://github.com/kilworks/kick-chat-translator/issues)
with the channel and what you did before.

</details>

<details>
<summary><b>How do I get better translations?</b></summary>
<br>

Add a free DeepL key in the settings. The free tier covers a million characters a month, and DeepL is only
spent on the language pairs where it beats the free engines.

</details>

<details>
<summary><b>Which display style should I use?</b></summary>
<br>

Below the message. The other three work, and are still being adjusted.

</details>

<details>
<summary><b>Can I use the extension in my language?</b></summary>
<br>

Yes. It follows your browser's language, and the menu at the top of the settings switches it to any of
the 43.

</details>

<details>
<summary><b>Does it work on VOD replays?</b></summary>
<br>

Yes, the same way as on live streams.

</details>

<details>
<summary><b>It broke after a Kick update.</b></summary>
<br>

Kick sometimes changes how its chat is built. Open an [issue](https://github.com/kilworks/kick-chat-translator/issues)
and it gets patched.

</details>

<details>
<summary><b>Is this made by Kick?</b></summary>
<br>

No. It is an independent, source-available project, not affiliated with Kick.

</details>

## What's new

**3.9.2 is an emergency update that repairs the problems caused by Kick's chat update.** In mid-December 2026 Kick overhauled the architecture of its chat, and the new list no longer follows a message that gets taller, which is what a translation does: the newest message was cut off at the bottom of the chat for a third of the time or more. The chat now stays on its latest line, and leaves you alone when you scroll up. The "…" on a waiting line appears after one second, so it no longer flashes on every message. How it was measured, and what the extension costs on the new chat: [docs/kick-chat-2026-12-perf.md](docs/kick-chat-2026-12-perf.md).

3.9.1 fixed the composer, whose draft preview could jump to the top of the chat and make the messages scroll without end ([#150](https://github.com/kilworks/kick-chat-translator/issues/150)), and keeps the MyMemory contact email on this device.

In 3.9.0, language detection moves to an on-device classifier in the background worker:

- **`st3all-lin` replaces `franc-min`.** A small linear model (3.01 MB of int8 weights, checksum verified before use) runs once in the service worker, only for lines the deterministic rules did not settle; nothing leaves the browser. On 5,248 annotated chat lines from 1,020 channels the detection error cost fell by 58 % on Brave, 49 % on Chrome and 43 % on Firefox, and `content.js` is 40 % smaller (269,928 to 161,212 bytes).
- **MyMemory contact email.** An optional field in the Providers settings raises MyMemory's free daily quota. Kick pages never see it.
- **Removed:** the dead public Lingva server `lingva.lunar.icu` and its host permission (old settings move to the remaining engines once), and the unused DeepL budget setting.
- **Fixes:** the floating bar's "auto" label and favourites, English and Norwegian DeepL users ranked behind free engines, a draft translated after you changed it, retries in the channel's language writing into the shared cache, and one deadline for a whole group across the engine cascade.

In 3.8.0: lines in capitals read as sentences, the per-channel budget counts requests, fallback engines without false errors, fewer lines read as the wrong language, and the anonymous statistics question asked under the chat bar.

In 3.7.0: start on demand, Chinese and Japanese lines written only with Han characters settled by the channel's language with Traditional and Simplified told apart, settings and DeepL key closed to the scripts of kick.com pages, "Translation failed" in your language, and an About tab on the research behind the translator.

In 3.6.3, safer and lighter: your DeepL key stays on this device (never synced, never in a settings export), blocked words match whole words, Tab never inserts the translation of an older text, chat text no longer goes to lingva.ml, and the popup opens with 84 % less code.

In 3.6.0, the settings were redesigned around switches and swatches, each engine started saying whether it is ready, and the popup fits in all 43 interface languages.

Every release, with what changed and the measurement behind it:
[Releases](https://github.com/kilworks/kick-chat-translator/releases) and [CHANGELOG.md](CHANGELOG.md).

## Development

<details>
<summary><b>Build, test and release</b></summary>
<br>

```bash
git clone https://github.com/kilworks/kick-chat-translator.git
cd kick-chat-translator
npm ci
npm run release:check    # typecheck, lint, unit tests, build: the gate every package goes through
npm run build:firefox    # Firefox build, same dist/ folder
npm run package:all      # both zips, in release/
npm run dev              # HMR
```

Builds are reproducible: the same commit yields byte-identical zips on any machine, checked by building a
`git archive` of the tag in an empty folder and comparing hashes.

The files listed in [sister.txt](sister.txt) are the same byte for byte in
[Twitch Chat Translator](https://github.com/kilworks/twitch-chat-translator): a fix to one of them is made once and
copied with `node scripts/sister.mjs copy ../twitch-chat-translator`. The Sister check (`.github/workflows/sister.yml`) on every pull request
compares them with the other repository's branch of the same name, or its master.

Beyond the unit tests, 43 offline gates load the built extension into a real browser, drive it and assert
what it does, with the page served locally and the translation engine answered locally. They need
Playwright, which is deliberately not a dependency: point `UX_KIT` at a folder whose `node_modules` holds it,
or run `npm i -D playwright`.

```bash
node test/e2e/run-gates.mjs --headless                  # all 43, no window
node test/e2e/store-shots-fixture.mjs --lang=ja         # the store screenshots, in one listing language
node test/e2e/store-shots-fixture.mjs --gif             # English store screenshots, the README images and this GIF
```

Interface strings live in `src/shared/i18n/` (popup and options, keyed by the English text) and
`src/content/i18n/` (chat bar, keyed by id with the English text as the fallback), one file per language;
tests hold every file to the full key set. Store texts live in [store/](store/), and a release is a version
tag: CI builds, checks and publishes it to both stores, and signs build provenance for the zips
(`gh attestation verify <zip> -R kilworks/kick-chat-translator`). The store keys are only readable by the
publish job, which installs nothing. Dependabot and OpenSSF Scorecard watch the dependencies and the
workflows. To report a vulnerability, see [SECURITY.md](SECURITY.md).

Stack: Manifest V3, Vite 8, TypeScript 7, Preact 11, Tailwind 4, built and released on Node 26.

</details>

<details>
<summary><b>Measuring detection, translation quality and load</b></summary>
<br>

Detection is also measured on real Kick chat, annotated by two independent annotators. That chat belongs to
other people, so it never enters the repository: `test/e2e/capture-chat.mjs` and `test/e2e/real-bench.mjs`
build the bench in a local folder, `KCT_BENCH=<folder> npx vitest run src/content/realBench.test.ts` measures
on its held-out half, and without `KCT_BENCH` that test skips. `test/e2e/translation-quality.mjs` and
`test/e2e/translation-score.mjs` translate bench lines the way the extension does and score them on an MQM
error grid. `test/e2e/exclusivity-check.mjs` checks every "only this language writes this word" rule of the
detector against word frequency lists for the 42 languages that have one (OpenSubtitles, kept outside the
repository), and lists each rule another language also writes.

`test/e2e/charge-chat.mjs` measures what the extension costs on a fast chat and whether that cost grows over a
session: it plays a seeded chat at a set rate (`--debit`, `--duree`), answers every engine locally with a set
latency, 429 bursts or hung calls, samples CPU, layouts, heap, nodes and display latency every interval, and gives a
drift verdict (`--temoin-seul` runs the page without the extension, `--recyclage` reuses rows like Kick's list).
`--live --decouvrir` ranks the busiest channels of Kick's live listing, and `--live --chaine <name>` runs the same
measure on kick.com, read only, timing each message from its WebSocket frame to its row (`--moteur-reel` uses the
real engine, 15 minutes at most).

`test/e2e/perf-probe.mjs` opens several builds on the same live channel at the same time, with or without the extension,
and compares them: main thread time, style recalcs, layouts, and with `--bas 200` how often the chat is off its bottom.
`test/e2e/perf-trace.mjs` does the same with a Chrome trace, to see which CSS rules and which calls cost the most.

A line no deterministic rule recognises is classified locally in the service worker by a small hashed linear model
(`st3all-lin`, loaded lazily once from `lid/st3all-lin.bin`, 0.9 confidence threshold) before falling back to the
browser's `i18n.detectLanguage` when uncertain. That replaces `franc-min`, cuts `content.js` by 40 %, and lowers
detection error cost by 43 to 58 % across Brave, Chrome and Firefox on 5,248 annotated chat lines.

</details>

<details>
<summary><b>On-device language identification</b></summary>
<br>

The service worker loads `public/lid/st3all-lin.bin` (a 3 MB raw binary linear classifier trained on Kick and Twitch
chat) once on demand, with zero weights in the content script and no `web_accessible_resources`. Measured on 5,248
fresh annotated chat lines across 1,020 channels, it lowers detection cost from 0.626 to 0.263 on Brave (-58 %),
0.494 to 0.254 on Chrome (-49 %) and 0.472 to 0.268 on Firefox (-43 %). Method and full measurements:
[docs/language-identification.md](docs/language-identification.md).

</details>

## Related projects

- [Twitch Chat Translator](https://github.com/kilworks/twitch-chat-translator), the same extension for Twitch chat
- [kick-chat-translator-request](https://github.com/kilworks/kick-chat-translator-request), the requests users made and the research done to answer each one
- [kct-detection-langue](https://github.com/kilworks/kct-detection-langue), language identification research, with a live demo
- [kick-translator-research](https://github.com/kilworks/kick-translator-research), the linguistic and architectural limits of real-time chat translation, measured on this extension
- [docs/han-detection.md](docs/han-detection.md), the measurements behind the Chinese, Japanese and Cantonese changes
- [docs/kick-chat-2026-12-perf.md](docs/kick-chat-2026-12-perf.md), Kick's December 2026 chat overhaul: how the new list works, what the extension costs on it and what 3.9.2 repairs

## Usage stats

![Usage stats of Kick Chat Translator and Twitch Chat Translator](https://raw.githubusercontent.com/kilworks/kick-chat-translator/stats/stats.png)

Updated every day. Store totals count everyone who installed the extension; the shares come only from users who opted in to anonymous stats (off by default, see [PRIVACY.md](PRIVACY.md)). Groups of fewer than 3 users are shown as Other.

## License

[MITNC-1.0](LICENSE): the MIT terms for everyone except Anthropic, PBC, which gets no rights. Source available, not OSI open source. Not affiliated with Kick.
