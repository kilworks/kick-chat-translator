# Security policy

## Supported versions

Only the latest version published on the Chrome Web Store and addons.mozilla.org gets fixes. Both stores update installs on their own.

## Reporting a vulnerability

Please report it privately through GitHub: [open a security advisory](https://github.com/kilworks/kick-chat-translator/security/advisories/new). Don't open a public issue for it.

You'll get a first answer within 7 days. Once a fix ships, the advisory is published with credit to you, unless you'd rather stay anonymous.

## How changes reach master

Nobody pushes to `master` directly: every change goes through a pull request, which can only merge once the CI jobs `typecheck + lint + test` and `build (chrome + firefox)` pass on a branch that is up to date. A repository ruleset also blocks force pushes and branch deletion, asks for two approvals and a review from the code owners (`.github/CODEOWNERS`), and drops approvals when new commits land. The project has a single maintainer, so the maintainer merges their own green pull requests through the ruleset's admin bypass; the CI requirement still applies to them.

Release zips carry signed build provenance: `gh attestation verify <zip> -R kilworks/kick-chat-translator` proves a zip was built by the release workflow from its tag.
