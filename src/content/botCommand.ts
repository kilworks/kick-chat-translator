import { NO_SPACE_SCRIPT } from '~/shared/glossary';

export const COMMAND = /^[!/][\p{L}\d_]+/u;

/**
 * `!points`, `!slots 332`, `!gamble all`: addressed to a bot, nothing to read.
 * A command carrying a sentence (`!tts eso te pasa por bocon...`, read aloud on
 * stream) is not bare: three words or more and the sentence is worth translating.
 * Japanese, Chinese or Thai put no space between words: two letters count as one there.
 */
export function isBareCommand(text: string): boolean {
  const t = text.trim();
  const m = t.match(COMMAND);
  if (!m) return false;
  let words = 0;
  for (const w of t.slice(m[0].length).split(/\s+/)) {
    if (!/\p{L}{2,}/u.test(w)) continue;
    words += Math.max(1, Math.floor([...w].filter((c) => NO_SPACE_SCRIPT.test(c)).length / 2));
  }
  return words < 3;
}
