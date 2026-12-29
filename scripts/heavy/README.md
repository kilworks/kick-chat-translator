# Long tests of settings, storage and updates

Run by hand, not by CI. `npm ci` first; the upgrade test needs the tags (`git fetch --tags`).

| Command | What it does |
| --- | --- |
| `node scripts/heavy/upgrade.mjs [rounds] [seed]` | Each published version writes random choices, this tree reads them. |
| `node scripts/heavy/fuzz-storage.mjs [n] [seed]` | Damages every stored record at random. |
| `node scripts/heavy/pairwise.mjs` | Every value of every setting with every value of every other one. |
| `npx vitest run --config scripts/heavy/vitest.config.ts settings-pipeline` | Random lines under random settings (`HEAVY_LINES`, `HEAVY_SEED`). |
| `node scripts/heavy/mutate.mjs <work dir> <file> <tests>` | Mutation testing of one file. |
| `npx vitest run --config scripts/heavy/vitest.config.ts endurance` | Hours of fast chat on a simulated clock over the real page script and worker (`ENDURANCE_LINES`, `ENDURANCE_SEED`). |
| `npx vitest run --config scripts/heavy/vitest.config.ts heavy/fast` | A fast Japanese chat with the settings of a new install: lines gone before their translation, and the wait of the others (`FAST_RATES`, `FAST_MINUTES`, `FAST_WINDOW`, `FAST_TROUBLE`). From 20 lines a second a few are gone within the time one answer takes, which is counted and not judged; it fails when our own budget refuses a line, which it does on purpose past 800 lines a minute (30 a second). |
| `npm run build && npx vitest run --config scripts/heavy/vitest.config.ts security` | The worker on a browser of its own: rights, messages from a tab, what leaves the device, and 100,000 random ones (`KT_N`, `KT_SEED`). |
| `npx vitest run --config scripts/heavy/vitest.config.ts network` | 100,000 random lines through the worker while every translation host fails at random (`KT_N`, `KT_SEED`). |
| `npx vitest run --config scripts/heavy/vitest.config.ts ui-fuzz` | Random input against the interface rules (`UI_N`, `UI_SEED`): lists typed, panel placement, grid arrows, interface language, translations shown as text. |
| `npx vitest run --config scripts/heavy/vitest.config.ts heavy/text/behaviors` | Eighty-one things a reader is owed by language detection and text handling, on the real pipeline. |
| `npx vitest run --config scripts/heavy/vitest.config.ts heavy/text/fuzz` | Random chat lines: nothing lost or said twice, links and names intact (`FUZZ_N`, `FUZZ_SEED`, `FUZZ_SHARD=i/n`, `FUZZ_OUT`). |
| `npx vitest run --config scripts/heavy/vitest.config.ts heavy/reading/behaviors` | Seventy-six things a reader is owed by the reading of the chat (lines, repeats, replies, emotes, deletions, replay, popout, channel change), over the real page script. |
| `node scripts/heavy/reading/witness.mjs` | Breaks the sources one thing at a time and lists the checks above that nothing turned red (about half an hour; puts every file back). |
| `npx vitest run --config scripts/heavy/vitest.config.ts heavy/reading/fuzz` | Random life of a chat: lines, reused rows, deletions, hidden tabs, channel changes, settings (`READING_N`, `READING_SEED`; 100,000 messages take half an hour and about 3 GB). |
| `npx vitest run --config scripts/heavy/vitest.config.ts heavy/compose/behaviors heavy/compose/panel` | A hundred and twelve things the person writing in a chat is owed, on the real controller and panel. |
| `npx vitest run --config scripts/heavy/vitest.config.ts heavy/compose/fuzz heavy/compose/sequences --silent=false` | Random messages, then random typing, keys, pastes and channel changes (`KT_N`, `KT_RUNS`, `KT_SEED`). Nothing is sent. |
| `node scripts/heavy/compose/live.mjs <kick\|twitch> <chrome\|firefox>` | The writing side on real live channels, signed out, with real translations. Sending is cut off; `EXT`, `OUT`, `TOOLS`, `FIREFOX` are said at the top of the file. |
