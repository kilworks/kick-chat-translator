/**
 * What a reader is owed by language detection and text handling, one numbered behavior each, driven
 * through the real pipeline and injector.
 */
import { afterEach, describe, expect, it } from 'vitest';
import { bus, fresh, run } from './harness';
import { confidentLanguage, detectLanguage } from '~/content/langDetect';
import { LANGUAGES } from '~/shared/languages';
import { hasBlockedKeyword, isNoise } from '~/content/filters';
import { parseChatContent } from '~/content/emoteParser';
import { setChatWords } from '~/content/bidi';
import { defaultSettings } from '~/shared/settings';

afterEach(() => { document.body.innerHTML = ''; });

/** Sentences written for this pass, two or three per language, in the way chat types. */
export const SAMPLES: Record<string, string[]> = {
  en: ['that was the craziest clutch i have seen all week', 'can you tell me which keyboard you are using', 'he should not have pushed that early honestly'],
  fr: ['il faut vraiment que tu regardes derrière toi', "c'est la meilleure partie que j'ai vue ce soir", 'tu joues depuis combien de temps sur ce serveur'],
  es: ['no puedo creer lo que acaba de pasar en la partida', '¿cuánto tiempo llevas jugando a este juego?', 'mañana vuelvo a ver el directo con mis amigos'],
  pt: ['não acredito no que acabou de acontecer agora', 'vocês estão a jogar muito bem hoje à noite', 'amanhã eu volto para ver a live de novo'],
  'pt-br': ['cara eu não tô acreditando no que você fez', 'manda um salve pra galera de são paulo'],
  de: ['ich glaube nicht, dass er das noch schaffen wird', 'wie lange spielst du schon dieses Spiel?', 'das war wirklich eine großartige Runde'],
  it: ['non ci posso credere, hai vinto anche questa volta', 'da quanto tempo giochi a questo gioco?', 'domani torno a guardare la diretta con gli amici'],
  nl: ['ik kan niet geloven dat hij dat nog heeft gehaald', 'hoe lang speel je dit spel eigenlijk al?', 'morgen kijk ik weer mee met de uitzending'],
  pl: ['nie mogę uwierzyć, że on to jeszcze wygrał', 'jak długo już grasz w tę grę?', 'jutro znowu będę oglądać transmisję'],
  sv: ['jag kan inte tro att han klarade det där', 'hur länge har du spelat det här spelet?', 'imorgon tittar jag igen tillsammans med mina vänner'],
  cs: ['nemůžu uvěřit, že to ještě zvládl', 'jak dlouho už tuhle hru hraješ?', 'zítra se budu zase dívat na vysílání'],
  sk: ['nemôžem uveriť, že to ešte zvládol', 'ako dlho už túto hru hráš?', 'zajtra budem znova pozerať vysielanie'],
  ro: ['nu pot să cred că a reușit până la urmă', 'de cât timp joci jocul acesta?', 'mâine mă uit din nou la transmisiune'],
  ru: ['я не могу поверить, что он это всё-таки сделал', 'как давно ты играешь в эту игру?', 'завтра я снова буду смотреть трансляцию'],
  uk: ['я не можу повірити, що він це все-таки зробив', 'як довго ти вже граєш у цю гру?', 'завтра я знову буду дивитися трансляцію'],
  tr: ['bunu hâlâ başardığına inanamıyorum', 'bu oyunu ne zamandır oynuyorsun?', 'yarın yayını arkadaşlarımla tekrar izleyeceğim'],
  ar: ['لا أصدق أنه استطاع أن يفعل ذلك', 'منذ متى وأنت تلعب هذه اللعبة؟', 'غدا سأشاهد البث مرة أخرى مع أصدقائي'],
  he: ['אני לא מאמין שהוא הצליח לעשות את זה', 'כמה זמן אתה כבר משחק במשחק הזה?'],
  ja: ['まさか本当にクリアできるとは思わなかった', 'このゲームはどのくらいやってるんですか？', '明日もまた配信を見に来ます'],
  ko: ['그걸 결국 해낼 줄은 정말 몰랐어요', '이 게임 얼마나 오래 했어요?', '내일도 방송 보러 올게요'],
  zh: ['我真的没想到他最后能赢下来', '你玩这个游戏多长时间了？', '明天我还会来看直播的'],
  'zh-tw': ['我真的沒想到他最後能贏下來', '你玩這個遊戲多長時間了？', '明天我還會來看實況的'],
  yue: ['我真係估唔到佢最後贏到', '你玩咗呢隻game幾耐啦？', '聽日我哋仲會嚟睇直播㗎'],
  th: ['ไม่อยากจะเชื่อเลยว่าเขาทำได้จริงๆ', 'เล่นเกมนี้มานานแค่ไหนแล้ว', 'พรุ่งนี้จะกลับมาดูไลฟ์อีก'],
  vi: ['mình không thể tin được là anh ấy đã làm được', 'bạn chơi trò này được bao lâu rồi?', 'ngày mai mình lại vào xem trực tiếp'],
  id: ['aku nggak percaya dia bisa menang juga akhirnya', 'sudah berapa lama kamu main game ini?', 'besok aku nonton siarannya lagi bareng teman'],
  hi: ['मुझे विश्वास नहीं हो रहा कि उसने यह कर दिखाया', 'तुम यह खेल कब से खेल रहे हो?'],
  fi: ['en voi uskoa että hän vielä onnistui siinä', 'kuinka kauan olet pelannut tätä peliä?', 'huomenna katson lähetystä taas kavereiden kanssa'],
  no: ['jeg kan ikke tro at han klarte det likevel', 'hvor lenge har du spilt dette spillet?', 'i morgen skal jeg se sendingen igjen'],
  da: ['jeg kan ikke tro at han klarede det alligevel', 'hvor længe har du spillet det her spil?', 'i morgen skal jeg se udsendelsen igen'],
  el: ['δεν μπορώ να πιστέψω ότι τα κατάφερε', 'πόσο καιρό παίζεις αυτό το παιχνίδι;'],
  hu: ['nem hiszem el, hogy ezt még megcsinálta', 'mióta játszol ezzel a játékkal?', 'holnap újra megnézem az adást a barátaimmal'],
  bg: ['не мога да повярвам, че все пак успя', 'от колко време играеш тази игра?', 'утре пак ще гледам предаването'],
  ca: ['no em puc creure que al final ho hagi aconseguit', 'quant de temps fa que jugues a aquest joc?', 'demà tornaré a mirar el directe amb els amics'],
  sl: ['ne morem verjeti, da mu je na koncu uspelo', 'kako dolgo že igraš to igro?', 'jutri bom spet gledal prenos s prijatelji'],
  et: ['ma ei suuda uskuda, et ta sellega hakkama sai', 'kui kaua sa oled seda mängu mänginud?', 'homme vaatan jälle sõpradega ülekannet'],
  lt: ['negaliu patikėti, kad jam vis dėlto pavyko', 'kiek laiko jau žaidi šį žaidimą?', 'rytoj vėl žiūrėsiu transliaciją su draugais'],
  lv: ['nevaru noticēt, ka viņam tomēr izdevās', 'cik ilgi tu jau spēlē šo spēli?', 'rīt atkal skatīšos tiešraidi ar draugiem'],
  fa: ['باورم نمیشه که بالاخره تونست این کار رو بکنه', 'چند وقته این بازی رو میکنی؟', 'فردا دوباره پخش زنده رو میبینم'],
  bn: ['আমি বিশ্বাস করতে পারছি না যে সে এটা করতে পারল', 'তুমি কতদিন ধরে এই খেলাটা খেলছ?'],
  ta: ['அவன் இதை செய்து முடித்தான் என்று நம்ப முடியவில்லை', 'நீங்கள் எவ்வளவு காலமாக இந்த விளையாட்டு விளையாடுகிறீர்கள்?'],
  ms: ['saya tak percaya dia boleh menang juga akhirnya', 'dah berapa lama awak main permainan ni?', 'esok saya akan tonton siaran langsung lagi'],
  tl: ['hindi ako makapaniwala na nagawa pa niya iyon', 'gaano ka na katagal naglalaro nito?', 'bukas manonood ulit ako ng live kasama ang mga kaibigan'],
};

