import type { UsageStats } from './types';

/**
 * Whether the stats question may be put to this reader yet: two earlier days with translations.
 *
 * It came with the twentieth line, seconds after the install on a lively chat, as a card on top of the
 * messages of someone who had just arrived, and again on every page until answered. Two days and not one:
 * days are counted in UTC, and the first can end an hour after the install.
 */
export function mayAskUsage(stats: Pick<UsageStats, 'history'> | undefined): boolean {
  return (stats?.history?.length ?? 0) >= 2;
}
