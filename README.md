<div align="center">

<img src="public/icons/icon128.png" alt="Kick Chat Translator icon" width="96" height="96">

# Kick Chat Translator: Empirical Architecture, On-Device Language Identification, and Real-Time Chat Translation

**Read any Kick chat in your own language, and reply in the channel's.**<br>
Free, no account, zero server of its own. 43 languages in the chat and in the interface, backed by 20+ empirical studies, 5,300+ unit tests, and 46 automated browser gates.

[![Add to Chrome, Brave or Edge](https://img.shields.io/badge/Add_to-Chrome%2C_Brave%2C_Edge-4285F4?style=for-the-badge&logo=googlechrome&logoColor=white)](https://chromewebstore.google.com/detail/kick-chat-translator/nkkjmbkmacbdkboijmnhjnblcaiclhni)
[![Add to Firefox](https://img.shields.io/badge/Add_to-Firefox-FF7139?style=for-the-badge&logo=firefoxbrowser&logoColor=white)](https://addons.mozilla.org/firefox/addon/kick-chat-translator/)
[![Join the Discord](https://img.shields.io/badge/Join_the-Discord-5865F2?style=for-the-badge&logo=discord&logoColor=white)](https://discord.gg/udDzxQRyQ9)

[![Chrome Web Store](https://img.shields.io/chrome-web-store/v/nkkjmbkmacbdkboijmnhjnblcaiclhni?label=Chrome%20Web%20Store&color=53fc18)](https://chromewebstore.google.com/detail/kick-chat-translator/nkkjmbkmacbdkboijmnhjnblcaiclhni)
[![Chrome users](https://img.shields.io/endpoint?url=https%3A%2F%2Fraw.githubusercontent.com%2Fkilworks%2Fkick-chat-translator%2Fstats%2Fusers.json&label=users&color=53fc18)](https://chromewebstore.google.com/detail/kick-chat-translator/nkkjmbkmacbdkboijmnhjnblcaiclhni)
[![Firefox Add-on](https://img.shields.io/amo/v/kick-chat-translator?label=Firefox%20Add-on&color=53fc18)](https://addons.mozilla.org/firefox/addon/kick-chat-translator/)
[![CI](https://github.com/kilworks/kick-chat-translator/actions/workflows/ci.yml/badge.svg)](https://github.com/kilworks/kick-chat-translator/actions/workflows/ci.yml)
[![OpenSSF Scorecard](https://api.securityscorecards.dev/projects/github.com/kilworks/kick-chat-translator/badge)](https://scorecard.dev/viewer/?uri=github.com/kilworks/kick-chat-translator)
[![MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

<img src="screenshots/demo.gif" alt="Spanish chat messages arrive one by one, each with its English translation underneath; then an English reply is typed, a Spanish preview appears above the chat box, and Tab swaps it in" width="380">

[Watch it on a real chat](https://www.youtube.com/watch?v=Kg1bu-LjDpY) &nbsp;·&nbsp; [Join the Discord community](https://discord.gg/udDzxQRyQ9) &nbsp;·&nbsp; Watching Twitch too? [Twitch Chat Translator](https://github.com/kilworks/twitch-chat-translator) shares 330 byte-identical files with this repository.

Seen a wrong translation? Point at the line and press the flag: the extension copies a report, you paste it on Discord. It sends nothing itself. (Next release.)

Know GitHub Actions, InstaBox or Modal well? [The problems my projects are stuck on](https://discord.gg/jXSfz4sp9c) are listed with the exact errors, and anyone can answer.

<details>
<summary>Read this page in another language (42 translations)</summary>
<br>

[Français](docs/readme/README.fr.md) · [Español](docs/readme/README.es.md) · [Português (Portugal)](docs/readme/README.pt-PT.md) · [Português (Brasil)](docs/readme/README.pt-BR.md) · [Deutsch](docs/readme/README.de.md) · [Italiano](docs/readme/README.it.md) · [Nederlands](docs/readme/README.nl.md) · [Polski](docs/readme/README.pl.md) · [Svenska](docs/readme/README.sv.md) · [Čeština](docs/readme/README.cs.md) · [Slovenčina](docs/readme/README.sk.md) · [Română](docs/readme/README.ro.md) · [Русский](docs/readme/README.ru.md) · [Українська](docs/readme/README.uk.md) · [Türkçe](docs/readme/README.tr.md) · [العربية](docs/readme/README.ar.md) · [עברית](docs/readme/README.he.md) · [日本語](docs/readme/README.ja.md) · [한국어](docs/readme/README.ko.md) · [简体中文](docs/readme/README.zh-CN.md) · [繁體中文](docs/readme/README.zh-TW.md) · [ไทย](docs/readme/README.th.md) · [Tiếng Việt](docs/readme/README.vi.md) · [Bahasa Indonesia](docs/readme/README.id.md) · [हिन्दी](docs/readme/README.hi.md) · [Suomi](docs/readme/README.fi.md) · [Norsk](docs/readme/README.no.md) · [Dansk](docs/readme/README.da.md) · [Ελληνικά](docs/readme/README.el.md) · [Magyar](docs/readme/README.hu.md) · [Български](docs/readme/README.bg.md) · [Català](docs/readme/README.ca.md) · [Slovenščina](docs/readme/README.sl.md) · [Eesti](docs/readme/README.et.md) · [Lietuvių](docs/readme/README.lt.md) · [Latviešu](docs/readme/README.lv.md) · [فارسی](docs/readme/README.fa.md) · [বাংলা](docs/readme/README.bn.md) · [தமிழ்](docs/readme/README.ta.md) · [Bahasa Melayu](docs/readme/README.ms.md) · [Filipino](docs/readme/README.tl.md) · [粵語](docs/readme/README.yue.md)

</details>

</div>

**Call for peer review, counter-examples, and independent replications.** Beyond shipping a daily-use browser extension, this repository and its companion public research repositories ([kick-translator-research](https://github.com/kilworks/kick-translator-research), [kct-detection-langue](https://github.com/kilworks/kct-detection-langue), [kick-chat-translator-request](https://github.com/kilworks/kick-chat-translator-request), [twitch-chat-translator-request](https://github.com/kilworks/twitch-chat-translator-request)) document the empirical engineering behind real-time stream chat translation. Every rejected model, failed hypothesis, adversarial probe, and bug caught by red witnesses stays documented below so other engineers can audit, replicate, or break these claims. Open an [issue](https://github.com/kilworks/kick-chat-translator/issues) with a channel, a failing line, or a counter-measurement, or join the [Chat Translator Discord](https://discord.gg/udDzxQRyQ9) for live feedback, daily `#stats` updates, and [`#open-problems`](https://discord.gg/jXSfz4sp9c).

---

## Global Reach, Live Google Analytics & Community

![Kick Chat Translator Geographic Reach and Live GA4 Opt-In Locales](figures/fig0_global_reach_and_ga4.png)
*Figure 0: Left: Chrome Web Store reach snapshot (`2026-11-01` weekly active Chrome users and `2026-06-05` to `2026-11-02` installs across 58 countries and 6 continents; `65.2%` of weekly users outside the US). Right: live 28-day opt-in GA4 interface locales (`2026-11-23` to `2026-12-20`, `K >= 3`, shares only).*

Live daily chart auto-updated from `origin/stats` (store totals count every install; breakdowns come strictly from users who opted in to anonymous usage telemetry, with groups under 3 users folded into `Other`):

![Usage stats of Kick Chat Translator and Twitch Chat Translator](https://raw.githubusercontent.com/kilworks/kick-chat-translator/stats/stats.png)

| Signal | Current Figure | Window / Source | Privacy & Methodology Note |
|---|---|---|---|
| **Live store users (combined)** | **380** (`362` Chrome + `18` Firefox ADU; `+36%` vs `279` on `2026-11-23`) | `2026-12-20` (`origin/stats:users.json` + AMO API) | Counts every Chrome and Firefox install (`users.json` badge tracks Chrome only). |
| **Live GA4 opt-in UI locales (`28d`)** | `en-US 33.3%`, `pt-BR 12.8%`, `pl 10.3%`, `fr 7.7%`, `ja 7.7%`, `tr 7.7%`, `Other 20.5%` | `2026-11-23`..`2026-12-20` (GA4 property `559336585`) | Opt-in only (off by default); shares `%` only; `K_ANON = 3` folds `<3` users into `Other`. |
| **GA4 Measurement Protocol country** | `(not set)` by design | All dates (`2026-10-16`..`2026-12-20`) | Events use GA4 Measurement Protocol without `user_location`, so GA4 does not record IP country. |
| **Chrome Web Store geographic reach** | **58 countries across 6 continents** (`210` weekly Chrome users, `516` installs; `65.2%` outside US) | Dated CWS dashboard snapshot (`2026-11-01` weekly / `2026-06-05`..`2026-11-02` installs) | Chrome-only historical dashboard CSV (`store/kick/kit/countries.js`); predates growth from `210` to `362` Chrome users. |
| **Community & daily `#stats`** | [Join the Discord](https://discord.gg/udDzxQRyQ9) · [`#open-problems`](https://discord.gg/jXSfz4sp9c) | Live daily & weekly telemetry posts | Ask questions, report Kick DOM breaks, or inspect daily public stats directly in `#stats`. |

<details>
<summary>Dated Chrome Web Store Top 15 Countries Snapshot (2026-11-01 weekly users / 2026-06-05..2026-11-02 installs, 58 countries total)</summary>
<br>

| Rank | Country | Weekly Chrome Users (`2026-11-01`) | Installs (`2026-06-05`..`2026-11-02`) | Continent |
|---:|---|---:|---:|---|
| 1 | United States (`US`) | 73 | 250 | North America |
| 2 | Japan (`JP`) | 18 | 30 | Asia |
| 3 | Turkey (`TR`) | 13 | 27 | Europe |
| 4 | Poland (`PL`) | 11 | 16 | Europe |
| 5 | Brazil (`BR`) | 9 | 12 | South America |
| 6 | Argentina (`AR`) | 5 | 12 | South America |
| 7 | Germany (`DE`) | 5 | 12 | Europe |
| 8 | Canada (`CA`) | 5 | 10 | North America |
| 9 | Russia (`RU`) | 5 | 10 | Europe |
| 10 | India (`IN`) | 5 | 4 | Asia |
| 11 | Peru (`PE`) | 4 | 7 | South America |
| 12 | United Kingdom (`GB`) | 4 | 5 | Europe |
| 13 | Norway (`NO`) | 4 | 4 | Europe |
| 14 | Ukraine (`UA`) | 4 | 4 | Europe |
| 15 | Thailand (`TH`) | 3 | 5 | Asia |

*43 additional countries account for the remaining `41` weekly Chrome users and `120` installs (including Romania with `41` installs / `0` weekly users on `2026-11-01`).*

</details>

---

## Table of Contents

1. [Executive Thesis, Product Constraints, and At-a-Glance Frontier](#1-executive-thesis-product-constraints-and-at-a-glance-frontier)
2. [User Guide, Visual Walkthrough, Settings, and Supported Languages](#2-user-guide-visual-walkthrough-settings-and-supported-languages)
3. [Master Index of Empirical Datasets, Studies, and Probes](#3-master-index-of-empirical-datasets-studies-and-probes)
4. [On-Device Language Identification: From `franc-min` to `st3all-lin` (3.01 MB Int8)](#4-on-device-language-identification-from-franc-min-to-st3all-lin-301-mb-int8)
5. [Solving Han-Script Ambiguity: Simplified, Traditional, Japanese, and Cantonese](#5-solving-han-script-ambiguity-simplified-traditional-japanese-and-cantonese)
6. [Translation Engines, MQM Quality Evaluations, and Provider Failure Modes](#6-translation-engines-mqm-quality-evaluations-and-provider-failure-modes)
7. [Live Chat Linguistics: Brevity, Transliteration, Laughter, Keyboard Smash, and Emote Noise](#7-live-chat-linguistics-brevity-transliteration-laughter-keyboard-smash-and-emote-noise)
8. [Runtime Performance, Heap Stability, and Kick's December 2026 Virtual Chat Overhaul](#8-runtime-performance-heap-stability-and-kicks-december-2026-virtual-chat-overhaul)
9. [Bundle Engineering, Release Chronology (v2.0.0 to v3.11.0), and the 6-Platform Sister Family](#9-bundle-engineering-release-chronology-v200-to-v3110-and-the-6-platform-sister-family)
10. [Privacy, Security Surface, Secret Isolation, and Supply-Chain Provenance](#10-privacy-security-surface-secret-isolation-and-supply-chain-provenance)
11. [Verification Engineering: 5,300+ Unit Tests, 46 Offline Browser Gates, and Live Usage Telemetry](#11-verification-engineering-5300-unit-tests-46-offline-browser-gates-and-live-usage-telemetry)
12. [Complete Catalog of Rejected Hypotheses, Dead Ends, and Bugs Caught by Witnesses](#12-complete-catalog-of-rejected-hypotheses-dead-ends-and-bugs-caught-by-witnesses)
13. [FAQ and Troubleshooting](#13-faq-and-troubleshooting)
14. [Complete Reproduction Guide, Repository Map, Open Questions, Related Research, and License](#14-complete-reproduction-guide-repository-map-open-questions-related-research-and-license)

---

## 1. Executive Thesis, Product Constraints, and At-a-Glance Frontier

### The Central Problem

Translating live stream chat inside a browser extension is not a standard document-translation problem. Five hostile constraints collide on every single message arriving in a busy Kick room:

1. **Extreme brevity and chat pathology.** On a measured 8.5-hour live Spanish Kick session (`804` unique messages), median length was **15 characters**, **61%** sat below `franc-min`'s 20-character reliability floor, **67%** were written in ALL CAPS, and **28%** were single words. Across `15,155` live Kick lines in `31` languages, **7.1%** of transmitted characters were zero-content noise (`kkkk`, shouted laughter, glued emoji), and unstripped emote names are mangled by Google Translate **44%** of the time.
2. **Asymmetric error cost.** Silently dropping a line the reader wanted (false "already in your language" skip) costs far more than passing an ambiguous line to cloud auto-detect (`10` vs `0.5` in the pre-registered cost model). Off-the-shelf identifiers optimize macro accuracy rather than asymmetric deletion cost.
3. **Hostile provider verdicts.** Public cloud endpoints return accurate translated text while returning catastrophic language-detection metadata: in a controlled 780-sentence probe, Google Translate (`sl=auto`) labelled **98.7%** of unmarked Traditional Chinese (`148/150`) and **66.7%** of unmarked Cantonese (`40/60`) as English (`en`), silently deleting **329 of 1,133** chat lines for English readers before the verdict guard was engineered.
4. **Virtualized, mutating host DOMs.** Kick's December 2026 chat overhaul switched to an inlined TanStack Virtual list mounting only **26 to 27 rows** out of a 300-entry store, renumbering `data-index`, never scrolling when an existing row grows taller, and invalidating `~17` elements through `:root[data-theme="next"]:has(...)` on every mutation. Without a scroll keeper, the newest message sat cut off below the viewport **40.5%** of the time on fast chats in Chrome (**56.2%** in initial 180 s runs).
5. **Zero-server, zero-account, multi-browser MV3 envelope.** Everything runs client-side in Manifest V3 across Chrome, Brave, Edge (111+) and Firefox (128+), with zero backend server, zero `web_accessible_resources`, strict secret isolation (`storage.local` + Chromium `TRUSTED_CONTEXTS`), and resilient survival across MV3 service-worker evictions.

### The Defended Architecture

Rather than bolting a monolithic library onto a naive `MutationObserver`, Kick Chat Translator separates four distinct layers, each validated by held-out corpora and red-witness browser gates:

- **Deterministic pre-model rules in `content.js` (`300.0 KB` uncompressed in `v3.11.0`; `161.0 KB` in `v3.9.2`, before the chat slang, spelling and link rules):** exclusive script checks, data-driven OpenCC Han tables (`506` Traditional, `592` Simplified, `151` Japan-only), exponential-decay stream priors (`0.014 us/line`), Cantonese stream counter, `45`-form written laughter lexicon, combined keyboard-smash filter, and emote/URL/mention protection.
- **Lazy-loaded on-device linear classifier in the service worker (`public/lid/st3all-lin.bin`, `3.01 MB` int8, FNV-1a checksum verified):** trained on `4,098,036` rows (`2.30M` augmented Tatoeba + `~360k` pseudo-labelled Kick & Twitch lines x5), running in **0.013 ms p50** (`0.044 ms p95`) with scalar temperature scaling (`T = 0.533974`) and strict `0.90` confidence gates before falling back to `chrome.i18n.detectLanguage`.
- **Cloud-first 4-provider cascade with on-device fallback:** Google Translate -> DeepL (optional key of your own, device-only) -> MyMemory (optional local contact email raising cap `5,000 -> 50,000` words/day) -> custom HTTPS Lingva, plus Chromium's built-in `Translator` API (`22 ms` p50 live vs `1,618 ms` cloud, defaulted to fallback because blind MQM judges scored Google `0.90` vs Chrome Translator `1.38`).
- **Virtualized-list-safe DOM pipeline (`0.2 ms` p50 per row, `55x` below the 16.7 ms frame budget):** `40 ms` batch coalescer (`2.5x` burst call savings), `keepAtBottom` `ResizeObserver` with a 2-second scroll-up guard (`0/317` pullbacks across Firefox and Chromium), `1,000 ms` waiting-placeholder delay (`-91%` ellipsis churn), and a 2-tier cache (in-tab + 72 h IndexedDB absorbing **38%** of real-world KCT volume).

### At-a-Glance Engineering Frontier Across All Axes

| Subsystem | Legacy Baseline | Current Shipped (`v3.9.2`) | Measured Gain | Verification Scope | Honest Trade-Off / Price |
|---|---|---|---|---|---|
| **Language Identification (`st3all-lin`)** | `franc-min` + rules (`v3.6.2`) | `3.01 MB` int8 linear in SW (`0.90` gate) + `i18n` fallback | Cost **-58.0%** Brave (`0.626 -> 0.263`), **-48.6%** Chrome (`0.494 -> 0.254`), **-43.3%** Firefox (`0.472 -> 0.268`); Tatoeba raw errors **-92%** (`497 -> 39`) | `test2` (`5,248` lines, `1,020` channels, 95% channel bootstrap CIs) | Extension zip grows to `~3.4 MB`; `ms -> id` (`40/120`) remains the hardest pair; per-channel adaptation deferred due to long-channel drift (`7.17%` at >1,000 lines) |
| **Han-Script & Cantonese Disambiguation** | `45` Trad / `45` Simp hand tables, no verdict guard (`v3.6.3`) | `506` Trad / `592` Simp / `151` JP-only OpenCC tables + stream prior + Yue counter | EN-reader deletions **329 -> 0** (`35.5% -> 0.5%`); Mainland recall **+44.6 pp** (`37.8 -> 82.4%`); Taiwan **+18.5 pp** (`59.3 -> 77.8%`); Yue skips **36.7% -> 0.1%** | `~340,000` Han lines, `83` Twitch channels, `100 x 300` Yue streams, `ds3`/`ds4` | `+3.8 KB` gzip in `content.js`; Cantonese lines read as `zh-tw` rose `25.1% -> 36.6%`; prior is blind during first `30` sure lines of a room |
| **Kick Dec 2026 Virtual Chat Scroll** | `v3.9.1` on TanStack Virtual (`26-27` mounted rows) | `keepAtBottom` `ResizeObserver` + `2 s` wheel guard + `1 s` `"..."` delay | Off-bottom samples **40.5% -> 2.7%** (Chrome fast), **32.7% -> 0.5%** (slow), **25.8% -> 9.7%** (Firefox); `"..."` inserts **516 -> 45 (-91%)** | Side-by-side live runs (`600+` samples) + `317` smooth wheel-up pullback trials (`0/317` fail) | Firefox still sees `8.4% to 10.9%` transient off-bottom samples; `+30%` more row remounts with ~0% net CPU change (`~5%` of 1 core at `480` lines/min) |
| **Translation Engine Cascade** | `local-first` default (`v3.4.0`), `lingva.ml` / `lunar.icu` | `cloud-first` default (Google -> DeepL -> MyMemory -> custom Lingva) + on-device fallback | MQM error penalty **0.90** (Google) vs **1.38** (Chrome Translator) vs **2.34** (MyMemory) vs **2.82** (Gemini Nano); unnecessary retries **598 -> 310** (`-48%`) | Blind MQM judges (`454` to `686` outputs, kappa `0.73 to 0.81`); `2,900` real lines | Cloud median latency (`450 to 1,618 ms`) is much slower than on-device (`22 ms` p50, `n=8`); DeepL remains unmeasured in MQM (no key) |
| **Bundle Weight & Startup** | `364.6 KB` `content.js` (`v3.2.0`), `1,006 KB` `popup.js` (`v3.6.2`) | `161.0 KB` `content.js`, `164.3 KB` `popup.js` (lazy 1-locale) in `v3.9.2`; `content.js` `300.0 KB` in `v3.11.0`; zero `zod` in content | `content.js` **-55.8%** (and **-40.4%** from `v3.8.0`); `popup.js` **-84.0%**; cold-start first paint **278 ms** p50; warm **44 to 47 ms** | `audit-poids`, `cold-start.mjs`, `row-cost.mjs`, `worker-eviction.mjs` | First LID call incurs a one-time `37 ms` decode in the service worker (`+15 MB` SW heap) |
| **Runtime Cost & Memory** | Uncapped observer / no delayed placeholder | `0.2 ms` p50/row, `40 ms` batcher, bounded caches + daily prune | **55x** headroom below `16.7 ms` frame; `1,200`-msg heap slope decays **0.582 -> 0.051 KB/msg** (ratio `0.09`, plateaus `2,464-2,484 KB`) | `row-cost.mjs` (`600` rows), `probe-long-session.mjs` (`1,200` msgs after forced GC) | Kick's own `:has()` theme invalidations still add ~`+40%` total main-thread task time (`12-13 s` per `240 s` at `480` lines/min) |
| **Security & Privacy Surface** | DeepL key synced in 1 missed site (`v2.10`), `lingva.ml` active | `storage.local` secrets, Chromium `TRUSTED_CONTEXTS`, `9`-type SW allowlist, `0` WAR | **0** untrusted `innerHTML` sinks; **0** prod `npm audit` advisories; **2/2** byte-identical reproducible zips; signed provenance | `probe-key-storage`, `probe-render-sinks`, `probe-archive`, OpenSSF Scorecard | Firefox lacks Chromium's `TRUSTED_CONTEXTS` storage isolation (enforced via SW message allowlist instead); 6 DOM IDs remain page-queryable |

### Production Status and Honest Caveats

`Kick Chat Translator v3.11.0` is live on both the Chrome Web Store and Mozilla Add-ons (`380` total store users on 2026-12-19, `252.4k` opt-in chat lines translated over 7 days). To keep claims strictly falsifiable, six known limits are stated upfront:

1. **Stratified vs natural language mix.** The primary multilingual chat benchmarks (`2,000` lines + `963` lines + `5,248` lines) are stratified by declared stream language (`>=30` lines/language where available). They prove per-language behavior and error cost, not the natural global traffic distribution of Kick.
2. **Model-only judges and annotators.** All MQM translation scores and chat-language labels were produced by pairs of independent blind LLM judges/annotators (inter-annotator kappa `0.95 to 0.96` on language, `0.73 to 0.81` on MQM), not paid native human speakers. Declared streamer channel languages themselves disagreed with annotators on **11.0%** of Japanese and **4.5%** of Chinese Han-only lines.
3. **Unmeasured DeepL MQM and Gecko E2E.** DeepL's translation quality was never scored on the MQM grid (no API key in the bench runner; only request batching/backoff was verified). All 46 automated Playwright gates run on Chromium; Firefox is tested via `web-ext`, dedicated headless scroll/pullback Python harnesses (`firefox-bas.py`, `firefox-remonte.py`), and manual checks rather than full Playwright parity.
4. **Confounded on-device latency ratio.** The `22 ms` vs `1,618 ms` live latency comparison (`n=8` `en->fr` on-device vs `n=200` all pairs cloud) is confounded by pair and sample size (`p95 = 210 ms` on `n=8` is effectively the max). The architectural advantage (zero network RTT) holds, but the exact multiplier is not a controlled apples-to-apples benchmark.
5. **QWERTY keyboard-smash assumption.** The keyboard-smash row-adjacency heuristic assumes a QWERTY physical layout and has not been audited against AZERTY, QWERTZ, Turkish F, Dvorak, or mobile keyboards.
6. **Deferred per-channel LID adaptation.** Adding causal per-channel adaptation to `st3all-lin` dropped `test2` cost further from `0.263 -> 0.188` on Brave, but was deliberately held back after a `313,989`-line drift audit showed long-channel contradiction rates climbing monotonically from `0.09%` (`<10` lines) to `7.17%` (`>1,000` lines).

### Experimental Rigor and Measurement Protocol

All research measurements backing this extension follow five non-negotiable rules inherited from [kick-translator-research](https://github.com/kilworks/kick-translator-research) and `docs/han-detection.md`:

- **Pre-registered criteria before reading held-out splits.** Thresholds, bundle-size caps (e.g. `<= +4,000 B` gzip for Han tables), speed ceilings (`<= 1.10x` median, `<= 1.25x` p95), and zero-regression bars are committed before running on `test2` or `ds4`.
- **Strict temporal & hash isolation.** `test2` (`5,248` lines) was collected strictly after the `2026-11-22 21:00 UTC` training cutoff (`pool.mjs --before`). Training scripts raise `LeakError` if any dev, held-out, or Tatoeba string leaks into the training split.
- **Paired channel-clustered bootstrap CIs (`1,000` draws).** Because messages inside one channel are correlated, all significance tests resample whole channels. A candidate wins only when the entire 95% confidence interval lies below `0`.
- **Mandatory red witnesses.** Every gate, probe, and benchmark runner must first fail on a deliberately broken control (e.g. `st2tw-b16` vs weaker `base-b16` gives CI `[+0.0170, +0.0469]`; removing the fallback cascade leaves `620` unit tests green and turns `translate-repli` red). Notably, re-taking 9 published measurements with a second instrument changed 5 of them; all corrections are preserved.
- **Zero dropped runs and documented prices.** Rejected hypotheses (15 neural MLPs, Pass A2, `checkVisibility()`, Arabizi pre-conversion, Gemini Nano) and negative side-effects (Cantonese-as-Traditional rising `25.1% -> 36.6%`) are always reported beside gains.

---

## 2. User Guide, Visual Walkthrough, Settings, and Supported Languages

### How It Works

1. **Install the extension** from the Chrome Web Store or Mozilla Add-ons and open any Kick stream (`kick.com`). A green status bar at the top of the chat confirms it is active.
2. **Read in your language.** Every incoming message receives its translation underneath in your browser's language, on both live streams and VOD replays.
3. **Reply in the channel's language.** Type a draft in your own language. A live preview appears above the chat input showing the translation into the channel's broadcast language (read directly from Kick). Press **Tab** or click the preview to swap it into the input box. The emotes, links and `@names` of your draft stay as you typed them, whichever engine answers.

Both reading and writing languages can be overridden at any time, and a reading language is remembered per channel (up to 50 channels).

### Shipping Interface Walkthrough

| Chat, translated as it scrolls | The toolbar popup |
|---|---|
| <img src="screenshots/chat.png" alt="Kick chat where each Spanish message carries an English translation underneath, with the extension's status bar above the list" width="380"> | <img src="screenshots/popup.png" alt="The extension popup with target language, display mode, provider list and the day's request counts" width="380"> |

| What you type, before you send it | Pick a language, or let it pick |
|---|---|
| <img src="screenshots/compose.png" alt="The compose box holding an English message, with a preview above it showing the Spanish version that will be sent" width="380"> | <img src="screenshots/languages.png" alt="A searchable grid of language flags and names, with the channel's own language first" width="380"> |

*All four screenshots and the hero GIF above are generated directly from the shipping build (`node test/e2e/store-shots-fixture.mjs --gif`) in a synthetic chat room with invented handles and local fake translations, so zero real viewers appear in this repository.*

### Core Feature Matrix

- **43 languages end-to-end:** full translation and full extension UI (options, popup, chat bar, skip reasons) in all 43 languages, including right-to-left layouts (Arabic, Hebrew, Persian) and kept-apart regional variants (`pt-BR` vs `pt-PT`, `zh-CN` vs `zh-TW`, Cantonese `yue`).
- **Four display styles:** below the message (recommended default), inline on the same line, replace original, or on-hover only (zero network calls until hovered).
- **Channel controls without reload:** pause one channel from the chat bar without affecting other tabs (when translation is off for every channel, the same button says so and turns all of them back on, except the paused ones); optional **Start on demand** mode keeps new channels untranslated until switched on per tab; SPA channel switches and extension updates keep open tabs translating automatically via `chrome.scripting`.
- **Fast-chat hygiene:** 7TV emotes, links, and `@mentions` are stripped or protected before reaching providers; ALL CAPS shouts (`>= 2` words) are lowercased for natural translation; glossary replacements protect creator or game names that engines mangle; a 72-hour IndexedDB cache (`15,000` entries) eliminates duplicate calls.
- **Granular filters:** skip known Kick chat bots (`BotRix`, `Fossabot`, `KickBot`, `Sery_Bot`, `Kicklet`), mute users or channels (blocked users can also be hidden, off by default), hide lines holding a blocked word, leave the languages you already read as they are, or restrict translation to a source-language allowlist (a filter badge appears on the chat bar whenever `>= 3` of the last `10` lines are held back).
- **Keep messages deleted by a moderator (off by default):** turned on in **Display**, a line a moderator deletes stays readable, marked **Deleted**, with its original words and its translation. A line Kick redraws in place keeps the block in the same line; lines Kick takes off the page from between two others (a ban) are kept with the author's name under the line before them. Limits: only lines read while the page was open and the option on are kept, as text (links and emotes are left out); Kick only draws the lines in view and a few around them, so a kept line is lost once it scrolls out and does not come back when scrolling up; Kick trimming its oldest lines and a cleared chat keep nothing; the author's name is shown lowercased; turning the option or the translation off removes every kept line. Checked on a live chat with a deletion reproduced in the page from Kick's own markup; a deletion by a real moderator has not been seen yet (none in 7 minutes on five active chats, 2026-12-24, and no line kept by mistake).
- **Browsers:** Chrome, Brave, Edge (`>= 111`, required for Tailwind 4 `color-mix()` / `lab()`), and Firefox (`>= 128`: older versions reject the data collection declaration in the manifest).

### Settings Reference (6 Tabs + Keyboard Shortcuts)

Click the gear icon on the chat bar, or right-click the toolbar icon and open Options (opens on **Display**; every toggle applies immediately without saving):

| Tab / Surface | Controls & Behavior |
|---|---|
| **Display** | Target reading language, display style (`below`, `inline`, `replace`, `hover`), show original text & source-language flag badge, keep messages deleted by a moderator (off by default), font size, line spacing, typeface, density, 4 accent swatches, chat theme (auto/dark/light), compose preview toggle, click action, swap key, and automatic vs start-on-demand channel mode. |
| **Providers** | Drag-and-drop engine priority order with live ready/paused status per engine, mode (`cloud first` [default], `on-device first`, `on-device only`), local-only DeepL API key (once DeepL is in the order), optional local MyMemory contact email (`5,000 -> 50,000` words/day), and optional self-hosted `https://` Lingva URL. |
| **Filters** | Bot skip toggle, languages you already read, muted users and a switch to hide their messages, channel allow/block lists (excluded channels show `"Not translated here"` in the chat bar), blocked words, source-language allowlist tick chips, and replacement glossary. |
| **Advanced** | IndexedDB cache size (`15,000` default) and TTL (`72 h`), concurrent request cap, per-channel request budget, and JSON backup/restore (strictly excludes DeepL key, MyMemory email, Lingva URL, and usage-statistics consent; paused channels and per-channel languages are in the file). |
| **Activity** | Live counters (messages translated, cache hits, provider split, languages seen in chat) and **"Read decisions"**, a 50-entry ring buffer explaining why each recent line was translated or skipped. |
| **About** | Installed version, end-to-end translation pipeline overview, opt-in anonymous statistics switch, and direct links to the public research repositories. |
| **Keyboard & Bar** | `Alt+T` toggles chat translation; `Alt+W` toggles compose preview (chosen over `Ctrl+T`/`Cmd+W` to never collide with browser shortcuts). Action-bar language button: single click toggles channel language vs last pick; press-and-hold opens the searchable 43-language grid (`Deutsch`, `日本語`). |

### All 43 Supported Languages

| Script Family | Languages Included (Chat + Full UI) | Regional / Script Handling |
|---|---|---|
| **Latin (27)** | English (`en`), French (`fr`), Spanish (`es`), Portuguese (`pt-PT`), Portuguese Brazil (`pt-BR`), German (`de`), Italian (`it`), Dutch (`nl`), Polish (`pl`), Swedish (`sv`), Czech (`cs`), Slovak (`sk`), Romanian (`ro`), Turkish (`tr`), Vietnamese (`vi`), Indonesian (`id`), Finnish (`fi`), Norwegian (`no`), Danish (`da`), Hungarian (`hu`), Catalan (`ca`), Slovenian (`sl`), Estonian (`et`), Lithuanian (`lt`), Latvian (`lv`), Malay (`ms`), Filipino (`tl`) | `pt-BR` and `pt-PT` kept distinct; accent-stripped & romanized chat variants trained in `st3all-lin`; 42 of 43 localized in store listings. |
| **CJK / Han (4)** | Japanese (`ja`), Chinese Simplified (`zh-CN`), Chinese Traditional (`zh-TW`), Cantonese (`yue`) | `506` Trad + `592` Simp + `151` JP-only OpenCC tables, Bopomofo (`U+3105..U+312F`), exponential-decay stream prior, and Cantonese stream counter. |
| **Cyrillic (3)** | Russian (`ru`), Ukrainian (`uk`), Bulgarian (`bg`) | Exclusive letter splits (`і, ї, є, ґ` for `uk`; `ъ` vowel + copula for `bg`); Mongolian Cyrillic (`ө, ү`) explicitly fenced off from Russian. |
| **Arabic / RTL (3)** | Arabic (`ar`), Hebrew (`he`), Persian (`fa`) | Full RTL layout (`dir="auto"`, `unicode-bidi: isolate`), 43-locale RTL gate suite (`audit-rtl`, `audit-surfaces-rtl`), Persian letter split (`پ چ ژ گ ک ی`) after Urdu fence, Arabizi `[3579]` detection. |
| **Other Non-Latin (6)** | Korean (`ko`), Thai (`th`), Hindi (`hi`), Greek (`el`), Bengali (`bn`), Tamil (`ta`) | Bare Korean jamo handled; Hinglish & Bengali-in-Latin synthetic augmentation in `st3all-lin`; `ko/th/el/he` achieve 100% accuracy in short-text probes. |

### Installation (Store and Manual Release Zip)

- **Recommended (auto-updating):** [Chrome, Brave, Edge (Chrome Web Store)](https://chromewebstore.google.com/detail/kick-chat-translator/nkkjmbkmacbdkboijmnhjnblcaiclhni) | [Firefox (Mozilla Add-ons)](https://addons.mozilla.org/firefox/addon/kick-chat-translator/)
- **Manual install from a GitHub Release zip:** Download `kick-chat-translator-*-chromium.zip` or `*-firefox.zip` from [Releases](https://github.com/kilworks/kick-chat-translator/releases/latest) and unzip it.
  - **Chrome / Brave / Edge (111+):** open `chrome://extensions`, enable Developer mode, click **Load unpacked**, select the unzipped folder.
  - **Firefox (128+):** open `about:debugging#/runtime/this-firefox`, click **Load Temporary Add-on**, pick `manifest.json` (Firefox clears temporary add-ons on restart).
  - *Note:* Disable the store copy if running an unpacked copy so lines are not translated twice. Manual builds do not auto-update; they poll GitHub Releases at most once every 6 hours to display an update badge on the toolbar icon.

---

## 3. Master Index of Empirical Datasets, Studies, and Probes

Every architectural choice in Kick Chat Translator traces back to an indexed dataset, benchmark, or executable probe across the public `kilworks` repositories:

| # | Study / Dataset | Public Source Repo | Scope & Exact Sample Size | Key Exact Measurement | Verdict / Shipped Impact |
|---|---|---|---|---|---|
| 01 | **Live Spanish 8.5 h Session** | `kick-translator-research` (`14.1`) | `804` unique Kick messages, 1 live channel, `8.5 h` | Median **15 chars**, **61%** `<20` chars, **67%** ALL CAPS, **28%** single word; `213/234` skips = same-user repeats | Established core chat-brevity and repeat constraints |
| 02 | **PR #37 Noise & ReDoS Audit** | `kick-translator-research` (`E 4.121, 4.126`) | `15,155` live Kick lines (`31` langs) + `16,060` distinct lines | **7.1%** zero-content noise chars; caught **18-minute ReDoS** on a 73-`K` line (fixed & verified on `12,093,235` strings) | Shipped noise stripper + ReDoS-proof laughter regex |
| 03 | **Multilingual Chat Bench #1 (`dev`/`heldout`)** | `kick-translator-research` & `kct-detection-langue` | `14,728` raw -> `2,000` stratified (`1,007` dev / `993` heldout, `711` / `700` agreed); 2 blind annotators (**kappa 0.960**) | Code-switched **4.6%** (`91/2,000`); confident wrong **0.4%** (`3/700`); raw `franc` wrong **116/700** -> Chrome `i18n` **15**, Firefox **26** | Anchored LID cost function, calibration, and `i18n` fallback |
| 04 | **Scarcer-Languages Chat Bench #2** | `kick-translator-research` (`E 4.126`) | `963` lines (`921` agreed, `580` in-43, `95` out-of-43; **kappa 0.950**) | Confident **246** right / **331** silent / **3 (0.5%)** wrong vs raw **93** wrong | Confirmed low-resource precision floor |
| 05 | **Tatoeba 42-Language Matrix** | `kct-detection-langue` (`docs/data.json`) | `5,040` sentences (`42` langs x `120`) | `master` **82.34%** (`4,150/5,040`, `497` raw errors) -> `st3all-lin` **98.21%** (**39** raw errors, **-92%**) | Pinned regression benchmark in Vitest suite |
| 06 | **Unlabeled Kick + Twitch Corpus (E9)** | `kct-detection-langue` (`journal.md`) | `1.7M+` raw lines (`990,245` at snapshot: `249,859` Kick + `740,386` Twitch, `45` langs) | Pseudo-labelled `~360k` lines x5 -> `4,098,036` train rows (`lid-st3all`); caught Kick `en-IN` Hinglish noise (`112/381`) | Trained shipped `st3all-lin.bin` (`3.01 MB`) |
| 07 | **Post-Cutoff Held-Out LID Verdict (`test2`)** | `kick-chat-translator` (`docs/language-identification.md`) | `5,974` lines collected after `2026-11-22 21:00 UTC` -> **5,248** agreed lines, **1,020** channels, `30` langs | Shipped SW cost: Brave **0.6261 -> 0.2629 (-58.0%)**, Chrome **0.4941 -> 0.2538 (-48.6%)**, Firefox **0.4723 -> 0.2680 (-43.3%)** | Shipped in KCT `v3.9.0` & TCT `v1.4.0` (`content.js` **-40.4%**) |
| 08 | **15-Run Neural MLP Sweep (`LID2`)** | `kct-detection-langue` + InstaBox | `15` training runs (`d32/64`, `h128/256`, `lr 0.0005..0.03`) across 3 waves | Best MLP `st3all-lr003-d32-h128` lost on `test2`: plain **+0.0219** worse (`0.2871 vs 0.2652`), adapted CI `[-0.0049, +0.0181]` | **Rejected**; linear `st3all-lin` kept |
| 09 | **Long-Channel LID Drift Audit** | `kct-detection-langue` (`REVUE.md` §8) | `313,989` unlabeled lines across `2,050` channels | Contradiction vs plain model rises **0.09% -> 1.76% -> 3.65% -> 5.20% -> 7.17%** past `1,000` sure lines | **Deferred** per-channel LID adaptation despite `0.188` bench score |
| 10 | **Google `sl=auto` & Forced-`sl` Probes** | `twitch-chat-translator-request` (`summary.txt`, `summary2.txt`) | `780` short sentences (2-7 chars) + `354` paired `single`/`multi`/`forced` requests | Unmarked Trad ZH -> **98.7%** `en` (`148/150`), marked -> **100%** `en` (`60/60`), Yue -> **66.7%** `en` (`40/60`); batch == single 354/354 | Proved M1 silent-deletion root cause (`329 -> 0` drops) |
| 11 | **Han-Script OpenCC Lists & Passes A1/A2/A2b/B** | `kick-chat-translator` (`docs/han-detection.md`) & `*-request` | `~340,000` Han lines (`60/20/20`), `ds3` (`508k` lines), `ds4` (`256k` lines), `design` (`3,608`), `frais` (`3,655`) | `506` Trad / `592` Simp / `151` JP-only: TW **+18.5 pp**, CN **+44.6 pp**, JP->JP **+16.8 pp**, JP leak **1.13% -> 0.73%** (`+3,814 B` gzip) | Shipped in KCT `v3.7.0` & TCT `v1.2.0`; Passes A1, A2, B rejected |
| 12 | **Han Stream Prior & Cantonese Counter** | `kick-chat-translator` (`docs/han-detection.md`) | `83` Twitch channels (`47,578` Han lines) + `100 x 300`-line simulated Yue streams | Prior **95.6-99.7%** present, **100%** accurate (`0.014 us/line`); Yue skips **36.7% -> 0.1%**; TW/CN **0%** false triggers | Shipped in KCT `v3.7.0` & TCT `v1.2.0` |
| 13 | **Multi-Engine MQM Quality Evaluations** | `kick-translator-research` (`13.2`, `E 4.122..4.126`) | Google (`686`), MyMemory (`685`), Chrome Translator (`454`), Gemini Nano (`154` hard); 2 blind judges (kappa `0.73-0.81`) | Penalty/line: Google **0.90/1.30** < Chrome **1.38** < MyMemory **2.34** < Gemini Nano **2.82**; wrong auto-SL **6.75 -> 0.87** | Flipped default to `cloud-first` (`v3.5.0`); rejected Gemini Nano |
| 14 | **OpenSubtitles Exclusivity Audit** | `kick-translator-research` (`E 4.123, 4.127`) | `1,329` rule claims across `42` languages (`316` flagged, kappa `0.626`) | Only `3/6` proposed removals passed frozen held-out bar (`niy, dat, miks`: wrong `11 -> 7`) | Tightened rule table without regressions |
| 15 | **ALL CAPS, Shorthand & Channel-Lang Retry** | `kick-chat-translator` (`CHANGELOG.md` `v3.8.0`) | `170` CAPS lines (`6` langs), `44` shorthand candidates, `2,900` real lines | CAPS lowercasing **104 better vs 32 worse**; retry cut unnecessary translations **598 -> 310 (-48%)**; `2/44` shorthand (`slk, pqp`) | Shipped in KCT `v3.8.0` & TCT `v1.3.0` |
| 16 | **7TV Global & Channel Emote Census** | `kick-chat-translator` (`docs/STREAM-LEXICON.md`) | `359` live Kick channels (`119` with 7TV sets), **21,135** emote names | `4,930` emotes on `>=3` channels, `1,145` on `>=10`; unstripped emotes mangled **44%** by Google; placeholder `[n]` survives **99/100** | Informed emote protection and future lexicon roadmap |
| 17 | **Runtime, Heap, Eviction & Privacy Probes** | `kick-translator-research` (`appendix/D-scripts`, `32` probes) | `600`-row DOM cost, `1,200`-msg GC heap, `5`-run cold start & worker eviction, `8` URL shapes, `storage.onChanged` | Row **0.2 ms p50**, cold **278 ms**, eviction **+35 ms (0/5 lost)**, heap decay **0.09**; caught 4th DeepL `storage.sync` site & `6/8` URL gap | All security & runtime fixes shipped (`v3.6.3`, `v3.9.1`) |
| 18 | **Kick Dec 2026 Virtual Chat Perf & Scroll** | `kick-chat-translator` (`docs/kick-chat-2026-12-perf.md`) | `9` side-by-side multi-browser live runs (`120-270 s`, up to `480` lines/min) + `317` wheel-up trials | Off-bottom **40.5% -> 2.7%** (Chrome), **25.8% -> 9.7%** (FF); pullbacks **0/317** (`2 s` guard); `"..."` **516 -> 45 (-91%)**; cost `~5%` of 1 core | Emergency release `v3.9.2`; `checkVisibility()` gate rejected |
| 19 | **Live Opt-In GA4 & Store Telemetry** | `origin/stats` (`stats.png`, `users.json`) | `588` total store users (`380` KCT + `208` TCT), `300.0k` opt-in lines/7d (`2026-12-19`) | Cache absorbs **38%** of KCT (`252.4k/7d`) and **19%** of TCT (`47.6k/7d`); Firefox is **35% to 37%** of active users | Validates cache ROI and first-class Firefox parity |

---

## 4. On-Device Language Identification: From `franc-min` to `st3all-lin` (3.01 MB Int8)

![On-Device Language Identification Frontier: st3all-lin vs franc-min and 15-Run Neural MLP Sweep](figures/fig1_lid_browser_frontier.png)
*Figure 1: (a) Held-out `test2` asymmetric error cost (`5,248` agreed lines, `1,020` channels) across Brave, Chrome, and Firefox: shipped `st3all-lin` cuts error cost by 58.0%, 48.6%, and 43.3% respectively. (b) Model-size vs plain dev cost frontier across linear iterations, `fastText lid.176.ftz`, the Hinglish-poisoned `st-kick-b16` run, and all 13 rejected neural MLPs from the 15-run InstaBox sweep.*

### 4.1 Why `franc-min` Hit a Hard Wall

`franc-min` ships trigram profiles for only **4 scripts** (Latin, Cyrillic, Arabic, Devanagari; `66` profiles total) while mapping `16 of 20` scripts straight to a single language. On live chat (`61%` under 20 characters), it failed in three compounding ways:

- **High error floor:** **24%** raw error on Tatoeba (`29%` on short lines), **17%** wrong (`121/711`) on real Kick dev chat, and **1,068** raw wrong answers on `test2` (Brave path).
- **Heavy page-script tax:** `franc-min` accounted for `174,824 B` inside `content.js`, pushing the injected bundle to `269,928 B` on every Kick tab.
- **Silent non-English drops:** on a 663-pair silent-drop audit, **11 of 663 (1.7%)** pairs were falsely suppressed as "already in your language", all 11 on non-English targets (`fr 4`, `pt 3`, `de 2`, `es 1`, `id 1`). Trimming unmapped languages from `franc-min` freed `0` bytes and turned silences (`11 -> 1`) into wrong answers (`13 -> 17`).

### 4.2 Asymmetric Cost Function (Pre-Registered Before Training)

Macro-F1 treats a harmless silence identically to deleting a message the viewer wanted to read. `tools/lid/cost.py` instead evaluates every candidate across **9 simulated readers** (8 default target languages `fr, es, pt, de, en, ru, tr, ar` with `ignoreEnglish` enabled, plus 1 French reader with a `{en, es, pt}` source allowlist) using fixed weights:

| Outcome | Weight | Operational Consequence |
|---|---:|---|
| Message wrongly deleted (same-language skip, `ignoreEnglish`, or allowlist drop) | **10.0** | Viewer never sees a translation they expected (hard constraint: **0** rise allowed per reader/browser) |
| Wrong source language (`sl`) forced on cloud engine | **5.0** | Corrupts translation output (e.g. MQM jumps `1.02 -> 6.75` on wrong `sl`) |
| Wrong language flag badge shown (no deletion) | **1.0** | Minor UI noise |
| Out-of-allowlist line kept (allowlist reader only) | **1.0** | Extra unwanted translation |
| Silence (`undefined`, cloud auto-detects or returns unchanged) | **0.5** | Safe fallback; cloud handles it |

### 4.3 `LID1` Binary Architecture (`public/lid/st3all-lin.bin`)

The winning architecture is a hashed multinomial logistic regression model trained with lazy Adam (`lr = 0.2`, `epochs = 2`, batch size `8,192`, label smoothing `0.1`, pure NumPy) on **`4,098,036`** training rows (`2,299,821` augmented Tatoeba sentences with NFD accent-stripping and synthetic Hindi/Bengali romanization, plus `~359,643` pseudo-labelled Kick & Twitch lines repeated `5x`, capped at `30,000`/language, with strict `LeakError` exclusion of dev, held-out, and Tatoeba bench texts).

**Feature extraction (`src/shared/lid/model.ts`):**
`NFKC -> lowercase -> URLs to ' u ' -> digits [0-9] to '0' -> runs of 3+ identical chars to 2 -> collapse whitespace -> truncate at 256 Unicode codepoints -> pad spaces -> extract all character 1-to-4-grams + whole words prefixed with "w:" -> FNV-1a 32-bit hash & 65535`.

**Exact binary layout (`3,014,974` bytes, verified via `git ls-tree -l`):**

```text
Offset       Size (bytes)  Field
--------------------------------------------------------------------------
0x00000000             4   Magic ASCII 'LID1'
0x00000004             4   uint32 LE buckets = 65,536 (2^16, validated power of 2)
0x00000008             4   uint32 LE classes = 42
0x0000000C             4   float32 LE temperature = 0.533974 (fitted by NLL on even dev)
0x00000010           130   42 length-prefixed UTF-8 ISO class labels
0x00000092           168   float32 LE bias[42]
0x0000013A       262,144   float32 LE scale[65,536]  (per-bucket max(|W[b]|) / 127)
0x0004013A     2,752,512   int8 weight[65,536 * 42]  (zero-copy Int8Array view)
0x002E013A             4   uint32 LE FNV-1a 32-bit checksum (0x3e61590f)
--------------------------------------------------------------------------
Total          3,014,974   bytes (3.01 MB raw binary, zero base64, zero WAR)
```

- **Lazy SW loading (`src/background/lid.ts`):** loaded once on the first `lid.detect` IPC message via `fetch(chrome.runtime.getURL('lid/st3all-lin.bin'))` (`37 ms` decode, `+15 MB` SW heap). Any magic, bounds, or checksum mismatch fails open to `undefined`.
- **Speed:** **0.013 ms p50**, **0.044 ms p95**, **0.088 ms p99** per line (Node 22 on Ryzen 9 9900X3D; `~0.03 ms` average vs `0.3 ms` p95 spec bar).
- **Bundle cut:** removing `franc-min` and its 70-line ISO-639-3 map shrank `dist/assets/content.js` from **`269,928 B` to `160,989 B` (`-40.4%`)**.

### 4.4 Complete 14-Model Benchmark Progression (Tatoeba, Dev, and `test2`)

| Model | Arch / Raw Size | Train Rows | Tatoeba (5,040) | Dev Acc (711) | ECE Odd (Raw -> Cal) | Dev Plain (3-Path) | `test2` Plain (Brave / Chrome / FF) | `test2` Adapted (Brave / Chrome / FF) |
|---|---|---:|---:|---:|---|---:|---|---|
| `master` (`3.6.2`, `franc-min`) | Rules + trigram | - | 82.34% | - (121 wrong) | - | 0.4647 | 0.6261 / 0.4941 / 0.4723 | - |
| `fastText lid.176.ftz` (ref) | Quantized WASM (917 KB) | External | - | 79.5% | - | 0.3900 | - (CC BY-SA, rejected) | - |
| `base-b14` (E1) | Linear `2^14` (~754 KB) | 1,913,279 | 97.48% | 84.53% | 0.193 -> 0.035 | - | - | - |
| `base-b15` (E3, public demo) | Linear `2^15` (1.51 MB) | 1,913,279 | 97.90% | 85.09% | 0.207 -> 0.032 | 0.3425 | 0.459 / 0.472 / 0.472 *(det 0.5, no sl)* | - |
| `base-b16` (E1b) | Linear `2^16` (3.01 MB) | 1,913,279 | 98.15% | 85.23% | 0.205 -> 0.017 | 0.3257 | 0.3637 / 0.3641 / 0.3724 | 0.2209 / 0.2184 / 0.2273 |
| `acc-b15` (E8a) | Linear `2^15` (1.51 MB) | 2,237,422 | 98.10% | 84.25% | 0.178 -> 0.028 | 0.3380 | - | - |
| `accrom-b16` (E8) | Linear `2^16` (3.01 MB) | 2,299,821 | 98.17% | 87.76% | 0.205 -> 0.022 | 0.3058 | - | - |
| `st-kick-b16` (E9b, Kick only) | Linear `2^16` (3.01 MB) | 2,366,076 | 98.41% | 88.75% | 0.191 -> 0.027 | 0.3310 *(regressed)* | - *(Hinglish `en-IN` noise)* | - |
| `st1-b16` (E9a, Kick+Twitch) | Linear `2^16` (3.01 MB) | 2,443,616 | 98.06% | 89.31% | 0.199 -> 0.029 | 0.2841 | - | - |
| `st-twitch-b16` (E9b, Twitch) | Linear `2^16` (3.01 MB) | 2,513,026 | 98.45% | 89.17% | 0.194 -> 0.016 | 0.2752 | - *(proves zero Kick leakage)* | - |
| `st2tw-b16` (Wave 1 ref) | Linear `2^16` (3.01 MB) | 3,833,466 | 98.00% | 90.30% | 0.180 -> 0.030 | 0.2605 | 0.2789 / 0.2778 / 0.2958 | 0.1867 / 0.1855 / 0.1994 |
| `nn-b16-d32-h128` (E7) | MLP d32 h128 (2.40 MB) | 1,913,279 | 98.29% | 83.26% | 0.119 -> 0.042 | 0.4100 | - *(overconfident, rejected)* | - |
| `st3all-lr003-d32-h128` (best MLP) | MLP d32 h128 (2.40 MB) | 4,098,036 | 96.98% | 90.30% | 0.159 -> 0.024 | 0.2287 | 0.2835 / 0.2806 / 0.2970 *(lost +0.022)* | 0.1966 / 0.1934 / 0.2025 *(CI crosses 0)* |
| **`st3all-lin` (SHIPPED SW + guards)** | **Linear `2^16` (3.01 MB)** | **4,098,036** | **98.21% (-92% err)** | **90.72%** | **0.170 -> 0.035** | **0.2108** | **0.2629 / 0.2538 / 0.2680** | **0.1878 / 0.1873 / 0.1970** *(deferred)* |

Exact 95% channel-clustered bootstrap CIs of shipped `st3all-lin` vs `3.6.2` on `test2` (`5,248` lines, `1,020` channels):
- **Brave (`none`):** `0.6261 -> 0.2629` (**-58.0%**, CI `[-0.3986, -0.3263]`; raw wrong answers **`1,068 -> 155`**, `-85.5%`).
- **Chrome:** `0.4941 -> 0.2538` (**-48.6%**, CI `[-0.2727, -0.2086]`; wrong deletions **`749 -> 323`**, `-56.9%`).
- **Firefox:** `0.4723 -> 0.2680` (**-43.3%**, CI `[-0.2303, -0.1788]`; wrong deletions **`555 -> 307`**, `-44.7%`).

![Tatoeba 42-Language Accuracy Jump and Temperature-Scaled Reliability Calibration](figures/fig2_lid_tatoeba_and_calibration.png)
*Figure 2: (a) Paired accuracy jump across the 18 hardest languages on Tatoeba (`5,040` sentences, `120`/language) from `kct-detection-langue/docs/data.json`: Indonesian and Slovak each jump +53 pp (`41.7% -> 95.0%`), Finnish +48 pp (`51.7% -> 100.0%`), while Malay -> Indonesian (`40/120`) remains the hardest pair. (b) Temperature-scaled calibration on real chat (`dev`, `711` lines): in the shipped `p >= 0.90` bin (`n = 460`), mean predicted confidence (`97.7%`) matches observed accuracy (`97.2%`) within 0.5 pp. Inset: dev cost vs threshold `det`, showing why keeping `sl` enabled is essential on Firefox.*

### 4.5 The 6-Step Detection Cascade (`src/content/langDetect.ts`)

1. **`detectByLookup(trimmed)` (zero IPC):** deterministic exclusive scripts, diacritics, and validated short words. Never overridden by the model or browser API.
2. **`detectPreModel(trimmed)` (zero IPC):** romanized RU/EL/JA markers, whole lines of Japanese syllables, Arabizi (`[3579]`), Arabic chat greetings, a laugh beside a single word, and `PENCHANTS` (feeds `detectLanguage`, keeps `confidentLanguage` silent). The classifier then reads the line without the laughter that marks a language; a laugh names the line only when the classifier is not sure.
3. **`estHinglish(trimmed)` (zero IPC):** returns `undefined` rather than mislabeling Hinglish as English or Hindi.
4. **`shouldSkipLid(trimmed)` (zero IPC):** fences off Mongolian Cyrillic (`[өү]` or `MOTS_MONGOLS`), lines with `< 2` non-mark letters, and Han-only lines (`^\p{Script=Han}+$`, handled by Section 5's OpenCC tables + stream prior).
5. **`st3all-lin` in the service worker (`lid.detect` IPC, 512-entry case-folded `LID_MEMO` + in-flight dedup):** accepts verdicts only at `p >= 0.90` for both `LID_DET_THRESHOLD` and `LID_SL_THRESHOLD`. One word in plain Latin letters stays unnamed, English guesses apart: its guess only spares a request when it matches both the channel and the reader.
6. **`chrome.i18n.detectLanguage` fallback (`detectLanguageWithBrowser`, 512-entry `BROWSER_MEMO`):** runs only when `confidentLanguage` is still `undefined` (Chrome/Firefox; absent on Brave). A reliable browser verdict wins; otherwise a guess stands only if the browser's top choice agrees.

---

## 5. Solving Han-Script Ambiguity: Simplified, Traditional, Japanese, and Cantonese

![Solving Han-Script Ambiguity: OpenCC Tables, Stream Prior, and Cantonese Counter](figures/fig3_han_script_and_prior.png)
*Figure 3: (a) Held-out accuracy on `~340k` Han-only lines (`docs/han-detection.md`): replacing hand-picked `45/45` lists with data-driven `506` Traditional, `592` Simplified, and `151` Japan-only characters lifts Mainland recall +44.6 pp, Taiwan +18.5 pp, and Japan +16.8 pp while lowering the Japanese-as-Chinese leak `1.13% -> 0.73%` (at the documented orange price of Cantonese read as Traditional rising `25.1% -> 36.6%`). (b) Hidden lines on `design` (`3,608` lines, `3,140` stored verdicts): English-reader deletions collapse `35.5% -> 0.5%` and Chinese-reader deletions on Japanese rooms drop to `0.0%`. (c) Cantonese stream counter on `100 x 300`-line held-out simulated streams: skipped Cantonese lines drop `36.7% -> 0.1%` with `0%` false activation on Taiwan and Mainland controls.*

### 5.1 Root-Cause Anatomy (Mechanisms M1 to M9)

Users in [kick-chat-translator-request](https://github.com/kilworks/kick-chat-translator-request) and [twitch-chat-translator-request](https://github.com/kilworks/twitch-chat-translator-request) reported Chinese and Japanese Han-only chat messages silently vanishing or turning into the wrong language. Auditing `3,215,059` raw chat lines (`237` files, `2026-11-22`) exposed nine distinct mechanisms:

- **M1 (Engine verdict gate):** When Google Translate returned `detected = en` on short Traditional Chinese (`98.7%` of unmarked lines in `summary2.txt`), the post-request guard believed the line was already in English and deleted the valid translation: **329 of 1,133** `design` lines (`315` ZH, `14` JA) vanished for English readers.
- **M2 (Han-only silence):** **66.4%** of Chinese chat lines (`6,847/10,315`) contain only Han characters, vs **2.0%** of Japanese lines (`989/48,954`, of which `61.5%` are `<= 2` chars). Under legacy 45-char tables, **59.7%** of Chinese lines and **98.7%** of Han-only Japanese lines had no confident answer.
- **M3 (Over-wide kana range `U+3040..U+30FF`):** `@mentions` containing kana misclassified **27 of 11,280 (0.24%)** non-Japanese lines as sure `ja`, and katakana middle-dot punctuation (`U+30FB`) inside kaomoji `(・∀・)` triggered `confidentLanguage = ja`.
- **M4 (Unihan leaks in legacy hand-picked tables):** Auditing Unicode UCD 18.0.0 (`103,352` Han codepoints) revealed the old 45-char Traditional list included **1** Japanese jōyō kanji (`開`) and **17** jinmeiyō kanji, while the 34-char Simplified list included **2** jōyō kanji (`声`, `湾`).
- **M5 (Bopomofo absent):** Zhuyin (`U+3105..U+312F`, `U+31A0..U+31BF`) appears in **0.79%** of distinct Chinese lines (`80` lines; top chars `ㄟ 22`, `ㄤ 9`, `ㄇ 8`, `ㄌ 8`, `ㄏ 7`) and went unrecognized.
- **M6 (Allowlist drops):** Setting a source allowlist to `['zh']` alone dropped **52.9%** (`5,860/11,080`) of Chinese chat lines because Traditional lines were tagged `zh-tw` or `undefined`.
- **M7 (Browser API ceilings):** `chrome.i18n.detectLanguage` (CLD3) marks every string under **50 UTF-8 bytes** (`< 17` Han characters) unreliable and collapses all Han variants to `zh`. The Web `LanguageDetector` API is `undefined` in Brave and `unavailable` in Chrome 158 and Edge 158.

### 5.2 Data-Driven OpenCC Tables & Pass A2 vs Pass A2b

Replacing hand-picked tables with characters selected from OpenCC difference tables across `~340,000` distinct Han-only lines (`60%` train / `20%` dev / `20%` test, `0.3%` Japanese train budget) yielded **506 Traditional** and **592 Simplified** markers (`+3,275 B` gzip, `0.95x` median speed). A follow-up pass added Japan-only Han characters: **Pass A2** (`175` chars, `<= 1` ZH train hit) failed its `<= 0.02 pp` Chinese leak bar on `ds3` (`+0.07 pp` TW, `+0.03 pp` Yue), so **Pass A2b** tightened the rule to `0` ZH train hits (**151** chars, `+539 B` gzip, total `+3,814 B` under the `+4,000 B` cap):

| Evaluation Split & Origin | `master` (`v3.6.3`) | Data-Driven Lists (`506/592` + `151` A2b) | Delta | Notes / Honest Price |
|---|---:|---:|---:|---|
| Held-out Taiwan (`1,889` lines) -> `zh-tw` | 59.3% | **77.8%** | **+18.5 pp** | Wrong script `zh`: `0% -> 0.16%` |
| Held-out HK Standard Written (`3,907`) -> `zh-tw` | 18.8% | **34.8%** | **+16.0 pp** | `yue` unchanged at `40.3%` |
| Held-out Mainland (`4,505`) -> `zh` | 37.8% | **82.4%** | **+44.6 pp** | Wrong script `zh-tw`: `0.27% -> 0.47%` |
| Held-out Cantonese (`6,492`) -> `yue` | 52.0% | **52.0%** | `0.0 pp` | **Price:** Cantonese read as `zh-tw` rose `25.1% -> 36.6%` |
| Held-out Japan (`16,209`) -> ZH leak | 1.13% | **0.73%** | **-0.40 pp** | Fewer Japanese lines misread as Chinese |
| Fresh `ds4` Japan (`29,301`, `>20` chars) -> `ja` (A2b) | 0.0% | **16.77%** | **+16.77 pp** | Taiwan leak `0.01%` (`1/100,000`), Mainland & Yue `0.00%` |
| Real Twitch declared-ZH chat (`33,852` lines) -> silent | 62.9% | **46.3%** | **-16.6 pp** | `0.1%` (`~34` lines) named `ja` by A2b |

### 5.3 Exponential-Decay Stream Prior & Cantonese Stream Counter (`src/content/streamPrior.ts`)

Because individual 2-to-4-character Han-only lines remain inherently ambiguous across Japanese, Mandarin, and Cantonese (`42%` of Han-only Japanese lines have no decidable language in isolation), `streamPrior.ts` maintains an in-memory exponential decay over the room's confident answers (`half-life = 200`, `min = 30` observations, `>= 60%` family share; never persisted or transmitted; `0.014 us/line`, `+306 B` gzip):

- **Channel replay (`83` Twitch channels with `>= 200` lines):** present for **99.7%** of `4,773` unanswered Han-only Japanese lines and **95.6%** of `42,805` Chinese lines, with **100.0%** family accuracy once active.
- **Hidden lines on `design` (`3,608` lines, `3,140` stored verdicts):** English reader on ZH room `537 (35.5%) -> 8 (0.5%)`; Chinese reader on JA room `39 (2.01%) -> 0 (0.0%)`; Japanese reader on ZH room `14 (0.93%) -> 6 (0.40%)`.
- **Source hint lift:** forcing `ja` from the stream prior changed English output on **42/56 (75.0%)** Han-only Japanese lines that Google auto-detect misread (e.g. `他責` changed from Chinese `"He is responsible"` to Japanese `"Blame on others"`, verified live in Brave).
- **Cantonese stream counter:** across all `31` Chinese channels (`109,916` lines) with `>= 50` Han-only lines, `yue` share stayed `<= 0.4%` in Mandarin rooms vs `~55%` in written Cantonese. With `threshold = 0.25` (`min = 30`), simulated held-out streams (`100 x 300` lines/origin) cut Cantonese skips for Traditional Chinese readers from **36.7% -> 0.1%** (HK written `33.1% -> 0.1%`, 50/50 mixed `52.7% -> 4.5%`) with **0%** false triggers on Taiwan (`69.7%` unchanged) and Mainland (`82.0%` unchanged).

---

## 6. Translation Engines, MQM Quality Evaluations, and Provider Failure Modes

![Engine Quality (MQM) and Google Auto-Detect Failure Audit](figures/fig4_google_verdict_and_mqm.png)
*Figure 4: (a) Blind MQM weighted error penalty per line (`25` critical / `5` major / `1` minor; kappa `0.73 to 0.81`) across 5 engines: Google beats Chrome's built-in on-device Translator (`0.90 vs 1.38`), MyMemory (`2.34`), and Gemini Nano (`2.45 vs 2.82`), while wrong Google auto-detect spikes penalty to `6.75` (repaired to `0.87` with forced `sl`). (b) Controlled Google `sl=auto` audit (`780` short sentences + `50` kanji-only Japanese): 100% of marked and 98.7% of unmarked Traditional Chinese return `en`.*

### 6.1 Provider Cascade, Quotas, Timeouts, and Recovery

Four cloud engines plus Chromium's built-in on-device translator are chained in user-configurable order. A single call stalls out at **8 seconds**, a coalesced batch at **12 seconds**, and the page-side wait at **20 seconds**. When a provider errors or rate-limits (`429`), exponential backoff (`min(10_000, 1500 * 2**(cf - 1))`, floor `6 req/min/provider` or `24 req/min` across 4) hands traffic immediately to the next engine and retries the primary order after **60 seconds**:

| Provider | Key / Config | Quota & Cost | Measured Behavior & Role |
|---|---|---|---|
| **Google Translate** | None (default) | Free, no account | Default primary engine (`cloud-first` since `v3.5.0`). Lowest MQM penalty (`0.90` matched / `1.30` baseline); batch endpoint identical to single on `354/354` paired requests. |
| **DeepL** | Your own API key (`storage.local` only) | Set by your DeepL plan | Optional upgrade for European language pairs; `deeplSmartRouting` spends DeepL quota only on pairs where it outperforms free engines. Never synced or exported. |
| **MyMemory** | Optional local contact email | `5,000` words/day anonymous -> **`50,000` words/day** with email | Free fallback (`2.34` MQM penalty, `29.3%` serious; Polish hardest at `3.75`). Same-language refusal bug (`137/399` French lines) fixed in `v3.8.0`. |
| **Lingva** | Self-hosted `https://` URL (off by default) | Depends on host | Public instances `lingva.ml` and `lingva.lunar.icu` were removed (`v3.6.3`, `v3.9.0`) after returning HTTP 500s and leaking chat traffic without disclosure. |
| **Chrome Built-in Translator** | Chrome / Edge `138+` (1-click model download per pair) | Zero network, zero quota | Fastest (`22 ms` p50 live, `n=8`, vs `1,618 ms` cloud), fully offline, but scored worse than Google on all 6 tested languages (`1.38 vs 0.90`). Ships as automatic fallback under `cloud-first`, or primary if user chooses `on-device first` / `on-device only`. Absent on Firefox. |

### 6.2 Blind MQM Evaluations (`kick-translator-research`, Kappa 0.73 to 0.81)

Two independent blind judges scored outputs across 6 source languages (`en, ja, th, fi, tr, pl`) x 4 target languages (`en, fr, es, pt-br`) using simplified MQM weights (`25` critical, `5` major, `1` minor):

| Engine / Experiment | Outputs Scored | Mean Penalty / Line | Serious Error % | Decisive Finding |
|---|---:|---:|---:|---|
| **Google (matched vs Chrome)** | `454` | **0.90** | **12.4%** | Beat Chrome Translator on every single source language (widest gap on Japanese: `0.68 vs 1.78`). |
| **Chrome Translator (on-device)** | `454` | **1.38** | **19.8%** | On `100` hard lines under the same judges: `1.87 vs 1.02` Google. Drove the `v3.5.0` flip to `cloud-first`. |
| **Google (full 6x4 baseline)** | `686` | **1.30** | **15.2%** | Finnish hardest (`2.03 to 2.73`). On `34/686` outputs where Google auto-detected the wrong language, penalty jumped to **6.75** vs `1.02`. |
| **MyMemory (+91 Polish)** | `685` | **2.34** | **29.3%** | Pre-cap `594` outputs scored `2.12` (`27.2%` serious); the `91` Polish lines scored `3.75` (`43.4%` serious). |
| **Google (hard 154 vs Gemini Nano)** | `154` | **2.45** | **23.1%** | Baseline on the hardest 22% of chat lines. |
| **Gemini Nano (Prompt API, rejected)** | `154` | **2.82** | **31.2%** | `43` better vs `71` worse; `452 ms` p50 / `1,229 ms` p95; traded slang wins (`3.5 vs 8`) for mistranslations (`74.5 vs 46`) and register errors (`19 vs 2`). **Not shipped.** |
| **Forced `sl` on hintless Google lines** | `268` (`31` changed) | **10.74 -> 0.87** | - | `24` better, `6` equal, `1` worse when true source language was supplied. |
| **R1b unchanged-output retry (`>=2` words)** | `577` (`23` fires, `13` changed) | **8.38 -> 2.85** | - | `10` better, `2` worse (`1.0` & `0.5` pts), `1` equal; paired with `v3.8.0` retry guard that cut unnecessary translations `598 -> 310` on `2,900` lines. |

---

## 7. Live Chat Linguistics: Brevity, Transliteration, Laughter, Keyboard Smash, and Emote Noise

![Live Chat Linguistic Reality and Adversarial Filter Fixes](figures/fig8_chat_linguistics_and_filters.png)
*Figure 8: (a) Structural pathologies measured on real Kick and Twitch chat (`804`-message session, `15,155`-line noise audit, `2,000`-line multilingual bench, `10,315` Chinese lines). (b) Error, leak, and false-positive collapse across six adversarial filter and detector probes.*

### 7.1 Written Laughter and the 18-Minute ReDoS Incident

Streaming chat writes laughter in at least **45 attested forms across 9 writing systems** (`jajaja`, `kkkk`, `ｗｗｗ`, `ㅋㅋㅋ`, `5555`, `ххаха`, `哈哈`, `هههه`), of which **22** reliably mark a language (`555` and `2333` beside Thai or Chinese only, elsewhere they are amounts). Adding the laughter lexicon lifted usable source detection on mixed messages (`"jajaja que bueno eso"`) from **1/10 -> 10/10** (`3/10` usable before, of which `2` were wrong: `es -> pt`, `pt -> fr`). Moving its prose provenance notes out of the runtime table (`LAUGHTER_NOTES`) saved **2,147 bytes** in the built bundle (`235,134 -> 232,987 B`), verified by the `poids-notes` gate.

- **Hostname trap:** half-width `www` caused **3 of 4** real URLs (`www.kick.com`) to be tagged Japanese; demoted to noise-only while full-width `ｗｗｗ` kept the `ja` mark.
- **ReDoS bug caught by a real chat line (`16,060`-line scan):** `k{2,}(?:[a-jl-z]?k{2,})*` stalled a browser tab for **18 minutes** on a single live chat message containing 73 `K` characters followed by an invisible tag character (`3,047 ms` at 42 letters, `> 12 s` at 73, growing `~1.6x/char`). The rewritten non-backtracking regex was proven identical on all **12,093,235** strings up to length 9 over a 6-letter alphabet, with `1,548` hostile fuzz strings completing in `< 100 ms` each.

### 7.2 Transliteration: Arabizi, Shlyokavitsa, and Romanized Scripts

| System | Design & Cost | Measured Result | Adversarial Trap & Resolution |
|---|---|---|---|
| **Romanized RU / EL / JA** | `32` exclusive markers (`>= 5` letters, `617 B`) | **0/5 -> 5/5** sentences (`0/20` traps) | Verified `0` real Slavic-in-Latin sentences across `595` RU + `41` UK + `17` BG live lines; pre-conversion abandoned. |
| **Romaji (Japanese in Latin)** | Syllable parser, plus one sure word (`32` that only Japanese writes, or a verb ending) among known Japanese words, or two sure or shared words where two words in three are known, then kana to Google with `sl=ja`; kana that come back untranslated give the line as typed (`src/shared/romaji.ts`) | Measured 2026-12-24 on the first version, which took any line with one sure word, and not measured again: Tatoeba and chat lines romanised by a tool, plus `60` written for this: named Japanese **139/205** (`9` before), handed back untranslated **135/139 -> 1/139** | `0` false positives on `10,715` lines in other languages (2026-12-25); short traps (`na boku`, `wa doe je`, `arigato amigo`, `one more desu`) are tests. Kana carry no kanji, so homophones go wrong: about `10` of the `49` chat lines sent (one reader, 2026-12-24). |
| **Arabizi (Arabic in Latin)** | Narrow digit set `[3579]` (`227 B`) | **12/12** Arabizi, **0/29** esports traps (`c9, g2, d4, k9, s1mple`) | Gaming English probe (`ak47, cloud9, ps5, gta5, mp5, top5, bf3, rx7, l33t`) tripped **10/16** -> forbidding word-final digits cut FP **10/16 -> 1/16** (`l33t` only) at `10/10` control recall. Pre-converting Arabizi to Arabic script was **rejected** after MQM mistranslations spiked **1 -> 23** on 30 Moroccan outputs. |
| **Shlyokavitsa (Bulgarian Latin)** | 2-weak-marker conjunction (`>= 5`-letter floor) | **3/4** held-out (`0/187` dev FP; paradigm-only scored `0/4` held-out) | Neighbour probe (`sk, pl, sr/hr, cs, en` with `dobre, sme, sam, sega`) tripped **14/14**; documented trade-off (requiring 3 markers drops FP `14 -> 2` but cuts recall `9/10 -> 4/10`). |

### 7.3 Keyboard Smash, Emote Protection, ALL CAPS, and Short Expressions

- **Keyboard smash evolution:** the pre-audit claim of `11/15` smashes dropped measured **0/11** (`asdasdasd -> pt`, `zxcvbnm -> es`). A vowel-absence rule was rejected for deleting real Czech words (`krk, prst, smrt, vlk`). A pure same-QWERTY-row ratio (`0.7`) passed 33 adversarial words (`424 B`) but hit **77 of 3,438** shipped UI words (`Traduire, Pourquoi, porque, primeiro`) and **62 of 27,297** Tatoeba words. Combining low vowel ratio + repeated group OR adjacent key walk kept **17/17** attested smashes and **0/68** real words.
- **Emote stripper repair (`emoteParser.ts`):** auditing `store-listing.md` (`12,061` tokens) caught two destructive regex rules that had survived **13 releases** (`v2.1.0` to `v2.9.2`): a `>= 13`-char lowercase rule deleting English/Spanish/Portuguese words (`communications, completamente`) and an `-ez` suffix rule deleting `13` French 2nd-person plural verbs and inverting Turkish negative aorists (`içmez -> iç`, `geçmez -> geç`). Removing both cut destroyed words from **30 -> 13** (remaining 13 = CamelCase brand names `iPhone, PlayStation`, protected via brand allowlist in `v3.3.0`).
- **Slang of other languages:** about `110` expressions in 12 languages (`oh la vache`, `que onda`, `tkt`, `ないす`) are said plainly when they are the whole line, and `18` also inside a sentence of a known language: each compared before and after on Google by one reader, not by judges on real chat. Another `50` or so were dropped because an ordinary message says the same words (`la vache`, `foda`).
- **Names and the game kept as typed (`keptWords.ts`):** the name of someone who already wrote in this chat, typed without its `@`, and the name of the game being played travel as placeholders and come back as typed. Only when they cannot be a word: a name with a digit, an underscore or an inner capital (`Bob_99`, `xQc`, not `LMAO`, nor digits read as letters: `gr8`, `7abibi`; `Shadow7` with its owner's capital is a name), a game with a digit or a sign in any case (`Counter-Strike 2`), otherwise typed with its capitals (`Among Us`, not `a traitor among us`; `I love Rust`, not `the rust`). Typed small, a title that is no sentence is kept too (`path of exile`, `call of duty` on `Call of Duty: Warzone`, not `among us` nor `risk of rain`), unless only two words of a longer title are left (`football manager` on `Football Manager 2024`). A name of two words typed in small letters is kept too (`bluemoon` for `BlueMoon`), unless it has the shape of an everyday word: a half that makes many of them (`wildcard`, `honeycomb`) or the ending of a verb, an adverb or a noun (`matchmaking`, `hopefully`, `kindness`; `darkking` and `lionking` are still names). Of `7,928` English words of film subtitles made of two halves of four letters or more, `5,159` passed for such a name before those shapes and `1,995` still do. A one-word game is never kept in a line of capitals or where other nouns have theirs (German). Anything else is translated. The game is asked again every five minutes while translation is on and the tab is shown. On a replay no game is kept, even coming from the live page of the same channel, since Kick names only the live one.
- **Placeholder survival (`100` dev lines):** Google preserved `[n]` **99/100**, `{n}` **98/100**, `⟦n⟧` **98/100**, `__n__` **97/100**, `#n` **95/100**, private-use **67/100**. MyMemory preserved `[n]` **93/100** but split `⟦n⟧` brackets apart on **34/100** lines (`61/100` raw), prompting a bracket-reassembly fix verified clean on `95` real outputs.
- **Short expressions & abbreviations:** a `90`-entry zero-latency override table repairs **26/90** non-Latin transliteration failures (`bonjour -> ja` katakana) and skips network calls on `90/90`. English abbreviation expansion (`ngl`, `idc`) cut raw untranslated leaks from **952/1,386 -> 0**. About forty English slang expressions that Google takes word for word (`he is cooked`, `no cap`) are said plainly first (`he is doomed`, `seriously`); those that also have an ordinary meaning in a chat (`he fell off`) are left alone. Of `44` non-English shorthand candidates, only `2` (`slk`, `pqp` in Portuguese: MQM `10.50 -> 0.72`) survived strict evidence gates. Since then, some fifty words of Portuguese, French, Dutch, Turkish and Romanian chat (`vcs`, `mtn`, `gwn`, `knk`, `nush`) are written in full too, in lines surely in that language: `269` test lines better, `50` worse, for the five languages as a whole ([sources, and the words left out](docs/chat-abbreviations.md)).
- **ALL CAPS normalization (`v3.8.0`):** lowercasing shouted lines (`>= 2` words) before translation scored **104 better vs 32 worse** across `170` lines in 6 languages under blind judges.

![Multi-Axis Empirical Scorecard: Per-Language Detection and Shipped Architecture Gains](figures/fig10_per_language_gain_matrix.png)
*Figure 10: (a) Exact per-language scorecard across the top 16 real-chat languages (`dev`, `711` lines, `accrom-b16` adapted) alongside Tatoeba (`5,040` sentences): blue = stronger accuracy / larger gain / lower silence, red = harder residual (note Hindi `61.9%` dev silence comes almost entirely from romanized Hinglish). (b) Consolidated impact matrix of the six largest shipped engineering breakthroughs.*

---

## 8. Runtime Performance, Heap Stability, and Kick's December 2026 Virtual Chat Overhaul

![Runtime Performance Envelope: Latency Anatomy, Heap Stability, and Placeholder Survival](figures/fig5_latency_heap_and_coalescer.png)
*Figure 5: (a) End-to-end and subsystem latency anatomy on a log scale: LID inference (`0.013 ms`) and per-row DOM work (`0.2 ms`) sit orders of magnitude below the `16.7 ms` 60 Hz frame budget, while the `40 ms` coalescer accounts for nearly all of the `44 ms` offline e2e latency. (b) `1,200`-message heap slope after forced GC (`probe-long-session.mjs`): the extension's slope collapses 11x (`0.582 -> 0.051 KB/msg`, decay ratio `0.09`), plateauing at `2,464-2,484 KB` vs `3,522 KB` for a leaking control. (c) Emote/token placeholder survival across Google and MyMemory.*

### 8.1 Core Runtime Envelope (32 Executable Probes)

| Metric | Instrument / Protocol | Exact Measured Value | Budget / Ceiling |
|---|---|---|---|
| **LID inference (`st3all-lin`)** | `model.ts` (`1,007` dev lines x 5, Node 22) | **0.013 ms p50**, **0.044 ms p95**, **0.088 ms p99** | `< 0.3 ms` p95 |
| **Per-row DOM cost** | `row-cost.mjs` (`600` rows, DOM cap `60`, forced layout) | **0.2 ms p50**, **0.3 ms p95**, **0.4 ms max** (flat across all 4 quarters) | `16.7 ms` (60 Hz; **55x** headroom, `~5,000` rows/s) |
| **Warm offline e2e latency** | `metrics-offline.mjs` (`n = 26`, local fake engine) | **44 ms p50**, **45 ms p95**, **82 ms max** (`41 ms` coalescer wait = `~3-4 ms` code) | - |
| **Coalescer `40 ms` window** | Burst-of-3 ablation (`24` translations) | Removing `40 ms` saves `44 ms` on sparse chat but jumps calls **6 -> 15 (2.5x)** | Kept (`40 ms`) |
| **Cold-start first paint** | `cold-start.mjs` (fresh profile, `5` runs) | **278 ms p50** (`269-300 ms`) vs **47 ms** warm control (`+231 ms` one-time boot) | `< 1,000 ms` |
| **MV3 service-worker eviction** | `worker-eviction.mjs` (CDP `Target.closeTarget`, `5` runs) | **81 ms** post-eviction vs **46 ms** warm (**+35 ms** wake), **0/5** messages lost | `< 250 ms`, `0` lost |
| **Startup race (`document_idle`)** | `probe-startup-race.mjs` (`19` msgs, `8` before `41 ms` mark) | **0/19** messages lost | `0` lost |
| **Long-session GC heap** | `probe-long-session.mjs` (`1,200` msgs, CDP `getHeapUsage`) | Slope **0.582 -> 0.051 KB/msg** (decay `0.09`), plateaus at msg `750` (`2,464-2,484 KB`) vs leak `3,522 KB` (`0.63`) | Bounded plateau |
| **Compose rate limiter** | `compose-calls.mjs` (`320 ms` debounce, `30/min` cap) | `< 10` wpm: gate binds (`23`/min at 6 wpm); `10-40` wpm: flat `30/min`; `> 40` wpm: debounce collapses to `6-11`/min | `<= 30` req/min |

### 8.2 Kick's December 2026 Virtual Chat Overhaul and the `v3.9.2` Repair

![Kick December 2026 Chat Overhaul: Bottom Cutoff, Scroll Pullback Trials, and 3.9.2 Cost](figures/fig6_kick_dec2026_perf_and_scroll.png)
*Figure 6: (a) Percentage of 200 ms samples `> 4 px` off the bottom of `#chatroom-messages` (`docs/kick-chat-2026-12-perf.md`): Kick's TanStack Virtual list left `v3.9.1` cut off `40.5%` of the time on fast Chrome chats (`32.7%` slow, `25.8%` Firefox); `v3.9.2`'s `keepAtBottom` drops this to `2.7%`, `0.5%`, and `9.7%`. (b) Smooth wheel-up pullback trials (`300 px` up, read `1 s` later): zero delay pulled back `23.7%` (`33/139`), Kick's `400 ms` delay pulled back `4.6%` (`10/217`), and `v3.9.2`'s `2 s` guard achieved `0.0%` (`0/317`). Inset: Run 9 main-thread task time (`240 s`, `~480` lines/min) shows `v3.9.2` matches `v3.9.1` (`44.5 s vs 44.0 s`) while cutting `"..."` placeholders `-91%` (`516 -> 45`).*

In mid-December 2026, Kick replaced its chat DOM with an inlined **TanStack Virtual** + React list (`div#chatroom-messages.overflow-y-auto.contain-strict` -> `div.no-scrollbar` sizer -> `div.absolute[data-index]`). Reading Kick's production chat chunk and running 9 side-by-side multi-browser measurements (`test/e2e/perf-probe.mjs`, `perf-trace.mjs`, `docs/kick-chat-2026-12-perf.md`) established the exact mechanics:

- **Windowing & batching:** `26 to 27` rows mounted at `~7 msg/s` from a `300`-entry store (`1,500` when paused; last row locks at `data-index="299"` once full). Above `20` messages in `5 s`, Kick releases batches every `550 ms` (`1` per `250 ms` while hovered). Unmeasured row estimate = `80 px`, real row `~28 px` (`~46 px` with translation below), overscan = `10` rows.
- **Why the newest line vanished (`56.2%` initial / `40.5%` active Chrome):** Kick's scroll effect triggers only when the messages array, scroller height, pause flag, or smooth-scroll option changes, never when a visible row grows taller. Out of `144` gap openings in `100 s`, `125` had a translation land within `2` frames and `64` were the translated row growing (`+23 px` in `52` cases). Even a synthetic script inserting an empty `18 px` line without the extension went off-bottom `55% to 67%` of the time.
- **Why Kick's `400 ms` scroll-pause guard failed in Firefox:** smooth wheel-up animations in Firefox spanned up to `790 ms`, causing a `400 ms` delay to pull back `2/60`, `5/77` (Firefox) and `3/80` (Chrome) readers. Raising the wheel/touchpad cooldown in `keepAtBottom` (`src/content/observer.ts`) to **2 seconds** eliminated pullbacks completely (**0/77**, **0/80**, **0/80**, **0/80** = **0/317**).
- **Why `LOADING_DELAY_MS` moved from `250 ms` to `1,000 ms`:** on live Run 4 (`1,061` lines), mount-to-translation latency was `444 ms` p25, `649 ms` p50, `938 ms` p75, `1,305 ms` p90, `1,557 ms` p95: **88%** exceeded `250 ms` (`1,171` placeholder flashes in `5 min`), while **79%** answered within `1 s`. Moving the threshold to `1,000 ms` (hover mode stays `250 ms`) cut `"..."` DOM mutations by **-78%** (`1,171 -> 252` in Run 4) to **-91%** (`516 -> 45` in Run 9), cutting layouts `-13%`, style recalcs `-9%`, and main-thread task time `-5%`.
- **Where the remaining CPU goes (and why `checkVisibility()` was rejected):** on Run 9 (`240 s`, `~480` lines/min, quiet PC), main-thread busy time was `31.5 s` alone vs `44.0 s` (`v3.9.1`) and `44.5 s` (`v3.9.2`), i.e., **12 to 13 s per 240 s (~5% of one CPU core)**. The extension's stylesheet accounted for only **2.5 ms of 110 ms (2.3%)** of selector matching; the dominant cost is Kick's own `:root[data-theme="next"]:has([data-page-content])` (`~0.44 ms`/eval, invalidating `~17` elements per DOM write). Although `checkVisibility()` took `74 of 163 ms` of extension self-time, removing it via a `ResizeObserver` cache yielded **zero total speedup** (`1,555 vs 1,496 ms` Run 2; `1,542 vs 1,527 ms` Run 4) because `:has()` dirties style regardless, so the optimization was discarded.

| Run 9 Metric (`240 s`, `~480` lines/min, quiet PC) | No Extension | `v3.9.1` (copy 1 / copy 2) | `v3.9.2` (copy 1 / copy 2) |
|---|---:|---|---|
| Main-thread task time | 31.5 s | 44.9 s / 43.1 s | 44.9 s / 44.0 s |
| Style recalc time | 11.4 s | 17.7 s / 17.3 s | 18.6 s / 18.5 s |
| Style recalcs / Layouts | 10,009 / 1,879 | 13,126 / 3,456 ; 12,030 / 3,443 | 13,273 / 3,355 ; 12,221 / 3,340 |
| `"..."` placeholders inserted | 0 | 515 / 517 | **43 / 46 (-91%)** |
| Lines translated / Median latency | 0 / - | 609 (450 ms) / 607 (454 ms) | 604 (454 ms) / 610 (440 ms) |

---

## 9. Bundle Engineering, Release Chronology (v2.0.0 to v3.11.0), and the 6-Platform Sister Family

![Bundle Weight Trajectory and Verification Growth (KCT v2.0.0 to v3.9.2)](figures/fig7_bundle_and_engineering_evolution.png)
*Figure 7: (a) Three structural weight reductions cut `content.js` from `364.6 KB -> 161.0 KB` (`-55.8%`) and `popup.js` from `1,006.2 KB -> 164.3 KB` (`-84.0%`). (b) Passing Vitest unit tests grew 45x from `57` (`11` files) in `v2.0.0` to `2,550` (`143` files) in `v3.9.2`, alongside `43` offline Playwright browser gates and `43` full UI locales.*

### 9.1 The 6-Extension Public `kilworks` Chat Translator Family (`sister.txt`)

**402 byte-identical files** listed in [sister.txt](sister.txt) (`pipeline.ts`, `filters.ts`, `langDetect.ts`, `streamPrior.ts`, `public/lid/st3all-lin.bin`, all 43 `src/content/i18n/*` & `src/shared/i18n/*` locales, provider clients, options UI) are shared across the extension family via `node scripts/sister.mjs copy <dir>` and verified automatically on every PR by `.github/workflows/sister.yml`. Platform-specific differences live cleanly in `selectors.ts`, `shared/bots.ts`, and `platform/`:

| Public Repository (`kilworks/...`) | Platform | Version | Store Status | Platform-Specific Architecture |
|---|---|---|---|---|
| **[kick-chat-translator](https://github.com/kilworks/kick-chat-translator)** *(this repo)* | Kick (`kick.com`) | **3.11.0** | [CWS](https://chromewebstore.google.com/detail/kick-chat-translator/nkkjmbkmacbdkboijmnhjnblcaiclhni) & [AMO](https://addons.mozilla.org/firefox/addon/kick-chat-translator/) | Live & VOD replays; TanStack Virtual `keepAtBottom` + `2 s` guard; 7TV emotes; `Alt+T` / `Alt+W`; `all_frames: false`; Firefox `>= 128`; opt-in GA4. |
| **[twitch-chat-translator](https://github.com/kilworks/twitch-chat-translator)** | Twitch (`www`/`m`/`dashboard.twitch.tv`) | **1.6.0** | [CWS](https://chromewebstore.google.com/detail/twitch-chat-translator/cbfmiinjkceibkpdodaegnmpbeiempib) & [AMO](https://addons.mozilla.org/firefox/addon/twitch-chat-translator-pkkls/) | 7 surfaces (`all_frames: true`); `gql.twitch.tv` + `7tv.io`/`BTTV`/`FFZ` APIs w/ 429 cache fallback; mod deletion sync; Tab defers to 7TV/BTTV; `Alt+Shift+T`; Firefox `>= 128`; opt-in GA4. |
| **[douyin-chat-translator](https://github.com/kilworks/douyin-chat-translator)** | Douyin (`live.douyin.com`) | **1.0.0** | [CWS](https://chromewebstore.google.com/detail/douyin-chat-translator-by/djahhidpfdeeppcjcpmmbkjhfdkhjmia) / AMO review | Virtual list (`~20` rows); avoids hashed classes; skips gift/follow notices; fixed Chinese room lang; `followBottom.ts`; no telemetry; Firefox `>= 128`. |
| **[bilibili-chat-translator](https://github.com/kilworks/bilibili-chat-translator)** | Bilibili (`live.bilibili.com`) | **1.0.0** | [CWS](https://chromewebstore.google.com/detail/bilibili-chat-translator/eafomclgcpopmplgmhkhfbdljffolmnf) / AMO review | Plain `#chat-items` list (`300`-row cap); skips `.gift-item`/`.chat-emoticon`; fixed Chinese room lang; `followBottom.ts`; no telemetry; Firefox `>= 128`. |
| **[soop-chat-translator](https://github.com/kilworks/soop-chat-translator)** | SOOP (`play.sooplive.com`) | **1.0.0** | [CWS](https://chromewebstore.google.com/detail/soop-chat-translator-by-k/gadeogiimembkjpkgdbnnokgcabfcohc) / AMO review | `#chat_area` (`200`-row cap); Korean default room lang; `followBottom.ts` counters `>60 px` cutoff; ignores SOOP native translator; no telemetry; Firefox `>= 128`. |
| **[youtube-chat-translator](https://github.com/kilworks/youtube-chat-translator)** | YouTube (`youtube.com/live_chat*`) | **1.0.0** | Manual zip release | Polymer light DOM (`yt-live-chat-text-message-renderer` & Super Chats); `#chatframe` + popout (`all_frames: true`); `followBottom.ts`; no telemetry; Firefox `>= 128`. |

### 9.2 Release Chronology (`v2.0.0` to `v3.11.0`: 1,688 Commits, 43 Releases)

| Version (Date) | Headline Architectural Changes & Exact Measured Gains |
|---|---|
| **3.11.0** (`2026-12-28`) | Greek and Bulgarian typed in Latin letters, Hungarian and Czech typed without accents, written as spelled before the engine reads them (prototype, `473` real lines, two blind judges: `265` better, `43` worse); some `50` chat abbreviations in Portuguese, French, Dutch, Turkish and Romanian; Korean initials and Japanese chat slang; a shouted `nooo` no longer negates its sentence; links, names and FACEIT kept whole in the writing preview; the popup says when Kick access was removed; the translation of a deleted message goes with it while paused; Firefox `>= 128`. |
| **3.10.1** (`2026-12-25`) | A chatter's name in two words no longer blocks the ordinary word: `honeycomb`, `matchmaking` (compound words still mistaken for a name: `5,159` to `1,995` of `7,928`); names ending with a digit (`Shadow7`) and the game beside them kept as typed; `1v1` read as a word. |
| **3.10.0** (`2026-12-25`) | Report a wrong translation from the chat (flag, then Discord); filters for languages already read, blocked users' messages and messages deleted by a moderator; blocked words found in disguise (`f1sh`), on both sides of a comma and as emotes; names, games, links and `@names` kept as typed in their place; about `110` slang expressions in `12` languages; `196` of `225` lines ending in a foreign laugh read right (`161` before); romaji sent to Google in kana; MIT license. |
| **3.9.3** (`2026-12-22`) | Fixes from a full review of `v3.6.3` to `v3.9.2`: the shared ceiling (`800` lines/min by default) is charged after each channel's own budget, so refused lines of one chat no longer starve the others; repeated lines in flight are free again; Google rests `1.5 s` to `10 s` when it refuses lines asked one by one; channel languages outside the `43` of the interface are remembered; popup says "Not started on this channel" under manual start. |
| **3.9.2** (`2026-12-19`) | Emergency repair for Kick's Dec 2026 TanStack Virtual overhaul: `keepAtBottom` + `2 s` wheel guard (off-bottom **40.5% -> 2.7%** Chrome, **25.8% -> 9.7%** FF, **0/317** pullbacks) + `1,000 ms` `"..."` delay (**516 -> 45**, `-91%`). |
| **3.9.1** (`2026-12-17`) | Fixed composer runaway scroll ([#150](https://github.com/kilworks/kick-chat-translator/issues/150)); moved MyMemory email out of `storage.sync` to `storage.local` beside DeepL key; kept Lingva URL away from Kick pages; midnight idle GA4 alarm & adjacent-emote spacing fixes. |
| **3.9.0** (`2026-12-12`) | Shipped **`st3all-lin`** (`3.01 MB` int8, FNV-1a) in SW replacing `franc-min`: `test2` cost **-58% Brave / -49% Chrome / -43% Firefox**, `content.js` **269,928 -> 161,212 B (-40%)**; MyMemory contact email; removed dead `lingva.lunar.icu`. |
| **3.8.0** (`2026-12-03`) | ALL CAPS lowercasing (**104 vs 32**); per-channel budget counts requests (fixed `173/818` fast-chat refusals); `data-index` false-repeat fix (`132` lines/2.5 min); channel retry (**598 -> 310**); MyMemory same-lang fix (`137/399`); **Node 26, Tailwind 4, Preact 11, TypeScript 7** (`6x` faster typecheck; `12/14` pixel-identical captures). |
| **3.7.0** (`2026-11-26`) | Start-on-demand mode; full Han-script overhaul (`506/592/151` OpenCC tables + stream prior + Cantonese counter); Chromium `TRUSTED_CONTEXTS` storage isolation; stamp replacing `:has()` (`~180 ms/10 s` recalc saved); About research tab. |
| **3.6.3** (`2026-11-23`) | Security & weight pass: lazy 1-locale popup load (`popup.js` **1,006,153 -> 164,330 B, -84%**), device-only DeepL key, `9`-type SW allowlist, `lingva.ml` removed, whole-word blocked keywords, stale Tab guard, signed provenance & OpenSSF Scorecard. |
| **3.6.2** (`2026-11-22`) | `250 ms` `"..."` delay (`780 -> 145`/min at `25` msg/s, **-30%** tasks, **-60%** layouts); `8 s / 12 s / 20 s` timeouts. |
| **3.6.0 / 3.6.1** (`2026-11-20`) | Options redesign (switches, swatches, tick chips); popup guaranteed `<= 576 px` (0 scrollbars in all 43 UI langs); allowlist filter badge; native language names (`Deutsch`, `日本語`). |
| **3.5.0** (`2026-11-08`) | Flipped default from `local-first` to **`cloud-first`** (MQM `0.90 vs 1.38` on `454` outputs); cloud -> on-device fallback; `i18n.detectLanguage` cross-check. |
| **3.3.0 / 3.4.0** (`2026-10-16..11-06`) | Moved 42 chat i18n tables to SW (`content.js` **364.6 -> 236.3 KB, -35%**); Kick bots list; opt-in GA4; 60 s fallback recovery; blind 500-line chat errors `17 -> 6`. |
| **3.1.0 / 3.2.0** (`2026-10-10..12`) | Expanded to **43 UI languages** (incl. RTL Hebrew & Persian) and **42 store locales**; single-pass detection (`122 -> 51 us`, 5x fewer runs); English abbreviation expansion (`952/1,386 -> 0` raw); Vite 8 / Zod 4. |
| **2.11.0 to 3.0.2** (`2026-09-24..10-07`) | Cantonese 43rd language (`114/120` Tatoeba); `~450` detection rules (Tatoeba sure right **1,262 -> 3,731**, wrong **90 -> 3, -97%**); per-channel pause & `chrome.scripting` live re-injection (`0/13 -> 12/14` on channel switch); WCAG 2.5.8 target sizes (`>= 24 px`). |
| **2.6.0 to 2.10.0** (`2026-08-14..31`) | Interactive chat bar, 50-decision Activity log, `zod` removed from content (`81.3 -> 69.0 KB` gzip), batch median `217 -> 111 ms`, `180` WCAG contrast fixes (`#6b7888 -> #9FA6AD`), 45-form laughter & 4 romanized systems, 90-entry override table. |
| **2.0.0 to 2.5.0** (`2026-05-28..06-04`) | Full TypeScript + Vite + Preact MV3 rewrite; compose preview; IndexedDB TTL/LRU cache; Firefox 121 MV3 support; DeepL smart routing. |

Full commit-level history: [CHANGELOG.md](CHANGELOG.md) and [Releases](https://github.com/kilworks/kick-chat-translator/releases).

---

## 10. Privacy, Security Surface, Secret Isolation, and Supply-Chain Provenance

No account, no proprietary backend server, and zero analytics by default. Full legal specification: [PRIVACY.md](PRIVACY.md) and [SECURITY.md](SECURITY.md).

### 10.1 Exact Outbound Network Surface

| Destination Host | When Called | Data Sent | Never Sent |
|---|---|---|---|
| `translate.googleapis.com` | Cloud translation (default) | Sanitized message text (emotes, URLs, `@mentions` stripped) + optional `sl`/`tl` | Usernames, channel names, cookies, API keys |
| `api-free.deepl.com` / `api.deepl.com` | Only if user adds a DeepL key | Sanitized text + user's DeepL API key | Other provider keys, history |
| `api.mymemory.translated.net` | Fallback when primary fails/stalls (`8 s`) | Sanitized text + optional user contact email (`storage.local`) | Usernames, channels, DeepL key |
| User's custom `https://` Lingva host | Only if explicitly configured (off by default) | Sanitized text | Keys, emails, channels |
| `www.google-analytics.com` | **Opt-in only** (off by default; Firefox `< 140` never sends) | Once/day 2 aggregate count events (version, browser, UI/target lang, engine/cache/error/skip counts, median/p95 latency, random install ID) | Message text, drafts, usernames, channels, keys |
| `api.github.com` | **Manual zip installs only** (store builds never call it; max once per `6 h`) | Read-only latest release tag check (no host permission needed) | Any user identifier |

*In `on-device only` mode (Chrome/Edge `138+`), incoming chat text leaves the browser to none of the hosts above, with three exceptions that still go to the cloud engines: what you type in the compose preview, a line you translate again with its button, and a few lines the device hands back untranslated.*

### 10.2 Secret Isolation, DOM Safety, and Supply Chain

- **Storage scoping:** preferences live in `storage.sync`; **DeepL API key** and **MyMemory contact email** live strictly in device-only `storage.local` (migrated automatically out of sync after `v3.9.0`), never synced across machines and stripped from every JSON export (and never overwritten on import).
- **Content-script firewall:** on Chrome/Brave/Edge, `chrome.storage` access level is locked to `TRUSTED_CONTEXTS`, blocking `kick.com` page scripts from reading extension storage. Content scripts talk to the service worker through a strict allowlist of **9 message types** and **6 writable settings**, and never receive the DeepL key, MyMemory email, or custom Lingva URL.
- **Zero `web_accessible_resources`:** `scripts/bundle-content.ts` produces a single self-contained content script with all 22 stylesheet `url()` icons inlined as `data:` SVGs (`0` `getURL` references, `0` dynamic imports), preventing web pages from probing extension assets.
- **XSS & bidi isolation:** `probe-render-sinks.mjs` verifies **0** untrusted `innerHTML` sinks (all chat and provider strings mount as DOM text nodes; the sole `innerHTML` writes static internal SVG icons). Both translated rows and compose previews carry `dir="auto"` (`unicode-bidi: isolate`).
- **Deterministic builds & provenance:** `scripts/pack.ts` pins ZIP timestamps (`1980-01-01`) and ordering so the same git tag produces **byte-identical Chromium and Firefox archives** across machines and Node versions. Release zips carry GitHub build provenance attestations (`gh attestation verify <zip> -R kilworks/kick-chat-translator`). Runtime dependencies are locked to `3` packages (`idb-keyval`, `preact`, `zod`) with **0** `npm audit --omit=dev` advisories, `allowScripts` restricted solely to `esbuild@0.28.2`, Dependabot, and continuous OpenSSF Scorecard monitoring.

---

## 11. Verification Engineering: 5,300+ Unit Tests, 46 Offline Browser Gates, and Live Usage Telemetry

### 11.1 The 46 Offline Browser Gates (`test/e2e/run-gates.mjs`)

Unit tests alone missed real integration failures (a truncated fallback chain passed `620` unit tests; a disabled SPA navigation rescan and a non-rendering cache hit each passed `621` unit tests). Every PR now runs **3 parallel GitHub Actions jobs** (`typecheck + lint + test`, `build (chrome + firefox)`, and `browser gates (Playwright, headless)`):

- **Core functional gates (19):** `extension-load`, `manual-start`, `site-access` (site access removed, then restored), `translate-offline`, `translate-repli` (fallback cascade), `translate-recyclage` (virtualized row reuse), `translate-navigation` (SPA remount), `nav-monde` (per-channel pause isolation), `mise-a-jour` & `mise-a-jour-firefox` (live upgrade without tab reload), `translate-survol` (zero pre-hover calls), `translate-reglages` (live bar updates), `translate-seventv`, `translate-cache`, `emoji-flood`, `translate-maj`, `translate-compose`, `translate-esquive` (composer popup dodge), `translate-override` (90-entry table).
- **UI, layout, RTL, and accessibility gates (18):** `snapshot`, `names`, `chip-live`, `chat-live`, `flag-surfaces`, `options-reflow` (options at 400% zoom), `measure-popup` (verifies `<= 600 px` height and 0 scrollbars across **all 43 UI locales x 13 states**), `emote-survival`, `bar-live`, `compose-live`, `rtl-live`, `rtl-surfaces`, `reduced-motion`, `long-content`, `da-surfaces`, `boundaries`, `bar-panel-live`, `bar-widths` (WCAG 2.5.8 `>= 24x24` across 10 widths).
- **Static, asset, and store-compliance gates (9):** `captures-readme` (regenerates and asserts all 4 README shots), `audit-strings`, `audit-da`, `audit-rtl`, `audit-surfaces-rtl`, `audit-selecteurs` (catches dead harness selectors), `audit-poids` (`2%` bundle-weight regression guard), `poids-notes` (proves prose tables stay tree-shaken), `audit-fiche` (validates Chrome/AMO field limits across all 42 store locales).
- **Runner scaling:** parallel worker pooling cuts wall time from `61.7 s` serial to `16.8 s` on 6 cores (knee exactly at core count; `measure-popup` sets the single-gate floor), running cleanly in `--headless=new` with Playwright `1.62.1` pinned outside the repo via `UX_KIT`.

Once a day, `kick-dom.yml` also opens live Kick channels signed out and runs the real selectors on them (`test/e2e/kick-drift.mjs`), so a Kick redesign turns CI red before a reader reports it.

### 11.2 Live Production Usage Telemetry (Snapshot & Daily Auto-Updated Chart)

![Live Production Telemetry Snapshot (2026-12-19): Store Totals, Cache Absorption, and Browsers](figures/fig9_production_telemetry_and_ecosystem.png)
*Figure 9: Snapshot of production telemetry on 2026-12-19 (`origin/stats`): 588 combined store users (`380` KCT `+16/wk`, `208` TCT `+48/wk`) translating `300.0k` opt-in chat lines/week. Local caching absorbs `38%` of KCT volume (saving `~96k` cloud calls/week) and `19%` of TCT volume; Firefox represents `35% to 37%` of active opt-in users across both extensions.*

For the daily auto-updated `stats.png` chart, live GA4 28-day opt-in UI locale shares, and the 58-country Chrome Web Store reach breakdown, see [Global Reach, Live Google Analytics & Community](#global-reach-live-google-analytics--community) at the top of this page (or `#stats` on the [Chat Translator Discord](https://discord.gg/udDzxQRyQ9)).

---

## 12. Complete Catalog of Rejected Hypotheses, Dead Ends, and Bugs Caught by Witnesses

Every dead end and witness-caught defect stays recorded here so future contributors do not repeat the same mistakes:

### Closed Technical Dead Ends (18 Rejected Paths)

1. **15-run neural network sweep (`LID2` MLPs, 3 waves on InstaBox):** `st3all-lr003-d32-h128` (`2.40 MB`) beat linear slightly on even dev (`0.1513 vs 0.1562` adapted), then **lost on held-out `test2`** (`+0.0219` worse plain `0.2871 vs 0.2652`; adapted CI `[-0.0049, +0.0181]` failed to beat linear). Wider MLPs (`d64/h256`, up to `4.57 MB`) overfitted after epoch 1-2.
2. **Lighter 81 KB statistical LID swap (`franc-min` challenger):** despite cutting `93,703 B` (`40%`) and winning aggregate accuracy (`18 vs 11`), expanding the bench from `30` to `34` lines flipped non-English-as-English silent drops from `0 vs 1` to **5 vs 1** (`guten abend, tebrikler, velmi dobre -> en`), with thresholds flat across `0.2..0.8`.
3. **Official `fastText lid.176.ftz`:** scored `79.5%` (`565/711`) and `0.390` dev cost (worse than `st3all-lin`'s `90.7%` / `0.211`), required a WASM runtime, and carried an incompatible CC BY-SA 3.0 license.
4. **Per-channel causal LID adaptation (deferred):** cut `test2` Brave cost `0.261 -> 0.188`, but a `313,989`-line / `2,050`-channel audit proved long-channel drift (`0.09% -> 7.17%` contradiction rate past `1,000` sure lines; flips even `98.4%`-accurate `p >= 0.9` plain predictions `1.24%` of the time).
5. **Kick-only self-training (`st-kick-b16`):** degraded dev plain cost `0.306 -> 0.331` because Kick's `'English (India)'` tag mixed Hinglish into `en` pseudo-labels (`112/381` rows). Filtering `en-IN` and adding Twitch solved it cleanly.
6. **Global chat priors via Saerens EM (E5):** unstable on rare classes (estimated Tamil at `9%` from `598` train sentences) and leaked dev channel distribution.
7. **Removing `checkVisibility()` via `ResizeObserver` cache (`v3.9.2` perf pass):** profiled at `74/163 ms` of extension self-time, yet side-by-side live runs showed **0% speedup** (`1,555 vs 1,496 ms`, `1,542 vs 1,527 ms`) because Kick's `:has()` chain forced style recalc anyway.
8. **Gemini Nano (Prompt API) on hard chat lines:** scored **2.82 vs Google 2.45** (`31.2% vs 23.1%` serious errors, `43` better vs `71` worse, `1,229 ms` p95).
9. **Han function-character step (Case 001 Change 2):** broke Taiwan vs Mainland separation, spiking Taiwan lines read as Simplified from `1.4% -> 22.7%` (subtitles) and `0.2% -> 11.7%` (forums). Reverted on 2026-11-26.
10. **Narrow 5-char Han removal (`開, 萬, 声, 湾, 嬲`):** cut Japanese leak (`94.1% -> 1.5%` on the `987` matching lines) at an unacceptable Chinese recall drop (`-1.1` to `-2.8 pp` TW, `-0.4` to `-1.4 pp` CN vs `<= 0.3 pp` cap).
11. **Han Passes A1, A2, and B:** A1 (`149` bigrams) missed `+3 pp` recall bar and `+725 B` cap; A2 (`175` JP chars) breached `0.02 pp` ZH->JA leak (`0.07` TW, `0.03` Yue); Pass B (`9` calibrated logistic models up to `11.4 KB`) still had `5.9%` error at `0.995` confidence.
12. **OpenCC Taiwan/Mainland vocabulary lists (`753` / `796` terms):** too sparse and noisy for chat (`3.6%` TW vs `3.7%` CN hits on Mainland Common Voice).
13. **Arabizi pre-conversion to Arabic script:** lowered MQM `22.38 -> 18.97` only as a grid artifact while spiking hallucinated mistranslations **1 -> 23** out of `30` outputs.
14. **Raising `SHORT_TEXT_MAX` from `20` to `30`:** doubled pre-call kills (`3 -> 6`) and jumped wrong single-half `sl=` (`0 -> 4`) on 8 code-switched lines (`franc` veto rescued `0/8`).
15. **Removing the `40 ms` coalescer window:** cut sparse-chat wait `44 -> 0 ms` at the price of **2.5x** more provider requests (`6 -> 15`) on bursts of 3.
16. **Trimming unmapped languages from `franc-min`:** freed `0` bytes and inflated wrong answers (`13 -> 17`; 42-target decisive losses `43 -> 50`).
17. **Vowel-absence & single-axis keyboard-smash rules:** vowel-absence deleted Czech words (`krk, prst, smrt, vlk`); adjacency-only missed `10/10` out-of-order mashes; `< 34%` vowel floor left `27` FPs.
18. **Half of proposed OpenSubtitles exclusivity removals & `42/44` shorthand candidates:** `che`, `aja`, `-aat` all failed frozen held-out checks; `vc`, `tb`, `msm` added zero gain or pure noise.

### Bugs Caught by Red Witnesses and Probes (14 Incidents)

1. **18-minute catastrophic backtracking ReDoS** in `k{2,}(?:[a-jl-z]?k{2,})*` on a live 73-`K` chat line (`16,060`-line scan; fixed and verified on `12,093,235` strings).
2. **4th `storage.sync` DeepL key leak (`background/index.ts:39`):** auto-promoting DeepL wrote the full settings object (including the key) to `storage.sync` despite `withoutKey()` guarding the other 3 sites (`probe-key-storage.mjs`).
3. **Kick Dec 2026 scroll pullback bug (`14/60` and `19/79` failures):** passed single-gesture checks in 3 browsers, then failed `23.7%` under 60-trial automated wheel-up stress tests (`firefox-remonte.py`), exposing the missing `2 s` cooldown.
4. **Dead `MutationObserver` unit-test double hiding recycled-row bug:** `8` recycled virtual rows got `0` translations while `620` unit tests stayed green (`translate-recyclage` gate exposed it).
5. **Fallback-chain truncation & non-rendering cache hit:** both left `620-621` unit tests green and tripped only the offline browser gates (`translate-repli`, `translate-cache`).
6. **SPA navigation isolated-world gap:** disabling container rescan left `621` unit tests green and failed only `translate-navigation`.
7. **Batch coalescer inheriting `sl=` from item 0:** sent `sl=ja` on a mixed Japanese + Arabic batch.
8. **Constant-key bundler folding in `poids-notes`:** a static key lookup hid `1,754 B` of prose from the witness until rewritten with a dynamic key.
9. **Scheme-less URL leak (`probe-link-guards.mjs`):** `6 of 8` URL shapes (`www.example.com/secret`, `bit.ly/...`) reached providers verbatim until scheme-less domain stripping landed.
10. **Host CSS reset dependency:** language panel overflowed `416 px` inside `398 px` (`+18 px`) without host `box-sizing: border-box` reset; fixed to `390/390 px`.
11. **Playwright glob `*.kick.com` missing apex `kick.com`:** gate printed `70` interceptions while hitting live internet.
12. **`bar-widths.mjs` `0x0` invisible-control bypass:** hiding buttons to `0x0` bypassed the `24x24` WCAG guard and exited `0` across all 10 widths.
13. **Emote stripper `-ez` and `>= 13`-char rules:** passed all `10/10` unit tests for 13 releases while deleting French verbs and inverting Turkish negatives.
14. **Silent `i18n-check.mjs` & `E2` bench bugs:** `i18n-check` reported `150` missing keys on complete `155`-key files; initial E2 `-20%` LID figure ran with no model loaded (guard now aborts on missing model).

---

## 13. FAQ and Troubleshooting

**Messages aren't being translated.**
Open the popup first: if the browser no longer gives the extension access to Kick (Firefox add-on manager, Chrome site access set to "on click"), it says so and **Allow access** asks the browser for it again.

Open **Options -> Activity** and click **"Read decisions"**: it lists the last 50 lines with the exact reason each was translated or skipped. Most skips are intentional (on one live session, `213` of `234` skips were same-user repeats, `9` too short, `7` emoji/laughter only, `1` already in the reading language). A small filter mark on the chat bar means your source-language allowlist held back `>= 3` of the last `10` lines (the popup links straight to Filters). If Activity is completely empty, open an [issue](https://github.com/kilworks/kick-chat-translator/issues).

**What does a blocked word catch?**
The whole word, in any case: `rat` does not hide `congrats`. A letter held three times or more still counts (`fiiish`). From four letters on, so do digits and signs used as letters (`f1sh`, `c@sino`), accents you did not type and digits stuck to the end (`casino777`), as long as one real letter is left. Capitals (`SCHEISSE` for `scheiße`) and bold or wide letters count as the plain ones. End a word with `*` to catch everything that starts the same: `viewbot*` hides `viewbots` and `viewbotting`. Several stars are taken as typed: `bit**` does not hide `bits`. In a name after `@`, only the exact word counts: `king` does not hide `@king99`. A comma separates two words: `fish, spam` hides both, and so does `bet365,1xbet`; an emoji can be one of them (`fish, 🐟`). The comma inside a number stays in it: `10,000 viewers` and `odds 2,5` are one entry each. The name of an emote hides the messages that use it, in any case: `kekw` hides those with KEKW.

**A line in a language I did not allow was sent to the translation service.**
When the extension cannot tell a line's language by itself, it asks the service instead of dropping the line. If the service answers with a language outside your allowlist, the line is left as it is.

**A line in a language I already read was still translated.**
The extension leaves a line before translating it only when it is sure of the language, and otherwise follows the translation service's answer. With **on-device only**, no service answers, so a line whose language is only guessed is still translated.

**The chat bar says "Not translated here".**
Your channel allowlist or blocklist excludes the current channel. Use the popup's shortcut button to **Filters** to adjust it.

**The green bar disappeared.**
Refresh the page. If it recurs, open an [issue](https://github.com/kilworks/kick-chat-translator/issues) noting the browser version and what happened right before.

**How do I get better translations on European languages?**
Add your own [DeepL API key](https://www.deepl.com/pro-api) (DeepL lists its plans and their allowances there) in **Options -> Providers**. Your key stays on your device in `storage.local`, and `deeplSmartRouting` reserves it for language pairs where DeepL beats free engines.

**Which display style should I use?**
**Below the message** is the primary tested layout. Inline, replace, and hover work and remain under active tuning.

**Does it work on VOD replays and in my language?**
Yes. VOD replays work the same way as live streams, and the entire interface (popup, options, chat bar, skip reasons) switches to any of the 43 languages from the top of Options.

**It broke after a Kick update.**
Kick periodically changes its chat DOM (as in the December 2026 TanStack Virtual overhaul). Open an [issue](https://github.com/kilworks/kick-chat-translator/issues) or post it in the [Chat Translator Discord](https://discord.gg/udDzxQRyQ9) and it gets measured and patched.

**Where can I ask questions, follow daily stats, or help with open technical problems?**
Join the [Chat Translator Discord](https://discord.gg/udDzxQRyQ9) for support, release notes, and daily `#stats`, or check [`#open-problems`](https://discord.gg/jXSfz4sp9c) for the exact blockers across the project's tooling and CI.

**Is this affiliated with Kick?**
No. It is an independent open source project (`MIT`), not affiliated with Kick.

---

## 14. Complete Reproduction Guide, Repository Map, Open Questions, Related Research, and License

### Build, Test, and Package (`Node >= 24`, CI runs `Node 26`)

```bash
git clone https://github.com/kilworks/kick-chat-translator.git
cd kick-chat-translator
npm ci
npm run release:check    # typecheck (TS 7 native), eslint (--max-warnings 0), 5,300+ vitest tests, build
npm run build:firefox    # Firefox MV3 build into dist/
npm run package:all      # deterministic chromium & firefox zips in release/
npm run dev              # local HMR dev build
```

Verify release build provenance against GitHub Actions:

```bash
gh attestation verify release/kick-chat-translator-*-chromium.zip -R kilworks/kick-chat-translator
```

### Run the 46 Offline Browser Gates & Store Screenshot Harness

Playwright (`1.62.1`) is kept outside `package.json` on purpose; point `UX_KIT` at a directory whose `node_modules` contains Playwright (or run `npm i -D playwright`):

```bash
node test/e2e/run-gates.mjs --headless                  # all 46 offline gates, pooled across CPU cores
node test/e2e/run-gates.mjs --headless --jobs 8         # lower memory footprint on constrained machines
node test/e2e/store-shots-fixture.mjs --lang=ja         # store screenshots in one listing language
node test/e2e/store-shots-fixture.mjs --gif             # English store shots, 4 README PNGs, and demo.gif
```

### Run Live Performance, Load, and Detection Benchmarks

```bash
# Synthetic fast-chat stress & heap drift verdict (local fake engine, recycled virtual rows)
node test/e2e/charge-chat.mjs --debit 20 --duree 120 --recyclage

# Side-by-side live Kick performance & off-bottom cutoff measurement (read-only)
node test/e2e/perf-probe.mjs --bas 200
node test/e2e/perf-trace.mjs

# Held-out real-chat LID bench & OpenSubtitles exclusivity audit (external corpora)
KCT_BENCH=/path/to/bench npx vitest run src/content/realBench.test.ts
node test/e2e/exclusivity-check.mjs
```

### Regenerate All 11 Data-Driven README Figures

Requires Python 3, `matplotlib`, and `numpy`. Reads strictly from [figures/data.json](figures/data.json):

```bash
python figures/make_figures.py                  # regenerate all 11 PNGs (fig0 to fig10, 150 DPI)
python figures/make_figures.py --only fig0 fig6 # regenerate a subset
```

### Sync Byte-Identical Sister Files Across Platforms

```bash
node scripts/sister.mjs copy ../twitch-chat-translator
```

### Repository Map

- `src/content/`: injected chat pipeline (`pipeline.ts`, `observer.ts` incl. `keepAtBottom`, `langDetect.ts`, `streamPrior.ts`, `filters.ts`, `kept.ts` (deleted lines kept on request), `keptWords.ts` (names and the game kept as typed), `emoteParser.ts`, `composeUi.ts`, `selectors.ts`, `i18n/` 43 locales).
- `src/background/`: MV3 service worker (`index.ts`, `lid.ts`, `translator/` Google/DeepL/MyMemory/Lingva + coalescer, IndexedDB cache, `usage.ts`).
- `src/shared/`: shared types, `lid/model.ts` (`LID1` int8 decoder & FNV-1a hasher), `i18n/` (43 UI locales), `tailwind.css` (Tailwind 4 theme).
- `src/popup/` & `src/options/`: Preact 11 + Tailwind 4 toolbar popup (`164 KB` lazy 1-locale) and 6-tab Options page.
- `public/lid/st3all-lin.bin`: `3,014,974`-byte int8 language-identification weights (FNV-1a verified, lazy-loaded in SW).
- `public/spelling/`: word tables that write Greek and Bulgarian typed in Latin letters, and Hungarian and Czech typed without accents, as they should be before the engine reads them (`src/content/nativeSpelling.ts`), see [native-spelling.md](docs/native-spelling.md).
- `docs/`: [PRODUCT.md](docs/PRODUCT.md) and [DESIGN.md](docs/DESIGN.md) (principles, read by [CLAUDE.md](CLAUDE.md)), [language-identification.md](docs/language-identification.md), [han-detection.md](docs/han-detection.md), [kick-chat-2026-12-perf.md](docs/kick-chat-2026-12-perf.md), [STREAM-LEXICON.md](docs/STREAM-LEXICON.md), [translation-quality.md](docs/translation-quality.md) (how a change to translations is judged), [translation-variants.md](docs/translation-variants.md) (the changes to be tried, and the words they touch), [ROADMAP.md](docs/ROADMAP.md).
- `figures/`: [data.json](figures/data.json), [make_figures.py](figures/make_figures.py), and all 11 rendered figures (`fig0` to `fig10`).
- `screenshots/`: `demo.gif`, `chat.png`, `popup.png`, `compose.png`, `languages.png`.
- `test/e2e/` & `test/audits/`: `46` offline gates, live perf probes, MQM/LID bench harnesses, static/a11y/RTL/weight audits.
- `scripts/`: `bundle-content.ts`, `pack.ts` (deterministic zip), `sister.mjs`, `i18n-add.mjs`, `stores/` (Chrome Web Store & AMO automation), `quality/` (offline bench that compares two versions of a translation, see [translation-quality.md](docs/translation-quality.md)), `heavy/` (long tests of settings, storage and updates, run by hand).
- `store/`: `42` localized store listings, release notes, and keyword tables.
- Root metadata: [sister.txt](sister.txt) (`402` shared paths), [CHANGELOG.md](CHANGELOG.md), [PRIVACY.md](PRIVACY.md), [SECURITY.md](SECURITY.md), [LICENSE](LICENSE).

### Remaining Open Questions

1. **Unstratified natural traffic mix:** measuring true baseline shares of short lines, code-switching, transliteration, and 1-char CJK on an unstratified multi-day capture to calibrate `SHORT_TEXT_MAX` and a script-relative brevity floor.
2. **Bounded per-channel LID adaptation:** capturing the `0.263 -> 0.188` Brave cost drop without suffering the `7.17%` long-channel drift measured past `1,000` sure lines.
3. **DeepL MQM & Gecko E2E parity:** scoring DeepL on the same blind MQM grid and automating Firefox extension loading in CI alongside Chromium.
4. **Non-QWERTY keyboard-smash layouts & bidi compose rendering:** auditing AZERTY/QWERTZ/Turkish-F/mobile smash rates and visually testing bidi-override characters inside the outgoing compose preview.
5. **Firefox virtual-list residual:** lowering Firefox's remaining `8.4% to 10.9%` transient off-bottom samples toward Chrome's `2.7%` without reintroducing wheel-up pullbacks.
6. **Stream lexicon phases 1 to 3 (`docs/STREAM-LEXICON.md`):** shipping the `>= 3`-channel case-sensitive emote set (`< 20 KB`, `0` Tatoeba/brand collisions) and confident-language slang expansions.

### Community, Related Public Research & Sister Repositories

- **[Chat Translator Discord](https://discord.gg/udDzxQRyQ9):** community support, Kick DOM break reports, release announcements, daily `#stats`, and [`#open-problems`](https://discord.gg/jXSfz4sp9c).
- **[Twitch Chat Translator](https://github.com/kilworks/twitch-chat-translator):** sister extension for Twitch chat (402 shared files).
- **[kick-translator-research](https://github.com/kilworks/kick-translator-research):** 15-chapter empirical thesis and 32 executable audit probes measuring what limits live stream chat translation.
- **[kct-detection-langue](https://github.com/kilworks/kct-detection-langue):** on-device language-identification research, `docs/data.json`, calibration curves, and interactive browser demo.
- **[kick-chat-translator-request](https://github.com/kilworks/kick-chat-translator-request)** & **[twitch-chat-translator-request](https://github.com/kilworks/twitch-chat-translator-request):** public user-request research dossiers (Case 001 Han-script detection, Case 002 Taiwan vs Mainland Mandarin, Google `sl` probes).
- **Sister extensions:** [douyin-chat-translator](https://github.com/kilworks/douyin-chat-translator), [bilibili-chat-translator](https://github.com/kilworks/bilibili-chat-translator), [soop-chat-translator](https://github.com/kilworks/soop-chat-translator), [youtube-chat-translator](https://github.com/kilworks/youtube-chat-translator).
- **Editorial & chart template inspiration:** [resource-lab](https://github.com/kilworks/resource-lab).

### License

[MIT](LICENSE). Not affiliated with Kick.

The word tables of [public/spelling](public/spelling/LICENSE.txt), and `src/content/spellingWake.ts` taken from them, are adapted from [FrequencyWords](https://github.com/hermitdave/FrequencyWords) by Hermit Dave and stay under CC BY-SA 4.0. Changes made: the most frequent words are kept, without their counts, with the words that only one language has set apart, typed in Latin letters or without accents. The licence and this credit are in the package too. See [native-spelling.md](docs/native-spelling.md).
