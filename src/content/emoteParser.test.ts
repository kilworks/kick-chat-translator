import { describe, expect, it } from 'vitest';
import { mentionsOf, parseChatContent } from './emoteParser';

describe('realText (what we actually translate)', () => {
  it('drops emote-only messages to empty realText', () => {
    expect(parseChatContent('[emote:1:KEKW] [emote:2:PepeLaugh]').realText).toBe('');
  });
  it('drops url-only messages to empty realText', () => {
    expect(parseChatContent('https://discord.gg/foo').realText).toBe('');
  });
  it('drops a bare link whole, subdomains included', () => {
    for (const url of ['clips.twitch.tv/abc', 'open.spotify.com/track/1', 'm.youtube.com/watch?v=1', 'a.b.example.com'])
      expect(parseChatContent(url).realText).toBe('');
    expect(parseChatContent('mira clips.twitch.tv/abc que risa').realText).toBe('mira que risa');
    expect(parseChatContent('ver shop.acme.gg/abc ya').realText).toBe('ver ya');
    // Dots between words are not a link.
    expect(parseChatContent('hola.amigo.me gusta').realText).toBe('hola. gusta');
    expect(parseChatContent('bien.hecho.gg').realText).toBe('bien.');
    expect(parseChatContent('ok.so what... e.g. this').realText).toBe('ok.so what... e.g. this');
  });
  it('drops mention-only messages to empty realText', () => {
    expect(parseChatContent('@joao').realText).toBe('');
  });
  it('keeps the real words, removing emotes/mentions/urls', () => {
    const r = parseChatContent('@joao vamos [emote:1:KEKW] https://x.io agora');
    expect(r.realText).toBe('vamos  agora'.replace(/\s+/g, ' ').trim());
  });
});

describe('parseChatContent', () => {
  it('returns plain text untouched when there are no markers', () => {
    const r = parseChatContent('hello world');
    expect(r.plain).toBe('hello world');
    expect(r.realText).toBe('hello world');
    expect(r.tokens).toEqual([{ kind: 'text', value: 'hello world' }]);
  });

  it('extracts an emote token and replaces it with a readable placeholder', () => {
    const r = parseChatContent('hi [emote:123:Kappa] there');
    expect(r.tokens).toHaveLength(3);
    const emote = r.tokens[1];
    expect(emote).toEqual({ kind: 'emote', id: '123', name: 'Kappa' });
    expect(r.plain).toBe('hi :Kappa: there');
  });

  it('extracts mention with leading whitespace preserved', () => {
    const r = parseChatContent('yo @adin nice');
    const mention = r.tokens.find((t) => t.kind === 'mention');
    expect(mention).toEqual({ kind: 'mention', user: 'adin' });
    expect(r.plain).toContain('@adin');
  });

  it('extracts URLs without breaking adjacent text', () => {
    const r = parseChatContent('check https://kick.com/foo now');
    const url = r.tokens.find((t) => t.kind === 'url');
    expect(url).toEqual({ kind: 'url', href: 'https://kick.com/foo' });
    expect(r.plain).toBe('check [link] now');
  });

  it('does not double-match overlapping URLs and mentions', () => {
    const r = parseChatContent('see https://kick.com/@adin x');
    const url = r.tokens.find((t) => t.kind === 'url');
    expect(url?.kind).toBe('url');
    // the @adin inside the URL must not be extracted as a mention
    const mention = r.tokens.find((t) => t.kind === 'mention');
    expect(mention).toBeUndefined();
  });

  it('strips multiple emotes correctly', () => {
    const r = parseChatContent('[emote:1:A] [emote:2:B] text');
    const emotes = r.tokens.filter((t) => t.kind === 'emote');
    expect(emotes).toHaveLength(2);
    expect(r.plain).toBe(':A: :B: text');
  });
});