/** Languages a reader would not mind one being taken for the other: variants of one written language. */
const family = (code: string): string => (code === 'pt-br' ? 'pt' : code === 'zh-tw' || code === 'yue' ? 'zh' : code);

const codes = Object.keys(SAMPLES);
it('1. every language of the list has samples here', () => {
  expect(codes.slice().sort()).toEqual(LANGUAGES.map((l) => l.code).sort());
});

describe('2 to 45. a line of each language is never named another for sure, and is translated for a reader of another', () => {
  it.each(codes)('%s', async (code) => {
    const bad: string[] = [];
    for (const text of SAMPLES[code]!) {
      const sure = confidentLanguage(text);
      if (sure !== undefined && family(sure) !== family(code)) bad.push(`confident ${sure}: ${text}`);
      for (const target of ['en', 'fr', 'ru', 'zh', 'ar', 'es', 'de']) {
        if (family(target) === family(code)) continue;
        const pipeline = fresh({ targetLang: target });
        const out = await run(pipeline, text);
        if (out.sent.length !== 1 || out.translations !== 1) bad.push(`to ${target} not translated (${out.reason}): ${text}`);
      }
      // A reader of the language itself is never shown a translation of the line in another script, at most a skip.
    }
    expect(bad).toEqual([]);
  });
});

