# What is proven about translating short, noisy messages

Status: literature review, written on 2026-12-25, before any measurement. It changes nothing in the
extension. It ends with eight hypotheses for the bench of `docs/translation-quality.md`, a separate pull request.

## In short

- **Clean text translates better, but a generic corrector does harm.** When humans rewrite Reddit posts in
  standard English, every engine whose figures we read gains. When a model corrects the text by itself, all four engines
  tested lose. What pays is a short, closed list of sure replacements, which is how this extension works.
- **The best supported gains left** are phonetic spellings in English, abbreviations inside sentences in other
  languages, and capitals inside a mixed line.
- **Missing accents are an open question.** No page found measures a commercial engine on Turkish, Polish,
  Vietnamese, Romanian, Czech or Portuguese typed without accents. We would have to measure it ourselves.
- **Do not let an automatic score decide.** On social media lines, a common one rated translations with severe errors
  above the correct ones. Blind judges remain necessary.

## How to read the figures

- Every link was opened on 2026-12-25 with an automatic reading tool that answers questions about a page, not by eye
  in the PDF, and it can misread a table. "Twice" means the figure was asked for again in a second, separate reading. "Once" means it was not:
  check it at the source before building on it.
- **COMET** scores a translation against a human reference, from 0 to 1 or 0 to 100. **BLEU** and **chrF** count shared
  words or letters with the reference, 0 to 100. Higher is better. None can be compared from one study to another.
- Most studies use research engines, not Google Translate. The engine is named each time. RoCS-MT tests
  anonymous online services: `ONLINE-B` is one of them, and the paper does not say whose it is.

## 1. Rewriting slang and typos before translation

