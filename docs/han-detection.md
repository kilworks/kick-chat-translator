# Han-script lines: detection and the engine verdict

This page records the measurements behind the han-script changes (Japanese, Chinese, Korean lines). It holds counts and
identifiers only, never chat lines.

## The problem

A line can be deleted before the reader sees it by two gates:

1. the "same language, sure" gate (`skipOnHint`): the local detector is confident the line is in the reader's language;
2. the "engine verdict" gate (`skipOnVerdict`): the translation service answers with the reader's language after the call.

Both can delete a line the reader should have seen. The engine answers `en` for a large part of short traditional Chinese,
and kana inside an @mention or a link made Chinese lines read as Japanese.

## Sets

- `design`: PC chat collection of 22 Nov 2026, 16:00 to 22:00 UTC, Twitch and Kick. 3,608 distinct texts after dedup and the
  60 per unit cap (1,936 declared Japanese, 1,511 Chinese, 161 Korean). sha256 of the line file:
  `ad7ffa9510f93c10fda088e90dc279f5b54556888ca760fb554f5dd0348a0dae`.
- `frais`: Twitch collection of 23 Nov 2026, cycle groups `o11230008`, `o11230159`, `o11230349`, `o11230540`, `o11230730`,
  `o11230920` (276 files). sha256 of the file list with per-file hashes:
  `5a72456e19c111a44b77fd50d80eb6358deab287c9d249000635ce019ecade04`. Selected set: 3,655 distinct texts (1,840 Japanese,
  1,415 Chinese, 400 Korean), line file sha256 `88d9ed2cb5ad457df169ae7f9969a7e4c545a5aaefa433f031e84a0d295eb3c9`.
  Deduplicated against `design`, the earlier Tatoeba test set and the pool; share removed: Japanese 14,858 lines, Chinese
  2,571, Korean 61. No `frais` line is read before the decision rule below is committed.
- Labels are the declared language of the channel. An audit of 400 han-only `design` lines by two independent annotators
  (gold lines: 0 misses) disagrees with the declared label on 11.0 percent of the decided Japanese lines and 4.5 percent of
  the decided Chinese lines, so declared labels are noisy. 42 percent of han-only Japanese lines and 6 percent of han-only
  Chinese lines have no decidable language. Two annotators of one model family are not independent evidence.
- `frais` is Twitch only. It proves neither Kick, nor Cantonese (no data), nor Korean (rare).

## Counts

For each reader (`en`, `ja`, `zh`, `zh-tw`, `ko`) and declared class: `W` lines deleted although not in the reader's
language (weight 10), `S` wrong source hint (5), `K` lines of the reader's language sent for translation (1), `Z` silence
of the local detector on a line of a known language (0.5). Cost is `10 W + 5 S + K + 0.5 Z`. The three allowlist cells
(`ja,ko`; `zh,zh-tw,yue`; `zh` reported only) count lines the source-language allowlist deletes. `test/e2e/han-bench.mjs`
runs the real gates for each (line, reader); `test/e2e/han-compare.mjs` compares a reference and a candidate with a paired
bootstrap by unit (1,000 draws, seed 0).

## Decision rule

Pre-registered before any scoring of `frais`. Three outcomes per criterion: PASS, FAIL, UNDERPOWERED (fewer than 30 units,
or fewer than 200 lines, or fewer than 10 units carrying lines the criterion concerns).

1. `W`: no cell (reader or list, class) rises by more than 2 lines; the sum of the rises is at most 5 percent of the sum of
   the drops. The `zh` list is reported without a criterion.
2. `S`: no class rises by more than 2 lines.
3. Cost of the `en` and `ja` readers: mean paired difference negative with a 95 percent upper bound below 0. When the
   interval cannot exclude 0 for lack of power, the criterion reads: mean difference negative or null and no unit rising by
   more than 1 `W`.
4. Speed: p95 of the detection time per line at most 1.25 times the reference, median at most 1.10 times.
5. `content.js` gzip grows by at most 4,000 bytes.
6. First change only: `K` of the `en` reader on the Latin lines of `design` rises by at most 0.5 percent of those lines.

The `frais` reading happens once, after the code freeze: each prefix of the second change set against the code after the
first one. The second change set is the longest prefix with no FAIL; later steps are removed by removal commits, never by a
second reading. Any change after the reading invalidates it for that change.

## First change: results on `design`

