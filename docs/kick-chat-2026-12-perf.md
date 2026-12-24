# Kick's December 2026 chat and what the extension costs on it

Measurements and fixes from 2026-12-18 and 2026-12-19, on Kick Chat Translator 3.9.1. In mid-December 2026 Kick overhauled the architecture of its chat: a message list that keeps only the visible rows in the page, a new theme and a new page layout. **3.9.2 is an emergency update that repairs what this overhaul broke for people who read chat with the extension**: the newest message was cut off at the bottom of the chat for a third to a half of the time.

In short:

- **The fault.** Kick's new list scrolls down when a message arrives, not when a message grows. A translation makes a message grow, so the newest line slid under the edge of the chat until the next message came (3.7).
- **The fix.** The extension now brings a chat that was at its bottom back to its bottom when a translation lengthens it. Time spent off the bottom: 40.5 % down to 2.7 % on a fast chat, 32.7 % down to 0.5 % on a slow one, in Chromium. In Firefox, 22.5 and 29.0 % down to 10.9 and 8.4 % on a fast chat. Somebody who scrolled back up is not moved (4.3).
- **The cost of the extension.** On the new chat it adds about 40 % to the work of Kick's own page, which is 5 % of one processor core on a very fast chat. 3.9.2 does not change that figure. It is not a regression of a recent version; it comes from how Kick's new theme is written (1.3, 3.1, 4.4).
- **Fewer "…".** The waiting mark now appears after one second instead of a quarter of a second: about ten times fewer on a fast chat (4.2).

This file records what changed on Kick's side, how the extension's cost was measured on the new chat, what was found, what was tried and did not work, what was changed, and what is still open. Every number in sections 1 to 5 was measured on a live public chat; none is an estimate unless it says so. Section 6, on emoji spam, was measured on a local copy of the chat.

## 1. What Kick changed

### 1.1 The list is now windowed

The old chat kept every message it had received as a DOM row, up to about 300 rows, and renumbered `data-index` on every row at each new message once the list was full (observed on 2026-12-03). The new chat mounts only the rows near the visible part of the list:

```
div.relative.flex.min-h-0.grow.flex-col          (chat column)
 div.contents
  div.relative.flex.flex-1.flex-col
   div.relative.shrink.grow.overflow-hidden     (--chat-row: calc(1.55 * var(--chat...)))
    div#chatroom-messages.relative.h-full.w-full.overflow-y-auto.contain-strict   (the scroller)
     div.no-scrollbar.relative                  (the sizer, about 27 children)
      div.absolute.inset-x-0.top-0[data-index]  (one row, placed by a transform)
       ...the message: button[title] (author), span.font-normal (text), div.w-full.min-w-0.shrink-0
```

On a channel at about 7 messages per second, 26 to 27 rows were mounted at any time, with consecutive `data-index` values (for example 162 to 188). Rows are absolutely positioned and moved with a transform; the sizer's height is set by the list. The scroller has `contain: strict`, so its size never depends on its content.

Consequences for an extension that writes into rows:

- A row leaves the DOM as soon as it scrolls out of the window, and a row for a message already seen is mounted again when the window moves back over it. On the new chat the element is no longer the identity of a message for its whole life, as it was on the old one: the same message can come back in a new element. The extension's per-element marks (`data-kt-tr`, the translation node) are gone from a remounted row and have to be put back.
- Every row whose height changes after Kick measured it makes the list measure again and move the rows below it.
- The list follows the newest message on its own terms (next section), and a row that grows later is not one of them.
- The selectors the extension relies on still match: on the live page `#channel-chatroom` 1, `#chatroom-messages` 1, `span.font-normal` 27/27 rows, `button[title]` 27/27, the injection target `div.w-full.min-w-0.shrink-0` 27/27, the old `div.group` 0/27.

### 1.2 How the list follows the newest message

Read in the JavaScript Kick serves (main chat chunk, 2026-12-19), then checked on the live page. The component is TanStack Virtual, inlined, with a React adapter:

