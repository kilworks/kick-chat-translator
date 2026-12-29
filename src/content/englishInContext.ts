import { MARK_SOURCE } from '~/shared/links';

/**
 * English chat words that are something else elsewhere, said plainly only where the words around them settle it.
 *
 * Two kinds. Shorthand with a second meaning: `alr` is "alright" or "already", `mb` "my bad" or a megabyte, `rq`
 * "real quick" or a rage quit. And the words of a live stream, which Google takes for the ordinary ones: "thanks for
 * the sub" came back as "merci pour le sous" and as a submarine, "ty for the 5 gifted" as five gifted children, "he got
 * timed out" as "il a expiré", "are drops on" as drops of water, "mod me" as "modif moi".
 *
 * Each wording on the right was compared on Google with the word as typed, in French, Spanish, German and Polish
 * (2026-12-28). Left as typed because Google says them right: `raid` in a game, `ban him from top lane`, `unban`,
 * `follow me`, `emote`, `overlay`, `alert`, `stream`, `mods` in a sentence. Reasons and sources: docs/chat-abbreviations.md.
 */

/** The sentence stops here, or goes on with a chat tail: "he is cooked fr", never "he got cooked food". */
export const END = String.raw`(?=\s*(?:$|[^\p{L}\p{N}\s]|(?:fr|frfr|bro|bruh|man|dude|chat|guys|lol|lmao|ngl|tbh|rn|now|today|tonight|again|already|and|but|because|cuz|if|when|after|though|tho)(?![\p{L}\p{N}])))`;
/** The line stops here, at most after a "bro", a name or a link: their marks hold letters. */
export const STOP = String.raw`(?=(?:\s*(?<![\p{L}\p{N}])(?:fr|frfr|bro|bruh|man|dude|chat|guys|lol|lmao|ngl|pls|please)(?![\p{L}\p{N}])|[^\p{L}\p{N}\uE000]*${MARK_SOURCE})*[^\p{L}\p{N}]*$)`;

export type Rule = [RegExp, string];
/** Whole words only, in any case; `held` is what makes a word a name or a command when it stands right before it. */
export function rules(list: [string, string][], held = ''): Rule[] {
  return list.map(([re, plain]) => [new RegExp(String.raw`(?<![\p{L}\p{N}${held}])(?:${re})(?![\p{L}\p{N}])`, 'giu'), plain]);
}
/** "!clip it", "@sub", "#lfg", "/ban him". */
const HELD = '@#!/_';

/** Nothing said before, or only the name or the link the line starts with: "@name bet". */
const START = String.raw`(?<=^(?:${MARK_SOURCE}|[^\p{L}\p{N}])*)`;
/** What someone says before the word that matters: "oh mb", "yeah alr". */
const OPENING = String.raw`(?<=^(?:${MARK_SOURCE}|[^\p{L}\p{N}])*(?:(?:oh+|ah+|yeah|yea|yh|nah|naw|no|ok|okay|lol|damn|nvm|sry|sorry|yo|hey|bro|well)[^\p{L}\p{N}]+)*)`;
const after = (words: string): string => String.raw`(?<=(?<!\p{L})(?:${words})\s+)`;
const notAfter = (words: string): string => String.raw`(?<!(?<!\p{L})(?:${words})\s+)`;
const next = (words: string): string => String.raw`(?=\s+(?:${words})(?!\p{L}))`;
/** A game or a connection that times out or crashes: nobody was banned, nobody is upset. */
const NOT_A_THING = String.raw`(?<!(?<!\p{L})(?:it|game|stream|servers?|connection|internet|wifi|pc|computer|laptop|phone|discord|session|page|site|website|request|queue|lobby|login|app|browser|bot|kick|twitch)(?:['’]?s)?(?:\s+(?:just|is|was|got|gets?|getting|has|have|keeps?|kept|always|being|been|be|are|were|probably|also))*\s+)`;
const WORD_NEXT = String.raw`(?=\s+\p{L})`;
const HIM = '(him|her|them|me|us|u|you|this guy|that guy|this dude|that dude|bro)';
const BE = String.raw`(?:am|im|i['’]m|is|are|r|was|were|be|been|its|it['’]s|thats|that['’]s|hes|he['’]s|shes|she['’]s|ur|youre|you['’]re)`;

/** What "af" follows: "hard af", never "the af button". */
const FELT = 'funny|dumb|dum|hard|fast|good|cool|weird|fun|annoying|slow|boring|ugly|high|loud|hot|sick|lame|cringe|bad|fat|fake|old|stupid|easy|cute|weak|mad|drunk|scary|rich|clean|strong|broke|big|long|nasty|blind|dirty|crazy|expensive|cold|tired|sad|thick|scared|hungry|sexy|creepy|toxic|late|lazy|quick|messy|corny|wild|young|smart|short|dark|rude|cheap|gross|tall|low|cozy|random|lucky|nice|tight|chill|sweaty|deep|poor|close|heavy|happy|bored|early|overrated|smooth|horny|small|soft|lost|goofy|tasty|jealous|greedy|useless|thirsty|confused|childish|broken';

