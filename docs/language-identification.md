# On-device language identification

Status on 2026-12-12: shipped in the service worker (`src/background/lid.ts`, `src/shared/lid/model.ts`, `public/lid/st3all-lin.bin`).
`franc-min` has been removed, cutting `dist/assets/content.js` from 269,928 bytes to 160,989 bytes (-40.4%) with zero `web_accessible_resources`.

## Goal

When no deterministic rule recognises a chat line, the extension used to fall back to `franc-min` to guess its language. That guess fed the
English skip, the source allowlist, the language flag and the on-device source. A wrong guess hides a message the
reader wanted, or translates it from the wrong language. The extension now runs a small hashed linear classifier (`st3all-lin`)
once inside the service worker, with no server and no weights in the content script, replacing `franc-min`.

## How a model is judged

Every detection error is priced by what it costs the reader, then averaged per message (lower is better):

| Error | Cost |
| --- | --- |
| a message hidden although the reader wanted it | 10 |
| a message translated from the wrong source language | 5 |
| a wrong language flag | 1 |
| a message sent without a source language, or translated into the language it is already in | 0.5 |

The cost is averaged over several simulated readers (different target languages, one with a source allowlist) and
measured on three paths: Brave (no browser detector), Chrome and Firefox (each with its own detector, used as the
extension uses it). Two models are compared line by line, with a 95 % bootstrap interval over channels. A model wins
only if the whole interval is below zero.

The verdict comes from **test2**: 5,974 lines collected after the training cutoff (2026-11-22 21:00 UTC), labelled
by two independent annotators, kept where they agree. That leaves 5,248 language lines from 1,020 channels.
Thresholds are chosen on the even half of the dev set, never on test2. test2 was checked with a control: a model
known to be worse is detected as worse (difference interval [+0.017, +0.047]), which the dev set could not do. Chat
lines belong to other people, so the data stays outside the repository.

## Results on test2

| Configuration | Brave | Chrome | Firefox |
| --- | --- | --- | --- |
| 3.6.2, rules and franc (what users have today) | 0.626 | 0.494 | 0.472 |
| The branch as it stands: model `base-b15`, threshold 0.5, no source language sent | 0.459 | 0.472 | 0.472 |
| Retrained linear model `st3all-lin`, thresholds 0.9 / 0.9 (bench) | 0.261 | 0.259 | 0.276 |
| Shipped service-worker `st3all-lin` (0.9 / 0.9 + Mongolian, Han, pre-model & length guards) | 0.263 | 0.254 | 0.268 |
| Same, with per-channel adaptation (not in the extension) | 0.188 | 0.187 | 0.197 |
| Neural network `st3all-lr003-d32-h128`, with per-channel adaptation | 0.197 | 0.193 | 0.203 |

As it stands, the branch lowers the cost by 27 % on Brave, 4 % on Chrome and not at all on Firefox, where the
browser's detector answers first. With `st3all-lin` and its thresholds, the cost is 42 to 58 % lower than 3.6.2 on
all three browsers, without channel adaptation. That model was measured once on test2, as the reference of the
neural network verdict below.

Per-channel adaptation means a doubtful line leans toward the languages already seen on the same channel. It is
measured in the bench only; the extension does not do it.

## The neural network did not win

Both models read the same hashed character 1 to 4-grams and words (65,536 buckets). The linear model is a
multinomial logistic regression. The network adds a 32-dimension embedding and a 128-unit hidden layer. Both were
trained on about 360,000 pseudo-labelled Kick and Twitch chat lines collected before the cutoff, on cloud VMs. The budget was three waves, fifteen trainings, all used.

The network was picked on the dev set before test2 was read, then measured once against `st3all-lin`:

- with adaptation, mean of the three paths: 0.1907 to 0.1975, interval [-0.0049, +0.0181], not decided;
- on Brave alone: 0.1878 to 0.1966, interval [-0.0028, +0.0205];
- line by line without adaptation, its cost is 0.022 higher, over the +0.01 limit set before the run.

It hides fewer messages by mistake but names the wrong language more often. Every network gave its best after one
or two passes over the data, then overfitted; wider or slower ones did no better. A TypeScript port of the network
matches the Python output to 1e-7 in 0.03 ms a line; it is kept out of the branch, since no network won.

## Shipped integration (2026-12-12)

All release blockers from the earlier audit were resolved before merging to `master`:

