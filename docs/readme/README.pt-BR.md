<div align="center">

<img src="../../public/icons/icon128.png" alt="Ícone do Kick Chat Translator" width="96" height="96">

# Kick Chat Translator: Arquitetura Empírica, Identificação de Idioma no Dispositivo e Tradução de Chat em Tempo Real

**Leia qualquer chat do Kick no seu próprio idioma e responda no idioma do canal.**<br>
Gratuito, sem conta. 43 idiomas no chat e na interface, sustentados por mais de 20 estudos empíricos, 2.550 testes unitários e portões automatizados de navegador.

[![Adicionar ao Chrome, Brave ou Edge](https://img.shields.io/badge/Add_to-Chrome%2C_Brave%2C_Edge-4285F4?style=for-the-badge&logo=googlechrome&logoColor=white)](https://chromewebstore.google.com/detail/kick-chat-translator/nkkjmbkmacbdkboijmnhjnblcaiclhni)
[![Adicionar ao Firefox](https://img.shields.io/badge/Add_to-Firefox-FF7139?style=for-the-badge&logo=firefoxbrowser&logoColor=white)](https://addons.mozilla.org/firefox/addon/kick-chat-translator/)
[![Entrar no Discord](https://img.shields.io/badge/Join_the-Discord-5865F2?style=for-the-badge&logo=discord&logoColor=white)](https://discord.gg/udDzxQRyQ9)

[![Chrome Web Store](https://img.shields.io/chrome-web-store/v/nkkjmbkmacbdkboijmnhjnblcaiclhni?label=Chrome%20Web%20Store&color=53fc18)](https://chromewebstore.google.com/detail/kick-chat-translator/nkkjmbkmacbdkboijmnhjnblcaiclhni)
[![Usuários no Chrome](https://img.shields.io/endpoint?url=https%3A%2F%2Fraw.githubusercontent.com%2Fkilworks%2Fkick-chat-translator%2Fstats%2Fusers.json&label=users&color=53fc18)](https://chromewebstore.google.com/detail/kick-chat-translator/nkkjmbkmacbdkboijmnhjnblcaiclhni)
[![Extensão para Firefox](https://img.shields.io/amo/v/kick-chat-translator?label=Firefox%20Add-on&color=53fc18)](https://addons.mozilla.org/firefox/addon/kick-chat-translator/)
[![CI](https://github.com/kilworks/kick-chat-translator/actions/workflows/ci.yml/badge.svg)](https://github.com/kilworks/kick-chat-translator/actions/workflows/ci.yml)
[![OpenSSF Scorecard](https://api.securityscorecards.dev/projects/github.com/kilworks/kick-chat-translator/badge)](https://scorecard.dev/viewer/?uri=github.com/kilworks/kick-chat-translator)
[![MIT](https://img.shields.io/badge/license-MIT-blue.svg)](../../LICENSE)

<img src="../../screenshots/demo.gif" alt="Mensagens de chat em espanhol chegam uma a uma, cada qual com sua tradução em inglês logo abaixo; em seguida uma resposta em inglês é digitada, uma prévia em espanhol aparece acima da caixa de chat e a tecla Tab a insere no campo" width="380">

[Veja em um chat real](https://www.youtube.com/watch?v=6SP17cYO1kY) &nbsp;·&nbsp; [Entrar na comunidade do Discord](https://discord.gg/udDzxQRyQ9) &nbsp;·&nbsp; Também assiste ao Twitch? O [Twitch Chat Translator](https://github.com/kilworks/twitch-chat-translator) compartilha arquivos idênticos byte a byte com este repositório.

Conhece bem GitHub Actions, InstaBox ou Modal? [Os problemas em que meus projetos estão travados](https://discord.gg/jXSfz4sp9c) estão listados com os erros exatos, e qualquer pessoa pode responder.

<details>
<summary>Ler esta página em outro idioma (42 traduções)</summary>
<br>

[Français](README.fr.md) · [Español](README.es.md) · [Português (Portugal)](README.pt-PT.md) · [English](../../README.md) · [Deutsch](README.de.md) · [Italiano](README.it.md) · [Nederlands](README.nl.md) · [Polski](README.pl.md) · [Svenska](README.sv.md) · [Čeština](README.cs.md) · [Slovenčina](README.sk.md) · [Română](README.ro.md) · [Русский](README.ru.md) · [Українська](README.uk.md) · [Türkçe](README.tr.md) · [العربية](README.ar.md) · [עברית](README.he.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [简体中文](README.zh-CN.md) · [繁體中文](README.zh-TW.md) · [ไทย](README.th.md) · [Tiếng Việt](README.vi.md) · [Bahasa Indonesia](README.id.md) · [हिन्दी](README.hi.md) · [Suomi](README.fi.md) · [Norsk](README.no.md) · [Dansk](README.da.md) · [Ελληνικά](README.el.md) · [Magyar](README.hu.md) · [Български](README.bg.md) · [Català](README.ca.md) · [Slovenščina](README.sl.md) · [Eesti](README.et.md) · [Lietuvių](README.lt.md) · [Latviešu](README.lv.md) · [فارسی](README.fa.md) · [বাংলা](README.bn.md) · [தமிழ்](README.ta.md) · [Bahasa Melayu](README.ms.md) · [Filipino](README.tl.md) · [粵語](README.yue.md)

</details>

</div>

**Chamada para revisão por pares, contraexemplos e replicações independentes.** Além de entregar uma extensão de navegador para uso diário, este repositório e os repositórios públicos de pesquisa associados ([kick-translator-research](https://github.com/kilworks/kick-translator-research), [kct-detection-langue](https://github.com/kilworks/kct-detection-langue), [kick-chat-translator-request](https://github.com/kilworks/kick-chat-translator-request), [twitch-chat-translator-request](https://github.com/kilworks/twitch-chat-translator-request)) documentam a engenharia empírica por trás da tradução de chat de transmissões ao vivo em tempo real. Cada modelo rejeitado, hipótese descartada, sonda adversarial e bug capturado por testemunhas vermelhas permanece registrado abaixo para que outros engenheiros possam auditar, replicar ou refutar estas afirmações. Abra uma [issue](https://github.com/kilworks/kick-chat-translator/issues) com um canal, uma linha problemática ou uma contramedição, ou entre no [Discord do Chat Translator](https://discord.gg/udDzxQRyQ9) para feedback ao vivo, atualizações diárias em `#stats` e [`#open-problems`](https://discord.gg/jXSfz4sp9c).

---

## Alcance Global, Google Analytics ao Vivo e Comunidade

![Alcance Geográfico do Kick Chat Translator e Idiomas Opt-In ao Vivo no GA4](../../figures/fig0_global_reach_and_ga4.png)
*Figura 0: À esquerda: instantâneo de alcance da Chrome Web Store (usuários ativos semanais do Chrome em `2026-11-01` e instalações de `2026-06-05` a `2026-11-02` em 58 países e 6 continentes; `65,2%` dos usuários semanais fora dos EUA). À direita: idiomas de interface opt-in ao vivo nos últimos 28 dias no GA4 (`2026-11-23` a `2026-12-20`, `K >= 3`, somente percentuais).*

Gráfico diário ao vivo atualizado automaticamente a partir de `origin/stats` (totais das lojas contam todas as instalações; detalhamentos vêm estritamente de usuários que aderiram à telemetria anônima de uso, com grupos abaixo de 3 usuários agrupados em `Other`):

![Estatísticas de uso do Kick Chat Translator e do Twitch Chat Translator](https://raw.githubusercontent.com/kilworks/kick-chat-translator/stats/stats.png)

| Sinal | Valor Atual | Janela / Fonte | Nota de Privacidade e Metodologia |
|---|---|---|---|
| **Usuários ao vivo nas lojas (combinado)** | **380** (`362` Chrome + `18` ADU Firefox; `+36%` vs `279` em `2026-11-23`) | `2026-12-20` (`origin/stats:users.json` + API AMO) | Conta todas as instalações no Chrome e no Firefox (o selo `users.json` acompanha apenas o Chrome). |
| **Idiomas de UI opt-in ao vivo no GA4 (`28d`)** | `en-US 33.3%`, `pt-BR 12.8%`, `pl 10.3%`, `fr 7.7%`, `ja 7.7%`, `tr 7.7%`, `Other 20.5%` | `2026-11-23`..`2026-12-20` (propriedade GA4 `559336585`) | Somente por adesão (desativado por padrão); apenas percentuais `%`; `K_ANON = 3` agrupa `<3` usuários em `Other`. |
| **País no Measurement Protocol do GA4** | `(not set)` por projeto | Todas as datas (`2026-10-16`..`2026-12-20`) | Os eventos usam o Measurement Protocol do GA4 sem `user_location`, portanto o GA4 não registra país por IP. |
| **Alcance geográfico na Chrome Web Store** | **58 países em 6 continentes** (`210` usuários semanais no Chrome, `516` instalações; `65,2%` fora dos EUA) | Instantâneo datado do painel CWS (`2026-11-01` semanais / `2026-06-05`..`2026-11-02` instalações) | CSV histórico somente Chrome do painel (`store/kick/kit/countries.js`); anterior ao crescimento de `210` para `362` usuários no Chrome. |
| **Comunidade e `#stats` diário** | [Entrar no Discord](https://discord.gg/udDzxQRyQ9) · [`#open-problems`](https://discord.gg/jXSfz4sp9c) | Publicações diárias e semanais ao vivo de telemetria | Tire dúvidas, reporte quebras de DOM do Kick ou acompanhe as estatísticas públicas diárias diretamente em `#stats`. |

<details>
<summary>Instantâneo Datado dos 15 Principais Países na Chrome Web Store (usuários semanais de 2026-11-01 / instalações de 2026-06-05..2026-11-02, 58 países no total)</summary>
<br>

| Posição | País | Usuários Semanais no Chrome (`2026-11-01`) | Instalações (`2026-06-05`..`2026-11-02`) | Continente |
|---:|---|---:|---:|---|
| 1 | Estados Unidos (`US`) | 73 | 250 | América do Norte |
| 2 | Japão (`JP`) | 18 | 30 | Ásia |
| 3 | Turquia (`TR`) | 13 | 27 | Europa |
| 4 | Polônia (`PL`) | 11 | 16 | Europa |
| 5 | Brasil (`BR`) | 9 | 12 | América do Sul |
| 6 | Argentina (`AR`) | 5 | 12 | América do Sul |
| 7 | Alemanha (`DE`) | 5 | 12 | Europa |
| 8 | Canadá (`CA`) | 5 | 10 | América do Norte |
| 9 | Rússia (`RU`) | 5 | 10 | Europa |
| 10 | Índia (`IN`) | 5 | 4 | Ásia |
| 11 | Peru (`PE`) | 4 | 7 | América do Sul |
| 12 | Reino Unido (`GB`) | 4 | 5 | Europa |
| 13 | Noruega (`NO`) | 4 | 4 | Europa |
| 14 | Ucrânia (`UA`) | 4 | 4 | Europa |
| 15 | Tailândia (`TH`) | 3 | 5 | Ásia |

*Outros 43 países respondem pelos `41` usuários semanais no Chrome e `120` instalações restantes (incluindo a Romênia com `41` instalações / `0` usuários semanais em `2026-11-01`).*

</details>

---

## Sumário

1. [Tese Executiva, Restrições do Produto e Fronteira em Resumo](#1-tese-executiva-restrições-do-produto-e-fronteira-em-resumo)
2. [Guia do Usuário, Visão Visual, Configurações e Idiomas Suportados](#2-guia-do-usuário-visão-visual-configurações-e-idiomas-suportados)
3. [Índice Geral de Conjuntos de Dados Empíricos, Estudos e Sondas](#3-índice-geral-de-conjuntos-de-dados-empíricos-estudos-e-sondas)
4. [Identificação de Idioma no Dispositivo: De `franc-min` a `st3all-lin` (3,01 MB Int8)](#4-identificação-de-idioma-no-dispositivo-de-franc-min-a-st3all-lin-301-mb-int8)
5. [Resolvendo a Ambiguidade da Escrita Han: Simplificado, Tradicional, Japonês e Cantonês](#5-resolvendo-a-ambiguidade-da-escrita-han-simplificado-tradicional-japonês-e-cantonês)
6. [Mecanismos de Tradução, Avaliações de Qualidade MQM e Modos de Falha dos Provedores](#6-mecanismos-de-tradução-avaliações-de-qualidade-mqm-e-modos-de-falha-dos-provedores)
7. [Linguística do Chat ao Vivo: Brevidade, Transliteração, Risadas, Teclado Aleatório e Ruído de Emotes](#7-linguística-do-chat-ao-vivo-brevidade-transliteração-risadas-teclado-aleatório-e-ruído-de-emotes)
8. [Desempenho em Execução, Estabilidade de Heap e a Reformulação do Chat Virtual do Kick em Dezembro de 2026](#8-desempenho-em-execução-estabilidade-de-heap-e-a-reformulação-do-chat-virtual-do-kick-em-dezembro-de-2026)
9. [Engenharia de Pacote, Cronologia de Versões (v2.0.0 a v3.9.2) e a Família Irmã de 6 Plataformas](#9-engenharia-de-pacote-cronologia-de-versões-v200-a-v392-e-a-família-irmã-de-6-plataformas)
10. [Privacidade, Superfície de Segurança, Isolamento de Segredos e Proveniência da Cadeia de Suprimentos](#10-privacidade-superfície-de-segurança-isolamento-de-segredos-e-proveniência-da-cadeia-de-suprimentos)
11. [Engenharia de Verificação: 2.550 Testes Unitários, Portões Offline de Navegador e Telemetria de Uso Real](#11-engenharia-de-verificação-2550-testes-unitários-portões-offline-de-navegador-e-telemetria-de-uso-real)
12. [Catálogo Completo de Hipóteses Rejeitadas, Becos sem Saída e Bugs Capturados por Testemunhas](#12-catálogo-completo-de-hipóteses-rejeitadas-becos-sem-saída-e-bugs-capturados-por-testemunhas)
13. [Perguntas Frequentes e Solução de Problemas](#13-perguntas-frequentes-e-solução-de-problemas)
14. [Guia Completo de Reprodução, Mapa do Repositório, Questões em Aberto, Pesquisas Relacionadas e Licença](#14-guia-completo-de-reprodução-mapa-do-repositório-questões-em-aberto-pesquisas-relacionadas-e-licença)

---

## 1. Tese Executiva, Restrições do Produto e Fronteira em Resumo

### O Problema Central

Traduzir o chat de uma transmissão ao vivo dentro de uma extensão de navegador não é um problema padrão de tradução de documentos. Cinco restrições hostis colidem a cada mensagem que chega em uma sala movimentada do Kick:

1. **Brevidade extrema e patologias do chat.** Em uma sessão ao vivo de 8,5 horas de chat em espanhol no Kick (`804` mensagens únicas), o comprimento mediano foi de **15 caracteres**, **61%** ficaram abaixo do piso de confiabilidade de 20 caracteres do `franc-min`, **67%** foram escritas inteiramente em MAIÚSCULAS e **28%** eram de uma única palavra. Em `15.155` linhas ao vivo do Kick em `31` idiomas, **7,1%** dos caracteres transmitidos eram ruído sem conteúdo (`kkkk`, risadas gritadas, emojis colados), e nomes de emotes não removidos são corrompidos pelo Google Translate **44%** das vezes.
2. **Custo de erro assimétrico.** Descartar silenciosamente uma linha que o leitor queria ver (falso pulo por "já está no seu idioma") custa muito mais do que repassar uma linha ambígua à detecção automática na nuvem (`10` contra `0.5` no modelo de custo pré-registrado). Identificadores prontos otimizam a acurácia macro em vez do custo assimétrico de exclusão.
3. **Vereditos hostis de provedores.** Endpoints públicos na nuvem devolvem texto traduzido correto acompanhado de metadados catastróficos de detecção de idioma: em uma sonda controlada de 780 frases, o Google Translate (`sl=auto`) rotulou **98,7%** do chinês tradicional sem marcadores (`148/150`) e **66,7%** do cantonês sem marcadores (`40/60`) como inglês (`en`), apagando silenciosamente **329 de 1.133** linhas do chat para leitores em inglês antes de a proteção de veredito ser projetada.
4. **DOMs hospedeiros virtualizados e mutáveis.** A reformulação do chat do Kick em dezembro de 2026 adotou uma lista TanStack Virtual embutida montando apenas **26 a 27 linhas** de um armazenamento de 300 entradas, renumerando `data-index`, nunca rolando quando uma linha existente fica mais alta e invalidando `~17` elementos via `:root[data-theme="next"]:has(...)` a cada mutação. Sem um mantenedor de rolagem, a mensagem mais recente ficava cortada abaixo da área visível **40,5%** do tempo em chats rápidos no Chrome (**56,2%** nas execuções iniciais de 180 s).
5. **Envelope MV3 sem servidor, sem conta e multinavegador.** Tudo roda no cliente em Manifest V3 no Chrome, Brave, Edge (111+) e Firefox (128+), com zero servidor próprio, zero `web_accessible_resources`, isolamento rígido de segredos (`storage.local` + `TRUSTED_CONTEXTS` no Chromium) e sobrevivência resiliente a despejos do service worker MV3.

### A Arquitetura Defendida

Em vez de acoplar uma biblioteca monolítica a um `MutationObserver` ingênuo, o Kick Chat Translator separa quatro camadas distintas, cada uma validada por corpora separados (held-out) e portões de navegador com testemunha vermelha:

- **Regras determinísticas pré-modelo em `content.js` (`161,0 KB` sem compressão, queda de `-55,8%` sobre `364,6 KB`):** verificações exclusivas de sistema de escrita, tabelas Han derivadas do OpenCC (`506` tradicionais, `592` simplificados, `151` exclusivos do japonês), priores de fluxo com decaimento exponencial (`0,014 us/linha`), contador de fluxo cantonês, léxico de `45` formas de risada escrita, filtro combinado de teclado aleatório e proteção de emotes/URLs/menções.
- **Classificador linear no dispositivo com carregamento sob demanda no service worker (`public/lid/st3all-lin.bin`, `3,01 MB` int8, checksum FNV-1a verificado):** treinado em `4.098.036` linhas (`2,30M` Tatoeba aumentadas + `~360k` linhas pseudo-rotuladas do Kick e Twitch x5), executando em **0,013 ms p50** (`0,044 ms p95`) com escalonamento escalar de temperatura (`T = 0.533974`) e portões rígidos de confiança `0,90` antes de recorrer a `chrome.i18n.detectLanguage`.
- **Cascata de 4 provedores primeiro na nuvem com reserva no dispositivo:** Google Translate -> DeepL (chave própria opcional, somente no dispositivo) -> MyMemory (e-mail de contato local opcional elevando o limite de `5.000` para `50.000` palavras/dia) -> Lingva HTTPS próprio, além da API integrada `Translator` do Chromium (`22 ms` p50 ao vivo contra `1.618 ms` na nuvem, mantida como reserva por padrão porque avaliadores MQM cegos pontuaram Google em `0.90` contra `1.38` do Chrome Translator).
- **Pipeline DOM seguro para listas virtualizadas (`0,2 ms` p50 por linha, `55x` abaixo do orçamento de quadro de 16,7 ms):** agrupador em lote de `40 ms` (economia de `2,5x` em chamadas em rajada), `ResizeObserver` `keepAtBottom` com guarda de 2 segundos para rolagem para cima (`0/317` puxões de volta no Firefox e Chromium), atraso de `1.000 ms` no indicador de espera (`-91%` de trocas de reticências) e cache em 2 camadas (na aba + IndexedDB de 72 h absorvendo **38%** do volume real do KCT).

### Fronteira de Engenharia em Resumo em Todos os Eixos

| Subsistema | Linha de Base Legada | Versão Atual (`v3.9.2`) | Ganho Medido | Escopo da Verificação | Compromisso / Preço Honesto |
|---|---|---|---|---|---|
| **Identificação de Idioma (`st3all-lin`)** | `franc-min` + regras (`v3.6.2`) | Linear int8 de `3,01 MB` no SW (portão `0,90`) + reserva `i18n` | Custo **-58,0%** Brave (`0.626 -> 0.263`), **-48,6%** Chrome (`0.494 -> 0.254`), **-43,3%** Firefox (`0.472 -> 0.268`); erros brutos no Tatoeba **-92%** (`497 -> 39`) | `test2` (`5.248` linhas, `1.020` canais, ICs bootstrap por canal de 95%) | O zip da extensão sobe para `~3,4 MB`; `ms -> id` (`40/120`) segue sendo o par mais difícil; adaptação por canal adiada devido à deriva em canais longos (`7,17%` acima de 1.000 linhas) |
| **Desambiguação Han e Cantonês** | Tabelas manuais `45` Trad / `45` Simp, sem guarda de veredito (`v3.6.3`) | Tabelas OpenCC `506` Trad / `592` Simp / `151` JP-only + prior de fluxo + contador Yue | Exclusões de leitores EN **329 -> 0** (`35,5% -> 0,5%`); revocação China Continental **+44,6 pp** (`37,8 -> 82,4%`); Taiwan **+18,5 pp** (`59,3 -> 77,8%`); pulos Yue **36,7% -> 0,1%** | `~340.000` linhas Han, `83` canais Twitch, `100 x 300` fluxos Yue, `ds3`/`ds4` | `+3,8 KB` gzip em `content.js`; linhas em cantonês lidas como `zh-tw` subiram `25,1% -> 36,6%`; prior fica cego nas primeiras `30` linhas seguras de uma sala |
| **Rolagem do Chat Virtual do Kick (Dez 2026)** | `v3.9.1` no TanStack Virtual (`26-27` linhas montadas) | `ResizeObserver` `keepAtBottom` + guarda de roda `2 s` + atraso de `"..."` em `1 s` | Amostras fora do fundo **40,5% -> 2,7%** (Chrome rápido), **32,7% -> 0,5%** (lento), **25,8% -> 9,7%** (Firefox); inserções de `"..."` **516 -> 45 (-91%)** | Execuções ao vivo lado a lado (`600+` amostras) + `317` testes suaves de roda para cima (`0/317` falhas) | Firefox ainda tem `8,4% a 10,9%` de amostras transitórias fora do fundo; `+30%` mais remontagens de linhas com ~0% de mudança líquida de CPU (`~5%` de 1 núcleo a `480` linhas/min) |
| **Cascata de Mecanismos de Tradução** | Padrão `local-first` (`v3.4.0`), `lingva.ml` / `lunar.icu` | Padrão `cloud-first` (Google -> DeepL -> MyMemory -> Lingva próprio) + reserva no dispositivo | Penalidade MQM **0.90** (Google) vs **1.38** (Chrome Translator) vs **2.34** (MyMemory) vs **2.82** (Gemini Nano); novas tentativas desnecessárias **598 -> 310** (`-48%`) | Avaliadores MQM cegos (`454` a `686` saídas, kappa `0.73 a 0.81`); `2.900` linhas reais | Latência mediana na nuvem (`450 a 1.618 ms`) é bem maior que no dispositivo (`22 ms` p50, `n=8`); DeepL segue sem medição MQM (sem chave) |
| **Peso do Pacote e Inicialização** | `364,6 KB` `content.js` (`v3.2.0`), `1.006 KB` `popup.js` (`v3.6.2`) | `161,0 KB` `content.js`, `164,3 KB` `popup.js` (1 idioma sob demanda), zero `zod` em content | `content.js` **-55,8%** (e **-40,4%** sobre `v3.8.0`); `popup.js` **-84,0%**; primeira pintura a frio **278 ms** p50; a quente **44 a 47 ms** | `audit-poids`, `cold-start.mjs`, `row-cost.mjs`, `worker-eviction.mjs` | Primeira chamada LID incorre em decodificação única de `37 ms` no service worker (`+15 MB` de heap no SW) |
| **Custo em Execução e Memória** | Observador sem atraso de marcador | `0,2 ms` p50/linha, loteador `40 ms`, caches limitados + limpeza diária | Folga de **55x** abaixo do quadro de `16,7 ms`; inclinação do heap em `1.200` msgs cai **0.582 -> 0.051 KB/msg** (razão `0.09`, platô `2.464-2.484 KB`) | `row-cost.mjs` (`600` linhas), `probe-long-session.mjs` (`1.200` msgs após GC forçado) | As próprias invalidações `:has()` de tema do Kick ainda somam ~`+40%` ao tempo total de tarefa da thread principal (`12-13 s` a cada `240 s` a `480` linhas/min) |
| **Superfície de Segurança e Privacidade** | Chave DeepL sincronizada em 1 ponto esquecido (`v2.10`), `lingva.ml` ativo | Segredos em `storage.local`, `TRUSTED_CONTEXTS` no Chromium, lista de permissão de `9` tipos no SW, `0` WAR | **0** coletores `innerHTML` não confiáveis; **0** alertas `npm audit` em prod; **2/2** zips reproduzíveis idênticos byte a byte; proveniência assinada | `probe-key-storage`, `probe-render-sinks`, `probe-archive`, OpenSSF Scorecard | Firefox não possui o isolamento `TRUSTED_CONTEXTS` do Chromium (garantido pela lista de permissão de mensagens do SW); 6 IDs DOM continuam consultáveis pela página |

### Estado em Produção e Ressalvas Honestas

O `Kick Chat Translator v3.9.2` está publicado na Chrome Web Store e no Mozilla Add-ons (`380` usuários totais nas lojas em 2026-12-19, `252,4k` linhas de chat traduzidas em 7 dias por quem aderiu às estatísticas). Para manter todas as afirmações estritamente falseáveis, seis limites conhecidos são declarados de saída:

1. **Mistura estratificada versus tráfego natural.** Os principais benchmarks multilíngues de chat (`2.000` + `963` + `5.248` linhas) são estratificados por idioma declarado da transmissão (`>=30` linhas/idioma quando disponível). Eles comprovam comportamento por idioma e custo de erro, não a distribuição global natural de tráfego do Kick.
2. **Avaliadores e anotadores apenas por modelos.** Todas as pontuações MQM de tradução e rótulos de idioma do chat foram produzidos por pares de modelos LLM independentes e cegos (kappa entre anotadores `0.95 a 0.96` em idioma, `0.73 a 0.81` em MQM), não por falantes nativos humanos pagos. Os próprios idiomas declarados pelos canais discordaram dos anotadores em **11,0%** das linhas japonesas e **4,5%** das chinesas somente em Han.
3. **DeepL sem medição MQM e paridade E2E no Gecko.** A qualidade de tradução do DeepL nunca foi pontuada na grade MQM (sem chave de API no executor de benchmark; apenas agrupamento em lote e backoff foram verificados). Todos os portões automatizados do Playwright rodam no Chromium; o Firefox é testado via `web-ext`, harnesses Python dedicados sem cabeça para rolagem/puxão (`firefox-bas.py`, `firefox-remonte.py`) e verificações manuais, em vez de paridade completa no Playwright.
4. **Razão de latência no dispositivo confundida.** A comparação de latência ao vivo de `22 ms` contra `1.618 ms` (`n=8` `en->fr` no dispositivo contra `n=200` todos os pares na nuvem) é confundida por par e tamanho de amostra (`p95 = 210 ms` em `n=8` é efetivamente o máximo). A vantagem arquitetural (zero RTT de rede) se mantém, mas o multiplicador exato não constitui um benchmark controlado equivalente.
5. **Premissa QWERTY para teclado aleatório.** A heurística de adjacência de fileiras para detecção de teclado aleatório pressupõe layout físico QWERTY e não foi auditada em teclados AZERTY, QWERTZ, turco F, Dvorak ou celulares.
6. **Adaptação de LID por canal adiada.** Adicionar adaptação causal por canal ao `st3all-lin` reduziu ainda mais o custo em `test2` de `0.263 -> 0.188` no Brave, mas foi deliberadamente retida depois que uma auditoria de deriva em `313.989` linhas mostrou taxas de contradição em canais longos subindo monotonicamente de `0,09%` (`<10` linhas) para `7,17%` (`>1.000` linhas).

### Rigor Experimental e Protocolo de Medição

Todas as medições de pesquisa que sustentam esta extensão seguem cinco regras inegociáveis herdadas de [kick-translator-research](https://github.com/kilworks/kick-translator-research) e `docs/han-detection.md`:

- **Critérios pré-registrados antes de ler divisões de teste.** Limiares, tetos de tamanho de pacote (ex.: `<= +4.000 B` gzip para tabelas Han), limites de velocidade (`<= 1.10x` mediana, `<= 1.25x` p95) e metas de regressão zero são registrados antes de rodar em `test2` ou `ds4`.
- **Isolamento temporal e por hash estrito.** `test2` (`5.248` linhas) foi coletado estritamente após o corte de treino de `2026-11-22 21:00 UTC` (`pool.mjs --before`). Scripts de treinamento lançam `LeakError` se qualquer texto de dev, teste separado ou Tatoeba vazar para o conjunto de treino.
- **Intervalos de confiança bootstrap pareados agrupados por canal (`1.000` sorteios).** Como mensagens dentro do mesmo canal são correlacionadas, todos os testes de significância reamostram canais inteiros. Um candidato só vence quando todo o intervalo de confiança de 95% fica abaixo de `0`.
- **Testemunhas vermelhas obrigatórias.** Todo portão, sonda e executor de benchmark precisa falhar primeiro em um controle deliberadamente quebrado (ex.: `st2tw-b16` contra o mais fraco `base-b16` gera IC `[+0.0170, +0.0469]`; remover a cascata de reserva deixa `620` testes unitários verdes e torna `translate-repli` vermelho). Em particular, refazer 9 medições publicadas com um segundo instrumento alterou 5 delas; todas as correções foram preservadas.
- **Zero execuções descartadas e preços documentados.** Hipóteses rejeitadas (15 MLPs neurais, Passo A2, `checkVisibility()`, pré-conversão de arabizi, Gemini Nano) e efeitos colaterais negativos (cantonês lido como tradicional subindo `25,1% -> 36,6%`) são sempre relatados ao lado dos ganhos.

---

## 2. Guia do Usuário, Visão Visual, Configurações e Idiomas Suportados

### Como Funciona

1. **Instale a extensão** pela Chrome Web Store ou pelo Mozilla Add-ons e abra qualquer transmissão no Kick (`kick.com`). Uma barra de status verde no topo do chat confirma que ela está ativa.
2. **Leia no seu idioma.** Cada mensagem recebida ganha a tradução logo abaixo no idioma do seu navegador, tanto em transmissões ao vivo quanto em replays de VOD.
3. **Responda no idioma do canal.** Digite um rascunho no seu próprio idioma. Uma prévia ao vivo aparece acima da caixa de chat mostrando a tradução para o idioma da transmissão do canal (lido diretamente do Kick). Pressione **Tab** ou clique na prévia para inseri-la na caixa de mensagem.

Tanto o idioma de leitura quanto o de escrita podem ser trocados a qualquer momento, e o idioma de leitura é lembrado por canal (até 50 canais).

### Visão Visual da Interface Publicada

| O chat, traduzido conforme rola | O popup da barra de ferramentas |
|---|---|
| <img src="../../screenshots/chat.png" alt="Chat do Kick onde cada mensagem em espanhol traz uma tradução em inglês logo abaixo, com a barra de status da extensão acima da lista" width="380"> | <img src="../../screenshots/popup.png" alt="O popup da extensão com idioma de destino, estilo de exibição, lista de provedores e contagens de requisições do dia" width="380"> |

| O que você digita, antes de enviar | Escolha um idioma ou deixe escolher por você |
|---|---|
| <img src="../../screenshots/compose.png" alt="A caixa de digitação contendo uma mensagem em inglês, com uma prévia acima mostrando a versão em espanhol que será enviada" width="380"> | <img src="../../screenshots/languages.png" alt="Uma grade pesquisável de bandeiras e nomes de idiomas, com o idioma do próprio canal em primeiro lugar" width="380"> |

*As quatro capturas de tela e o GIF do topo são gerados diretamente a partir da compilação publicada (`node test/e2e/store-shots-fixture.mjs --gif`) em uma sala de chat sintética com apelidos inventados e traduções locais simuladas, de modo que nenhum espectador real aparece neste repositório.*

### Matriz de Recursos Principais

- **43 idiomas de ponta a ponta:** tradução do chat e interface completa da extensão (opções, popup, barra do chat, motivos de pulo) em todos os 43 idiomas, incluindo layouts da direita para a esquerda (árabe, hebraico, persa) e variantes regionais mantidas separadas (`pt-BR` vs `pt-PT`, `zh-CN` vs `zh-TW`, cantonês `yue`).
- **Quatro estilos de exibição:** **Abaixo** (padrão recomendado), **Na linha**, **Substituir** ou **Ao passar o mouse** (zero chamadas de rede até apontar para a linha).
- **Controles por canal sem recarregar:** pause um canal pela barra do chat sem afetar outras abas; o modo opcional **"Traduzir um canal só depois de ativá-lo na barra"** mantém novos canais sem tradução até você ativá-lo na aba; trocas de canal em SPA e atualizações da extensão mantêm abas abertas traduzindo automaticamente via `chrome.scripting`.
- **Higiene de chat rápido:** emotes do 7TV, links e `@menções` são removidos ou protegidos antes de irem aos provedores; gritos em MAIÚSCULAS (`>= 2` palavras) são convertidos para minúsculas para uma tradução natural; substituições de **Glossário** protegem nomes de criadores ou jogos que os mecanismos erram; um cache IndexedDB de 72 horas (`15.000` entradas) elimina chamadas duplicadas.
- **Filtros granulares:** ignora bots conhecidos do chat do Kick (`BotRix`, `Fossabot`, `KickBot`, `Sery_Bot`, `Kicklet`), silencia usuários ou canais, oculta linhas com palavras-chave bloqueadas de palavra inteira ou restringe a tradução aos **Idiomas de origem permitidos** (um selo de filtro aparece na barra do chat sempre que `>= 3` das últimas `10` linhas são retidas).
- **Navegadores:** Chrome, Brave, Edge (`>= 111`, necessário para Tailwind 4 `color-mix()` / `lab()`) e Firefox (`>= 128`: versões anteriores rejeitam a declaração de coleta de dados do manifesto).

### Referência de Configurações (6 Abas + Atalhos de Teclado)

Clique no ícone de engrenagem na barra do chat, ou clique com o botão direito no ícone da barra de ferramentas e abra **Opções** (abre em **Exibição**; cada alternância entra em vigor imediatamente sem botão de salvar):

| Aba / Superfície | Controles e Comportamento |
|---|---|
| **Exibição** | Idioma de destino da leitura, estilo de exibição (**Abaixo**, **Na linha**, **Substituir**, **Ao passar o mouse**), **Manter o texto original visível** e **Mostrar selo do idioma de origem**, **Tamanho do texto**, **Espaçamento entre linhas**, **Fonte**, **Densidade**, 4 opções de **Cor de destaque**, **Tema do chat** (**Seguir o Kick**, **Sempre escuro**, **Sempre claro**), **Prévia ao escrever**, ação ao clicar, tecla de troca e modo automático ou **"Traduzir um canal só depois de ativá-lo na barra"**. |
| **Provedores** | Ordem de prioridade de mecanismos por arrastar e soltar com status ao vivo (pronto/em pausa) por mecanismo, estratégia (**Primeiro na nuvem, dispositivo se precisar (recomendado)** [padrão], **Primeiro no dispositivo, nuvem se precisar**, **Somente no dispositivo (nada é enviado online)**), **Chave de API** do DeepL somente local (quando o DeepL está na ordem), **E-mail de contato (opcional)** local para o MyMemory (`5.000 -> 50.000` palavras/dia) e URL `https://` de **Instância do Lingva** própria opcional. |
| **Filtros** | Opção **Ignorar bots do chat**, **Usuários bloqueados**, **Canais permitidos (traduzir só neles)** e **Canais bloqueados** (canais excluídos mostram `"Não traduzido aqui"` na barra do chat), **Ocultar mensagens que contenham** (palavras inteiras), seletores de **Idiomas de origem permitidos** e **Glossário** de substituições. |
| **Avançado** | **Máximo de entradas no cache** do IndexedDB (`15.000` padrão) e **Manter traduções por (horas)** (`72 h`), **Traduções simultâneas**, **Limite por canal (req/min)** e **Backup** com **Exportar configurações** / **Importar configurações** em JSON (exclui estritamente a chave DeepL, o e-mail do MyMemory, a URL do Lingva e o consentimento de estatísticas de uso; os canais pausados e o idioma de cada canal estão no arquivo). |
| **Atividade** | Contadores ao vivo (mensagens traduzidas, vindas do cache, divisão por provedor, idiomas vistos no chat) e **"Ler decisões"**, um buffer circular de 50 entradas explicando por que cada linha recente foi traduzida ou deixada como está. |
| **Sobre** | Versão instalada, visão geral do fluxo de tradução de ponta a ponta, opção **Compartilhar estatísticas de uso anônimas** e links diretos em **"A pesquisa por trás disso"** para os repositórios públicos de pesquisa. |
| **Teclado e Barra** | `Alt+T` alterna a tradução do chat; `Alt+W` alterna a prévia ao escrever (escolhidos em vez de `Ctrl+T`/`Cmd+W` para nunca colidir com atalhos do navegador). Botão rápido de idioma na barra de ação: clique simples alterna entre o idioma do canal e a última escolha; manter pressionado abre a grade pesquisável de 43 idiomas (`Deutsch`, `日本語`). |

### Todos os 43 Idiomas Suportados

| Família de Escrita | Idiomas Incluídos (Chat + Interface Completa) | Tratamento Regional / de Escrita |
|---|---|---|
| **Latino (27)** | Inglês (`en`), francês (`fr`), espanhol (`es`), português (`pt-PT`), português do Brasil (`pt-BR`), alemão (`de`), italiano (`it`), holandês (`nl`), polonês (`pl`), sueco (`sv`), tcheco (`cs`), eslovaco (`sk`), romeno (`ro`), turco (`tr`), vietnamita (`vi`), indonésio (`id`), finlandês (`fi`), norueguês (`no`), dinamarquês (`da`), húngaro (`hu`), catalão (`ca`), esloveno (`sl`), estoniano (`et`), lituano (`lt`), letão (`lv`), malaio (`ms`), filipino (`tl`) | `pt-BR` e `pt-PT` mantidos distintos; variantes sem acento e romanizadas de chat treinadas no `st3all-lin`; 42 de 43 localizados nas fichas das lojas. |
| **CJK / Han (4)** | Japonês (`ja`), chinês simplificado (`zh-CN`), chinês tradicional (`zh-TW`), cantonês (`yue`) | Tabelas OpenCC `506` Trad + `592` Simp + `151` JP-only, Bopomofo (`U+3105..U+312F`), prior de fluxo com decaimento exponencial e contador de fluxo cantonês. |
| **Cirílico (3)** | Russo (`ru`), ucraniano (`uk`), búlgaro (`bg`) | Separação por letras exclusivas (`і, ї, є, ґ` para `uk`; vogal `ъ` + cópula para `bg`); cirílico mongol (`ө, ү`) explicitamente isolado do russo. |
| **Árabe / RTL (3)** | Árabe (`ar`), hebraico (`he`), persa (`fa`) | Layout RTL completo (`dir="auto"`, `unicode-bidi: isolate`), suíte de portões RTL em 43 idiomas (`audit-rtl`, `audit-surfaces-rtl`), separação de letras persas (`پ چ ژ گ ک ی`) após cerca do urdu, detecção de arabizi `[3579]`. |
| **Outras Não Latinas (6)** | Coreano (`ko`), tailandês (`th`), hindi (`hi`), grego (`el`), bengali (`bn`), tâmil (`ta`) | Jamo coreano isolado tratado; aumento sintético de hinglish e bengali em alfabeto latino no `st3all-lin`; `ko/th/el/he` atingem 100% de acurácia em sondas de texto curto. |

### Instalação (Lojas e Zip Manual de Release)

- **Recomendado (atualização automática):** [Chrome, Brave, Edge (Chrome Web Store)](https://chromewebstore.google.com/detail/kick-chat-translator/nkkjmbkmacbdkboijmnhjnblcaiclhni) | [Firefox (Mozilla Add-ons)](https://addons.mozilla.org/firefox/addon/kick-chat-translator/)
- **Instalação manual a partir de um zip de Release do GitHub:** baixe `kick-chat-translator-*-chromium.zip` ou `*-firefox.zip` em [Releases](https://github.com/kilworks/kick-chat-translator/releases/latest) e extraia o arquivo.
  - **Chrome / Brave / Edge (111+):** abra `chrome://extensions`, ative o Modo do desenvolvedor, clique em **Carregar sem compactação** e selecione a pasta extraída.
  - **Firefox (128+):** abra `about:debugging#/runtime/this-firefox`, clique em **Carregar extensão temporária** e escolha `manifest.json` (o Firefox remove extensões temporárias ao reiniciar).
  - *Observação:* desative a cópia da loja ao rodar uma cópia sem compactação para não traduzir linhas duas vezes. Compilações manuais não se atualizam automaticamente; elas consultam o GitHub Releases no máximo uma vez a cada 6 horas para exibir um selo de atualização no ícone da barra de ferramentas.

---

## 3. Índice Geral de Conjuntos de Dados Empíricos, Estudos e Sondas

Cada decisão arquitetural do Kick Chat Translator remete a um conjunto de dados, benchmark ou sonda executável indexado nos repositórios públicos da organização `kilworks`:

| # | Estudo / Conjunto de Dados | Repositório Público de Origem | Escopo e Tamanho Exato da Amostra | Medição Exata Principal | Veredito / Impacto Publicado |
|---|---|---|---|---|---|
| 01 | **Sessão ao Vivo em Espanhol (8,5 h)** | `kick-translator-research` (`14.1`) | `804` mensagens únicas do Kick, 1 canal ao vivo, `8,5 h` | Mediana **15 chars**, **61%** `<20` chars, **67%** MAIÚSCULAS, **28%** 1 palavra; `213/234` pulos = repetições do mesmo usuário | Definiu as restrições centrais de brevidade e repetição |
| 02 | **Auditoria de Ruído e ReDoS do PR #37** | `kick-translator-research` (`E 4.121, 4.126`) | `15.155` linhas ao vivo do Kick (`31` idiomas) + `16.060` linhas distintas | **7,1%** de caracteres sem conteúdo; capturou **ReDoS de 18 minutos** em uma linha de 73 `K`s (corrigido e verificado em `12.093.235` strings) | Entregou removedor de ruído + regex de risada imune a ReDoS |
| 03 | **Bench Multilíngue de Chat #1 (`dev`/`heldout`)** | `kick-translator-research` e `kct-detection-langue` | `14.728` brutas -> `2.000` estratificadas (`1.007` dev / `993` heldout, `711` / `700` concordantes); 2 anotadores cegos (**kappa 0.960**) | Alternância de código **4,6%** (`91/2.000`); erro confiante **0,4%** (`3/700`); `franc` bruto errou **116/700** -> Chrome `i18n` **15**, Firefox **26** | Ancorou função de custo LID, calibração e reserva `i18n` |
| 04 | **Bench de Chat #2 de Idiomas Mais Raros** | `kick-translator-research` (`E 4.126`) | `963` linhas (`921` concordantes, `580` nos-43, `95` fora-dos-43; **kappa 0.950**) | Confiante **246** acertos / **331** silêncios / **3 (0,5%)** erros contra **93** erros brutos | Confirmou piso de precisão em idiomas de poucos recursos |
| 05 | **Matriz Tatoeba de 42 Idiomas** | `kct-detection-langue` (`docs/data.json`) | `5.040` frases (`42` idiomas x `120`) | `master` **82,34%** (`4.150/5.040`, `497` erros brutos) -> `st3all-lin` **98,21%** (**39** erros brutos, **-92%**) | Benchmark de regressão fixado na suíte Vitest |
| 06 | **Corpus Não Rotulado Kick + Twitch (E9)** | `kct-detection-langue` (`journal.md`) | `1,7M+` linhas brutas (`990.245` no instantâneo: `249.859` Kick + `740.386` Twitch, `45` idiomas) | `~360k` linhas pseudo-rotuladas x5 -> `4.098.036` linhas de treino (`lid-st3all`); capturou ruído hinglish `en-IN` do Kick (`112/381`) | Treinou o `st3all-lin.bin` publicado (`3,01 MB`) |
| 07 | **Veredito LID Pós-Corte (`test2`)** | `kick-chat-translator` (`docs/language-identification.md`) | `5.974` linhas coletadas após `2026-11-22 21:00 UTC` -> **5.248** concordantes, **1.020** canais, `30` idiomas | Custo no SW publicado: Brave **0.6261 -> 0.2629 (-58,0%)**, Chrome **0.4941 -> 0.2538 (-48,6%)**, Firefox **0.4723 -> 0.2680 (-43,3%)** | Publicado no KCT `v3.9.0` e TCT `v1.4.0` (`content.js` **-40,4%**) |
| 08 | **Varredura de 15 MLPs Neurais (`LID2`)** | `kct-detection-langue` + InstaBox | `15` treinos (`d32/64`, `h128/256`, `lr 0.0005..0.03`) em 3 ondas | Melhor MLP `st3all-lr003-d32-h128` perdeu no `test2`: simples **+0.0219** pior (`0.2871 vs 0.2652`), adaptado IC `[-0.0049, +0.0181]` | **Rejeitado**; linear `st3all-lin` mantido |
| 09 | **Auditoria de Deriva LID em Canais Longos** | `kct-detection-langue` (`REVUE.md` §8) | `313.989` linhas não rotuladas em `2.050` canais | Contradição contra modelo simples sobe **0,09% -> 1,76% -> 3,65% -> 5,20% -> 7,17%** após `1.000` linhas seguras | **Adiada** a adaptação LID por canal apesar do placar `0.188` |
| 10 | **Sondas Google `sl=auto` e `sl` Forçado** | `twitch-chat-translator-request` (`summary.txt`, `summary2.txt`) | `780` frases curtas (2-7 chars) + `354` requisições pareadas `single`/`multi`/`forced` | ZH Trad sem marca -> **98,7%** `en` (`148/150`), marcado -> **100%** `en` (`60/60`), Yue -> **66,7%** `en` (`40/60`); lote == individual 354/354 | Provou causa raiz M1 de exclusão silenciosa (`329 -> 0` quedas) |
| 11 | **Listas OpenCC Han e Passos A1/A2/A2b/B** | `kick-chat-translator` (`docs/han-detection.md`) e `*-request` | `~340.000` linhas Han (`60/20/20`), `ds3` (`508k`), `ds4` (`256k`), `design` (`3.608`), `frais` (`3.655`) | `506` Trad / `592` Simp / `151` JP-only: TW **+18,5 pp**, CN **+44,6 pp**, JP->JP **+16,8 pp**, vazamento JP **1,13% -> 0,73%** (`+3.814 B` gzip) | Publicado no KCT `v3.7.0` e TCT `v1.2.0`; Passos A1, A2 e B rejeitados |
| 12 | **Prior de Fluxo Han e Contador Cantonês** | `kick-chat-translator` (`docs/han-detection.md`) | `83` canais Twitch (`47.578` linhas Han) + `100 x 300` fluxos Yue simulados | Prior **95,6-99,7%** presente, **100%** preciso (`0,014 us/linha`); pulos Yue **36,7% -> 0,1%**; TW/CN **0%** falsos disparos | Publicado no KCT `v3.7.0` e TCT `v1.2.0` |
| 13 | **Avaliações de Qualidade MQM Multimotor** | `kick-translator-research` (`13.2`, `E 4.122..4.126`) | Google (`686`), MyMemory (`685`), Chrome Translator (`454`), Gemini Nano (`154` difíceis); 2 juízes cegos (kappa `0.73-0.81`) | Penalidade/linha: Google **0.90/1.30** < Chrome **1.38** < MyMemory **2.34** < Gemini Nano **2.82**; auto-SL errado **6.75 -> 0.87** | Inverteu padrão para `cloud-first` (`v3.5.0`); rejeitou Gemini Nano |
| 14 | **Auditoria de Exclusividade OpenSubtitles** | `kick-translator-research` (`E 4.123, 4.127`) | `1.329` regras em `42` idiomas (`316` sinalizadas, kappa `0.626`) | Apenas `3/6` remoções propostas passaram na barra de teste congelada (`niy, dat, miks`: erros `11 -> 7`) | Afiou tabela de regras sem regressões |
| 15 | **MAIÚSCULAS, Abreviações e Retentativa de Canal** | `kick-chat-translator` (`CHANGELOG.md` `v3.8.0`) | `170` linhas MAIÚSCULAS (`6` idiomas), `44` candidatas a gíria curta, `2.900` linhas reais | Minúsculas em MAIÚSCULAS **104 melhores vs 32 piores**; retentativa cortou traduções desnecessárias **598 -> 310 (-48%)**; `2/44` abreviações (`slk, pqp`) | Publicado no KCT `v3.8.0` e TCT `v1.3.0` |
| 16 | **Censo de Emotes 7TV Globais e de Canal** | `kick-chat-translator` (`docs/STREAM-LEXICON.md`) | `359` canais ao vivo do Kick (`119` com conjuntos 7TV), **21.135** nomes de emotes | `4.930` emotes em `>=3` canais, `1.145` em `>=10`; emotes soltos corrompidos **44%** pelo Google; marcador `[n]` sobrevive **99/100** | Guiou proteção de emotes e roteiro futuro de léxico |
| 17 | **Sondas de Execução, Heap, Despejo e Privacidade** | `kick-translator-research` (`appendix/D-scripts`, `32` sondas) | Custo DOM `600` linhas, heap GC `1.200` msgs, início a frio e despejo de worker em `5` rodadas, `8` formatos de URL, `storage.onChanged` | Linha **0,2 ms p50**, frio **278 ms**, despejo **+35 ms (0/5 perdidas)**, queda de heap **0.09**; capturou 4o ponto `storage.sync` DeepL e brecha `6/8` em URLs | Todas as correções de segurança e execução publicadas (`v3.6.3`, `v3.9.1`) |
| 18 | **Desempenho e Rolagem do Chat Virtual Kick Dez 2026** | `kick-chat-translator` (`docs/kick-chat-2026-12-perf.md`) | `9` rodadas ao vivo lado a lado multinavegador (`120-270 s`, até `480` linhas/min) + `317` testes de roda para cima | Fora do fundo **40,5% -> 2,7%** (Chrome), **25,8% -> 9,7%** (FF); puxões **0/317** (guarda `2 s`); `"..."` **516 -> 45 (-91%)**; custo `~5%` de 1 núcleo | Release emergencial `v3.9.2`; portão `checkVisibility()` rejeitado |
| 19 | **Telemetria GA4 Opt-In e Lojas ao Vivo** | `origin/stats` (`stats.png`, `users.json`) | `588` usuários totais nas lojas (`380` KCT + `208` TCT), `300,0k` linhas opt-in/7d (`2026-12-19`) | Cache absorve **38%** do KCT (`252,4k/7d`) e **19%** do TCT (`47,6k/7d`); Firefox representa **35% a 37%** dos usuários ativos | Valida ROI do cache e paridade de primeira classe no Firefox |

---

## 4. Identificação de Idioma no Dispositivo: De `franc-min` a `st3all-lin` (3,01 MB Int8)

![Fronteira de Identificação de Idioma no Dispositivo: st3all-lin vs franc-min e Varredura de 15 MLPs Neurais](../../figures/fig1_lid_browser_frontier.png)
*Figura 1: (a) Custo de erro assimétrico no conjunto separado `test2` (`5.248` linhas concordantes, `1.020` canais) no Brave, Chrome e Firefox: o `st3all-lin` publicado reduz o custo de erro em 58,0%, 48,6% e 43,3%, respectivamente. (b) Fronteira de tamanho do modelo versus custo simples em dev ao longo das iterações lineares, `fastText lid.176.ftz`, a rodada `st-kick-b16` envenenada por hinglish e todos os 13 MLPs neurais rejeitados na varredura de 15 execuções na InstaBox.*

### 4.1 Por que o `franc-min` Bateu em um Muro

O `franc-min` embarca perfis de trigramas para apenas **4 sistemas de escrita** (latino, cirílico, árabe, devanágari; `66` perfis ao todo), mapeando `16 de 20` escritas diretamente para um único idioma. No chat ao vivo (`61%` abaixo de 20 caracteres), ele falhava de três formas cumulativas:

- **Piso de erro alto:** **24%** de erro bruto no Tatoeba (**29%** em linhas curtas), **17%** de erros (`121/711`) em chat real dev do Kick e **1.068** respostas erradas brutas no `test2` (caminho Brave).
- **Imposto pesado no script de página:** o `franc-min` ocupava `174.824 B` dentro de `content.js`, empurrando o pacote injetado para `269.928 B` em cada aba do Kick.
- **Quedas silenciosas fora do inglês:** em uma auditoria de quedas silenciosas de 663 pares, **11 de 663 (1,7%)** pares foram suprimidos por engano como "já está no seu idioma", todos os 11 em destinos fora do inglês (`fr 4`, `pt 3`, `de 2`, `es 1`, `id 1`). Aparar idiomas não mapeados do `franc-min` liberou `0` bytes e transformou silêncios (`11 -> 1`) em respostas erradas (`13 -> 17`).

### 4.2 Função de Custo Assimétrico (Pré-Registrada Antes do Treino)

A métrica Macro-F1 trata um silêncio inofensivo da mesma forma que apagar uma mensagem que o espectador queria ler. Em vez disso, `tools/lid/cost.py` avalia cada candidato em **9 leitores simulados** (8 idiomas de destino padrão `fr, es, pt, de, en, ru, tr, ar` com `ignoreEnglish` ativado, mais 1 leitor em francês com lista de idiomas permitidos `{en, es, pt}`) usando pesos fixos:

| Resultado | Peso | Consequência Operacional |
|---|---:|---|
| Mensagem apagada por engano (pulo de mesmo idioma, `ignoreEnglish` ou descarte por lista permitida) | **10.0** | O espectador nunca vê uma tradução esperada (restrição rígida: **0** aumento permitido por leitor/navegador) |
| Idioma de origem (`sl`) errado forçado no motor na nuvem | **5.0** | Corrompe a tradução (ex.: MQM salta `1.02 -> 6.75` com `sl` errado) |
| Selo de bandeira de idioma errado exibido (sem exclusão) | **1.0** | Ruído visual menor na interface |
| Linha fora da lista de permitidos mantida (somente leitor com lista) | **1.0** | Tradução extra indesejada |
| Silêncio (`undefined`, nuvem autodetecta ou devolve igual) | **0.5** | Reserva segura; a nuvem resolve |

### 4.3 Arquitetura Binária `LID1` (`public/lid/st3all-lin.bin`)

A arquitetura vencedora é uma regressão logística multinomial com hashing treinada com Adam preguiçoso (`lr = 0.2`, `epochs = 2`, tamanho de lote `8.192`, suavização de rótulos `0.1`, NumPy puro) sobre **`4.098.036`** linhas de treino (`2.299.821` frases aumentadas do Tatoeba com remoção de acentos NFD e romanização sintética de hindi/bengali, mais `~359.643` linhas pseudo-rotuladas do Kick e Twitch repetidas `5x`, limitadas a `30.000`/idioma, com exclusão estrita via `LeakError` de textos de dev, teste separado e benchmark Tatoeba).

**Extração de características (`src/shared/lid/model.ts`):**
`NFKC -> minúsculas -> URLs para ' u ' -> dígitos [0-9] para '0' -> sequências de 3+ caracteres idênticos para 2 -> colapsar espaços -> truncar em 256 codepoints Unicode -> preencher com espaços -> extrair todos os 1-a-4-gramas de caracteres + palavras inteiras com prefixo "w:" -> hash FNV-1a 32-bit & 65535`.

**Layout binário exato (`3.014.974` bytes, verificado via `git ls-tree -l`):**

```text
Offset       Size (bytes)  Field
--------------------------------------------------------------------------
0x00000000             4   Magic ASCII 'LID1'
0x00000004             4   uint32 LE buckets = 65,536 (2^16, potência de 2 validada)
0x00000008             4   uint32 LE classes = 42
0x0000000C             4   float32 LE temperature = 0.533974 (ajustada por NLL no dev par)
0x00000010           130   42 rótulos ISO de classe UTF-8 com prefixo de tamanho
0x00000092           168   float32 LE bias[42]
0x0000013A       262,144   float32 LE scale[65,536]  (por bucket max(|W[b]|) / 127)
0x0004013A     2,752,512   int8 weight[65,536 * 42]  (visão Int8Array sem cópia)
0x002E013A             4   uint32 LE checksum FNV-1a 32-bit (0x3e61590f)
--------------------------------------------------------------------------
Total          3,014,974   bytes (3,01 MB binário bruto, zero base64, zero WAR)
```

- **Carregamento sob demanda no SW (`src/background/lid.ts`):** carregado uma vez na primeira mensagem IPC `lid.detect` via `fetch(chrome.runtime.getURL('lid/st3all-lin.bin'))` (`37 ms` de decodificação, `+15 MB` de heap no SW). Qualquer divergência de cabeçalho mágico, limites ou checksum falha de forma aberta para `undefined`.
- **Velocidade:** **0,013 ms p50**, **0,044 ms p95**, **0,088 ms p99** por linha (Node 22 em Ryzen 9 9900X3D; `~0,03 ms` em média contra meta de `0,3 ms` p95).
- **Corte de pacote:** remover o `franc-min` e seu mapa ISO-639-3 de 70 linhas reduziu `dist/assets/content.js` de **`269.928 B` para `160.989 B` (`-40,4%`)**.

### 4.4 Progressão Completa dos 14 Modelos de Benchmark (Tatoeba, Dev e `test2`)

| Modelo | Arq / Tamanho Bruto | Linhas de Treino | Tatoeba (5.040) | Acur. Dev (711) | ECE Ímpar (Bruto -> Cal) | Dev Simples (3 Caminhos) | `test2` Simples (Brave / Chrome / FF) | `test2` Adaptado (Brave / Chrome / FF) |
|---|---|---:|---:|---:|---|---:|---|---|
| `master` (`3.6.2`, `franc-min`) | Regras + trigramas | - | 82,34% | - (121 erros) | - | 0.4647 | 0.6261 / 0.4941 / 0.4723 | - |
| `fastText lid.176.ftz` (ref) | WASM quantizado (917 KB) | Externo | - | 79,5% | - | 0.3900 | - (CC BY-SA, rejeitado) | - |
| `base-b14` (E1) | Linear `2^14` (~754 KB) | 1.913.279 | 97,48% | 84,53% | 0.193 -> 0.035 | - | - | - |
| `base-b15` (E3, demo público) | Linear `2^15` (1,51 MB) | 1.913.279 | 97,90% | 85,09% | 0.207 -> 0.032 | 0.3425 | 0.459 / 0.472 / 0.472 *(det 0.5, sem sl)* | - |
| `base-b16` (E1b) | Linear `2^16` (3,01 MB) | 1.913.279 | 98,15% | 85,23% | 0.205 -> 0.017 | 0.3257 | 0.3637 / 0.3641 / 0.3724 | 0.2209 / 0.2184 / 0.2273 |
| `acc-b15` (E8a) | Linear `2^15` (1,51 MB) | 2.237.422 | 98,10% | 84,25% | 0.178 -> 0.028 | 0.3380 | - | - |
| `accrom-b16` (E8) | Linear `2^16` (3,01 MB) | 2.299.821 | 98,17% | 87,76% | 0.205 -> 0.022 | 0.3058 | - | - |
| `st-kick-b16` (E9b, só Kick) | Linear `2^16` (3,01 MB) | 2.366.076 | 98,41% | 88,75% | 0.191 -> 0.027 | 0.3310 *(regrediu)* | - *(ruído hinglish `en-IN`)* | - |
| `st1-b16` (E9a, Kick+Twitch) | Linear `2^16` (3,01 MB) | 2.443.616 | 98,06% | 89,31% | 0.199 -> 0.029 | 0.2841 | - | - |
| `st-twitch-b16` (E9b, Twitch) | Linear `2^16` (3,01 MB) | 2.513.026 | 98,45% | 89,17% | 0.194 -> 0.016 | 0.2752 | - *(prova zero vazamento Kick)* | - |
| `st2tw-b16` (ref Onda 1) | Linear `2^16` (3,01 MB) | 3.833.466 | 98,00% | 90,30% | 0.180 -> 0.030 | 0.2605 | 0.2789 / 0.2778 / 0.2958 | 0.1867 / 0.1855 / 0.1994 |
| `nn-b16-d32-h128` (E7) | MLP d32 h128 (2,40 MB) | 1.913.279 | 98,29% | 83,26% | 0.119 -> 0.042 | 0.4100 | - *(superconfiante, rejeitado)* | - |
| `st3all-lr003-d32-h128` (melhor MLP) | MLP d32 h128 (2,40 MB) | 4.098.036 | 96,98% | 90,30% | 0.159 -> 0.024 | 0.2287 | 0.2835 / 0.2806 / 0.2970 *(perdeu +0.022)* | 0.1966 / 0.1934 / 0.2025 *(IC cruza 0)* |
| **`st3all-lin` (PUBLICADO SW + guardas)** | **Linear `2^16` (3,01 MB)** | **4.098.036** | **98,21% (-92% err)** | **90,72%** | **0.170 -> 0.035** | **0.2108** | **0.2629 / 0.2538 / 0.2680** | **0.1878 / 0.1873 / 0.1970** *(adiado)* |

ICs bootstrap exatos de 95% agrupados por canal do `st3all-lin` publicado contra `3.6.2` em `test2` (`5.248` linhas, `1.020` canais):
- **Brave (`none`):** `0.6261 -> 0.2629` (**-58,0%**, IC `[-0.3986, -0.3263]`; respostas erradas brutas **`1.068 -> 155`**, `-85,5%`).
- **Chrome:** `0.4941 -> 0.2538` (**-48,6%**, IC `[-0.2727, -0.2086]`; exclusões erradas **`749 -> 323`**, `-56,9%`).
- **Firefox:** `0.4723 -> 0.2680` (**-43,3%**, IC `[-0.2303, -0.1788]`; exclusões erradas **`555 -> 307`**, `-44,7%`).

![Salto de Acurácia em 42 Idiomas no Tatoeba e Calibração de Confiabilidade com Temperatura](../../figures/fig2_lid_tatoeba_and_calibration.png)
*Figura 2: (a) Salto pareado de acurácia nos 18 idiomas mais difíceis do Tatoeba (`5.040` frases, `120`/idioma) a partir de `kct-detection-langue/docs/data.json`: indonésio e eslovaco sobem +53 pp cada (`41,7% -> 95,0%`), finlandês +48 pp (`51,7% -> 100,0%`), enquanto malaio -> indonésio (`40/120`) segue como o par mais difícil. (b) Calibração com escalonamento de temperatura em chat real (`dev`, `711` linhas): na faixa publicada `p >= 0.90` (`n = 460`), a confiança média prevista (`97,7%`) coincide com a acurácia observada (`97,2%`) com diferença de 0,5 pp. Detalhe interno: custo em dev versus limiar `det`, mostrando por que manter `sl` ativado é essencial no Firefox.*

### 4.5 A Cascata de Detecção em 6 Etapas (`src/content/langDetect.ts`)

1. **`detectByLookup(trimmed)` (zero IPC):** sistemas de escrita exclusivos determinísticos, diacríticos e palavras curtas validadas. Nunca sobrescrito pelo modelo nem pela API do navegador.
2. **`detectPreModel(trimmed)` (zero IPC):** marcadores romanizados RU/EL/JA, arabizi (`[3579]`), cumprimentos de chat em árabe, risadas curtas e `PENCHANTS` (alimenta `detectLanguage`, mantém `confidentLanguage` silencioso).
3. **`estHinglish(trimmed)` (zero IPC):** retorna `undefined` em vez de rotular hinglish erroneamente como inglês ou hindi.
4. **`shouldSkipLid(trimmed)` (zero IPC):** isola o cirílico mongol (`[өү]` ou `MOTS_MONGOLS`), linhas com `< 2` letras não diacríticas e linhas compostas apenas de Han (`^\p{Script=Han}+$`, tratadas pelas tabelas OpenCC + prior de fluxo da Seção 5).
5. **`st3all-lin` no service worker (IPC `lid.detect`, cache `LID_MEMO` de 512 entradas sem distinção de maiúsculas + deduplicação em voo):** aceita vereditos apenas em `p >= 0.90` tanto para `LID_DET_THRESHOLD` quanto para `LID_SL_THRESHOLD`.
6. **Reserva `chrome.i18n.detectLanguage` (`detectLanguageWithBrowser`, `BROWSER_MEMO` de 512 entradas):** executa apenas quando `confidentLanguage` ainda é `undefined` (Chrome/Firefox; ausente no Brave). Um veredito confiável do navegador vence; caso contrário, um palpite só prevalece se a primeira escolha do navegador concordar.

---

## 5. Resolvendo a Ambiguidade da Escrita Han: Simplificado, Tradicional, Japonês e Cantonês

![Resolvendo a Ambiguidade da Escrita Han: Tabelas OpenCC, Prior de Fluxo e Contador Cantonês](../../figures/fig3_han_script_and_prior.png)
*Figura 3: (a) Acurácia em teste separado sobre `~340k` linhas somente em Han (`docs/han-detection.md`): substituir listas manuais `45/45` por `506` tradicionais, `592` simplificados e `151` caracteres exclusivos do japonês derivados de dados eleva a revocação da China Continental em +44,6 pp, de Taiwan em +18,5 pp e do Japão em +16,8 pp, enquanto reduz o vazamento de japonês como chinês de `1,13% -> 0,73%` (ao preço documentado em laranja de linhas em cantonês lidas como tradicional subindo `25,1% -> 36,6%`). (b) Linhas ocultas em `design` (`3.608` linhas, `3.140` vereditos salvos): exclusões para leitores em inglês caem `35,5% -> 0,5%` e exclusões para leitores em chinês em salas japonesas caem para `0,0%`. (c) Contador de fluxo cantonês em `100 x 300` linhas simuladas separadas: linhas cantonesas puladas caem `36,7% -> 0,1%` com `0%` de ativação falsa nos controles de Taiwan e China Continental.*

### 5.1 Anatomia de Causa Raiz (Mecanismos M1 a M9)

Usuários em [kick-chat-translator-request](https://github.com/kilworks/kick-chat-translator-request) e [twitch-chat-translator-request](https://github.com/kilworks/twitch-chat-translator-request) relataram mensagens chinesas e japonesas contendo apenas caracteres Han desaparecendo silenciosamente ou sendo traduzidas no idioma errado. A auditoria de `3.215.059` linhas brutas de chat (`237` arquivos, `2026-11-22`) expôs nove mecanismos distintos:

- **M1 (Portão de veredito do motor):** quando o Google Translate devolvia `detected = en` em chinês tradicional curto (`98,7%` das linhas sem marca em `summary2.txt`), a guarda pós-requisição acreditava que a linha já estava em inglês e apagava a tradução válida: **329 de 1.133** linhas de `design` (`315` ZH, `14` JA) sumiam para leitores em inglês.
- **M2 (Silêncio em linhas somente Han):** **66,4%** das linhas chinesas de chat (`6.847/10.315`) contêm apenas caracteres Han, contra **2,0%** das linhas japonesas (`989/48.954`, das quais `61,5%` têm `<= 2` caracteres). Nas tabelas legadas de 45 caracteres, **59,7%** das linhas chinesas e **98,7%** das linhas japonesas somente Han ficavam sem resposta confiante.
- **M3 (Faixa kana ampla demais `U+3040..U+30FF`):** `@menções` contendo kana classificavam errado **27 de 11.280 (0,24%)** linhas não japonesas como `ja` seguro, e o ponto médio katakana (`U+30FB`) em kaomojis `(・∀・)` disparava `confidentLanguage = ja`.
- **M4 (Vazamentos Unihan nas listas manuais legadas):** auditar o Unicode UCD 18.0.0 (`103.352` codepoints Han) revelou que a antiga lista tradicional de 45 caracteres incluía **1** kanji jōyō japonês (`開`) e **17** kanji jinmeiyō, enquanto a lista simplificada de 34 caracteres incluía **2** kanji jōyō (`声`, `湾`).
- **M5 (Bopomofo ausente):** o Zhuyin (`U+3105..U+312F`, `U+31A0..U+31BF`) aparece em **0,79%** das linhas chinesas distintas (`80` linhas; principais caracteres `ㄟ 22`, `ㄤ 9`, `ㄇ 8`, `ㄌ 8`, `ㄏ 7`) e não era reconhecido.
- **M6 (Descartes por lista de permitidos):** configurar **Idiomas de origem permitidos** apenas com `['zh']` descartava **52,9%** (`5.860/11.080`) das linhas chinesas do chat porque linhas tradicionais eram rotuladas como `zh-tw` ou `undefined`.
- **M7 (Tetos das APIs de navegador):** `chrome.i18n.detectLanguage` (CLD3) marca qualquer string abaixo de **50 bytes UTF-8** (`< 17` caracteres Han) como não confiável e colapsa todas as variantes Han em `zh`. A API Web `LanguageDetector` é `undefined` no Brave e `unavailable` no Chrome 158 e Edge 158.

### 5.2 Tabelas OpenCC Derivadas de Dados e Passo A2 vs Passo A2b

Substituir tabelas escolhidas manualmente por caracteres selecionados das tabelas de diferença do OpenCC sobre `~340.000` linhas distintas somente Han (`60%` treino / `20%` dev / `20%` teste, orçamento de `0,3%` de treino japonês) produziu **506 marcadores tradicionais** e **592 simplificados** (`+3.275 B` gzip, velocidade mediana `0.95x`). Uma segunda etapa adicionou caracteres Han exclusivos do japonês: o **Passo A2** (`175` caracteres, `<= 1` acerto no treino ZH) falhou na barra de `<= 0,02 pp` de vazamento chinês no `ds3` (`+0,07 pp` TW, `+0,03 pp` Yue), então o **Passo A2b** restringiu a regra a `0` acertos no treino ZH (**151** caracteres, `+539 B` gzip, total `+3.814 B` abaixo do teto de `+4.000 B`):

| Divisão de Avaliação e Origem | `master` (`v3.6.3`) | Listas Derivadas de Dados (`506/592` + `151` A2b) | Delta | Notas / Preço Honesto |
|---|---:|---:|---:|---|
| Teste separado Taiwan (`1.889` linhas) -> `zh-tw` | 59,3% | **77,8%** | **+18,5 pp** | Escrita errada `zh`: `0% -> 0,16%` |
| Teste separado HK Escrito Padrão (`3.907`) -> `zh-tw` | 18,8% | **34,8%** | **+16,0 pp** | `yue` inalterado em `40,3%` |
| Teste separado China Continental (`4.505`) -> `zh` | 37,8% | **82,4%** | **+44,6 pp** | Escrita errada `zh-tw`: `0,27% -> 0,47%` |
| Teste separado Cantonês (`6.492`) -> `yue` | 52,0% | **52,0%** | `0,0 pp` | **Preço:** cantonês lido como `zh-tw` subiu `25,1% -> 36,6%` |
| Teste separado Japão (`16.209`) -> vazamento ZH | 1,13% | **0,73%** | **-0,40 pp** | Menos linhas japonesas confundidas com chinês |
| Novo `ds4` Japão (`29.301`, `>20` chars) -> `ja` (A2b) | 0,0% | **16,77%** | **+16,77 pp** | Vazamento Taiwan `0,01%` (`1/100.000`), China Continental e Yue `0,00%` |
| Chat real Twitch declarado ZH (`33.852` linhas) -> silêncio | 62,9% | **46,3%** | **-16,6 pp** | `0,1%` (`~34` linhas) rotuladas `ja` pelo A2b |

### 5.3 Prior de Fluxo com Decaimento Exponencial e Contador de Fluxo Cantonês (`src/content/streamPrior.ts`)

Como linhas isoladas de 2 a 4 caracteres Han continuam inerentemente ambíguas entre japonês, mandarim e cantonês (`42%` das linhas japonesas somente Han não têm idioma decidível isoladamente), `streamPrior.ts` mantém em memória um decaimento exponencial sobre as respostas confiantes da sala (`meia-vida = 200`, `mínimo = 30` observações, `>= 60%` de participação da família; nunca salvo nem transmitido; `0,014 us/linha`, `+306 B` gzip):

- **Reprodução de canais (`83` canais do Twitch com `>= 200` linhas):** presente para **99,7%** das `4.773` linhas japonesas somente Han sem resposta e **95,6%** das `42.805` linhas chinesas, com **100,0%** de acurácia de família depois de ativo.
- **Linhas ocultas em `design` (`3.608` linhas, `3.140` vereditos salvos):** leitor em inglês em sala ZH `537 (35,5%) -> 8 (0,5%)`; leitor em chinês em sala JA `39 (2,01%) -> 0 (0,0%)`; leitor em japonês em sala ZH `14 (0,93%) -> 6 (0,40%)`.
- **Ganho da pista de origem:** forçar `ja` pelo prior de fluxo mudou a saída em inglês em **42/56 (75,0%)** das linhas japonesas somente Han que a autodetecção do Google lia errado (ex.: `他責` mudou do chinês `"He is responsible"` para o japonês `"Blame on others"`, verificado ao vivo no Brave).
- **Contador de fluxo cantonês:** em todos os `31` canais chineses (`109.916` linhas) com `>= 50` linhas somente Han, a proporção `yue` ficou em `<= 0,4%` em salas de mandarim contra `~55%` em cantonês escrito. Com `limiar = 0.25` (`mín = 30`), fluxos simulados separados (`100 x 300` linhas/origem) cortaram os pulos de cantonês para leitores de chinês tradicional de **36,7% -> 0,1%** (HK escrito `33,1% -> 0,1%`, misto 50/50 `52,7% -> 4,5%`) com **0%** de disparos falsos em Taiwan (`69,7%` inalterado) e China Continental (`82,0%` inalterado).

---

## 6. Mecanismos de Tradução, Avaliações de Qualidade MQM e Modos de Falha dos Provedores

![Qualidade dos Motores (MQM) e Auditoria de Falhas na Autodetecção do Google](../../figures/fig4_google_verdict_and_mqm.png)
*Figura 4: (a) Penalidade ponderada MQM cega por linha (`25` crítico / `5` grave / `1` leve; kappa `0.73 a 0.81`) em 5 motores: o Google supera o Translator integrado no dispositivo do Chrome (`0.90 vs 1.38`), o MyMemory (`2.34`) e o Gemini Nano (`2.45 vs 2.82`), enquanto a autodetecção errada do Google dispara a penalidade para `6.75` (corrigida para `0.87` com `sl` forçado). (b) Auditoria controlada de `sl=auto` do Google (`780` frases curtas + `50` japonesas só em kanji): 100% do chinês tradicional marcado e 98,7% do não marcado retornam `en`.*

### 6.1 Cascata de Provedores, Cotas, Tempos Limite e Recuperação

Quatro motores na nuvem mais o tradutor integrado no dispositivo do Chromium são encadeados em ordem configurável pelo usuário. Uma chamada simples expira em **8 segundos**, um lote agrupado em **12 segundos** e a espera do lado da página em **20 segundos**. Quando um provedor dá erro ou limita taxa (`429`), o recuo exponencial (`min(10_000, 1500 * 2**(cf - 1))`, piso de `6 req/min/provedor` ou `24 req/min` nos 4) transfere o tráfego imediatamente ao próximo mecanismo e tenta novamente a ordem principal após **60 segundos**:

| Provedor | Chave / Configuração | Cota e Custo | Comportamento Medido e Papel |
|---|---|---|---|
| **Google Translate** | Nenhuma (padrão) | Gratuito, sem conta | Motor primário padrão (`cloud-first` desde `v3.5.0`). Menor penalidade MQM (`0.90` pareado / `1.30` base); endpoint em lote idêntico ao individual em `354/354` requisições pareadas. |
| **DeepL** | Chave de API própria (somente `storage.local`) | Conforme o seu plano DeepL | Melhoria opcional para pares de idiomas europeus; `deeplSmartRouting` (**Guardar o DeepL para idiomas europeus**) gasta a cota do DeepL apenas nos pares em que ele supera os motores gratuitos. Nunca sincronizada nem exportada. |
| **MyMemory** | **E-mail de contato (opcional)** local | `5.000` palavras/dia anônimo -> **`50.000` palavras/dia** com e-mail | Reserva gratuita (`2.34` de penalidade MQM, `29,3%` graves; polonês mais difícil em `3.75`). Bug de recusa de mesmo idioma (`137/399` linhas francesas) corrigido na `v3.8.0`. |
| **Lingva** | URL `https://` própria (desativado por padrão) | Depende do servidor | As instâncias públicas `lingva.ml` e `lingva.lunar.icu` foram removidas (`v3.6.3`, `v3.9.0`) após devolverem HTTP 500 e exporem tráfego de chat sem aviso. |
| **Tradutor Integrado do Chrome** | Chrome / Edge `138+` (download de 1 clique por par) | Zero rede, zero cota | Mais rápido (`22 ms` p50 ao vivo, `n=8`, contra `1.618 ms` na nuvem), totalmente offline, mas pontuou pior que o Google nos 6 idiomas testados (`1.38 vs 0.90`). Entra como reserva automática em **Primeiro na nuvem, dispositivo se precisar (recomendado)**, ou como primário se o usuário escolher **Primeiro no dispositivo, nuvem se precisar** / **Somente no dispositivo (nada é enviado online)**. Ausente no Firefox. |

### 6.2 Avaliações Cegas MQM (`kick-translator-research`, Kappa 0.73 a 0.81)

Dois avaliadores cegos independentes pontuaram saídas em 6 idiomas de origem (`en, ja, th, fi, tr, pl`) x 4 idiomas de destino (`en, fr, es, pt-br`) usando pesos MQM simplificados (`25` crítico, `5` grave, `1` leve):

| Mecanismo / Experimento | Saídas Avaliadas | Penalidade Média / Linha | % de Erros Graves | Achado Decisivo |
|---|---:|---:|---:|---|
| **Google (pareado vs Chrome)** | `454` | **0.90** | **12,4%** | Venceu o Chrome Translator em todos os idiomas de origem (maior diferença no japonês: `0.68 vs 1.78`). |
| **Chrome Translator (no dispositivo)** | `454` | **1.38** | **19,8%** | Em `100` linhas difíceis sob os mesmos juízes: `1.87 vs 1.02` do Google. Motivou a virada na `v3.5.0` para `cloud-first`. |
| **Google (linha de base 6x4 completa)** | `686` | **1.30** | **15,2%** | Finlandês mais difícil (`2.03 a 2.73`). Nas `34/686` saídas em que o Google autodetectou o idioma errado, a penalidade saltou para **6.75** contra `1.02`. |
| **MyMemory (+91 polonês)** | `685` | **2.34** | **29,3%** | Antes do teto, `594` saídas pontuaram `2.12` (`27,2%` graves); as `91` linhas polonesas pontuaram `3.75` (`43,4%` graves). |
| **Google (`154` difíceis vs Gemini Nano)** | `154` | **2.45** | **23,1%** | Linha de base nos 22% de linhas mais difíceis do chat. |
| **Gemini Nano (Prompt API, rejeitado)** | `154` | **2.82** | **31,2%** | `43` melhores vs `71` piores; `452 ms` p50 / `1.229 ms` p95; trocou acertos em gírias (`3.5 vs 8`) por erros de tradução (`74.5 vs 46`) e erros de registro (`19 vs 2`). **Não publicado.** |
| **`sl` forçado em linhas Google sem pista** | `268` (`31` mudaram) | **10.74 -> 0.87** | - | `24` melhores, `6` iguais, `1` pior quando o idioma real de origem foi informado. |
| **Retentativa R1b de saída inalterada (`>=2` palavras)** | `577` (`23` disparos, `13` mudaram) | **8.38 -> 2.85** | - | `10` melhores, `2` piores (`1.0` e `0.5` pts), `1` igual; combinado com a guarda da `v3.8.0` que cortou traduções desnecessárias `598 -> 310` em `2.900` linhas. |

---

## 7. Linguística do Chat ao Vivo: Brevidade, Transliteração, Risadas, Teclado Aleatório e Ruído de Emotes

![Realidade Linguística do Chat ao Vivo e Correções Adversariais de Filtros](../../figures/fig8_chat_linguistics_and_filters.png)
*Figura 8: (a) Patologias estruturais medidas em chat real do Kick e Twitch (sessão de `804` mensagens, auditoria de ruído de `15.155` linhas, benchmark multilíngue de `2.000` linhas, `10.315` linhas chinesas). (b) Colapso de erros, vazamentos e falsos positivos em seis sondas adversariais de filtros e detectores.*

### 7.1 Risada Escrita e o Incidente de ReDoS de 18 Minutos

O chat de transmissões escreve risadas em pelo menos **45 formas atestadas em 9 sistemas de escrita** (`jajaja`, `kkkk`, `ｗｗｗ`, `ㅋㅋㅋ`, `5555`, `ххаха`, `哈哈`, `هههه`), das quais **22** marcam um idioma com confiabilidade. Adicionar o léxico de risadas elevou a detecção utilizável em mensagens mistas (`"jajaja que bueno eso"`) de **1/10 -> 10/10** (`3/10` utilizáveis antes, sendo `2` erradas: `es -> pt`, `pt -> fr`). Mover suas notas textuais de proveniência para fora da tabela de execução (`LAUGHTER_NOTES`) economizou **2.147 bytes** no pacote compilado (`235.134 -> 232.987 B`), verificado pelo portão `poids-notes`.

- **Armadilha de hostname:** `www` em meia-largura fazia **3 de 4** URLs reais (`www.kick.com`) serem marcadas como japonês; foi rebaixado a somente-ruído enquanto `ｗｗｗ` em largura total manteve a marca `ja`.
- **Bug de ReDoS capturado por uma linha real de chat (varredura de `16.060` linhas):** `k{2,}(?:[a-jl-z]?k{2,})*` travou uma aba de navegador por **18 minutos** em uma única mensagem ao vivo contendo 73 letras `K` seguidas de um caractere de marcação invisível (`3.047 ms` com 42 letras, `> 12 s` com 73, crescendo `~1,6x/char`). A regex reescrita sem backtracking foi provada idêntica em todas as **12.093.235** strings até comprimento 9 sobre um alfabeto de 6 letras, com `1.548` strings hostis de fuzzing concluindo em `< 100 ms` cada.

### 7.2 Transliteração: Arabizi, Shlyokavitsa e Escritas Romanizadas

| Sistema | Projeto e Custo | Resultado Medido | Armadilha Adversarial e Resolução |
|---|---|---|---|
| **RU / EL / JA Romanizado** | `32` marcadores exclusivos (`>= 5` letras, `617 B`) | **0/5 -> 5/5** frases (`0/20` armadilhas) | Verificadas `0` frases reais eslavas em latim em `595` RU + `41` UK + `17` BG linhas ao vivo; pré-conversão abandonada. |
| **Arabizi (Árabe em Latim)** | Conjunto restrito de dígitos `[3579]` (`227 B`) | **12/12** arabizi, **0/29** armadilhas de esports (`c9, g2, d4, k9, s1mple`) | Sonda de inglês gamer (`ak47, cloud9, ps5, gta5, mp5, top5, bf3, rx7, l33t`) disparou **10/16** -> proibir dígitos no fim de palavra cortou FP **10/16 -> 1/16** (só `l33t`) mantendo `10/10` de revocação. Pré-converter arabizi para escrita árabe foi **rejeitado** após erros de tradução MQM saltarem de **1 -> 23** em 30 saídas marroquinas. |
| **Shlyokavitsa (Búlgaro em Latim)** | Conjunção de 2 marcadores fracos (piso `>= 5` letras) | **3/4** em teste separado (`0/187` FP em dev; só paradigma fez `0/4`) | Sonda de idiomas vizinhos (`sk, pl, sr/hr, cs, en` com `dobre, sme, sam, sega`) disparou **14/14**; compromisso documentado (exigir 3 marcadores cai FP `14 -> 2` mas derruba revocação `9/10 -> 4/10`). |

### 7.3 Teclado Aleatório, Proteção de Emotes, MAIÚSCULAS e Expressões Curtas

- **Evolução do filtro de teclado aleatório:** a alegação pré-auditoria de `11/15` batidas descartadas mediu **0/11** (`asdasdasd -> pt`, `zxcvbnm -> es`). Uma regra de ausência de vogais foi rejeitada por apagar palavras tchecas reais (`krk, prst, smrt, vlk`). Uma razão pura de mesma fileira QWERTY (`0.7`) passou em 33 palavras adversariais (`424 B`), mas atingiu **77 de 3.438** palavras publicadas da interface (`Traduire, Pourquoi, porque, primeiro`) e **62 de 27.297** palavras do Tatoeba. Combinar baixa proporção de vogais + grupo repetido OU caminhada em teclas adjacentes reteve **17/17** batidas atestadas e **0/68** palavras reais.
- **Reparo do removedor de emotes (`emoteParser.ts`):** auditar `store-listing.md` (`12.061` tokens) pegou duas regras regex destrutivas que sobreviveram **13 releases** (`v2.1.0` a `v2.9.2`): uma regra de minúsculas `>= 13` caracteres apagando palavras em inglês/espanhol/português (`communications, completamente`) e uma regra de sufixo `-ez` apagando `13` verbos franceses na 2a pessoa do plural e invertendo aoristos negativos turcos (`içmez -> iç`, `geçmez -> geç`). Remover ambas cortou palavras destruídas de **30 -> 13** (as 13 restantes = marcas em CamelCase `iPhone, PlayStation`, protegidas via lista de marcas na `v3.3.0`).
- **Sobrevivência de marcadores (`100` linhas dev):** o Google preservou `[n]` **99/100**, `{n}` **98/100**, `⟦n⟧` **98/100**, `__n__` **97/100**, `#n` **95/100**, uso privado **67/100**. O MyMemory preservou `[n]` **93/100**, mas separou colchetes `⟦n⟧` em **34/100** linhas (`61/100` bruto), levando a uma correção de remontagem de colchetes verificada limpa em `95` saídas reais.
- **Expressões curtas e abreviações:** uma tabela de substituição de latência zero com `90` entradas corrige **26/90** falhas de transliteração não latina (`bonjour -> ja` katakana) e evita chamadas de rede em `90/90`. A expansão de abreviações em inglês (`ngl`, `idc`) cortou vazamentos brutos sem tradução de **952/1.386 -> 0**. De `44` candidatas a abreviações fora do inglês, apenas `2` (`slk`, `pqp` em português: MQM `10.50 -> 0.72`) sobreviveram aos portões estritos de evidência.
- **Normalização de MAIÚSCULAS (`v3.8.0`):** converter linhas gritadas (`>= 2` palavras) para minúsculas antes da tradução pontuou **104 melhores contra 32 piores** em `170` linhas de 6 idiomas sob juízes cegos.

![Placar Empírico Multieixo: Detecção por Idioma e Ganhos da Arquitetura Publicada](../../figures/fig10_per_language_gain_matrix.png)
*Figura 10: (a) Placar exato por idioma nos 16 principais idiomas de chat real (`dev`, `711` linhas, `accrom-b16` adaptado) ao lado do Tatoeba (`5.040` frases): azul = maior acurácia / maior ganho / menor silêncio, vermelho = resíduo mais difícil (note que `61,9%` de silêncio em hindi no dev vem quase todo de hinglish romanizado). (b) Matriz consolidada de impacto dos seis maiores avanços de engenharia publicados.*

---

## 8. Desempenho em Execução, Estabilidade de Heap e a Reformulação do Chat Virtual do Kick em Dezembro de 2026

![Envelope de Desempenho em Execução: Anatomia de Latência, Estabilidade de Heap e Sobrevivência de Marcadores](../../figures/fig5_latency_heap_and_coalescer.png)
*Figura 5: (a) Anatomia de latência ponta a ponta e por subsistema em escala logarítmica: a inferência LID (`0,013 ms`) e o trabalho DOM por linha (`0,2 ms`) ficam ordens de grandeza abaixo do orçamento de quadro de `16,7 ms` a 60 Hz, enquanto o agrupador de `40 ms` responde por quase toda a latência offline e2e de `44 ms`. (b) Inclinação de heap em `1.200` mensagens após GC forçado (`probe-long-session.mjs`): a inclinação da extensão cai 11x (`0.582 -> 0.051 KB/msg`, razão de decaimento `0.09`), estabilizando em `2.464-2.484 KB` contra `3.522 KB` de um controle com vazamento. (c) Sobrevivência de marcadores de emotes/tokens no Google e MyMemory.*

### 8.1 Envelope Central de Execução (32 Sondas Executáveis)

| Métrica | Instrumento / Protocolo | Valor Exato Medido | Orçamento / Teto |
|---|---|---|---|
| **Inferência LID (`st3all-lin`)** | `model.ts` (`1.007` linhas dev x 5, Node 22) | **0,013 ms p50**, **0,044 ms p95**, **0,088 ms p99** | `< 0,3 ms` p95 |
| **Custo DOM por linha** | `row-cost.mjs` (`600` linhas, teto DOM `60`, layout forçado) | **0,2 ms p50**, **0,3 ms p95**, **0,4 ms máx** (estável nos 4 quartis) | `16,7 ms` (60 Hz; folga de **55x**, `~5.000` linhas/s) |
| **Latência e2e offline a quente** | `metrics-offline.mjs` (`n = 26`, motor local simulado) | **44 ms p50**, **45 ms p95**, **82 ms máx** (`41 ms` de espera do agrupador = `~3-4 ms` de código) | - |
| **Janela de agrupamento `40 ms`** | Ablação em rajadas de 3 (`24` traduções) | Remover `40 ms` economiza `44 ms` em chat esparso, mas sobe chamadas **6 -> 15 (2,5x)** | Mantida (`40 ms`) |
| **Primeira pintura a frio** | `cold-start.mjs` (perfil novo, `5` rodadas) | **278 ms p50** (`269-300 ms`) contra **47 ms** a quente (`+231 ms` de partida única) | `< 1.000 ms` |
| **Despejo do service worker MV3** | `worker-eviction.mjs` (CDP `Target.closeTarget`, `5` rodadas) | **81 ms** pós-despejo contra **46 ms** a quente (**+35 ms** de despertar), **0/5** mensagens perdidas | `< 250 ms`, `0` perdidas |
| **Corrida de inicialização (`document_idle`)** | `probe-startup-race.mjs` (`19` msgs, `8` antes da marca de `41 ms`) | **0/19** mensagens perdidas | `0` perdidas |
| **Heap GC em sessão longa** | `probe-long-session.mjs` (`1.200` msgs, CDP `getHeapUsage`) | Inclinação **0.582 -> 0.051 KB/msg** (decaimento `0.09`), platô na msg `750` (`2.464-2.484 KB`) vs vazamento `3.522 KB` (`0.63`) | Platô limitado |
| **Limitador de taxa da escrita** | `compose-calls.mjs` (debounce `320 ms`, teto `30/min`) | `< 10` ppm: portão atua (`23`/min a 6 ppm); `10-40` ppm: platô `30/min`; `> 40` ppm: debounce reduz para `6-11`/min | `<= 30` req/min |

### 8.2 A Reformulação do Chat Virtual do Kick em Dezembro de 2026 e o Reparo da `v3.9.2`

![Reformulação do Chat do Kick em Dezembro de 2026: Corte Inferior, Testes de Puxão de Rolagem e Custo da 3.9.2](../../figures/fig6_kick_dec2026_perf_and_scroll.png)
*Figura 6: (a) Porcentagem de amostras a cada 200 ms com `> 4 px` fora do fundo de `#chatroom-messages` (`docs/kick-chat-2026-12-perf.md`): a lista TanStack Virtual do Kick deixava a `v3.9.1` cortada `40,5%` do tempo em chats rápidos no Chrome (`32,7%` lentos, `25,8%` Firefox); o `keepAtBottom` da `v3.9.2` derruba isso para `2,7%`, `0,5%` e `9,7%`. (b) Testes suaves de puxão ao rolar para cima (`300 px` acima, leitura `1 s` depois): atraso zero puxava de volta `23,7%` (`33/139`), o atraso de `400 ms` do Kick puxava `4,6%` (`10/217`) e a guarda de `2 s` da `v3.9.2` atingiu `0,0%` (`0/317`). Detalhe interno: tempo de tarefa da thread principal na Rodada 9 (`240 s`, `~480` linhas/min) mostra que a `v3.9.2` empata com a `v3.9.1` (`44,5 s vs 44,0 s`) cortando marcadores `"..."` em `-91%` (`516 -> 45`).*

Em meados de dezembro de 2026, o Kick substituiu seu DOM de chat por uma lista embutida **TanStack Virtual** + React (`div#chatroom-messages.overflow-y-auto.contain-strict` -> dimensionador `div.no-scrollbar` -> `div.absolute[data-index]`). A leitura do chunk de chat em produção do Kick e 9 medições ao vivo lado a lado multinavegador (`test/e2e/perf-probe.mjs`, `perf-trace.mjs`, `docs/kick-chat-2026-12-perf.md`) determinaram a mecânica exata:

- **Janelamento e agrupamento:** `26 a 27` linhas montadas a `~7 msg/s` de um armazenamento de `300` entradas (`1.500` quando pausado; a última linha trava em `data-index="299"` depois de cheia). Acima de `20` mensagens em `5 s`, o Kick libera lotes a cada `550 ms` (`1` a cada `250 ms` com o mouse sobre o chat). Estimativa de linha não medida = `80 px`, linha real `~28 px` (`~46 px` com tradução abaixo), overscan = `10` linhas.
- **Por que a linha mais recente sumia (`56,2%` inicial / `40,5%` Chrome ativo):** o efeito de rolagem do Kick dispara apenas quando o array de mensagens, a altura do contêiner, a flag de pausa ou a opção de rolagem suave mudam, nunca quando uma linha visível fica mais alta. De `144` aberturas de lacuna em `100 s`, `125` tiveram uma tradução pousando em até `2` quadros e `64` foram a linha traduzida crescendo (`+23 px` em `52` casos). Até um script sintético inserindo uma linha vazia de `18 px` sem a extensão ficava fora do fundo `55% a 67%` do tempo.
- **Por que a guarda de `400 ms` do Kick falhou no Firefox:** animações suaves de roda para cima no Firefox duravam até `790 ms`, fazendo um atraso de `400 ms` puxar de volta `2/60`, `5/77` (Firefox) e `3/80` (Chrome). Elevar o resfriamento de roda/touchpad em `keepAtBottom` (`src/content/observer.ts`) para **2 segundos** eliminou os puxões completamente (**0/77**, **0/80**, **0/80**, **0/80** = **0/317**).
- **Por que `LOADING_DELAY_MS` passou de `250 ms` para `1.000 ms`:** na Rodada 4 ao vivo (`1.061` linhas), a latência da montagem à tradução foi `444 ms` p25, `649 ms` p50, `938 ms` p75, `1.305 ms` p90, `1.557 ms` p95: **88%** ultrapassaram `250 ms` (`1.171` piscadas de marcador em `5 min`), enquanto **79%** responderam em até `1 s`. Mover o limiar para `1.000 ms` (o modo ao passar o mouse segue em `250 ms`) cortou mutações DOM de `"..."` em **-78%** (`1.171 -> 252` na Rodada 4) a **-91%** (`516 -> 45` na Rodada 9), reduzindo layouts em `-13%`, recálculos de estilo em `-9%` e tempo de tarefa da thread principal em `-5%`.
- **Para onde vai a CPU restante (e por que `checkVisibility()` foi rejeitado):** na Rodada 9 (`240 s`, `~480` linhas/min, PC ocioso), o tempo ocupado da thread principal foi `31,5 s` sozinho contra `44,0 s` (`v3.9.1`) e `44,5 s` (`v3.9.2`), ou seja, **12 a 13 s a cada 240 s (~5% de um núcleo de CPU)**. A folha de estilos da extensão respondeu por apenas **2,5 ms de 110 ms (2,3%)** da correspondência de seletores; o custo dominante é o próprio `:root[data-theme="next"]:has([data-page-content])` do Kick (`~0,44 ms`/avaliação, invalidando `~17` elementos por escrita no DOM). Embora `checkVisibility()` consumisse `74 de 163 ms` do tempo próprio da extensão, removê-lo com um cache `ResizeObserver` produziu **zero ganho total** (`1.555 vs 1.496 ms` Rodada 2; `1.542 vs 1.527 ms` Rodada 4) porque o `:has()` suja o estilo de qualquer modo, e a otimização foi descartada.

| Métrica da Rodada 9 (`240 s`, `~480` linhas/min, PC ocioso) | Sem Extensão | `v3.9.1` (cópia 1 / cópia 2) | `v3.9.2` (cópia 1 / cópia 2) |
|---|---:|---|---|
| Tempo de tarefa na thread principal | 31,5 s | 44,9 s / 43,1 s | 44,9 s / 44,0 s |
| Tempo de recálculo de estilo | 11,4 s | 17,7 s / 17,3 s | 18,6 s / 18,5 s |
| Recálculos de estilo / Layouts | 10.009 / 1.879 | 13.126 / 3.456 ; 12.030 / 3.443 | 13.273 / 3.355 ; 12.221 / 3.340 |
| Marcadores `"..."` inseridos | 0 | 515 / 517 | **43 / 46 (-91%)** |
| Linhas traduzidas / Latência mediana | 0 / - | 609 (450 ms) / 607 (454 ms) | 604 (454 ms) / 610 (440 ms) |

---

## 9. Engenharia de Pacote, Cronologia de Versões (v2.0.0 a v3.9.2) e a Família Irmã de 6 Plataformas

![Trajetória de Peso do Pacote e Crescimento da Verificação (KCT v2.0.0 a v3.9.2)](../../figures/fig7_bundle_and_engineering_evolution.png)
*Figura 7: (a) Três reduções estruturais cortaram `content.js` de `364,6 KB -> 161,0 KB` (`-55,8%`) e `popup.js` de `1.006,2 KB -> 164,3 KB` (`-84,0%`). (b) Os testes unitários Vitest aprovados cresceram 45x de `57` (`11` arquivos) na `v2.0.0` para `2.550` (`143` arquivos) na `v3.9.2`, ao lado de `43` portões offline do Playwright e `43` idiomas completos na interface.*

### 9.1 A Família Pública de 6 Extensões Chat Translator da `kilworks` (`sister.txt`)

**Arquivos idênticos byte a byte** listados em [sister.txt](../../sister.txt) (`pipeline.ts`, `filters.ts`, `langDetect.ts`, `streamPrior.ts`, `public/lid/st3all-lin.bin`, todos os 43 idiomas de `src/content/i18n/*` e `src/shared/i18n/*`, clientes de provedores, interface de opções) são compartilhados em toda a família via `node scripts/sister.mjs copy <dir>` e verificados automaticamente a cada PR por `.github/workflows/sister.yml`. As diferenças específicas de plataforma ficam isoladas em `selectors.ts`, `shared/bots.ts` e `platform/`:

| Repositório Público (`kilworks/...`) | Plataforma | Versão | Estado nas Lojas | Arquitetura Específica da Plataforma |
|---|---|---|---|---|
| **[kick-chat-translator](https://github.com/kilworks/kick-chat-translator)** *(este repo)* | Kick (`kick.com`) | **3.9.2** | [CWS](https://chromewebstore.google.com/detail/kick-chat-translator/nkkjmbkmacbdkboijmnhjnblcaiclhni) e [AMO](https://addons.mozilla.org/firefox/addon/kick-chat-translator/) | Ao vivo e replays VOD; TanStack Virtual `keepAtBottom` + guarda `2 s`; emotes 7TV; `Alt+T` / `Alt+W`; `all_frames: false`; Firefox `>= 128`; GA4 opt-in. |
| **[twitch-chat-translator](https://github.com/kilworks/twitch-chat-translator)** | Twitch (`www`/`m`/`dashboard.twitch.tv`) | **1.4.1** | [CWS](https://chromewebstore.google.com/detail/twitch-chat-translator/cbfmiinjkceibkpdodaegnmpbeiempib) e [AMO](https://addons.mozilla.org/firefox/addon/twitch-chat-translator-pkkls/) | 7 superfícies (`all_frames: true`); `gql.twitch.tv` + APIs `7tv.io`/`BTTV`/`FFZ` com reserva de cache em 429; sincronia de exclusão por mod; Tab cede ao 7TV/BTTV; `Alt+Shift+T`; Firefox `>= 128`; GA4 opt-in. |
| **[douyin-chat-translator](https://github.com/kilworks/douyin-chat-translator)** | Douyin (`live.douyin.com`) | **1.0.0** | [CWS](https://chromewebstore.google.com/detail/douyin-chat-translator-by/djahhidpfdeeppcjcpmmbkjhfdkhjmia) / revisão AMO | Lista virtual (`~20` linhas); evita classes com hash; pula avisos de presente/seguir; idioma fixo chinês; `followBottom.ts`; sem telemetria; Firefox `>= 128`. |
| **[bilibili-chat-translator](https://github.com/kilworks/bilibili-chat-translator)** | Bilibili (`live.bilibili.com`) | **1.0.0** | [CWS](https://chromewebstore.google.com/detail/bilibili-chat-translator/eafomclgcpopmplgmhkhfbdljffolmnf) / revisão AMO | Lista simples `#chat-items` (teto `300` linhas); pula `.gift-item`/`.chat-emoticon`; idioma fixo chinês; `followBottom.ts`; sem telemetria; Firefox `>= 128`. |
| **[soop-chat-translator](https://github.com/kilworks/soop-chat-translator)** | SOOP (`play.sooplive.com`) | **1.0.0** | [CWS](https://chromewebstore.google.com/detail/soop-chat-translator-by-k/gadeogiimembkjpkgdbnnokgcabfcohc) / revisão AMO | `#chat_area` (teto `200` linhas); idioma padrão coreano; `followBottom.ts` compensa corte `>60 px`; ignora tradutor nativo do SOOP; sem telemetria; Firefox `>= 128`. |
| **[youtube-chat-translator](https://github.com/kilworks/youtube-chat-translator)** | YouTube (`youtube.com/live_chat*`) | **1.0.0** | Release zip manual | Light DOM Polymer (`yt-live-chat-text-message-renderer` e Super Chats); `#chatframe` + popout (`all_frames: true`); `followBottom.ts`; sem telemetria; Firefox `>= 128`. |

### 9.2 Cronologia de Versões (`v2.0.0` a `v3.9.2`: 1.041 Commits, 39 Releases)

| Versão (Data) | Principais Mudanças Arquiteturais e Ganhos Medidos Exatos |
|---|---|
| **3.9.2** (`2026-12-19`) | Reparo emergencial para a reformulação TanStack Virtual do Kick de dez/2026: `keepAtBottom` + guarda de roda `2 s` (fora do fundo **40,5% -> 2,7%** Chrome, **25,8% -> 9,7%** FF, **0/317** puxões) + atraso `"..."` de `1.000 ms` (**516 -> 45**, `-91%`). |
| **3.9.1** (`2026-12-17`) | Corrigiu rolagem descontrolada do compositor ([#150](https://github.com/kilworks/kick-chat-translator/issues/150)); moveu o e-mail do MyMemory de `storage.sync` para `storage.local` ao lado da chave DeepL; manteve a URL do Lingva fora das páginas do Kick; correções de alarme GA4 ocioso à meia-noite e espaçamento entre emotes adjacentes. |
| **3.9.0** (`2026-12-12`) | Publicou **`st3all-lin`** (`3,01 MB` int8, FNV-1a) no SW substituindo `franc-min`: custo `test2` **-58% Brave / -49% Chrome / -43% Firefox**, `content.js` **269.928 -> 161.212 B (-40%)**; e-mail de contato MyMemory; remoção do `lingva.lunar.icu` inativo. |
| **3.8.0** (`2026-12-03`) | Minúsculas em MAIÚSCULAS (**104 vs 32**); limite por canal conta requisições (corrigiu `173/818` recusas em chat rápido); correção de falsa repetição `data-index` (`132` linhas/2,5 min); retentativa de canal (**598 -> 310**); correção MyMemory mesmo idioma (`137/399`); **Node 26, Tailwind 4, Preact 11, TypeScript 7** (checagem de tipos `6x` mais rápida; `12/14` capturas idênticas em pixels). |
| **3.7.0** (`2026-11-26`) | Modo sob demanda (**Traduzir um canal só depois de ativá-lo na barra**); reformulação completa Han (tabelas OpenCC `506/592/151` + prior de fluxo + contador cantonês); isolamento de armazenamento `TRUSTED_CONTEXTS` no Chromium; marcação substituindo `:has()` (`~180 ms/10 s` economizados em recálculo); seção de pesquisa na aba **Sobre**. |
| **3.6.3** (`2026-11-23`) | Passe de segurança e peso: popup carregando 1 idioma sob demanda (`popup.js` **1.006.153 -> 164.330 B, -84%**), chave DeepL somente no dispositivo, lista de permissão de `9` tipos no SW, `lingva.ml` removido, palavras bloqueadas de palavra inteira, guarda de Tab obsoleto, proveniência assinada e OpenSSF Scorecard. |
| **3.6.2** (`2026-11-22`) | Atraso `"..."` de `250 ms` (`780 -> 145`/min a `25` msg/s, **-30%** tarefas, **-60%** layouts); tempos limite `8 s / 12 s / 20 s`. |
| **3.6.0 / 3.6.1** (`2026-11-20`) | Redesenho de **Opções** (interruptores, amostras de cor, chips marcáveis); popup garantido `<= 576 px` (0 barras de rolagem nos 43 idiomas da interface); selo de filtro de lista permitida; nomes nativos de idiomas (`Deutsch`, `日本語`). |
| **3.5.0** (`2026-11-08`) | Inverteu padrão de `local-first` para **`cloud-first`** (MQM `0.90 vs 1.38` em `454` saídas); reserva nuvem -> no dispositivo; verificação cruzada `i18n.detectLanguage`. |
| **3.3.0 / 3.4.0** (`2026-10-16..11-06`) | Moveu 42 tabelas i18n de chat para o SW (`content.js` **364,6 -> 236,3 KB, -35%**); lista de bots do Kick; GA4 opt-in; recuperação de reserva em 60 s; erros em chat cego de 500 linhas `17 -> 6`. |
| **3.1.0 / 3.2.0** (`2026-10-10..12`) | Expandido para **43 idiomas de interface** (incl. hebraico e persa RTL) e **42 idiomas nas lojas**; detecção em passo único (`122 -> 51 us`, 5x menos execuções); expansão de abreviações em inglês (`952/1.386 -> 0` bruto); Vite 8 / Zod 4. |
| **2.11.0 a 3.0.2** (`2026-09-24..10-07`) | Cantonês como 43o idioma (`114/120` Tatoeba); `~450` regras de detecção (Tatoeba seguros certos **1.262 -> 3.731**, errados **90 -> 3, -97%**); pausa por canal e reinjeção ao vivo `chrome.scripting` (`0/13 -> 12/14` na troca de canal); tamanhos de alvo WCAG 2.5.8 (`>= 24 px`). |
| **2.6.0 a 2.10.0** (`2026-08-14..31`) | Barra interativa de chat, registro de 50 decisões em **Atividade**, `zod` removido do content (`81,3 -> 69,0 KB` gzip), mediana em lote `217 -> 111 ms`, `180` correções de contraste WCAG (`#6b7888 -> #9FA6AD`), 45 formas de risada e 4 sistemas romanizados, tabela de substituição de 90 entradas. |
| **2.0.0 a 2.5.0** (`2026-05-28..06-04`) | Reescrita completa MV3 em TypeScript + Vite + Preact; prévia ao escrever; cache IndexedDB TTL/LRU; suporte Firefox 121 MV3; roteamento inteligente DeepL. |

Histórico completo por commit: [CHANGELOG.md](../../CHANGELOG.md) e [Releases](https://github.com/kilworks/kick-chat-translator/releases).

---

## 10. Privacidade, Superfície de Segurança, Isolamento de Segredos e Proveniência da Cadeia de Suprimentos

Sem conta e zero telemetria por padrão, e a extensão não fala com nenhum servidor meu. Se você remover a extensão, uma página pergunta por quê: responder é opcional e anônimo. Especificação legal completa: [PRIVACY.md](../../PRIVACY.md) e [SECURITY.md](../../SECURITY.md).

### 10.1 Superfície Exata de Rede de Saída

| Host de Destino | Quando é Chamado | Dados Enviados | Nunca Enviados |
|---|---|---|---|
| `translate.googleapis.com` | Tradução na nuvem (padrão) | Texto higienizado da mensagem (emotes, URLs e `@menções` removidos) + `sl`/`tl` opcionais | Nomes de usuário, nomes de canais, cookies, chaves de API |
| `api-free.deepl.com` / `api.deepl.com` | Somente se o usuário adicionar uma chave DeepL | Texto higienizado + chave de API DeepL do usuário | Chaves de outros provedores, histórico |
| `api.mymemory.translated.net` | Reserva quando o primário falha/trava (`8 s`) | Texto higienizado + e-mail de contato opcional do usuário (`storage.local`) | Nomes de usuário, canais, chave DeepL |
| Host `https://` Lingva próprio do usuário | Somente se configurado explicitamente (desativado por padrão) | Texto higienizado | Chaves, e-mails, canais |
| `www.google-analytics.com` | **Somente por adesão (opt-in)** (desativado por padrão; Firefox `< 140` nunca envia) | 1x/dia 2 eventos agregados de contagem (versão, navegador, idioma da interface/destino, contagens de motor/cache/erro/pulo, latência mediana/p95, ID aleatório de instalação) | Texto de mensagens, rascunhos, nomes de usuário, canais, chaves |
| `api.github.com` | **Somente instalações manuais via zip** (versões das lojas nunca chamam; no máximo 1x a cada `6 h`) | Consulta somente leitura da tag de release mais recente (sem permissão de host necessária) | Qualquer identificador de usuário |

*No modo **Somente no dispositivo (chat recebido)** (Chrome/Edge `138+`), nenhum texto do chat recebido sai do navegador para qualquer um dos hosts acima, com três exceções que continuam indo para os mecanismos na nuvem: o que você digita na prévia, uma linha que você traduz de novo pelo botão e algumas linhas que o dispositivo devolve sem traduzir.*

### 10.2 Isolamento de Segredos, Segurança de DOM e Cadeia de Suprimentos

- **Escopo de armazenamento:** preferências ficam em `storage.sync`; **Chave de API** do DeepL e **E-mail de contato (opcional)** do MyMemory ficam estritamente em `storage.local` somente no dispositivo (migrados automaticamente para fora de sync após `v3.9.0`), nunca sincronizados entre máquinas e removidos de toda exportação JSON (e nunca sobrescritos na importação).
- **Firewall de script de conteúdo:** no Chrome/Brave/Edge, o nível de acesso a `chrome.storage` é travado em `TRUSTED_CONTEXTS`, impedindo scripts das páginas de `kick.com` de lerem o armazenamento da extensão. Scripts de conteúdo falam com o service worker por uma lista rígida de **9 tipos de mensagem** e **6 configurações graváveis**, e nunca recebem a chave DeepL, o e-mail do MyMemory ou a URL personalizada do Lingva.
- **Zero `web_accessible_resources`:** `scripts/bundle-content.ts` gera um único script de conteúdo autocontido com todos os 22 ícones `url()` de folha de estilos embutidos como SVGs `data:` (`0` referências `getURL`, `0` imports dinâmicos), impedindo páginas web de sondar ativos da extensão.
- **Isolamento contra XSS e bidirecionalidade:** `probe-render-sinks.mjs` verifica **0** coletores `innerHTML` não confiáveis (todas as strings do chat e dos provedores montam como nós de texto DOM; o único `innerHTML` grava ícones SVG internos estáticos). Tanto as linhas traduzidas quanto as prévias de escrita carregam `dir="auto"` (`unicode-bidi: isolate`).
- **Compilações determinísticas e proveniência:** `scripts/pack.ts` fixa timestamps ZIP (`1980-01-01`) e ordenação para que a mesma tag git gere **arquivos Chromium e Firefox idênticos byte a byte** entre máquinas e versões do Node. Os zips de release carregam atestações de proveniência do GitHub (`gh attestation verify <zip> -R kilworks/kick-chat-translator`). As dependências de execução limitam-se a `3` pacotes (`idb-keyval`, `preact`, `zod`) com **0** alertas `npm audit --omit=dev`, `allowScripts` restrito unicamente a `esbuild@0.28.2`, Dependabot e monitoramento contínuo via OpenSSF Scorecard.

---

## 11. Engenharia de Verificação: 2.550 Testes Unitários, Portões Offline de Navegador e Telemetria de Uso Real

### 11.1 Os Portões Offline de Navegador (`test/e2e/run-gates.mjs`)

Testes unitários sozinhos deixavam passar falhas reais de integração (uma cascata de reserva truncada passou em `620` testes unitários; um reescaneamento de navegação SPA desativado e um acerto de cache sem renderização passaram, cada um, em `621` testes unitários). Todo PR agora executa `typecheck + lint + test`, `build (chrome + firefox)` e os portões de navegador, divididos em **5 máquinas em paralelo** sob uma única verificação, `browser gates (Playwright, headless)`:

- **Portões funcionais principais (18):** `extension-load`, `manual-start`, `translate-offline`, `translate-repli` (cascata de reserva), `translate-recyclage` (reúso de linhas virtualizadas), `translate-navigation` (remontagem SPA), `nav-monde` (isolamento de pausa por canal), `mise-a-jour` e `mise-a-jour-firefox` (atualização ao vivo sem recarregar aba), `translate-survol` (zero chamadas antes do mouse), `translate-reglages` (atualizações ao vivo na barra), `translate-seventv`, `translate-cache`, `emoji-flood`, `translate-maj`, `translate-compose`, `translate-esquive` (desvio de popup do compositor), `translate-override` (tabela de 90 entradas).
- **Portões de UI, layout, RTL e acessibilidade (17):** `snapshot`, `names`, `chip-live`, `chat-live`, `flag-surfaces`, `measure-popup` (verifica altura `<= 600 px` e 0 barras de rolagem em **todos os 43 idiomas de UI x 6 estados**), `emote-survival`, `bar-live`, `compose-live`, `rtl-live`, `rtl-surfaces`, `reduced-motion`, `long-content`, `da-surfaces`, `boundaries`, `bar-panel-live`, `bar-widths` (WCAG 2.5.8 `>= 24x24` em 10 larguras).
- **Portões estáticos, de ativos e de conformidade das lojas (9):** `captures-readme` (gera novamente e valida as 4 capturas do README), `audit-strings`, `audit-da`, `audit-rtl`, `audit-surfaces-rtl`, `audit-selecteurs` (captura seletores mortos nos harnesses), `audit-poids` (guarda de regressão de `2%` de peso do pacote), `poids-notes` (prova que tabelas de prosa seguem eliminadas no tree-shaking), `audit-fiche` (valida limites de campos Chrome/AMO em todos os 42 idiomas de loja).
- **Escalonamento do executor:** o pool de workers paralelos reduz o tempo de relógio de `61,7 s` serial para `16,8 s` em 6 núcleos (joelho exatamente na contagem de núcleos; `measure-popup` define o piso de um único portão), rodando de forma limpa em `--headless=new` com Playwright `1.66.1` fixado fora do repositório via `UX_KIT`.

### 11.2 Telemetria de Uso em Produção (Instantâneo e Gráfico Diário Atualizado Automaticamente)

![Instantâneo de Telemetria em Produção (2026-12-19): Totais nas Lojas, Absorção do Cache e Navegadores](../../figures/fig9_production_telemetry_and_ecosystem.png)
*Figura 9: Instantâneo da telemetria em produção em 2026-12-19 (`origin/stats`): 588 usuários combinados nas lojas (`380` KCT `+16/sem`, `208` TCT `+48/sem`) traduzindo `300,0k` linhas de chat opt-in/semana. O cache local absorve `38%` do volume do KCT (economizando `~96k` chamadas na nuvem/semana) e `19%` do volume do TCT; o Firefox representa `35% a 37%` dos usuários ativos opt-in em ambas as extensões.*

Para o gráfico diário `stats.png` atualizado automaticamente, os percentuais ao vivo dos idiomas de interface opt-in no GA4 em 28 dias e o detalhamento de alcance em 58 países da Chrome Web Store, consulte [Alcance Global, Google Analytics ao Vivo e Comunidade](#alcance-global-google-analytics-ao-vivo-e-comunidade) no topo desta página (ou `#stats` no [Discord do Chat Translator](https://discord.gg/udDzxQRyQ9)).

---

## 12. Catálogo Completo de Hipóteses Rejeitadas, Becos sem Saída e Bugs Capturados por Testemunhas

Cada beco sem saída e defeito capturado por testemunha permanece registrado aqui para que futuros contribuidores não repitam os mesmos erros:

### Becos sem Saída Técnicos Encerrados (18 Caminhos Rejeitados)

1. **Varredura de 15 redes neurais (MLPs `LID2`, 3 ondas na InstaBox):** `st3all-lr003-d32-h128` (`2,40 MB`) venceu o linear por pouco no dev par (`0.1513 vs 0.1562` adaptado), mas **perdeu no `test2` separado** (`+0.0219` pior no simples `0.2871 vs 0.2652`; adaptado IC `[-0.0049, +0.0181]` não superou o linear). MLPs mais largos (`d64/h256`, até `4,57 MB`) sofreram sobreajuste após 1-2 épocas.
2. **Troca por LID estatístico mais leve de 81 KB (desafiante do `franc-min`):** apesar de cortar `93.703 B` (`40%`) e vencer em acurácia agregada (`18 vs 11`), ampliar o benchmark de `30` para `34` linhas fez as quedas silenciosas de não-inglês-como-inglês saltarem de `0 vs 1` para **5 vs 1** (`guten abend, tebrikler, velmi dobre -> en`), com limiares planos em `0.2..0.8`.
3. **`fastText lid.176.ftz` oficial:** pontuou `79,5%` (`565/711`) e custo `0.390` em dev (pior que `90,7%` / `0.211` do `st3all-lin`), exigia runtime WASM e trazia licença CC BY-SA 3.0 incompatível.
4. **Adaptação causal de LID por canal (adiada):** cortou o custo `test2` no Brave de `0.261 -> 0.188`, mas uma auditoria de `313.989` linhas / `2.050` canais provou deriva em canais longos (`0,09% -> 7,17%` de taxa de contradição após `1.000` linhas seguras; inverte até previsões simples com `98,4%` de acurácia em `p >= 0.9` em `1,24%` das vezes).
5. **Autotreinamento somente no Kick (`st-kick-b16`):** degradou o custo simples em dev de `0.306 -> 0.331` porque a tag `'English (India)'` do Kick misturava hinglish nos pseudo-rótulos `en` (`112/381` linhas). Filtrar `en-IN` e adicionar o Twitch resolveu de forma limpa.
6. **Priores globais de chat via EM de Saerens (E5):** instável em classes raras (estimou tâmil em `9%` a partir de `598` frases de treino) e vazava a distribuição de canais de dev.
7. **Remoção de `checkVisibility()` via cache `ResizeObserver` (passe de desempenho `v3.9.2`):** medido em `74/163 ms` do tempo próprio da extensão, porém execuções ao vivo lado a lado mostraram **0% de ganho** (`1.555 vs 1.496 ms`, `1.542 vs 1.527 ms`) porque a cadeia `:has()` do Kick forçava recálculo de estilo de qualquer jeito.
8. **Gemini Nano (Prompt API) em linhas difíceis de chat:** pontuou **2.82 contra 2.45 do Google** (`31,2% vs 23,1%` de erros graves, `43` melhores vs `71` piores, `1.229 ms` p95).
9. **Etapa de caracteres funcionais Han (Caso 001 Mudança 2):** quebrou a separação Taiwan vs China Continental, elevando linhas de Taiwan lidas como simplificado de `1,4% -> 22,7%` (legendas) e `0,2% -> 11,7%` (fóruns). Revertida em 2026-11-26.
10. **Remoção estreita de 5 caracteres Han (`開, 萬, 声, 湾, 嬲`):** cortou o vazamento japonês (`94,1% -> 1,5%` nas `987` linhas correspondentes) a uma queda inaceitável de revocação chinesa (`-1,1` a `-2,8 pp` TW, `-0,4` a `-1,4 pp` CN contra teto de `<= 0,3 pp`).
11. **Passos Han A1, A2 e B:** A1 (`149` bigramas) perdeu a meta de `+3 pp` de revocação e o teto de `+725 B`; A2 (`175` caracteres JP) violou o vazamento ZH->JA de `0,02 pp` (`0,07` TW, `0,03` Yue); Passo B (`9` modelos logísticos calibrados de até `11,4 KB`) ainda teve `5,9%` de erro a `0,995` de confiança.
12. **Listas de vocabulário Taiwan/China Continental do OpenCC (`753` / `796` termos):** esparsas e ruidosas demais para chat (`3,6%` acertos TW vs `3,7%` CN no Common Voice da China Continental).
13. **Pré-conversão de arabizi para escrita árabe:** reduziu MQM `22.38 -> 18.97` apenas como artefato de grade enquanto disparou alucinações de tradução de **1 -> 23** em `30` saídas.
14. **Aumentar `SHORT_TEXT_MAX` de `20` para `30`:** dobrou mortes pré-chamada (`3 -> 6`) e elevou `sl=` errado de metade única (`0 -> 4`) em 8 linhas com alternância de código (o veto do `franc` salvou `0/8`).
15. **Remover a janela de agrupamento de `40 ms`:** cortou a espera em chat esparso de `44 -> 0 ms` ao preço de **2,5x** mais requisições a provedores (`6 -> 15`) em rajadas de 3.
16. **Aparar idiomas não mapeados do `franc-min`:** liberou `0` bytes e inflou respostas erradas (`13 -> 17`; derrotas decisivas em 42 destinos `43 -> 50`).
17. **Regras de ausência de vogais e eixo único para teclado aleatório:** ausência de vogais apagava palavras tchecas (`krk, prst, smrt, vlk`); somente adjacência perdia `10/10` batidas fora de ordem; piso `< 34%` de vogais deixava `27` falsos positivos.
18. **Metade das remoções propostas na auditoria OpenSubtitles e `42/44` candidatas a gíria curta:** `che`, `aja` e `-aat` falharam nas verificações congeladas de teste; `vc`, `tb` e `msm` trouxeram ganho zero ou puro ruído.

### Bugs Capturados por Testemunhas Vermelhas e Sondas (14 Incidentes)

1. **ReDoS de backtracking catastrófico de 18 minutos** em `k{2,}(?:[a-jl-z]?k{2,})*` em uma linha real de chat com 73 `K`s (varredura de `16.060` linhas; corrigido e verificado em `12.093.235` strings).
2. **4o vazamento de chave DeepL em `storage.sync` (`background/index.ts:39`):** autopromover o DeepL gravava o objeto completo de configurações (incluindo a chave) em `storage.sync` apesar de `withoutKey()` proteger os outros 3 pontos (`probe-key-storage.mjs`).
3. **Bug de puxão de rolagem do Kick Dez 2026 (`14/60` e `19/79` falhas):** passou em checagens de gesto único em 3 navegadores, mas falhou em `23,7%` sob testes automatizados de 60 repetições de roda para cima (`firefox-remonte.py`), revelando a falta do resfriamento de `2 s`.
4. **Dublê morto de `MutationObserver` em teste unitário ocultando bug de linha reciclada:** `8` linhas virtuais recicladas receberam `0` traduções enquanto `620` testes unitários ficaram verdes (o portão `translate-recyclage` o expôs).
5. **Truncamento da cadeia de reserva e acerto de cache sem renderização:** ambos deixaram `620-621` testes unitários verdes e dispararam apenas nos portões offline de navegador (`translate-repli`, `translate-cache`).
6. **Brecha de mundo isolado na navegação SPA:** desativar o reescaneamento do contêiner deixou `621` testes unitários verdes e falhou apenas em `translate-navigation`.
7. **Agrupador de lote herdando `sl=` do item 0:** enviou `sl=ja` em um lote misto de japonês e árabe.
8. **Dobramento de chave constante pelo empacotador em `poids-notes`:** uma consulta de chave estática escondeu `1.754 B` de prosa da testemunha até ser reescrita com chave dinâmica.
9. **Vazamento de URL sem esquema (`probe-link-guards.mjs`):** `6 de 8` formatos de URL (`www.example.com/secret`, `bit.ly/...`) chegaram intactos aos provedores até entrar a remoção de domínios sem esquema.
10. **Dependência do reset de CSS do host:** o painel de idiomas transbordou `416 px` dentro de `398 px` (`+18 px`) sem `box-sizing: border-box` do host; corrigido para `390/390 px`.
11. **Glob `*.kick.com` do Playwright perdendo o domínio raiz `kick.com`:** o portão imprimiu `70` interceptações enquanto batia na internet ao vivo.
12. **Contorno de controle invisível `0x0` em `bar-widths.mjs`:** ocultar botões para `0x0` contornava a guarda WCAG `24x24` e encerrava com código `0` nas 10 larguras.
13. **Regras `-ez` e `>= 13` chars no removedor de emotes:** passaram em `10/10` testes unitários por 13 releases enquanto apagavam verbos franceses e invertiam negativos turcos.
14. **Bugs silenciosos em `i18n-check.mjs` e no benchmark `E2`:** `i18n-check` relatava `150` chaves ausentes em arquivos completos de `155` chaves; o número inicial de `-20%` no LID E2 rodou sem modelo carregado (a guarda agora aborta se faltar modelo).

---

## 13. Perguntas Frequentes e Solução de Problemas

**As mensagens não estão sendo traduzidas.**
Abra **Opções -> Atividade** e clique em **"Ler decisões"**: ele lista as últimas 50 linhas com o motivo exato pelo qual cada uma foi traduzida ou pulada. A maioria dos pulos é intencional (em uma sessão ao vivo, `213` de `234` pulos foram repetições do mesmo usuário, `9` curtas demais, `7` apenas emoji/risada, `1` já no idioma de leitura). Uma pequena marca de filtro na barra do chat indica que seus **Idiomas de origem permitidos** retiveram `>= 3` das últimas `10` linhas (o popup leva direto para **Filtros**). Se **Atividade** estiver totalmente vazia, abra uma [issue](https://github.com/kilworks/kick-chat-translator/issues) ou peça ajuda no [Discord](https://discord.gg/udDzxQRyQ9).

**A barra do chat diz "Não traduzido aqui".**
Suas listas de **Canais permitidos (traduzir só neles)** ou **Canais bloqueados** excluem o canal atual. Use o botão de atalho no popup para abrir **Filtros** e ajustar.

**A barra verde desapareceu.**
Recarregue a página. Se o problema voltar, abra uma [issue](https://github.com/kilworks/kick-chat-translator/issues) ou reporte no [Discord](https://discord.gg/udDzxQRyQ9) informando a versão do navegador e o que aconteceu logo antes.

**Como obter traduções melhores em idiomas europeus?**
Adicione a sua própria [chave de API DeepL](https://www.deepl.com/pro-api) (o DeepL lista ali os planos e seus limites) em **Opções -> Provedores**. Sua chave fica apenas no seu dispositivo em `storage.local`, e **Guardar o DeepL para idiomas europeus** (`deeplSmartRouting`) a reserva para pares de idiomas em que o DeepL supera os motores gratuitos.

**Qual estilo de exibição devo usar?**
**Abaixo** (**Abaixo do original**) é o layout principal testado. **Na linha**, **Substituir** e **Ao passar o mouse** funcionam e continuam recebendo ajustes.

**Funciona em replays de VOD e no meu idioma?**
Sim. Replays de VOD funcionam da mesma forma que transmissões ao vivo, e toda a interface (popup, opções, barra do chat, motivos de pulo) alterna para qualquer um dos 43 idiomas no topo de **Opções**.

**Quebrou depois de uma atualização do Kick.**
O Kick altera periodicamente o DOM do chat (como na reformulação TanStack Virtual de dezembro de 2026). Abra uma [issue](https://github.com/kilworks/kick-chat-translator/issues) ou publique no [Discord do Chat Translator](https://discord.gg/udDzxQRyQ9) para que seja medido e corrigido.

**Onde posso tirar dúvidas, acompanhar as estatísticas diárias ou ajudar nos problemas técnicos em aberto?**
Entre no [Discord do Chat Translator](https://discord.gg/udDzxQRyQ9) para suporte, notas de versão e `#stats` diário, ou confira [`#open-problems`](https://discord.gg/jXSfz4sp9c) para ver os bloqueios exatos nas ferramentas e no CI do projeto.

**Isto tem afiliação com o Kick?**
Não. É um projeto independente de código aberto (`MIT`), sem afiliação com o Kick.

---

## 14. Guia Completo de Reprodução, Mapa do Repositório, Questões em Aberto, Pesquisas Relacionadas e Licença

### Compilar, Testar e Empacotar (`Node >= 24`, CI roda `Node 26`)

```bash
git clone https://github.com/kilworks/kick-chat-translator.git
cd kick-chat-translator
npm ci
npm run release:check    # checagem de tipos (TS 7 nativo), eslint (--max-warnings 0), 2.550 testes vitest, build
npm run build:firefox    # compilação MV3 do Firefox em dist/
npm run package:all      # zips determinísticos para chromium e firefox em release/
npm run dev              # compilação local de desenvolvimento com HMR
```

Verificar a proveniência da compilação de release no GitHub Actions:

```bash
gh attestation verify release/kick-chat-translator-*-chromium.zip -R kilworks/kick-chat-translator
```

### Rodar os Portões Offline de Navegador e o Gerador de Capturas de Loja

O Playwright (`1.66.1`) é mantido fora de `package.json` de propósito; aponte `UX_KIT` para um diretório cujo `node_modules` contenha o Playwright (ou rode `npm i -D playwright`):

```bash
node test/e2e/run-gates.mjs --headless                  # todos os portões offline distribuídos nos núcleos da CPU
node test/e2e/run-gates.mjs --headless --jobs 8         # menor consumo de memória em máquinas limitadas
node test/e2e/store-shots-fixture.mjs --lang=ja         # capturas de loja em um idioma de listagem
node test/e2e/store-shots-fixture.mjs --gif             # capturas de loja em inglês, 4 PNGs do README e demo.gif
```

### Rodar Benchmarks ao Vivo de Desempenho, Carga e Detecção

```bash
# Veredito sintético de estresse em chat rápido e deriva de heap (motor local simulado, linhas virtuais recicladas)
node test/e2e/charge-chat.mjs --debit 20 --duree 120 --recyclage

# Medição ao vivo lado a lado de desempenho no Kick e corte inferior (somente leitura)
node test/e2e/perf-probe.mjs --bas 200
node test/e2e/perf-trace.mjs

# Benchmark LID separado em chat real e auditoria de exclusividade OpenSubtitles (corpora externos)
KCT_BENCH=/path/to/bench npx vitest run src/content/realBench.test.ts
node test/e2e/exclusivity-check.mjs
```

### Regerar Todas as 11 Figuras Orientadas a Dados do README

Requer Python 3, `matplotlib` e `numpy`. Lê estritamente de [figures/data.json](../../figures/data.json):

```bash
python figures/make_figures.py                  # regera todos os 11 PNGs (fig0 a fig10, 150 DPI)
python figures/make_figures.py --only fig0 fig6 # regera um subconjunto
```

### Sincronizar Arquivos Irmãos Idênticos Byte a Byte Entre Plataformas

```bash
node scripts/sister.mjs copy ../twitch-chat-translator
```

### Mapa do Repositório

- `src/content/`: pipeline injetado de chat (`pipeline.ts`, `observer.ts` incl. `keepAtBottom`, `langDetect.ts`, `streamPrior.ts`, `filters.ts`, `emoteParser.ts`, `composeUi.ts`, `selectors.ts`, `i18n/` 43 idiomas).
- `src/background/`: service worker MV3 (`index.ts`, `lid.ts`, `translator/` Google/DeepL/MyMemory/Lingva + agrupador, cache IndexedDB, `usage.ts`).
- `src/shared/`: tipos compartilhados, `lid/model.ts` (decodificador int8 `LID1` e hasher FNV-1a), `i18n/` (43 idiomas de interface), `tailwind.css` (tema Tailwind 4).
- `src/popup/` e `src/options/`: popup de barra de ferramentas Preact 11 + Tailwind 4 (`164 KB`, 1 idioma sob demanda) e página de **Opções** em 6 abas.
- `public/lid/st3all-lin.bin`: pesos int8 de identificação de idioma com `3.014.974` bytes (verificado via FNV-1a, carregamento sob demanda no SW).
- `docs/`: [language-identification.md](../language-identification.md), [han-detection.md](../han-detection.md), [kick-chat-2026-12-perf.md](../kick-chat-2026-12-perf.md), [STREAM-LEXICON.md](../STREAM-LEXICON.md), [ROADMAP.md](../ROADMAP.md).
- `figures/`: [data.json](../../figures/data.json), [make_figures.py](../../figures/make_figures.py) e todas as 11 figuras renderizadas (`fig0` a `fig10`).
- `screenshots/`: `demo.gif`, `chat.png`, `popup.png`, `compose.png`, `languages.png`.
- `test/e2e/` e `test/audits/`: portões offline, sondas de desempenho ao vivo, harnesses de benchmark MQM/LID, auditorias estáticas/a11y/RTL/peso.
- `scripts/`: `bundle-content.ts`, `pack.ts` (zip determinístico), `sister.mjs`, `i18n-add.mjs`, `stores/` (automação Chrome Web Store e AMO).
- `store/`: `42` fichas localizadas de loja, notas de versão e tabelas de palavras-chave.
- Metadados na raiz: [sister.txt](../../sister.txt) (caminhos compartilhados), [CHANGELOG.md](../../CHANGELOG.md), [PRIVACY.md](../../PRIVACY.md), [SECURITY.md](../../SECURITY.md), [LICENSE](../../LICENSE).

### Questões em Aberto

1. **Mistura natural não estratificada de tráfego:** medir proporções reais de linha de base de mensagens curtas, alternância de código, transliteração e CJK de 1 caractere em uma captura não estratificada de vários dias para calibrar `SHORT_TEXT_MAX` e um piso de brevidade relativo ao sistema de escrita.
2. **Adaptação LID por canal limitada:** capturar a queda de custo no Brave de `0.263 -> 0.188` sem sofrer a deriva de `7,17%` em canais longos medida após `1.000` linhas seguras.
3. **Paridade de MQM para DeepL e E2E no Gecko:** pontuar o DeepL na mesma grade MQM cega e automatizar o carregamento da extensão no Firefox em CI ao lado do Chromium.
4. **Layouts não QWERTY para teclado aleatório e renderização bidirecional na escrita:** auditar taxas de teclado aleatório em AZERTY/QWERTZ/turco-F/mobile e testar visualmente caracteres de substituição bidirecional na prévia ao escrever.
5. **Resíduo de lista virtual no Firefox:** reduzir os `8,4% a 10,9%` restantes de amostras transitórias fora do fundo no Firefox em direção aos `2,7%` do Chrome sem reintroduzir puxões ao rolar para cima.
6. **Fases 1 a 3 do léxico de transmissão (`docs/STREAM-LEXICON.md`):** entregar o conjunto de emotes com diferenciação de maiúsculas presente em `>= 3` canais (`< 20 KB`, `0` colisões com Tatoeba/marcas) e expansões de gírias com idioma confiante.

### Comunidade, Pesquisas Públicas Relacionadas e Repositórios Irmãos

- **[Discord do Chat Translator](https://discord.gg/udDzxQRyQ9):** suporte da comunidade, relatos de quebras de DOM do Kick, anúncios de versões, `#stats` diário e [`#open-problems`](https://discord.gg/jXSfz4sp9c).
- **[Twitch Chat Translator](https://github.com/kilworks/twitch-chat-translator):** extensão irmã para o chat do Twitch (arquivos compartilhados).
- **[kick-translator-research](https://github.com/kilworks/kick-translator-research):** tese empírica de 15 capítulos e 32 sondas executáveis de auditoria medindo o que limita a tradução de chat ao vivo.
- **[kct-detection-langue](https://github.com/kilworks/kct-detection-langue):** pesquisa de identificação de idioma no dispositivo, `docs/data.json`, curvas de calibração e demonstração interativa no navegador.
- **[kick-chat-translator-request](https://github.com/kilworks/kick-chat-translator-request)** e **[twitch-chat-translator-request](https://github.com/kilworks/twitch-chat-translator-request):** dossiês públicos de pesquisa originados de pedidos de usuários (Caso 001 detecção de escrita Han, Caso 002 mandarim de Taiwan vs China Continental, sondas de `sl` do Google).
- **Extensões irmãs:** [douyin-chat-translator](https://github.com/kilworks/douyin-chat-translator), [bilibili-chat-translator](https://github.com/kilworks/bilibili-chat-translator), [soop-chat-translator](https://github.com/kilworks/soop-chat-translator), [youtube-chat-translator](https://github.com/kilworks/youtube-chat-translator).
- **Inspiração editorial e de gráficos:** [resource-lab](https://github.com/kilworks/resource-lab).

### Licença

[MIT](../../LICENSE). Sem afiliação com o Kick.