const SHORTHAND = rules([
  [`${notAfter('too|not')}wild (?:af|asf|as (?:fuck|fk|fck|fuk))${END}`, 'so damn crazy'],
  // "Hard as fuck" came back as "dur comme de la merde", and "hard af" without its force.
  [`${notAfter('too|not|isnt|aint|so|as|just|pretty|very|really')}(?:(?:as|so|just|pretty|very|really|fuckin|fucking) )*(${FELT}) (?:af|asf|as (?:fuck|fk|fck|fuk))${END}`, 'so damn $1'],
  [`(how|what|why|where|who) in (?:the )?tf`, '$1 the fuck'],
  [`${notAfter('or|x|and|the')}y (?:r|are) (?:u|you)`, 'why are you'],
  [`${START}((?:yo|bro) )?y (?:u|you)(?=\\s+(?:so|always|not|angry|mad|sad|here|crying|hating|playing|doing|in|on)(?!\\p{L}))`, '$1why are you'],
  [`(?<=^(?:${MARK_SOURCE}|[^\\p{L}\\p{N}])*(?:(?:yeah|yea|yh|but|and|cuz|bc|bro|fr|nah|lol|omg|omfg|ok|oh)[^\\p{L}\\p{N}]+)*)ik(?=${STOP}|\\s+(?:he|she|it|its|this|that|thats|u|you|ur|youre|they|we|im|i|hes|shes|his|her|my|the|what|why|how|who|but|right|lol)(?!\\p{L}))`, 'I know'],
  [`${after('i|u|you|he|she|we|they|people|always|bro|chat|gotta|could|would')}js(?=\\s+(?!(?:code|coding|files?|scripts?|frameworks?|developers?|devs?|librar(?:y|ies)|and|or|is|are|vs|than|better|worse|with|for|from|in|on|to|react|node|python|ts|html|css)(?!\\p{L}))\\p{L})`, 'just'],
  [`${START}js(?=\\s+(?:do|go|get|say|make|like|one|use|got|saw|want|let|stop|explain|check|watch|play|give|ask|put|tell|wait|ban)(?!\\p{L}))`, 'just'],
  // "Suspicious" said of someone came back as "mistrustful" in French and in German; of a thing it is right.
  [`(${after('i|you|u|he|she|they|we|guy|dude|man|bro|kid|chat|streamer')}(?:am|is|are|r|was|were|be|looks?|seems?|sounds?|acting)|i['’]?m|you['’]?re|ur|he['’]?s|she['’]?s|they['’]?re)((?: (?:so|kinda|really|very|pretty|acting|looking|being|just))*) sus${END}`, '$1$2 shady'],
  [`((?<!(?<!\\p{L})(?:there|here|this|that|it|where)\\s+)(?:is|are|r|was)(?: such)?|what|such|he['’]?s|she['’]?s|you['’]?re|ur) a goat${STOP}`, '$1 a legend'],
  // "My greatest of all time" is nobody.
  [`${after('my|our|your|ur|this|that')}goat(?=${STOP}|\\s+(?:is|was|fr|got|can|will|just|back|right|deserves?)(?!\\p{L}))`, 'legend'],
  // Already, before what is done; alright, everywhere else.
  [`${OPENING}alr(?!\\s+(?:done|did|seen|saw|ate|eaten|gone|know|knew|had|been|was|were|broke|left|took|gave|died|paid|bought|beat|said|told|lost|won|made|have|has|\\p{L}+ed)(?!\\p{L}))`, 'alright'],
  [`${after(`${BE}|an|feel|looks?|doing`)}alr${END}`, 'alright'],
  [`${after('an')}alr`, 'alright'],
  [`${notAfter('an')}alr`, 'already'],
  [`${OPENING}mb${END}`, 'my mistake'],
  [String.raw`${OPENING}mb(?=\s+(?:i|for|on)(?!\p{L}))`, 'my mistake,'],
  [`${after(String.raw`(?:was|does|wrong|thats|that['’]s|its|it['’]s)`)}mb${STOP}`, 'my mistake'],
  [`${notAfter('he|she|they|bro|u|you|dont|don[\'’]t|did|didnt|just|gonna|will|to|the|a|an|another|always|almost|instant|that|this')}rq(?=${END}|\\s+(?:pls|please|i|so|then|for|to|before)(?!\\p{L}))`, 'real quick'],
  [`${START}nt(?! (?:authority|account|server|kernel))`, 'nice try'],
  [String.raw`(?<=[\p{L}\p{N}]\s+)${notAfter('my|the|a|old|new|do|did|does|is|are|was|were|ca|wo|could|would|should|have|has|had')}nt${STOP}`, 'nice try'],
  [`${START}l8r${STOP}`, 'see you later'],
  [`${START}gm${STOP}`, 'good morning'],
  [`${START}gm${next(String.raw`chat|everyone|everybody|all|guys|bro|man|lads|boys|yall|y['’]all|gamers|friends|frens|team|mate|sir|streamer`)}`, 'good morning,'],
  [`${START}((?:yo|ay|hey|oh) )?sup${STOP}`, "$1what's up"],
  [String.raw`${START}((?:yo|ay|hey) )?sup(?=\s+(?!sup|gap|diff|game|main|player|item|champ|role)\p{L}+(?:[^\p{L}]*$|\s+(?:how|hows|did|do|are|what|u|you)(?!\p{L})))`, "$1what's up"],
  [`${notAfter('in|on|through|via|from|using|use|your|ur|the|my|an?|retail|won|find|found')}lfg${STOP}`, "let's fucking go"],
  [`${notAfter('can|be|the|good|big|to|at|in|on|from')}b4(?=\\s+\\p{L})`, 'before'],
  [`${after('ever|that|this|it|us|me|him|here|seen|you|day|week|night|stream|game|never')}b4${END}`, 'before'],
  [`${notAfter('the|my|your|his|her|is|are|probably')}no1${next('is|are|was|else|can|cant|could|cares?|knows?|asked|wants?|does|did|has|had|likes?|plays?|gives?|gave|will|would|even|gonna|believes?|watches|killed|said|says|saying|needs?|gets?')}`, 'no one'],
  [`${after('cares|care|theres|there is|there|with|for')}no1${END}`, 'no one'],
  [`${after('or')}sum${END}`, 'something'],
  [`${after('or')}sum`, 'some'],
  [`${notAfter('the|a|to')}sum${next('like|about|else|new|crazy|wrong|to do|going')}`, 'something'],
  [`${after('do|doing|did|say|said|saying|eat|need|want|got|get|see|hear|know|him|me|us|u|you')}sum${END}`, 'something'],
  [`${after('got|get|want|need|eat|buy|me|us|him|for|throw|least|have|had|make|makes|made|smoke|take|dew')}sum(?=\\s+(?!up)\\p{L})`, 'some'],
  [`(?<=^(?:${MARK_SOURCE}|[^\\p{L}\\p{N}])*|(?<!\\p{L})(?:but|and|cuz|because|so|bro|nah|naw|no|lol|fr|yeah|btw|me|if|that|what|gang|chat)[^\\p{L}\\p{N}]+)ion${next('(?:even |really |ever |be )?(?:know|care|wanna|want|like|think|feel|see|get|need|have|got|give|trust|believe|understand|mind|play|watch|fw|do|gaf|remember|blame|mess|hate|love|eat|drink|mean|gotta|speak)')}`, "I don't"],
  [`${notAfter(String.raw`the|my|his|her|your|ur|our|their|a|whole|entire|and|with|big|for|see|hi|hello|hey|morning|u|love`)}fam${STOP}`, 'bro'],
  [String.raw`${after('do|say|get|got|or|doing|see|eat|saying|need|want')}stg`, 'something'],
  ['i stg', 'I swear'],
  [`${OPENING}stg(?=${STOP}|\\s+(?:i|u|you|he|she|it|we|they|this|that|my|if|bro|chat|every|these|ts|im|its|hes|shes)(?!\\p{L}))`, 'I swear'],
  [`(?<=\\p{L}{2,}\\s+)${notAfter('on|the|in|to|a|at|from|of|with|my|and|for')}stg${STOP}`, 'I swear'],
  // Written for "you're" and for "your".
  [`(?<!-)ure(?=\\s+(?:(?!king|thing|ring|wing|string|morning|evening)\\p{L}+ing|an?|the|so|not|just|too|very|really|right|wrong|good|bad|mad|crazy|funny|cute|slow|fast|late|\\d+k?|such|way|never|always|jsut|on|in|at|gonna|welcome|all|still|already|like|like(?:ly)?|doing|done|kidding)(?!\\p{L}))`, "you're"],
  [`(?<!-)ure${WORD_NEXT}`, 'your'],
  [`${START}((?:yo|bro|nah|and|but|chat|wait) )?tf${next('is|are|was|were|am|do|does|did|u|you|y|r|happened|he|she|they|we|this|that')}`, '$1what the fuck'],
  [`${notAfter('who|what|whats|where|why|how|when|the|a')}tf${next('is|are|was|were|do|does|did')}`, 'what the fuck'],
  [`${notAfter('who|what|whats|where|why|how|when|the')}wtf${next('is|are|was|were|am|do|does|did|happened|r|u|you')}`, 'what the fuck'],
  // "miles to kms": only after what someone is about to do, never beside a distance.
  [`(?<!(?<!\\p{L})(?:miles?|mph|convert\\p{L}*|\\d+)(?!\\p{L}).*)${after("(?:want|need|have|going|about|got|ready|trying|tempted) to|gonna|will|would|wouldve|ill|i['’]ll|id|i['’]d|imma|ima|might|gotta|should|wanna|boutta|finna|rather")}kms${END}`, 'kill myself'],
  [`${notAfter('no|o|teu|seu|meu')}cu${next('later|l8r|soon|tomorrow|tmr|tmrw|tonight|all|guys|then|there|next|in|everyone|around')}`, 'see you'],
  [String.raw`${after('my|ur|your|his|her|their|our|an?|the|new|main|alt|other|another|troll|smurf|fake|bank|steam|twitch|kick|which|whose|old|second|2nd|burner|savings|on')}acc`, 'account'],
  [`${after(`${BE}|i|he|she|they|we|u|you|it|can|did|do|not|lowkey|who|and`)}acc(?=\\s+(?!is|was|got|has)\\p{L})`, 'actually'],
  [`${after('i|im|i[\'’]m')}((?:really |just |so |honestly )?)cba with`, "$1can't deal with"],
  [`(?:im|i['’]m|i) ((?:really |just |so |honestly )?)cba(?: to(?= \\p{L}))`, "I'm $1too lazy to"],
  [`(?:im|i['’]m|i) ((?:really |just |so |honestly )?)cba(?= \\p{L}+ing(?!\\p{L}))`, "I'm $1too lazy for"],
  [`(?:im|i['’]m|i) ((?:really |just |so |honestly )?)cba${END}`, "I'm $1too lazy"],
  [`${START}cba(?: anymore)?${END}`, 'too lazy'],
  [`${START}cba(?: to)?(?= \\p{L})`, 'too lazy to'],
  // "I fw this" likes it, "I'm not fw it" is not into it, "can't fw you" is no match for you.
  [`((?:${BE}|wasnt|wasn['’]t|isnt|isn['’]t|aint|ain['’]t)(?: not| really)*) fw${WORD_NEXT}`, '$1 into'],
  [`${after('i|u|you|they|we|he|she|it|dont|don[\'’]t|doesnt|doesn[\'’]t|didnt|didn[\'’]t|not|do|does|did|still|really|who|would|to|lowkey|lowk|heavily|you[\'’]d|guys|gonna')}fw(?: with)?${WORD_NEXT}`, 'like'],
  [`${START}ts ass${STOP}`, 'this is terrible'],
  [`${START}((?:and|but|cuz|bro|nah|yo|chat|why|when|if) )?ts (so|too)`, '$1this is $2'],
  [`${START}((?:and|but|cuz|bro|nah|yo|chat|why|when|if|is|does) )?ts(?! (?:files?|code|projects?|compiler|config|is a))${WORD_NEXT}`, '$1this'],
  [`${after('hate|love|do|doing|did|play|playing|watch|watching|want|need|about|for|of|on|like|at|with|in|stop|see|seen|believe|got|get|eat|say|said|made|is')}ts${END}`, 'this'],
  [String.raw`${after(`${BE}|really|actually|just|so|always|keeps?|stop`)}pmo`, 'pissing me off'],
  [`(${BE}|so|looks?|sh+i+t*|this|kinda|pretty|lowkey|lowk) tuff${END}`, '$1 cool'],
  [`((?:im|i['’]m|i am|he is|hes|he['’]s|she is|shes|she['’]s|they are|they['’]re|you are|youre|you['’]re|u are|ur|bro is|bros)(?: so| lowkey| lowk| really| actually)*) chopped${END}`, '$1 ugly'],
  [`${START}type shi+t?${STOP}`, 'exactly'],
  // Said for the sound: "goofy ahh" is goofy.
  // "Dumb" that ends a line is "mute" elsewhere.
  [`dumb ahh${END}`, 'stupid'],
  ['(goofy|long|lil|little|big|ugly|freaky|lame|old|broke|corny|weird|sorry|dumb|stupid|boring|trash|bum|crusty|bald|fat|confusing|greedy|musty|random|loud|slow|fake|dry|basic|nerdy|childish) ahh', '$1'],
  [`${START}wb${STOP}`, 'welcome back'],
  [String.raw`${START}wb(?=\s+\p{L}+[^\p{L}]*$)`, 'welcome back'],
  [`(?<=^[^\\p{L}]*(?:hi+|hey+|hello|yo|ayy+)(?:\\s+\\p{L}+)?[^\\p{L}]+)wb${STOP}`, 'welcome back'],
], HELD);

const MAYBE_SHORTHAND =
  /(?<![\p{L}\p{N}])(?:goat|as?f|asf|as fu?c?k|tf|y|ik|js|sus|alr|mb|rq|nt|gm|sup|lfg|l8r|b4|ure|no1|sum|ion|fam|stg|w?tf|kms|cu|acc|cba|fw|ts|pmo|tuff|chopped|shi+t?|ahh|wb)(?![\p{L}\p{N}])/iu;

/** Subtitles, a sandwich, a submarine, a teacher: nobody paid for that one. */
const OTHER_SUB =
  /(?<!\p{L})(?:dub|dubs|dubbed|subtitles?|subway|sandwich|footlong|mayo|submarine|anime|crunchyroll|(?:eng|english|spanish|french|arabic|jp|japanese|korean|kr|chinese|cn|russian|german|hard|soft|closed|read(?:ing)?(?: the)?|super|impact|bench|foot(?:er)?) subs?|(?<!(?<!\p{L})(?:thank|thx|ty|gift|prime|twitch|kick|tier).*)subs? (?:today |yesterday )?(?:at|in) (?:school|class)|(?:sub|substitute) teachers?)(?!\p{L})/iu;
/** "sub in", "subbed off", "sub him out" is a player; "sub 50" is under fifty. */
const NOT_PLAYER = String.raw`(?!\s+(?:in|out|off|on|for (?:him|her|them)|him|her|them|\d))`;
const MINE = 'my|your|ur|his|her|their';

const SUBSCRIPTION = rules([
  [`(?:w+|awesome|great) subs${END}`, 'awesome subscriptions'],
  [`w+ gifted(?: subs?)?${END}`, 'awesome gift subscriptions'],
  [`w+ (\\d+) gifted(?: subs?)?${END}`, 'awesome, $1 gifted subscriptions'],
  [`(\\d+|for the|(?:\\d+|some|few|drop|want|need|get|gimme) more|those|these|another|all the) gifted${END}`, '$1 gifted subscriptions'],
  ['sub ?goal', 'subscription goal'],
  ['sub ?goals', 'subscription goals'],
  ['subs? counts?(?! as| for| toward)', 'subscriber count'],
  [`${notAfter(MINE)}subs?[ -]only(?: mode| chat)?`, 'subscribers-only mode'],
  ['sub badge(s?)', 'subscriber badge$1'],
  ['sub emotes?', 'subscriber emotes'],
  ['sub train', 'subscription train'],
  ['sub bomb', 'shower of gift subscriptions'],
  ['(?:twitch )?prime sub', 'Prime subscription'],
  [`(used?|using|have|got) (${MINE}) (?:free |twitch )?prime(?: sub)?${END}`, '$1 $2 Prime subscription'],
  [String.raw`(gifted|gift|free|tier (?:\d|one|two|three)|t[123]|month|new|kick|twitch|monthly|yearly) sub${NOT_PLAYER}`, '$1 subscription'],
  [String.raw`(gifted|gift|free|tier (?:\d|one|two|three)|t[123]|new|prime|kick|twitch) subs`, '$1 subscriptions'],
  [String.raw`((?:for|get|gets|got|getting|want|wants|gift|gifts|gifted|gifting|buy|bought|win|won|give|gives|gave|cancel(?:l?ing|l?ed)?|lose|lost|renew|extend|enjoy|keep|have|donate|send|hook me up with)(?: me| him| her| us| them| u| you| someone| chat)?(?: the| a| that| my| your| ur| his| her| this| another| one)) sub${NOT_PLAYER}`, '$1 subscription'],
  [String.raw`((?:for|get|gets|got|getting|want|gift|gifts|gifted|gifting|buy|bought|win|won|give|gives|gave|donate|drop|dropped|farm|farms|farming|beg for|need)(?: me| him| her| us| them| u| you| chat)?(?: the| those| these| some| all the| all those| more| so many| \d+k?)?) subs(?!\s+(?:in|out|off|on|from))`, '$1 subscriptions'],
  [String.raw`(${MINE}) sub${next(String.raw`expires?|expired|expiring|ends?|ended|ran out|runs? out|is (?:over|up|about|gone|expiring)|renews?|renewed|streak|anniversary`)}`, '$1 subscription'],
  [String.raw`(${MINE}) subs${END}`, '$1 subscribers'],
  [String.raw`(\d+(?:[.,]\d+)?k|\d{4,}|\d+[.,]\d{3}) subs`, '$1 subscribers'],
  [String.raw`(\d{1,3}) subs(?!\s+(?:in|out|off|on|from))`, '$1 subscriptions'],
  [String.raw`((?:to|gonna|wanna|will|ill|i['’]ll|gotta|just|please|pls|cant|can['’]t|not|never|dont|don['’]t|i|you should|u should)) sub(?=${END}|\s+(?:to|with)(?!\p{L}))`, '$1 subscribe'],
  [String.raw`((?:im|i['’]m|are u|are you|r u|ur|youre|you['’]re|not|aint|ain['’]t|already|been|still|just|jus|have|havent|haven['’]t|finally|i|was|even|everyone|hes|he['’]s|shes|is he)) subbed(?=${END}|\s+(?:to|with|since|too|yet|anymore|for \d|so|here)(?!\p{L}))`, '$1 subscribed'],
  [String.raw`((?:im|i['’]m|am|are|is|not|just|for|from|start|started|stop|worth|and)) subbing(?=${END}|\s+(?:to|with|rn|now|too|for)(?!\p{L}))`, '$1 subscribing'],
  [String.raw`((?:to|and|gonna|wanna|will|ill|i['’]ll|just|i|please|pls|gotta|cant|can['’]t)) resub${END}`, '$1 resubscribe'],
  ['resubbed', 'resubscribed'],
  ['resubbing', 'resubscribing'],
], HELD);

const LIVE = rules([
  [String.raw`(?:drop|leave|give) a follow to(?=\s+(?!get|stay|keep|support|help|see|be|know|receive|join|show|make|catch|not)\p{L})`, 'follow'],
  [`(?:drop|leave|give|hit) ${HIM.replace('|bro', '')} a follow`, 'follow $1'],
  [String.raw`(?:drop|leave|give|hit)(?: the (?:channel|stream|streamer))? a follow`, 'follow the channel'],
  [String.raw`((?:thanks|thank you|thank u|ty|tysm|thx|tyvm)(?: so much| all)?) for the follow`, '$1 for following'],
  [String.raw`((?:thanks|thank you|thank u|ty|tysm|thx|tyvm)(?: so much| all)?) for the host`, '$1 for hosting my stream'],
  // Capitals keep them the names they are: "a raid" is a police raid in Spanish, kicks are kicks, bits are pieces.
  [String.raw`((?:thanks|thank you|thank u|ty|tysm|thx|tyvm|w)(?: so much| sm| all)? for the) raid`, '$1 RAID'],
  [String.raw`((?:for the|gifted|sent|send|gave|donated|donate|cheered)(?: \d+)?) kicks`, '$1 KICKS'],
  [String.raw`(for the|gave) bits`, '$1 Bits'],
  [`(someone|somebody|anyone|mods?|chat|can u|can you|did u|did you|please|pls|to|gotta|and) clip (it|that|this)${END}`, '$1 make a clip of $2'],
  [`${START}clip (it|that|this)${END}`, 'make a clip of $1'],
  [`(i|we|someone|somebody|who|u|you|he|she|they|chat|anyone|already|just|one)( just| already)? clipped (it|that|this)${END}`, '$1$2 made a clip of $3'],
  [`${START}clipped${STOP}`, 'saved as a clip'],
  [`${notAfter('nice|best|which|a|an|the|good|your|that|this|his|her|new|great|my|only|every|other|real|top|worst|bad|one|game')}mod ${HIM.replace('|bro', '')}(?=${END}|\\s+(?:pls|please|already))`, 'make $1 a moderator'],
  [`modded ${HIM}${END}`, 'made $1 a moderator'],
  [`awesome mods${STOP}`, 'awesome moderators'],
  [`${START}mods(?:[^\\p{L}\\p{N}]+mods)*${STOP}`, 'moderators'],
  [`${START}((?:(?:mods?|please|pls|just|omg|lol) )*)ban ${HIM}${STOP}`, '$1ban $2 from the chat'],
  [`${START}banned${STOP}`, 'banned from the chat'],
  [`timed ${HIM} out`, 'temporarily banned $1'],
  [`(mods? |please |pls |can u |can you |just |to |gonna |will |dont |don['’]t )time ${HIM} out`, '$1temporarily ban $2'],
  [`${after('get|gets|getting|got|be|been|is|was|were|are|im|i[\'’]m|just|hes|he[\'’]s')}${NOT_A_THING}timed out(?!\\s+(?:perfectly|well|nicely|by the (?:server|game|connection)|because of the (?:server|connection)))`, 'temporarily banned'],
  [`(mods? |please |pls |just |can u |can you |to |gonna |dont )?timeout ${HIM}`, '$1temporarily ban $2'],
  [String.raw`(\d+ ?(?:s|secs?|seconds?|m|mins?|minutes?|h|hrs?|hours?|days?|d)) timeout`, '$1 temporary ban'],
  // A lurker in a shooter hides, in StarCraft it is a unit; in a chat it watches without a word.
  [String.raw`((?:im|i['’]m|i am|ill be|i['’]ll be|just|was|been|be|still|only|always|for|mostly|usually|back to|and|have fun|happy|enjoy)) lurking(?!\s+(?:mid|a|b|at|behind|around|in|near|on)(?!\p{L}))`, '$1 watching without chatting'],
  [`${START}lurking(?=${STOP}|\\s+(?:while|at work|for|today|tonight|rn|now)(?!\\p{L}))`, 'watching without chatting'],
  [String.raw`((?:i|ill|i['’]ll|imma|ima|gonna|gotta|to|just|only|will|can|should|and)) lurk(?!\s+(?:mid|a|b|at|behind|around|in|near|on)(?!\p{L}))`, '$1 watch without chatting'],
  [`(for|enjoy) (?:the|your|ur) lurk${END}`, '$1 watching without chatting'],
  [`have a (?:good|nice|great) lurk${END}`, 'enjoy watching without chatting'],
  [`((?:${BE}|just|usually|mostly|always|only) an?) lurker${END}`, '$1 silent viewer'],
  [`((?:hi+|hey|hello|ty|thx|thanks|thank you|shoutout|love|fellow|welcome)(?: to| for| the| all| my| you| u)*) lurkers`, '$1 silent viewers'],
  [`(are|is|r)(?: the| there)? drops (?:on|enabled|active)${END}`, '$1 the drops enabled'],
  [String.raw`((?:any|the|get|getting|claim|claimed|for|from|no|these|my|got|of|with|about|twitch|kick|stream|gta|rust)) drops(?=${END}|\s+(?:work|working|broken|on|here|for this|available|enabled|today|yet)(?!\p{L}))`, '$1 DROPS'],
], HELD);

const IT_IS = String.raw`(?:that|this|it|shit|song|game|show|movie|stream|food|map|update|he|she|bro)(?:['’]?s| is| was)`;
const GAME = '(?:game|match|round|lead|series|map|set|finals?)';

/** After the W, what is no verdict on what follows: "W or L", "w key", "W he did it". */
const NO_PRAISE = String.raw`(?!w+(?!\p{L})|l+(?!\p{L})|(?:or|for|in|and|if|by|from|with|on|at|to|the|that|this|today|again|lol|as|is|was|gifted|take|when|because|vs|should|could|would|wasnt|isnt|arent|didnt|dont|thought|think|only|get(?! (?:the|him|her|them|it|that)(?!\p{L}))|(?:him|her|them)(?=\s+\p{L})|gets|got|dis|dat|wit|word|raid|ass|yapping|mogged|mogging|lock|muted|rizz|best|back|everybody|keys?|keybinds?|button|press|tap|spam|held|holding|down|up|no|but|so|i|he|she|we|they|you|u)(?!\p{L}))`;
const PRAISE = String.raw`${START}w{1,6}(?=\s+${NO_PRAISE}\p{L}\S*(?:\s+\S+){0,9}\s*$)`;

/** Words and expressions Google takes for the ordinary ones, where the line shows the chat sense: "I bet 5 bucks" and "piss off the boss" go as typed. */
const SLANG_WORDS = rules([
  // A verdict on what follows: "W stream" came back as "Gagnez le stream". Not "great", which is a size too: "grand accident".
  // A sentence of its own: "WWW love you".
  [`${START}w{1,6}(?=\\s+(?:happy (?:birthday|bday|b-day|new year|holidays|christmas|for|to)|love (?:you|u|this|that|it|the)|thanks?|ty|tysm|congrats|congratulations|finally|alright|not (?:bad|gonna|even)|get (?:the|him|her|them|it|that)|about time|welcome|glad|proud)(?!\\p{L}))`, 'awesome,'],
  [`${START}w{1,6} true${STOP}`, 'so true'],
  [PRAISE, 'awesome'],
  [`${START}(?:alr|alright|aight|ight|ok|okay) bet${STOP}`, 'alright, got it'],
  [`${START}((?:yeah|yea|oh|say less) )?bet${STOP}`, '$1got it'],
  [`${START}say less${STOP}`, 'got it'],
  [String.raw`(?<=^(?:${MARK_SOURCE}|[^\p{L}\p{N}])*(?:(?:so|very|actually|holy|w|ww) )*)based${STOP}`, 'well said'],
  [`${START}(?:w+ )?facts${STOP}`, 'so true'],
  [`(that['’]?s|its|it['’]s) facts${END}`, '$1 true'],
  [`(?:spitting|spittin|speaking) (?:facts|fax)`, 'telling the truth'],
  [`${START}so real${STOP}`, 'so true'],
  [`${START}no shot(?! (?:on target|on goal|clock))`, 'no way'],
  [String.raw`(?<!(?:believe|rely|based|depends?|faith|trust|hands|lean|focus|call|swear|on|calling|up)\s+)on god(?=${END}|\s+(?:i|u|you|he|she|it|we|they|this|that|the|bro|im|its|thats|wtf|no|if)(?!\p{L}))`, 'I swear'],
  [`((?:cannot|can['’]?t|cant)) be (?:fr|for real)(?: fr)?`, '$1 be serious'],
  [`${OPENING}be (?:fr|for real)`, 'be serious'],
  [`((?:lol|lmao+|lmfao+|haha\\p{L}*|omg)[^\\p{L}]*)i['’]?m dead${STOP}`, "$1I'm dying of laughter"],
  [`i['’]?m dead(?=[^\\p{L}\\p{N}]*(?:lol|lma+o+|lmfa+o+|haha\\p{L}*|[💀😭😂🤣]))`, "I'm dying of laughter"],
  [`((?:that|this|it)(?:['’]?s| is)(?: so| actually| pretty| just| absolutely)*) wild${END}`, '$1 crazy'],
  [`(just |gotta |to |and )?(?:take|hold) (?:the|that|this|your|ur) l${END}`, '$1accept defeat'],
  [`took (?:the|that|an|a) l${END}`, 'lost'],
  [String.raw`(${IT_IS}|are|so|looks?|pure|straight|absolute|actual|gun|car|skin)((?: is)?(?: so| such| pure| straight| actual| absolute| complete| lowkey| kinda)*) ass${END}`, '$1$2 terrible'],
  ['dogwater', 'garbage'],
  [`(is|be|was|looks|look|so|absolutely)((?: so| absolutely| frickin['’g]?| fucking)*) bussin['’g]?${END}`, '$1$2 delicious'],
  [`((?:has|have|had|got|no|more|her|his|your|ur|my|their|that|the|this|clean|hard|insane|some)) drip(?=${END}|\\s+(?:is|was)(?!\\p{L}))`, '$1 style'],
  [`((?:has|have|had|got|no|her|his|your|ur|my|got the)) swag${END}`, '$1 style'],
  ['rizz up', 'charm'],
  ['rizzing(?: up)?', 'charming'],
  [`rizzed (him|her|them|me|you|us) up`, 'charmed $1'],
  ['rizzed(?: up)?', 'charmed'],
  [`(so|absolute|absolutely|is|was|actual) peak${END}`, '$1 amazing'],
  ['peak (content|cinema|fiction|music|gaming|gameplay|entertainment|comedy|television|tv|stream|streaming|storytelling)', 'amazing $1'],
  [`((?:that|this|song|track|beat|food|it|shit|clip|fit)(?:['’]?s| is)(?: so| actually)?) (?:gas|lit)${END}`, '$1 amazing'],
  [`goes (?:so |too |kinda )?hard(?! (?:on|at|to|in|with|for))${END}`, 'is amazing'],
  ['would go (?:so |kinda |crazy )?hard', 'would be amazing'],
  [`(is|was|are)(?: just| actually| absolutely)? (?:crazy|nasty|diabolical) work${END}`, '$1 insane'],
  [`(is|was|that['’]?s|this is|absolutely|proper|its|it['’]s) mental${END}`, '$1 insane'],
  ['yapping', 'talking nonstop'],
  ['yapped', 'talked nonstop'],
  ['yaps', 'talks nonstop'],
  ['yappers', 'chatterboxes'],
  ['yapper', 'chatterbox'],
  ['yap(?: yap)*', 'talk'],
  [`((?:gonna|to|will|would|bouta|boutta|about to|might|finna|he['’]?ll|i['’]?ll|ill|you['’]?ll|dont|don['’]t|bro)) crash ?out(?! (?:on the|of|in|at|early)(?!\\p{L}))`, '$1 have a meltdown'],
  [`${NOT_A_THING}crashing out`, 'having a meltdown'],
  ['crash ?outs', 'meltdowns'],
  [String.raw`(?<!(?:car|plane|race|will|servers?|games?|to)\s+)(?:crashout|crash out(?! (?:there|here|of|on|in)(?!\p{L})))`, 'meltdown'],
  ['aura farming', 'trying to look cool'],
  ['aura farm', 'try to look cool'],
  [`((?:an?|what a|such a|bigger|biggest|huge|no\\.?1|number one|\\p{L}+) )glazer${END}`, '$1flatterer'],
  ['ragebaiting (us|him|her|them|me|u|you|chat|everyone|people|the chat)', 'provoking $1'],
  [`((?:is|was|this|that['’]?s|its|it['’]s|obvious|pure|actual)) (?:ragebait|rage bait)${END}`, '$1 a provocation'],
  ['(?<!is |s )(?:ragebait|rage bait) (us|him|her|them|me|chat)', 'provoke $1'],
  [`((?:${BE}|just|still|u|you|they|bro)) coping(?: so| this)?(?: hard)?(?! with)${END}`, '$1 in denial'],
  [`((?:this|the|new|pure|massive|huge|insane|that['’]?s|w+|great|so much|hard)) cope${END}`, '$1 denial'],
  ['malding', 'furious'],
  [`((?:${BE}|u|you|bro|they|he|she)(?: actually| really| just| fucking)*) tweakin(?:g|['’])?(?! the| my| his| your| it| with)${END}`, '$1 acting crazy'],
  ['backseating', 'giving unsolicited advice'],
  ['backseaters?', 'people who give unsolicited advice'],
  ['no backseat(?:ing)?(?: gaming| gamers?)?', 'no unsolicited advice'],
  [`((?:to|gonna|dont|don['’]t|stop|please|pls|not|cant|can['’]t|will|chat)) backseat(?! of|s| driv)${END}`, '$1 give unsolicited advice'],
  ['flexing on (him|her|them|me|you|u|us|everyone)', 'showing off to $1'],
  [`flexing(?=${END}| on| his| her| their| my| your| ur| that| the)`, 'showing off'],
  [`((?:(?<!it )to|gonna|dont|don['’]t|just|wanna)) flex${END}`, '$1 show off'],
  ['mogging', 'outclassing'],
  ['mogged', 'outclassed'],
  ['mogs', 'outclasses'],
  [`((?:to|will|would|gonna|can|cant|can['’]t|they|you|u|i)) mog`, '$1 outclass'],
  [`gooning|jorking?(?: it(?!['’]))?`, 'jerking off'],
  ['jork it', 'jerk off'],
  ['run it back', 'do it again'],
  ['running it down(?: mid)?(?! (?:the|to|for) )', 'losing on purpose'],
  ['run it down mid', 'lose on purpose'],
  [`((?:${BE}|stop|keep|keeps|u|just|considered)) inting(?! (?:sion|elise|support|style))`, '$1 dying on purpose'],
  [`threw (the|this|that|our|my) (${GAME})${END}`, 'lost $1 $2 on purpose'],
  [`throw (the|this|that|our|my) (${GAME})${END}`, 'lose $1 $2 on purpose'],
  [`throwing (the|this|that|our|my) (${GAME})${END}`, 'losing $1 $2 on purpose'],
  [`sold (this|that|our|my) (${GAME})${END}`, 'ruined $1 $2'],
  ['sold (the|this|my|our|your|ur) parlay', 'ruined $1 combined bet'],
  [String.raw`griefing(?=\s+(?:your|ur|my|his|her|their|our|the|this|us|him|them|me|you|u|everyone)(?!\p{L}))`, 'sabotaging'],
  ['griefing', 'sabotaging the game'],
  ['griefed', 'sabotaged'],
  [`((?:they|he|she|you|u|to|gonna|dont|don['’]t|straight up)) grief${END}`, '$1 sabotage the game'],
  [`(?:clutched)(?: up| it)?${END}`, 'pulled it off under pressure'],
  ['clutch up', 'pull it off under pressure'],
  [`(what a|holy|insane|sick|crazy|huge|big|great|that) clutch${END}`, '$1 last-second save'],
  [`whiffed(?=${END}| that| the| it| his| every)`, 'missed'],
  [`((?:(?:he|she|bro|u|you|i|this guy|that guy) ${BE}|${BE} (?:he|she|bro|u|you|they|this guy|that guy)|im|i['’]m|hes|he['’]s|shes|she['’]s|ur|youre|you['’]re)(?: not| just| probably| clearly| definitely)?) a smurf${END}`, '$1 playing on a low-rank account'],
  [`(his|my|your|ur|her|a|the) smurf(?: acc(?:ount)?)?${END}`, '$1 secondary account'],
  ['smurfing', 'playing on a low-rank account'],
  ['smoked (him|them|her|me|you|us|u|this guy|that guy)(?! (?:an?|some|out) )', 'destroyed $1'],
  [`got (?:smoked|absolutely smoked)${END}`, 'got destroyed'],
  [`(got|getting|get) roasted${END}`, '$1 made fun of'],
  [`roasted (him|them|her|me|you|us|u|chat)${END}`, 'made fun of $1'],
  [String.raw`(?<!(?<!\p{L})(?:subs?|subbed|dubbed|anime|watch\p{L}*|hate|prefer|like|love|hear|heard|english|voices?|episodes?)(?!\p{L}).*)((?:big|ez|easy|huge|another|massive|the|this|that['’]?s a|get|got|take|took|a)) dub${END}`, '$1 win'],
  [`((?:for|worth|spent|spend|made|make|paid|pay|cost|costs|won|win|lost|lose|owe|owes|bet|drop|dropped|down|up)(?: like| about| over| me| him| you)*) (\\d+) (?:racks|bands)${END}`, '$1 $2 thousand dollars'],
  [`${START}(\\d+) (?:racks|bands)${STOP}`, '$1 thousand dollars'],
  ['parlay(s?)', 'combined bet$1'],
  [`${START}bottled it${STOP}`, 'cracked under pressure'],
  [`(he|she|they|we|u|you|bro|\\p{L}+) bottled (?:it|the ${GAME})${END}`, '$1 cracked under pressure'],
  [`(just|i|he|she|bros?|they) tapped in${END}`, '$1 tuned in'],
  [`(he|she|bro|they|i|and|just|u|you|have|has|of) dipped${END}`, '$1 left'],
  // Not the popcorn: "it is still salty", "the fries are still salty".
  [`(?<!(?<!\\p{L})(?:it|(?:the|this|that|these|those) \\p{L}+|this|that|these|those|food|popcorn|fries|chips)(?:['’]?s| is| are| was| were)? )still salty${STOP}`, 'still upset'],
  [`(is|are|been|was|['’]s) popping off${END}`, '$1 doing amazingly well'],
  [`((?:this|it|i|he|she|we|they|u|you|bro|chat|im|i['’]m|hes|he['’]s|shes|she['’]s)(?: is| are| am| about| just| really| finna| bouta)* (?:will|gonna|would|to|bouta)) pop off${END}`, '$1 do amazingly well'],
  [`(${BE}|just|were) vibing${END}`, '$1 having a good time'],
  ['my g(?! ?(?:keys?|spot|string|pro|sync|fuel|wagon|hub|\\d))', 'my friend'],
  ['fair play to', 'well done to'],
  [`${START}fair play${STOP}`, 'well done'],
  [`${START}piss off${STOP}`, 'fuck off'],
], HELD);

/** Nearly every line holds none of these. */
const MAYBE_SLANG_WORD =
  /(?<!\p{L})(?:w{1,6}(?!\p{L})|bet|less|based|facts|fax|real|shot|god|fr|dead|wild|l(?!\p{L})|ass|dogw|buss|drip|swag|rizz|peak|gas|lit|hard|work|mental|yap|crash|aura|glazer|rage|cop[ei]|mald|tweak|backs|flex|mog|goon|jork|back(?!\p{L})|down|int|thr[eo]w|sold|grief|clutch|whiff|smurf|smoked|roasted|dub|racks|bands|parlay|bottled|tapped|dipped|salty|pop|vibing|g(?!\p{L})|fair|piss|beat)/iu;

const PRAISING = new RegExp(PRAISE, 'iu');
/** The verdict said again: "WW mom WW dad", "WW stream WW". Not "WW craft and WW build". */
const PRAISED_TOO = /(?<=[^\s,])(?<!(?<!\p{L})(?:and|or|the|an?|is|to|for|but|with|big))\s+w{2,6}(?=\s+\p{L})/giu;
const PRAISED_AGAIN = new RegExp(String.raw`\s+w{2,6}(?=(?:${MARK_SOURCE}|[^\p{L}\p{N}])*$)`, 'giu');
/** "W Marcus": a name alone, in capitals, holds better as the subject ("awesome Marcus" came back as a "marco", a frame). */
const PRAISED_NAME = new RegExp(String.raw`^\s+(?!(?:Subs?|Mods?)(?!\p{L}))(\p{Lu}\p{Ll}+(?: \p{Lu}\p{Ll}+)?)(?=(?:${MARK_SOURCE}|[^\p{L}\p{N}])*$)`, 'u');
/** Its two words are common ones, in small letters above all. */
const PRAISED_CITY = new RegExp(String.raw`^\s+vice city(?=(?:${MARK_SOURCE}|[^\p{L}\p{N}])*$)`, 'iu');

const MAYBE_LIVE = /sub|gifted|prime|follow|host|raid|kicks|bits|clip|mod|banned|ban |time|lurk|drops/i;

function say(text: string, list: Rule[]): string {
  let out = text;
  for (const [re, plain] of list) out = out.replace(re, plain);
  return out;
}

function sayPraise(text: string): string {
  const w = PRAISING.exec(text);
  if (!w) return text;
  const before = text.slice(0, w.index);
  const praised = text.slice(w.index + w[0].length).replace(PRAISED_AGAIN, '').replace(PRAISED_TOO, ', awesome').replace(PRAISED_CITY, ' Vice City');
  return PRAISED_NAME.test(praised) ? before + praised.replace(PRAISED_NAME, '$1 is awesome') : before + w[0] + praised;
}

export function sayInContext(text: string): string {
  let out = sayPraise(text);
  if (MAYBE_SLANG_WORD.test(out)) out = say(out, SLANG_WORDS);
  if (MAYBE_SHORTHAND.test(out)) out = say(out, SHORTHAND);
  if (!MAYBE_LIVE.test(out)) return out;
  if (!OTHER_SUB.test(out)) out = say(out, SUBSCRIPTION);
  return say(out, LIVE);
}
