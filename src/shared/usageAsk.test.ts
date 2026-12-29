import { describe, expect, it } from 'vitest';

import { mayAskUsage } from './usageAsk';

const day = (d: string) => ({ day: d, requests: 5, cacheHits: 0 });

describe('when the stats question may be asked', () => {
  it('waits for two earlier days of use: a day in UTC can end an hour after the install', () => {
    expect(mayAskUsage(undefined)).toBe(false);
    expect(mayAskUsage({})).toBe(false);
    expect(mayAskUsage({ history: [day('2026-12-28')] })).toBe(false);
    expect(mayAskUsage({ history: [day('2026-12-27'), day('2026-12-28')] })).toBe(true);
  });
});