| What was measured | Languages, engine | Figure read | Read |
| --- | --- | --- | --- |
| Reddit sentences as typed, then rewritten by hand ([RoCS-MT, 2023](https://aclanthology.org/2023.wmt-1.21.pdf)) | English to Czech, ONLINE-B | COMET 0.760 to 0.844 | 0.760 twice, 0.844 once |
| Same | English to German, ONLINE-B | COMET 0.815 to 0.867 | Once |
| Same | English to Czech, GPT-4 | COMET 0.825 to 0.857 | Twice |
| Chat and SMS cleaned by an automatic system built for it ([Wang and Ng, 2013](https://aclanthology.org/www.mt-archive.info/NAACL-HLT-2013-Wang.pdf)) | Chinese to English, Moses | BLEU 9.06 to 14.03 | Twice |
| Same | English to Chinese, Moses | BLEU 13.63 to 22.81 | Twice |
| SMS as typed against cleaned by hand ([WMT 2011](https://aclanthology.org/W11-2103.pdf)) | Haitian Creole to English, the systems of 2011 | "4 BLEU points lower" as typed, in most cases | Once |
| Reddit lines corrected by a general model, mT5 ([Peters and Martins, 2024](https://arxiv.org/pdf/2403.03923)) | English to French, OPUS, NLLB, Tower, GPT-3.5 | COMET down 1.10, 1.32, 1.31 and 1.17 | Twice |
| Same, sentence by sentence | English to French | 29.2 % better, **34.5 % worse** | Twice |

The two groups do not contradict each other. A perfect rewrite helps, and the weaker the engine the more it helps. A
general corrector also touches what was right. It supports the rule already applied here: an ordinary sentence spoiled
costs more than slang missed.

**What `src` does.** `abbreviations.ts` spells out 33 English abbreviations and two Portuguese ones. `chatSlang.ts`
replaces a few words inside a sentence in seven languages, and about a hundred expressions when they are the whole line.
All are closed lists. Most need a known language; the 58 whole-line expressions of `LINES` also apply when neither the line
nor the channel has one, and then supply it.

## 2. Which kinds of noise hurt most

RoCS-MT, English to Czech, COMET on the sentences that hold each phenomenon, ONLINE-B. The row was read twice, its
column names once. The sentences differ from one row to the next, so a low score shows where to look, not a cause.

| Phenomenon | Sentences | ONLINE-B |
| --- | --- | --- |
| Phonetic spelling | 268 | **0.629** |
| Acronyms and abbreviations | 277 | **0.664** |
| Contractions | 146 | 0.665 |
| Vowels left out | 122 | 0.667 |
| Truncated words | 169 | 0.697 |
| Stretched letters | 117 | 0.717 |
| Capitals | 1059 | 0.733 |
| Spelling mistakes | 261 | 0.698 |
| All sentences | 1922 | 0.760 |

A French to English study compares lines with one single phenomenon, as typed and normalized
([Rosales Núñez and others, 2021](https://ar5iv.labs.arxiv.org/html/2110.12551)). BLEU as typed divided by BLEU
normalized, Transformer engine: stretched letters 0.89, inconsistent capitals 0.90, contractions 0.93, letter added or
missing 0.98, **missing accents 1.02**, that is no loss, emoji 0.75 and interjections 0.86. The corpus is 400 sentences with one
annotator. The method was read twice, this row with its column names once.

Punctuation counts too. Adding a question mark changed 28.0 % of Google's Japanese to English translations markedly, and a full
stop 24.3 % ([2023 study](https://preview.aclanthology.org/fix-sig-urls/2023.findings-acl.381.pdf), twice for 28.0).

**What `src` does.** `trimForEngine` in `filters.ts` already takes off emoji and laughter at both ends and a phrase pasted several times.
`cacheKey` in `normalize.ts` keeps a question apart from the same words said as a statement. Both choices fit these figures.

## 3. Missing accents

| What was measured | Languages, engine | Figure read | Read |
| --- | --- | --- | --- |
| Engines trained with, or without, accents in the source ([Chen and others, 2024](https://aclanthology.org/2024.naacl-long.420.pdf)) | 55 languages to English, Transformer trained from scratch | Little difference: effect size 0.17 with 125,000 training sentences, 0.08 with a million | Twice |
| Same, Polish, 125,000 sentences | Polish to English | BLEU 12.667 without, 13.074 with | Once |
| Same question on Yoruba ([Adelani and others, 2021](https://arxiv.org/pdf/2103.08647)) | Yoruba to English, the authors' model | BLEU 14.0 with and without | Twice |
| Words given back their accents by a plain dictionary ([Stankevičius and others, 2022](https://arxiv.org/pdf/2201.13242)) | No translation | Turkish 98.41 % right, Polish 97.00, Slovak 96.88, Romanian 96.09, Czech 95.67, **Vietnamese 73.53** | Twice |
| Same task, a BERT model ([Náplava and others, 2021](https://arxiv.org/pdf/2105.11408)) | No translation | Polish 99.66 %, Czech 99.22, Turkish 98.95, Romanian 98.64, Vietnamese 98.53 | Once |

**The gap.** The first study trains one engine per spelling. It says nothing of our case: an engine trained mostly on
accented text that receives text without accents. No page found answers that for the six languages asked about.
For Vietnamese, one paper cites that 95 % of words carry a mark and that 80 % of those become ambiguous without it
([Pham and others, 2017](https://arxiv.org/pdf/1709.07104), once). A simple list cannot do for Vietnamese what it could do for Turkish.

**What `src` does.** Nothing restores an accent before the engine. The language classifier was trained on text with its
accents removed, so it copes. Measured for this review on the invented chat lines and the Tatoeba sentences of this
repository, keeping only lines that hold an accent, each read by `confidentLanguage` as written, then stripped:

| Language | Chat lines | Named right, as written | Without accents | Tatoeba lines | Named right, as written | Without accents |
| --- | --- | --- | --- | --- | --- | --- |
| Turkish | 68 | 67 | 62 | 105 | 105 | 95 |
| Polish | 50 | 50 | 48 | 105 | 105 | 100 |
| Vietnamese | 35 | 35 | 30 | 120 | 120 | 101 |
| Romanian | 31 | 31 | 29 | 102 | 102 | 98 |
| Portuguese | 39 | 38 | 32 | 78 | 76 | 71 |
| Czech | 34 | 30 | **18** | 111 | 103 | 86 |
| Slovak | 30 | 25 | **16** | 103 | 93 | 82 |

Most of the others go unnamed, and the engine then guesses. Named wrong without accents: one chat line each in Turkish,
Polish, Czech and Portuguese; on Tatoeba 11 Vietnamese lines, 2 Czech, 2 Slovak. This measures the language named, not the translation.

## 4. Stretched letters

There is little evidence. Beyond section 2, one study doubled letters in clean sentences (Peters and Martins, 2024, English to
German, twice). The loss, extrapolated to every word touched, is 56.35 COMET points for OPUS, but only 3.73 for NLLB, 3.21 for Tower and
1.14 for GPT-3.5. Larger engines mostly read through a doubled letter. That test says nothing of a letter held ten times.

Whether the stretch should show in the translation is a choice, not a fact: of four reference corpora, one removes it
and three carry it over ([2025 study of translation guidelines](https://arxiv.org/html/2512.17738v1), once).

**What `src` does.** `normalizeElongation` runs only when the engine hands the line back. Flattening every line was tried and
rejected: "sooo goood" came back as "alors mon Dieu". The cause is visible in the function: it keeps **one** letter, so
"goood" becomes "god". Which length is right depends on the word, and that is what hypothesis 4 tests.

## 5. Capitals

This is the best documented damage, on engines not trained for it.

| What was measured | Languages, engine | Figure read | Read |
| --- | --- | --- | --- |
| Restaurant reviews put in capitals ([Berard and others, 2019](https://europe.naverlabs.com/wp-content/uploads/2019/09/Machine-Translation-of-Restaurant-Reviews-New-Corpus-for-Domain-Adaptation-and-Robustness.pdf)) | French to English, Transformer | BLEU 31.75 to **16.01** | Once |
| Same, with everything lowered first | Same | 33.03 on capitals; 30.70 instead of 31.75 on ordinary text | Once |
| News in capitals ([Jain and others, 2023](https://preview.aclanthology.org/fix_video/2023.ijcnlp-short.17.pdf)) | English to German, Marian | chrF 66.2 to 35.2; 60.9 when trained with capitals | Twice (35.2 and 60.9) |

The second row is the warning: lowering **ordinary** text costs a little, because capitals mark names. So lower only what is shouted.

**What `src` does.** `lowerShouted` lowers a line typed wholly in capitals from two words on. Our own blind test on 170 real
lines gave 104 better, 32 worse. A mixed line is not covered: "bro LOOK AT THIS GUY" goes out as typed, checked on the current code.

## 6. Slang

- Google Translate, Chinese social posts, share of slang items translated acceptably: Spanish 58.97 %, French 55.57,
  Russian 54.93, Japanese 49.43, Korean 48.95. GPT-5 reaches 75 to 81 %
  ([2026 benchmark](https://arxiv.org/html/2601.22931v1), 1,183 posts, twice for Google). **About half of the slang is lost.**
- Telling GPT-4o that slang may be present, without explaining it, gains 2.17 points, 64.91 to 67.08 (same study, once).
- Tweets through Google Translate: among translations a classifier had flagged for a changed emotion, slang accounts for
  60 % of the causes from Arabic to English, 32.5 % from Spanish to English, 14 % from English to Spanish
  ([Saadany and others, 2021](https://arxiv.org/pdf/2106.10719), once). These are flagged tweets, not a random sample.

Our own measure agrees. `slk` and `pqp` spelled out took the penalty from 10.5 points a line to 0.72, but on nine outputs of three
real lines. Without one doubtful line it is 3.25 to 0.25, on six outputs (`abbreviations.ts`). The limit is coverage, not the principle.

## 7. Neighbouring messages as context

| What was measured | Languages, engine | Figure read | Read |
| --- | --- | --- | --- |
| Customer service chat, with and without the previous turns ([Pombal and others, 2024](https://arxiv.org/html/2412.04205v2)) | English to five languages, TowerChat, trained for it | COMET 93.015 to 93.633 | Twice |
| Same, model not trained for it | TowerInstruct | Quality "always highest when not leveraging context" | Twice |
| How often context explains a gain ([Kim and others, 2019](https://arxiv.org/pdf/1910.00294)) | English to Italian and German, Sockeye | 7.5 % of improved sentences | Twice |
| Real context against random words ([Li and others, 2020](https://ar5iv.labs.arxiv.org/html/2005.03393)) | Chinese to English, Transformer | BLEU 20.0 real, 20.3 random | Twice |

Those chats have two people who answer each other. A live chat has hundreds who do not, so the gain should be smaller.
For judging, context does help on lines of 20 characters or fewer
([Agrawal and others, 2024](https://aclanthology.org/2024.tacl-1.69.pdf), twice, no exact figure in the text).

**What `src` does.** Each line goes out alone. The free Google endpoint, as we call it, has no field for context. DeepL has a
`context` field, not billed, which it recommends for short snippets
([DeepL](https://developers.deepl.com/docs/best-practices/working-with-context), once).

## 8. Telling the engine the source language, or letting it guess

- DeepL says single words can lead to a wrong detection and recommends giving the language for very short texts
  ([DeepL](https://developers.deepl.com/docs/best-practices/language-detection.md), twice). It is advice from the vendor, without a figure.
- Detection falls on tweets: GlotLID goes from 93.3 F1 on clean sentences to 71.8, and lines mixing two languages are
  almost never named fully ([DIVERS-Bench, 2025](https://arxiv.org/html/2509.17768v1), 93.3 and 71.8 twice).
- **Not found:** a study that isolates what a wrong source language costs. Two papers opened for it
  ([2106.07930](https://arxiv.org/pdf/2106.07930.pdf), [2406.02876](https://arxiv.org/pdf/2406.02876v1)) treat another question.

**What `src` does.** It sends a language when `confidentLanguage` is sure: from a lookup table, or from the classifier at 0.9. Two other paths
send one: a whole-line slang expression brings the language of its table (`saySlangLine`), and an unnamed line of Chinese characters takes that of
the stream (`sourceHintForStream`). Romaji goes to Google as Japanese. Using the channel's language for every line was
rejected (`HANDOFF.md`, section 9) and is not proposed again. It stays a second try after a refused or doubtful answer.

## 9. Scoring without a reference

- Social media lines, Chinese to English, 1,444 pairs. CometKiwi gives 0.532 to error-free translations and **0.569 to
  severely wrong ones**; XCOMET gives 0.568 and 0.743. Correlation with humans: 0.212 and 0.055
  ([2026 study](https://arxiv.org/pdf/2609.08156), twice).
- These scores also move with length: going from one segment to five costs CometKiwi 1.5 to 5.6 points
  ([2025 study](https://arxiv.org/pdf/2510.22028), once).
- Humans disagree too: agreement (kappa) from 0.29 to 0.63, 0.47 on average, for 12 judges on 300 sentences (Berard and others, 2019, once).

So the bench is right to use blind judges, control items and agreement, and no automatic score should decide alone.

## 10. Spotting invented translations

- In German to English, among the 1 % of outputs already suspected, one that repeats a group of four words at least two times more
  than the source was wrong every time, "perfect precision". The test misses more than half of the looping outputs
  ([Guerreiro and others, 2023](https://arxiv.org/pdf/2208.05309), twice). COMET-QE is there "one of the worst" detectors. The best
  cheap one is the engine's own confidence, which our providers do not give us.
- How rare it is depends on the engine: 0.221 to 2.483 % of translations into English across the SMaLL100 and M2M models
  ([Guerreiro and others, TACL 2023](https://aclanthology.org/2023.tacl-1.85.pdf), twice). Nothing was found for Google or DeepL.

**What `src` does.** It asks again, then drops, an answer identical to the source, and refuses one that only spells the sound in katakana
(`transliterationGuard.ts`). It does not look at repetition.

## 11. Japanese and other languages typed in Latin letters

No page found compares a commercial engine on romaji and on kana. Our own measure stands: 203 of 205 romaji lines came back unchanged,
and in kana they are translated (`language-identification.md`). `romaji.ts` rewrites them; `romanised.ts` only names the language
(Russian, Greek, Bulgarian, Japanese), and all but the Japanese lines go out as typed.

**The missing study says nothing about the need.** The maintainer counted it on their own chat logs, outside this repository: over 10,453
messages of Greek chat, the 50 most frequent words unknown to the dictionary are nearly all Greek in Latin letters (`einai`, `den`,
`gia`, `exei`). Bulgarian chat does the same (`shte`, `kvo`, `nqma`). So the case is common, and what is unknown is whether rewriting
these lines in their own alphabet helps the engine, as kana did for romaji. That is being measured on Google separately. No hypothesis
below covers it until the result is in.

## Eight hypotheses, best first

**These predictions are guesses, written before any measurement so that they can be proved wrong.** "Points" are the MQM penalty of
the bench (minor 1, major 5, critical 10), B minus A, per changed line, so negative is better. "Better / worse" is the share of changed lines.
Adoption needs an interval wholly below zero **and** at most one line worse for three better. Our capitals test, 104 against 32, passed that
second condition by a hair (0.31), so it is a severe one.

| # | Hypothesis | Predicted points | Better / worse | Chance of adoption |
| --- | --- | --- | --- | --- |
| 1 | Phonetic English spelled out | -2.0 | 45 % / 7 % | 60 % |
| 2 | Abbreviations inside sentences, other languages | -2.0 | 45 % / 10 % | 55 % |
| 3 | Shouted part of a mixed line lowered | -1.0 | 45 % / 13 % | 50 % |
| 4 | Stretched known words, right length | -0.7 | 35 % / 8 % | 45 % |
| 5 | Sure accents restored | -0.5 | 20 % / 5 % | 35 % |
| 6 | Czech or Slovak named without accents | -0.2 | 10 % / 4 % | 20 % |
| 7 | Looping answers caught | rare, see below | see below | 20 % |
| 8 | The message replied to, as context | -0.3 | 12 % / 8 % | 10 % |

1. **Phonetic English.** *Why:* the lowest score of section 2. *Smallest variant:* add to `SPELLED_OUT` a few words, each kept only if the engine
   fails on it: `finna`, `tryna`, `boutta`, `imma`, `prolly`, `wat`. Same English gate, which let through 14 of 18 invented lines holding
   them. `dat` is out: the detector read 3 lines of 3 as Dutch. *Risk:* low. Leave out `dis` (also "to disrespect") and
   `ion` (also a particle), and `u`, `pls`, `ppl`, already measured as right.
2. **Abbreviations in other languages.** *Why:* second lowest score, and the table is nearly empty outside English. *Smallest variant:* one language at a
   time in the `WORDS` table of `chatSlang.ts`, Spanish first: `xq`, `tmb`. Then French `ajd`, `dcp`, `mtn`. *Risk:* medium, because gaming reuses letters: `dps` is
   "depois" in Portuguese and damage per second everywhere, `pk` is "pourquoi" and a player kill, `dnd` is "donde" and a role-playing game. Those stay out.
3. **Capitals in a mixed line.** *Why:* section 5. *Smallest variant:* in `lowerShouted`, lower a run of at least three words in capitals in a row, one of
   them of four letters or more. *Risk:* acronyms and names in a row with one long enough, "NASA GTA RP", would be lowered. "GTA RP NYC" would not.
   Names seen in the chat are already set aside before this step; others are not.
4. **Stretched known words.** *Why:* section 4, and the known failure comes from "good" cut to "god". *Smallest variant:* a closed list of about 60 words a language with
   their right spelling (`so`, `good`, `too`, `no`; Spanish `muy`, `bueno`), applied to a word with a letter held three times or more. Any other word stays as typed.
   *Risk:* low to medium. Some emphasis is lost, and a word with two readings, "looose", stays out.
5. **Sure accents.** *Why:* a dictionary is right 96 to 98 % of the time in these languages, but no proof that the engine needs it. *Smallest variant:* Turkish only,
   about 40 words with a single reading: `cok`, `guzel`, `degil`, `icin`, `simdi`. Polish, Romanian, Czech after, if Turkish passes. **Not Vietnamese.** A separate
   measurement of restored accents in 11 languages is under way and decides before any code. *Risk:* medium. Some
   pairs are two real words, one of them vulgar, such as Turkish "sıkıldım" (I got bored) typed with ordinary i letters. Those must never be touched.
6. **Czech and Slovak.** *Why:* 18 of 34 and 16 of 30 in section 3. *Smallest variant:* when the classifier gives Czech plus Slovak 0.9 together, send the likelier one as
   the source language, and **never** use it to hide a line. *Risk:* tried on the 71 unnamed lines, it names 37 right and 13 as the neighbour, plus 2 Slovenian lines
   of 260 named wrong. The gain on the translation itself is unknown.
7. **Looping answers.** *Why:* section 10. *Smallest variant:* if the answer repeats a group of four words at least two times more than the source, leave the line as if refused. *Prediction:* fewer than 1 line in 2,000, at least 90 % of them really wrong. *Risk:* low, a chant can loop on purpose.
   A and B send the same text, so the bench's `prepare`
   would drop every line. It needs its own sample, not filtered: at that rate about 20,000 answers for ten loops. That cost is why it ranks low.
8. **Reply context.** *Why:* section 7. *Smallest variant:* only for DeepL, only for a reply, only the message it answers. *Risk:* it sends a second person's message
   along with the line, so `PRIVACY.md` changes and **the maintainer must decide first**. Both caches and the merging of identical lines know only the text and the
   target: the context must enter the key, or "it was him" replays the answer of another conversation. It would only serve readers who entered a DeepL key. Ranked last for these reasons.

**Kept out on purpose:** a general spelling corrector (section 1), context for every line, the channel's language for every line, Vietnamese accents, and the two
subjects the maintainer set aside on 2026-12-24, lost negations and tone or gender.

**For the bench.** Each word of a list has to be tried on ordinary sentences first, as was done for `chatSlang.ts`. Test one hypothesis per variant. Eight variants
need the Holm correction, and the first four are worth measuring before the rest.

## Not verified

- [arXiv 2603.27653](https://arxiv.org/html/2603.27653v1), found while searching for work on accents: the reading service refused it twice. Its content is unknown to us.
- [Metamorphic Robustness Testing of Google Translate](https://i.cs.hku.hk/~tse/Papers/2020s/thtranMET.html), 2020: only the abstract could be read. It reports "a lack of
  robustness" to small typos, without a figure.
- [Missing diacritics and sentiment](https://github.com/umitalbayrak/missing-diacritics-robustness), 2026, Turkish, Polish, Czech and Vietnamese among others: the page opened, but it shows no result,
  and it is about sentiment, not translation.
- Any figure for Google or DeepL on missing accents, on a wrong source language, or on the rate of invented translations: none was found, which does not prove there is none.
