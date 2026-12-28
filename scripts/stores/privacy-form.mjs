/**
 * What the Chrome dashboard's Privacy tab says, read the same way by
 * cws-listing.mjs in the page and by cws-selftest.mjs outside it. Both functions
 * are sent into the page as text: each one stands alone, no import, no closure.
 */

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
  return names.find((n) => after.toLowerCase().startsWith(n));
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