- **Data.** The messages live in a store capped at 300 entries (1,500 while the reader has paused the chat). Once it is full every new message drops the oldest, so the last row always has `data-index` 299. Above 20 messages in 5 seconds, messages are queued and released in one batch every 550 ms. With the mouse over the chat they are released one per 250 ms.
- **Identity.** The React key of a row is the entry's id, not its index, and measured heights are kept by that key after the row leaves the DOM.
- **Heights.** A row not measured yet counts for 80 px (real rows are about 28 px, about 46 px with a translation under them), gap 2 px, overscan 10 rows. Each mounted row is watched by the list's own ResizeObserver. When a row changes height the list updates the total height and moves the rows below it.
- **Following.** The only code that scrolls to the newest message is an effect that depends on the messages array, the height of the scroller, the pause flag and the smooth scrolling option. A change of height of a row is not among them. The scroll position is corrected for a growing row only when that row starts above the visible area; for a visible row the total grows and the scroll position stays.
- **Pausing.** The chat counts as "at the bottom" within 10 px. A wheel movement up pauses it at once; so does a scroll event more than 10 px from the bottom while the mouse is over the list. The "Chat paused for scrolling" button then appears.

The fourth point is the source of the visible fault described in 3.7: a translation is a line added to a row after the list measured it, and nothing on Kick's side scrolls for it.

### 1.3 The theme hangs on `:has()`

The new theme is `html[data-theme="next"]`. Its stylesheet holds rules whose subject is the root or the body and whose condition looks into the page:

- `:root[data-theme="next"]:has([data-page-content])`, about 0.44 ms per evaluation in Chrome's selector statistics,
- `body:has([data-page-cover]:not([hidden]))`,
- utility rules such as `:is(.[&[data-height-move]>:not([data-activities],[data-detail],:has([data-expanded]...` generated by Tailwind.

A `:has()` rule on an ancestor makes Chrome check that ancestor again when anything below it changes. Chrome's invalidation tracking shows each chat mutation marking the whole chain from `html` and `body` down to `#chatroom-messages`, about 17 elements, as "Affected by :has()". On this page a mutation in the chat is never local: the next frame recalculates style from the root.

This is the main reason the extension costs more on the new chat than its own work suggests: each separate DOM write it makes in a row, in a task of its own, buys a style pass over the whole page in the next frame.

## 2. How it was measured

All measurements put the builds side by side on the same channel at the same time: one Chromium per build, each with its own fresh profile, signed out, opened on the same live channel within the same second, windows off screen but not occluded (`--disable-backgrounding-occluded-windows`, `--disable-features=CalculateNativeWinOcclusion`), sound muted. Each build sees the same messages, so the difference between two contexts is the extension and not the chat. A context without any extension is the control. The extensions translated for real, with their default settings (cloud engines, no key).

The channel was the fastest of five live channels tried (about 290 lines per minute at the time of the first run). Its name is not recorded here.

Tools, in `test/e2e/`:

- `perf-probe.mjs <channel> <seconds> <sample seconds> label=dir|none ... [--bas ms] [--profil s] [--out f.json]`: per sample window, Chrome's `Performance.getMetrics` deltas (ScriptDuration, TaskDuration, LayoutCount and LayoutDuration, RecalcStyleCount and RecalcStyleDuration), plus counters taken by a MutationObserver in the page: rows mounted, rows mounted again for a message already seen ("remounts") and where (top edge, bottom edge, middle of the window), how many of those already had their translation at their first frame, "…" placeholders inserted, mutation records under `body`, long tasks, and the time from a row's first mount to its translation. `--profil` adds a CPU profile with self and inclusive time per extension function; `--bas` samples the distance of the list from its bottom (it forces a layout, so it runs in a separate pass). Totals are given per 100 mounted rows, so contexts that saw a few more rows compare fairly.
- `perf-trace.mjs`: the same side-by-side setup with Chrome tracing (`disabled-by-default-blink.debug` for selector statistics, `devtools.timeline.invalidationTracking` for invalidation reasons), then the count of style recalcs and layouts, forced recalcs by caller (extension, page, frame), the most expensive selectors and the extension's share of them. With invalidation tracking on, each recalc takes several times longer, so the trace is read for proportions and causes, never for absolute times.

Noise. To know what a difference is worth, run 7 and run 9 opened each build twice at the same time. Two copies of the same build differed by 2 to 4 % in task time and about 9 % in style recalc counts on a quiet PC (run 9), and by up to 12 % in task time while the PC was encoding video (run 7). A difference smaller than that is not a result.

Two traps met on the way, for whoever runs this again:

- On a PC saturated by other work (14 video encodes, 9 cores), the extension's script started 30 to 90 s after the page, in runs 5 to 8 and in one launch on its own. On the same PC once quiet, 12 launches out of 12 started 0.3 s after the document was parsed. The cause is not settled. The samples taken before every context was translating are left out of every figure below, and the probe now waits for the script before it counts.
- A run in which the extension translates nothing looks like a success. Check the number of translated lines in each context before reading anything else: a first scroll test was thrown away for that reason.

## 3. What the extension costs on the new chat

### 3.1 3.9.1 against no extension

