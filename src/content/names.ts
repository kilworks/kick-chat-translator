/**
 * Names in a chat line that no engine should translate: a viewer called without the at
 * sign, and the game or category of the live. Measured on the free Google endpoint
 * (2026-12-24, eight reading languages): "bluemoon" came back as "luna azul" or
 * "ブルームーン" on 26 lines of 72, "path of exile is better than diablo" as "le chemin
 * de l'exil est meilleur que Diablo". Behind a placeholder, 72 of 72 came back.
 *
 * Many names are ordinary words too. A word kept by mistake is a hole in the sentence, a
 * name translated is only odd: in doubt, the word is translated.
 */

interface Span {
  start: number;
  end: number;
}

/** A chat can bring thousands of authors: past this, the ones seen first are forgotten. */
const VIEWERS_MAX = 5000;

const NAME = /^[a-z0-9_]{3,25}$/i;
/** Only Latin letters end a name: "night_owlさん" and "night_owl님" hold one. */
const WORD = /(?<![\p{Script=Latin}\p{M}\p{N}_@])[a-z0-9_]{3,25}(?![\p{Script=Latin}\p{M}\p{N}_])/giu;

/** Words often written with a capital inside when they are a name (NightMare): typed small, they are the word. */
const COMPOUND_WORDS = new Set(
  (
    'afternoon airplane anybody anymore anyone anything anyway anywhere backpack background backstage backyard bandwidth baseball basketball bathroom ' +
    'bedroom birthday blackjack blacklist blackout blueberry blueprint boyfriend breakdown breakfast broadcast butterfly buttercup campfire cardboard ' +
    'cheeseburger cheesecake christmas classroom cocktail comeback cooldown cowboy crossbow crosshair cupcake darkness daylight daydream deadline ' +
    'dishwasher doorbell downgrade download dragonfly earthquake everybody everyone everything everywhere eyeball facebook firefly firewall firework ' +
    'fireworks football footstep forever friendship gameplay gentleman girlfriend goodbye goodnight grandfather grandma grandmother grandpa gunshot ' +
    'handshake happiness hardcore hardware headache headphone headphones headset headshot heartbeat heartbreak heartless highlight highlights highway ' +
    'homework honeymoon iceberg jackpot junkyard keyboard kingdom ladybug landscape leaderboard lifetime lighthouse lightning livestream mainstream ' +
    'midnight moonlight moonshine motorcycle mousepad mushroom network newspaper nickname nightfall nightmare nightmares nobody notebook offline ' +
    'outside overtime overwatch pancake pancakes passport password pineapple pinball playground playlist popcorn rainbow raincoat raspberry rattlesnake ' +
    'roommate sandstorm sandwich scarecrow screenshot shotgun silverware skateboard skyline skyscraper smartphone snapshot snowball snowboard snowfall ' +
    'snowflake snowman software somebody someday somehow someone something sometimes somewhere soulmate soundtrack spaceship speedrun spotlight ' +
    'starfish starlight stopwatch storyline strawberry streamer sunflower sunglasses sunlight sunrise sunset sunshine superhero superman supermarket ' +
    'superstar sweetheart teammate teammates teamwork thunder thunderstorm timeout tomorrow toothbrush trashcan typewriter underdog underground ' +
    'underwater undertaker upgrade viewers volleyball wallpaper warlock waterfall watermelon weekend whatever wildfire windmill without wonderland ' +
    'workout workshop yourself backbone breakthrough bulldog bullshit careless checkout countdown cowboys crossover destiny downfall downhill dumbass ' +
    'fearless feedback fireplace freedom freestyle giveaway graveyard greenhouse halftime handmade harmless headline heavyweight homecoming homeland ' +
    'homeless hometown hopeless internet knockout landlord lifestyle lockdown magician masterpiece milestone multiplayer nightclub nonsense outbreak ' +
    'overdose overnight overrated paramount playboy priceless restless runaway seafood showcase submarine suitcase timeless timeline touchdown ' +
    'trademark underrated underwear useless username videogame website wireless worldwide worthless'
  ).split(' '),
);

/** Whether `typed` can only be the viewer shown as `shown`, and not a word that happens to be their name. */
function isSurelyTheViewer(typed: string, shown: string): boolean {
  if (shown.replace(/[^a-z]/gi, '').length < 3) return false;
  if (/[\d_]/.test(shown)) return true;
  if (!/[a-z][A-Z]/.test(shown)) return false;
  return typed === shown || (shown.length >= 7 && !COMPOUND_WORDS.has(shown.toLowerCase()));
}

