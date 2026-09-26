---
name: publish-stores
description: Publish a tagged release to the Chrome Web Store and addons.mozilla.org without a browser, through both stores' APIs (package, source archive, release notes and listing in every locale), with the AMO browser walk kept as a fallback. Use when the user asks to upload, publish or ship a version to the stores, or to update the store listings.
---

# Publishing to the stores

Every step below was run for 2.12.1 and 2.12.2 and is the path that worked. The dead ends are listed at the end so they are not tried again.

## The whole release, autonomous

Once the one-time setup of both keys is done (sections 1 and 2), a tagged version ships with these commands and nothing else. `X.Y.Z` is `package.json`'s version; `$P` a scratchpad folder.

```bash
node .claude/skills/publish-stores/payloads.mjs $P                       # texts, refused if a dash or lost accents
node .claude/skills/publish-stores/cws.mjs upload release/kick-chat-translator-X.Y.Z-chromium.zip
node .claude/skills/publish-stores/amo.mjs release release/kick-chat-translator-X.Y.Z-firefox.zip release/kick-chat-translator-X.Y.Z-source.zip $P/amo-notes.json
node .claude/skills/publish-stores/amo.mjs listing $P/amo-listing.json
node .claude/skills/publish-stores/cws.mjs publish                       # after the Chrome listing, see below
node .claude/skills/publish-stores/amo.mjs status
```

Preconditions are section 0. The Chrome listing is the one part no API reaches: when a `## Description (XX)` changed, the user pastes `$P/cws-description-XX.txt` per language in the dashboard between `upload` and `publish` (publishing submits the listing with the package). The dashboard only offers a listing language for a `_locales` directory the package ships, spelled the way Chrome spells it (`pt_BR`, `zh_CN`; bare `pt` and `zh` are ignored), which `src/shared/locales.test.ts` enforces.

Both clients have a self-test against a fake store; run them after touching either:

```bash
node .claude/skills/publish-stores/cws-selftest.mjs && node .claude/skills/publish-stores/amo-selftest.mjs
```

## 0. Before any upload

1. The version is committed, tagged `vX.Y.Z` and **pushed**: the AMO reviewer notes tell the reviewer to `git checkout` that tag.
2. The archives in `release/` were built from a clean worktree of the tag, not from the working tree (it can hold someone's uncommitted work, and 2.12.0's zips once shipped it). Check: the SHA-256 in `store-listing.md`'s AMO notes equals `sha256sum release/*.zip`.
3. Source archive for AMO, from the tag:
   ```bash
   git archive --format=zip --prefix=kick-chat-translator-X.Y.Z/ -o release/kick-chat-translator-X.Y.Z-source.zip vX.Y.Z
   ```
4. Build the payloads. The script refuses to write when a text has a dash, has lost its accents, or a summary is over 250 characters. Fix the text, never the check.
   ```bash
   node .claude/skills/publish-stores/payloads.mjs <scratchpad>/stores
   ```

## 1. Chrome Web Store: through the API, never a browser

Chrome forbids every extension from reading or driving the Web Store ("The extensions gallery cannot be scripted"): no text, no screenshot, no click through Claude in Chrome. The built-in browser pane refuses to load it, and computer use only reads browsers. Do not try. The package goes through the Chrome Web Store API v2 with a service account:

```bash
node .claude/skills/publish-stores/cws.mjs status
node .claude/skills/publish-stores/cws.mjs upload release/kick-chat-translator-X.Y.Z-chromium.zip --publish
```

`cws.mjs` signs its own JWT with the service account key (Node stdlib, no dependency), so there is no OAuth window and no refresh token expiring after seven days. It reads the key and the publisher ID outside the repository, `~/.config/kick-chat-translator/cws-service-account.json` and `~/.config/kick-chat-translator/cws.json` (`{"publisherId": "..."}`), and never prints either the key or the token. `cws-selftest.mjs` runs it against a fake Google that checks the JWT signature and the zip bytes: run it after touching `cws.mjs`.

One-time setup, done by the user (it creates credentials, never do it for them):
1. Google Cloud Console: enable "Chrome Web Store API" in a project, create a service account (no role needed), create a JSON key for it and save it as the key file above.
2. Developer Dashboard, Account: add the service account's email (one per publisher). Publisher > Settings shows the publisher ID for `cws.json`.

`status` failing with `invalid_grant ... account not found` means the key is not the one registered; a 403 from the store means the email was not added in the dashboard.

Found while setting it up for 2.12.1 (project `<project>`, account `<service-account>`, publisher `<publisher-id>`):
- The publisher ID is the UUID in the dashboard's URL, `chrome.google.com/webstore/devconsole/<publisher>`. `tabs_context_mcp` shows the URL even though the page itself cannot be read.
- Chrome left the downloaded key as a `.tmp` in Downloads, a save prompt waiting. The `.tmp` already held the whole key: check it parses and its `private_key_id` matches the key the console shows, copy it to the key file, and have the user cancel the pending download so no stray copy remains.
- To check a key before the dashboard step, run `status` with `CWS_PUBLISHER_ID=probe`: a 403 from the store means the token was granted.

The API does not touch the listing. When `## Description (XX)` in `store-listing.md` changed, the user pastes it per language in the dashboard, and the Privacy tab only if the manifest's permissions changed (`## Chrome dashboard: permission justifications`).

## 2. AMO: through the API