Per 100 mounted rows, same chat, same five minutes (run 2, 2026-12-18 late evening, about 2,070 distinct messages in each context):

| | no extension | 3.9.1 | difference |
|---|---|---|---|
| main thread task time | 1144 ms | 1496 ms | +31 % |
| style recalc time | 416 ms | 615 ms | +48 % |
| style recalcs | 459 | 502 | +9 % |
| layouts | 83 | 149 | +80 % |
| layout time | 23 ms | 44 ms | +91 % |
| script | 322 ms | 365 ms | +13 % |
| mutation records under `body` | 1349 | 1740 | +29 % |

Run 4 (2026-12-19, same channel, about 7 messages per second) gave the same picture: task time 1068 against 1527 ms (+43 %), style recalc time 389 against 628 ms (+61 %), layouts 77 against 154.

Most of the extra time is style and layout work done by the page, not the extension's own script: script grows by 43 ms per 100 rows, task time by 350 to 460 ms.

In absolute terms (run 9, quiet PC, a chat at its fastest, about 480 lines per minute when it was chosen, 240 s): the page alone kept its main thread busy for 31.5 s, with 3.9.1 for 43.1 and 44.9 s. The extension therefore costs 12 to 13 s in 240, about 5 % of one processor core.

### 3.2 It is not a regression of 3.9.1

Run 1 put 3.9.1 (non-minified build) beside 3.6.2, the build of 2026-11-22, on the same chat for 270 s. Per 100 rows: task time 1789 ms (3.9.1) against 1808 ms (3.6.2), style recalcs 692 against 658, layouts 196 against 193, script 419 against 437 ms; the control without extension was at 1370 ms of task time. Both releases pay the same price; what changed is the page they run on.

### 3.3 Our stylesheet is not the cost

Chrome's selector statistics over the traced run: the extension's selectors took 2.5 ms of 110 ms of selector matching (2.3 %). The two most expensive are the attribute selectors of the box-sizing reset, `[class^="kt-"]` and `[class*=" kt-"]`, at about 0.8 ms each. Kick's `:has()` rules dominate.

### 3.4 Where the extension's script goes

A 20 s CPU profile of 3.9.1 on the fast chat: 163 ms of self time in extension code. The largest single item was `checkVisibility()` called by `isShown()` from the body-wide MutationObserver in `src/content/observer.ts`, 74 ms; language detection about 24 ms inclusive; `onDomMessage` and the observer's `process` about 31 ms inclusive; `estOrphelin` (the check that the extension was not reloaded under the page) 3.9 ms. 3.6.2 shows the same `checkVisibility` cost (80 ms).

### 3.5 Kick mounts rows again more often with the extension

Same chat, same 2.5 minutes (run 3): Kick mounted a row again for a message it had already shown 217 times without the extension and 326 times with 3.9.1. The extra remounts are at the top edge of the window (121 against 213); the bottom edge does not change (9 against 10). In run 2 the counts were 418 and 923 over five minutes, in run 4 482 and 674.

Two warnings about that count. The probe recognises a message by its author and text, so two identical messages count as a remount; a second probe that read the list's own row keys, on another 100 s of the same chat, found a smaller gap: 96 remounts in 827 rows with 3.9.1 against 88 in 808 and 71 in 776 without (1.1 to 1.3 times). And most of the churn is Kick's: a batch of new rows enters at the 80 px estimate, the list unmounts the top rows it thinks it no longer needs, and mounts them again about 20 ms later when the real heights are known.

When a remounted row had a translation before, it had it again at its first frame in 49 of 57 cases (run 3) and 96 of 126 (run 4): the extension's memory cache puts it back before the first paint in most cases, so late reinjection is not the main cost. The remounts themselves are.

### 3.6 The "…" placeholder fires on 40 % of rows

When a line is sent for translation and no answer came back after `LOADING_DELAY_MS`, the extension appends a `span.kt-loading` holding " …" to the row, and removes it when the translation lands. With the delay at 250 ms, 3.9.1 inserted 1,187 placeholders in five minutes for 2,993 mounted rows (run 2), 1,171 for 2,943 in run 4: about 3.9 per second. Each is a DOM write from its own timer task, in a frame Kick would not have had otherwise, followed by a second write when the answer arrives.

The time from a row's first mount to its translation, measured in the page (run 4, 1,061 translated lines): 25th percentile 444 ms, median 649 ms, 75th 938 ms, 90th 1,305 ms, 95th 1,557 ms. 88 % of translated lines took longer than 250 ms, 21 % longer than 1 s. A 250 ms delay therefore marked almost every line that went to a cloud engine.