describe('lines with nothing to translate never reach an engine', () => {
  const nothing: [string, string[]][] = [
    ['46. emoji only', ['😂😂😂', '🔥', '👨‍👩‍👧‍👦 🏳️‍🌈', '1️⃣2️⃣3️⃣', '❤️ ❤️']],
    ['47. laughter only', ['kkkkkkkk', 'jajajajaja', 'ㅋㅋㅋㅋ', 'ахахаха', 'xDDDD', '555555', 'wkwkwk', '哈哈哈哈', 'hahahaha']],
    ['48. numbers and punctuation only', ['100', '12:45', '?????', '!!! 10/10', '3 - 1', '+2']],
    ['49. bot commands', ['!discord', '!drop 100', '!song']],
    ['50. chat slang only', ['poggers', 'gg wp', 'KEKW', 'copium ratio', 'sheeeesh']],
    ['52. only a name', ['@someone', '@a_b @c_d']],
    ['53. only a link', ['https://example.com/a?b=c', 'www.example.org', 'clips.example.tv/AbC']],
    ['54. keyboard smash', ['asdfghjkl', 'sdkfjhsdkjf']],
  ];
  it.each(nothing)('%s', async (_name, lines) => {
    const bad: string[] = [];
    for (const text of lines) {
      const out = await run(fresh(), text);
      if (out.sent.length || out.translations) bad.push(`${JSON.stringify(text)} -> ${JSON.stringify(out.sent)}`);
    }
    expect(bad).toEqual([]);
  });
});

it('51. a line shorter than the reader minimum is left', async () => {
  const out = await run(fresh({ minTextLength: 30 }), 'see you all tomorrow');
  expect(out.sent).toEqual([]);
  expect(out.reason).not.toBe('');
});

