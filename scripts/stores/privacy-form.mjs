/**
 * What the Chrome dashboard's Privacy tab says, read the same way by
 * cws-listing.mjs in the page and by cws-selftest.mjs outside it. justificationField
 * and saveConfirmed are sent into the page as text: each one stands alone, no import,
 * no closure. pageProblem is about every tab, and cws-images.mjs asks it too.
 */

/**
 * Why the page the browser ended on is no answer from the dashboard, or '' when it may be
 * one. `page` is { url, text }, `under` the address it must be at or below. A signed-out
 * browser lands on Google's sign-in page, where every search of the page finds nothing.
 */
export function pageProblem({ url, text }, under) {
  if (URL.parse(url)?.hostname === 'accounts.google.com') return 'Google is asking for a sign-in: do it by hand in that window, then run the command again.';
  if (!url.startsWith(under)) return `The browser is on ${url.split(/[?#]/)[0]}, not on the dashboard page asked for: nothing was read.`;
  return text.trim() ? '' : 'The dashboard page is empty: nothing was read.';
}

/**
 * The text of each justification field, from permission-justifications.txt: one per
 * permission, and one for all host permissions together, as the dashboard has them.
 */
export function justificationTexts(raw) {
  const blocks = raw.split(/\n\s*\n/).map((b) => b.trim()).filter(Boolean);
  const body = (b) => b.split('\n').slice(1).join(' ').replace(/\s+/g, ' ').trim();
  const byName = {};
  const hosts = [];
  for (const b of blocks) {
    const head = b.split('\n')[0].trim();
    if (/^host permissions?:/i.test(head)) hosts.push(`${head.replace(/^host permissions?:\s*/i, '')}: ${body(b)}`);
    else if (/^[a-z][A-Za-z.]*$/.test(head)) byName[head] = body(b);
  }
  return { byName, host: hosts.join('\n\n') };
}

/** The names of `want` that the reloaded page (`after`) does not hold: a text, or true for a ticked box. */
export function notKept(want, after) {
  return Object.keys(want).filter((n) => (typeof want[n] === 'string' ? (after[n] ?? '').trim() !== want[n].trim() : after[n] !== want[n]));
}

/**
 * The permission a justification field belongs to: a name of `names`, 'host', or
 * undefined. The label runs into the text the field holds ("alarmsto keep..."), so
 * only what follows "Justification de l'autorisation" counts. The word "host" was
 * searched in all of it, and Twitch's scripting text, which says "hosts", was taken
 * for the host permission field.
 */
export function justificationField(label, names) {
  if (/^\s*host permission/i.test(label)) return 'host';
  const after = /(?:justification de l.autorisation|permission justification)\s+(.*)/is.exec(label)?.[1];
  if (!after) return undefined;
  if (/^(?:autorisation d.acc[eè]s [aà] l.h[oô]te|host)/i.test(after)) return 'host';
  return names.find((n) => after.toLowerCase().startsWith(n.toLowerCase()));
}

/**
 * What proves a draft is saved, or '' while nothing does. "Enregistrement de
 * l'élément..." is a save in progress: taken for a saved one, the page was reloaded
 * at once and the text was lost.
 */
export function saveConfirmed(messages, saveButtonOff) {
  if (messages.some((t) => /enregistrement|saving/i.test(t))) return '';
  const said = messages.find((t) => /enregistr|saved/i.test(t) && !/non enregistr|impossible|chec|erreur|pas pu|unsaved|not saved|not be saved|error|fail/i.test(t));
  return said || (saveButtonOff ? 'save button off: nothing left to save' : '');
}
