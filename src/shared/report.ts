/**
 * The forms a reader pastes on Discord. Nothing here sends anything: the text
 * goes to the clipboard and the reader posts it. In English whatever the
 * interface, because the forum is, and because the server's bot reads the
 * language codes in "Its language" and "Read in" to call the right reviewers.
 */
export type ReportReason = 'Wrong meaning' | 'Slang' | 'Wrong language' | 'Name translated';

export interface ReportLine {
  original: string;
  translated: string;
  /** Detected language of the line, `auto` when unknown. */
  from: string;
  to: string;
  provider: string;
}

/** What a public post must not carry: who was mentioned, and links, which the server's filter may block. */
function publicText(text: string): string {
  return text
    .replace(/\S*(?:https?:\/\/|www\.|\.[a-z]{2,}\/)\S*/gi, '[link]')
    // Marks, symbols and joiners too: "@하늘★별" left its end, a Thai or Hindi name its vowels.
    .replace(/[@＠][\p{L}\p{M}\p{N}\p{S}\p{Cf}_.・·-]+/gu, '@user')
    .replace(/\s+/g, ' ')
    .trim();
}

export function langLabel(code: string): string {
  if (!code || code === 'auto') return 'unknown';
  try {
    return `${new Intl.DisplayNames(['en'], { type: 'language' }).of(code) ?? code} (${code})`;
  } catch {
    return `${code} (${code})`;
  }
}

export function translationReport(l: ReportLine, reason: ReportReason, better: string, product: string): string {
  return [
    `Original line: ${publicText(l.original)}`,
    `Its language: ${langLabel(l.from)}`,
    `Read in: ${langLabel(l.to)}`,
    `What you got: ${publicText(l.translated)}`,
    `What it should say: ${publicText(better)}`,
    `Problem: ${reason}`,
    `Engine: ${l.provider}`,
    `Version: ${product}`,
  ].join('\n');
}

/** Copies, then opens the forum. False when the browser refused the clipboard: the caller shows the text instead. */
export async function copyAndOpen(text: string, url: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    return false;
  }
  window.open(url, '_blank', 'noopener');
  return true;
}
