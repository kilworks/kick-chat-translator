# Lines typed without their letters

Greek and Bulgarian typed in Latin letters, Hungarian and Czech typed without accents: the engine gets the line as it is
written ("den katalava tipota" leaves as "δεν κατάλαβα τίποτα"), and the message on screen stays as typed. The code is
`src/content/nativeSpelling.ts`, called by `pipeline.ts` alone. Language detection (`langDetect.ts`) is not involved.

## What was measured

On real chat lines of a test set read once, sent to Google before and after, scored by two blind judges (penalty points a
line, lower is better), on 2026-12-26. The lines stay out of the repository.

| Language | Lines | Before | After | Better | Worse | |
|---|---|---|---|---|---|---|
| Greek | 101 | 10.05 | 4.45 | 86 | 6 | shipped |
| Bulgarian | 72 | 9.93 | 3.55 | 64 | 5 | shipped |
| Hungarian | 150 | 3.96 | 2.74 | 63 | 17 | shipped |
| Czech | 150 | 3.60 | 1.94 | 52 | 15 | shipped |
| French | 150 | 2.52 | 2.40 | 14 | 14 | refused |

These numbers were read with the frequency lists of the prototype. The extension uses the public lists below with the same
rules, and has not been judged again with them.

## The gate

- A proof is a word at least 20 times more frequent in the language than in any other of the lists (55 or so, those
  written without spaces aside), among the 4,000 most frequent (5,000 for Greek and
  Bulgarian, where each way to type a word counts). Two different ones are needed in the line.
- Greek and Bulgarian: 60 % of the words of the line must be ones the table can write. A word ten times more frequent in
  English than the written one stays as typed.
- Hungarian and Czech: more than half of the words must be words of the language, else an English line that quotes two of them
  ("he always says nem tudom but he is the best") left as Hungarian. Counted as such: the proofs, the words the table
  writes, and the other ones among the 10,000 most frequent, unless English says them more. A word said twice counts once, and "lol" or "gg" not at all. On the lines of the test this
  loses 1 Hungarian line of 83 and 1 Czech one of 50.
- Hungarian and Czech: a word ten times more frequent in English than the accented one stays as typed ("not", "also"). So does
  "all", even where it was "áll".
- Bulgarian: a word in й that Russian or Ukrainian chat types the same way ("davay", "moy") is no proof.
- Hungarian and Czech: a word stays bare when the bare form is a word too, unless ten times rarer, and when chat types it
  bare on purpose (`MEANT_BARE` in `scripts/spelling/build.ts`).
- The words of games and streams (`GAME_WORDS`, same file) stay as typed: "level" was a Hungarian letter, "mic" a Czech ball. Added after
  the measure.
- Greek "dn" and "mn" are written "δεν" and "μην" once the line is proved Greek without them, and only before a word the table
  writes. "mn" after a number, in digits or in words, counts minutes or millions and stays. So do both after "o", "oi", "ton", "twn"
  and "ta", where they are a noun or a name. Not judged on real lines yet.
- A line that holds a letter of its alphabet, or an accent, is not rewritten: what its author left bare, they meant so.
- Links, names, the game, commands, tags, files and words with a capital inside stay as typed.
- When the service hands the line back, even once its stretched letters are out, written out or in Latin letters again, the reader sees the message alone.
- Not for a reader of the language: that line is read as it was before.

The proofs also name the language, for the engine and for the reader's lists. A Hungarian line that has its accents gets
this part alone: "nem értem ennek a kártyajátéknak a szabályait" was announced as French.

On the prototype's tuning set the gate took a line of another language 4 times in 362,237 for Greek, 48 in 363,555 for
Bulgarian, 0 in 359,093 for Hungarian and 74 in 362,123 for Czech, nearly all Czech typed in a channel labelled Slovak. On the
corpora of this repository, with the lists shipped: 0 of 9,368 forms of 6,280 lines (`nativeSpelling.test.ts`). With two
proofs put in front of each of the 76 English lines of six words or more, 2 are taken in 304 tries.

## The tables

`public/spelling/*.txt`, about 20,000 words for Greek and Bulgarian and 10,700 for the two others, built by
`scripts/spelling/build.ts` from [FrequencyWords](https://github.com/hermitdave/FrequencyWords). **Their licence is CC BY-SA 4.0**,
not the one of the repository: `public/spelling/LICENSE.txt` says so in the package. `src/content/spellingWake.ts` comes
from them and has the same licence.

They weigh 969 KB, 336 KB in the package, and 6 KB (gzip) of code and short lists in `content.js`. A tab loads a table when a line
holds one of its 300 most frequent proofs, or when the channel is in that language; the first line already gets it, unless the worker takes
more than 1.5 s. Reading a
table takes 10 to 45 ms, once. After that a line costs about 0.01 ms, 0.04 ms when it is rewritten (Node 22, median).

## Known limits

- Until a table is loaded, a line whose proofs are all rarer words leaves as typed: about one in eight of those the gate would take.
- Macedonian in Latin letters shares most of its words with Bulgarian and may be written as Bulgarian. A Russian line may too, if it holds two
  words that Bulgarian writes alike; none in the corpora does.
- A word missing from the table stays as typed in the middle of the line.
