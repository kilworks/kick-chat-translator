// Generated from labelled lines of known origin; see docs/han-detection.md (pass A1). Do not edit by hand.
// A bigram names a Han-only line only when the character lists name nothing; none of these occurs in 8.5 million Japanese comments.
function pairs(s: string): string[] {
  const out: string[] = [];
  for (let i = 0; i + 1 < s.length; i += 2) out.push(s.slice(i, i + 2));
  return out;
}

const TRADITIONAL = new Set(pairs('一步下載不推不過不錯之前之後今晚介紹仲有任何你一你個你問你地你就你老例如依家俾人個月元朗光復其中冠軍出門出黎分鐘利申利街功能功課去到口罩另外只要叫你台式吃飯同埋同我問下問到嚴重國際報導士去外國外婆大哥大訴好有好耐如果客家導演尼亞屯門廠街廣東建議後的意粉我呀我用捷運控股撚線收皮教堂整個文魚星期未有本港標題武漢比亞比賽民國沙律治人法國涼瓜玫瑰球后百萬等我紀念美國而家肉飯腩飯芝士荃灣荔枝被捕見到角色試下連登都無開心附近電腦電視骨飯魯夫麻煩黑警'));
const SIMPLIFIED = new Set(pairs('一只上岸不会不来丸辣了哈了是住了像是凌晨吉他哈里哪里啊哈好吃好看好美姐姐宝宝小曲息了我超我靠拿捏是吧是真有点服了来了漂亮爽世牛逼省流看的立希美国越来跑了那不'));

/** Script named by the bigrams of a line, or undefined when none or both scripts are named. Linear in the line length. */
export function bigramScript(text: string): 'zh-tw' | 'zh' | undefined {
  let traditional = false;
  let simplified = false;
  for (let i = 0; i + 1 < text.length; i++) {
    const b = text.slice(i, i + 2);
    if (TRADITIONAL.has(b)) traditional = true;
    else if (SIMPLIFIED.has(b)) simplified = true;
  }
  if (traditional && !simplified) return 'zh-tw';
  if (simplified && !traditional) return 'zh';
  return undefined;
}
