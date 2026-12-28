import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const root = join(__dirname, '../..');
const dir = join(root, 'store/chrome/description');
const read = (lang: string): string => readFileSync(join(dir, `${lang}.txt`), 'utf8');

// The Chrome descriptions once said that with on-device translation nothing, or no
// chat text, leaves the computer. It is not true: in "On-device only (incoming chat)"
// what you type in the compose preview, a line you translate again and the few
// lines the device hands back untranslated still go to a cloud engine, and in the
// other strategies the cloud engine translates the chat. These are the old claims,
// one list per listing language, so that none comes back in a later rewrite.
const oldClaims: Record<string, string[]> = {
  ar: ["ولا تغادر الدردشة جهازك", "ومع الترجمة على الجهاز لا يغادر أي شيء حاسوبك", "ومع الترجمة على الجهاز لا يغادر أي نص دردشة حاسوبك"],
  bg: ["а чатът не напуска машината ти", "а при превод на самото устройство нищо не напуска компютъра ти", "а при превод на самото устройство текстът от чата не напуска компютъра ти"],
  bn: ["আর চ্যাট কখনো আপনার মেশিনের বাইরে যায় না", "আর ডিভাইসে অনুবাদের সময় আপনার কম্পিউটার থেকে কিছুই বাইরে যায় না", "আর ডিভাইসে অনুবাদের সময় চ্যাটের কোনো লেখা আপনার কম্পিউটার থেকে বাইরে যায় না"],
  ca: ["i el xat no surt mai de la teva màquina", "i amb la traducció al dispositiu res no surt del teu ordinador", "i amb la traducció al dispositiu cap text del xat no surt del teu ordinador"],
  cs: ["bez limitu a chat počítač neopustí", "a při překladu v zařízení nic neopustí váš počítač", "se enginu nikdy neposílá a při překladu v zařízení žádný text chatu počítač neopustí"],
  da: ["og chatten forlader aldrig din maskine", "og med oversættelse på enheden forlader intet din computer", "og med oversættelse på enheden forlader ingen chattekst din computer"],
  de: ["und der Chat verlässt deinen Rechner nie", "und bei der Übersetzung auf dem Gerät verlässt nichts deinen Computer", "und bei der Übersetzung auf dem Gerät verlässt kein Chattext deinen Computer"],
  el: ["και το chat δεν φεύγει από το μηχάνημά σου", "και με τη μετάφραση στη συσκευή τίποτα δεν φεύγει από τον υπολογιστή σου", "και με τη μετάφραση στη συσκευή το κείμενο του chat δεν φεύγει από τον υπολογιστή σου"],
  en: ["and the chat never leaves your machine", "and with on-device translation nothing leaves your computer", "and with on-device translation no chat text leaves your computer"],
  es: ["y el chat nunca sale de tu máquina", "y con la traducción en el dispositivo nada sale de tu ordenador", "y con la traducción en el dispositivo ningún texto del chat sale de tu ordenador"],
  et: ["võrguühenduseta ja piiranguteta ning chat ei lahku sinu arvutist", "ei saadeta kunagi ning seadmesisese tõlke puhul ei lahku sinu arvutist midagi", "ei saadeta kunagi tõlkemootorile ning seadmesisese tõlke puhul ei lahku sinu arvutist ühtegi chati teksti"],
  fa: ["آفلاین و بدون محدودیت کار می‌کند و چت هرگز از دستگاه شما خارج نمی‌شود", "و با ترجمه روی دستگاه هیچ چیز از رایانه شما خارج نمی‌شود", "و با ترجمه روی دستگاه هیچ متن چتی از رایانه شما خارج نمی‌شود"],
  fi: ["eikä chat poistu koneeltasi", "eikä laitteella tapahtuvassa käännöksessä mikään poistu tietokoneeltasi", "eikä laitteella tapahtuvassa käännöksessä mikään chat-teksti poistu tietokoneeltasi"],
  fil: ["at hindi lumalabas sa makina mo ang chat", "walang lumalabas sa computer mo", "walang text ng chat na lumalabas sa computer mo"],
  fr: ["et le chat ne quitte jamais ta machine", "et avec la traduction en local rien ne quitte ton ordinateur", "et avec la traduction en local aucun texte du chat ne quitte ton ordinateur"],
  he: ["והצ'אט אף פעם לא עוזב את המחשב", "ועם תרגום על המכשיר שום דבר לא יוצא מהמחשב", "ועם תרגום על המכשיר שום טקסט צ'אט לא יוצא מהמחשב"],
  hi: ["और चैट आपकी मशीन से बाहर कभी नहीं जाती", "और डिवाइस पर अनुवाद के साथ आपके कंप्यूटर से कुछ भी बाहर नहीं जाता", "और डिवाइस पर अनुवाद में चैट का कोई टेक्स्ट आपके कंप्यूटर से बाहर नहीं जाता"],
  hu: ["a chat pedig nem hagyja el a gépedet", "és eszközön futó fordításnál semmi sem hagyja el a számítógépedet", "és eszközön futó fordításnál a chat szövege nem hagyja el a számítógépedet"],
  id: ["dan chat tidak pernah keluar dari komputermu", "dan dengan terjemahan di perangkat tidak ada yang keluar dari komputermu", "dan dengan terjemahan di perangkat teks chat tidak keluar dari komputermu"],
  it: ["e la chat non lascia mai la tua macchina", "e con la traduzione sul dispositivo nulla lascia il tuo computer", "e con la traduzione sul dispositivo nessun testo della chat lascia il tuo computer"],
  ja: ["チャットがパソコンの外に出ることもありません", "端末内翻訳なら何もパソコンから出ません", "端末内翻訳ならチャットの文章はパソコンから出ません"],
  ko: ["채팅이 컴퓨터 밖으로 나가지 않습니다", "기기 내 번역에서는 아무것도 컴퓨터를 떠나지 않습니다", "기기 내 번역에서는 채팅 문장이 컴퓨터를 떠나지 않습니다"],
  lt: ["o pokalbis nepalieka tavo kompiuterio", "o su vertimu įrenginyje niekas nepalieka tavo kompiuterio", "o su vertimu įrenginyje joks pokalbio tekstas nepalieka tavo kompiuterio"],
  lv: ["un čats datoru neatstāj", "nekas neatstāj tavu datoru", "neviens čata teksts neatstāj tavu datoru"],
  ms: ["dan chat tidak pernah keluar dari mesin kamu", "dan dengan terjemahan pada peranti tiada apa-apa yang keluar dari komputer kamu", "dan dengan terjemahan pada peranti tiada teks chat yang keluar dari komputer kamu"],
  nl: ["en de chat verlaat je machine nooit", "en bij vertaling op je apparaat verlaat niets je computer", "en bij vertaling op je apparaat verlaat geen chattekst je computer"],
  no: ["og chatten forlater aldri maskinen din", "og med oversettelse på enheten forlater ingenting datamaskinen din", "og med oversettelse på enheten forlater ingen chattekst datamaskinen din"],
  pl: ["a czat nie opuszcza twojego komputera", "a przy tłumaczeniu na urządzeniu nic nie opuszcza twojego komputera", "a przy tłumaczeniu na urządzeniu żaden tekst czatu nie opuszcza twojego komputera"],
  'pt-BR': ["e o chat nunca sai da sua máquina", "e com a tradução no próprio aparelho nada sai do seu computador", "e com a tradução no próprio aparelho nenhum texto do chat sai do seu computador"],
  'pt-PT': ["e o chat nunca sai da tua máquina", "e com a tradução no dispositivo nada sai do teu computador", "e com a tradução no dispositivo nenhum texto do chat sai do teu computador"],
  ro: ["iar chatul nu îți părăsește niciodată calculatorul", "iar cu traducerea pe dispozitiv nimic nu iese din calculatorul tău", "iar cu traducerea pe dispozitiv niciun text din chat nu iese din calculatorul tău"],
  ru: ["и чат не покидает вашу машину", "а при переводе на устройстве ничего не покидает ваш компьютер", "а при переводе на устройстве текст чата не покидает ваш компьютер"],
  sk: ["bez limitu a chat počítač neopustí", "a pri preklade v zariadení nič neopustí váš počítač", "sa enginu nikdy neposiela a pri preklade v zariadení žiadny text chatu počítač neopustí"],
  sl: ["chat pa računalnika ne zapusti", "pri prevajanju v napravi pa nič ne zapusti vašega računalnika", "pri prevajanju v napravi pa nobeno besedilo chata ne zapusti vašega računalnika"],
  sv: ["och chatten lämnar aldrig din dator", "och med översättning på enheten lämnar ingenting din dator", "och med översättning på enheten lämnar ingen chattext din dator"],
  ta: ["அரட்டை உங்கள் கணினியை விட்டு வெளியேறாது", "சாதனத்திலேயே மொழிபெயர்ப்பில் எதுவும் உங்கள் கணினியை விட்டு வெளியேறாது", "சாதனத்திலேயே மொழிபெயர்ப்பில் எந்த அரட்டை உரையும் உங்கள் கணினியை விட்டு வெளியேறாது"],
  th: ["แบบนี้ใช้ออฟไลน์ได้ ไม่จำกัดจำนวน และแชทไม่ออกจากเครื่องของคุณ", "จะไม่ถูกส่งไปเลย และถ้าแปลบนเครื่อง จะไม่มีอะไรออกจากคอมพิวเตอร์คุณ", "จะไม่ถูกส่งไปที่เอนจินเลย และถ้าแปลบนเครื่อง จะไม่มีข้อความแชทออกจากคอมพิวเตอร์คุณ"],
  tr: ["sohbet de makinenden hiç çıkmaz", "cihazda çeviride de hiçbir şey bilgisayarından çıkmaz", "cihazda çeviride de sohbet metni bilgisayarından çıkmaz"],
  uk: ["і чат не залишає твою машину", "а під час перекладу на пристрої нічого не залишає твій комп'ютер", "а під час перекладу на пристрої текст чату не залишає твій комп'ютер"],
  vi: ["và chat không rời khỏi máy của bạn", "và khi dịch trên thiết bị thì không có gì rời khỏi máy tính của bạn", "và khi dịch trên thiết bị thì nội dung chat không rời khỏi máy tính của bạn"],
  zh: ["聊天内容也不会离开你的电脑", "任何内容都不会离开你的电脑", "聊天文本不会离开你的电脑"],
  'zh-TW': ["聊天內容也不會離開你的電腦", "任何內容都不會離開你的電腦", "聊天文字不會離開你的電腦"],
};

