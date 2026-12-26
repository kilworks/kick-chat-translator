# The variants written for hypotheses 1 to 4

Written on 2026-12-25, before any measurement. Each is a variant of the bench ([translation-quality.md](translation-quality.md)) and changes nothing in
the extension. The hypotheses are in [translation-research.md](translation-research.md). All examples are made up.

| Variant | Touches | Leaves as typed |
| --- | --- | --- |
| `phonetic-english` | `finna`, `boutta`, `tryna`, `imma`, `prolly`, `wat`, in English lines | Imma the first name, and `imma` with no word after it, the temple and the stew called wat, a question or a denial that has its verb ("what do I finna do"), `dat`, `dis`, `ion` |
| `abbreviations-es`, `-pt`, `-fr`, `-pl`, `-tr`, `-nl`, `-de`, `-hu` | The words below, in lines sure to be in that language | Names, hashtags, links, a word in capitals ("MTN" is a phone company), "mtn dew" and "mtn bike", any other language |
| `abbreviations-own-word` | The same, in a line whose language nobody could name, when it holds a word that only one language of the extension has: pt `dnv`, fr `bcp` `tqt`, pl `nwm`, tr `knk` `bişi`, nl `gwn`, de `evtl` `bzw`, hu `sztem` | A line already named, words of two languages in one line, `usw` (also a server region), `slc` and `agr` (also English shorthand), `geliyo` `diyo` `oluyo` (no page says they are only Turkish) |
| `abbreviations-channel-word` | The same kind of line, with a word several languages share: es `xq` `tmb`, pt `tbm` `mto` `vdd` `qnd`, tr `amk`, when the channel declares that language | A line already named, a channel that declares nothing or another language |
| `mixed-capitals` | Three words in capitals in a row inside another line, one of four letters or more | Two words, short acronyms in a row, anything split by a number, a name or a link, one word said over and over ("COPIUM COPIUM COPIUM"), and in Turkish and Azerbaijani a run with an "I" that may be the English one |
| `stretched-words` | A closed list of about 60 words each in en, es, pt, fr, de and tr, with a letter held three times or more | Any other word, one that is another word held ("whooo", "malll", "passs"), "oh my goood", "goood" at the start of a sentence, after a stop or after a name unless a wish or praise follows ("goood morning", "goood game"), and in Spanish and Portuguese a held "no" or "si" that the sentence goes on after |

Since 2026-12-26 the extension itself writes most of the pt, fr, tr and nl words below in full
([chat-abbreviations.md](chat-abbreviations.md)). Their variants now only change what it leaves: `msg` and `slc` in Portuguese, `bişi`, and the
lines without a language.

## What was checked

- Thirty ordinary sentences for each variant, in `scripts/quality/ordinary.ts`, written close to what it looks for: none changes.
  Each goes through the whole preparation, and the test also fails if the variant never got to look at it.
- The 10,720 sentences of this repository's own language tests: none of the 5,040 from Tatoeba changes under any variant. Of the
  5,680 chat lines, 18 change: 16 by `stretched-words`, 2 by `abbreviations-pt`. An earlier version also turned "nooo se me ha cortado"
  into "no se me ha cortado", the opposite. That line now stays as typed.
- Whether a translation gets better is **not** checked here. That is what the bench is for.

## The two variants for lines without a language

Neither announces the language it found: spelling out and announcing are two changes, and the bench measures one at a time.

- `tmb` is Spanish, Portuguese and Catalan, `xq` Spanish and Catalan: neither can be a proof by itself. That is why they have their own variant.
- None of the 390 ordinary sentences changes, in any language. 62 of them have no sure language, so both variants could have acted.
- None of the 10,709 different lines of the language tests changes. 1,256 of them have no sure language.
- The worst case, each word put by hand into the ordinary sentences of other languages:

| Rewritten though the sentence is in another language | Up to 4 words | 5 words or more |
| --- | --- | --- |
| `abbreviations-own-word` | 500 of 523 | 22 of 2,801 |
| `abbreviations-channel-word` | 341 of 410 | 12 of 2,040 |

A line of five words or more is safe because its own language is recognized. A shorter one relies on the word alone, so everything rests on
the word belonging to one language. Then only that word changes, not the rest of the line.

## Known limits

