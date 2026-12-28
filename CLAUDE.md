# Kick Chat Translator

## Rule 1: never reinvent the wheel

Before creating anything (feature, tool, script, word list, dataset, visual), look for a project that already does it.

1. Prefer a complete, maintained project whose licence lets us modify it, and adapt it. Then a library or a dataset. Write from scratch last.
2. Look in our own repositories, GitHub, npm or PyPI, Hugging Face and published research, with several wordings. Read the licence, and read code before running it.
3. Say in the pull request what was reused, or which projects were checked and why none fits.

A fix of a few lines in existing code is exempt.

A browser extension (Manifest V3, Chrome and Firefox) that translates Kick chat live, in the page. Preact, Tailwind 4, TypeScript, Vite, Vitest.

Read before deciding anything: [docs/PRODUCT.md](docs/PRODUCT.md) (what it is for, what it refuses), [docs/DESIGN.md](docs/DESIGN.md) (how it looks), [SECURITY.md](SECURITY.md) and [PRIVACY.md](PRIVACY.md) (what may leave the browser). The code map is at the end of [README.md](README.md).

## Work

- Branch from `origin/master`, one pull request per fix, imperative English title. Nobody pushes to `master`.
- Before a push: `npm run release:check` (typecheck, lint, tests, build), exit code 0. A test file passing alone proves nothing about the others.
- A fix comes with a test that failed before it. Before changing a behavior, search the tests for it: a test that states it is a decision.
- The browser gates (`test/e2e/run-gates.mjs`) need Playwright outside the project, through `UX_KIT`. CI runs them on every pull request; use CI when they cannot run locally.
- Review the diff with `/code-review medium` before calling a pull request ready, and fix what is real.
- Check that the README still tells the truth about what changed.
- `node test/e2e/kick-drift.mjs` checks the selectors on live Kick channels, signed out. It runs daily in CI (`kick-dom.yml`); a red run is the first thing to look at when the chat "broke by itself".

## Shared files

Every path in `sister.txt` is byte for byte identical in `twitch-chat-translator`. Change it in both, on the same branch name, or the Sister check fails. Platform differences live in `src/content/selectors.ts`, `src/shared/bots.ts` and `src/content/platform.ts`.

## Never without the maintainer's written word

A tag, a release, a store upload or listing change, any file under `store/chrome/description/`, the license (MIT), a merge into `master`.

## Writing

No streamer or channel name in code, tests, docs or pull requests. No em dash or en dash. New interface strings go through `node scripts/i18n-add.mjs "English text"`, which fills every catalog, then get reviewed.