### 3.7 The newest message is cut off: the fault readers see

This is the finding that matters most, and it is not about milliseconds. With 3.9.1 on the new chat, the list is often not at its bottom: the newest message is partly or wholly under the fold, until the next message arrives.

Distance from the bottom sampled every 200 ms for 180 s, the two contexts side by side on the same channel (2026-12-19):

| | fast chat (about 7 messages/s), no extension | fast chat, 3.9.1 | slow chat (about 1 message/s), no extension | slow chat, 3.9.1 |
|---|---|---|---|---|
| samples more than 4 px off the bottom | 0.6 % | 56.2 % | 0.6 % | 26.9 % |
| 95th percentile | under 4 px | 121 px | under 4 px | 56 px |
| largest distance | 23 px | 223 px | 252 px (one sample) | 482 px |
| longest time off the bottom | 0.6 s | 2.8 s | 0.6 s | 2.0 s |

The second series (4.3) found 40.5 % and 32.7 % for 3.9.1 on two other chats, so a third to a half of the time is the honest range.

What opens the gap, at frame resolution over 100 s on the fast chat (144 openings): 125 of them have a translation landing in the same frame or the two before it; in 67 a row grows in that very frame, and in 64 of those it is the row whose translation just landed, by 23 px, one wrapped line, in 52 cases. The total height grows and the scroll position does not move. What closes it: of 79 gaps of 250 ms or more, 76 end in the frame where Kick mounts the next message. Kick's "Chat paused for scrolling" button never appeared, so nothing tells the reader that the chat is not at its latest line.

It is the rule "follow on a new message, never on a growing row" (1.2) meeting an extension whose whole job is to make rows grow a moment after they arrive. Whether the old chat did the same was not measured, and it is gone. Any extension or userscript that adds a line to a message has the same effect: a test script that appends an empty 18 px line to each row, with no extension loaded, gives 55 to 67 % of samples more than 4 px off the bottom.

## 4. What was tried

### 4.1 Gating the visibility check with a ResizeObserver: no gain

The profile pointed at `checkVisibility()` (74 of 163 ms). The body-wide observer in `observer.ts` calls `isShown(container)` at most twice a second to notice when Kick hides the list it is attached to (a channel switch leaves the old list in the page, hidden). The attempt added a ResizeObserver on the attached list and skipped the forced check while the list still had a box.

Measured side by side with 3.9.1, it changed nothing: run 2, task time 1555 against 1496 ms per 100 rows, style recalc time 638 against 615 ms; run 4, 1542 against 1527 ms and 639 against 628 ms. Both differences are inside the noise, in the wrong direction.

Why: `checkVisibility()` forces a style recalc that the page needs anyway, at the next frame, because a chat mutation already dirtied the style of the whole `:has()` chain. The profiler books the recalc to whoever forces it first. Removing the forced read moves the same work to the frame without saving it. A second check of the same kind, the twice a second test that our bar is still on screen (`src/content/index.ts`), was also still there to force it. Even with both gone the ceiling is low: the trace puts the forced checks at about 3 % of recalc time. The change was dropped, with its test.

Lesson kept for the next profile: time a profiler attributes to a forced layout or style flush is not a cost the caller can remove, unless the flush would not have happened at all. Measure task time and recalc time side by side before writing the fix.

### 4.2 Placing the "…" later: fewer frames

`LOADING_DELAY_MS` goes from 250 ms to 1 s. A line answered within a second (79 % of translated lines in run 4) gets its translation without a placeholder before it.

Run 4, per 100 rows, 3.9.1 against the same build with the 1 s delay, side by side:

| | no extension | 3.9.1 | delay 1 s |
|---|---|---|---|
| "…" inserted (total, 5 min) | 0 | 1171 | 252 |
| task time | 1068 ms | 1527 ms | 1451 ms |
| style recalcs | 427 | 562 | 514 |
| style recalc time | 389 ms | 628 ms | 587 ms |
| layouts | 77 | 154 | 134 |
| long tasks (total) | 0 | 4 | 3 |
| time to translation, median | | 649 ms | 658 ms |

The placeholders fall by 78 %. Task time falls by 5 %, recalcs by 9 %, layouts by 13 %: of the extension's overhead against the control, about a sixth of the task time, a third of the extra recalcs and a quarter of the extra layouts. Translations arrive at the same time (median 649 against 658 ms). One run; the direction matches the mechanism (fewer separate writes, fewer frames), the size of the task time change is close to the noise band.

