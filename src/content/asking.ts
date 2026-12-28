/**
 * The rows whose translation is being asked of the worker, until its answer: not ones left alone (index.ts).
 * Kept here and not written on the row: each write to the site's page is work for it, on every line.
 */
const asking = new WeakMap<Element, number>();

export const isAsking = (row: Element): boolean => asking.has(row);

/** `answer`, with `row` counted as waiting for it. */
export async function whileAsking<T>(row: Element, answer: Promise<T>): Promise<T> {
  asking.set(row, (asking.get(row) ?? 0) + 1);
  try {
    return await answer;
  } finally {
    const left = asking.get(row)! - 1;
    if (left > 0) asking.set(row, left);
    else asking.delete(row);
  }
}