describe('the inline emote-name stripper leaves ordinary words alone', () => {
  // Measured over 11583 words of the store listings: the previous rules
  // destroyed 30 distinct ordinary words before anything was translated, and
  // the reader saw a translation of a sentence they had not written. Nothing
  // pinned those rules, so all ten tests above passed either way.
  const intacts = [
    // Turkish forms the negative aorist with -mez. An `ez` alternative in the
    // suffix list deleted a whole grammatical class, in the second most read of
    // the localised listings.
    'bu is gerekmez ama yine de deneyelim',
    'o gelmez ve bize haber göndermez',
    // Spanish and Czech pay the same price for `ez`.
    'no me lo puedo creer otra vez lo mismo',
    'bez problemu, uvidime se zitra',
    // A lowercase word of thirteen characters or more is ordinary in Spanish,
    // Portuguese, Turkish, German and Finnish. The rule that deleted those
    // caught exactly one emote name, which the suffix rule catches too.
    'que configuracion usas para el raton',
    'esto es completamente diferente amigo',
    'obrigado pelo armazenamento gratuito',
    // lul, kek, jam, hug, love, wave and dab end ordinary words. Measured on the
    // 30000 most frequent words of 37 languages, the open suffix rule deleted 309
    // of them, 23 in every 10000 words of Romanian text.
    'felul in care joaca copilul e incredibil',
    'erkek arkadasi geldi mi',
    'a gyerekek is nezik',
    'espero que vejam o jogo e sejam felizes',
    'jutri se ne strinjam s tabo',
    'mes ejam majas',
    'that thug stole the microwave and a glove',
    'Ta kardab oma isa',
  ];

  for (const phrase of intacts) {
    it(`keeps every word of ${JSON.stringify(phrase.slice(0, 28))}`, () => {
      expect(parseChatContent(phrase).realText).toBe(phrase);
    });
  }

  it('still strips emote names mixed into a sentence', () => {
    expect(parseChatContent('hola pepeLaugh que tal la partida').realText).toBe(
      'hola que tal la partida',
    );
    expect(parseChatContent('eso fue OMEGALUL de verdad').realText).toBe('eso fue de verdad');
    expect(parseChatContent('mira namedarumajankiss2 ahora').realText).toBe('mira ahora');
    for (const name of ['CATJAM', 'catjam', 'peepohug', 'peepoLove', 'ezclap', 'omegalul', 'pepejam', 'dogjam']) {
      expect(parseChatContent(`hola ${name} amigo`).realText).toBe('hola amigo');
    }
  });
});

