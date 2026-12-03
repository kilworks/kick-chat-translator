/**
 * Chat bots that run on Kick, always ignored when "Ignore chat bots" is on.
 * This list came from the first version as StreamElements, Nightbot and Moobot,
 * which are Twitch bots and never post on Kick. Kept short on purpose: anything
 * else a channel uses goes in the user's own list (settings.extraBots), not
 * here. Shown in the options page as written.
 */
export const KICK_BOTS = ['BotRix', 'Fossabot', 'KickBot', 'Sery_Bot', 'Kicklet'] as const;
export const COMMON_BOTS = new Set<string>(KICK_BOTS.map((b) => b.toLowerCase()));
