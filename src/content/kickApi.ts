import { KICK_CHANNEL_API } from '~/shared/constants';
import { langOfTag, tagOfLang } from '~/shared/languages';
import { readLastLang, writeLastLang } from './pageStore';

interface ChannelResponse {
  slug?: string;
  user?: { username?: string };
  // Present only while the channel is live. `lang_iso` is a clean ISO-639-1 code
  // (e.g. "en", "es", "ja") set by the streamer — the language the channel chats in.
  livestream?: { lang_iso?: string; language?: string; categories?: { name?: string }[] } | null;
}

// Known non-channel routes. Module level: this runs for every chat line.
const RESERVED = new Set([
  '',
  'browse',
  'categories',
  'category',
  'community',
  'community-guidelines',
  'following',
  'subscriptions',
  'help',
  'jobs',
  'about',
  'tos',
  'privacy',
  'video',
  'videos',
  'clips',
  'search',
  'creator-program',
  'wallet',
  'dashboard',
  'settings',
  'analytics',
  'vods',
]);

export function extractChannelSlug(pathname: string): string | undefined {
  const parts = pathname.split('/').filter(Boolean);
  // The popped-out chat is /popout/<slug>/chat: read as is, every channel was "popout" there.
  const first = parts[0]?.toLowerCase() === 'popout' ? parts[1] : parts[0];
  if (!first) return undefined;
  if (RESERVED.has(first.toLowerCase())) return undefined;
  // /<slug>, /<slug>/<sub> or /popout/<slug>/chat
  return first.toLowerCase();
}

/** A replay page (/<slug>/videos/<id>): the channel's live game, if any, is not the video's. */
export function isReplayPath(pathname: string): boolean {
  return pathname.split('/').filter(Boolean)[1]?.toLowerCase() === 'videos';
}

export interface ChannelMeta {
  /**
   * The channel's broadcast language, when live. Not held to our own list: Kick has channels in Croatian,
   * Azerbaijani or Albanian, which the engines write, and the preview would offer them English instead.
   */
  langIso?: string;
  /** The game or category of the live broadcast, as Kick names it. */
  game?: string;
}

interface CachedMeta extends ChannelMeta {
  at: number;
}

// Cache TTL: `langIso` only appears once a channel goes live, so re-fetch
// periodically rather than caching "unknown" forever.
const META_TTL_MS = 5 * 60_000;
const metaCache = new Map<string, CachedMeta>();
// Coalesce concurrent fetches for the same slug (rapid route changes / both
// accessors firing at once) into a single network request.
const inflight = new Map<string, Promise<ChannelMeta>>();

// Persisted last-known broadcast language per channel. `lang_iso` only exists while a
// channel is LIVE; remembering it lets compose still target the right language when you
// open the channel offline (instead of falling back to English).

async function fetchChannelMeta(slug: string): Promise<ChannelMeta> {
  const cached = metaCache.get(slug);
  // Serve from cache unless it's stale, or it's missing a language we might now find.
  if (cached && Date.now() - cached.at < META_TTL_MS && cached.langIso) return cached;
  const pending = inflight.get(slug);
  if (pending) return pending;

  const request = (async (): Promise<ChannelMeta> => {
    try {
      const res = await fetch(KICK_CHANNEL_API(slug), {
        headers: { Accept: 'application/json' },
        credentials: 'include',
      });
      // Cloudflare/anti-bot can return 403/503 — never throw, just serve what we have.
      if (!res.ok) return cached ?? {};
      const data = ((await res.json()) ?? {}) as ChannelResponse;
      const rawLang = data.livestream?.lang_iso;
      // Only an answer about the channel says it plays nothing: any other body keeps the last game.
      const answered = typeof data.slug === 'string';
      const meta: CachedMeta = {
        langIso: rawLang ? langOfTag(rawLang) : cached?.langIso,
        game: answered ? data.livestream?.categories?.[0]?.name || undefined : cached?.game,
        at: Date.now(),
      };
      metaCache.set(slug, meta);
      if (meta.langIso) {
        writeLastLang(slug, tagOfLang(meta.langIso));
      }
      return meta;
    } catch {
      return cached ?? {};
    } finally {
      inflight.delete(slug);
    }
  })();
  inflight.set(slug, request);
  return request;
}

/**
 * The channel's chat language (ISO-2). When live, the broadcast `lang_iso`; when
 * offline/unknown, the last language we saw this channel broadcast in (persisted),
 * so compose keeps targeting e.g. Japanese instead of defaulting to English.
 */
export async function fetchChannelLangIso(slug: string): Promise<string | undefined> {
  const live = (await fetchChannelMeta(slug)).langIso;
  if (live) return live;
  // Older versions stored a bare `pt` for every Portuguese channel.
  const last = await readLastLang(slug);
  return last && langOfTag(last);
}

/** The game of the live broadcast, whose name its chat keeps as typed; nothing when offline or unknown. */
export async function fetchChannelGame(slug: string): Promise<string | undefined> {
  return (await fetchChannelMeta(slug)).game;
}
