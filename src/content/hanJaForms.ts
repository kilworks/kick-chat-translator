// Generated from labelled lines of known origin; see docs/han-detection.md (pass A2). Do not edit by hand.
// Han characters that occur in at least 10 Japanese train lines and in at most 1 Chinese train line.
const JA_ONLY = new Set(Array.from('両乗亀亜仏仮伝価値兎児冨処刈剣剤労効卍単厳収呪咲唖営団囲図圏圧塩増壊売変奨妬姉姫実対専嶋巣巻帯帰庁広廃弁弾彡従応恵悩悪戦戯戸抜拝拠拡挙撃斉斎曇曽栄桜検楽様権樫檜欝歓歩歯歳歴毎気氷汚沢浄浜涙淳渋渕満滝潟澪濯瀬焼猟獣瑠県砕穂篠粛糸経絵継総緑縄縦缶聴脇脳臓舎苺蔵薬蛍覇覚覧観訳読譲豊賛贄転軽辺込郷酢醤釈鉄銃銭鋭錬録鎌関闘険隠隷雑霊靭頃駄駅駆騒験髪鮎麺黒黙齢'));

/** True when the line holds a Han character that only Japanese writes. Linear in the line length. */
export function hasJaOnlyForm(text: string): boolean {
  for (const ch of text) if (JA_ONLY.has(ch)) return true;
  return false;
}