/** What a site names as a category without it being a game: as typed small, ordinary words ("just chatting"). */
const NOT_GAMES = new Set([
  'just chatting', 'talk shows & podcasts', 'travel & outdoors', 'food & drink', 'special events', 'pools, hot tubs, and beaches',
  'pools, hot tubs & bikinis', 'software and game development', 'makers & crafting', 'beauty & body art', 'fitness & health',
  'animals, aquariums, and zoos', "i'm only sleeping", 'always on', 'co-working & studying', 'miniatures & models', 'games + demos',
  'board games', 'slots & casino', 'virtual casino', 'crypto & trading', 'science & technology', 'other games', 'watch parties',
  'video games', 'mobile games', 'card games', 'tabletop rpgs', 'retro games', 'gambling', 'slots', 'poker', 'chess', 'music', 'art', 'asmr', 'irl', 'sports',
  'politics', 'retro', 'news', 'games', 'cooking', 'fitness', 'dance', 'anime',
]);

/** One-word titles that, on a live of that game, hardly mean anything else: "rust is better on pc". */
const ONE_WORD_GAMES = new Set(['rust', 'overwatch', 'battlefield', 'deadlock', 'hearthstone', 'smite', 'paladins', 'phasmophobia', 'enshrouded']);

const escape = (s: string): string => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const EDGE = String.raw`[\p{L}\p{M}\p{N}_]`;
const wordsOf = (title: string): string[] => title.split(/[\s-]+/).filter(Boolean);

function titlePattern(title: string, anyCase: boolean): RegExp {
  const body = wordsOf(title).map((w) => escape(w).replace(/['’]/g, "['’]?")).join(String.raw`[\s-]+`);
  return new RegExp(`(?<!${EDGE})${body}(?!${EDGE})`, anyCase ? 'giu' : 'gu');
}

/** The ways chat writes the category named `title`, longest first. */
export function categoryPatterns(title: string): RegExp[] {
  const whole = title.replace(/[™®©]/g, '').replace(/\s+/g, ' ').trim();
  if (!whole || whole.length > 100) return [];
  const isGame = !NOT_GAMES.has(whole.toLowerCase());
  const out: RegExp[] = [];
  const add = (name: string, subtitle: boolean): void => {
    const words = wordsOf(name);
    if (words.length > 1) {
      // A short subtitle is often a phrase ("Special Edition"): only as the title writes it.
      if (!subtitle || !/\b(?:edition|collection|remastered)$/i.test(name)) out.push(titlePattern(name, isGame && (!subtitle || words.length > 2)));
    } else if (!subtitle && isGame && /\p{L}{3}/u.test(name)) {
      if (ONE_WORD_GAMES.has(name.toLowerCase())) out.push(titlePattern(name, true));
      // One word is a word first ("he is inside"): only with its capital, after a word written small.
      else if (/^\p{Lu}/u.test(name))
        out.push(new RegExp(String.raw`(?<=(?<!${EDGE})[\p{Ll}\p{N}'’]+,?\s)${escape(name)}(?!${EDGE})`, 'gu'));
    }
  };
  const withoutNumber = (name: string): string => name.replace(/\s+(?:\d{1,4}|[IVX]+)$/, '');
  add(whole, false);
  const parts = whole.split(/:\s+|\s+[-\u2013\u2014]\s+/);
  for (const [i, part] of (parts.length > 1 ? parts : []).entries()) add(part, i > 0);
  for (const name of new Set([withoutNumber(whole), withoutNumber(parts[0] ?? '')])) if (name !== whole && name !== parts[0]) add(name, false);
  return out;
}

/** The names a chat has shown so far. One per chat: a new channel starts it over. */
export class ChatNames {
  private readonly viewers = new Map<string, string>();
  private category = '';
  private patterns: RegExp[] = [];

  /** `shown` is the name with its capitals, which say where its words begin. */
  see(shown: string): void {
    const key = shown.toLowerCase();
    if (!NAME.test(shown)) return;
    const known = this.viewers.get(key);
    // A line that only gives the login says nothing about capitals.
    if (known !== undefined && (known === shown || shown === key)) return;
    this.viewers.set(key, shown);
    if (this.viewers.size > VIEWERS_MAX) this.viewers.delete(this.viewers.keys().next().value!);
  }

  setCategory(title: string): void {
    if (title === this.category) return;
    this.category = title;
    this.patterns = categoryPatterns(title);
  }

  clear(): void {
    this.viewers.clear();
    this.setCategory('');
  }

  /** Where a line holds one of them. Spans may overlap: the first ones win. */
  find(line: string): Span[] {
    const spans: Span[] = [];
    for (const re of this.patterns) for (const m of line.matchAll(re)) spans.push({ start: m.index, end: m.index + m[0].length });
    if (this.viewers.size > 0) {
      for (const m of line.matchAll(WORD)) {
        const shown = this.viewers.get(m[0].toLowerCase());
        if (shown !== undefined && isSurelyTheViewer(m[0], shown)) spans.push({ start: m.index, end: m.index + m[0].length });
      }
    }
    return spans;
  }
}
