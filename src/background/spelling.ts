import { rootLogger } from '~/shared/logger';

const log = rootLogger.child('spelling');
/** The tables of public/spelling. A page names one of these, never a path. */
const TABLES = new Set(['el', 'bg', 'hu', 'cs']);

/** One table of content/nativeSpelling.ts, read from the package. The tab keeps it: nothing stays in the worker. */
export async function spellingTable(lang: unknown): Promise<string | undefined> {
  if (typeof lang !== 'string' || !TABLES.has(lang)) return undefined;
  try {
    const res = await fetch(chrome.runtime.getURL(`spelling/${lang}.txt`));
    return res.ok ? await res.text() : undefined;
  } catch (err: unknown) {
    log.warn('spelling table failed', err);
    return undefined;
  }
}