describe('Chrome store descriptions', () => {
  it('covers every listing language', () => {
    const langs = readdirSync(dir).map((name) => name.replace(/\.txt$/, '')).sort();
    expect(langs).toEqual(Object.keys(oldClaims).sort());
  });

  it('never says that on-device translation keeps everything on the computer', () => {
    const found = Object.entries(oldClaims).flatMap(([lang, claims]) =>
      claims.filter((claim) => read(lang).includes(claim)).map((claim) => `${lang}: ${claim}`),
    );
    expect(found).toEqual([]);
  });

  // Not one engine: these lines walk the cloud chain in the order set (background/translator/index.ts, eligibleOrder).
  it('names no single engine for what on-device only mode still sends', () => {
    expect(read('en')).not.toContain('still go to the engine you picked');
  });

  it('says what still reaches the engine in on-device only mode', () => {
    expect(read('en')).toContain(
      'In on-device only mode, the chat you read is translated on your computer; what you type in the preview, a line you translate again, and a few lines your device cannot translate still go to the online engines in your settings.',
    );
  });

  // The dashboard answers, pasted by hand into Chrome's privacy form, said the same.
  it('keeps the same claim out of the dashboard answers', () => {
    for (const name of ['data-usage.txt', 'permission-justifications.txt']) {
      const text = readFileSync(join(root, 'store/chrome/dashboard', name), 'utf8').replace(/\s+/g, ' ');
      expect(text).not.toMatch(/on-device mode (?:nothing|no chat text) is sent|no text leaves the machine/);
    }
    const usage = readFileSync(join(root, 'store/chrome/dashboard/data-usage.txt'), 'utf8').replace(/\s+/g, ' ');
    expect(usage).toContain('still go to the online engines in their settings');
  });

  // "Chat text goes only to the engine you picked" was not true either: a line walks the
  // cloud chain in the order set, the next engine taking it when one fails
  // (background/translator/index.ts, translateMasked's loop over eligibleOrder).
  it('names no single engine for the chat text, in any listing or form', () => {
    const singleEngine: Record<string, string> = {
  ar: "إلى محرك الترجمة الذي اخترته",
  bg: "при преводача, който си избрал",
  bn: "শুধু আপনার বাছা অনুবাদ ইঞ্জিনের কাছেই যায়",
  ca: "al motor de traducció que has triat",
  cs: "do překladového enginu, který jste zvolili",
  da: "til den oversættelsesmotor, du har valgt",
  de: "an die Übersetzungs-Engine, die du gewählt hast",
  el: "στη μηχανή μετάφρασης που διάλεξες",
  en: "the translation engine you picked",
  es: "al motor de traducción que elegiste",
  et: "sinu valitud tõlkemootorile",
  fa: "به موتور ترجمه‌ای که انتخاب کرده‌اید می‌رود",
  fi: "valitsemallesi käännösmoottorille",
  fil: "Sa translation engine lang na pinili mo napupunta ang text ng chat",
  fr: "au moteur de traduction que tu as choisi",
  he: "למנוע התרגום שבחרתם",
  hi: "सिर्फ़ उसी ट्रांसलेशन इंजन के पास जाता है जो आपने चुना है",
  hu: "az általad választott fordítómotorhoz jut el",
  id: "ke mesin terjemahan yang kamu pilih",
  it: "al motore di traduzione che hai scelto",
  ja: "あなたが選んだ翻訳エンジンにだけ送られ",
  ko: "선택한 번역 엔진으로만",
  lt: "tavo pasirinktam vertimo varikliui",
  lv: "tajā tulkošanas dzinējā, ko izvēlies",
  ms: "kepada enjin terjemahan yang kamu pilih",
  nl: "naar de vertaalengine die je hebt gekozen",
  no: "til oversettelsesmotoren du har valgt",
  pl: "do wybranego przez ciebie silnika",
  "pt-BR": "para o motor de tradução que você escolheu",
  "pt-PT": "para o motor de tradução que escolheste",
  ro: "la motorul de traducere ales de tine",
  ru: "выбранному вами движку перевода",
  sk: "do prekladového enginu, ktorý ste zvolili",
  sl: "v prevajalski pogon, ki ste ga izbrali",
  sv: "till den översättningsmotor du valt",
  ta: "நீங்கள் தேர்ந்த மொழிபெயர்ப்பு இயந்திரத்திற்கு மட்டுமே செல்லும்",
  th: "จะไปที่เอนจินแปลที่คุณเลือกเท่านั้น",
  tr: "seçtiğin çeviri motoruna gider",
  uk: "до рушія перекладу, який ти обрав",
  vi: "đến công cụ dịch mà bạn đã chọn",
  zh: "只发送给你选择的翻译引擎",
  "zh-TW": "只會傳給你選擇的翻譯引擎",
    };
    const found: string[] = [];
    for (const store of ['chrome', 'amo']) {
      for (const name of readdirSync(join(root, 'store', store, 'description'))) {
        const lang = name.replace(/\.txt$/, '');
        const text = readFileSync(join(root, 'store', store, 'description', name), 'utf8');
        if (text.includes(singleEngine[lang]!)) found.push(`${store} ${lang}`);
      }
    }
    // "Besides the engine you chose" in the AMO listings said the same in English.
    if (readFileSync(join(root, 'store/amo/description/en.txt'), 'utf8').includes('the engine you chose')) found.push('amo en: the engine you chose');
    for (const path of ['store/amo/data-collection.txt', 'store/chrome/dashboard/data-usage.txt', 'store/chrome/dashboard/permission-justifications.txt', 'PRIVACY.md']) {
      const text = readFileSync(join(root, path), 'utf8').replace(/\s+/g, ' ');
      if (/engine the user selected|engine selected at that moment|provider you configure|engine you picked|first provider of your list/.test(text)) found.push(path);
    }
    expect(found).toEqual([]);
  });
});

