import { linkMark } from '~/shared/links';

/**
 * Words of the chat that are not to be translated: the name of someone already seen in this
 * chat, typed without its @, and the name of the game being played. They travel as a link
 * does, a mark in the sentence that comes back as typed, so "gg Bob_99" never reaches the
 * reader as somebody else, nor "Among Us" as "Parmi nous".
 *
 * In doubt, the word is translated: a damaged sentence costs more than a name translated. A
 * name is kept only when it cannot be a word (`Bob_99`, `xQc`, `Zer0`, not `3rd` nor `100k`), a game
 * in any case when its title holds such a word (`Counter-Strike 2`), otherwise only typed with its
 * capitals: several words as named ("Among Us", not "among us"; "Don't Starve", not "don't starve"),
 * one word inside its sentence ("I love Rust", not "rust", "Rust is" nor "nice. Rust is").
 *
 * Typed small, what is left is what Google breaks (2026-12-24): "path of exile" came back as "le chemin
 * de l'exil", "bluemoon" as "luna azul", while the same names with their capitals came back whole. So a
 * title that is no sentence ("path of exile"), and a long name in two words (`BlueMoon`) that make no
 * word together, are kept typed small too.
 */

/** Categories that are no game: their words are meant as words. */
const NOT_GAMES = new Set([
  'just chatting', 'irl', 'music', 'art', 'asmr', 'pools, hot tubs, and beaches', 'pools, hot tubs & bikinis', 'slots', 'slots & casino',
  'talk shows & podcasts', 'special events', 'sports', 'travel & outdoors', 'food & drink', 'science & technology',
  'makers & crafting', 'software and game development', 'politics', 'beauty & body art', 'fitness & health', 'animals, aquariums, and zoos',
]);

/** How many authors are remembered per chat: the busiest chats write a few thousand names an hour. */
const AUTHORS_MAX = 3000;

/**
 * A word that is no word: a digit or an underscore beside letters, or a capital after a small letter
 * or after the first one beside small letters (xQc, DrLupo). Not a word in capitals: shouted lines are full of them.
 */
const looksLikeName = (word: string): boolean =>
  [...word].length >= 3 &&
  /\p{L}/u.test(word) &&
  // "3rd", "100k", "10min": a number and its unit, words of every chat.
  !/^\d+\p{L}{1,3}$/u.test(word) &&
  (/[\d_]/.test(word) || (/^.+\p{Lu}/u.test(word) && /\p{Ll}/u.test(word)));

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

/** A name typed without its capitals that still cannot be a word: "bluemoon" for `BlueMoon`, not "nightmare" for `NightMare`, nor "xqc". */
const isNameTypedSmall = (word: string, shown: string): boolean =>
  /^[a-z]{7,}$/.test(word) && /[a-z][A-Z]/.test(shown) && !COMPOUND_WORDS.has(word);

