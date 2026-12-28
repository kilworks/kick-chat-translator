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
| `npm run build && npx vitest run --config scripts/heavy/vitest.config.ts security` | The worker on a browser of its own: rights, messages from a tab, what leaves the device, and 100,000 random ones (`KT_N`, `KT_SEED`). |
| `npx vitest run --config scripts/heavy/vitest.config.ts network` | 100,000 random lines through the worker while every translation host fails at random (`KT_N`, `KT_SEED`). |
| `npx vitest run --config scripts/heavy/vitest.config.ts ui-fuzz` | Random input against the interface rules (`UI_N`, `UI_SEED`): lists typed, panel placement, grid arrows, interface language, translations shown as text. |
| `npx vitest run --config scripts/heavy/vitest.config.ts heavy/text/behaviors` | Eighty-one things a reader is owed by language detection and text handling, on the real pipeline. |
| `npx vitest run --config scripts/heavy/vitest.config.ts heavy/text/fuzz` | Random chat lines: nothing lost or said twice, links and names intact (`FUZZ_N`, `FUZZ_SEED`, `FUZZ_SHARD=i/n`, `FUZZ_OUT`). |