The gain in task time was not confirmed. In run 9, with each build twice on a quiet PC, the version with both fixes does the same amount of work as 3.9.1 (4.4), while its placeholders fall from 515 and 517 to 43 and 46. What the change buys for certain is a calmer chat, not a faster one.

Price: a line whose translation takes between 250 ms and 1 s no longer shows that it is waiting. On a slow engine (MyMemory or Lingva fallbacks above 1 s) the "…" still appears, 750 ms later than before. In "translate on hover" mode the delay stays at 250 ms: the reader asked for that very line and is looking at it.

### 4.3 Keeping the chat at its bottom: the fix

Kick gives the element that holds the rows (`div.no-scrollbar`) the total height of the list. `keepAtBottom` in `src/content/observer.ts` watches that element with a ResizeObserver. When it gets taller, the extension works out how far the list was from its bottom before it grew. If it was at the bottom (2 px or less), the list is scrolled to its new bottom; otherwise nothing happens.

Why there and not elsewhere:

- *Before Kick measures the row* is not possible from an extension: the list measures a row while React mounts it, before any observer of ours runs. Tested with a script that adds the line as soon as the row appears: still 67 % of samples off the bottom.
- *Right after writing the translation* does not work either: rows are placed by a transform, so the list only gets taller once Kick has rendered again. Tested: no change.
- *After the list got taller* is the first moment when the new bottom exists. The browser calls a ResizeObserver after layout and before paint, so the reading costs nothing extra and the reader does not see the list jump.

Distance from the bottom, sampled every 200 ms, three browsers side by side, counted over the 120 s in which every context was translating (runs 6 and 8, 600 samples per context):

| | no extension | 3.9.1 | 3.9.2 |
|---|---|---|---|
| fast chat: samples more than 4 px off the bottom | 0.5 % | 40.5 % | 2.7 % |
| fast chat: longest time off the bottom | 0.4 s | 2.0 s | 0.6 s |
| slow chat: samples more than 4 px off the bottom | 0 % | 32.7 % | 0.5 % |
| slow chat: longest time off the bottom | 0 s | 2.8 s | 0.2 s |

Firefox (installed release, headless, signed out, 150 s, five browsers side by side, each version opened twice, fast chat):

| | no extension | 3.9.1 | 3.9.1, second copy | 3.9.2 | 3.9.2, second copy |
|---|---|---|---|---|---|
| samples more than 4 px off the bottom | 0.7 % | 22.5 % | 29.0 % | 10.9 % | 8.4 % |
| longest time off the bottom | 0.4 s | 1.2 s | 2.0 s | 0.6 s | 0.4 s |
| lines translated | 0 | 394 | 459 | 363 | 289 |

The fix helps there too, but leaves more behind than in Chromium. It is not the load of five browsers: 3.9.2 alone on the PC gave 9.8 % over 120 s. In 47 of the 59 samples off the bottom in that run, the list was at its bottom at its last resize or scroll. That points to the short moment between a row growing and Kick updating the height of the list, which an extension does not control; it was not proven further. A first run of one copy each was thrown away: 3.9.1 had translated 90 lines against 477 for 3.9.2.

What must not happen is a reader being pulled down while reading older messages, and the first version of this fix did it. A wheel turned up starts a smooth scroll, and for its first pixels the list still looks like it is at its bottom. If a row grew at that moment, the fix scrolled back down and cancelled the reader's gesture. One try per gesture in three browsers had shown nothing; 60 tries did. Kick protects its own list from this by ignoring the scroll position for 400 ms after a wheel turned up. The same 400 ms was not enough for us on a busy chat, where Firefox had frames of up to 790 ms, so the fix now stands aside for 2 s.

Each try: a chat at its bottom, the mouse over it, wheel up by 300 px with smooth scrolling on, distance read one second later. A failure is a reader still within 150 px of the bottom.

| failures | Firefox | Chromium |
|---|---|---|
| no extension | 0 of 60 | not run |
| 3.9.1 | 0 of 59 | 0 of 80 |
| fix without a delay (never released) | 14 of 60, then 19 of 79 | no result, that browser translated nothing |
| fix with Kick's 400 ms (never released) | 2 of 60, then 5 of 77 | 3 of 80 |
| 3.9.2, 2 s | 0 of 77 and 0 of 80 | 0 of 80 and 0 of 80 |

One of the two Chromium copies of 3.9.2 had only 10 translated lines on screen over its 80 tries, so it counts for little. The shares of time off the bottom above were measured before the 2 s were added; the delay only acts after a wheel turned up, and nobody touched the wheel in those runs.

