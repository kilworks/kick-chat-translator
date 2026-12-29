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
| `og` `op` `js` `dm` `diff` `gg` `wp` | Understood, or words of games the reader knows; `og` is "and" in Danish and Norwegian |
| `naw` `m8` `sth` `prob` `grats` `innit` `ye` | Google is no better with them in full |
| `caught in 4k`, `ff`, `rizz`, `ragebaiting` alone, `huzz`, `type beat` | Two readings in three were no better, or worse, than Google alone |
| `he sold`, `he choked`, `is cooking`, `locked in`, `cracked`, `feeding`, `ratio`, `sleeper`, `aura`, `down bad`, `skill issue` | An ordinary sense as often as the slang, or already understood |
| `sold my game`, `smoked`, `roasted`, `racks`, `bands`, `bottled it`, `tapped in`, `salty`, `fair play`, `piss off`, `mental`, `crazy work`, `clutched`, `whiffed`, a "30 second timeout" | Nothing in the sentence tells the slang from the ordinary sense: they were in the second pass, and a reading on ordinary English took them out |
| `on god` ending a sentence, `he timed out` | "He relies totally on God", and a connection that drops |
| `goat` in small letters, unless someone is called one | The animal |
| `smd`, `atm`, unless the words around them settle it | The soldered part, the cash machine |
| `fwiw` `fafo` | Google is no better with them in full |
| `idk` `omfg` `imho` `afaik` `asap` `smth` `srsly` `abt` `obv` `prolly` `finna` `boutta` `tryna` `imma` `lemme` | Google already gets them |
| `istfg` `idfwu` `wydm` `hifw` `idkwym` | No page found |
| `gg` `wp` `ez` `pog` `kekw` and the like | Emotes and game words stay as they are (`src/shared/glossary.ts`) |

## Spanish, Portuguese, German, Russian, Polish and Turkish, from what the chat writes

The second pass outside English (2026-12-28). It starts from 460,194 different Twitch lines of channels in these languages: the short forms no dictionary holds,
and those the English Wiktionary marks as abbreviation, slang or internet, by frequency. A word is added when Google gets it wrong today and right after, and a page gives its sense.
Links go to the Wiktionary in English unless said. A few are spellings of the word beside them and have no page of their own (`vrga`, `esque`, `mlks`, `diggah`, `tkm`).

Measured on lines drawn at random among those that change, before and after, on Google in English and French, read blind by two models that had to find the whole line right.
None of these lines had been translated or judged while choosing the words. `amq` and `net`, which lost, were taken out after the reading with their 111 lines, two exceptions were added ("eig." inside a sentence, "проходит ток"), and the sample was not read again.

| Language | Lines read | Both right, before | Both right, after | Both prefer after | Both prefer before | Chat lines that change |
| --- | --- | --- | --- | --- | --- | --- |
| Spanish | 100 | 13 | 47 | 51 | 0 | 2,759 of 125,091 |
| Portuguese | 98 | 13 | 46 | 45 | 1 | 328 of 25,044 |
| German | 83 | 21 | 37 | 23 | 3 | 727 of 109,877 |
| Russian | 100 | 23 | 58 | 52 | 3 | 4,562 of 186,108 |
| Polish | 25 | 2 | 17 | 19 | 0 | 113 of 14,074 |
| Turkish | 6 | 1 | 3 | 3 | 0 | too few to tell |

**Turkish**: only 2,414 different chat lines were found, so the words come from 53,131 public tweets, and Google already reads most of them. Four words and a few whole lines are added, no more.
**Arabic**: nothing is added. 389 different chat lines were found, nearly all from one channel, and tweets are not chat. Google does miss some of what the tweets hold
(`فشخ` "very", `تكفى` "please", `مزز`), which is where to start when there is Arabic chat to measure on.

