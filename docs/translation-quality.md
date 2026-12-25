# How a change to translations is judged

Written before any measurement. This page says what counts as better, on which lines, and when a change is
adopted. The tool is in `scripts/quality/`. It runs by hand, outside the extension, and nothing of it reaches `dist/`.

No result is on this page yet.

## The rule

Two versions of the same line are compared: **A**, what the extension does today, and **B**, the same with one named
change (`scripts/quality/variants.ts`). B is adopted only if, on the test set, **all** of this is true:

1. The whole 95 % interval of the difference B minus A, in penalty points per line, is below zero.
2. The lines made worse are at most one third of the lines made better.
3. When several variants were read on the same test set, the p-value is still below 0.05 after Holm's correction for
   all of them, the ones that failed included.
4. The judges passed their controls (below), the lines come from at least 30 channels, and at most one line in a
   hundred was left out for want of an answer.

Anything else is "not adopted". There is no "almost".

**This rule does not change once a test set has been read.** Not the penalties, not the thresholds, not the list of
variants, not the lines left out. A reason to change it, found while reading results, is written here for the next
test set, made of channels nobody has read, and never applied to the one that gave the idea. A rule of the extension
that fails here is narrowed, never removed.

## Two sets of channels

Channels are split in two by a hash of their name, fixed in the code, so nobody picks which goes where and adding
channels later moves none.

- **tune**: read as often as needed. Variants are written, compared and dropped here. A good result here is a reason
  to go on, never a reason to adopt.
- **test**: channels that `tune` does not contain. Read **once**, with the list of variants decided before. The tool
  keeps the channels and the report of every reading in `~/.kct-quality/test-readings.json`. A run that holds one
  of those channels again, from any file, gets the old report back.

A test set that was read is spent: the next question needs channels captured since.

## What goes in

One JSON object per line, in a file **outside the repository**:

```json
{"id": "1", "cluster": "c017", "lang": "es", "text": "que buena jugada"}
```

- `id`: unique in the file.
- `cluster`: the channel, under a name that says nothing about it. The same channel keeps its name from one capture to
  the next, and no other channel takes it.
- `lang`: the language the channel declares, as the site gives it to the extension. If it is instead the language
  someone found for that line, pass `--lang-is line`: the extension would not know it, so the bench keeps it out.
- `text`: the message as typed. Kick's own `[emote:1:name]` tokens may stay.

Lines of a channel stay in the order they were written: the extension learns from them which language a channel writes.

Chat lines belong to other people. The repository is public: no real line, name or channel goes in it, in a test, in
a pull request or in an example. The tool refuses to read or write inside this repository, or in any
other folder under git.

## The steps

```bash
Q="node scripts/quality/bench.mjs"
$Q variants
$Q words       --input ~/bench/chat.jsonl --target en --set tune
$Q prepare     --input ~/bench/chat.jsonl --out ~/bench/tune-1 --variant flatten-stretched --variant channel-language --target fr --set tune --max-lines 2000 --seed 1
$Q translate   --run ~/bench/tune-1 --cache ~/bench/google.jsonl --delay 4000 --batch 20
$Q judge-items --run ~/bench/tune-1 --seed 1
$Q score       --run ~/bench/tune-1
```

`--variant` can be given several times, or once as `all`. The chat is read once for all of them, and each gets its folder in
`--out`. Preparing again in the same folder replaces the list: the other steps follow the last one
(`variants.json`). For them, `--run` is that whole folder, or the folder of one variant. A variant that changed too few
lines to be judged stays in the score, not adopted: dropping it once seen would make the others look better than they are.

**words** is optional. For each abbreviation of `scripts/quality/abbreviations.ts`, it counts the lines that hold it, and how many were
spelled out, left as typed, sent with no language, sent as another language, or not sent. It prints counts only, never a line.