describe('links, names and numbers', () => {
  const LINKS = [
    'https://example.com/path?x=1&token=abc#frag', 'http://sub.domain.example.org:8080/a/b', 'www.example.com/Some_Path', 'example.gg/abcd',
    'x.com/some_user', 'clips.example.tv/SlugAbC-123', 'https://ja.wikipedia.org/wiki/C言語', 'mail.me@example.com', 'discord.gg/AbC123',
    'https://example.com/a_(b)', "https://example.com/Don't_Panic", 'https://example.com/?q=a,b;c', 'lemonde.fr', 'example.com.br/página',
  ];
  it('55. a link never reaches the engine and is shown as typed, wherever it stands', async () => {
    const bad: string[] = [];
    for (const link of LINKS) {
      for (const text of [`look at ${link} it is great`, `${link} this is the video`, `the video is here ${link}`, `(see ${link}) if you want`, `did you see ${link}? amazing`]) {
        const out = await run(fresh(), text);
        if (out.sent.some((s) => s.includes(link) || /https?:|www\./.test(s))) bad.push(`sent ${JSON.stringify(out.sent)} for ${text}`);
        if (out.shown !== undefined && !out.shown.includes(link)) bad.push(`shown ${JSON.stringify(out.shown)} for ${text}`);
        if (out.sent.length === 1 && out.shown === undefined) bad.push(`lost ${text}: ${out.reason}`);
      }
    }
    expect(bad).toEqual([]);
  });

  it('81. an address the site drew as a link is shown with the translation, and not sent', async () => {
    const out = await run(fresh(), 'you can donate to the show at', { anchor: 'https://example.com/a' });
    expect(out.sent[0]).not.toContain('example.com');
    expect(out.shown).toContain('https://example.com/a');
  });

  it('56. a leading @name stays in front and is not sent', async () => {
    for (const text of ['@Some_One are you coming tomorrow', '@a_1 @b_2 thank you for the raid my friends']) {
      const out = await run(fresh(), text);
      const names = text.match(/@\w+/g)!;
      expect(out.sent[0]).not.toContain('@');
      expect(out.shown!.startsWith(names.join(' '))).toBe(true);
    }
  });

  it('57. a @name inside a sentence keeps its place and its spelling', async () => {
    const out = await run(fresh(), 'thank you @Some_One for the raid');
    expect(out.sent[0]).not.toContain('Some_One');
    expect(out.shown).toBe('QJ thank you @Some_One for the raid');
  });

  it('58. a link or name whose placeholder the engine drops is still shown', async () => {
    const pipeline = fresh();
    bus.engine = (t) => `QJ ${t.replace(/⟦\d+⟧/g, '')}`;
    const out = await run(pipeline, 'thank you @Some_One for this link https://example.com/a today');
    expect(out.shown).toContain('@Some_One');
    expect(out.shown).toContain('https://example.com/a');
    expect(out.shown).not.toMatch(/[⟦⟧\uE000]/);
  });

  it('59. a placeholder the engine spaces out is put back, none is ever shown', async () => {
    for (const mangle of [(n: string) => `⟦ ${n} ⟧`, (n: string) => `⟦ ${n}`, (n: string) => `${n} ⟧`, (n: string) => `⟦⟦${n}⟧⟧`, () => '⟦99⟧', () => '⟦']) {
      const pipeline = fresh();
      bus.engine = (t) => `QJ ${t.replace(/⟦(\d+)⟧/g, (_, n: string) => mangle(n))}`;
      const out = await run(pipeline, 'join FACEIT at https://example.com/a with @Some_One now');
      expect(out.shown).toContain('https://example.com/a');
      expect(out.shown).toContain('@Some_One');
      expect(out.shown).not.toMatch(/[⟦⟧\uE000]/);
    }
  });

  it('60. numbers reach the engine as typed', async () => {
    const out = await run(fresh(), 'he has 1000 viewers and 2,5 odds since 10:30');
    expect(out.sent[0]).toContain('1000');
    expect(out.sent[0]).toContain('2,5');
    expect(out.sent[0]).toContain('10:30');
  });

  it('61. FACEIT is kept', async () => {
    const out = await run(fresh(), 'are you playing on faceit tonight my friend');
    expect(out.sent[0]).not.toMatch(/faceit/i);
    expect(out.shown).toContain('FACEIT');
  });

  it('62. a reader glossary replaces whole words and never a link', async () => {
    const out = await run(fresh({ glossary: ['drop->butin', 'com->xx'] }), 'the drop is on example.com/drop today drops');
    expect(out.shown).toBe('QJ the butin is on example.com/drop today drops');
  });
});