Price: more scrolling means Kick mounts rows again more often: 420 and 462 remounts against 328 and 353 in run 9, about 30 % more. It does not show in the total work (next section).

### 4.4 What 3.9.2 costs: the same as 3.9.1

Run 9, 2026-12-19, quiet PC, 240 s, five browsers side by side, each version opened twice:

| | no extension | 3.9.1 | 3.9.1, second copy | 3.9.2 | 3.9.2, second copy |
|---|---|---|---|---|---|
| main thread task time | 31.5 s | 44.9 s | 43.1 s | 44.9 s | 44.0 s |
| style recalc time | 11.4 s | 17.7 s | 17.3 s | 18.6 s | 18.5 s |
| style recalcs | 10,009 | 13,126 | 12,030 | 13,273 | 12,221 |
| layouts | 1,879 | 3,456 | 3,443 | 3,355 | 3,340 |
| "…" inserted | 0 | 515 | 517 | 43 | 46 |
| lines translated | 0 | 609 | 607 | 604 | 610 |
| time to translation, median | | 450 ms | 454 ms | 454 ms | 440 ms |

The two versions are inside each other's noise. 3.9.2 repairs the reading; it does not make the extension lighter.

## 5. What is left

- **Where the remaining cost is.** A build that translates but never writes the result into the page still cost about half of the extension's overhead (run 5, on a loaded PC, so an order of magnitude). The other half is the insertion of translations, each in a frame of its own. Writing them together with Kick's next batch of messages would save frames, at the price of showing a translation up to 100 ms later. Not tried.
- **The "…" without touching the list of children.** An attribute and a CSS pseudo-element instead of a `span` would not wake Kick's `:has()` rules. With 45 placeholders in four minutes it is no longer worth the change.
- **Signed-in use was not measured.** Every run was signed out, so the composer, its draft preview and 7TV were not part of it.
- **Firefox keeps 8 to 11 % of its time off the bottom** on a fast chat, in moments of 0.6 s at most (4.3). The cost of the extension in main thread time was measured in Chromium only.
- **Scrolling up by touch, keyboard or scrollbar was not tested.** The 2 s delay answers the wheel and the touchpad only.
- **The late start on a saturated PC** (section 2) has no explanation yet.
- **Kick can change again.** The fix depends on `#chatroom-messages` and on the row container inside it. If either is renamed, the extension behaves as 3.9.1 did: translations keep working, the chat drifts off its bottom again.

## 6. A chat flooded with emoji (2026-12-24)

The rest of this file was measured on live chats. This part was not: the page is a local copy of the site's list and rows, the engine is faked (150 ms an answer), and the flood is generated from a seed, so that two builds read the same lines. It covers Kick and Twitch, whose code is shared. The question was whether spam costs the page more than it should, and whether it delays the real sentences lost in it.

### 6.1 How to run it again

- `npm test` runs `src/content/emojiFlood.test.ts`: how many rows are read, lines sent and nodes written for 100 lines of each flood. Exact counters, the same on every machine.
- `node test/e2e/emoji-flood.mjs` is a browser gate with the built extension. It compares each flood with real sentences only, played by the same build at the same moment, never with milliseconds written in advance.
- `node test/e2e/emoji-flood.mjs --measure A,B,C,D,E 10,50,200 before=distA after=distB --seconds 6 --repeat 2` gives the tables below, `--memory` the heap after 10,000 messages.

The floods: **A** emotes only, 1 to 50 images a line; **B** Unicode emoji only, 1 to 400 characters; **C** 80 % spam and 20 % real sentences in five languages; **D** emotes whose names are on screen first and drawn as images 40 to 300 ms later, as 7TV and BTTV do, with 20 % real sentences; **E** real sentences only.

### 6.2 What was wrong

An emoji can be several characters: a joiner, a variation selector, invisible tags, a digit under a keycap mark. `isNoise` did not strip those, so a line of such emoji read as words. It went through language detection, then to the engine, on the channel's budget: about 40 % of the lines of flood B, and half of what flood C sent.

### 6.3 What was changed, one commit each

1. **Composed emoji are noise.** Flood B sends nothing any more, flood C sends the real sentences and nothing else.
2. **The word tables are walked once a line** instead of three times. Paired over nine runs: 9.9 % less extension time on C, 9.8 % less on E, where the same build against itself gave +6.8 and +4.7 %.
3. **A late answer reads fewer rows.** When a line changed before its answer came, every row on screen was read in full to find the text. A row that does not hold the first word is passed over: 10.9 % less on D, +0.2 % for the same build against itself.

### 6.4 Before and after