Reference: the extraction commit. Candidate: the engine-verdict guard and the mention and mark fixes. Engine verdicts exist for 1,133 of the 3,608 lines (the collection was cut by a rate limit), so the verdict gate is scored on those 1,133 only and the rest of the table on all 3,608 lines; the held-out set is not read for this change.

- `W` (deleted although not in the reader's language), `en` reader: 329 to 0 over the lines answered (14 Japanese, 315 Chinese). Every other reader and list cell: no rise above 1 line (`ja,ko` list on Korean 49 to 50; the two Chinese lists down by 4 and 2).
- `S` (wrong source hint): Chinese class 6 to 3, no class up. Silence on han-only Chinese 0.581 to 0.583; leak of han-only Japanese read as Chinese 0.032 to 0.032.
- Cost, paired bootstrap by unit (202 units): `en` reader mean change per unit -16.35, 95 percent interval [-22.98, -10.15]; `ja` reader -0.218, [-0.510, -0.005].
- `K` of the `en` reader on Latin lines: 34 to 34 and 20 to 20 (no rise).
- Speed: median 0.96 and p95 1.02 times the reference (three alternated runs). Weight: content.js gzip 99,330 to 99,564 bytes.
- Parity of the bench with the pipeline: 53 lines, identical decisions. Real Brave proof with a faked service: a traditional line answered `en` is skipped by the published build and translated by the candidate; an English line answered `en` is skipped by both.
- Not proven: Kick chat (the sets are Twitch plus PC chat), Cantonese (no data), the held-out set, and the verdict gate on the 2,475 lines without a stored verdict.

## Data-driven marker lists: pre-registered rule

Pre-registered before the test split is read. The two hand-made lists (45 Traditional and 45 Simplified characters) are replaced by lists chosen from labelled lines of known origin: Taiwan, mainland China, Hong Kong, Cantonese and Japanese, about 340,000 distinct Han-only lines cut by a hash of the line into train (60 percent), dev (20) and test (20). Subtitle files are left out of selection and scoring, because they are labelled by file name only and mix scripts. A character is added to the Traditional list (Simplified list) in order of newly covered Chinese lines per newly flagged Japanese or other-script line, while the Japanese lines it flags stay under 0.3 percent of the Japanese train lines. The Cantonese list is not changed. Candidates are the characters that differ between the two scripts in the OpenCC character tables. The budget was picked on dev among three values.

On the test split, read once, against the lists on `master`:

1. Japanese leak: the share of Han-only Japanese lines read as Chinese (`zh`, `zh-tw`, `yue`) does not rise.
2. Recall: the share of Taiwanese lines read `zh-tw` and the share of mainland lines read `zh` each rise by at least 10 points.
3. Wrong script: Taiwanese lines read `zh` and mainland lines read `zh-tw` each rise by at most 0.3 points.
4. Cantonese: the share of Cantonese lines read `yue` falls by at most 0.5 points. The share read `zh-tw` is reported as a price, without a threshold (amended before the test split was read: dev showed 24.0 to 35.4 percent, because about half of written Cantonese carries no Cantonese marker and the longer Traditional list now names it Traditional; a Cantonese line read `zh-tw` is skipped for a `zh-tw` reader, so the owner weighs it).
5. Weight: `content.js` gzip grows by at most 4,000 bytes. Speed: median at most 1.10 times, p95 at most 1.25 times.
6. Tests that pin totals are re-pinned with the confusion diff.

One reading. A FAIL is published as it is.

## Data-driven marker lists: results (test split, read once)

Lists: 506 Traditional and 592 Simplified characters, selected on train with a 0.3 percent Japanese budget (budget picked on dev among 0.3, 1.0 and 2.3 percent). Test split, Han-only lines, subtitles left out. First figure `master`, second the candidate.

| Origin (lines) | zh-tw | zh | yue | none |
|---|---|---|---|---|
| Taiwan (1,889) | 59.3 to 77.8 | 0 to 0.16 | 0.1 to 0.1 | 40.6 to 21.9 |
| Hong Kong standard written (3,907) | 18.8 to 34.8 | 0 to 0.13 | 40.3 to 40.3 | 40.9 to 24.8 |
| Cantonese (6,492) | 25.1 to 36.6 | 0 to 0.09 | 52.0 to 52.0 | 23.0 to 11.3 |
| Mainland (4,505) | 0.27 to 0.47 | 37.8 to 82.4 | 0.09 to 0.09 | 61.8 to 17.0 |
| Japan (16,209) | 0.68 to 0.44 | 0.44 to 0.28 | 0.01 to 0.01 | 98.9 to 99.3 |

1. Japanese leak: 1.13 to 0.73 percent. PASS.
2. Recall: Taiwan +18.5 points, mainland +44.6 points. PASS.
3. Wrong script: Taiwanese lines read `zh` +0.16, mainland lines read `zh-tw` +0.20. PASS.
4. Cantonese read `yue`: 52.0 to 52.0. PASS. Price, reported: Cantonese lines read `zh-tw` 25.1 to 36.6 percent.
5. Weight: `content.js` gzip 99,564 to 102,839 bytes (+3,275). Speed, three alternated runs: median 0.95 times, p95 0.84 times the reference. PASS.
6. Tests re-pinned with the confusion diff: Tatoeba `confidentLanguage` 3,676 right and 1,361 silent to 3,715 and 1,322 (3 wrong in both), short lines 1,056 to 1,075 right, `detectLanguage` Traditional lines answered Simplified 15 to 4, one Cantonese chat line now named Traditional.

Limits: the Japanese side is Niconico comments, subtitles and Wikipedia; the Chinese sides are Common Voice sentences, Bilibili comments, forum posts and Wikipedia, not Twitch or Kick chat; Cantonese markers were not changed; the Hong Kong standard written set is mostly colloquial Cantonese in practice.


## Pass A2, characters only Japanese writes: pre-registered rule

Pre-registered before the chat-like fresh set `ds3` (lines of at most 20 characters, never used to select or tune anything; forum sentences, video comments, Cantonese and Japanese short lines) is read for this candidate. Candidate: a list of Han characters that occur in at least 10 Japanese train lines and in at most 1 Chinese train line (all origins, subtitles included). A Han-only line that the rules leave unanswered and that contains one of them is named `ja`. Reference: the lists of pull request 93.

On `ds3`, read once, against the reference:

1. Han-only Japanese lines named `ja` rise by at least 10 points.
2. Chinese lines (Taiwan, Cantonese, mainland) named `ja` rise by at most 0.02 points each.
3. No other answer changes (the candidate only turns no answer into `ja`).
4. Weight: gzip at most 725 bytes over pull request 93. Speed: median at most 1.10 times, p95 at most 1.25 times.

A FAIL is published as it is. `ds3` is not read again for this candidate.

## Pass A2, characters only Japanese writes: results (chat-like fresh set, read once): FAIL

175 characters. Reference: the lists of pull request 93. Set `ds3`, Han-only lines of at most 20 characters, first figure reference, second candidate.

| Origin (lines) | answer `ja` | other answers |
|---|---|---|
| Japan (203,812) | 0 to 20.09 | no answer 98.68 to 78.58, read as Chinese 1.29 to 1.29 |
| Taiwan (15,383) | 0 to 0.07 | `zh-tw` 74.03 unchanged |
| Cantonese (19,205) | 0 to 0.03 | `yue` 60.03 unchanged |
| Mainland (270,309) | 0 to 0.01 | `zh` 78.98 unchanged |

1. Japanese lines named `ja`: +20.09 points. PASS.
2. Chinese lines named `ja`: Taiwan +0.07 (11 lines), Cantonese +0.03 (6 lines), mainland +0.01 (27 lines), against 0.02 allowed. FAIL for Taiwan and Cantonese.
3. No other answer changed. PASS.
4. Weight: gzip 102,839 to 103,446, +607 bytes against a margin of 725. PASS. Speed not measured for this record.

A near miss on a small Taiwanese set (15,383 lines). By the rule it is a FAIL and the list is not tuned on this set. A stricter candidate (characters absent from every Chinese train line) is registered on its own branch with a new fresh set.

## Pass A2b, stricter Japanese-only characters: pre-registered rule

Pre-registered before the fresh set `ds4` is read (TED2020 lines of at most 20 characters for Taiwan and the mainland, Cantonese lines longer than 20 characters, Japanese Han-only lines longer than 20 characters; none used to select or tune anything). Candidate: the same wiring as pass A2 with the list of characters that occur in at least 10 Japanese train lines and in no Chinese train line (151 characters). Reference: the lists of pull request 93.

On `ds4`, read once, against the reference:

1. Han-only Japanese lines named `ja` rise by at least 10 points.
2. Chinese lines (Taiwan, Cantonese, mainland) named `ja` rise by at most 0.02 points each.
3. No other answer changes.
4. Weight: gzip at most 725 bytes over pull request 93. Speed: median at most 1.10 times, p95 at most 1.25 times.

A FAIL is published as it is. `ds4` is not read again for this candidate.

## Pass A2b, stricter Japanese-only characters: results (fresh set, read once): PASS

151 characters. Reference: the lists of pull request 93. Set `ds4`, Han-only lines, first figure reference, second candidate.

| Origin (lines) | answer `ja` | other answers |
|---|---|---|
| Japan, longer than 20 characters (29,301) | 0 to 16.77 | no answer 97.04 to 80.27, read as Chinese 1.71 to 1.71 |
| Taiwan, at most 20 characters (100,000) | 0 to 0.01 (1 line) | `zh-tw` 84.49 unchanged |
| Cantonese, longer than 20 characters (26,925) | 0 to 0.00 | `yue` 81.14 unchanged |
| Mainland, at most 20 characters (100,000) | 0 to 0.00 | `zh` 94.03 unchanged |

1. Japanese lines named `ja`: +16.77 points. PASS.
2. Chinese lines named `ja`: Taiwan +0.01, Cantonese and mainland +0.00, against 0.02 allowed. PASS.
3. No other answer changed. PASS.
4. Weight: gzip 102,839 to 103,378, +539 bytes against a margin of 725. Speed, three alternated runs: median 1.05 times, p95 1.03 times. PASS.

Informational, not used to choose: on 33,852 real Twitch lines declared Chinese, 0.1 percent (about 34 lines) are now named `ja`; the benefit and this price are both small, and a Japanese reader would skip those lines as already in their language.

## Stream prior for Han-only lines: design and pre-registered rule

What is still open for Japanese. Google answers, on the design set (Han-only lines, 1,452 Chinese and 188 Japanese by declared channel language): for Chinese lines `en` 75.3 percent (already ignored by the engine-verdict guard), `zh-CN` 22.5, `yue` 1.4, `ja` 0.8; for Japanese lines `ja` 70.2, `zh-CN` 18.6, `en` 10.1. The verdict gate trusts any of them except `en`. So a Japanese reader loses 0.8 percent of the Han-only Chinese lines (answered `ja`), and a Chinese reader loses 18.6 percent of the Han-only Japanese lines (answered `zh-CN`). A Han-only line carries no script evidence, so the line alone cannot settle it; the stream can.

Design. A running count of the sure answers of `confidentLanguage` on the lines of the open channel (exponential decay, a window of about 200 sure answers, at least 30 observed) gives a prior family for the stream. Only sure answers of the two families count (Japanese, or Chinese: `zh`, `zh-tw`, `yue`); answers in other languages are ignored. The prior is `ja` when Japanese answers are at least 60 percent of them, `zh` when Chinese answers are at least 60 percent, undefined otherwise or before 30 of them were seen. On a Han-only line that the character lists leave unanswered, the engine verdict may skip the line only when its family (`ja` or Chinese) is the family of the prior; with no prior it may not skip. Lines named by the lists, the kana, the Japanese-only characters or any other sure answer are untouched. The count lives in memory for the open tab, is never stored or sent, and is reset when the channel changes.

Pre-registered, before the chat of any Japanese or Chinese channel is replayed for this change: the replay is the collected Twitch chat of about 90 channel units declared Japanese or Chinese, in time order, with the sure answers computed by the code on `master`.

1. Prior quality: among the Han-only lines that arrive once the prior exists, the prior family equals the family of the declared channel language for at least 95 percent of lines; the prior exists (30 sure answers seen) for at least 90 percent of the Han-only lines of units with at least 200 lines.
2. Effect, computed with the answer rates of Google measured on the design set above and the replayed prior: the share of Han-only Chinese lines hidden for a `ja` reader falls from 0.8 percent to at most 0.1 percent, and the share of Han-only Japanese lines hidden for a `zh` or `zh-tw` reader falls from 18.6 percent to at most 3 percent.
3. Price, same computation: the share of Han-only Japanese lines kept for a `ja` reader (not skipped although in the reader's language) rises by at most 35 points (from 30 percent kept to at most 65 percent), and the Chinese readers keep at most 25 percent more Han-only Chinese lines than today.
4. Weight at most 1,500 bytes gzip, speed unchanged within 1.10 times.

A FAIL is published as it is.

## Stream prior for Han-only lines: results

Replay of the collected Twitch chat, 160 channel units of which 83 have at least 200 lines (27 Japanese, 56 Chinese), in time order, with the sure answers of the code on `master`.

1. Prior quality. Japanese units: the prior existed for 99.7 percent of the 4,773 Han-only lines the character rules left unanswered, and was right for 100.0 percent of them. Chinese units: it existed for 95.6 percent of the 42,805 lines and was right for 100.0 percent. PASS (95 percent right and 90 percent present were asked).
2. Effect, computed from the answers of Google on the design set (Han-only lines, 1,452 Chinese and 188 Japanese) and the replayed prior. Han-only Chinese lines hidden for a Japanese reader: 0.8 percent to 0 (the service said `ja`, the stream said Chinese). Han-only Japanese lines hidden for a Chinese reader: 18.6 percent to 0 (the service said `zh-CN`, the stream said Japanese). PASS (at most 0.1 and 3 percent were asked).
3. Price. Han-only Japanese lines kept for a Japanese reader although in their language: 29.8 to 30.0 percent (the first 30 sure answers of a stream have no prior), +0.2 points. Han-only Chinese lines kept for a Chinese reader: 76.1 to 77.2 percent, +1.1 points. PASS.
4. Weight: `content.js` gzip 103,378 to 103,684 bytes (+306, 1,500 allowed). Speed: 0.014 microseconds per line for the prior against about 20 for the detection of a line. PASS.

Pinned tests did not move. New tests: the prior itself (threshold of 30, families, forgetting, reset), the gate (`skipOnVerdictForStream`: the three stream cases, an unknown stream, and every other line decided as before), and three pipeline tests that fail when the gate is neutralised (checked: two of them go red).

Left open on the Japanese side, not covered by this change: Han-only Japanese lines that the character lists name Chinese (1.3 percent of them on the chat-like fresh set) are still skipped for a Chinese reader through the sure-hint gate; and the prior is blind during the first 30 sure answers of a channel. Not measured on a live channel in a browser.

## Stream prior on the sure-hint gate: pre-registered rule

Pre-registered before this measurement. Same prior, applied to the second hiding path: a Han-only line (no kana) that the character lists name Chinese, or that the Japanese-only characters name Japanese, is skipped as already in the reader's language. Change: when the prior exists and its family differs from the family of the line's sure answer, that skip is vetoed and the line goes to the service. With no prior, or an agreeing prior, nothing changes. Lines with kana are untouched.

Replay of the same 83 collected channel units, in time order:

1. In Japanese units, at least 90 percent of the Han-only lines that the lists name Chinese are un-hidden.
2. In Chinese units, at most 1 percent of the Han-only lines that the lists name Chinese are vetoed, and at least 90 percent of the Han-only lines named Japanese by the Japanese-only characters are vetoed.
3. Price: the Chinese lines of Japanese units and the Japanese lines of Chinese units that this keeps (counted by declared channel language, which is noisy) are reported; weight at most 300 bytes gzip.

A FAIL is published as it is.

## Stream prior on the sure-hint gate: results

Replay of the same 83 collected channel units, in time order.

1. Japanese units: all 60 Han-only lines that the lists name Chinese (1.26 percent of the 4,773 unanswered-or-named Han-only lines of those units) are un-hidden. PASS.
2. Chinese units: 12 of 33,056 Han-only lines named Chinese are vetoed (0.04 percent), PASS. Of the 74 Han-only lines named Japanese by the Japanese-only characters, 28 are vetoed (37.8 percent, 90 percent asked), FAIL: for 41 of the 74 the channel had no prior yet (fewer than 30 sure answers of the two families), for 5 the prior was Japanese.
3. Weight: gzip 103736 bytes, 306 bytes above the previous step, so about 103,684 plus the veto; speed is the same constant-time check.

Decision by the rule: the direction that passed is shipped (a Han-only line named Chinese in a Japanese channel goes to the service); the direction that failed is not (a line named Japanese in a Chinese channel is not vetoed). Three new unit tests and two pipeline tests; one pipeline test was seen red with the veto removed.

## Hidden lines by reader and channel language: before and after

The design set (3,608 lines of Twitch and PC chat, 1,511 Chinese and 1,936 Japanese by declared channel language, 3,140 of them with a stored answer from the translation service), run through the real gates by the bench of this repository. Lines hidden by a gate for a reader whose language they are not in:

| Reader, channel language | Published 3.6.3 | `master` without the prior | with the prior (computed) |
|---|---|---|---|
| Japanese reader, Chinese channel | 14 (0.93 %) | 16 (1.06 %) | 6 (0.40 %) |
| Chinese reader, Japanese channel | 39 (2.01 %) | 36 (1.86 %) | 0 |
| English reader, Chinese channel | 537 (35.5 %) | 8 (0.5 %) | 8 (0.5 %) |
| English reader, Japanese channel | 51 (2.6 %) | 34 (1.8 %) | 34 (1.8 %) |

The prior cannot be replayed on this set, whose lines are distinct samples and not in time order; the last column removes from the third the lines it un-hides by construction: all 10 service-verdict skips of the Japanese reader and all 30 service-verdict and the 6 hint skips of the Chinese reader are Han-only lines with no sure answer or a Chinese one, which the prior and its veto send to the service. What is left for the Japanese reader in a Chinese channel: 6 lines named Japanese by a sure answer (4 Han-only, 2 with kana). The English reader's remaining 34 on Japanese lines are lines that look English (ASCII only) or that the service called English without a letter English does not write.

Reading: the published extension hid 14 of 1,511 Chinese lines from a Japanese reader and 39 of 1,936 Japanese lines from a Chinese reader. The first step of this work removed the English reader's losses (537 to 8). The step before the prior did not help the Japanese reader (14 to 16, two more Chinese lines named Japanese by the Japanese-only characters); the prior takes it to 6.

## Real Brave proof for a Japanese reader (translation service faked)

Throwaway profile, the built extension against a fixture channel, the translation service replaced by route interception that always answers `ja`; nothing leaves the machine. Reader language Japanese. Chinese channel (40 invented Traditional Chinese lines, then a Han-only line shared by both languages): the published build skips the line, the new build translates it. Japanese channel (40 invented Japanese lines, then the same line): both builds skip it, which is right. 6 of 6 checks. Not done: the same proof against the real service (the answers of the real service were measured on the design set instead), and on a live channel.

## Stream prior as the source language of Han-only lines: rule

Written after two measurements, which are stated here and not claimed as pre-registered: (1) on the real translation service, for the 56 Han-only Japanese lines of the design set that automatic detection calls something else, forcing the source language `ja` changes the English translation of 42 (75 percent), and for the 11 Han-only Chinese lines it calls Japanese, forcing `zh-CN` changes 6 (54.5 percent); the changed ones are the right reading (for example a line ending in `ww` goes from "ww during the year" to "Within the year lol"). (2) Against the gold labels (two annotators agree) on Han-only lines: in channels declared Chinese the service's own verdict names a family for 17.3 percent of the lines (and is never wrong) while the stream is right for 100 percent; in channels declared Japanese the verdict is right for 87.5 percent, wrong for 5.8, silent for 6.7, while the stream is right for 93.3 percent.

Candidate: on a Han-only line that no character rule names, when the stream prior exists, the source language sent to the service is the prior family (`ja` or `zh`) instead of automatic detection. Without a prior, or on any other line, nothing changes. The gates of the earlier steps are untouched.

Criteria, read on the 83 replayed channels and the gold lines: the prior family is right for at least 90 percent of the gold-decided Han-only lines in each stream and at least as often as the service's own verdict; weight at most 300 bytes gzip; no test re-pinned. A FAIL is published as it is.

## Stream prior as the source language of Han-only lines: results

1. Language of the stream against the gold labels, Han-only lines with two annotators agreeing: channels declared Chinese, prior right for 100.0 percent of 197 lines (the service's own verdict names a family for 17.3 percent); channels declared Japanese, prior right for 93.3 percent of 104 lines (the verdict: 87.5 percent right, 5.8 wrong, 6.7 silent). PASS (90 percent and at least the verdict were asked).
2. Weight: `content.js` gzip +31 bytes. PASS.
3. No pinned test re-pinned; three new pipeline tests (Japanese channel sends `ja`, Chinese channel sends `zh`, no prior sends nothing), two of them seen red with the change neutralised. PASS.

What it changes for the reader, measured on the real translation service before the rule was written: for Han-only Japanese lines that automatic detection reads as something else, the English translation changes for 75 percent when the source is forced to Japanese; for Han-only Chinese lines it reads as Japanese, for 54.5 percent when forced to Chinese. Not measured: the same through the extension in a browser against the real service (the run ended in refusals on the first-choice endpoint, which the extension falls back from, and its check could not see a line translated into itself), and on a live channel.

## End-to-end proof against the real service (real Brave, throwaway profile)

The built extension, a fixture Japanese channel (32 invented Japanese chat lines, then a Han-only line, `他責`, which in Japanese means blaming others), the real translation service (requests reach it as the extension makes them; the first-choice endpoint answers a refusal and the extension falls back to the second, as it does for any user). English reader. Published build: the service guesses English for the line, so nothing is shown. New build: the stream's language is sent as the source, the service answers Japanese, and the line is shown as "Blame on others". The same line sent with automatic detection by the service alone reads "He is responsible" in the earlier comparison. One line, one run: it shows the path works end to end, it does not measure how often it happens (the comparison above does that).

## Cantonese share of a stream (counter in `streamPrior.ts`)

Counter, not a classifier: among the sure Chinese answers of the open channel (half-life 200 answers), the share named `yue`. At 30 answers and 0.25 it marks the stream Cantonese. The 0.25 was set before any measurement, in the gap the earlier work found (Taiwan and mainland streams name at most 0.4 percent of their Chinese lines `yue`, Cantonese ones about 55 percent). On a Cantonese stream a Han-only line named Traditional (or called Chinese by the engine) is no longer skipped for a Chinese reader and is sent with source `yue`.

Measured on simulated streams of 300 lines drawn from labelled lines of known origin (`ext/ds`, Han-only, subtitles and Wikipedia left out, 100 streams per origin, `scripts/yue-stream.mts`, dev then test read once). Test split:

| Stream | Marked Cantonese | Lines skipped for a Traditional reader |
| --- | --- | --- |
| Cantonese (LIHKG, Common Voice) | 100 % | 36.7 to 0.1 % |
| Hong Kong standard written | 100 % | 33.1 to 0.1 % |
| Taiwan | 0 % | 69.7 unchanged |
| mainland | 0 % | 82.0 unchanged |
| Japanese | 0 % | 1.1 unchanged |
| half Taiwan, half Cantonese | 93.8 % | 52.7 to 4.5 % |

The test split was read once, before the minimum of 30 answers was made a raw count (it was first applied to the decayed total, so it fired after about 32 answers); dev was rerun after that change and did not move.

Price: in a mixed stream the Taiwanese half is marked too, so those lines are translated for a Traditional reader instead of skipped (extra requests, never a lost line). Not proven: real Cantonese Twitch or Kick chat (no live Cantonese stream was available), and the engine's answer for source `yue`.

## Chinese words on a Japanese stream (`src/content/chineseWords.ts`)

The stream prior is right for 93.3 percent of the Han-only lines of a Japanese channel. The rest is a Chinese visitor, whose line was sent with source `ja`. Google then hands it back as Japanese to a Japanese reader, who never sees it translated, and invents a reading for the others: `加油` "Added oil", `恭喜` "Kyouki", `大家好` "Landlord Yoshi" (real service, 2026-12-29). With source `zh`: "come on", "Congratulations", "Hello everyone".

A Han-only line that holds one of a short list of words and characters is now sent with source `zh` when the prior is Japanese. Nothing changes on any other stream.

How the list was made: common Chinese chat words written alike in Simplified and Traditional (the character lists already name the others), minus every one found in the 249,030 Japanese sentences of Tatoeba (CC BY 2.0) or known to the IPADIC dictionary (read through `kuromoji`, Apache-2.0). Neither is shipped. `支持`, `知道`, `小心`, `無聊`, `老公`, `多謝` and `高手` left for that reason. Two Japanese words side by side can spell a Chinese one across them (`許可` + `以外`): these are kept out by what stands around the word, and pinned in `chineseWords.test.ts`.

Measured: 0 of the 249,030 Japanese sentences, 0 of the 104 Han-only ones no rule names. Of the 8,976 Chinese Han-only sentences of eight characters or fewer that no rule names, 2,744 (31 percent) are caught. The others still go as Japanese on such a stream. `tinyld` was tried instead of a list: it names 3 of 23 Japanese kanji-only words Japanese. Not measured: how often it happens on a live Japanese chat.