describe('text safety', () => {
  const EVIL = ['<img src=x onerror=alert(1)>', '<script>document.title="x"</script>', '"><svg/onload=alert(1)>', '&lt;b&gt;bold&lt;/b&gt;', '<a href="javascript:alert(1)">click me please</a>'];
  it('63. HTML typed in chat is shown as text, never built', async () => {
    for (const evil of EVIL) {
      const out = await run(fresh(), `please look at this ${evil} thing`, { keep: true });
      expect(out.line.querySelectorAll('img, script, svg.x, a, b')).toHaveLength(0);
      out.line.remove();
    }
  });
  it('64. HTML in the answer of a service is shown as text', async () => {
    for (const evil of EVIL) {
      const pipeline = fresh();
      bus.engine = () => evil;
      const out = await run(pipeline, 'this is an ordinary sentence in english', { keep: true });
      expect(out.shown).toBe(evil);
      expect(out.line.querySelectorAll('img, script, a, b')).toHaveLength(0);
      out.line.remove();
    }
  });
  it('65. the line as typed is never changed', async () => {
    for (const text of ['HELLO MY DEAR FRIENDS HOW ARE YOU', 'soooo goooood the game today 🔥🔥🔥', 'hi​dd‍en chars here now']) {
      const out = await run(fresh(), text, { keep: true });
      expect(out.original).toBe(text);
      out.line.remove();
    }
  });
  it('66. invisible characters do not reach the engine, joiners of emoji and Persian stay', async () => {
    const out = await run(fresh(), 'he​llo wor⁠ld this is a tes­t \u{E0000}');
    expect(out.sent[0]).toBe('hello world this is a test');
    const fa = await run(fresh(), 'می‌خواهم این بازی را ببینم');
    expect(fa.sent[0]).toContain('‌');
  });
  it('67. control characters do not stop a line from being translated', async () => {
    for (const c of ['\u0000', '\u0007', '\u001b', '\u007f', '\u0085', '\u009f', '\u202e', '\u202d', '\u2066', '\u2069', '\ud800', '\udfff', '￾', '￿']) {
      const out = await run(fresh(), `hello my friend ${c} how is the game going`);
      expect([c.charCodeAt(0), out.translations]).toEqual([c.charCodeAt(0), 1]);
    }
  });
  it('68. a right to left translation is laid right to left, a mention kept in its own box', () => {
    for (const text of ['@viewer مرحبا يا صديقي كيف حالك', 'Valorant لعبة جميلة جدا يا صديقي', 'שלום לכולם איך הולך']) {
      const el = document.createElement('span');
      setChatWords(el, text, 'ar');
      expect(el.textContent).toBe(text);
      expect(['auto', 'rtl']).toContain(el.dir);
    }
    const el = document.createElement('span');
    setChatWords(el, 'Valorant لعبة جميلة جدا يا صديقي', 'ar');
    expect(el.dir).toBe('rtl');
    setChatWords(el, 'I love عربي very much indeed', 'en');
    expect(el.dir).toBe('auto');
  });
  it('69. the translation says its language', async () => {
    const out = await run(fresh({ targetLang: 'ja' }), 'hello everyone how is the game today', { keep: true });
    expect(out.line.querySelector('[dir]')!.getAttribute('lang')).toBe('ja');
    out.line.remove();
  });
  it('70. a line over the size limit is left with a reason, one at the limit is sent', async () => {
    const words = 'the game is very good today and everyone is happy here ';
    const at = words.repeat(20).slice(0, 800).replace(/ $/, 'x');
    const over = `${words.repeat(20).slice(0, 800)}ab`;
    const a = await run(fresh(), at.split(' ').map((w, i) => w + i).join(' ').slice(0, 800));
    expect(a.sent).toHaveLength(1);
    const b = await run(fresh(), over.split(' ').map((w, i) => w + i).join(' ').slice(0, 900));
    expect(b.sent).toHaveLength(0);
    expect(b.reason).not.toBe('');
  });
  it('71. hostile long text costs a bounded time', async () => {
    const hostile = [
      'a.'.repeat(1000), 'a'.repeat(3000), '.'.repeat(3000), 'http://'.repeat(400), 'https://a.com/' + ',，'.repeat(1500), 'x.com/' + '"'.repeat(2000),
      '('.repeat(2000), '（'.repeat(2000), '<'.repeat(2000), 'aa@'.repeat(700), 'a-'.repeat(1500) + '!', ('lol ' as string).repeat(700), 'ha'.repeat(1500) + '!',
      'ㅋ'.repeat(3000) + 'z', 'wk'.repeat(1500) + 'z', '🔥 '.repeat(1000) + 'a', '🔥'.repeat(2000), 'a 🔥 '.repeat(600), '1'.repeat(3000), '1,'.repeat(1500),
      'no '.repeat(900), 'xd'.repeat(1500) + 'q', 'x'.repeat(2000) + '@a.co', 'a.a-'.repeat(700), 'www.'.repeat(700), '﷽'.repeat(500), 'ا'.repeat(3000),
      '漢'.repeat(3000), 'ａ'.repeat(3000), 'é'.repeat(3000), 'kkkkkkk '.repeat(300), 'hahahahahahahahahahahahahahahahahahahahahahaz',
    ];
    const slow: string[] = [];
    for (const text of hostile) {
      const t0 = performance.now();
      await run(fresh(), text);
      parseChatContent(text); isNoise(text); detectLanguage(text); confidentLanguage(text);
      hasBlockedKeyword(text, { ...defaultSettings(), blockedKeywords: ['casino', 'bet365*', 'free money', 'ß'] });
      const ms = performance.now() - t0;
      if (ms > 250) slow.push(`${Math.round(ms)} ms: ${text.slice(0, 30)} (${text.length})`);
    }
    expect(slow).toEqual([]);
  });
});

