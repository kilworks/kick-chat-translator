import { expect, it } from 'vitest';
import { COMMON_BOTS } from './bots';

// Twitch bots never post on Kick: a viewer named like one would be silenced for nothing.
it('names the Kick bots and none of the Twitch ones', () => {
  for (const bot of ['botrix', 'sery_bot', 'kicklet']) expect(COMMON_BOTS.has(bot)).toBe(true);
  for (const bot of ['nightbot', 'streamelements', 'moobot']) expect(COMMON_BOTS.has(bot)).toBe(false);
});