/** Words that make a title a sentence of its own: "it takes two", "among us", "7 days to die". */
const SENTENCE_WORD =
  /^(?:i|you|he|she|it|we|they|me|us|him|them|my|your|his|our|their|this|that|these|those|is|are|was|were|am|be|do|does|did|can|will|would|to|not|no|how|what|who|when|where|why|lets?|.+['’](?:t|re|m|ll|ve))$/i;
const SMALL_WORD = /^(?:an?|the|of|and|or|in|on|at|by|for|from|with|&|\d+|[ivx]+)$/i;
/** Titles that chat also writes as plain words. */
const PHRASES = new Set(['content warning', 'party animals', 'days gone', 'dead space', 'heavy rain', 'house party', 'good company', 'black out', 'night shift', 'fast food', 'dead line', 'last stop', 'high on life', 'back in time']);

/** Whether a title typed small can hardly be anything else: two words of its own at least, and no sentence. */
function isTitleTypedSmall(title: string): boolean {
  const words = title.split(/[\s-]+/);
  if (/^\d/.test(title) || PHRASES.has(title.toLowerCase()) || words.some((w) => SENTENCE_WORD.test(w))) return false;
  return words.filter((w) => !SMALL_WORD.test(w) && w.length >= 3).length >= 2;
}

/** The title, then what chat shortens it to: without its number, and each side of its colon. */
function shortTitles(title: string): string[] {
  const unnumbered = (t: string): string => t.replace(/\s+(?:\d{1,4}|[IVX]+)$/, '');
  const sides = title.split(/:\s+/);
  const short = (sides.length > 1 ? [title, ...sides] : [title]).filter((t) => !/\b(?:edition|collection|remastered)$/i.test(t)).map(unnumbered);
  return [...new Set([title, ...short])];
}

/** The marks of links and kept words, which say nothing about where a sentence starts. */
const MARKS = /\uE000KTURL[CFGHMNPQ]+\uE001/giu;
/** Whether `before`, the text ahead of a word, holds a word of the same sentence: "nice. Control" starts one. */
const inSentence = (before: string): boolean => /[\p{L}\p{N}][^.!?]*$/u.test(before.replace(MARKS, ' '));

const escape = (text: string): string => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export class KeptWords {
  private chat = '';
  private readonly authors = new Map<string, string>();
  /** The ways this chat writes the game, longest first. */
  private game: RegExp[] = [];
  /** A game of one plain word: kept only typed with its capital, inside the sentence. */
  private gameWord: string | undefined;

  /** The chat changed: the names seen in the last one, and its game, are not this one's. */
  private on(chat: string): void {
    if (chat === this.chat) return;
    this.chat = chat;
    this.authors.clear();
    this.game = [];
    this.gameWord = undefined;
  }

  /** Someone wrote in `chat`: `name` with its capitals, which a login has lost. */
  noteAuthor(chat: string, name: string): void {
    this.on(chat);
    if (!looksLikeName(name)) return;
    const key = name.toLowerCase();
    this.authors.delete(key);
    this.authors.set(key, name);
    if (this.authors.size > AUTHORS_MAX) this.authors.delete(this.authors.keys().next().value!);
  }

  /** The game played on `chat`, or nothing. */
  setGame(chat: string, name: string | undefined): void {
    this.on(chat);
    this.game = [];
    this.gameWord = undefined;
    const typed = name?.trim().replace(/\s+/g, ' ') ?? '';
    if (!typed || NOT_GAMES.has(typed.toLowerCase())) return;
    for (const title of shortTitles(typed).sort((a, b) => b.length - a.length)) this.addTitle(title, title === typed);
  }

  private addTitle(title: string, whole: boolean): void {
    const words = title.split(' ');
    if (words.length === 1 && !looksLikeName(title) && !/[^\p{L}]/u.test(title)) {
      if (/^\p{Lu}/u.test(title) && title.length >= 3) this.gameWord ??= title;
      return;
    }
    // A title of ordinary words is kept only with its capitals: "there is a traitor among us", "don't starve
    // yourself" and "he has 7 days to die" are sentences. In any case only with a word that is none (Counter-Strike, CS2),
    // or as a title that is no sentence ("path of exile").
    const named = words.some((w) => looksLikeName(w.replace(/[^\p{L}\p{N}_]+/gu, '')) || /\p{L}[^\p{L}\p{N}'’\s]+\p{L}/u.test(w));
    const anyCase = (whole && named) || isTitleTypedSmall(title);
    this.game.push(new RegExp(String.raw`(?<![\p{L}\p{N}_\uE000])${words.map(escape).join(String.raw`\s+`)}(?![\p{L}\p{N}_])`, anyCase ? 'giu' : 'gu'));
  }

  /**
   * `text` with each kept word swapped for a mark, numbered after `links`, and the links with the
   * words as typed after them. The same word twice takes the same mark.
   */
  keep(chat: string, text: string, links: readonly string[]): { text: string; links: string[] } {
    this.on(chat);
    const all = [...links];
    const mark = (typed: string): string => {
      const at = all.indexOf(typed);
      return linkMark(at >= 0 ? at : all.push(typed) - 1);
    };
    let out = text;
    for (const title of this.game) out = out.replace(title, (m) => mark(m));
    if (this.authors.size === 0 && !this.gameWord) return { text: out, links: all };
    out = out.replace(/[\p{L}\p{M}\p{N}_]+/gu, (word, at: number, whole: string) => {
      // The letters of a mark, and a word glued to a mark, are not words of the sentence.
      if (/[\uE000\uE001]/.test(whole[at - 1] ?? '') || whole[at + word.length] === '\uE001') return word;
      // As typed it must not be a word either: "xqc" in small letters may be anything.
      const shown = this.authors.get(word.toLowerCase());
      if (shown !== undefined && (looksLikeName(word) || isNameTypedSmall(word, shown))) return mark(word);
      if (word === this.gameWord && inSentence(whole.slice(0, at))) return mark(word);
      return word;
    });
    return { text: out, links: all };
  }
}