Chromium, headless, a 4 core cloud machine, 6 s a cell, a new browser each time, three builds side by side, mean of two runs with different lines. The second figure is the same build as the first, opened beside it: their difference is the noise.

Kick. At 200 messages a second its list only ever mounts about 300 of the 1,200 lines, so the extension sees no more than those.

| flood, msg/s | extension script ms: master / same build again / after | main thread ms | writes | lines sent to the engine | sentences translated | median delay ms | 95 % delay ms |
|---|---|---|---|---|---|---|---|
| A 10 | 11 / 10 / 9 | 288 / 306 / 306 | 0 / 0 / 0 | 0 / 0 / 0 | none |  |  |
| A 50 | 14 / 13 / 16 | 660 / 644 / 671 | 0 / 0 / 0 | 0 / 0 / 0 | none |  |  |
| A 200 | 16 / 15 / 16 | 722 / 692 / 692 | 0 / 0 / 0 | 0 / 0 / 0 | none |  |  |
| B 10 | 106 / 103 / 15 | 331 / 334 / 164 | 154 / 154 / 120 | 27 / 27 / 0 | none |  |  |
| B 50 | 210 / 206 / 29 | 564 / 559 / 266 | 756 / 756 / 588 | 114 / 114 / 0 | none |  |  |
| B 200 | 215 / 209 / 24 | 625 / 616 / 311 | 766 / 766 / 596 | 113 / 113 / 0 | none |  |  |
| C 10 | 105 / 101 / 39 | 378 / 361 / 279 | 97 / 97 / 81 | 26 / 26 / 12 | 24 of 24 / 24 of 24 / 24 of 24 | 208 / 206 / 207 | 250 / 245 / 228 |
| C 50 | 182 / 193 / 93 | 776 / 795 / 653 | 465 / 465 / 403 | 105 / 105 / 60 | 120 of 120 / 120 of 120 / 120 of 120 | 265 / 266 / 212 | 360 / 365 / 353 |
| C 200 | 206 / 214 / 93 | 828 / 880 / 690 | 518 / 509 / 434 | 116 / 114 / 58 | 119 of 119 / 116 of 116 / 116 of 116 | 305 / 303 / 214 | 364 / 368 / 231 |
| D 10 | 84 / 83 / 71 | 744 / 726 / 695 | 212 / 212 / 212 | 17 / 17 / 17 | 24 of 24 / 24 of 24 / 24 of 24 | 212 / 209 / 209 | 350 / 349 / 352 |
| D 50 | 211 / 213 / 187 | 1421 / 1437 / 1415 | 1001 / 999 / 997 | 82 / 82 / 82 | 117 of 120 / 117 of 120 / 117 of 120 | 219 / 216 / 214 | 487 / 455 / 496 |
| D 200 | 238 / 216 / 216 | 1681 / 1604 / 1597 | 1006 / 1008 / 1006 | 78 / 78 / 78 | 114 of 116 / 114 of 116 / 114 of 116 | 223 / 215 / 217 | 511 / 422 / 426 |
| E 10 | 130 / 133 / 116 | 357 / 348 / 348 | 180 / 180 / 180 | 60 / 60 / 60 | 120 of 120 / 120 of 120 / 120 of 120 | 207 / 207 / 208 | 344 / 344 / 342 |
| E 50 | 263 / 254 / 224 | 603 / 611 / 569 | 882 / 882 / 882 | 294 / 294 / 294 | 588 of 588 / 588 of 588 / 588 of 588 | 356 / 358 / 355 | 480 / 480 / 480 |
| E 200 | 318 / 290 / 270 | 724 / 707 / 689 | 894 / 894 / 894 | 298 / 298 / 298 | 596 of 596 / 596 of 596 / 596 of 596 | 363 / 360 / 364 | 486 / 486 / 490 |

Twitch. The local list keeps 150 rows, an assumption: the real number was not checked.

