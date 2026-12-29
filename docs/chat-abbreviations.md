# Chat spelling said in full: the words, their pages, and the words left out

`src/content/chatSlang.ts` (the `ABBREVIATED` table, and `tqt` in `WORDS`) writes these in full before a line goes to the engine, only when the
line is surely in that language. The message on screen never changes. A word is here only with two pages that give it and one reading in a chat.
Pages read on 2026-12-26 with an automatic reading tool, not by eye; `trkl`, `stv`, `amk`, `waggie` and the Turkish -yo pages were read the day before.

The measurement: 547 test lines, two blind judges, 269 better and 50 worse, for the five languages as a whole, on a table that also held some of
the words left out below. It says nothing of each word alone. Finnish was measured too, gained nothing, and is not here.

Some are left as typed where the words around them say something else, or may: "mtn dew", "mon forfait mtn", "un nouveau vrm" (an avatar), "ipv 6" with no number before it,
"noapte bn" ("bună"), and `mn` in Romanian except after "la", "cu" and the like, as it may be "mâine" (tomorrow). The rules are in `NOT_THERE`. In a line all in
capitals, a dozen that are also names (`mtn`, `bcp`, `krl`) stay too.

`vgm` is "volgens mij" and video game music: it is written in full only where the first fits, opening or ending what is said or beside the verb, and not
after an article, a preposition or an adjective ("naar vgm", "prachtige vgm"). `en sah` after "to be" is "sérieux" ("elle est en sah").

## English

`src/content/abbreviations.ts` spells these out before the line goes to the engine, for a reader in another language. The message on screen never
changes. Each has a page of the English Wiktionary that gives this sense (read 2026-12-28; the link is on the word), and Google left it as typed or
read it as something else, alone or in a sentence. Alone, `wdym` came back as "fumée" (read as Polish), `idgaf` as "je vais" (Welsh), `hru` as "le jeu"
(Czech), `kys` as "baiser" (Danish).

**Anywhere**: no language of the extension writes these letters for anything else. Spelled out in a line that reads as English, and in a line made only of
chat abbreviations and words like "bro" or "lol", on any channel.

