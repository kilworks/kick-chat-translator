---
name: verify
description: Prove that a change works in the built extension, on a real Kick chat, signed out and sending nothing to it, then try to break it. Use before calling a change done, or when asked whether something really works.
---

# Verify a change

Unit tests prove the code. This proves the extension a reader installs.

## Setup, once

```bash
npm ci
mkdir -p ../uxkit && cp .github/uxkit/package*.json ../uxkit/ && npm ci --prefix ../uxkit
../uxkit/node_modules/.bin/playwright install --with-deps chromium
export UX_KIT="$PWD/../uxkit"
```

A sandbox that already ships Playwright and Chromium and cannot download: make `UX_KIT` a folder whose `node_modules` links to `$(npm root -g)`. CI's pinned version stays the reference.

## 1. Real chat

```bash
npm run build && node test/e2e/verify-live.mjs
```

It loads `dist/`, draws a live channel, reads it in Japanese (`--target` to change), then switches off and on, reloads, narrows the window, changes channel and refuses the engines. It types nothing: no account, no message. It prints counts only.

- Exit 1: a step failed. Exit 2: nothing measured, say so, never call it a pass.
- Chat lines do go to the translation engine, as for any reader.
- The first translations can be few: read the `reasons` before suspecting a bug.
- If the chat is not read at all, run `node test/e2e/kick-drift.mjs` before blaming your change: red there too means Kick changed its page.

## 2. The change itself

The script holds what every build owes. Show your change separately:

1. Write the check that names it (a unit test, or a gate in `test/e2e`), and see it fail on `origin/master`.
2. See it pass, then run the gates near it: `node test/e2e/run-gates.mjs --headless --only <names>` (`--list` names them).
3. If it shows on screen, look at it on the real chat (`--headed`, or a screenshot kept in your scratch folder: it holds usernames, never commit or post it).

## 3. Try to break it

Pick what your change touches:

```bash
npx vitest run --config scripts/heavy/vitest.config.ts heavy/reading/behaviors   # lines, reused rows, deletions, channel changes
npx vitest run --config scripts/heavy/vitest.config.ts heavy/text/behaviors      # detection and text handling
node scripts/heavy/upgrade.mjs                                                  # settings written by published versions (git fetch --tags)
node test/e2e/kick-drift.mjs              # do the selectors still match live Kick?
```

`scripts/heavy/README.md` lists the rest (storage damage, network failures, security, endurance). A witness proves a harness can fail: `KT_EXT=<a copy of dist with its content script emptied> node test/e2e/verify-live.mjs` must exit 1.

## Report

Say what ran, the counts, what was not measured. A skipped or unmeasured step is not a pass. Channel names, usernames and chat lines stay out of reports, commits and pull requests; older `live-*.mjs` harnesses print some, so do not paste their output.