// Toute la phrase tenait parfois dans le nom propre : "LeBron is the best player
// ever" arrivait au lecteur sans LeBron. Les deux listes sont celles des bancs du
// 2026-10-16 (scratchpad classify-mixedcase / classify-heldout).
describe('names and brands survive, 7TV emote names do not', () => {
  it('keeps brand and person names', () => {
    for (const w of ['iPhone', 'eBay', 'YouTube', 'TikTok', 'PlayStation', 'PayPal', 'LeBron', 'McDonald', 'iPad', 'DeVito', 'GitHub', 'ChatGPT']) {
      expect(parseChatContent(`I saw ${w} today`).realText).toBe(`I saw ${w} today`);
    }
  });

  it('keeps a real name typed with a lowercase start', () => {
    const names = ['macOS', 'watchOS', 'youTube', 'tikTok', 'whatsApp', 'openAI', 'chatGPT', 'appleTV', 'csGO', 'gtaV', 'gtaRP', 'dayZ', 'leBron', 'javaScript', 'zuschauerInnen', 'moderatorInnen', 'gamingPCs', 'youTubers', 'liverpoolFC', 'characterAI'];
    const lost = names.filter((w) => parseChatContent(`I saw ${w} today`).realText !== `I saw ${w} today`);
    expect(lost).toEqual([]);
    expect(parseChatContent("macOS's update, youTube!").realText).toBe("macOS's update, youTube!");
  });

  it('keeps the words of a sentence shouted whole', () => {
    for (const line of ['ERKEK ARKADASI GELDI MI', 'ESPERO QUE SEJAM FELIZES', 'WHO PUT IT IN THE MICROWAVE', 'FELUL IN CARE JOACA']) {
      expect(parseChatContent(line).realText).toBe(line);
    }
    expect(parseChatContent('that was RATJAM for real').realText).toBe('that was for real');
    expect(parseChatContent('THAT WAS OMEGALUL AND CATJAM').realText).toBe('THAT WAS AND');
    for (const [line, words] of [
      ['RATJAM', ''],
      ['RATJAM RATJAM RATJAM', ''],
      ['GG RATJAM', 'GG'],
      ['진짜 웃기다 RATJAM', '진짜 웃기다'],
      ['今日は楽しい RATJAM', '今日は楽しい'],
      ['هذا مضحك جدا RATJAM', 'هذا مضحك جدا'],
    ] as const) {
      expect(parseChatContent(line).realText).toBe(words);
    }
  });

  it('reads the capitals of a sentence without the emotes around it', () => {
    for (const [line, words] of [
      ['WHO PUT IT IN THE MICROWAVE pepeLaugh', 'WHO PUT IT IN THE MICROWAVE'],
      ['ERKEK ARKADASI GELDI catJam', 'ERKEK ARKADASI GELDI'],
      ['ERKEK ARKADASI GELDI catjam', 'ERKEK ARKADASI GELDI'],
      ['BRO THE MICROWAVE', 'BRO THE MICROWAVE'],
      // The same word over again is no sentence.
      ['YEP YEP BOBLUL', 'YEP YEP'],
      ['CLAP CLAP KKONALUL', 'CLAP CLAP'],
      ['YEP CLAP KKONALUL', 'YEP CLAP'],
      ['BASED NOPE KKONALUL', 'BASED NOPE'],
      ['GIVE ME A BEARHUG PLEASE', 'GIVE ME A BEARHUG PLEASE'],
    ] as const) {
      expect(parseChatContent(line).realText).toBe(words);
    }
  });

  it('does not take chat shorthand for a sentence, and removes a known emote from one', () => {
    for (const [line, words] of [
      ['GG WP RATJAM', 'GG WP'],
      ['LETS GO RATJAM', 'LETS GO'],
      ['LETS GO SOMEJAM', 'LETS GO'],
      ['OMG LOL SOMEJAM', 'OMG LOL'],
      ['WHO IS THIS RATJAM', 'WHO IS THIS'],
      ['ERKEK ARKADASI GELDI MEGALUL', 'ERKEK ARKADASI GELDI'],
    ] as const) {
      expect(parseChatContent(line).realText).toBe(words);
    }
  });

  it('still removes an emote name that ends like a product or holds one', () => {
    for (const w of ['peepoTV', 'catTV', 'monkaOS', 'youTubeJam', 'dayZed', 'wavePC', 'kekTV', 'omegaPC', 'pogOS']) {
      expect(parseChatContent(`so funny ${w} really`).realText).toBe('so funny really');
    }
  });

  it('removes emote names typed as text', () => {
    for (const w of ['pepeLaugh', 'catJam', 'monkaS', 'peepoHappy', 'widepeepoHappy', 'modCheck', 'peepoClap', 'PogChamp', 'PepeHands', 'FeelsBadMan', 'BibleThump']) {
      expect(parseChatContent(`so funny ${w} really`).realText).toBe('so funny really');
    }
  });
});

// "noOOOO way he missed" reached a French reader as "la façon dont il a raté".
describe('a word shouted at its end is no emote', () => {
  it('stays in the line', () => {
    for (const t of ['letsGOOOO', 'noOOOO way he missed', 'vamosSSS equipo']) expect(parseChatContent(t).realText).toBe(t);
  });

  it('leaves emotes and laughter out as before', () => {
    for (const w of ['monkaS', 'monkaSSS', 'catJAM', 'peepoHAPPYYY', 'letsGO', 'kekWWW', 'lulWWW', 'sadgeEEE', 'xdDDDD', 'hahaHAAAA', 'hehEEE', 'hihiHIII', 'rsrsRSSS', 'widePEEPOOOO', 'ratJAMMM', 'abCCCdE']) {
      expect(parseChatContent(`so funny ${w} really`).realText).toBe('so funny really');
    }
  });
});