- `mixed-capitals` lowers three acronyms in a row when one is long: "NASA GTA RP".
- In Turkish it reads "I" as "ı" only in a word that has another letter of that alphabet, such as "ÇILGIN". "HAVA ÇOK SICAK" stays.
- `xq` is both "porque" and "por qué", as its pages say. It is spelled out only where the sentence tells which: an open question, after
  "no sé", or between two halves of a statement where nothing is asked or known. Elsewhere it stays: "ni idea xq se fue", "te pregunto xq",
  and before an infinitive, "no tenía xq hacerlo".
- `phonetic-english` leaves `finna`, `boutta` and `tryna` up to two words after "do", "can" or the like, unless "be" or a clause such as
  "think he" stands between. So "I love what you do bro finna watch it all day" stays too: "what do bro finna do" looks the same.
- It reads `wat is` and `wat was` as "what" only before "this", "that", "it", "he", "she", "going on", "happening" or "wrong". Before any
  other word, as in "wat is the plan", and before "and", "or" or "with", `wat` stays: it may be the stew or the temple.
- `slc` is spelled "você é louco", as the extension does its twin `slk`, and `tqt` follows the rules of its twin `tkt`.
- German `eig.` and `evtl.` before a capital stay with their dot: a sentence may end there, or a noun follow.
- German `evtl`, `bzw` and `usw` are ordinary written abbreviations. The engine may well know them already: the bench will say.

## Words kept

The full form and both pages of each are in `scripts/quality/abbreviations.ts`. Every page was opened on 2026-12-25 with an automatic
reading tool, not by eye.

| Language | Words |
| --- | --- |
| es | `xq` porque, `tmb` también |
| pt | `tbm` também, `mto` muito, `vdd` verdade, `msg` mensagem, `qnd` quando, `hj` hoje, `agr` agora, `qm` quem, `oq` o que, `dnv` de novo, `slc` você é louco |
| fr | `bcp` beaucoup, `mtn` maintenant, `msg` message, `dcp` du coup, `trkl` tranquille, `stv` si tu veux, `tqt` ne t'inquiète pas |
| pl | `nwm` nie wiem |
| tr | `knk` kanka, `amk` amına koyayım, `bişi` bir şey, `geliyo` geliyor, `diyo` diyor, `oluyo` oluyor |
| nl | `gwn` gewoon, `sws` sowieso, `idd` inderdaad, `vgm` volgens mij, `wrm` waarom, `waggie` auto |
| de | `eig` eigentlich, `evtl` eventuell, `bzw` beziehungsweise, `usw` und so weiter |
| hu | `sztem` szerintem |

## Words left out

| Language | Word | Why |
| --- | --- | --- |
| es | `fua` | An interjection, no full form found |
| es | `esq` | "es que", and "esquina" in an address |
| es | `porq` | One page found (Wiktionary) |
| pt | `fds` | "fim de semana" and "foda-se": two pages warn about it |
| pt | `vei` | "véi" (dude), and "veio" (came) cut short |
| pt | `mn` | No page gives a Portuguese meaning. It is also English, Dutch and Vietnamese shorthand |
| pt | `nois` | No page could be read |
| pt | `aq`, `krl`, `crl`, `carai` | One page found each (Wiktionary) |
| fr | `fdp` | "fils de pute", and "frais de port" in a sale |
| fr | `vrm`, `cmb`, `jsuis`, `jpense` | One page found each |
| fr | `jvais`, `jcrois`, `jveux`, `jme` | No page found that spells them out |
| pl | `okok` | "ok ok", nothing to spell out |
| pl | `hejo` | A greeting, not an abbreviation |
| pl | `wbijaj`, `zgarnij` | Ordinary verbs, whose meaning depends on the sentence |
| pl | `pkt` | "punkt", "punkty" or "punktów": the number before it decides |
| pl | `essa` | No single meaning, says the page that explains it |
| pl | `japierdole` | No page read that gives it in one word |
| pl | `dzis` | Only an accent is missing |
| tr | `mk` | Also Mortal Kombat |
| tr | `aq` | One page found (Wiktionary). Also a raid in a well known game |
| tr | `bide` | "bir de", and the bathroom fixture |
| tr | `suan`, `olcayım` | No page found. `suan` also lacks an accent |
| nl | `goe` | One page found, and it is Flemish only |
| de | `nh` | An article, and "ne?" at the end of a question |
| de | `jz` | No page could be read |
| de | `vllt` | Already in the extension (`chatSlang.ts`) |
| de | `merch` | A loan word every engine knows |
| hu | `amugy`, `uj`, `azert`, `kene`, `tenyleg` | Only accents are missing |
| hu | `kövést` | No page found |

Words that lack only an accent belong to the separate measurement of restored accents. Mixing them in here would hide which of the two
changes caused a result.
