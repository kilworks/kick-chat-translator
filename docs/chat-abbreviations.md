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

What the same letters are elsewhere:

| Word | Elsewhere |
| --- | --- |
| `ty` | "you" in [Czech, Polish and Slovak](https://en.wiktionary.org/wiki/ty), and a first name in English ("Ty won") |
| `np` | [np.](https://en.wiktionary.org/wiki/np.), "for example" in Polish |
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
| `lfg` | "let's fucking go", and "looking for group" in a game |
| `mb` | "my bad", "maybe", and megabytes |
| `rq` | "real quick", "request", "ragequit" |
| `alr` | "already" and "alright" |
| `g2g` | "got to go" and "good to go" |
| `ts` `pmo` `og` `op` `js` `fw` `dm` `gm` | Several senses in English, and words or names elsewhere (`og` is "and" in Danish and Norwegian) |
| `kms` | "kill myself", and kilometres |
| `fwiw` `fafo` `gng` | Google is no better with them in full |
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