describe('mentionsOf', () => {
  it('returns each @mention that leads the line once, as typed', () => {
    expect(mentionsOf('@Bob @alice, merci @carl et @bob')).toEqual(['@Bob', '@alice']);
    expect(parseChatContent('@Bob @alice, merci @carl et @bob').links).toEqual(['@carl', '@bob']);
    expect(mentionsOf('mail me at a@b.com')).toEqual([]);
    expect(mentionsOf('hi @mysite.com/drop come')).toEqual([]);
    expect(mentionsOf('hi @mysite come')).toEqual([]);
    expect(mentionsOf('no mention here')).toEqual([]);
  });

  it('finds a name behind any sign, or a word of a script without spaces', () => {
    for (const [line, said] of [['yo @a1/@b1 come', 'yo / come'], ['thanks (@bob) for the raid', 'thanks ( ) for the raid'], ['"@bob" said hi', '" " said hi'], ['みんな@bobをフォローして', 'みんな をフォローして']] as const) {
      expect(parseChatContent(line).realText).toBe(said);
    }
    expect(parseChatContent('write to página@bob now').realText).toBe('write to página@bob now');
  });
});

describe('an emote name held at its end', () => {
  it('is still an emote, and a word is still a word', () => {
    for (const emote of ['kekwWWW', 'copiumMMM', 'sadKEKWWW', 'hopiumMMM', 'plonkKKK']) expect(parseChatContent(`so funny ${emote} really`).realText, emote).toBe('so funny really');
    for (const word of ['letsGOOOO', 'nopePPP', 'basedDDD', 'whatTTT']) expect(parseChatContent(`so funny ${word} really`).realText, word).toBe(`so funny ${word} really`);
  });
  it('leaves the end of a site name with its @', () => {
    expect(parseChatContent('hola @stream.tv que tal').realText).toBe('hola que tal');
  });
});

describe('realText, a long emote slug written in small letters', () => {
  // Thirteen characters and a digit: the boundary between a slug and a word someone typed.
  it('drops it from thirteen characters, keeps a shorter one', () => {
    expect(parseChatContent('gg abcdefghijk12 bien').realText).toBe('gg bien');
    expect(parseChatContent('gg abcdefghij12 bien').realText).toBe('gg abcdefghij12 bien');
  });
});

describe('markers that touch', () => {
  it('keeps a link glued behind an emote a link', () => {
    const line = '[emote:1:KEKW]https://example.com hello';
    expect(parseChatContent(line).tokens.filter((t) => t.kind === 'url')).toHaveLength(1);
    expect(parseChatContent(line).realText).toBe('hello');
  });

  it('makes no link of a name inside an emote', () => {
    expect(parseChatContent('[emote:5:site.com] hello').tokens.filter((t) => t.kind === 'url')).toEqual([]);
  });

  it('takes a shouted emote name out of a line in small letters', () => {
    expect(parseChatContent('what a play XQCLOVE').realText).toBe('what a play');
  });
});

// "cyberpunk2077 is so good" went out as "is so good": from thirteen characters, a digit made it an emote.
describe('a game typed with its number is no emote', () => {
  it.each(['cyberpunk2077', 'counterstrike2', 'residentevil4', 'battlefield2042', 'finalfantasy14', 'eurovision2026', 'playStation5', 'csGO2', 'eaFC26'])('keeps %s', (name) => {
    expect(parseChatContent(`have you played ${name} yet`).realText).toBe(`have you played ${name} yet`);
  });

  it('still removes an emote with a number', () => {
    for (const name of ['peepohappy2024', 'dogejammies2023', 'widepeepohappy2', 'monkagiga2023', 'peepoHappy2024', 'catJam2', 'abcdefghijk12']) {
      expect(parseChatContent(`so funny ${name} really`).realText, name).toBe('so funny really');
    }
  });
});

// "ÇokGüzel bir oyun" went out as "Ç üzel bir oyun": an accented letter was taken for the edge of the word.
describe('a word with an accent is not cut at it', () => {
  it.each(['ÇokGüzel bir oyun', 'el señorIto que tal', 'das ist überhype oder', 'la águilasdelnorte12 gana'])('keeps "%s" whole', (line) => {
    expect(parseChatContent(line).realText).toBe(line);
  });

  it('still removes an emote beside an accented word, or glued to another script', () => {
    expect(parseChatContent('é catJam à').realText).toBe('é à');
    expect(parseChatContent('진짜catJam 웃겨').realText).toBe('진짜 웃겨');
  });
});