describe('what the reader chose', () => {
  it('72. a line already in the reader language costs no request', async () => {
    for (const [code, text] of [['fr', SAMPLES.fr![0]], ['ru', SAMPLES.ru![0]], ['ja', SAMPLES.ja![0]], ['ko', SAMPLES.ko![0]], ['he', SAMPLES.he![0]], ['ar', SAMPLES.ar![0]], ['th', SAMPLES.th![0]], ['el', SAMPLES.el![0]]] as const) {
      const out = await run(fresh({ targetLang: code }), text!);
      expect([code, out.sent]).toEqual([code, []]);
      expect(out.reason).not.toBe('');
    }
  });
  it('73. a language the reader reads is left', async () => {
    const out = await run(fresh({ readLangs: ['ru'] }), SAMPLES.ru![0]!);
    expect(out.sent).toEqual([]);
    expect(out.reason).not.toBe('');
  });
  it('74. the allowlist leaves what it does not name and lets through what it does', async () => {
    expect((await run(fresh({ sourceLangAllowlist: ['ru'] }), SAMPLES.ja![0]!)).sent).toEqual([]);
    expect((await run(fresh({ sourceLangAllowlist: ['ru'] }), SAMPLES.ru![0]!)).sent).toHaveLength(1);
  });
  it('75. the same line repeated by the same author is asked once', async () => {
    const pipeline = fresh();
    const first = await run(pipeline, SAMPLES.es![0]!, { user: 'same', keep: true });
    const second = await run(pipeline, SAMPLES.es![0]!, { user: 'same', keep: true });
    expect(first.sent.length + second.sent.length).toBe(1);
    expect(second.reason).not.toBe('');
  });
  it('76. the same line from another author is answered from memory', async () => {
    const pipeline = fresh();
    await run(pipeline, SAMPLES.es![0]!, { user: 'a' });
    const second = await run(pipeline, SAMPLES.es![0]!, { user: 'b' });
    expect(second.sent).toEqual([]);
    expect(second.translations).toBe(1);
  });
  it('77. an answer that is the line again is never shown as a translation', async () => {
    const pipeline = fresh();
    bus.engine = (t) => t;
    const out = await run(pipeline, 'just checking how the engine behaves here');
    expect(out.translations).toBe(0);
    expect(out.reason).not.toBe('');
  });
  it('78. an empty or blank answer is never shown', async () => {
    for (const answer of ['', '   ', '...', '…']) {
      const pipeline = fresh();
      bus.engine = () => answer;
      const out = await run(pipeline, 'just checking how the engine behaves here');
      expect([answer, out.translations]).toEqual([answer, 0]);
    }
  });
  it('79. a failed request shows an error with a retry', async () => {
    const pipeline = fresh();
    bus.engine = () => null;
    const out = await run(pipeline, 'just checking how the engine behaves here');
    expect(out.errors).toBe(1);
    expect(out.translations).toBe(0);
  });
  it('80. shouted words are lowered for the engine only', async () => {
    const out = await run(fresh(), 'WHAT ARE YOU ALL DOING OVER THERE');
    expect(out.sent[0]).toBe('what are you all doing over there');
  });
});