[idgaf](https://en.wiktionary.org/wiki/idgaf) I don't give a fuck, [idfk](https://en.wiktionary.org/wiki/idfk) I don't fucking know, [idrc](https://en.wiktionary.org/wiki/idrc) I don't really care, [idts](https://en.wiktionary.org/wiki/idts) I don't think so, [idgi](https://en.wiktionary.org/wiki/idgi) I don't get it, [iykyk](https://en.wiktionary.org/wiki/iykyk) if you know, you know, [ykwim](https://en.wiktionary.org/wiki/ykwim) you know what I mean, [wbu](https://en.wiktionary.org/wiki/wbu) what about you, [wya](https://en.wiktionary.org/wiki/wya) where are you, [wth](https://en.wiktionary.org/wiki/wth) what the hell, [wdyt](https://en.wiktionary.org/wiki/WDYT) what do you think, [stfu](https://en.wiktionary.org/wiki/stfu) shut the fuck up, [sybau](https://en.wiktionary.org/wiki/sybau) shut the fuck up, [gtfo](https://en.wiktionary.org/wiki/gtfo) get the fuck out, [gtfoh](https://en.wiktionary.org/wiki/GTFOH) get the fuck out of here, [ikyfl](https://en.wiktionary.org/wiki/ikyfl) you're fucking lying, [smfh](https://en.wiktionary.org/wiki/SMFH) disappointing, [ihy](https://en.wiktionary.org/wiki/ihy) I hate you, [ilysm](https://en.wiktionary.org/wiki/ilysm) I love you so much, [tysm](https://en.wiktionary.org/wiki/tysm) thank you so much, [tyvm](https://en.wiktionary.org/wiki/tyvm) thank you very much, [nty](https://en.wiktionary.org/wiki/nty) no thank you, [yw](https://en.wiktionary.org/wiki/yw) you're welcome, [brb](https://en.wiktionary.org/wiki/brb) be right back, [gtg](https://en.wiktionary.org/wiki/gtg) gotta go, [ttyl](https://en.wiktionary.org/wiki/ttyl) talk to you later, [omw](https://en.wiktionary.org/wiki/omw) on my way, [hmu](https://en.wiktionary.org/wiki/hmu) contact me, [icymi](https://en.wiktionary.org/wiki/icymi) in case you missed it. So are the older `hbu` `idc` `idek` `iirc` `ikr` `istg` `lmk` `nvm` `ofc` `smh` `tbh` `wdym` `wyd`.

**English only**: spelled out in a line that reads as English, or alone on a channel in English. Elsewhere the line leaves as typed.

[idec](https://en.wiktionary.org/wiki/idec) I don't even care, [wym](https://en.wiktionary.org/wiki/wym) what do you mean, [wtv](https://en.wiktionary.org/wiki/wtv) whatever, [wsp](https://en.wiktionary.org/wiki/wsp) what's up, [wsg](https://en.wiktionary.org/wiki/wsg) what's up, [hru](https://en.wiktionary.org/wiki/hru) how are you, [ffs](https://en.wiktionary.org/wiki/ffs) for fuck's sake, [fml](https://en.wiktionary.org/wiki/fml) my life is fucked, [jfc](https://en.wiktionary.org/wiki/jfc) fucking hell, [mfs](https://en.wiktionary.org/wiki/mfs) motherfuckers, [kys](https://en.wiktionary.org/wiki/kys) kill yourself, [ily](https://en.wiktionary.org/wiki/ily) I love you, [oml](https://en.wiktionary.org/wiki/oml) oh my god, [ty](https://en.wiktionary.org/wiki/ty) thank you, [np](https://en.wiktionary.org/wiki/np) no problem, [nbd](https://en.wiktionary.org/wiki/nbd) no big deal, [gn](https://en.wiktionary.org/wiki/gn) good night, [tmi](https://en.wiktionary.org/wiki/TMI) too much information, [ftw](https://en.wiktionary.org/wiki/ftw) for the win, [nvr](https://en.wiktionary.org/wiki/nvr) never, [tmr](https://en.wiktionary.org/wiki/tmr) tomorrow, [tmrw](https://en.wiktionary.org/wiki/tmrw) tomorrow, [lwk](https://en.wiktionary.org/wiki/lwk) (low-key).

### From what the chat writes

The second pass (2026-12-28) starts from 382,648 different lines of English channels: the short forms no dictionary holds, by frequency, crossed with the 57,346
titles of the English Wiktionary's categories for abbreviations, internet slang, texting and video games. A form is added when Google gets it wrong today and right after.

Measured on 220 rewritten lines drawn at random, before and after, on Google in French, Spanish and German (637 pairs that differ), read blind by two models that had
to find the whole line right: both did for 89 before and 426 after. They preferred the line as it was in 37 and 31 pairs. Three kinds of line that lost were then corrected
("go to b4", "sus someone", "WW subs"), and the sample was not read again.

[tdy](https://en.wiktionary.org/wiki/tdy) today, [tn](https://en.wiktionary.org/wiki/tn) tonight, [g2g](https://en.wiktionary.org/wiki/G2G) gotta go, [l8r](https://en.wiktionary.org/wiki/l8r) later, [gr8](https://en.wiktionary.org/wiki/gr8) great, [w8](https://en.wiktionary.org/wiki/w8) wait, [any1](https://en.wiktionary.org/wiki/any1) anyone, [some1](https://en.wiktionary.org/wiki/some1) someone, [every1](https://en.wiktionary.org/wiki/every1) everyone, [cya](https://en.wiktionary.org/wiki/cya) see you, [otw](https://en.wiktionary.org/wiki/OTW) on the way, [atm](https://en.wiktionary.org/wiki/ATM) right now, [omds](https://en.wiktionary.org/wiki/omds) oh my god, [yk](https://en.wiktionary.org/wiki/yk) you know, [fym](https://en.wiktionary.org/wiki/fym) what the fuck do you mean, [wtaf](https://en.wiktionary.org/wiki/wtaf) what the actual fuck, [smd](https://en.wiktionary.org/wiki/smd) suck my dick, [tfw](https://en.wiktionary.org/wiki/tfw) that feeling when, [gj](https://en.wiktionary.org/wiki/gj) good job, [gz](https://en.wiktionary.org/wiki/gz) congratulations, [gratz](https://en.wiktionary.org/wiki/gratz) congratulations, [ull](https://en.wiktionary.org/wiki/ull) you'll, [bcs](https://en.wiktionary.org/wiki/bcs) because, [bouta](https://en.wiktionary.org/wiki/bouta) about to, [typa](https://en.wiktionary.org/wiki/typa) type of, [allat](https://en.wiktionary.org/wiki/allat) all that, [gaf](https://en.wiktionary.org/wiki/gaf) give a fuck, [smt](https://en.wiktionary.org/wiki/smt) something, [sumn](https://en.wiktionary.org/wiki/sumn) something, [gud](https://en.wiktionary.org/wiki/gud) good, [rly](https://en.wiktionary.org/wiki/rly) really, [rlly](https://en.wiktionary.org/wiki/rlly) really, [defo](https://en.wiktionary.org/wiki/defo) definitely, [deffo](https://en.wiktionary.org/wiki/deffo) definitely, [probs](https://en.wiktionary.org/wiki/probs) probably, [deadass](https://en.wiktionary.org/wiki/deadass) seriously, [sus](https://en.wiktionary.org/wiki/sus) suspicious, [ded](https://en.wiktionary.org/wiki/ded) dead, [crine](https://en.wiktionary.org/wiki/crine) crying, [bs](https://en.wiktionary.org/wiki/bs) bullshit, [fk](https://en.wiktionary.org/wiki/fk) fuck, [fuk](https://en.wiktionary.org/wiki/fuk) fuck, [fkn](https://en.wiktionary.org/wiki/fkn) fucking, [pmo](https://en.wiktionary.org/wiki/pmo) pisses me off, [dih](https://en.wiktionary.org/wiki/dih) dick, [shi](https://en.wiktionary.org/wiki/shi) shit, [cuh](https://en.wiktionary.org/wiki/cuh) bro, [bruv](https://en.wiktionary.org/wiki/bruv) bro, [blud](https://en.wiktionary.org/wiki/blud) bro, [gng](https://en.wiktionary.org/wiki/gng) bro, [vro](https://en.wiktionary.org/wiki/vro) bro, [unc](https://en.wiktionary.org/wiki/unc) old man, [vc](https://en.wiktionary.org/wiki/VC) voice chat, [afk](https://en.wiktionary.org/wiki/AFK) (kept, in capitals). `fkin`, `mfer` and `shii` are spellings of words above and have no page of their own. The last letter may be held down (`idgaff`, `frrr`).

**In a sentence only** (`src/content/englishInContext.ts`), where the words beside them settle the sense: [ure](https://en.wiktionary.org/wiki/ure) (you're, or your), [alr](https://en.wiktionary.org/wiki/alr), [mb](https://en.wiktionary.org/wiki/mb), [rq](https://en.wiktionary.org/wiki/rq), [gm](https://en.wiktionary.org/wiki/gm), [sup](https://en.wiktionary.org/wiki/sup), [lfg](https://en.wiktionary.org/wiki/LFG), [b4](https://en.wiktionary.org/wiki/b4), [ion](https://en.wiktionary.org/wiki/ion) (I don't),
[fam](https://en.wiktionary.org/wiki/fam), [stg](https://en.wiktionary.org/wiki/stg), [tf](https://en.wiktionary.org/wiki/tf), [cu](https://en.wiktionary.org/wiki/CU), [acc](https://en.wiktionary.org/wiki/acc), [cba](https://en.wiktionary.org/wiki/cba), [fw](https://en.wiktionary.org/wiki/fw), [ts](https://en.wiktionary.org/wiki/ts), [tuff](https://en.wiktionary.org/wiki/tuff), [type shi](https://en.wiktionary.org/wiki/type_shi), [ahh](https://en.wiktionary.org/wiki/ahh), [wb](https://en.wiktionary.org/wiki/wb), [nt](https://www.urbandictionary.com/define.php?term=nt) (nice try), `no1` (no one).

**The words of a live stream**: "tysm for the sub" came back in French as "merci beaucoup pour le sous". `sub`, `subs`, `gifted`, `sub goal`, `subbed`, `prime sub`, `follow`, `raid`, `clip that`, `mod him`, `ban him`,
`timeout`, `lurking` and `drops` are written so that a channel's subscription, raid or moderator is understood. Subtitles ("sub or dub", "eng sub"), a player ("sub him in"), the sandwich and "sub 50" stay as typed.

**Slang in full words**, only where the line shows the chat sense: "I bet 5 bucks", "a baseball cap", "the peak of the mountain" and "he dipped his fries" go as typed.
[bet](https://en.wiktionary.org/wiki/bet), [say less](https://en.wiktionary.org/wiki/say_less), [based](https://en.wiktionary.org/wiki/based), [facts](https://en.wiktionary.org/wiki/facts), [no shot](https://en.wiktionary.org/wiki/no_shot), [on God](https://en.wiktionary.org/wiki/on_God), [wild](https://en.wiktionary.org/wiki/wild), [take the L](https://en.wiktionary.org/wiki/take_the_L), [ass](https://en.wiktionary.org/wiki/ass), [dogwater](https://en.wiktionary.org/wiki/dogwater), [bussin'](https://en.wiktionary.org/wiki/bussin'), [drip](https://en.wiktionary.org/wiki/drip), [swag](https://en.wiktionary.org/wiki/swag), [rizz up](https://en.wiktionary.org/wiki/rizz_up), [peak](https://en.wiktionary.org/wiki/peak), [go hard](https://en.wiktionary.org/wiki/go_hard), [yap](https://en.wiktionary.org/wiki/yap), [crash out](https://en.wiktionary.org/wiki/crash_out), [aura farming](https://en.wiktionary.org/wiki/aura_farming), [ragebait](https://en.wiktionary.org/wiki/ragebait), [cope](https://en.wiktionary.org/wiki/cope), [malding](https://en.wiktionary.org/wiki/malding), [tweak](https://en.wiktionary.org/wiki/tweak), [backseat](https://en.wiktionary.org/wiki/backseat), [flex](https://en.wiktionary.org/wiki/flex), [mog](https://en.wiktionary.org/wiki/mog), [goon](https://en.wiktionary.org/wiki/goon), [jork](https://en.wiktionary.org/wiki/jork), [int](https://en.wiktionary.org/wiki/int), [throw](https://en.wiktionary.org/wiki/throw), [grief](https://en.wiktionary.org/wiki/grief), [dub](https://en.wiktionary.org/wiki/dub), [parlay](https://en.wiktionary.org/wiki/parlay), [dip](https://en.wiktionary.org/wiki/dip).
`my g`, `run it back`, `run it down mid` and `smurf` have no page there with that sense: they were read in the chat itself.

**Checked on ordinary English**: the 2,044,152 English sentences of [Tatoeba](https://tatoeba.org) (CC BY 2.0, read outside the repository) go through the same code. 599 changed with the second pass as first written, 491 of them already before it (416 for `goat`, the animal); 74 do now, each read and each in the chat sense ("Quit yapping!", "He looks sus.").

### Third pass: what the judges still refused

The lines the second pass left wrong were sorted by cause (2026-12-29), and the largest causes that a rule can settle were corrected:

- `af`, `asf` and "as fuck" after an adjective: "so damn hard" keeps the force, where "hard as fuck" came back in French as "dur comme de la merde".
- [goat](https://en.wiktionary.org/wiki/GOAT) is "legend" in "my goat" said to someone and in "what a goat", where "the greatest of all time" broke the sentence. Everywhere, "legend" lost to it in front of the judges (37 lines right for 51). The animal and an emote code (`:goat:`) stay.
- [lock in](https://en.wiktionary.org/wiki/lock_in) at the end of what is said is "focus", and "he is so locked in" or "chat is locked in" is focused: Google wrote "enfermé". "He is locked in" alone stays: the ordinary sentences of Tatoeba say it of a door. So does picking a champion ("lock in" and a name).
- [sus](https://en.wiktionary.org/wiki/sus) said of someone is "shady": "suspicious" came back as "méfiant", which is said of the one who suspects. Of a thing it stays "suspicious".
- [ik](https://en.wiktionary.org/wiki/ik) I know, [js](https://en.wiktionary.org/wiki/js) just, `y r u` why are you, `how in tf` how the fuck, in a sentence only.
- [ight](https://en.wiktionary.org/wiki/ight) alright, [srsly](https://en.wiktionary.org/wiki/srsly) seriously: twenty words that MultiLexNorm puts in full were tried on real chat lines. `finna` and `boutta` did better too, but word for word they give "I going to go": they wait for the variant that adds the verb (`phonetic-english`, docs/translation-variants.md). `tryna`, `gunna`, `ima`, `hella`, `bruh`, `convo` and `n` did not.
- `ig` beside "link", "story" or a colon is Instagram.

Measured on 130 lines never judged before (390 translations by Google into French, Spanish and German), read blind by two models that had to find the whole line right:
both did for 127 before and 263 after, and 9 were lost. On another 90 lines about `w`, `l` and `ig`: 8 of 268 before, 152 after. What the judges and a code review found
in those samples was then corrected, and the words above were added; the samples were not read again.

### What exists already

Read on 2026-12-28 and 2026-12-29, complete projects first. None is copied here.

| Project | Licence | Why it is not used |
| --- | --- | --- |
| [ekphrasis](https://github.com/cbaziotis/ekphrasis) (Python, 2025) | MIT | The nearest whole project. Its slang is a list of 5,441 entries replaced word by word. On 120 lines drawn at random among those it or this table changes (269 pairs), both judges found 81 right with it and 174 with this table: "sus" becomes "see you soon", "up" becomes "what is up" |
| [TwitchChatTranslator](https://github.com/Alban1911/TwitchChatTranslator) (JavaScript, 2026) | MIT | Translates chat, with nothing for slang |
| [WoW-Translator](https://github.com/Pirson-s-Addons/WoW-Translator) (Lua, 2026) | MIT | 173 words of one game |
| [byt5-small-multilexnorm2021-en](https://huggingface.co/ufal/byt5-small-multilexnorm2021-en) (model, 2023) | Apache-2.0 | 1.2 GB: too heavy for a browser. Not measured |
| [genz-slang-t5-small](https://huggingface.co/universalgamingfen1/genz-slang-t5-small) (model) | Apache-2.0 | 242 MB, trained on data its page does not name. Not measured |
| [MoNoise](https://bitbucket.org/robvanderg/monoise) (C++) | GPL-3.0 | The licence does not fit an MIT extension, and it needs 4 to 8 GB of memory |
| [internet-slang](https://www.npmjs.com/package/internet-slang) (npm, 2020) | ISC | A list of 2,864 entries, without the sense a sentence gives |

Corpora were used to measure and to find gaps, never copied: [MultiLexNorm](https://bitbucket.org/robvanderg/multilexnorm) (4,917 English messages put in full by hand), a public set of Twitch lines (CC BY-SA) and
Wiktionary as extracted by [kaikki.org](https://kaikki.org) (CC BY-SA). MultiLexNorm is what showed the `w` that means "with".

What the same letters are elsewhere:

| Word | Elsewhere |
| --- | --- |
| `ty` | "you" in [Czech, Polish and Slovak](https://en.wiktionary.org/wiki/ty), and a first name in English ("Ty won") |
| `np` | [np.](https://en.wiktionary.org/wiki/np.), "for example" in Polish |
| `w` | the key of a champion ("max w first"), and "with" ("w my mom"), which is written so; a small `w` is a win only where a verdict is due ("got the w") |
| `VC`, `ATM` | in capitals, Vice City and the cash machine: they go as typed, unless the whole line is in capitals or, for `VC`, the line holds a sure sign of the voice chat ("join VC", "listen in VC", a mic, a teammate, League) |
| `smd` | a part soldered on a circuit board ("my SMD order", "smd is hard to solder"): the insult is told to someone and ends there |
| `hru` | "game" in [Czech](https://en.wiktionary.org/wiki/hru) and Slovak ("za hru") |
| `kys` | "kiss" in [Danish](https://en.wiktionary.org/wiki/kys) |
| `ong` | "bee" in [Vietnamese](https://en.wiktionary.org/wiki/ong), an NGO in French, Spanish and Portuguese |
| `gn` | the national guard in [Spanish](https://en.wiktionary.org/wiki/GN), natural gas in French |
| `wsp` | [WhatsApp](https://textslangmeaning.com/wsp-meaning/) in Spanish ("pasame tu wsp") |
| `tmr` | an insult in [Peruvian Spanish](https://en.wiktionary.org/wiki/tmr) |
| `ffs` | the Swiss railways in [Italian](https://en.wiktionary.org/wiki/FFS) |
| `fml` | "família" in [Portuguese](https://en.wiktionary.org/wiki/fml) |
| `ily` | "such" in old [Hungarian](https://en.wiktionary.org/wiki/ily) |
| `jk` | a schoolgirl in [Japanese](https://en.wiktionary.org/wiki/JK) |
| `imo` | "potato" in [Japanese](https://en.wiktionary.org/wiki/imo) typed in Latin letters |
| `rn` | a Brazilian state in [Portuguese](https://en.wiktionary.org/wiki/RN), a road in French |
| `fs` | the state railways in [Italian](https://en.wiktionary.org/wiki/FS) |

Measured on 435,319 real chat lines in 38 languages: 163 lines change, and every one of the 100 on channels in another language is written in English or is only
abbreviations. `ty` first changed nine Czech, Polish and Slovak lines that read as English ("ty nikdy nejsi right"); it is now thanks only at the end of what is said, or
before someone or "for".

Left as typed:

| Word | Why |
| --- | --- |
| `lfg` beside a game or a rank | "looking for group" |
| `mb` after a number, `kms` after a number or alone | Megabytes, kilometres; `kms` is also "kill myself", and a wrong guess there is worse than none |
| `rq` in "he rq again" | "ragequit" as a verb: "real quick" only ends what is said |
| `g2g` elsewhere than at the start of what is said | A shop for game accounts, and "good to go" |
| `sum`, `ntm`, `wit`, `gc`, `wr`, `pb`, `pos`, `ign` | Several senses in English |
| `og` `op` `dm` `diff` `gg` `wp` | Understood, or words of games the reader knows; `og` is "and" in Danish and Norwegian |
| `naw` `m8` `sth` `prob` `grats` `innit` `ye` | Google is no better with them in full |
| `caught in 4k`, `ff`, `rizz`, `ragebaiting` alone, `huzz`, `type beat` | Two readings in three were no better, or worse, than Google alone |
| `he sold`, `he choked`, `is cooking`, `cracked`, `feeding`, `ratio`, `sleeper`, `aura`, `down bad`, `skill issue` | An ordinary sense as often as the slang, or already understood |
| `sold my game`, `smoked`, `roasted`, `racks`, `bands`, `bottled it`, `tapped in`, `salty`, `fair play`, `piss off`, `mental`, `crazy work`, `clutched`, `whiffed`, a "30 second timeout" | Nothing in the sentence tells the slang from the ordinary sense: they were in the second pass, and a reading on ordinary English took them out |
| `on god` ending a sentence, `he timed out` | "He relies totally on God", and a connection that drops |
| `goat` in small letters, unless someone is called one | The animal |
| `smd`, `atm`, unless the words around them settle it | The soldered part, the cash machine |
| `fwiw` `fafo` | Google is no better with them in full |
| `idk` `omfg` `imho` `afaik` `asap` `smth` `abt` `obv` `prolly` `tryna` `imma` `lemme` | Google already gets them |
| `istfg` `idfwu` `wydm` `hifw` `idkwym` | No page found |
| `gg` `wp` `ez` `pog` `kekw` and the like | Emotes and game words stay as they are (`src/shared/glossary.ts`) |

## Portuguese

| Word | In full | Pages |
| --- | --- | --- |
| `tbm` `hj` `agr` `mto` `qnd` | também, hoje, agora, muito, quando | [1](https://thebrazilianways.com/how-brazilians-text-the-abbreviations-you-should-know/) [2](https://philipebrazuca.com/pt-br/girias-de-internet-em-portugues/) |
| `vcs` `vdd` `oq` `ngm` `dnv` | vocês, verdade, o que, ninguém, de novo | [1](https://caminhoslanguages.com/br/blog/brazilian-internet-slang/) [2](https://rioandlearn.com/brazilian-slang-dictionary/) |
| `qm` | quem | [1](https://verbeto.com/portuguese-words/texting-abbreviations) [2](https://streetsmartbrazil.com/texting-abbreviations-brazilians-use/) |
| `mn` | mano | [1](https://streetsmartbrazil.com/texting-abbreviations-brazilians-use/) [2](https://gshow.globo.com/tv/mais-voce/noticia/veja-lista-de-abreviacoes-usadas-pelos-jovens-em-troca-de-mensagens-na-internet.ghtml) |
| `tamo` | estamos | [1](https://thebrazilianways.com/how-brazilians-text-the-abbreviations-you-should-know/) [2](https://en.wiktionary.org/wiki/tamo) |
| `krl` | caralho | [1](https://verbeto.com/portuguese-words/texting-abbreviations) [2](https://en.wiktionary.org/wiki/krl) |
| `carai` | caralho | [1](https://en.wiktionary.org/wiki/carai) [2](https://silviogommes.blogspot.com/2017/03/dicionario-giriogues-dialetal-brasileiro_6.html) |
| `td` before bem, bom, certo, isso | tudo | [1](https://verbeto.com/portuguese-words/texting-abbreviations) [2](https://thebrazilianways.com/how-brazilians-text-the-abbreviations-you-should-know/) |

## French

| Word | In full | Pages |
| --- | --- | --- |
| `bcp` `mtn` | beaucoup, maintenant | [1](https://www.mimichat.fr/wp/lexique-abreviations-tchat/) [2](https://libekoo.me/guides/lexique-du-tchat/) |
| `msg` | message | [1](https://www.mimichat.fr/wp/lexique-abreviations-tchat/) [2](https://lingoculture.com/blog/vocab/french-texting/) |
| `tqt` | ne t'inquiète pas | [1](https://www.mimichat.fr/wp/lexique-abreviations-tchat/) [2](https://lingoculture.com/blog/vocab/french-texting/) |
| `dcp` | du coup | [1](https://libekoo.me/guides/lexique-du-tchat/) [2](https://meltingmots.com/blog/mdr-ptdr-slt-jpp-le-dico-des-abreviations-du-tchat/) |
| `ducoup` | du coup | [1](https://fr.wiktionary.org/wiki/ducoup) [2](https://presse.signesetsens.com/webinaire/les-abreviations-courantes-en-langage-sms-et-leurs-significations.html) |
| `qd` | quand | [1](https://fr.wiktionary.org/wiki/qd) [2](https://preply.com/fr/blog/abreviations-en-francais/) |
| `vrm` | vraiment | [1](https://fr.wiktionary.org/wiki/vrm) [2](https://lingoculture.com/blog/vocab/french-texting/) |
| `trkl` | tranquille | [1](https://fr.vikidia.org/wiki/Liste_d%27abr%C3%A9viations_SMS) [2](https://thesis.dial.uclouvain.be/bitstreams/242c4881-b0f5-444e-a8e5-d01262777a0c/download) |
| `stv` | si tu veux | [1](https://thesis.dial.uclouvain.be/bitstreams/242c4881-b0f5-444e-a8e5-d01262777a0c/download) [2](https://www.paysansdelaloire.fr/articles/decoder-ce-que-disent-les-jeunes-88480/) |
| `jsuis` `jpense` | je suis, je pense | [1](https://libekoo.me/guides/lexique-du-tchat/) [2, the rule](https://sms.linguistik.uzh.ch/_media/03_processing/normalization_fra.pdf) |
| `jme` | je me | [1](https://fr.wiktionary.org/wiki/jme) [2](https://www.ohlalafrenchcourse.com/en/blog/article/35-spoken-french-shortcuts-to-finally-understand-native-speakers) |
| `jvais` `jveux` `jcrois` | je vais, je veux, je crois | Both pages give the rule, not these spellings: `je` loses its e before any verb, and is glued to it. [1](https://www.lawlessfrench.com/grammar/informal-pronouns/) [2](https://sms.linguistik.uzh.ch/_media/03_processing/normalization_fra.pdf) |
| `en sah` `sah quel plaisir` `t'es sah` | franchement, franchement quel plaisir, t'es sérieux | [1](https://www.laculturegenerale.com/sah-definition-signification-origine-arabe/) [2](https://www.lefigaro.fr/langue-francaise/expressions-francaises/sah-quel-plaisir-que-veut-dire-cette-expression-adolescente-20221024) |
| `tt` in fixed phrases | tout | [1](https://preply.com/fr/blog/abreviations-en-francais/) [2](https://www.mimichat.fr/wp/lexique-abreviations-tchat/) |

## Dutch

| Word | In full | Pages |
| --- | --- | --- |
| `gwn` `sws` `idd` `wrm` `vgm` | gewoon, sowieso, inderdaad, waarom, volgens mij | [1](https://learn-dutch.com/blog/dutch-texting-abbreviations) [2](https://doenormaal.app/dutch-texting-abbreviations/) |
| `ipv` | in plaats van | [1](https://doenormaal.app/dutch-texting-abbreviations/) [2](https://diydutch.com/dutch-chat-slang/) |
| `eig` | eigenlijk | [1](https://schrijf.be/nl/blog/sms-taal) [2](https://en.wiktionary.org/wiki/eig) |
| `kheb` | ik heb | [1](https://elon.io/grammar/dutch/register/chat-and-texting) [2](https://repository.uantwerpen.be/docman/irua/58b41c/139101.pdf) |
| `goe` | goed | [1](https://www.vlaanderen.be/team-taaladvies/taaladviezen/tussentaal-kenmerken) [2](https://www.dialectloket.be/tekst/sociolinguistiek/jongerentaal/chattaal/) |
| `waggie` | auto | [1](https://webwoordenboek.nl/kenniscentrum/wat-is-een-waggie) [2](https://en.wiktionary.org/wiki/waggie) |

## Turkish

| Word | In full | Pages |
| --- | --- | --- |
| `knk` | kanka | [1](https://www.turkish.academy/post/texting-and-internet-slang-in-turkish) [2](https://turklogic.com/blog/turkish-slang-and-texting-abbreviations-kanka-tmm-slm/) |
| `amk` | amına koyayım | [1](https://www.turkish.academy/post/texting-and-internet-slang-in-turkish) [2](https://www.wikiwand.com/en/dictionary/amk) |
| `olm` | oğlum | [1](https://www.turkish.academy/post/texting-and-internet-slang-in-turkish) [2](https://en.wiktionary.org/wiki/olm) |
| `geliyo` `diyo` `oluyo` | geliyor, diyor, oluyor | Both pages give the rule, -yor typed -yo. [1](https://dergipark.org.tr/tr/download/article-file/6269638) [2](https://elon.io/grammar/turkish/register/colloquial) |
| `bişi` | bir şey, except beside words of cooking: it is also a fried dough | [1](https://en.wiktionary.org/wiki/bi%C5%9Fi) [2](https://trykaiwa.com/blog/turkish-social-media-language-guide-realistic) |

## Romanian

| Word | In full | Pages |
| --- | --- | --- |
| `plm` | pula mea | [1](https://en.wiktionary.org/wiki/plm) [2](https://journals.unibuc.ro/index.php/tal/article/view/1345) |
| `nush` | nu știu | [1](https://www.lovelanguages.io/learn/en/ro/romanian-texting-slang-chat-with-your-partner/) [2](https://acedtraduceri.ro/traducerea-conversatiilor-din-mediul-online/) |
| `bn` | bine | [1](https://www.lovelanguages.io/learn/en/ro/romanian-texting-slang-chat-with-your-partner/) [2](https://acedtraduceri.ro/traducerea-conversatiilor-din-mediul-online/) |
| `mn` | mine | [1](https://journals.unibuc.ro/index.php/tal/article/view/1345) [2](https://www.libertatea.ro/stiri/dictionar-de-prescurtari-pentru-parinti-bagaciosi-afla-ce-scrie-copilul-tau-pe-mess-1125958) |

## Left out

| Language | Word | Why |
| --- | --- | --- |
| pt | `aq` | "aqui", and an insult in Turkish chats |
| pt | `td` elsewhere | "tudo" or "todo" ("td mundo") |
| pt | `slc` | "você é louco" on two pages, "se liga" or "sei lá" on [a third](https://www.semanticar.com.br/blog/abreviacoes-internet-significado) |
| pt | `paia` | "ruim", and a sausage in [Priberam](https://dicionario.priberam.org/paia) |
| pt | `ent` `crl` | One page (Wiktionary) |
| pt | `nois` `homi` | No page gives them so spelled as a chat abbreviation. "nóis" has its accent there |
| fr | `tt` elsewhere | "tout", "toute", "toutes", "tous", and "t'étais" or "tais-toi" on some pages |
| fr | `sah` alone | "vraiment", "sérieux" or "sincère": no single word fits, says [this page](https://www.dictionnaires.com/ado/sah.html) |
| fr | `dinguerie` | Something stupid or something great, says [this lexicon](https://julienbarret.com/wp-content/uploads/2023/11/APPRENDS-LES-BAILS-lexique-du-91-Julien-Barret.pdf) |
| fr | `cmb` `fdp` | "combien" or an insult; an insult or "frais de port". Both in [the Wiktionnaire's list](https://fr.wiktionary.org/wiki/Annexe:Liste_de_termes_d%E2%80%99argot_Internet) |
| fr | `vasy` | Pages have "vazy" and "vazi", not this spelling |
| fr | `ref` | "référence", a referee, a referral |
| tr | `aq` `mk` | Also a raid and Mortal Kombat |
| tr | `olum` | "oğlum", and "ölüm" (death) without its dots |
| tr | `bide` | "bir de", and the bathroom fixture |
| tr | `hb` | "hoş bulduk", and a large online shop in everyday typing |
| tr | `knka` `suan` `bı` | No page found |
| ro | `vb` | "vorbim", "vorbă", "vorbește" |
