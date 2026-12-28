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
[bet](https://en.wiktionary.org/wiki/bet), [say less](https://en.wiktionary.org/wiki/say_less), [based](https://en.wiktionary.org/wiki/based), [facts](https://en.wiktionary.org/wiki/facts), [no shot](https://en.wiktionary.org/wiki/no_shot), [on God](https://en.wiktionary.org/wiki/on_God), [wild](https://en.wiktionary.org/wiki/wild), [take the L](https://en.wiktionary.org/wiki/take_the_L), [ass](https://en.wiktionary.org/wiki/ass), [dogwater](https://en.wiktionary.org/wiki/dogwater), [bussin'](https://en.wiktionary.org/wiki/bussin'), [drip](https://en.wiktionary.org/wiki/drip), [swag](https://en.wiktionary.org/wiki/swag), [rizz up](https://en.wiktionary.org/wiki/rizz_up), [peak](https://en.wiktionary.org/wiki/peak), [go hard](https://en.wiktionary.org/wiki/go_hard), [mental](https://en.wiktionary.org/wiki/mental), [yap](https://en.wiktionary.org/wiki/yap), [crash out](https://en.wiktionary.org/wiki/crash_out), [aura farming](https://en.wiktionary.org/wiki/aura_farming), [ragebait](https://en.wiktionary.org/wiki/ragebait), [cope](https://en.wiktionary.org/wiki/cope), [malding](https://en.wiktionary.org/wiki/malding), [tweak](https://en.wiktionary.org/wiki/tweak), [backseat](https://en.wiktionary.org/wiki/backseat), [flex](https://en.wiktionary.org/wiki/flex), [mog](https://en.wiktionary.org/wiki/mog), [goon](https://en.wiktionary.org/wiki/goon), [jork](https://en.wiktionary.org/wiki/jork), [int](https://en.wiktionary.org/wiki/int), [throw](https://en.wiktionary.org/wiki/throw), [grief](https://en.wiktionary.org/wiki/grief), [dub](https://en.wiktionary.org/wiki/dub), [rack](https://en.wiktionary.org/wiki/rack), [parlay](https://en.wiktionary.org/wiki/parlay), [bottle it](https://en.wiktionary.org/wiki/bottle_it), [dip](https://en.wiktionary.org/wiki/dip), [salty](https://en.wiktionary.org/wiki/salty), [fair play](https://en.wiktionary.org/wiki/fair_play), [piss off](https://en.wiktionary.org/wiki/piss_off).
`crazy work`, `my g`, `run it back`, `run it down mid`, `smurf`, `clutch` and `whiffed` have no page there with that sense: they were read in the chat itself.

What the same letters are elsewhere:

| Word | Elsewhere |
| --- | --- |
| `ty` | "you" in [Czech, Polish and Slovak](https://en.wiktionary.org/wiki/ty), and a first name in English ("Ty won") |
| `np` | [np.](https://en.wiktionary.org/wiki/np.), "for example" in Polish |
| `VC`, `ATM` | in capitals, Vice City and the cash machine: they go as typed, unless the whole line is in capitals or, for `VC`, the line holds a sure sign of the voice chat ("join VC", "listen in VC", a mic, a teammate, League) |
| `smd` | a part soldered on a circuit board ("my SMD order") |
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
| `fwiw` `fafo` | Google is no better with them in full |
| `idk` `omfg` `imho` `afaik` `asap` `smth` `srsly` `abt` `obv` `prolly` `finna` `boutta` `tryna` `imma` `lemme` | Google already gets them |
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

## Japanese, Korean, Chinese, Vietnamese, Thai, Indonesian

`src/content/asianSlang.ts`, and the `vi` and `id` rows of `ABBREVIATED`. Read on 2026-12-28 and 2026-12-29. Each word has at least one source that
gives its sense, and Google was wrong before and right after, in English and French.

**How they were found.** By frequency in public corpora, never copied here: 236,325 Japanese and 21,534 Chinese lines of virtual streamers' chats, 393,609 Chinese
video comments, 10,463 Vietnamese, 21,628 Thai and about 5,000 Indonesian comments, 1,000 Korean stream chat lines. The most frequent miss of all is
`丸辣`, "it's over", which Google reads as "spicy pills": 1,843 lines are nothing else.

**What it is worth.** Two rounds. The first one, on 344 lines, was used to correct the table. The second, on 242 other lines (161 real, 81 written for it), was read once,
blind, by two separate readings of one model, in French and English. Both passed all 28 hidden controls. A line counts when both found the whole of it right:

| Language | Lines | Right before | Right after | Both prefer the new one | Both prefer the old one |
| --- | --- | --- | --- | --- | --- |
| Japanese | 60 | 8 | 40 | 48 | 4 |
| Korean | 21 | 1 | 16 | 17 | 1 |
| Chinese | 67 | 3 | 45 | 55 | 4 |
| Vietnamese | 48 | 13 | 29 | 30 | 7 |
| Thai | 29 | 7 | 25 | 20 | 0 |
| Indonesian | 17 | 2 | 11 | 15 | 0 |

On the 161 real lines alone: 21 before, 99 after. These are only lines the table changes, not a share of the chat. Two readings of one model agree more than two people would: a first
second judge, another model, failed 3 of 8 controls in the first round and was not used. No native speaker has read any of this. A code review then narrowed two dozen rules (`三小時`, `ラーメン限定`, "突破防线", `1 v 1`):
5 of the 242 lines leave differently since, and were not read again. On 10,789 ordinary lines of this repository's test
corpora, in every language, nothing changed that should not.

**The language of the line.** The words inside a sentence wait for the line to be in that language. Chinese is also known by its characters where nothing names it, and eleven Indonesian
words that only Indonesian and Malay write are read in a line without a language: 3,840 of 4,909 real Indonesian lines had none.

### Words

| Language | Words | Source |
| --- | --- | --- |
| ja | [スパチャ](https://en.wiktionary.org/wiki/スパチャ), [同接](https://en.wiktionary.org/wiki/同接), [メン限](https://en.wiktionary.org/wiki/メン限), [ワンチャン](https://en.wiktionary.org/wiki/ワンチャン), [詰む](https://en.wiktionary.org/wiki/詰む), [台パン](https://en.wiktionary.org/wiki/台パン), [チーター](https://en.wiktionary.org/wiki/チーター), [垢](https://en.wiktionary.org/wiki/垢), [垢BAN](https://en.wiktionary.org/wiki/垢BAN), [鯖](https://en.wiktionary.org/wiki/鯖), [枠](https://en.wiktionary.org/wiki/枠), [歌枠](https://en.wiktionary.org/wiki/歌枠), [オワコン](https://en.wiktionary.org/wiki/オワコン), [オワタ](https://en.wiktionary.org/wiki/オワタ), [爆死](https://en.wiktionary.org/wiki/爆死), [神回](https://en.wiktionary.org/wiki/神回), [神ゲー](https://en.wiktionary.org/wiki/神ゲー), [草](https://en.wiktionary.org/wiki/草), [初見](https://en.wiktionary.org/wiki/初見), [せやな](https://en.wiktionary.org/wiki/せやな), [kwsk](https://en.wiktionary.org/wiki/kwsk), [ktkr](https://en.wiktionary.org/wiki/ktkr), [ノシ](https://en.wiktionary.org/wiki/ノシ), [あざまる](https://en.wiktionary.org/wiki/あざまる), [あたおか](https://en.wiktionary.org/wiki/あたおか), [はよ](https://en.wiktionary.org/wiki/はよ), [あーね](https://en.wiktionary.org/wiki/あーね), [り](https://en.wiktionary.org/wiki/り), [りょ](https://en.wiktionary.org/wiki/りょ), [メンブレ](https://en.wiktionary.org/wiki/メンブレ), [ぴえん](https://en.wiktionary.org/wiki/ぴえん), [乙](https://en.wiktionary.org/wiki/乙) | English Wiktionary |
| ja | リスキル (killed on respawn), 萎える | [Japanese Wiktionary](https://ja.wiktionary.org/wiki/リスキル), [Jisho](https://jisho.org/word/萎える) |
| ja | ないすぅ, つっよ, はっや, うっま | Spellings of ナイス, 強い, 速い and 上手い as they sound |
| ko | [방종](https://en.wiktionary.org/wiki/방종), [국룰](https://en.wiktionary.org/wiki/국룰), [현타](https://en.wiktionary.org/wiki/현타), [텐션](https://en.wiktionary.org/wiki/텐션), [찐](https://en.wiktionary.org/wiki/찐), [까비](https://en.wiktionary.org/wiki/까비), [ㄲㅂ](https://en.wiktionary.org/wiki/ㄲㅂ), [ㅇㅈㄹ](https://en.wiktionary.org/wiki/ㅇㅈㄹ), [혜자](https://en.wiktionary.org/wiki/혜자), [창렬](https://en.wiktionary.org/wiki/창렬) | English Wiktionary |
| ko | 억까, 빡종, 즐찾, 말넘심 | The notes of [LiveChatBench](https://huggingface.co/datasets/naruto-soop/LiveChatBench), and 즐찾 its translations |
| zh | [主播](https://en.wiktionary.org/wiki/主播), [實況主](https://en.wiktionary.org/wiki/實況主), [彈幕](https://en.wiktionary.org/wiki/彈幕), [蚌埠住](https://en.wiktionary.org/wiki/蚌埠住), [紅溫](https://en.wiktionary.org/wiki/紅溫), [寄](https://en.wiktionary.org/wiki/寄), [破防](https://en.wiktionary.org/wiki/破防), [吃瓜](https://en.wiktionary.org/wiki/吃瓜), [開黑](https://en.wiktionary.org/wiki/開黑), [爺青回](https://en.wiktionary.org/wiki/爺青回), [擺爛](https://en.wiktionary.org/wiki/擺爛), [拉胯](https://en.wiktionary.org/wiki/拉胯), [沙雕](https://en.wiktionary.org/wiki/沙雕), [白嫖](https://en.wiktionary.org/wiki/白嫖), [下播](https://en.wiktionary.org/wiki/下播), [舔狗](https://en.wiktionary.org/wiki/舔狗), [抽象](https://en.wiktionary.org/wiki/抽象), [開掛](https://en.wiktionary.org/wiki/開掛), [奧利給](https://en.wiktionary.org/wiki/奧利給), [開台](https://en.wiktionary.org/wiki/開台), [抖內](https://en.wiktionary.org/wiki/抖內), [母湯](https://en.wiktionary.org/wiki/母湯), [洗版](https://en.wiktionary.org/wiki/洗版), [三小](https://en.wiktionary.org/wiki/三小), [484](https://en.wiktionary.org/wiki/484), [94](https://en.wiktionary.org/wiki/94), [87](https://en.wiktionary.org/wiki/87), [水啦](https://en.wiktionary.org/wiki/水啦), [北七](https://en.wiktionary.org/wiki/北七), [幹話](https://en.wiktionary.org/wiki/幹話) | English Wiktionary |
| zh | [yyds](https://en.wiktionary.org/wiki/yyds), [NB](https://en.wiktionary.org/wiki/NB), [xswl](https://en.wiktionary.org/wiki/xswl), [u1s1](https://en.wiktionary.org/wiki/u1s1), [yysy](https://en.wiktionary.org/wiki/yysy), [tmd](https://en.wiktionary.org/wiki/tmd), [woc](https://en.wiktionary.org/wiki/woc), [tql](https://en.wiktionary.org/wiki/tql), [nsdd](https://en.wiktionary.org/wiki/nsdd) | English Wiktionary |
| zh | awsl, dbq, xdm, bdjw, gkd, plmm, zqsg, srds, bushi | [nbnhhsh](https://github.com/itorr/nbnhhsh) |
| zh | 丸辣, 不响丸辣 | [1](http://www.guangyuanol.cn/news/baike/2024/0731/1276087.html) [2](http://anhees.com/contentor/zht/baosi-wanla-shenmeyisi.html) |
| zh | 布豪, 神金, 芜湖起飞, 火钳刘明 | Moegirlpedia: [1](https://zh.moegirl.org.cn/三角洲行动/梗) [2](https://zh.moegirl.org.cn/谐音梗) [3](https://zh.moegirl.org.cn/火钳刘明) |
| zh | 爷青结 | [Chinese Wikipedia](https://zh.wikipedia.org/wiki/中国大陆网络语言列表) |
| zh | 台主 | [uptogo](https://uptogo.com.tw/娛樂/直播主-台灣叫什麼？/), as a search engine quotes it |
| vi | [mn](https://en.wiktionary.org/wiki/mn), [ae](https://en.wiktionary.org/wiki/ae), [v](https://en.wiktionary.org/wiki/v), [j](https://en.wiktionary.org/wiki/j), [t](https://en.wiktionary.org/wiki/t), [b](https://en.wiktionary.org/wiki/b), [vs](https://en.wiktionary.org/wiki/vs), [vk](https://en.wiktionary.org/wiki/vk), [ck](https://en.wiktionary.org/wiki/ck), [ny](https://en.wiktionary.org/wiki/ny), [mk](https://en.wiktionary.org/wiki/mk), [khum](https://en.wiktionary.org/wiki/khum), [đ](https://en.wiktionary.org/wiki/đ), [vl](https://en.wiktionary.org/wiki/vl), [vcl](https://en.wiktionary.org/wiki/vcl), [clgt](https://en.wiktionary.org/wiki/clgt), [gà](https://en.wiktionary.org/wiki/gà), [toang](https://en.wiktionary.org/wiki/toang), [u là trời](https://en.wiktionary.org/wiki/u_là_trời), [khô máu](https://en.wiktionary.org/wiki/khô_máu), [tạch](https://en.wiktionary.org/wiki/tạch) | English Wiktionary |
| vi | r, z, ng, ngta, mng, cta, cx, nma, nhma, trc, hqua, lm, ms, nx, nch, ns, bt, bth, iu, thui, zui, xl, sn, qtam, cty, đt, hok, hong and their variants | [ViLexNorm](https://aclanthology.org/2024.eacl-long.85), as its annotators write them in full |
| vi | ét o ét | [Glints](https://glints.com/vn/blog/ngon-ngu-gen-z/) |
| th | [งับ](https://en.wiktionary.org/wiki/งับ), [คูม](https://en.wiktionary.org/wiki/คูม), [หัวร้อน](https://en.wiktionary.org/wiki/หัวร้อน), [กาก](https://en.wiktionary.org/wiki/กาก), [ปังปุริเย่](https://en.wiktionary.org/wiki/ปังปุริเย่), [แกง](https://en.wiktionary.org/wiki/แกง), [นก](https://en.wiktionary.org/wiki/นก), [ตุย](https://en.wiktionary.org/wiki/ตุย), [นอยด์](https://en.wiktionary.org/wiki/นอยด์), [บ้ง](https://en.wiktionary.org/wiki/บ้ง), [มะรุ](https://en.wiktionary.org/wiki/มะรุ), [อัลไล](https://en.wiktionary.org/wiki/อัลไล), [สัส](https://en.wiktionary.org/wiki/สัส), [โป๊ะแตก](https://en.wiktionary.org/wiki/โป๊ะแตก) | English Wiktionary |
| th | ขิต, ตัวตึง | [Thai Wiktionary](https://th.wiktionary.org/wiki/ขิต), [Thairath](https://www.thairath.co.th/lifestyle/life/2530578) |
| id | [mabar](https://en.wiktionary.org/wiki/mabar), [gabut](https://en.wiktionary.org/wiki/gabut), [baper](https://en.wiktionary.org/wiki/baper), [bocil](https://en.wiktionary.org/wiki/bocil), [bucin](https://en.wiktionary.org/wiki/bucin), [anjir](https://en.wiktionary.org/wiki/anjir), [bjir](https://en.wiktionary.org/wiki/bjir), [kuy](https://en.wiktionary.org/wiki/kuy), [skuy](https://en.wiktionary.org/wiki/skuy), [sabi](https://en.wiktionary.org/wiki/sabi), [halu](https://en.wiktionary.org/wiki/halu), [nolep](https://en.wiktionary.org/wiki/nolep), [komuk](https://en.wiktionary.org/wiki/komuk), [cupu](https://en.wiktionary.org/wiki/cupu) | English Wiktionary |
| id | njir, bsk, sotoy, gws | [kamus-alay](https://github.com/nasalsabila/kamus-alay), [indonesian-slang-lexicon](https://huggingface.co/datasets/LorthGyu/indonesian-slang-lexicon) |

`主播` leaves as "streamer": every Chinese word for it came back as "anchor" or "live broadcast host", and the French "ancre" is the one of a ship.

### Projects and corpora

Nothing was copied from any of them: no line, no table. Meanings were looked up one word at a time.

| Source | Licence | Used |
| --- | --- | --- |
| [Sensai](https://github.com/holodata/sensai-dataset) (stream chat, ja and others) | ODC PDDL | Counted and measured |
| [LiveChatBench](https://huggingface.co/datasets/naruto-soop/LiveChatBench) (ko) | Apache-2.0 | Counted, measured, meanings |
| [Wisesight](https://huggingface.co/datasets/pythainlp/wisesight_sentiment) (th) | CC0-1.0 | Counted and measured. Comments on brands, not a stream |
| [nbnhhsh](https://github.com/itorr/nbnhhsh) (zh) | Apache-2.0 | Meanings only: up to thirty guesses for one word, too loose to take in |
| [indonesian-slang-lexicon](https://huggingface.co/datasets/LorthGyu/indonesian-slang-lexicon) | MIT | Meanings only: 520 words, some doubtful (`bgst` as "banget") |
| [ViLexNorm](https://aclanthology.org/2024.eacl-long.85) | CC BY-NC-SA 4.0 | Counted and measured, not copied |
| [MultiLexNorm](https://huggingface.co/datasets/robvanderg/MultiLexNorm) (ja, ko, th, vi, id) | None stated | Counted and measured, not copied |
| [MultiLexNorm 2026](https://huggingface.co/datasets/weerayut/multilexnorm2026-full-pub) | None stated, behind a sign-in | Not opened |
| [kamus-alay](https://github.com/nasalsabila/kamus-alay) | None stated | Counted and measured, not copied |
| [danmaku](https://huggingface.co/datasets/wybxc/danmaku) (zh) | None stated | Counted and measured, not copied |
| [Wiktionary](https://kaikki.org/), through kaikki.org | CC BY-SA | Meanings only |
| [korean_slangData](https://huggingface.co/datasets/Ash-Hun/korean_slangData) | MIT | Set aside: a list with no meanings |
| [thai-social-slang-dict](https://huggingface.co/datasets/Thassanawalai/thai-social-slang-dict) | None stated | Set aside: eighteen pairs |
| [twitchchat](https://huggingface.co/datasets/Zikok/twitchchat) | CC BY 4.0 | Set aside: English channels only |
| [twitch-chat](https://huggingface.co/datasets/Daankular/twitch-chat) | "Other" | Set aside: licence unclear |

### Left as typed

| Language | Word | Why |
| --- | --- | --- |
| vi | `ko` `k` `kh` `đc` `dc` `e` `a` `lun` `hnay` | Google already gets them: no gain, word by word |
| vi | `ck` away from the family | "chồng", a bank transfer (chuyển khoản) or a final (chung kết) |
| vi | `m` `c` `bh` `ntn` `bn` `tr` `cs` `s` `h` | Two senses each in the corpora (`m` is "mày" 294 times and "mình" 45) |
| id | `yg` `bgt` `gk` `udh` `klo` `jgn` and thirty more | Google already gets them: measured one by one, no gain |
| id | `mantap` `kocak` `gokil` `santuy` `mager` | Already understood |
| id | `gas` `beban` `sepuh` `receh` `garing` `ampas` | An ordinary word as often |
| id | `gaskeun` `sawer` `ajg` `gblk` `bgsd` `ngab` | No page read gives them, or one only and no gain |
| th | `ผช` `ผญ` `คับ` `ป่ะ` `เรย` `จุง` `กุ` | Already understood |
| th | `ตึง` `ปัง` `เท` `เกลือ` `โปร` `ตี้` `จึ้ง` | An ordinary word as often, or no page found |
| ko | `뱅온` `뱅종` `휴방` `저챗` `도네` `하꼬` `트수` | Google is wrong ("Bang On", "Closed today"), but no readable page defines them |
| ko | `ㅇㅈ` | Left before for its second sense. All 29 notes of LiveChatBench say "agreed" |
| ko | `지린다` `오졌다` `개꿀` `폼 미쳤다` | No page found with the chat sense |
| ja | `推し` `沼る` `エグい` `凸` `助かる` `ワロタ` | No plain word fits every line, or already understood |
| zh | `难绷` `虾头` `夺少` `补药` `泥嚎` `蒸蚌` | Google is wrong, but no page found |
| zh | `急了` `典` `上头` `下饭` `牛` `菜` `草` `6` | An ordinary sense as often |
| zh | `byd` `wc` `sb` `cnm` `nm` | A car maker, a toilet, "somebody", a number of nanometres: a wrong insult is worse than none |

### Questions for someone who lives in these chats

1. ko: is `ㅇㅈ` ever anything but "agreed" in a stream's chat? If not, it can be said in full.
2. ko: are 뱅온, 뱅종, 휴방, 저챗, 도네 and 하꼬 "stream on", "stream off", "no stream today", "just chatting", "donation" and "a small streamer"?
3. zh: is `难绷` "I can hardly keep a straight face", or "this is hard to take"? Is `虾头` always `下头`?
4. zh: does `streamer` in Latin letters read well to a Japanese or Korean reader, once translated?
5. ja: what is `推し` in one plain word, and `助かる` under a sneeze or a yawn?
6. vi: `m` said to the streamer, "mày" or "mình"? Is `t` too rude to be "tôi"?
7. th: is `ตึง` alone praise in a game's chat? Is `โปร` a cheat, or a pro player?
8. id: does `anjir` at the end of a line say more than "wow"? Is `gas` always "let's go"?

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