1. **All 142 test suites updated and green (2,550 tests).** Corpus benchmarks now pin the `st3all-lin` (0.9 / 0.9) scores (e.g. Latin chat bench: 40/4/7 -> 49/2/0; Tatoeba raw errors: 497 -> 39, -92%). Punctuation and digit-only ASCII lines no longer fall back to English.
2. **Both regressions fixed.** Mongolian Cyrillic (`LETTRES_MONGOLES` / `MOTS_MONGOLS`), Han-only lines, lines with fewer than two non-mark letters, and pre-model rules (`romanisedLanguage`, Hinglish, Arabizi, Arabic chat greetings, laughter, `PENCHANTS`) bypass the classifier. Pure Han text with three or more Han characters keeps `confidentLanguage` silent and returns `zh` for flags/allowlist.
3. **Service-worker raw binary loading.** `public/lid/st3all-lin.bin` (3.01 MB raw binary, FNV-1a verified, zero base64) is loaded lazily once inside the service worker via `chrome.runtime.getURL('lid/st3all-lin.bin')` when a line misses deterministic lookup rules, with zero `web_accessible_resources` exposure and zero weights in `content.js` (-40.4% bundle size).
4. **Measured on `test2` (5,248 lines, 1,020 channels) across all three browsers:**
   - Brave (`none`): `0.6261 -> 0.2629` (-58.0%, 95% CI `[-0.3986, -0.3263]`, raw wrong `1,068 -> 155`)
   - Chrome: `0.4941 -> 0.2538` (-48.6%, 95% CI `[-0.2727, -0.2086]`, wrong deletions `749 -> 323`)
   - Firefox: `0.4723 -> 0.2680` (-43.3%, 95% CI `[-0.2303, -0.1788]`, wrong deletions `555 -> 307`)
5. **Research tooling kept out of `master`.** Only the runtime binary, decoder (`src/shared/lid/model.ts`), and worker wrapper (`src/background/lid.ts`) live in the product repository.

## A lone word (2026-12-28)

On one word in plain Latin letters the classifier is no longer believed: `confidentLanguage` answers nothing and `detectLanguage`
keeps only English. Neighbours share such words, and its confidence does not tell: on the lines of test2 where both annotators
agree, it was right on 86 and wrong on 91, 42 and 23 at 0.995 and above. It stays believed on a word with an accent (10 and 2),
on one word in another script (37 and 5) and on two words (274 and 26). On about 6,700 chat lines read live on Kick and Twitch,
lines named after a language that was neither the channel's nor English fell from 131 to about 35. The price is one request for a
lone word that is not in the channel's language, and 9 of 4,755 right answers on Tatoeba. When the guess, the channel and the
reader are all in one language nothing is asked (`guessedLoneWord`): of 60 common words in six languages, 47 would leave without
that rule and 15 leave with it, as many as before the change.

The service itself takes such a word for English ("son" came back to a French reader as "fils"). On a channel in the reader's
language, the word stays as typed unless the classifier says English too, at 0.5 or above, or the English abbreviations hold it
(`unlikeEnglish`). Words of streaming typed in every language, and the slang tables' own entries, are not asked at all
(`isOwnChatWord`). Measured 2026-12-30 on hand-written lists, reader and channel in one language: lines shown with a false
translation fell from 139 to 38 of 1,516 short lines and from 219 to 65 of 2,252 common words in 16 languages. The price is
lone English words left as typed there ("insane", "hello"); no sentence among 2,390 foreign or other-reader lines was lost.

## Laughter and romaji (2026-12-24, sure answers measured again 2026-12-25)

Measured on every corpus of the repository, 10,860 lines, the 34 mixed lines apart. "Service" counts the lines whose
source language ends up right: ours when we send one, else the one Google detects (asked for each line we leave unnamed).
Google's answers were not kept, so that column has no figure for the rule as it is now.

| Rule tried | Sure right | Sure wrong | Service right | Kept |
| --- | --- | --- | --- | --- |
| before | 9,432 | 123 | 10,416 | |
| threshold 0.8 instead of 0.9 | 9,678 | 179 | 10,425 | no |
| threshold 0.95 | 9,221 | 74 | 10,403 | no |
| 0.97 for lines of one or two words | 9,373 | 102 | 10,407 | no |
| Indonesian left unnamed when Malay is close | 9,399 | 103 | 10,421 | no |
| no classifier, Google alone | 6,100 | 6 | 10,302 | no |
| the line read without its laughter, first version (2026-12-24) | 9,476 | 122 | 10,431 | replaced |
| **the same, 555 and 2333 being amounts outside Thai and Chinese** | **9,474** | **122** | not measured | **yes** |

On the 225 lines that end in a laugh from another language: sure right 161 to 196, flag or filter wrong 26 to 6. The
first version had 198: two lines, one French and one Turkish, that end in 555 are unnamed again, the price of reading
"donated 555" as English. The
other thresholds move a few lines either way, which these corpora cannot tell from noise.

Romaji: Google names it Japanese and hands it back, with `sl=ja` too (203 of 205 answers identical). In kana it is
translated. The classifier took 25 of 205 such lines for a sure Italian, Slovenian or other; 6 were left. Two lines in three were recognised (139 of 205): the rest have no word that only Japanese writes. The kana are
sent by the Google provider only; the other services were not measured.

These romaji figures are those of the first version (2026-12-24), which took any line with one sure word. Since then a
single sure word needs known Japanese words around it, two need two known words in three, and drawn-out words, macrons and "cch" are read. The 205 lines
and Google's answers are not in the repository, so none of it was measured again. What was, on 2026-12-25: 0 of the
10,715 lines in other languages of the repository is taken for romaji.