**prepare** sends every line through the extension's own code, twice, and asks no service. That is the real
`TranslationPipeline` and the real service client, not a copy: abbreviations, slang, capitals, names and links kept,
romaji, source language. A line is kept when A and B would ask for a different text or a different source language.
All the others are counted, because a line asked the same way gets the same answer. Past `--max-lines` for a
variant, its lines are drawn at random, with the seed, the same ones for variants that change the same lines.

**translate** asks Google for the kept lines, one request at a time, waiting `--delay` milliseconds between two. A
request holds up to `--batch` lines, all of the same source language, through the extension's own grouped request
(`translate_a/t`), which translates and detects each line apart. A line two variants need is asked once. Every
answer goes to the cache file at once, so a run that stops goes on where it was. It stops dead at the first refusal
(429, or the page Google shows instead of an answer) without a second try. The extension's second questions, such as
a stretched word asked again flat, are asked too: what is compared is what the reader would see.

**judge-items** writes `items.jsonl` for the judges and `key.json`, which says which side is which. Judges never get
the key.

**score** reads every file of `judgments/`, one per judge, and writes the report. On the test set, give it every run at
once, one `--run` each: all the variants and all the languages read into. There is no second reading.

## Judging

Each item shows the original, then two versions, `x` and `y`, in an order drawn at random with a seed. `null` means
the reader sees the original alone. The judge does not know which one is today's, what the variant is, or that some
items are controls. Every error is written down with its weight, after MQM:

| Severity | Points | Meaning |
| --- | --- | --- |
| minor | 1 | reads oddly, the meaning is there |
| major | 5 | part of the meaning is lost or wrong, or the line needed a translation and has none |
| critical | 10 | says something else, the opposite, or something offensive that was not said |

A judge writes one line per item, zeros left out, in a file of the run's `judgments/` folder, such as
`judgments/one.jsonl`:

```json
{"item": "i0001", "x": {"major": 1}, "y": {"minor": 2}}
```

Two judges work apart, on the same items. The difference of a line is the mean of theirs.

### The controls

Hidden among the items, one for ten real ones of each kind and never fewer than 10:

- **damaged**: the same translation on both sides, one of them spoiled on purpose (another line's translation, half of
  the words cut, or left in the original language). The judge must give the spoiled side more points.
- **same**: the same text on both sides. The judge must give both the same points.

A judge who misses more than one control in ten, of either kind, is not read, and the run has no verdict. The controls
never count in the result.

## The numbers

- **Difference**: penalty of B minus penalty of A, per line asked differently. Below zero, B is better. A line shown
  the same by both counts as zero.
- **Interval**: 95 %, by bootstrap over **channels**, 10,000 draws. The lines of one channel look alike, so drawing
  lines one by one would take one channel's luck for a gain.
- **Over the whole chat**: the same difference spread over every line the extension read, changed or not.
- **Per 1,000 read**: the same, turned around so that above zero is better: how many lines of 1,000 are asked differently, and how many
  penalty points that saves. With several runs, the report ends with the variants in that order. A great effect on ten lines comes after
  a small one on thousands. It ranks what to try next and is not part of the rule.
- **Better, worse, unchanged**: how many lines, in all and for each language.
- **Agreement**: how often both judges prefer the same side, and Cohen's kappa, which takes chance out. Reported,
  not part of the rule.

The arithmetic is proved by simulation in `scripts/quality/stats.test.ts` (run by `npm test`): with no real effect, a false gain comes out
in about 5 % of runs at most; a known effect is found, at its size; and drawing lines instead of channels is shown to
fail on the same data. Below 30 channels the interval is too narrow (at 10, up to 8.5 % false gains), hence the
minimum.

## What the bench does not see

- **Who writes.** The input has no author, so a chatter's name typed without its `@`, and the game being played, are
  not kept as typed here. Neither are repeats by one author skipped.
- **The browser's own language detector.** Chrome and Firefox have one, Node and Brave do not. The bench reads like Brave.
- **The model on the device, and the other services.** Only Google is asked.
- **Mixed groups.** On a fast chat the extension also groups lines of different languages, and then announces none.
  Here a group always shares its source language, so an announced language always reaches the service.
