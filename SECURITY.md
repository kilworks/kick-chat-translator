# Security policy

## Supported versions

Only the latest version published on the Chrome Web Store and addons.mozilla.org gets fixes. Both stores update installs on their own.

## Reporting a vulnerability

Please report it privately through GitHub: [open a security advisory](https://github.com/kilworks/kick-chat-translator/security/advisories/new). Don't open a public issue for it.

You'll get a first answer within 7 days. Once a fix ships, the advisory is published with credit to you, unless you'd rather stay anonymous.

## Threat model

What the extension protects, and from whom. What leaves the browser is in [PRIVACY.md](PRIVACY.md) and is not repeated here. The first four rows are checked by `scripts/heavy/security/` and `scripts/heavy/ui-fuzz.heavy.ts`, run by hand.

| Protected | From | By |
| --- | --- | --- |
| The DeepL key, the MyMemory email, a Lingva address | the content script running in kick.com pages, and a shared settings export | never sent to a tab, not writable from one, left out of exports |
| The reader's settings | a message from a tab | a tab writes only what the chat bar and the writing preview need; anything else is refused |
| The background worker | web pages and other extensions | no `externally_connectable` and no listener for outside messages |
| The page being read | text written by strangers, in the chat or answered by a translation service | drawn as text, never as markup |
| What the reader says | the extension speaking for them | a translation is inserted or copied, the reader sends it |

On Chrome and Edge the browser also closes extension storage to the content script. Firefox has no such control: there the message checks above are what stands.

Out of scope:

- What a translation service does with the text it receives: its own policy applies.
- Whether a translation is correct.
- Hiding from Kick what the extension draws: translations are part of the page, and the page can read them.
- The browser's own sync, which copies preferences (never the key or the email) to the reader's other devices.

## How changes reach master

Nobody pushes to `master` directly: every change goes through a pull request, which can only merge once the CI jobs `typecheck + lint + test` and `build (chrome + firefox)` pass on a branch that is up to date. A repository ruleset also blocks force pushes and branch deletion, asks for two approvals and a review from the code owners (`.github/CODEOWNERS`), and drops approvals when new commits land. The project has a single maintainer, so the maintainer merges their own green pull requests through the ruleset's admin bypass; the CI requirement still applies to them.

Release zips carry signed build provenance: `gh attestation verify <zip> -R kilworks/kick-chat-translator` proves a zip was built by the release workflow from its tag.
