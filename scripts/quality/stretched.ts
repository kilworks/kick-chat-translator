/**
 * Words typed with a letter held, and how long that letter really is: "goood" is "good", where cutting every held
 * letter to one gives "god". A closed list per language, and any other word stays as typed.
 *
 * Not in the lists, for having a twin when held: loose and lose, of and off, to and too, "pero" and "perro", "caro" and "carro",
 * "mal" and mall, "mala" and "malla", "pas" and pass, "amo" and ammo, "bom" and boom, who and whoo, Mann and man, schön
 * typed "schon". Nor what is only a noise, such as "aaah".
 */
import type { Question } from './variants';

const list = (words: string): string[] => words.trim().split(/\s+/);

export const STRETCHED: Record<string, string[]> = {
  en: list(`so good no yes yeah way very really what why how wow hey hello hi bye please bro man dude guys chat
    let lets go stop wait come love hate nice bad sad mad cool sweet great best big huge long crazy insane clean free fun cute
    damn thanks sorry never ever always help look win hard fast bruh okay noob poor right now more much`),
  es: list(`no sí si muy bueno buena buenas buen bien malo hola adiós adios vamos dale gracias mucho mucha todo nada
    grande gol golazo que qué hermoso hermosa lindo linda amigo hermano amor vida loco loca corre espera ayuda por favor
    siempre nunca ya ahora hoy así asi eso genial increíble increible peor mejor verdad rico feliz jefe crack tarde noches dios`),
  pt: list(`não nao sim muito muita boa oi olá ola gol golaço vamos vai que mano cara lindo linda show top demais gente
    obrigado obrigada amor tchau valeu nossa feio ruim nunca sempre tudo nada agora calma meu deus sério serio bora
    hoje parabéns parabens saudade saudades incrível incrivel perfeito melhor pior feliz louco doido verdade também tambem`),
  fr: list(`non oui trop bien bon bonne merci salut bonjour bonsoir super allez quoi beau belle grave jamais toujours encore
    fou génial genial magnifique énorme enorme vite stop mort nul but gagné perdu pitié vraiment tellement mec frère frere
    gars chaud propre parfait dommage bravo coucou très tres là ça lourd dingue beaucoup attends regarde arrête arrete aide`),
  de: list(`ja nein so sehr gut gute guten bitte danke hallo nice geil geile schön super toll wow komm los was warum nie immer heute
    krass gott hey tschüss endlich weiter lange viel bruder digga klar genau leider schade scheiße stark bester liebe morgen
    abend nicht echt wirklich richtig verloren gewonnen hilfe lecker süß wild schnell voll ganz`),
  tr: list(`çok cok evet hayır hayir güzel guzel iyi abi hadi yok var lan ya selam merhaba gol harika süper super kanka hocam bravo
    helal teşekkürler allah allahım lütfen lutfen neden niye kral efsane büyük buyuk sonunda bitti geldi gitti oldu olmaz olsun
    dur bak koş yeter hemen şimdi simdi nerede tamam yapma gel git kardeşim müthiş aynen değil mükemmel`),
};

/** The letters of a word with each run cut to one: what two spellings of a held word share. */
export const skeleton = (word: string): string => word.replace(/(\p{L})\1+/gu, '$1');

const INDEX = new Map(Object.entries(STRETCHED).map(([lang, words]) => [lang, new Map(words.map((word) => [skeleton(word), word]))]));

const runs = (word: string): number[] => (word.match(/(\p{L})\1*/gu) ?? []).map((run) => run.length);
const HELD_WORD = /(?<![\p{L}\p{N}\p{M}@#_'’./-])(?=\p{L}*(\p{L})\1{2})\p{L}+(?![\p{L}\p{N}\p{M}_'’/-]|\.\p{L})/giu;
/** "oh my goood", "thank goood", "goood bless": God, whom "good" would replace. */
const GOD = /(?<!\p{L})(?:my|thank|thanks|to|for|of|oh|in|dear)\s+$/iu;
/** "goood why does this happen": where a sentence starts, or after a stop or a name, only a wish or praise tells it is "good". */
const STARTS = /(?:^|[^\p{L}\p{N}\s])\s*$/u;
const WISHED = /^\s+(?:morning|night|evening|luck|job|game|play|stuff)(?!\p{L}|\s+(?:is|was)(?!\p{L}))/iu;
const GODLY = /^\s*(?:bless|damn|dammit|lord|almighty|knows|forbid|help|save|willing)(?!\p{L})/iu;
/**
 * "nooo se me ha cortado el wifi" is "no, it went down". At its right length, "no se me ha cortado" says it did not, and
 * "si" is "if". The held letters are what tells: only at the end, or before a comma or a stop, does the word lose nothing.
 */
const TURNS_THE_SENTENCE: Record<string, string[]> = { es: ['no', 'si'], pt: ['não', 'nao'] };
/** "nooo one more round", "nooo stop": the same in English, where any other word after "no" is safe. */
const NO_ONE = /^\s+(?:one|more|other|another|stop)(?!\p{L})/iu;

export function unstretch(q: Question): Question {
  const lang = q.sourceLang?.toLowerCase().split('-')[0] ?? '';
  const known = INDEX.get(lang);
  if (!known) return q;
  const text = q.text.replace(HELD_WORD, (typed, _letter: string, at: number, all: string) => {
    const held = typed.toLocaleLowerCase(lang);
    const word = known.get(skeleton(held));
    if (!word) return typed;
    const before = all.slice(0, at);
    const after = all.slice(at + typed.length);
    if (word === 'good' && (GOD.test(before) || GODLY.test(after) || (STARTS.test(before) && /\p{L}/u.test(after) && !WISHED.test(after)))) return typed;
    if (TURNS_THE_SENTENCE[lang]?.includes(word) && !/^\s*(?:$|[.,!?;:…])/u.test(after)) return typed;
    if (lang === 'en' && word === 'no' && NO_ONE.test(after)) return typed;
    // Typed with fewer letters than the word has, it is another word: "alllez" is "allez", "aleeez" is not.
    const real = runs(word);
    if (runs(held).some((n, i) => n < real[i]!)) return typed;
    if (typed === typed.toLocaleUpperCase(lang)) return word.toLocaleUpperCase(lang);
    return typed[0] === held[0] ? word : word[0]!.toLocaleUpperCase(lang) + word.slice(1);
  });
  return text === q.text ? q : { ...q, text };
}