| flood, msg/s | extension script ms: master / same build again / after | main thread ms | writes | lines sent to the engine | sentences translated | median delay ms | 95 % delay ms |
|---|---|---|---|---|---|---|---|
| A 10 | 19 / 26 / 22 | 718 / 782 / 740 | 0 / 0 / 0 | 0 / 0 / 0 | none |  |  |
| A 50 | 68 / 64 / 64 | 5103 / 5077 / 5105 | 0 / 0 / 0 | 0 / 0 / 0 | none |  |  |
| A 200 | 94 / 86 / 88 | 6309 / 6286 / 6234 | 0 / 0 / 0 | 0 / 0 / 0 | none |  |  |
| B 10 | 129 / 128 / 34 | 508 / 501 / 350 | 154 / 154 / 120 | 27 / 27 / 0 | none |  |  |
| B 50 | 370 / 369 / 110 | 2220 / 2230 / 1570 | 772 / 772 / 600 | 116 / 116 / 0 | none |  |  |
| B 200 | 1132 / 1150 / 310 | 5122 / 5166 / 3988 | 3066 / 3066 / 2400 | 451 / 451 / 0 | none |  |  |
| C 10 | 111 / 112 / 48 | 667 / 659 / 554 | 97 / 97 / 81 | 26 / 26 / 12 | 24 of 24 / 24 of 24 / 24 of 24 | 208 / 207 / 207 | 224 / 223 / 224 |
| C 50 | 375 / 382 / 208 | 4692 / 4634 / 4518 | 473 / 473 / 410 | 106 / 106 / 60 | 120 of 120 / 120 of 120 / 120 of 120 | 240 / 224 / 220 | 406 / 400 / 360 |
| C 200 | 980 / 979 / 457 | 6237 / 6247 / 6163 | 2036 / 2036 / 1741 | 451 / 451 / 240 | 480 of 480 / 480 of 480 / 480 of 480 | 342 / 357 / 311 | 510 / 528 / 453 |
| D 10 | 87 / 86 / 73 | 878 / 863 / 863 | 154 / 154 / 154 | 17 / 17 / 17 | 24 of 24 / 24 of 24 / 24 of 24 | 209 / 207 / 206 | 351 / 352 / 350 |
| D 50 | 445 / 435 / 388 | 5229 / 5190 / 5210 | 753 / 754 / 751 | 82 / 82 / 83 | 120 of 120 / 120 of 120 / 120 of 120 | 264 / 249 / 258 | 557 / 519 / 550 |
| D 200 | 1354 / 1449 / 1119 | 6498 / 6537 / 6465 | 2886 / 2870 / 2890 | 325 / 326 / 325 | 439 of 480 / 426 of 480 / 443 of 480 | 445 / 484 / 450 | 696 / 710 / 723 |
| E 10 | 172 / 155 / 157 | 604 / 583 / 589 | 180 / 180 / 180 | 60 / 60 / 60 | 120 of 120 / 120 of 120 / 120 of 120 | 203 / 203 / 203 | 339 / 338 / 339 |
| E 50 | 524 / 531 / 459 | 2813 / 2810 / 2715 | 900 / 900 / 900 | 300 / 300 / 300 | 600 of 600 / 600 of 600 / 600 of 600 | 260 / 263 / 259 | 441 / 442 / 434 |
| E 200 | 1817 / 1625 / 1471 | 5911 / 5934 / 5910 | 3268 / 3270 / 3271 | 894 / 895 / 896 | 1788 of 2400 / 1790 of 2400 / 1791 of 2400 | 320 / 316 / 314 | 431 / 434 / 425 |

One minute of C at 50 messages a second, master then after: on Kick 1,548 and 807 ms of extension script, 1,034 and 588 lines sent for 588 sentences, median delay 359 and 352 ms, 95 % within 370 and 378 ms. On Twitch 2,346 and 1,369 ms, 1,053 and 600 lines for 600 sentences, 286 and 281 ms, 380 and 382 ms.

Memory after 10,000 lines of C at 200 a second, garbage collected: 15.2 MB (15.1 for the second copy) down to 12.6 on Kick, 6.6 (6.6) down to 4.3 on Twitch.

What this says: emoji spam costs about 70 to 90 % less, a mixed chat about half as much, and late emotes 10 to 20 % less on Twitch, while on Kick that gain is close to the noise. Emote images (A) never cost anything worth saving, and nothing changed there. The real sentences are no slower: a little faster when the chat is very fast, the same over a full minute.

### 6.5 What gave nothing

- **Not reading emote lines again at every change of the page.** Suspected first, and wrong: such a line costs 0.05 to 0.2 ms in all. Nothing was changed.
- **One look per redrawn row instead of one per emote drawn in it** (`observer.ts`): 6.3 % slower on D, within the noise. Dropped.
- **One row read less when a line arrives** (`pipeline.ts`): within the noise. Dropped.

### 6.6 What was not measured

- The real sites, and the real 7TV, BTTV and FrankerFaceZ extensions: D imitates what they draw, not what they run.
- Firefox, and signed-in use.
- On Twitch at 200 messages a second, about one real sentence in ten of D gets no translation before the line leaves the page, with or without these changes, on this machine.
- The memory of the page without the extension did not compare cleanly with the page that has it, so only the two builds are compared.
