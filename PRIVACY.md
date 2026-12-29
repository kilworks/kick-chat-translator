# Privacy Policy: Kick Chat Translator

_Last updated: 2026-12-29_

## What we collect

**Nothing, unless you say yes.** There is no account and no login, and the
extension talks to no server of ours. It does not collect personal data. The one
page of ours is the question asked after you remove it, described below.

### Optional anonymous usage statistics (off by default)

The extension asks once whether you want to share anonymous usage statistics,
not before your third day of use.
They stay off unless you accept (Chrome and other Chromium browsers: the question
shown once under the chat bar, the popup, or Options > About; Firefox: the optional "technical and interaction data"
choice in Firefox's own install prompt or add-on settings). You can turn them
off at any time, and the day being counted is deleted when you do.

If you accept, once a day the extension sends one request to Google Analytics
(`www.google-analytics.com`, Measurement Protocol) with two events containing only:

- extension version, browser name, interface language, target language and
  engine mode;
- whether the 7TV extension is present and whether the browser has an
  on-device translator;
- how many translations were shown, by engine (on-device, Google, DeepL, other,
  cache), how many provider errors happened, and how many chat lines were
  skipped;
- why those lines were skipped, as five counts: already in your language,
  answered unchanged by the engine, filtered (duplicates, bot commands, too
  short or too long, only emoji or slang), left out by your own rules (blocked
  users, bots or channels, language list, glossary), and no on-device model for
  the language;
- how many compose sessions and previews were shown, inserted and dismissed;
- the median and 95th percentile time a cloud translation took that day;
- a random identifier generated on install, so a day is counted once per install.

It **never** contains message text, usernames, channel names, anything you
type, your DeepL key or your browsing history. Google Analytics does not store
IP addresses; it derives an approximate country from the request. Firefox
older than version 140 has no built-in consent for this, so nothing is ever
sent there.

## What gets sent off-device

To translate a chat message, its **text content** (after we strip emotes,
URLs, and `@mentions`) is sent to the online engines in your settings: when one fails, the next one
gets the line. These are the engines it can reach:

| Provider | Endpoint | Sends |
|---|---|---|
| Google Translate | `translate.googleapis.com` | text only |
| DeepL | `api-free.deepl.com` or `api.deepl.com` | text + your DeepL API key |
| MyMemory | `api.mymemory.translated.net` | text only (plus your optional contact email if you enter one) |
| Lingva (optional, off by default) | your own `https://` instance | text only |

A copy installed from a release zip rather than a store also asks
`api.github.com` every six hours for the latest version number. That request
carries nothing about you. Store copies update themselves and never send it.

Apart from the optional statistics above (and an optional MyMemory contact email if you enter one), we never send:
usernames, channel names, badges, timestamps, your IP (beyond what the browser
sends to any HTTP endpoint), or any other metadata.

### The question asked after you remove the extension

When you remove the extension, the browser opens
[a page](https://kilworks.github.io/kick-chat-translator/uninstall/) that asks why. Answering is
optional, and you can close the page.

- **Opening it** contacts GitHub, which hosts the page (GitHub Pages) and
  [logs and stores the IP address of its visitors for security](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages#data-collection).
  We do not receive that log. Nothing about the extension is sent: its name,
  version and interface language sit after the `#` of the address, which a browser
  keeps to itself. Our own server is not contacted.
- **If you click an answer**, it goes to our own server, which stores the day, the extension's name and
  version, the language of the page, the reason you picked and the text you add,
  if any. The answers are deleted after about a year.
- **Never:** an identifier, a username, a channel, a message from the chat or your
  history. Our server sees your IP address when an answer arrives, as any server
  does, and holds it in memory for a few minutes to stop floods. It does not write
  it down. We put no cookie and no analytics on the page.

Please leave personal details out of the text. The page and the server settings are
in [`site/uninstall`](site/uninstall).

### Reports you post on Discord

The flag on a translated line and the "Help out" buttons in the options copy a
text to your clipboard and open Discord. The extension sends nothing: you see
the text, and you decide whether to paste it. A line report holds the message,
its translation, both languages, the engine and the extension version, with
mentions and links removed. A bug form holds your version, browser, engine,
reading language and display style. What you post there is public.

## What we store locally

These pieces of data live in your browser's extension storage:

- Your preferences (target language, display style, providers, filters, and
  per-channel choices such as a remembered reading language or a paused
  channel). They sit in the browser's synced extension storage: if you turned
  on your browser's sync, the browser itself (Google or Mozilla) copies them to
  your other devices. We never see them.
- Your DeepL API key and your MyMemory contact email, if you add them. They stay
  on this device: they are never synced, and a settings export never contains
  them. (Version 3.9.0 kept the email with the synced settings; later versions
  move it out of them.) On Chrome the extension also closes its storage to the
  scripts it runs inside kick.com pages, so only the extension's own pages and
  its background worker can read the key, the email and the settings.
- A settings export is a file you may share, so it leaves out what belongs to
  you: the DeepL key, your MyMemory email and a custom Lingva address. It does
  hold your channel and user lists, the channels you paused, the language kept
  for each channel, blocked keywords and glossary, so that exporting, resetting
  and importing gives your configuration back: read it before you share it. Importing a file never replaces the key, the email, the
  Lingva address or your usage statistics choice.
- A cache of recent translations (text + translation pair), keyed by text, on
  this device. Entries are deleted after the age and count set in the options
  (72 hours and 15,000 entries by default), checked once a day.
- A daily counter of how many requests you made, broken down by provider
  and detected language, on this device. The popup shows it and you can reset
  it.

You can wipe everything from the extension's options page ("Clear translation
cache", "Reset usage stats", "Reset all settings to defaults") or by removing
the extension.

## Third-party providers

Each provider has its own privacy policy. We are not affiliated with any of
them. Read theirs if you care:

- DeepL: <https://www.deepl.com/privacy>
- Google: <https://policies.google.com/privacy>
- MyMemory: <https://mymemory.translated.net/doc/usagelimits.php>
- Lingva: only used if you configure your own `https://` instance.

## Permissions

- `storage`: to save your preferences and cache.
- `alarms`: to keep the service worker alive briefly during bursts of chat, and
  to schedule the daily cache cleanup and, for a copy installed from a zip, the
  update check.
- `scripting`: when the extension is installed or updated, and when you give
  it back the access to kick.com you had removed, to load its
  own content script into kick.com tabs already open, so they keep translating
  without a reload; and each time you insert a translation that contains
  emotes into the message box, to run one packaged function in the kick.com
  page that writes the text around them. It runs nothing else, no remote code,
  and nowhere but kick.com.
- `host_permissions` for kick.com: to read chat and write translations into
  it. For the translation provider endpoints above: to call the translators.

We do not request the `tabs` or `<all_urls>` permission.

## Contact

Open an issue at <https://github.com/kilworks/kick-chat-translator/issues>.