**Spanish**: [we](https://en.wiktionary.org/wiki/we) and wey, dude, [kbron](https://en.wiktionary.org/wiki/kbron) cabrón, [mrd](https://en.wiktionary.org/wiki/mrd) mierda, [mrda](https://en.wiktionary.org/wiki/mrda) mierda, [vrg](https://en.wiktionary.org/wiki/vrg) verga, [alv](https://en.wiktionary.org/wiki/alv) a la verga, [hdp](https://en.wiktionary.org/wiki/hdp) hijo de puta, [ptm](https://en.wiktionary.org/wiki/ptm) a curse, [ctm](https://en.wiktionary.org/wiki/ctm) a curse, or a son of a bitch after "ese", [csm](https://en.wiktionary.org/wiki/csm) the same, [pta](https://en.wiktionary.org/wiki/pta) puta, [pto](https://en.wiktionary.org/wiki/pto) puto, [neta](https://en.wiktionary.org/wiki/neta) "la neta", the truth, [vdd](https://en.wiktionary.org/wiki/vdd) verdad, [nd](https://en.wiktionary.org/wiki/nd) nada, [ns](https://en.wiktionary.org/wiki/ns) no sé, [esq](https://en.wiktionary.org/wiki/esq) es que, [qn](https://en.wiktionary.org/wiki/qn) quien, [ps](https://en.wiktionary.org/wiki/ps) pues, [tkm](https://en.wiktionary.org/wiki/tkm) te quiero mucho, [bn](https://en.wiktionary.org/wiki/bn) bien, [manco](https://en.wiktionary.org/wiki/manco) a bad player,
[nms](https://www.urbandictionary.com/define.php?term=nms) no mames, [dsp](https://migaku.com/blog/spanish/spanish-internet-slang) después, `ke` que ([MultiLexNorm](https://huggingface.co/datasets/robvanderg/MultiLexNorm)). `we` leaves as "bro": "güey" came back as "cool" or "crazy" 7 times in 32 (16 lines, in two languages).
Alone on a line: [nel](https://en.wiktionary.org/wiki/nel) no, [chale](https://en.wiktionary.org/wiki/chale) what a pity, [fome](https://en.wiktionary.org/wiki/fome) boring, `a huevo` ([huevo](https://en.wiktionary.org/wiki/huevo)) of course.

**Portuguese**: [crl](https://en.wiktionary.org/wiki/crl) caralho, [mlk](https://en.wiktionary.org/wiki/mlk) moleque, [nd](https://en.wiktionary.org/wiki/nd) nada, [msm](https://en.wiktionary.org/wiki/msm) mesmo, [gnt](https://en.wiktionary.org/wiki/gnt) gente, [cmg](https://en.wiktionary.org/wiki/cmg) comigo, [dms](https://en.wiktionary.org/wiki/dms) demais, [mds](https://en.wiktionary.org/wiki/mds) meu Deus, [vsf](https://en.wiktionary.org/wiki/vsf) vai se foder, [tnc](https://en.wiktionary.org/wiki/tnc) tomar no cu, [pprt](https://en.wiktionary.org/wiki/pprt) papo reto, seriously, [sla](https://en.wiktionary.org/wiki/sla) sei lá, [sdds](https://en.wiktionary.org/wiki/sdds) saudades, [ctz](https://en.wiktionary.org/wiki/ctz) certeza, [véi](https://en.wiktionary.org/wiki/v%C3%A9i) mano, [kd](https://en.wiktionary.org/wiki/kd) cadê, [resenha](https://en.wiktionary.org/wiki/resenha) fun, [tropa](https://en.wiktionary.org/wiki/tropa) the chat, when it is spoken to, [paia](https://en.wiktionary.org/wiki/paia) bad,
[sepa](https://www.dicionarioinformal.com.br/sep%C3%A1/) talvez, [tlg](https://www.dicionarioinformal.com.br/tlg/) tá ligado, [jgr](https://www.dicionarioinformal.com.br/jgr/) jogar, [brabo](https://en.wiktionary.org/wiki/bravo#Portuguese) great. Alone: [salve](https://en.wiktionary.org/wiki/salve) hello.

**German**: [eig](https://en.wiktionary.org/wiki/eig) eigentlich, [jz](https://en.wiktionary.org/wiki/jz) jetzt, [nd](https://en.wiktionary.org/wiki/nd) nicht, [ned](https://en.wiktionary.org/wiki/ned) nicht, [ka](https://en.wiktionary.org/wiki/ka) keine Ahnung, [wsl](https://en.wiktionary.org/wiki/wsl) wahrscheinlich, [zsm](https://en.wiktionary.org/wiki/zsm) zusammen, [iwo](https://en.wiktionary.org/wiki/iwo) irgendwo, [iwas](https://en.wiktionary.org/wiki/iwas) irgendwas, [iwer](https://en.wiktionary.org/wiki/iwer) irgendwer, [iwann](https://en.wiktionary.org/wiki/iwann) irgendwann, [mmn](https://en.wiktionary.org/wiki/mmn) meiner Meinung nach, [kb](https://en.wiktionary.org/wiki/kb) kein Bock, [gn8](https://en.wiktionary.org/wiki/gn8) gute Nacht, [digga](https://en.wiktionary.org/wiki/digga) and digger, bro, [bre](https://en.wiktionary.org/wiki/bre) bro, [safe](https://en.wiktionary.org/wiki/safe) for sure,
[kp](https://de.wiktionary.org/wiki/kp) keine Ahnung, [gz](https://de.wiktionary.org/wiki/gz) Glückwunsch, [eigtl](https://de.wiktionary.org/wiki/eigtl.) eigentlich, [unnormal](https://de.wiktionary.org/wiki/unnormal) extremely, [alda](https://www.thelocal.de/20200218/german-word-of-the-day-alter) Alter, `jtz` jetzt, `vll` vielleicht and `wasn` was denn ([MultiLexNorm](https://huggingface.co/datasets/robvanderg/MultiLexNorm)).
Alone: [n8](https://en.wiktionary.org/wiki/n8) good night, [bodenlos](https://en.wiktionary.org/wiki/bodenlos) outrageous, [ehre](https://en.wiktionary.org/wiki/ehre) respect.

**Russian**: [мб](https://en.wiktionary.org/wiki/%D0%BC%D0%B1) может быть, [хз](https://en.wiktionary.org/wiki/%D1%85%D0%B7) не знаю, [ток](https://en.wiktionary.org/wiki/%D1%82%D0%BE%D0%BA) только, [прост](https://en.wiktionary.org/wiki/%D0%BF%D1%80%D0%BE%D1%81%D1%82) просто, [тож](https://en.wiktionary.org/wiki/%D1%82%D0%BE%D0%B6) тоже, [эт](https://en.wiktionary.org/wiki/%D1%8D%D1%82) это, [ваще](https://en.wiktionary.org/wiki/%D0%B2%D0%B0%D1%89%D0%B5) вообще, [поч](https://en.wiktionary.org/wiki/%D0%BF%D0%BE%D1%87) почему, [лан](https://en.wiktionary.org/wiki/%D0%BB%D0%B0%D0%BD) ладно, [пон](https://en.wiktionary.org/wiki/%D0%BF%D0%BE%D0%BD) понятно, [пж](https://en.wiktionary.org/wiki/%D0%BF%D0%B6) пожалуйста, [плиз](https://en.wiktionary.org/wiki/%D0%BF%D0%BB%D0%B8%D0%B7) пожалуйста, [спс](https://en.wiktionary.org/wiki/%D1%81%D0%BF%D1%81) спасибо, [акк](https://en.wiktionary.org/wiki/%D0%B0%D0%BA%D0%BA) аккаунт, [ии](https://en.wiktionary.org/wiki/%D0%B8%D0%B8) ИИ, [др](https://en.wiktionary.org/wiki/%D0%B4%D1%80) "с др", happy birthday, [катка](https://en.wiktionary.org/wiki/%D0%BA%D0%B0%D1%82%D0%BA%D0%B0) a match, [ппц](https://en.wiktionary.org/wiki/%D0%BF%D0%BF%D1%86) a curse,
[сча](https://en.wiktionary.org/wiki/%D1%81%D0%B5%D0%B9%D1%87%D0%B0%D1%81) сейчас, [крч](https://ru.wiktionary.org/wiki/%D0%BA%D1%80%D1%87) короче, [збс](https://ru.wiktionary.org/wiki/%D0%B7%D0%B1%D1%81) great, [рофл](https://ru.wiktionary.org/wiki/%D1%80%D0%BE%D1%84%D0%BB) a joke, [го](https://ru.wiktionary.org/wiki/%D0%B3%D0%BE) let's,
[скока and тока](https://elon.io/grammar/russian/regional/colloquial-vs-standard) сколько, только, [ку](https://terminy.info/jargon/dictionaries-of-teen-slang/ku) hi, [дароу](https://terminy.info/jargon/dictionaries-of-teen-slang/darou) hi, [рил](https://terminy.info/jargon/dictionaries-of-teen-slang/ril) реально, [бтв](https://terminy.info/jargon/dictionaries-of-teen-slang/btv) кстати,
[впадлу](https://terminy.info/jargon/dictionaries-of-teen-slang/vpadlu) can't be bothered, [офк](https://antislang.ru/%D0%B7%D0%BD%D0%B0%D1%87%D0%B5%D0%BD%D0%B8%D0%B5-%D1%81%D0%BB%D0%BE%D0%B2%D0%B0/%D0%BE%D1%84%D0%BA) of course, [всм](https://terminy.info/jargon/dictionaries-of-teen-slang/vsm) в смысле, [анлак](https://cyber.sports.ru/cs/blogs/3583339.html) bad luck, [тг](https://mel.fm/novosti/473298-tg-gosting-i-ril-nazvany-samyye-populyarnyye-slengovyyeslova-kotoryye-ispolzuyut-rossiyane) Telegram,
[лудик and деп](https://www.psychologies.ru/articles/kto-takie-ludiki-i-chto-takoe-depy-kak-lyubov-k-investiciyam-i-legkomu-zarabotku-stala-memom/) a gambler, a deposit, [лудка](https://speach.uk/terms/ludka) gambling. `плз` is пожалуйста and `скок` a short скока. Alone: [нзч](https://terminy.info/jargon/dictionaries-of-teen-slang/nzch) you're welcome.

**Polish**: [beka](https://en.wiktionary.org/wiki/beka) funny, [nwm](https://en.wiktionary.org/wiki/nwm) nie wiem, [mordo](https://en.wiktionary.org/wiki/mordo) mate, [rel](https://pl.wiktionary.org/wiki/rel) I agree, [wsm](https://www.eska.pl/news/imo-wsm-btw-co-oznaczaja-mlodziezowe-skory-tego-na-pewno-nie-wiedziales-aa-fFUu-sXKt-pQVm.html) w sumie, [zw](https://www.eska.pl/news/mlodziezowe-skroty-2019-co-znacza-kmwtw-zw-imo-btw-idk-poznaj-jezyk-nastolatkow-aa-zss1-31eB-sFmZ.html) zaraz wracam, `okurwa` o kurwa in one word.
Alone: [git](https://en.wiktionary.org/wiki/git) fine, [jprdl](https://en.wiktionary.org/wiki/jprdl) a curse, [sztos](https://en.wiktionary.org/wiki/sztos) great.

**Turkish**: [tmm](https://en.wiktionary.org/wiki/tmm) tamam, [moruk](https://en.wiktionary.org/wiki/moruk) mate, [cnm](https://turkishclass101.com/blog/?p=2257) canım. Alone: [sg](https://en.wiktionary.org/wiki/sg) siktir git (inside a line it was a game's word 7 times in 8), [sa](https://en.wiktionary.org/wiki/sa) selamün aleyküm, [dimi](https://en.wiktionary.org/wiki/dimi) değil mi.

Left as typed where the words around say something else: "we are the champions", "la ps 5", "50 мб", "тик ток", "im safe", "gold digger", "a tropa do exército", "fazer a resenha do filme", "ficou brabo" (angry), "meu kd", "пошли на каток", "джони деп", "ответ прост", "сыграем в го", "ток" and "тока" beside a wire or a volt, `деп` where Kazakh says "that", "quedó manco" beside a hand, "das ist unnormal", "hab ka Zeit", "bir moruk", "o zw. zawodowym", `nms` said for "nomás". Found by reading what changed in 3.8 million Tatoeba sentences, 3.6 million film subtitles and 135,000 chat lines of these six languages.

| Word | Why it is left out |
| --- | --- |
| es `q` `pq` `xq` `tmb` `porfa` `k`, pt `q` `n` `vc` `mt` `tb` `pq` `obg`, ru `щас` `норм` `че` `чел` `кста`, de `aufm` `ausm` `nen`, tr `bi` `şuan` `nolur` `burda` and typed -yo | Google already gets them, or is no better with them in full |
| es `nose` `wn` `weon` | "no se" before a verb; a friend or an idiot: the readers were split |
| tr `oç` `tşk` alone on a line | Read without their marks they are OC, and TSK, the army |
| es `predi`, pt `bgl` `bglh`, ru `седня` `чтоль` `споки`, tr `eyw` | Better in full, but no page found that gives the word |
| ru `харош` | "Well done", and "enough" |
| pt `fds` | "foda-se" and the weekend |
| pt `rlx` `mó` `dahora`, de `net` `vlt` `einf` `diggi`, ru `ща` `тя` `мя` `чет` `пох` `бл` `пздц` `гоу`, pl `cb` | No better, or as often worse, for the two readers |
| tr `aq` `amq` `mk` | Google turns the curse in full into "I swear" or an insult to someone else: 120 readings better and 59 worse, and `aq` is also a raid |
| ru `бб` | Goodbye, and a Dota team |
| de `gef` `nh` `hs` | Several senses, no page |

What was looked at and what was taken:

| Source | Licence | Use |
| --- | --- | --- |
| English Wiktionary, extracted by [kaikki.org](https://kaikki.org/dictionary/) (and the Russian, German, Polish, Portuguese, Spanish and Turkish ones) | CC BY-SA | Finding and checking words. No definition copied |
| [MultiLexNorm](https://huggingface.co/datasets/robvanderg/MultiLexNorm) (es, de, tr, ru) | Not stated on this copy; two mirrors say CC BY 4.0 and CC BY-NC-SA 4.0 | Read as the strictest: checking spellings only |
| [Daankular/twitch-chat](https://huggingface.co/datasets/Daankular/twitch-chat) | "other", no terms given | Counting and measuring, outside the repository. No line, no name kept here |
| [Toygar](https://huggingface.co/datasets/Toygar/turkish-offensive-language-detection) (CC BY 2.0), [yankihue](https://huggingface.co/datasets/yankihue/tweets-turkish) (none given), [amgadhasan](https://huggingface.co/datasets/amgadhasan/arabic_tweets_dialects) (MIT) | as said | Turkish and Arabic tweets, counting only |
| [internet-slang-ru](https://huggingface.co/datasets/PlatinumKub/internet-slang-ru) | CC BY 4.0 | Looked at, not taken: it explains words, it does not put them in a sentence |
| [turkish-text-normalization-1m](https://huggingface.co/datasets/GoktugD/turkish-text-normalization-1m) | CC0 | Not taken: made by a program, not typed by people |
| [polish_youth_slang_classification](https://huggingface.co/datasets/jziebura/polish_youth_slang_classification) | none given | Not taken |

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
