# Design principles

The interface sits inside Kick's page, so it should look like Kick made it.

- **One source for colour.** Every colour, radius and duration comes from `src/shared/theme.css`. The anchors are Kick's: green `#53FC18`, ink `#0B0B0C`, surface `#171A1C`. Radii are 4 and 8, the one duration is 0.15 s. No literal colour in a component.
- **Structure by space.** Surfaces are close to each other on purpose; no card inside a card, no gradient, no glow, no decorative icon.
- **Contrast is measured.** Text holds 4.5:1, the edge of a control 3:1, in the light and the dark theme. The theme follows the site, never the desktop.
- **The translation is quieter than the message.** It sits under the original line, and never covers the video, the message box or a menu of the site.
- **Any size we write has a ceiling.** Adding height under a message moves the chat: measure the distance from the bottom with and without the extension.
- **43 languages.** A label must survive the longest one and right-to-left scripts. The popup has 600 px of height, measured in every language when a state is added.
- **Motion can be off.** Everything works with `prefers-reduced-motion`, and with the keyboard alone.

Words: say what happened and what to do, in a short sentence. No exclamation mark, no praise, no "AI-powered". A figure appears only if it was measured.

Proof of a visual change: a capture of the real build, light and dark, before and after.