// Both forms are filled by hand or by script and nothing on the stores' side compares them with the code.
describe('reviewer note and permission justifications', () => {
  const src = readdirSync(join(root, 'src/background'), { recursive: true, encoding: 'utf8' })
    .filter((f) => f.endsWith('.ts') && !f.endsWith('.test.ts'))
    .map((f) => readFileSync(join(root, 'src/background', f), 'utf8'))
    .join('\n');
  const blocks = readFileSync(join(root, 'store/chrome/dashboard/permission-justifications.txt'), 'utf8').trim().split(/\r?\n\s*\r?\n/);
  const flat = (b: string): string => b.replace(/\s+/g, ' ').trim();
  const block = (name: string): string => flat(blocks.find((b) => b.split(/\r?\n/)[0]?.trim() === name) ?? '');
  const hosts = blocks.filter((b) => /^host permissions?:/i.test(b)).map(flat).join('\n\n');

  // addons.mozilla.org refuses more than 3000 characters after the version is created, so it went out without its notes.
  it('keeps the filled reviewer note under the 3000 characters Mozilla accepts', () => {
    const sums = ['chromium', 'firefox'].map((t) => `  ${t.padEnd(9)} ${'0'.repeat(64)}  9999999 bytes`).join('\n');
    const note = readFileSync(join(root, 'store/amo/reviewer-notes.txt'), 'utf8')
      .replace(/\r\n/g, '\n')
      .trim()
      .replaceAll('{{VERSION}}', '99.99.99')
      .replace('{{CHECKSUMS}}', sums)
      .replace('{{TOOLCHAIN}}', 'Node v99.99.99, npm 99.99.99, on Windows (GitHub Actions)');
    expect(note.length).toBeLessThanOrEqual(3000);
  });

  it('names every alarm the worker creates, and counts them', () => {
    const alarms = [...src.matchAll(/ALARM = '([^']+)'/g)].map((m) => m[1]!);
    expect(alarms).toHaveLength(4);
    expect(alarms.filter((a) => !block('alarms').includes(a))).toEqual([]);
    expect(block('alarms')).toContain('Four periodic alarms');
  });

  it('names every key kept for the user', () => {
    const consts = readFileSync(join(root, 'src/shared/constants.ts'), 'utf8');
    const keys = [...consts.matchAll(/STORAGE_KEY_\w+ = '([^']+)'/g), ...src.matchAll(/KEY = '(kt\.[^']+)'/g)].map((m) => m[1]!);
    expect(keys.length).toBeGreaterThan(7);
    expect(keys.filter((k) => !block('storage').includes(k))).toEqual([]);
  });

  it('names every host of the manifest and no other', () => {
    const manifest = readFileSync(join(root, 'manifest.config.ts'), 'utf8');
    const list = /host_permissions: \[([\s\S]*?)\]/.exec(manifest)?.[1] ?? '';
    const wanted = [...list.matchAll(/'https:\/\/([^/]+)\/\*'/g)].map((m) => m[1]!).sort();
    const heads = blocks.filter((b) => /^host permissions?:/i.test(b)).map((b) => b.split(/\r?\n/)[0]!);
    const named = heads.flatMap((h) => h.replace(/^host permissions?:/i, '').split(',')).map((h) => h.trim().replace(/^https:\/\/|\/\*$/g, '')).sort();
    expect(named).toEqual(wanted);
  });

  // The dashboard's fields take 1000 characters, the hosts all share one.
  it('fits the dashboard fields', () => {
    for (const text of [block('storage'), block('alarms'), block('scripting'), hosts]) {
      expect(text.length).toBeGreaterThan(100);
      expect(text.length).toBeLessThanOrEqual(1000);
    }
  });
});
