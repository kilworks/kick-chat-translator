# Product principles

What Kick Chat Translator is for, so that a choice can be made without asking. Each line below restates something the project already says or does; the source is named. Measurements are in the [README](../README.md).

## Who it is for

Someone watching a Kick stream whose chat is not in their language, and who sometimes wants to answer in the channel's ([README](../README.md#what-it-does)).

## What it holds to

- **The reader does not lose a message.** A message wrongly left untranslated is the costliest detection error, ten times a wrong flag or an extra translation, and a change to detection may not raise it for any reader ([README, what an error costs](../README.md#32-what-an-error-costs-fixed-before-training)).
- **The site keeps working.** A translation is quieter than the message, never covers the video, the message box or a menu, and what it adds under a line is bounded and measured ([DESIGN.md](DESIGN.md)).
- **Nothing to set up.** It works once installed: no account, no key, no server of its own ([README](../README.md#what-it-does)).
- **Private by default.** A line goes to the translation service without its author's name. Usage statistics stay off until the reader says yes. What else leaves the browser is listed in [PRIVACY.md](../PRIVACY.md), and that list is a promise.
- **The reader sends their own messages.** A translation is put in the message box or copied; it is never posted for them ([README](../README.md#how-to-use-it)). A report is copied for them to paste, the extension sends nothing.
- **Only measured figures.** A number appears in the interface or the texts only if it was measured ([DESIGN.md](DESIGN.md)).

## What it refuses

An account, a server of its own that sees messages, posting in the chat for the reader, statistics without a yes, and remote code ([README](../README.md#what-it-does), [PRIVACY.md](../PRIVACY.md)).

## Never without the maintainer

A tag, a release, a store upload or listing change, the store descriptions, the license, and a merge into `master` need the maintainer's written word ([CLAUDE.md](../CLAUDE.md)).