`amo.mjs release` uploads the package with `channel=listed`, waits for validation, creates the version with its source archive (multipart: the API refuses a source in JSON), then sets the release notes and the reviewer notes (JSON: the API refuses them in multipart). `amo.mjs listing` sets the summary and description per locale and reads them back. The devhub spells locales `en-us`, the API `en-US`: the script converts.

It signs an HS256 JWT per request with the key in `~/.config/kick-chat-translator/amo-api.json` (`{"issuer": "...", "secret": "..."}`, AMO_API_KEY overrides), never printed. One-time setup, the user's: https://addons.mozilla.org/en-US/developers/addon/api/key/ first asks to confirm the account's email ("Confirm email address" mails a link), then "Generate new credentials" shows the issuer and the secret once. A link read from the user's mailbox is only followed with their explicit yes.

When that file is missing, the browser walk below does the same through Claude in Chrome.

## 2b. AMO: new version, through the browser

Claude in Chrome, the user's session. Slug `kick-chat-translator`, default locale `fr`, AMO has no Arabic locale.

1. `navigate` to `https://addons.mozilla.org/en-US/developers/addon/kick-chat-translator/versions/submit/`.
2. `find` "file input for add-on upload", then `file_upload` the firefox zip. Never click a file input: it opens a native dialog. Wait about 10 s, read the page: expect "validated with no errors". Warnings are listed in `/en-US/developers/upload/<uuid>/json` (the "Duplicate add-on ID" error there is an artefact of reading it outside the add-on; the page is what counts).
3. Compatibility: Firefox only, as preset. Continue. The URL now carries the version id: `/versions/submit/<id>/details`.
4. Go to `/versions/submit/<id>/source`, tick Yes, `file_upload` the source zip into "Upload source code", Continue. **This submits the version immediately**, before any notes. That is fine: the notes go in next, and small versions are auto-approved within minutes.
5. Notes, on `/en-US/developers/addon/kick-chat-translator/versions/<id>`. The Save button does not submit (the locale widget intercepts it), so post the form yourself. Load the JSON without pasting it through a tool call: add a file input outside the form, `find` it, `file_upload` `amo-notes.json` into it, then run:
   ```js
   const inp = Object.assign(document.createElement('input'), { type: 'file', id: 'kt-payload' });
   inp.setAttribute('aria-label', 'kt payload file'); document.body.appendChild(inp);
   ```
   ```js
   const { notes, rev } = JSON.parse(await document.getElementById('kt-payload').files[0].text());
   const form = document.querySelector('[name=approval_notes]').form;
   const fd = new FormData(form);
   fd.set('approval_notes', rev);
   for (const [loc, t] of Object.entries(notes)) fd.set(`release_notes_${loc}`, t);
   const r = await fetch(location.href, { method: 'POST', body: fd, credentials: 'same-origin' });
   r.status
   ```
   Verify by reloading and counting non-empty `textarea[name^=release_notes_]`: one per locale in the JSON.

## 3. AMO: listing, through the browser

The sections of `/edit` load by AJAX. Same file-input trick with `amo-listing.json`, then:

```js
const { summary, description } = JSON.parse(await document.getElementById('kt-payload').files[0].text());
const url = '/en-US/developers/addon/kick-chat-translator/edit_describe/edit';
const h = { 'X-Requested-With': 'XMLHttpRequest' };
const load = async () => new DOMParser().parseFromString(await (await fetch(url, { credentials: 'same-origin', headers: h })).text(), 'text/html').querySelector('form');
const val = (f, n) => f.querySelector(`[name="${n}"]`)?.value ?? null;
const token = document.querySelector('[name=csrfmiddlewaretoken]').value;
const before = await load();
const fd = new FormData(before);
fd.set('csrfmiddlewaretoken', token);
for (const l of Object.keys(summary)) {
  fd.set(`summary_${l}`, summary[l]); fd.set(`description_${l}`, description[l]);
  if (!val(before, `name_${l}`)) fd.set(`name_${l}`, 'Kick Chat Translator');
}
const r = await fetch(url, { method: 'POST', body: fd, credentials: 'same-origin', headers: { ...h, 'X-CSRFToken': token } });
const after = await load();
({ status: r.status, ok: Object.keys(summary).filter(l => val(after, `summary_${l}`) === summary[l] && val(after, `description_${l}`) === description[l]).length + '/' + Object.keys(summary).length })
```

Without the two headers the POST is a 403 and nothing is saved.

## 4. Verify what the public sees

```js
const a = await fetch('https://addons.mozilla.org/api/v5/addons/addon/kick-chat-translator/').then(r => r.json());
({ live: a.current_version?.version === 'X.Y.Z', public: a.current_version?.file?.status === 'public' })
```

Compare as booleans: the tool output masks version strings as tokens. Then open `https://addons.mozilla.org/fr/firefox/addon/kick-chat-translator/` and read the summary and the start of the description.

## Dead ends, already paid for

- Leaving `/details` to fill the source step: the source Continue finalises the submission and the details step is skipped. Notes then go through step 5, which works anyway.
- Clicking Save on the version page: nothing is posted. Always verify by reload, never by the page state after the click.
- `NOUVEAUTES.md` release notes written without accents: the script now refuses them.
- Hard-wrapped notes pasted as is: AMO keeps the line breaks. The script unwraps them, without spaces for Chinese and Japanese, with them for Korean.
- The Web Store through any browser tool: impossible, see section 1.
