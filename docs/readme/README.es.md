<div align="center">

<img src="../../public/icons/icon128.png" alt="Icono de Kick Chat Translator" width="96" height="96">

# Kick Chat Translator: arquitectura empírica, identificación de idioma en el dispositivo y traducción de chat en tiempo real

**Lee cualquier chat de Kick en tu propio idioma y responde en el del canal.**<br>
Gratis, sin cuenta y sin servidor propio. 43 idiomas en el chat y en la interfaz, respaldados por más de 20 estudios empíricos, 2,550 pruebas unitarias y compuertas automatizadas de navegador.

[![Añadir a Chrome, Brave o Edge](https://img.shields.io/badge/Add_to-Chrome%2C_Brave%2C_Edge-4285F4?style=for-the-badge&logo=googlechrome&logoColor=white)](https://chromewebstore.google.com/detail/kick-chat-translator/nkkjmbkmacbdkboijmnhjnblcaiclhni)
[![Añadir a Firefox](https://img.shields.io/badge/Add_to-Firefox-FF7139?style=for-the-badge&logo=firefoxbrowser&logoColor=white)](https://addons.mozilla.org/firefox/addon/kick-chat-translator/)
[![Unirse al Discord](https://img.shields.io/badge/Join_the-Discord-5865F2?style=for-the-badge&logo=discord&logoColor=white)](https://discord.gg/udDzxQRyQ9)

[![Chrome Web Store](https://img.shields.io/chrome-web-store/v/nkkjmbkmacbdkboijmnhjnblcaiclhni?label=Chrome%20Web%20Store&color=53fc18)](https://chromewebstore.google.com/detail/kick-chat-translator/nkkjmbkmacbdkboijmnhjnblcaiclhni)
[![Usuarios de Chrome](https://img.shields.io/endpoint?url=https%3A%2F%2Fraw.githubusercontent.com%2Fkilworks%2Fkick-chat-translator%2Fstats%2Fusers.json&label=users&color=53fc18)](https://chromewebstore.google.com/detail/kick-chat-translator/nkkjmbkmacbdkboijmnhjnblcaiclhni)
[![Complemento de Firefox](https://img.shields.io/amo/v/kick-chat-translator?label=Firefox%20Add-on&color=53fc18)](https://addons.mozilla.org/firefox/addon/kick-chat-translator/)
[![CI](https://github.com/kilworks/kick-chat-translator/actions/workflows/ci.yml/badge.svg)](https://github.com/kilworks/kick-chat-translator/actions/workflows/ci.yml)
[![OpenSSF Scorecard](https://api.securityscorecards.dev/projects/github.com/kilworks/kick-chat-translator/badge)](https://scorecard.dev/viewer/?uri=github.com/kilworks/kick-chat-translator)
[![MIT](https://img.shields.io/badge/license-MIT-blue.svg)](../../LICENSE)

<img src="../../screenshots/demo.gif" alt="Mensajes de chat en español llegan uno tras otro, cada uno con su traducción al inglés debajo; después se escribe una respuesta en inglés, aparece una vista previa en español encima del cuadro de chat y la tecla Tab la inserta" width="380">

[Míralo en un chat real](https://www.youtube.com/watch?v=6SP17cYO1kY) &nbsp;·&nbsp; [Únete a la comunidad de Discord](https://discord.gg/udDzxQRyQ9) &nbsp;·&nbsp; ¿También ves Twitch? [Twitch Chat Translator](https://github.com/kilworks/twitch-chat-translator) comparte archivos idénticos byte a byte con este repositorio.

¿Conoces bien GitHub Actions, InstaBox o Modal? [Los problemas en los que mis proyectos están atascados](https://discord.gg/jXSfz4sp9c) figuran con sus errores exactos y cualquiera puede responder.

<details>
<summary>Leer esta página en otro idioma (42 traducciones)</summary>
<br>

[Français](README.fr.md) · [English](../../README.md) · [Português (Portugal)](README.pt-PT.md) · [Português (Brasil)](README.pt-BR.md) · [Deutsch](README.de.md) · [Italiano](README.it.md) · [Nederlands](README.nl.md) · [Polski](README.pl.md) · [Svenska](README.sv.md) · [Čeština](README.cs.md) · [Slovenčina](README.sk.md) · [Română](README.ro.md) · [Русский](README.ru.md) · [Українська](README.uk.md) · [Türkçe](README.tr.md) · [العربية](README.ar.md) · [עברית](README.he.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [简体中文](README.zh-CN.md) · [繁體中文](README.zh-TW.md) · [ไทย](README.th.md) · [Tiếng Việt](README.vi.md) · [Bahasa Indonesia](README.id.md) · [हिन्दी](README.hi.md) · [Suomi](README.fi.md) · [Norsk](README.no.md) · [Dansk](README.da.md) · [Ελληνικά](README.el.md) · [Magyar](README.hu.md) · [Български](README.bg.md) · [Català](README.ca.md) · [Slovenščina](README.sl.md) · [Eesti](README.et.md) · [Lietuvių](README.lt.md) · [Latviešu](README.lv.md) · [فارسی](README.fa.md) · [বাংলা](README.bn.md) · [தமிழ்](README.ta.md) · [Bahasa Melayu](README.ms.md) · [Filipino](README.tl.md) · [粵語](README.yue.md)

</details>

</div>

**Llamamiento a la revisión por pares, contraejemplos y replicaciones independientes.** Más allá de publicar una extensión de navegador de uso diario, este repositorio y sus repositorios públicos de investigación asociados ([kick-translator-research](https://github.com/kilworks/kick-translator-research), [kct-detection-langue](https://github.com/kilworks/kct-detection-langue), [kick-chat-translator-request](https://github.com/kilworks/kick-chat-translator-request), [twitch-chat-translator-request](https://github.com/kilworks/twitch-chat-translator-request)) documentan la ingeniería empírica detrás de la traducción de chat en directo. Cada modelo rechazado, hipótesis fallida, sonda adversaria y error detectado por testigos en rojo permanece documentado abajo para que otros ingenieros puedan auditar, replicar o refutar estas afirmaciones. Abre una [incidencia](https://github.com/kilworks/kick-chat-translator/issues) con un canal, una línea que falle o una contramedición, o únete al [Discord de Chat Translator](https://discord.gg/udDzxQRyQ9) para recibir comentarios en directo, actualizaciones diarias en `#stats` y [`#open-problems`](https://discord.gg/jXSfz4sp9c).

---

## Alcance global, Google Analytics en directo y comunidad

![Alcance geográfico de Kick Chat Translator e idiomas de interfaz GA4 con consentimiento en directo](../../figures/fig0_global_reach_and_ga4.png)
*Figura 0: Izquierda: instantánea de alcance en Chrome Web Store (usuarios semanales activos de Chrome el `2026-11-01` e instalaciones del `2026-06-05` al `2026-11-02` en 58 países y 6 continentes; el `65.2%` de los usuarios semanales fuera de EE. UU.). Derecha: idiomas de interfaz en GA4 con consentimiento en directo durante 28 días (`2026-11-23` a `2026-12-20`, `K >= 3`, solo porcentajes).*

Gráfico diario actualizado automáticamente desde `origin/stats` (los totales de tiendas cuentan cada instalación; los desgloses proceden estrictamente de usuarios que aceptaron la telemetría anónima de uso, agrupando en `Other` las categorías con menos de 3 usuarios):

![Estadísticas de uso de Kick Chat Translator y Twitch Chat Translator](https://raw.githubusercontent.com/kilworks/kick-chat-translator/stats/stats.png)

| Señal | Cifra actual | Ventana / Fuente | Nota de privacidad y metodología |
|---|---|---|---|
| **Usuarios en tiendas en directo (combinados)** | **380** (`362` Chrome + `18` Firefox ADU; `+36%` frente a `279` el `2026-11-23`) | `2026-12-20` (`origin/stats:users.json` + API de AMO) | Cuenta todas las instalaciones de Chrome y Firefox (la insignia `users.json` solo mide Chrome). |
| **Idiomas de interfaz GA4 opcionales (`28d`)** | `en-US 33.3%`, `pt-BR 12.8%`, `pl 10.3%`, `fr 7.7%`, `ja 7.7%`, `tr 7.7%`, `Other 20.5%` | `2026-11-23`..`2026-12-20` (propiedad GA4 `559336585`) | Solo con consentimiento (desactivado por defecto); solo porcentajes `%`; `K_ANON = 3` agrupa `<3` usuarios en `Other`. |
| **País en GA4 Measurement Protocol** | `(not set)` por diseño | Todas las fechas (`2026-10-16`..`2026-12-20`) | Los eventos usan GA4 Measurement Protocol sin `user_location`, así que GA4 no registra el país por IP. |
| **Alcance geográfico en Chrome Web Store** | **58 países en 6 continentes** (`210` usuarios semanales de Chrome, `516` instalaciones; `65.2%` fuera de EE. UU.) | Instantánea fechada del panel CWS (semanales `2026-11-01` / instalaciones `2026-06-05`..`2026-11-02`) | CSV histórico solo de Chrome (`store/kick/kit/countries.js`); anterior al crecimiento de `210` a `362` usuarios de Chrome. |
| **Comunidad y `#stats` diario** | [Unirse al Discord](https://discord.gg/udDzxQRyQ9) · [`#open-problems`](https://discord.gg/jXSfz4sp9c) | Publicaciones diarias y semanales de telemetría en directo | Haz preguntas, informa de roturas del DOM de Kick o consulta las estadísticas públicas diarias directamente en `#stats`. |

<details>
<summary>Instantánea fechada del top 15 de países en Chrome Web Store (usuarios semanales 2026-11-01 / instalaciones 2026-06-05..2026-11-02, 58 países en total)</summary>
<br>

| Puesto | País | Usuarios semanales Chrome (`2026-11-01`) | Instalaciones (`2026-06-05`..`2026-11-02`) | Continente |
|---:|---|---:|---:|---|
| 1 | Estados Unidos (`US`) | 73 | 250 | América del Norte |
| 2 | Japón (`JP`) | 18 | 30 | Asia |
| 3 | Turquía (`TR`) | 13 | 27 | Europa |
| 4 | Polonia (`PL`) | 11 | 16 | Europa |
| 5 | Brasil (`BR`) | 9 | 12 | América del Sur |
| 6 | Argentina (`AR`) | 5 | 12 | América del Sur |
| 7 | Alemania (`DE`) | 5 | 12 | Europa |
| 8 | Canadá (`CA`) | 5 | 10 | América del Norte |
| 9 | Rusia (`RU`) | 5 | 10 | Europa |
| 10 | India (`IN`) | 5 | 4 | Asia |
| 11 | Perú (`PE`) | 4 | 7 | América del Sur |
| 12 | Reino Unido (`GB`) | 4 | 5 | Europa |
| 13 | Noruega (`NO`) | 4 | 4 | Europa |
| 14 | Ucrania (`UA`) | 4 | 4 | Europa |
| 15 | Tailandia (`TH`) | 3 | 5 | Asia |

*Otros 43 países suman los `41` usuarios semanales de Chrome y las `120` instalaciones restantes (incluida Rumanía con `41` instalaciones / `0` usuarios semanales el `2026-11-01`).*

</details>

---

## Índice

1. [Tesis ejecutiva, restricciones del producto y frontera de un vistazo](#1-tesis-ejecutiva-restricciones-del-producto-y-frontera-de-un-vistazo)
2. [Guía de usuario, recorrido visual, ajustes e idiomas compatibles](#2-guía-de-usuario-recorrido-visual-ajustes-e-idiomas-compatibles)
3. [Índice maestro de conjuntos de datos empíricos, estudios y sondas](#3-índice-maestro-de-conjuntos-de-datos-empíricos-estudios-y-sondas)
4. [Identificación de idioma en el dispositivo: de `franc-min` a `st3all-lin` (3.01 MB Int8)](#4-identificación-de-idioma-en-el-dispositivo-de-franc-min-a-st3all-lin-301-mb-int8)
5. [Resolución de la ambigüedad de la escritura Han: chino simplificado, tradicional, japonés y cantonés](#5-resolución-de-la-ambigüedad-de-la-escritura-han-chino-simplificado-tradicional-japonés-y-cantonés)
6. [Motores de traducción, evaluaciones de calidad MQM y modos de fallo de los servicios](#6-motores-de-traducción-evaluaciones-de-calidad-mqm-y-modos-de-fallo-de-los-servicios)
7. [Lingüística del chat en directo: brevedad, transliteración, risas, tecleo aleatorio y ruido de emotes](#7-lingüística-del-chat-en-directo-brevedad-transliteración-risas-tecleo-aleatorio-y-ruido-de-emotes)
8. [Rendimiento en tiempo de ejecución, estabilidad de memoria y el rediseño del chat virtual de Kick de diciembre de 2026](#8-rendimiento-en-tiempo-de-ejecución-estabilidad-de-memoria-y-el-rediseño-del-chat-virtual-de-kick-de-diciembre-de-2026)
9. [Ingeniería del paquete, cronología de versiones (v2.0.0 a v3.9.2) y familia de 6 plataformas](#9-ingeniería-del-paquete-cronología-de-versiones-v200-a-v392-y-familia-de-6-plataformas)
10. [Privacidad, superficie de seguridad, aislamiento de secretos y procedencia de la cadena de suministro](#10-privacidad-superficie-de-seguridad-aislamiento-de-secretos-y-procedencia-de-la-cadena-de-suministro)
11. [Ingeniería de verificación: 2,550 pruebas unitarias, compuertas de navegador sin conexión y telemetría de uso en producción](#11-ingeniería-de-verificación-2550-pruebas-unitarias-compuertas-de-navegador-sin-conexión-y-telemetría-de-uso-en-producción)
12. [Catálogo completo de hipótesis rechazadas, vías muertas y errores detectados por testigos](#12-catálogo-completo-de-hipótesis-rechazadas-vías-muertas-y-errores-detectados-por-testigos)
13. [Preguntas frecuentes y solución de problemas](#13-preguntas-frecuentes-y-solución-de-problemas)
14. [Guía completa de reproducción, mapa del repositorio, cuestiones abiertas, investigación relacionada y licencia](#14-guía-completa-de-reproducción-mapa-del-repositorio-cuestiones-abiertas-investigación-relacionada-y-licencia)

---

## 1. Tesis ejecutiva, restricciones del producto y frontera de un vistazo

### El problema central

Traducir un chat de transmisión en directo dentro de una extensión de navegador no es un problema estándar de traducción de documentos. Cinco restricciones hostiles chocan en cada mensaje que llega a una sala concurrida de Kick:

1. **Brevedad extrema y patología del chat.** En una sesión en directo medida de 8.5 horas de un chat en español en Kick (`804` mensajes únicos), la longitud mediana fue de **15 caracteres**, el **61%** quedó por debajo del umbral de fiabilidad de 20 caracteres de `franc-min`, el **67%** estaba escrito TODO EN MAYÚSCULAS y el **28%** era una sola palabra. En `15,155` líneas en directo de Kick en `31` idiomas, el **7.1%** de los caracteres transmitidos era ruido sin contenido (`kkkk`, risas en mayúsculas, emojis pegados), y Google Translate destroza los nombres de emotes sin limpiar el **44%** de las veces.
2. **Coste asimétrico del error.** Descartar en silencio una línea que el lector quería ver (falso descarte por "ya está en tu idioma") cuesta mucho más que pasar una línea ambigua a la detección automática en la nube (`10` frente a `0.5` en el modelo de coste prerregistrado). Los identificadores estándar optimizan la precisión macro en lugar del coste asimétrico de borrado.
3. **Veredictos hostiles de los servicios.** Los puntos de acceso públicos en la nube devuelven traducciones precisas pero metadatos de detección de idioma catastróficos: en una sonda controlada de 780 frases, Google Translate (`sl=auto`) etiquetó el **98.7%** del chino tradicional sin marcar (`148/150`) y el **66.7%** del cantonés sin marcar (`40/60`) como inglés (`en`), borrando en silencio **329 de 1,133** líneas de chat para lectores de inglés antes de diseñar la guarda de veredicto.
4. **DOM anfitriones virtualizados y mutables.** El rediseño del chat de Kick de diciembre de 2026 pasó a una lista TanStack Virtual integrada que monta solo **26 a 27 filas** de un almacén de 300 entradas, renumera `data-index`, nunca desplaza el scroll cuando una fila existente crece en altura e invalida `~17` elementos a través de `:root[data-theme="next"]:has(...)` en cada mutación. Sin un mantenedor de scroll, el mensaje más reciente quedaba cortado bajo el área visible el **40.5%** del tiempo en chats rápidos en Chrome (**56.2%** en las pruebas iniciales de 180 s).
5. **Entorno MV3 sin servidor, sin cuenta y multinavegador.** Todo se ejecuta en el cliente bajo Manifest V3 en Chrome, Brave, Edge (111+) y Firefox (128+), con cero servidor backend, cero `web_accessible_resources`, aislamiento estricto de secretos (`storage.local` + `TRUSTED_CONTEXTS` en Chromium) y supervivencia ante expulsiones del service worker de MV3.

### La arquitectura defendida

En lugar de acoplar una biblioteca monolítica sobre un `MutationObserver` ingenuo, Kick Chat Translator separa cuatro capas diferenciadas, cada una validada con corpus reservados y compuertas de navegador con testigos en rojo:

- **Reglas deterministas previas al modelo en `content.js` (`161.0 KB` sin comprimir, `-55.8%` desde `364.6 KB`):** comprobaciones exclusivas de escritura, tablas Han de OpenCC basadas en datos (`506` tradicionales, `592` simplificados, `151` exclusivos del japonés), priores de flujo con decaimiento exponencial (`0.014 us/línea`), contador de flujo cantonés, léxico de `45` formas de risa escrita, filtro combinado de tecleo aleatorio y protección de emotes, URL y menciones.
- **Clasificador lineal en el dispositivo con carga diferida en el service worker (`public/lid/st3all-lin.bin`, `3.01 MB` int8, verificado con suma FNV-1a):** entrenado con `4,098,036` filas (`2.30M` de Tatoeba aumentado + `~360k` líneas pseudoetiquetadas de Kick y Twitch x5), ejecutándose en **0.013 ms p50** (`0.044 ms p95`) con escalado de temperatura escalar (`T = 0.533974`) y umbrales estrictos de confianza de `0.90` antes de recurrir a `chrome.i18n.detectLanguage`.
- **Cascada de 4 servicios priorizando la nube con respaldo en el dispositivo:** Google Translate -> DeepL (clave propia opcional, solo en el dispositivo) -> MyMemory (correo de contacto local opcional que sube el límite de `5,000 -> 50,000` palabras/día) -> Lingva HTTPS propio, además de la API integrada `Translator` de Chromium (`22 ms` p50 en vivo frente a `1,618 ms` en la nube, dejada como respaldo por defecto porque jueces ciegos MQM puntuaron a Google con `0.90` frente a `1.38` de Chrome Translator).
- **Canalización DOM segura para listas virtualizadas (`0.2 ms` p50 por fila, `55x` por debajo del presupuesto de fotograma de 16.7 ms):** agrupador de lotes de `40 ms` (ahorro de `2.5x` en llamadas en ráfaga), `keepAtBottom` con `ResizeObserver` y guarda de 2 segundos al subir el scroll (`0/317` retrocesos en Firefox y Chromium), retardo de `1,000 ms` para el indicador de espera (`-91%` de recambio de puntos suspensivos) y una caché de 2 niveles (en pestaña + IndexedDB de 72 h que absorbe el **38%** del volumen real de KCT).

### Frontera de ingeniería de un vistazo en todos los ejes

| Subsistema | Base heredada | En producción (`v3.9.2`) | Mejora medida | Alcance de verificación | Compromiso / precio honesto |
|---|---|---|---|---|---|
| **Identificación de idioma (`st3all-lin`)** | `franc-min` + reglas (`v3.6.2`) | Lineal int8 de `3.01 MB` en SW (umbral `0.90`) + respaldo `i18n` | Coste **-58.0%** Brave (`0.626 -> 0.263`), **-48.6%** Chrome (`0.494 -> 0.254`), **-43.3%** Firefox (`0.472 -> 0.268`); errores brutos Tatoeba **-92%** (`497 -> 39`) | `test2` (`5,248` líneas, `1,020` canales, IC bootstrap por canal al 95%) | El zip de la extensión sube a `~3.4 MB`; `ms -> id` (`40/120`) sigue siendo el par más difícil; adaptación por canal aplazada por deriva en canales largos (`7.17%` con >1,000 líneas) |
| **Desambiguación Han y cantonés** | Tablas manuales `45` Trad / `45` Simp, sin guarda de veredicto (`v3.6.3`) | Tablas OpenCC `506` Trad / `592` Simp / `151` solo JP + prior de flujo + contador Yue | Borrados para lectores EN **329 -> 0** (`35.5% -> 0.5%`); cobertura China continental **+44.6 pp** (`37.8 -> 82.4%`); Taiwán **+18.5 pp** (`59.3 -> 77.8%`); omisiones Yue **36.7% -> 0.1%** | `~340,000` líneas Han, `83` canales de Twitch, `100 x 300` flujos Yue, `ds3`/`ds4` | `+3.8 KB` gzip en `content.js`; el cantonés leído como `zh-tw` subió `25.1% -> 36.6%`; el prior permanece ciego en las primeras `30` líneas seguras de una sala |
| **Scroll virtual de Kick dic 2026** | `v3.9.1` sobre TanStack Virtual (`26-27` filas montadas) | `keepAtBottom` `ResizeObserver` + guarda de rueda `2 s` + retardo `"..."` de `1 s` | Muestras fuera del fondo **40.5% -> 2.7%** (Chrome rápido), **32.7% -> 0.5%** (lento), **25.8% -> 9.7%** (Firefox); inserciones `"..."` **516 -> 45 (-91%)** | Pruebas en vivo lado a lado (`600+` muestras) + `317` ensayos suaves de rueda hacia arriba (`0/317` fallos) | Firefox aún presenta `8.4% a 10.9%` de muestras transitorias fuera del fondo; `+30%` más remontajes de filas con ~0% de cambio neto de CPU (`~5%` de 1 núcleo a `480` líneas/min) |
| **Cascada de motores de traducción** | Predeterminado `local-first` (`v3.4.0`), `lingva.ml` / `lunar.icu` | Predeterminado `cloud-first` (Google -> DeepL -> MyMemory -> Lingva propio) + respaldo en el dispositivo | Penalización MQM **0.90** (Google) frente a **1.38** (Chrome Translator) frente a **2.34** (MyMemory) frente a **2.82** (Gemini Nano); reintentos innecesarios **598 -> 310** (`-48%`) | Jueces ciegos MQM (`454` a `686` salidas, kappa `0.73 a 0.81`); `2,900` líneas reales | La latencia en la nube (`450 a 1,618 ms`) es muy superior a en el dispositivo (`22 ms` p50, `n=8`); DeepL sigue sin medirse en MQM (sin clave) |
| **Peso del paquete y arranque** | `content.js` de `364.6 KB` (`v3.2.0`), `popup.js` de `1,006 KB` (`v3.6.2`) | `content.js` de `161.0 KB`, `popup.js` de `164.3 KB` (carga diferida 1 idioma), sin `zod` en content | `content.js` **-55.8%** (y **-40.4%** desde `v3.8.0`); `popup.js` **-84.0%**; primer pintado en frío **278 ms** p50; en caliente **44 a 47 ms** | `audit-poids`, `cold-start.mjs`, `row-cost.mjs`, `worker-eviction.mjs` | La primera llamada LID incurre en una decodificación única de `37 ms` en el service worker (`+15 MB` de heap en SW) |
| **Coste de ejecución y memoria** | Observador sin techo / sin retardo de marcador | `0.2 ms` p50/fila, agrupador `40 ms`, cachés acotadas + purga diaria | Margen **55x** bajo el fotograma de `16.7 ms`; pendiente de heap a `1,200` msgs decae **0.582 -> 0.051 KB/msg** (razón `0.09`, meseta `2,464-2,484 KB`) | `row-cost.mjs` (`600` filas), `probe-long-session.mjs` (`1,200` msgs tras GC forzado) | Las invalidaciones de tema `:has()` propias de Kick siguen añadiendo ~`+40%` de tiempo total en el hilo principal (`12-13 s` cada `240 s` a `480` líneas/min) |
| **Superficie de seguridad y privacidad** | Clave DeepL sincronizada en 1 punto olvidado (`v2.10`), `lingva.ml` activo | Secretos en `storage.local`, `TRUSTED_CONTEXTS` en Chromium, lista blanca SW de `9` tipos, `0` WAR | **0** sumideros `innerHTML` no confiables; **0** avisos `npm audit` en prod; **2/2** zips reproducibles idénticos; procedencia firmada | `probe-key-storage`, `probe-render-sinks`, `probe-archive`, OpenSSF Scorecard | Firefox carece del aislamiento `TRUSTED_CONTEXTS` de Chromium (se aplica mediante lista blanca de mensajes SW); 6 IDs del DOM siguen siendo consultables por la página |

### Estado en producción y advertencias honestas

`Kick Chat Translator v3.9.2` está publicado en Chrome Web Store y Mozilla Add-ons (`380` usuarios totales en tiendas el 2026-12-19, `252.4k` líneas de chat con consentimiento traducidas en 7 días). Para mantener las afirmaciones estrictamente falsables, se indican de entrada seis límites conocidos:

1. **Mezcla estratificada frente a tráfico natural.** Los principales bancos de pruebas de chat multilingüe (`2,000` + `963` + `5,248` líneas) están estratificados por idioma declarado del canal (`>=30` líneas/idioma cuando está disponible). Prueban el comportamiento por idioma y el coste del error, no la distribución global natural del tráfico de Kick.
2. **Jueces y anotadores basados en modelos.** Todas las puntuaciones MQM y etiquetas de idioma de chat fueron producidas por parejas de jueces/anotadores LLM ciegos independientes (kappa entre anotadores `0.95 a 0.96` en idioma, `0.73 a 0.81` en MQM), no por hablantes nativos remunerados. Los idiomas de canal declarados por los propios streamers discreparon de los anotadores en el **11.0%** de las líneas japonesas y el **4.5%** de las líneas chinas solo Han.
3. **MQM de DeepL y E2E en Gecko sin medir.** La calidad de traducción de DeepL nunca se puntuó en la cuadrícula MQM (sin clave API en el corredor de pruebas; solo se verificaron lotes y retroceso). Las compuertas automatizadas de Playwright se ejecutan en Chromium; Firefox se verifica con `web-ext`, bancos dedicados en Python sin cabeza para scroll y retroceso (`firefox-bas.py`, `firefox-remonte.py`) y pruebas manuales en lugar de paridad completa con Playwright.
4. **Razón de latencia en el dispositivo confundida.** La comparación en vivo de `22 ms` frente a `1,618 ms` (`n=8` `en->fr` en el dispositivo frente a `n=200` todos los pares en la nube) está confundida por par y tamaño muestral (`p95 = 210 ms` con `n=8` es prácticamente el máximo). La ventaja arquitectónica (cero RTT de red) se mantiene, pero el multiplicador exacto no constituye un banco controlado en igualdad de condiciones.
5. **Supuesto QWERTY en el filtro de tecleo aleatorio.** La heurística de adyacencia por filas asume un teclado físico QWERTY y no ha sido auditada en teclados AZERTY, QWERTZ, turco F, Dvorak ni móviles.
6. **Adaptación LID por canal aplazada.** Añadir adaptación causal por canal a `st3all-lin` redujo aún más el coste en `test2` de `0.263 -> 0.188` en Brave, pero se retuvo deliberadamente tras una auditoría de deriva de `313,989` líneas que demostró que las contradicciones en canales largos crecían monótonamente del `0.09%` (`<10` líneas) al `7.17%` (`>1,000` líneas).

### Rigor experimental y protocolo de medición

Todas las mediciones de investigación que respaldan esta extensión siguen cinco reglas innegociables heredadas de [kick-translator-research](https://github.com/kilworks/kick-translator-research) y `docs/han-detection.md`:

- **Criterios prerregistrados antes de leer las particiones reservadas.** Los umbrales, topes de tamaño del paquete (p. ej. `<= +4,000 B` gzip para tablas Han), techos de velocidad (`<= 1.10x` mediana, `<= 1.25x` p95) y requisitos de cero regresiones se fijan antes de evaluar `test2` o `ds4`.
- **Aislamiento temporal y por hash estricto.** `test2` (`5,248` líneas) se recolectó estrictamente tras el corte de entrenamiento `2026-11-22 21:00 UTC` (`pool.mjs --before`). Los scripts de entrenamiento lanzan `LeakError` si cualquier cadena de dev, reservada o Tatoeba se filtra en entrenamiento.
- **IC bootstrap pareados agrupados por canal (`1,000` extracciones).** Como los mensajes dentro de un mismo canal están correlacionados, todas las pruebas de significación remuestrean canales enteros. Un candidato gana solo cuando el intervalo de confianza al 95% completo cae por debajo de `0`.
- **Testigos en rojo obligatorios.** Cada compuerta, sonda y corredor de pruebas debe fallar primero con un control roto deliberadamente (p. ej. `st2tw-b16` frente al más débil `base-b16` arroja IC `[+0.0170, +0.0469]`; eliminar la cascada de respaldo deja `620` pruebas unitarias en verde y pone `translate-repli` en rojo). Cabe destacar que repetir 9 mediciones publicadas con un segundo instrumento cambió 5 de ellas; todas las correcciones quedan registradas.
- **Cero ejecuciones descartadas y precios documentados.** Las hipótesis rechazadas (15 redes MLP, Pasada A2, `checkVisibility()`, preconversión de Arabizi, Gemini Nano) y los efectos secundarios negativos (cantonés leído como tradicional subiendo `25.1% -> 36.6%`) se publican siempre junto a las mejoras.

---

## 2. Guía de usuario, recorrido visual, ajustes e idiomas compatibles

### Cómo funciona

1. **Instala la extensión** desde Chrome Web Store o Mozilla Add-ons y abre cualquier emisión de Kick (`kick.com`). Una barra de estado verde en la parte superior del chat confirma que está activa.
2. **Lee en tu idioma.** Cada mensaje entrante recibe su traducción debajo en el idioma de tu navegador, tanto en directos como en repeticiones VOD.
3. **Responde en el idioma del canal.** Escribe un borrador en tu idioma. Encima del cuadro del chat aparece una vista previa en directo con la traducción al idioma de emisión del canal (leído directamente desde Kick). Pulsa **Tab** o haz clic en la vista previa para ponerla en el cuadro del chat.

Tanto el idioma de lectura como el de escritura se pueden cambiar en cualquier momento, y se recuerda un idioma de lectura por canal (hasta 50 canales).

### Recorrido visual de la interfaz en producción

| El chat, traducido conforme avanza | La ventana emergente de la barra |
|---|---|
| <img src="../../screenshots/chat.png" alt="Chat de Kick donde cada mensaje en español lleva su traducción al inglés debajo, con la barra de estado de la extensión sobre la lista" width="380"> | <img src="../../screenshots/popup.png" alt="Ventana emergente de la extensión con idioma de destino, estilo de visualización, lista de servicios y recuento diario de solicitudes" width="380"> |

| Lo que escribes, antes de enviarlo | Elige un idioma o deja que elija |
|---|---|
| <img src="../../screenshots/compose.png" alt="Cuadro de escritura con un mensaje en inglés y una vista previa encima que muestra la versión en español que se enviará" width="380"> | <img src="../../screenshots/languages.png" alt="Cuadrícula buscable de banderas y nombres de idiomas, con el idioma del canal en primer lugar" width="380"> |

*Las cuatro capturas y el GIF principal de arriba se generan directamente desde la compilación publicada (`node test/e2e/store-shots-fixture.mjs --gif`) en una sala de chat sintética con alias inventados y traducciones locales simuladas, de modo que ningún espectador real aparece en este repositorio.*

### Matriz de funciones principales

- **43 idiomas de extremo a extremo:** traducción completa y toda la interfaz de la extensión (opciones, ventana emergente, barra del chat, motivos de omisión) en los 43 idiomas, incluidos diseños de derecha a izquierda (árabe, hebreo, persa) y variantes regionales diferenciadas (`pt-BR` frente a `pt-PT`, `zh-CN` frente a `zh-TW`, cantonés `yue`).
- **Cuatro estilos de visualización:** "Debajo" del mensaje (predeterminado recomendado), "A continuación" en la misma línea, "Reemplazar" el original o solo "Al pasar el ratón" (cero llamadas de red hasta situar el cursor).
- **Control por canal sin recargar:** pausa un canal desde la barra del chat sin afectar a otras pestañas; la opción **"Traducir un canal solo después de activarlo en la barra"** deja los canales nuevos sin traducir hasta activarlos en cada pestaña; los cambios de canal SPA y las actualizaciones de la extensión mantienen abiertas las pestañas traduciendo automáticamente mediante `chrome.scripting`.
- **Higiene para chats rápidos:** los emotes de 7TV, enlaces y `@menciones` se eliminan o protegen antes de llegar a los servicios; los gritos EN MAYÚSCULAS (`>= 2` palabras) se pasan a minúsculas para traducirse con naturalidad; las reglas de "Glosario" protegen nombres de creadores o juegos que los motores deforman; una caché IndexedDB de 72 horas (`15,000` entradas) evita llamadas repetidas.
- **Filtros granulares:** omite bots habituales de Kick (`BotRix`, `Fossabot`, `KickBot`, `Sery_Bot`, `Kicklet`), silencia usuarios o canales, oculta líneas con palabras clave bloqueadas (palabra completa) o limita la traducción a una lista de "Idiomas de origen permitidos" (aparece una marca de filtro en la barra cuando `>= 3` de las últimas `10` líneas se retienen).
- **Navegadores:** Chrome, Brave, Edge (`>= 111`, necesario para `color-mix()` / `lab()` de Tailwind 4) y Firefox (`>= 128`: las versiones anteriores rechazan la declaración de recogida de datos del manifiesto).

### Referencia de ajustes (6 pestañas y atajos de teclado)

Haz clic en el icono de engranaje de la barra del chat, o haz clic derecho en el icono de la barra de herramientas y abre "Opciones" (se abre en **Aspecto**; cada cambio se aplica al instante sin botón de guardar):

| Pestaña / Superficie | Controles y comportamiento |
|---|---|
| **Aspecto** | "Idioma de traducción", "Estilo de visualización" ("Debajo", "A continuación", "Reemplazar", "Al pasar el ratón"), "Mantener visible el texto original" y "Mostrar la insignia del idioma de origen", "Tamaño del texto", "Interlineado", "Fuente", "Densidad", 4 muestras de "Color de énfasis", "Tema del chat" ("Como Kick" / "Siempre oscuro" / "Siempre claro"), "Vista previa al escribir", "Al hacer clic en la vista previa", "Tecla que cambia por la traducción" y modo automático frente a "Traducir un canal solo después de activarlo en la barra". |
| **Servicios** | Orden de prioridad de motores mediante arrastrar y soltar con estado en vivo ("Listo" / "En pausa") por servicio, "Estrategia" ("Primero en la nube y, si hace falta, en el dispositivo (recomendado)", "Primero en el dispositivo y, si hace falta, en la nube", "Solo en el dispositivo (no se envía nada por internet)"), "Clave de API" de DeepL solo local (cuando DeepL está en la lista), "Correo electrónico de contacto (opcional)" local para MyMemory (`5,000 -> 50,000` palabras/día) y URL `https://` de instancia propia de Lingva. |
| **Filtros** | Interruptor "Ignorar bots del chat", "Usuarios bloqueados", "Canales permitidos (traducir solo en estos)" y "Canales bloqueados" (los canales excluidos muestran `"No se traduce aquí"` en la barra del chat), "Ocultar mensajes que contengan" (palabra completa), fichas seleccionables de "Idiomas de origen permitidos" y "Glosario" de reemplazo. |
| **Avanzado** | "Máximo de entradas de la caché" IndexedDB (`15,000` predeterminado) y "Conservar las traducciones durante (horas)" (`72 h`), "Traducciones simultáneas", "Límite por canal (solicitudes/min)" y "Copia de seguridad" JSON ("Exportar ajustes" / "Importar ajustes", que excluye estrictamente la clave de DeepL, el correo de MyMemory, la URL de Lingva y el consentimiento de estadísticas; los canales en pausa y el idioma de cada canal sí están en el archivo). |
| **Actividad** | Contadores en vivo (mensajes traducidos, servidos desde la caché, reparto por servicio, idiomas vistos en el chat) y **"Leer decisiones"**, un búfer circular de 50 entradas que explica por qué cada línea reciente se tradujo o se dejó tal cual. |
| **Acerca de** | "Versión" instalada, resumen de "Cómo se convierte un mensaje en traducción", interruptor "Compartir estadísticas de uso anónimas" y enlaces directos a los repositorios públicos de investigación. |
| **Teclado y barra** | `Alt+T` activa o desactiva la traducción del chat; `Alt+W` activa o desactiva la vista previa al escribir (elegidos frente a `Ctrl+T`/`Cmd+W` para no chocar con atajos del navegador). Botón de idioma en la barra de acciones: un clic alterna entre el idioma del canal y tu última elección; mantener pulsado abre la cuadrícula buscable de 43 idiomas (`Deutsch`, `日本語`). |

### Los 43 idiomas compatibles

| Familia de escritura | Idiomas incluidos (chat + interfaz completa) | Tratamiento regional / de escritura |
|---|---|---|
| **Latino (27)** | Inglés (`en`), francés (`fr`), español (`es`), portugués (`pt-PT`), portugués de Brasil (`pt-BR`), alemán (`de`), italiano (`it`), neerlandés (`nl`), polaco (`pl`), sueco (`sv`), checo (`cs`), eslovaco (`sk`), rumano (`ro`), turco (`tr`), vietnamita (`vi`), indonesio (`id`), finés (`fi`), noruego (`no`), danés (`da`), húngaro (`hu`), catalán (`ca`), esloveno (`sl`), estonio (`et`), lituano (`lt`), letón (`lv`), malayo (`ms`), filipino (`tl`) | `pt-BR` y `pt-PT` se mantienen separados; variantes de chat sin tildes y romanizadas entrenadas en `st3all-lin`; 42 de 43 localizados en fichas de tiendas. |
| **CJK / Han (4)** | Japonés (`ja`), chino simplificado (`zh-CN`), chino tradicional (`zh-TW`), cantonés (`yue`) | Tablas OpenCC `506` Trad + `592` Simp + `151` solo JP, Bopomofo (`U+3105..U+312F`), prior de flujo con decaimiento exponencial y contador de flujo cantonés. |
| **Cirílico (3)** | Ruso (`ru`), ucraniano (`uk`), búlgaro (`bg`) | Separaciones por letras exclusivas (`і, ї, є, ґ` para `uk`; vocal `ъ` + cópula para `bg`); cirílico mongol (`ө, ү`) aislado explícitamente del ruso. |
| **Árabe / RTL (3)** | Árabe (`ar`), hebreo (`he`), persa (`fa`) | Diseño RTL completo (`dir="auto"`, `unicode-bidi: isolate`), conjunto de compuertas RTL para 43 idiomas (`audit-rtl`, `audit-surfaces-rtl`), separación de letras persas (`پ چ ژ گ ک ی`) tras la barrera de urdu y detección de Arabizi `[3579]`. |
| **Otras escrituras no latinas (6)** | Coreano (`ko`), tailandés (`th`), hindi (`hi`), griego (`el`), bengalí (`bn`), tamil (`ta`) | Gestión de jamo coreano suelto; aumento sintético de hinglish y bengalí en latino en `st3all-lin`; `ko/th/el/he` alcanzan 100% de precisión en sondas de texto corto. |

### Instalación (tiendas y archivo zip manual de GitHub Releases)

- **Recomendada (actualización automática):** [Chrome, Brave, Edge (Chrome Web Store)](https://chromewebstore.google.com/detail/kick-chat-translator/nkkjmbkmacbdkboijmnhjnblcaiclhni) | [Firefox (Mozilla Add-ons)](https://addons.mozilla.org/firefox/addon/kick-chat-translator/)
- **Instalación manual desde un zip de GitHub Releases:** descarga `kick-chat-translator-*-chromium.zip` o `*-firefox.zip` en [Releases](https://github.com/kilworks/kick-chat-translator/releases/latest) y descomprímelo.
  - **Chrome / Brave / Edge (111+):** abre `chrome://extensions`, activa el modo de desarrollador, haz clic en **Cargar descomprimida** y selecciona la carpeta extraída.
  - **Firefox (128+):** abre `about:debugging#/runtime/this-firefox`, haz clic en **Cargar complemento temporal** y elige `manifest.json` (Firefox borra los complementos temporales al reiniciar).
  - *Nota:* desactiva la copia de la tienda si usas una copia descomprimida para no traducir dos veces cada línea. Las compilaciones manuales no se actualizan solas; consultan GitHub Releases como máximo una vez cada 6 horas para mostrar una insignia de actualización en el icono.

---

## 3. Índice maestro de conjuntos de datos empíricos, estudios y sondas

Cada decisión arquitectónica de Kick Chat Translator remite a un conjunto de datos, banco de pruebas o sonda ejecutable indexada en los repositorios públicos de `kilworks`:

| # | Estudio / Conjunto de datos | Repositorio público | Alcance y tamaño muestral exacto | Medición clave exacta | Veredicto / impacto en producción |
|---|---|---|---|---|---|
| 01 | **Sesión en directo en español de 8.5 h** | `kick-translator-research` (`14.1`) | `804` mensajes únicos de Kick, 1 canal en directo, `8.5 h` | Mediana **15 caracteres**, **61%** `<20` car., **67%** TODO MAYÚSCULAS, **28%** palabra única; `213/234` omisiones = repeticiones del mismo usuario | Estableció las restricciones centrales de brevedad y repetición |
| 02 | **Auditoría de ruido y ReDoS PR #37** | `kick-translator-research` (`E 4.121, 4.126`) | `15,155` líneas en vivo de Kick (`31` idiomas) + `16,060` líneas distintas | **7.1%** caracteres de ruido sin contenido; detectó **ReDoS de 18 minutos** en una línea de 73 `K` (corregido y verificado en `12,093,235` cadenas) | Publicado limpiador de ruido + regex de risa inmune a ReDoS |
| 03 | **Banco de chat multilingüe #1 (`dev`/`heldout`)** | `kick-translator-research` y `kct-detection-langue` | `14,728` brutas -> `2,000` estratificadas (`1,007` dev / `993` heldout, `711` / `700` acordadas); 2 anotadores ciegos (**kappa 0.960**) | Cambio de código **4.6%** (`91/2,000`); errores con confianza **0.4%** (`3/700`); `franc` bruto mal **116/700** -> Chrome `i18n` **15**, Firefox **26** | Ancló la función de coste LID, calibración y respaldo `i18n` |
| 04 | **Banco de chat de idiomas minoritarios #2** | `kick-translator-research` (`E 4.126`) | `963` líneas (`921` acordadas, `580` dentro de los 43, `95` fuera de los 43; **kappa 0.950**) | Con confianza **246** aciertos / **331** silencios / **3 (0.5%)** errores frente a **93** errores en bruto | Confirmó el piso de precisión en idiomas con menos recursos |
| 05 | **Matriz Tatoeba de 42 idiomas** | `kct-detection-langue` (`docs/data.json`) | `5,040` frases (`42` idiomas x `120`) | `master` **82.34%** (`4,150/5,040`, `497` errores brutos) -> `st3all-lin` **98.21%** (**39** errores brutos, **-92%**) | Banco de regresión fijado en la suite Vitest |
| 06 | **Corpus sin etiquetar Kick + Twitch (E9)** | `kct-detection-langue` (`journal.md`) | `1.7M+` líneas brutas (`990,245` en instantánea: `249,859` Kick + `740,386` Twitch, `45` idiomas) | `~360k` líneas pseudoetiquetadas x5 -> `4,098,036` filas de entrenamiento (`lid-st3all`); detectó ruido hinglish en Kick `en-IN` (`112/381`) | Entrenó el archivo publicado `st3all-lin.bin` (`3.01 MB`) |
| 07 | **Veredicto LID reservado tras el corte (`test2`)** | `kick-chat-translator` (`docs/language-identification.md`) | `5,974` líneas capturadas tras `2026-11-22 21:00 UTC` -> **5,248** líneas acordadas, **1,020** canales, `30` idiomas | Coste SW en producción: Brave **0.6261 -> 0.2629 (-58.0%)**, Chrome **0.4941 -> 0.2538 (-48.6%)**, Firefox **0.4723 -> 0.2680 (-43.3%)** | Publicado en KCT `v3.9.0` y TCT `v1.4.0` (`content.js` **-40.4%**) |
| 08 | **Barrido de 15 ejecuciones MLP neuronales (`LID2`)** | `kct-detection-langue` + InstaBox | `15` entrenamientos (`d32/64`, `h128/256`, `lr 0.0005..0.03`) en 3 oleadas | El mejor MLP `st3all-lr003-d32-h128` perdió en `test2`: simple **+0.0219** peor (`0.2871 vs 0.2652`), IC adaptado `[-0.0049, +0.0181]` | **Rechazado**; se mantuvo el modelo lineal `st3all-lin` |
| 09 | **Auditoría de deriva LID en canales largos** | `kct-detection-langue` (`REVUE.md` §8) | `313,989` líneas sin etiquetar en `2,050` canales | La contradicción frente al modelo simple sube **0.09% -> 1.76% -> 3.65% -> 5.20% -> 7.17%** pasadas `1,000` líneas seguras | Adaptación LID por canal **aplazada** pese a puntuar `0.188` en banco |
| 10 | **Sondas Google `sl=auto` y `sl` forzado** | `twitch-chat-translator-request` (`summary.txt`, `summary2.txt`) | `780` frases cortas (2-7 car.) + `354` solicitudes pareadas `single`/`multi`/`forced` | Chino Trad sin marcar -> **98.7%** `en` (`148/150`), marcado -> **100%** `en` (`60/60`), Yue -> **66.7%** `en` (`40/60`); lote == individual 354/354 | Demostró la causa raíz del borrado silencioso M1 (`329 -> 0` borrados) |
| 11 | **Listas OpenCC Han y pasadas A1/A2/A2b/B** | `kick-chat-translator` (`docs/han-detection.md`) y `*-request` | `~340,000` líneas Han (`60/20/20`), `ds3` (`508k` líneas), `ds4` (`256k` líneas), `design` (`3,608`), `frais` (`3,655`) | `506` Trad / `592` Simp / `151` solo JP: TW **+18.5 pp**, CN **+44.6 pp**, JP->JP **+16.8 pp**, fuga JP **1.13% -> 0.73%** (`+3,814 B` gzip) | Publicado en KCT `v3.7.0` y TCT `v1.2.0`; pasadas A1, A2 y B rechazadas |
| 12 | **Prior de flujo Han y contador cantonés** | `kick-chat-translator` (`docs/han-detection.md`) | `83` canales de Twitch (`47,578` líneas Han) + `100 x 300` flujos Yue simulados | Prior presente **95.6-99.7%**, precisión **100%** (`0.014 us/línea`); omisiones Yue **36.7% -> 0.1%**; **0%** falsas activaciones en TW/CN | Publicado en KCT `v3.7.0` y TCT `v1.2.0` |
| 13 | **Evaluaciones de calidad MQM multimotor** | `kick-translator-research` (`13.2`, `E 4.122..4.126`) | Google (`686`), MyMemory (`685`), Chrome Translator (`454`), Gemini Nano (`154` difíciles); 2 jueces ciegos (kappa `0.73-0.81`) | Penalización/línea: Google **0.90/1.30** < Chrome **1.38** < MyMemory **2.34** < Gemini Nano **2.82**; `sl` automático erróneo **6.75 -> 0.87** | Cambió el predeterminado a `cloud-first` (`v3.5.0`); rechazó Gemini Nano |
| 14 | **Auditoría de exclusividad OpenSubtitles** | `kick-translator-research` (`E 4.123, 4.127`) | `1,329` afirmaciones de reglas en `42` idiomas (`316` marcadas, kappa `0.626`) | Solo `3/6` eliminaciones propuestas superaron el corte reservado (`niy, dat, miks`: errores `11 -> 7`) | Depuró la tabla de reglas sin regresiones |
| 15 | **MAYÚSCULAS, abreviaturas y reintento por idioma de canal** | `kick-chat-translator` (`CHANGELOG.md` `v3.8.0`) | `170` líneas MAYÚSCULAS (`6` idiomas), `44` candidatas de abreviatura, `2,900` líneas reales | Pasar MAYÚSCULAS a minúsculas **104 mejor frente a 32 peor**; reintento redujo traducciones innecesarias **598 -> 310 (-48%)**; `2/44` abreviaturas (`slk, pqp`) | Publicado en KCT `v3.8.0` y TCT `v1.3.0` |
| 16 | **Censo de emotes globales y de canal 7TV** | `kick-chat-translator` (`docs/STREAM-LEXICON.md`) | `359` canales en vivo de Kick (`119` con conjuntos 7TV), **21,135** nombres de emote | `4,930` emotes en `>=3` canales, `1,145` en `>=10`; emotes sin quitar destrozados **44%** por Google; marcador `[n]` sobrevive **99/100** | Guió la protección de emotes y la hoja de ruta del léxico |
| 17 | **Sondas de ejecución, heap, expulsión y privacidad** | `kick-translator-research` (`appendix/D-scripts`, `32` sondas) | Coste DOM `600` filas, heap GC `1,200` msgs, arranque en frío y expulsión SW (`5` corridas), `8` formatos URL, `storage.onChanged` | Fila **0.2 ms p50**, frío **278 ms**, expulsión **+35 ms (0/5 perdidos)**, decaimiento heap **0.09**; detectó 4.o punto `storage.sync` DeepL y brecha `6/8` URL | Todas las correcciones de seguridad y rendimiento publicadas (`v3.6.3`, `v3.9.1`) |
| 18 | **Rendimiento y scroll del chat virtual Kick dic 2026** | `kick-chat-translator` (`docs/kick-chat-2026-12-perf.md`) | `9` pruebas en vivo lado a lado multinavegador (`120-270 s`, hasta `480` líneas/min) + `317` ensayos de rueda hacia arriba | Fuera del fondo **40.5% -> 2.7%** (Chrome), **25.8% -> 9.7%** (FF); retrocesos **0/317** (guarda `2 s`); `"..."` **516 -> 45 (-91%)**; coste `~5%` de 1 núcleo | Lanzamiento de emergencia `v3.9.2`; se rechazó la guarda `checkVisibility()` |
| 19 | **Telemetría GA4 opcional y tiendas en vivo** | `origin/stats` (`stats.png`, `users.json`) | `588` usuarios totales en tiendas (`380` KCT + `208` TCT), `300.0k` líneas opcionales/7d (`2026-12-19`) | La caché absorbe el **38%** de KCT (`252.4k/7d`) y el **19%** de TCT (`47.6k/7d`); Firefox supone del **35% al 37%** de usuarios activos | Valida el retorno de la caché y la paridad prioritaria con Firefox |

---

## 4. Identificación de idioma en el dispositivo: de `franc-min` a `st3all-lin` (3.01 MB Int8)

![Frontera de identificación de idioma en el dispositivo: st3all-lin frente a franc-min y barrido neuronal de 15 ejecuciones](../../figures/fig1_lid_browser_frontier.png)
*Figura 1: (a) Coste asimétrico de error en el conjunto reservado `test2` (`5,248` líneas acordadas, `1,020` canales) en Brave, Chrome y Firefox: el modelo publicado `st3all-lin` reduce el coste de error un 58.0%, 48.6% y 43.3% respectivamente. (b) Frontera entre tamaño del modelo y coste simple en dev a lo largo de las iteraciones lineales, `fastText lid.176.ftz`, la ejecución `st-kick-b16` contaminada con hinglish y los 13 MLP neuronales rechazados del barrido de 15 ejecuciones en InstaBox.*

### 4.1 Por qué `franc-min` topó con un techo infranqueable

`franc-min` incluye perfiles de trigramas para solo **4 escrituras** (latino, cirílico, árabe y devanagari; `66` perfiles en total), mientras asigna `16 de 20` escrituras directamente a un único idioma. En chat en directo (`61%` por debajo de 20 caracteres), fallaba de tres formas acumulativas:

- **Alto suelo de error:** **24%** de error bruto en Tatoeba (**29%** en líneas cortas), **17%** erróneas (`121/711`) en el chat real de desarrollo de Kick y **1,068** respuestas brutas erróneas en `test2` (ruta Brave).
- **Pesado impuesto en el script de página:** `franc-min` ocupaba `174,824 B` dentro de `content.js`, empujando el paquete inyectado hasta `269,928 B` en cada pestaña de Kick.
- **Descartes silenciosos fuera del inglés:** en una auditoría de 663 pares de descarte silencioso, **11 de 663 (1.7%)** se suprimieron falsamente como "ya está en tu idioma", los 11 en destinos distintos del inglés (`fr 4`, `pt 3`, `de 2`, `es 1`, `id 1`). Recortar idiomas no mapeados de `franc-min` liberó `0` bytes y convirtió silencios (`11 -> 1`) en respuestas erróneas (`13 -> 17`).

### 4.2 Función de coste asimétrica (prerregistrada antes del entrenamiento)

Macro-F1 trata un silencio inofensivo igual que borrar un mensaje que el espectador quería leer. En su lugar, `tools/lid/cost.py` evalúa cada candidato a través de **9 lectores simulados** (8 idiomas de destino predeterminados `fr, es, pt, de, en, ru, tr, ar` con `ignoreEnglish` activado, más 1 lector en francés con una lista blanca de origen `{en, es, pt}`) mediante pesos fijos:

| Resultado | Peso | Consecuencia operativa |
|---|---:|---|
| Mensaje borrado por error (omisión por mismo idioma, `ignoreEnglish` o descarte de lista blanca) | **10.0** | El espectador nunca ve una traducción que esperaba (restricción dura: **0** aumentos permitidos por lector/navegador) |
| Idioma de origen (`sl`) erróneo forzado en el motor en la nube | **5.0** | Corrompe la traducción resultante (p. ej. MQM salta de `1.02 -> 6.75` con `sl` erróneo) |
| Insignia de bandera de idioma errónea mostrada (sin borrado) | **1.0** | Ruido visual menor |
| Línea fuera de la lista blanca conservada (solo lector con lista blanca) | **1.0** | Traducción adicional no deseada |
| Silencio (`undefined`, la nube detecta automáticamente o devuelve sin cambios) | **0.5** | Respaldo seguro; la nube se encarga |

### 4.3 Arquitectura binaria `LID1` (`public/lid/st3all-lin.bin`)

La arquitectura ganadora es un modelo de regresión logística multinomial con hashing entrenado con Adam diferido (`lr = 0.2`, `epochs = 2`, tamaño de lote `8,192`, suavizado de etiquetas `0.1`, NumPy puro) sobre **`4,098,036`** filas de entrenamiento (`2,299,821` frases de Tatoeba aumentadas con eliminación de tildes NFD y romanización sintética de hindi/bengalí, más `~359,643` líneas pseudoetiquetadas de Kick y Twitch repetidas `5x`, limitadas a `30,000`/idioma, con exclusión estricta mediante `LeakError` de los textos de dev, reservados y banco Tatoeba).

**Extracción de características (`src/shared/lid/model.ts`):**
`NFKC -> minúsculas -> URLs a ' u ' -> dígitos [0-9] a '0' -> secuencias de 3+ caracteres idénticos a 2 -> colapsar espacios -> truncar a 256 puntos de código Unicode -> añadir espacios de borde -> extraer todos los n-gramas de caracteres de 1 a 4 + palabras completas con prefijo "w:" -> hash FNV-1a de 32 bits & 65535`.

**Estructura binaria exacta (`3,014,974` bytes, verificada mediante `git ls-tree -l`):**

```text
Offset       Size (bytes)  Field
--------------------------------------------------------------------------
0x00000000             4   Magic ASCII 'LID1'
0x00000004             4   uint32 LE buckets = 65,536 (2^16, potencia de 2 validada)
0x00000008             4   uint32 LE classes = 42
0x0000000C             4   float32 LE temperature = 0.533974 (ajustada por NLL en dev par)
0x00000010           130   42 etiquetas de clase ISO UTF-8 con prefijo de longitud
0x00000092           168   float32 LE bias[42]
0x0000013A       262,144   float32 LE scale[65,536]  (max(|W[b]|) / 127 por cubeta)
0x0004013A     2,752,512   int8 weight[65,536 * 42]  (vista Int8Array sin copia)
0x002E013A             4   uint32 LE checksum FNV-1a de 32 bits (0x3e61590f)
--------------------------------------------------------------------------
Total          3,014,974   bytes (3.01 MB binario puro, cero base64, cero WAR)
```

- **Carga diferida en el SW (`src/background/lid.ts`):** se carga una sola vez en el primer mensaje IPC `lid.detect` mediante `fetch(chrome.runtime.getURL('lid/st3all-lin.bin'))` (`37 ms` de decodificación, `+15 MB` de heap en el SW). Cualquier fallo de firma mágica, límites o suma de verificación falla en abierto devolviendo `undefined`.
- **Velocidad:** **0.013 ms p50**, **0.044 ms p95**, **0.088 ms p99** por línea (Node 22 en Ryzen 9 9900X3D; `~0.03 ms` de media frente al límite especificado de `0.3 ms` p95).
- **Reducción del paquete:** eliminar `franc-min` y su mapa ISO-639-3 de 70 líneas redujo `dist/assets/content.js` de **`269,928 B` a `160,989 B` (`-40.4%`)**.

### 4.4 Progresión completa de los 14 modelos (Tatoeba, Dev y `test2`)

| Modelo | Arquitectura / Tamaño bruto | Filas entr. | Tatoeba (5,040) | Precisión Dev (711) | ECE impar (Bruto -> Cal) | Dev simple (3 rutas) | `test2` simple (Brave / Chrome / FF) | `test2` adaptado (Brave / Chrome / FF) |
|---|---|---:|---:|---:|---|---:|---|---|
| `master` (`3.6.2`, `franc-min`) | Reglas + trigrama | - | 82.34% | - (121 mal) | - | 0.4647 | 0.6261 / 0.4941 / 0.4723 | - |
| `fastText lid.176.ftz` (ref) | WASM cuantizado (917 KB) | Externo | - | 79.5% | - | 0.3900 | - (CC BY-SA, rechazado) | - |
| `base-b14` (E1) | Lineal `2^14` (~754 KB) | 1,913,279 | 97.48% | 84.53% | 0.193 -> 0.035 | - | - | - |
| `base-b15` (E3, demo pública) | Lineal `2^15` (1.51 MB) | 1,913,279 | 97.90% | 85.09% | 0.207 -> 0.032 | 0.3425 | 0.459 / 0.472 / 0.472 *(det 0.5, sin sl)* | - |
| `base-b16` (E1b) | Lineal `2^16` (3.01 MB) | 1,913,279 | 98.15% | 85.23% | 0.205 -> 0.017 | 0.3257 | 0.3637 / 0.3641 / 0.3724 | 0.2209 / 0.2184 / 0.2273 |
| `acc-b15` (E8a) | Lineal `2^15` (1.51 MB) | 2,237,422 | 98.10% | 84.25% | 0.178 -> 0.028 | 0.3380 | - | - |
| `accrom-b16` (E8) | Lineal `2^16` (3.01 MB) | 2,299,821 | 98.17% | 87.76% | 0.205 -> 0.022 | 0.3058 | - | - |
| `st-kick-b16` (E9b, solo Kick) | Lineal `2^16` (3.01 MB) | 2,366,076 | 98.41% | 88.75% | 0.191 -> 0.027 | 0.3310 *(regresión)* | - *(ruido hinglish `en-IN`)* | - |
| `st1-b16` (E9a, Kick+Twitch) | Lineal `2^16` (3.01 MB) | 2,443,616 | 98.06% | 89.31% | 0.199 -> 0.029 | 0.2841 | - | - |
| `st-twitch-b16` (E9b, Twitch) | Lineal `2^16` (3.01 MB) | 2,513,026 | 98.45% | 89.17% | 0.194 -> 0.016 | 0.2752 | - *(prueba cero fuga Kick)* | - |
| `st2tw-b16` (ref. oleada 1) | Lineal `2^16` (3.01 MB) | 3,833,466 | 98.00% | 90.30% | 0.180 -> 0.030 | 0.2605 | 0.2789 / 0.2778 / 0.2958 | 0.1867 / 0.1855 / 0.1994 |
| `nn-b16-d32-h128` (E7) | MLP d32 h128 (2.40 MB) | 1,913,279 | 98.29% | 83.26% | 0.119 -> 0.042 | 0.4100 | - *(sobreconfiado, rechazado)* | - |
| `st3all-lr003-d32-h128` (mejor MLP) | MLP d32 h128 (2.40 MB) | 4,098,036 | 96.98% | 90.30% | 0.159 -> 0.024 | 0.2287 | 0.2835 / 0.2806 / 0.2970 *(perdió +0.022)* | 0.1966 / 0.1934 / 0.2025 *(IC cruza 0)* |
| **`st3all-lin` (EN PRODUCCIÓN SW + guardas)** | **Lineal `2^16` (3.01 MB)** | **4,098,036** | **98.21% (-92% err)** | **90.72%** | **0.170 -> 0.035** | **0.2108** | **0.2629 / 0.2538 / 0.2680** | **0.1878 / 0.1873 / 0.1970** *(aplazada)* |

IC bootstrap exactos al 95% agrupados por canal de `st3all-lin` publicado frente a `3.6.2` en `test2` (`5,248` líneas, `1,020` canales):
- **Brave (`none`):** `0.6261 -> 0.2629` (**-58.0%**, IC `[-0.3986, -0.3263]`; errores brutos **`1,068 -> 155`**, `-85.5%`).
- **Chrome:** `0.4941 -> 0.2538` (**-48.6%**, IC `[-0.2727, -0.2086]`; borrados erróneos **`749 -> 323`**, `-56.9%`).
- **Firefox:** `0.4723 -> 0.2680` (**-43.3%**, IC `[-0.2303, -0.1788]`; borrados erróneos **`555 -> 307`**, `-44.7%`).

![Salto de precisión en 42 idiomas de Tatoeba y calibración de fiabilidad por temperatura](../../figures/fig2_lid_tatoeba_and_calibration.png)
*Figura 2: (a) Salto pareado de precisión en los 18 idiomas más difíciles de Tatoeba (`5,040` frases, `120`/idioma) procedentes de `kct-detection-langue/docs/data.json`: indonesio y eslovaco suben +53 pp cada uno (`41.7% -> 95.0%`), finés +48 pp (`51.7% -> 100.0%`), mientras malayo -> indonesio (`40/120`) sigue siendo el par más difícil. (b) Calibración por escalado de temperatura en chat real (`dev`, `711` líneas): en el tramo publicado `p >= 0.90` (`n = 460`), la confianza media predicha (`97.7%`) coincide con la precisión observada (`97.2%`) dentro de 0.5 pp. Recuadro: coste en dev frente al umbral `det`, mostrando por qué mantener `sl` activo es esencial en Firefox.*

### 4.5 La cascada de detección en 6 pasos (`src/content/langDetect.ts`)

1. **`detectByLookup(trimmed)` (cero IPC):** escrituras exclusivas deterministas, diacríticos y palabras cortas validadas. Nunca se sobrescribe ni por el modelo ni por la API del navegador.
2. **`detectPreModel(trimmed)` (cero IPC):** marcadores romanizados RU/EL/JA, Arabizi (`[3579]`), saludos árabes de chat, risas breves y `PENCHANTS` (alimenta `detectLanguage`, mantiene `confidentLanguage` en silencio).
3. **`estHinglish(trimmed)` (cero IPC):** devuelve `undefined` en lugar de etiquetar erróneamente el hinglish como inglés o hindi.
4. **`shouldSkipLid(trimmed)` (cero IPC):** aísla el cirílico mongol (`[өү]` o `MOTS_MONGOLS`), líneas con `< 2` letras no diacríticas y líneas exclusivamente Han (`^\p{Script=Han}+$`, gestionadas por las tablas OpenCC y el prior de flujo de la Sección 5).
5. **`st3all-lin` en el service worker (IPC `lid.detect`, caché `LID_MEMO` de 512 entradas insensible a mayúsculas + deduplicación en vuelo):** acepta veredictos solo con `p >= 0.90` tanto para `LID_DET_THRESHOLD` como para `LID_SL_THRESHOLD`.
6. **Respaldo `chrome.i18n.detectLanguage` (`detectLanguageWithBrowser`, `BROWSER_MEMO` de 512 entradas):** se ejecuta únicamente cuando `confidentLanguage` sigue siendo `undefined` (Chrome/Firefox; ausente en Brave). Un veredicto fiable del navegador prevalece; en caso contrario, una conjetura solo se mantiene si coincide con la primera opción del navegador.

---

## 5. Resolución de la ambigüedad de la escritura Han: chino simplificado, tradicional, japonés y cantonés

![Resolución de la ambigüedad de la escritura Han: tablas OpenCC, prior de flujo y contador cantonés](../../figures/fig3_han_script_and_prior.png)
*Figura 3: (a) Precisión en conjunto reservado sobre `~340k` líneas solo Han (`docs/han-detection.md`): sustituir las listas manuales de `45/45` por `506` caracteres tradicionales, `592` simplificados y `151` exclusivos del japonés basados en datos eleva la cobertura de China continental +44.6 pp, Taiwán +18.5 pp y Japón +16.8 pp, al tiempo que reduce la fuga de japonés como chino del `1.13% -> 0.73%` (al precio documentado en naranja de que el cantonés leído como tradicional suba del `25.1% -> 36.6%`). (b) Líneas ocultas en `design` (`3,608` líneas, `3,140` veredictos almacenados): los borrados para lectores en inglés caen del `35.5% -> 0.5%` y los borrados para lectores en chino en salas japonesas bajan al `0.0%`. (c) Contador de flujo cantonés en `100 x 300` flujos simulados reservados: las líneas cantonesas omitidas caen del `36.7% -> 0.1%` con `0%` de falsas activaciones en controles de Taiwán y China continental.*

### 5.1 Anatomía de causas raíz (mecanismos M1 a M9)

Usuarios en [kick-chat-translator-request](https://github.com/kilworks/kick-chat-translator-request) y [twitch-chat-translator-request](https://github.com/kilworks/twitch-chat-translator-request) informaron de que los mensajes chinos y japoneses compuestos solo de caracteres Han desaparecían en silencio o se traducían al idioma equivocado. Auditar `3,215,059` líneas brutas de chat (`237` archivos, `2026-11-22`) reveló nueve mecanismos distintos:

- **M1 (Guarda de veredicto del motor):** cuando Google Translate devolvía `detected = en` en chino tradicional breve (`98.7%` de las líneas sin marcar en `summary2.txt`), la guarda posterior a la solicitud creía que la línea ya estaba en inglés y borraba la traducción válida: desaparecieron **329 de 1,133** líneas de `design` (`315` ZH, `14` JA) para lectores en inglés.
- **M2 (Silencio solo Han):** el **66.4%** de las líneas de chat en chino (`6,847/10,315`) contiene solo caracteres Han, frente al **2.0%** en japonés (`989/48,954`, de las cuales el `61.5%` tiene `<= 2` caracteres). Con las listas heredadas de 45 caracteres, el **59.7%** de las líneas chinas y el **98.7%** de las japonesas solo Han no obtenían respuesta segura.
- **M3 (Rango kana demasiado amplio `U+3040..U+30FF`):** las `@menciones` con kana clasificaron erróneamente **27 de 11,280 (0.24%)** líneas no japonesas como `ja` seguro, y el punto medio katakana (`U+30FB`) dentro de kaomojis `(・∀・)` disparaba `confidentLanguage = ja`.
- **M4 (Fugas Unihan en tablas manuales heredadas):** auditar Unicode UCD 18.0.0 (`103,352` puntos de código Han) reveló que la vieja lista tradicional de 45 caracteres incluía **1** kanji jōyō japonés (`開`) y **17** kanji jinmeiyō, mientras la lista simplificada de 34 incluía **2** kanji jōyō (`声`, `湾`).
- **M5 (Ausencia de Bopomofo):** Zhuyin (`U+3105..U+312F`, `U+31A0..U+31BF`) aparece en el **0.79%** de las líneas chinas distintas (`80` líneas; caracteres más frecuentes `ㄟ 22`, `ㄤ 9`, `ㄇ 8`, `ㄌ 8`, `ㄏ 7`) y no se reconocía.
- **M6 (Descartes por lista blanca):** configurar una lista de idiomas permitidos solo con `['zh']` descartaba el **52.9%** (`5,860/11,080`) del chat chino porque las líneas tradicionales llegaban etiquetadas como `zh-tw` o `undefined`.
- **M7 (Techos de las API del navegador):** `chrome.i18n.detectLanguage` (CLD3) marca como no fiable cualquier cadena menor de **50 bytes UTF-8** (`< 17` caracteres Han) y colapsa todas las variantes Han en `zh`. La API web `LanguageDetector` es `undefined` en Brave y `unavailable` en Chrome 158 y Edge 158.

### 5.2 Tablas OpenCC basadas en datos y Pasada A2 frente a Pasada A2b

Sustituir las tablas manuales por caracteres elegidos de tablas de diferencias de OpenCC sobre `~340,000` líneas distintas solo Han (`60%` entrenamiento / `20%` dev / `20%` prueba, presupuesto de entrenamiento japonés del `0.3%`) produjo **506 marcadores tradicionales** y **592 simplificados** (`+3,275 B` gzip, velocidad mediana `0.95x`). Una pasada posterior añadió caracteres Han exclusivos de Japón: la **Pasada A2** (`175` caracteres, `<= 1` acierto en entrenamiento ZH) incumplió su tope de fuga china `<= 0.02 pp` en `ds3` (`+0.07 pp` TW, `+0.03 pp` Yue), de modo que la **Pasada A2b** endureció la regla a `0` aciertos en entrenamiento ZH (**151** caracteres, `+539 B` gzip, total `+3,814 B` por debajo del límite de `+4,000 B`):

| Partición de evaluación y origen | `master` (`v3.6.3`) | Listas basadas en datos (`506/592` + `151` A2b) | Delta | Notas / Precio honesto |
|---|---:|---:|---:|---|
| Reservado Taiwán (`1,889` líneas) -> `zh-tw` | 59.3% | **77.8%** | **+18.5 pp** | Escritura errónea `zh`: `0% -> 0.16%` |
| Reservado HK estándar escrito (`3,907`) -> `zh-tw` | 18.8% | **34.8%** | **+16.0 pp** | `yue` sin cambios en `40.3%` |
| Reservado China continental (`4,505`) -> `zh` | 37.8% | **82.4%** | **+44.6 pp** | Escritura errónea `zh-tw`: `0.27% -> 0.47%` |
| Reservado cantonés (`6,492`) -> `yue` | 52.0% | **52.0%** | `0.0 pp` | **Precio:** cantonés leído como `zh-tw` subió `25.1% -> 36.6%` |
| Reservado Japón (`16,209`) -> fuga ZH | 1.13% | **0.73%** | **-0.40 pp** | Menos líneas japonesas leídas por error como chino |
| Nuevo `ds4` Japón (`29,301`, `>20` car.) -> `ja` (A2b) | 0.0% | **16.77%** | **+16.77 pp** | Fuga Taiwán `0.01%` (`1/100,000`), China continental y Yue `0.00%` |
| Chat real Twitch declarado ZH (`33,852` líneas) -> silencio | 62.9% | **46.3%** | **-16.6 pp** | `0.1%` (`~34` líneas) nombradas `ja` por A2b |

### 5.3 Prior de flujo con decaimiento exponencial y contador de flujo cantonés (`src/content/streamPrior.ts`)

Dado que las líneas individuales de 2 a 4 caracteres solo Han siguen siendo intrínsecamente ambiguas entre japonés, mandarín y cantonés (el `42%` de las líneas japonesas solo Han no tienen idioma decidible en aislamiento), `streamPrior.ts` mantiene en memoria un decaimiento exponencial sobre las respuestas seguras de la sala (`vida media = 200`, `mín = 30` observaciones, cuota familiar `>= 60%`; nunca se guarda ni se transmite; `0.014 us/línea`, `+306 B` gzip):

- **Repetición en canales (`83` canales de Twitch con `>= 200` líneas):** presente en el **99.7%** de las `4,773` líneas japonesas solo Han sin respuesta y en el **95.6%** de las `42,805` líneas chinas, con **100.0%** de precisión familiar una vez activo.
- **Líneas ocultas en `design` (`3,608` líneas, `3,140` veredictos almacenados):** lector inglés en sala ZH `537 (35.5%) -> 8 (0.5%)`; lector chino en sala JA `39 (2.01%) -> 0 (0.0%)`; lector japonés en sala ZH `14 (0.93%) -> 6 (0.40%)`.
- **Mejora por pista de origen:** forzar `ja` desde el prior de flujo cambió la salida en inglés en **42/56 (75.0%)** de las líneas japonesas solo Han mal leídas por la detección automática de Google (p. ej. `他責` cambió del chino `"He is responsible"` al japonés `"Blame on others"`, verificado en directo en Brave).
- **Contador de flujo cantonés:** en los `31` canales chinos (`109,916` líneas) con `>= 50` líneas solo Han, la proporción `yue` se mantuvo `<= 0.4%` en salas de mandarín frente a `~55%` en cantonés escrito. Con `umbral = 0.25` (`mín = 30`), los flujos simulados reservados (`100 x 300` líneas/origen) redujeron las omisiones cantonesas para lectores de chino tradicional del **36.7% -> 0.1%** (HK escrito `33.1% -> 0.1%`, mixto 50/50 `52.7% -> 4.5%`) con **0%** de falsas activaciones en Taiwán (`69.7%` sin cambios) y China continental (`82.0%` sin cambios).

---

## 6. Motores de traducción, evaluaciones de calidad MQM y modos de fallo de los servicios

![Calidad de motores (MQM) y auditoría de fallos de detección automática de Google](../../figures/fig4_google_verdict_and_mqm.png)
*Figura 4: (a) Penalización ponderada MQM ciega por línea (`25` crítico / `5` grave / `1` leve; kappa `0.73 a 0.81`) en 5 motores: Google supera al Translator integrado en el dispositivo de Chrome (`0.90 vs 1.38`), a MyMemory (`2.34`) y a Gemini Nano (`2.45 vs 2.82`), mientras que una detección automática errónea de Google dispara la penalización a `6.75` (corregida a `0.87` al forzar `sl`). (b) Auditoría controlada de Google `sl=auto` (`780` frases cortas + `50` líneas japonesas solo kanji): el 100% del chino tradicional marcado y el 98.7% del no marcado devuelven `en`.*

### 6.1 Cascada de servicios, cuotas, tiempos de espera y recuperación

Cuatro motores en la nube más el traductor integrado en el dispositivo de Chromium se encadenan en orden configurable por el usuario. Una llamada individual caduca a los **8 segundos**, un lote agrupado a los **12 segundos** y la espera del lado de la página a los **20 segundos**. Cuando un servicio falla o limita la tasa (`429`), un retroceso exponencial (`min(10_000, 1500 * 2**(cf - 1))`, piso de `6 req/min/servicio` o `24 req/min` entre 4) transfiere el tráfico de inmediato al siguiente motor y reintenta el orden principal tras **60 segundos**:

| Servicio | Clave / Configuración | Cuota y coste | Comportamiento medido y función |
|---|---|---|---|
| **Google Translate** | Ninguna (predeterminado) | Gratis, sin cuenta | Motor principal predeterminado (`cloud-first` desde `v3.5.0`). Menor penalización MQM (`0.90` pareado / `1.30` base); el endpoint por lotes resulta idéntico al individual en `354/354` solicitudes pareadas. |
| **DeepL** | Clave de API propia (solo `storage.local`) | Según tu plan de DeepL | Mejora opcional para pares de idiomas europeos; `deeplSmartRouting` ("Reservar DeepL para idiomas europeos") gasta cuota de DeepL solo en pares donde supera a los motores gratuitos. Nunca se sincroniza ni se exporta. |
| **MyMemory** | Correo de contacto local opcional | `5,000` palabras/día anónimo -> **`50,000` palabras/día** con correo | Respaldo gratuito (`2.34` de penalización MQM, `29.3%` graves; polaco el más difícil con `3.75`). El error de rechazo por mismo idioma (`137/399` líneas en francés) se corrigió en `v3.8.0`. |
| **Lingva** | URL `https://` propia (desactivado por defecto) | Depende del servidor | Las instancias públicas `lingva.ml` y `lingva.lunar.icu` se retiraron (`v3.6.3`, `v3.9.0`) tras devolver errores HTTP 500 y exponer tráfico de chat sin aviso. |
| **Chrome Built-in Translator** | Chrome / Edge `138+` (descarga de modelo en 1 clic por par) | Cero red, cero cuota | El más rápido (`22 ms` p50 en vivo, `n=8`, frente a `1,618 ms` en la nube) y totalmente sin conexión, pero puntuó peor que Google en los 6 idiomas probados (`1.38 vs 0.90`). Se envía como respaldo automático bajo `cloud-first`, o principal si el usuario elige "Primero en el dispositivo y, si hace falta, en la nube" o "Solo en el dispositivo (no se envía nada por internet)". Ausente en Firefox. |

### 6.2 Evaluaciones MQM ciegas (`kick-translator-research`, kappa 0.73 a 0.81)

Dos jueces ciegos independientes puntuaron salidas en 6 idiomas de origen (`en, ja, th, fi, tr, pl`) x 4 idiomas de destino (`en, fr, es, pt-br`) usando pesos MQM simplificados (`25` crítico, `5` grave, `1` leve):

| Motor / Experimento | Salidas puntuadas | Penalización media / línea | % error grave | Hallazgo decisivo |
|---|---:|---:|---:|---|
| **Google (pareado frente a Chrome)** | `454` | **0.90** | **12.4%** | Superó a Chrome Translator en todos los idiomas de origen (mayor brecha en japonés: `0.68 vs 1.78`). |
| **Chrome Translator (en el dispositivo)** | `454` | **1.38** | **19.8%** | En `100` líneas difíciles bajo los mismos jueces: `1.87 vs 1.02` Google. Impulsó el cambio a `cloud-first` en `v3.5.0`. |
| **Google (línea base completa 6x4)** | `686` | **1.30** | **15.2%** | Finés el más difícil (`2.03 a 2.73`). En `34/686` salidas donde Google detectó mal el idioma, la penalización saltó a **6.75** frente a `1.02`. |
| **MyMemory (+91 polaco)** | `685` | **2.34** | **29.3%** | Las `594` salidas previas al tope puntuaron `2.12` (`27.2%` graves); las `91` líneas en polaco puntuaron `3.75` (`43.4%` graves). |
| **Google (154 difíciles frente a Gemini Nano)** | `154` | **2.45** | **23.1%** | Referencia en el 22% de líneas de chat más difíciles. |
| **Gemini Nano (Prompt API, rechazado)** | `154` | **2.82** | **31.2%** | `43` mejores frente a `71` peores; `452 ms` p50 / `1,229 ms` p95; cambió mejoras en jerga (`3.5 vs 8`) por errores de traducción (`74.5 vs 46`) y de registro (`19 vs 2`). **No publicado.** |
| **`sl` forzado en líneas de Google sin pista** | `268` (`31` cambiadas) | **10.74 -> 0.87** | - | `24` mejores, `6` iguales, `1` peor al suministrar el idioma de origen real. |
| **Reintento R1b ante salida idéntica (`>=2` palabras)** | `577` (`23` disparos, `13` cambiadas) | **8.38 -> 2.85** | - | `10` mejores, `2` peores (`1.0` y `0.5` pts), `1` igual; emparejado con la guarda de reintento `v3.8.0` que redujo traducciones innecesarias `598 -> 310` en `2,900` líneas. |

---

## 7. Lingüística del chat en directo: brevedad, transliteración, risas, tecleo aleatorio y ruido de emotes

![Realidad lingüística del chat en directo y correcciones de filtros adversarios](../../figures/fig8_chat_linguistics_and_filters.png)
*Figura 8: (a) Patologías estructurales medidas en chats reales de Kick y Twitch (sesión de `804` mensajes, auditoría de ruido de `15,155` líneas, banco multilingüe de `2,000` líneas, `10,315` líneas chinas). (b) Caída de errores, fugas y falsos positivos en seis sondas adversarias de filtros y detectores.*

### 7.1 Risas escritas y el incidente ReDoS de 18 minutos

En el chat en directo la risa se escribe en al menos **45 formas atestiguadas en 9 sistemas de escritura** (`jajaja`, `kkkk`, `ｗｗｗ`, `ㅋㅋㅋ`, `5555`, `ххаха`, `哈哈`, `هههه`), de las cuales **22** marcan un idioma con fiabilidad. Añadir el léxico de risas elevó la detección útil del idioma de origen en mensajes mixtos (`"jajaja que bueno eso"`) de **1/10 -> 10/10** (antes solo `3/10` eran utilizables, de los cuales `2` estaban mal: `es -> pt`, `pt -> fr`). Sacar las notas de procedencia en prosa de la tabla de ejecución (`LAUGHTER_NOTES`) ahorró **2,147 bytes** en el paquete compilado (`235,134 -> 232,987 B`), verificado por la compuerta `poids-notes`.

- **Trampa de nombres de host:** `www` de ancho medio hacía que **3 de 4** URL reales (`www.kick.com`) se etiquetaran como japonés; se rebajó a solo ruido mientras `ｗｗｗ` de ancho completo mantuvo la marca `ja`.
- **Error ReDoS detectado por una línea de chat real (escaneo de `16,060` líneas):** `k{2,}(?:[a-jl-z]?k{2,})*` bloqueó una pestaña del navegador durante **18 minutos** con un único mensaje real de 73 letras `K` seguido de un carácter de etiqueta invisible (`3,047 ms` con 42 letras, `> 12 s` con 73, creciendo `~1.6x/car.`). La expresión regular reescrita sin retroceso se demostró idéntica en las **12,093,235** cadenas hasta longitud 9 sobre un alfabeto de 6 letras, y `1,548` cadenas hostiles de fuzzing terminaron en `< 100 ms` cada una.

### 7.2 Transliteración: Arabizi, Shlyokavitsa y escrituras romanizadas

| Sistema | Diseño y coste | Resultado medido | Trampa adversaria y resolución |
|---|---|---|---|
| **RU / EL / JA romanizados** | `32` marcadores exclusivos (`>= 5` letras, `617 B`) | **0/5 -> 5/5** frases (`0/20` trampas) | Se comprobaron `0` frases eslavas reales en latino en `595` RU + `41` UK + `17` BG en vivo; preconversión abandonada. |
| **Arabizi (árabe en latino)** | Conjunto estricto de dígitos `[3579]` (`227 B`) | **12/12** Arabizi, **0/29** trampas de esports (`c9, g2, d4, k9, s1mple`) | Una sonda de inglés gamer (`ak47, cloud9, ps5, gta5, mp5, top5, bf3, rx7, l33t`) disparó **10/16** -> prohibir dígitos al final de palabra bajó los FP de **10/16 -> 1/16** (solo `l33t`) con `10/10` de cobertura en control. Preconvertir Arabizi a escritura árabe se **rechazó** tras dispararse los errores de traducción MQM de **1 -> 23** en 30 salidas marroquíes. |
| **Shlyokavitsa (búlgaro latino)** | Conjunción de 2 marcadores débiles (suelo de `>= 5` letras) | **3/4** en reservado (`0/187` FP en dev; solo paradigma logró `0/4` en reservado) | La sonda de idiomas vecinos (`sk, pl, sr/hr, cs, en` con `dobre, sme, sam, sega`) disparó **14/14**; compromiso documentado (exigir 3 marcadores reduce FP `14 -> 2` pero baja cobertura `9/10 -> 4/10`). |

### 7.3 Tecleo aleatorio, protección de emotes, MAYÚSCULAS y expresiones breves

- **Evolución del filtro de tecleo aleatorio:** la afirmación previa a la auditoría de `11/15` descartes midió **0/11** (`asdasdasd -> pt`, `zxcvbnm -> es`). Una regla de ausencia de vocales se rechazó por borrar palabras checas reales (`krk, prst, smrt, vlk`). Una proporción pura de misma fila QWERTY (`0.7`) superó 33 palabras adversarias (`424 B`), pero golpeó **77 de 3,438** palabras de la interfaz publicada (`Traduire, Pourquoi, porque, primeiro`) y **62 de 27,297** palabras de Tatoeba. Combinar baja proporción de vocales + grupo repetido O recorrido de teclas adyacentes mantuvo **17/17** tecleos atestiguados y **0/68** palabras reales.
- **Reparación del limpiador de emotes (`emoteParser.ts`):** auditar `store-listing.md` (`12,061` tokens) descubrió dos reglas regex destructivas que sobrevivieron **13 versiones** (`v2.1.0` a `v2.9.2`): una regla en minúsculas `>= 13` caracteres que borraba palabras en inglés, español y portugués (`communications, completamente`) y una regla del sufijo `-ez` que borraba `13` verbos franceses en 2.a persona plural e invertía aoristos negativos turcos (`içmez -> iç`, `geçmez -> geç`). Quitar ambas redujo las palabras destruidas de **30 -> 13** (las 13 restantes eran marcas en CamelCase `iPhone, PlayStation`, protegidas por lista blanca de marcas en `v3.3.0`).
- **Supervivencia de marcadores (`100` líneas de dev):** Google conservó `[n]` **99/100**, `{n}` **98/100**, `⟦n⟧` **98/100**, `__n__` **97/100**, `#n` **95/100**, área privada **67/100**. MyMemory conservó `[n]` **93/100**, pero separó los corchetes `⟦n⟧` en **34/100** líneas (`61/100` en bruto), lo que motivó una corrección de reensamblado verificada sin fallos en `95` salidas reales.
- **Expresiones breves y abreviaturas:** una tabla de reemplazo directo de `90` entradas con latencia cero corrige **26/90** fallos de transliteración no latina (`bonjour -> ja` katakana) y evita llamadas de red en `90/90`. La expansión de abreviaturas en inglés (`ngl`, `idc`) redujo fugas sin traducir de **952/1,386 -> 0**. De `44` candidatas de jerga no inglesa, solo `2` (`slk`, `pqp` en portugués: MQM `10.50 -> 0.72`) superaron las compuertas estrictas de evidencia.
- **Normalización de MAYÚSCULAS (`v3.8.0`):** pasar a minúsculas líneas gritadas (`>= 2` palabras) antes de traducir obtuvo **104 mejor frente a 32 peor** en `170` líneas de 6 idiomas ante jueces ciegos.

![Cuadro de mando empírico multieje: detección por idioma y mejoras de la arquitectura publicada](../../figures/fig10_per_language_gain_matrix.png)
*Figura 10: (a) Cuadro de mando exacto por idioma en los 16 principales idiomas de chat real (`dev`, `711` líneas, `accrom-b16` adaptado) junto con Tatoeba (`5,040` frases): azul = mayor precisión / mayor ganancia / menor silencio, rojo = residuo más difícil (nótese que el `61.9%` de silencio del hindi en dev proviene casi por completo del hinglish romanizado). (b) Matriz consolidada de impacto de los seis mayores avances de ingeniería publicados.*

---

## 8. Rendimiento en tiempo de ejecución, estabilidad de memoria y el rediseño del chat virtual de Kick de diciembre de 2026

![Envolvente de rendimiento en ejecución: anatomía de latencia, estabilidad de heap y supervivencia de marcadores](../../figures/fig5_latency_heap_and_coalescer.png)
*Figura 5: (a) Anatomía de latencia de extremo a extremo y por subsistema en escala logarítmica: la inferencia LID (`0.013 ms`) y el trabajo DOM por fila (`0.2 ms`) quedan órdenes de magnitud por debajo del presupuesto de fotograma de `16.7 ms` a 60 Hz, mientras que el agrupador de `40 ms` explica casi la totalidad de los `44 ms` de latencia e2e sin conexión. (b) Pendiente de heap en `1,200` mensajes tras GC forzado (`probe-long-session.mjs`): la pendiente de la extensión cae 11x (`0.582 -> 0.051 KB/msg`, razón de decaimiento `0.09`), estabilizándose en `2,464-2,484 KB` frente a `3,522 KB` de un control con fuga. (c) Supervivencia de marcadores de emotes/tokens en Google y MyMemory.*

### 8.1 Envolvente de rendimiento base (32 sondas ejecutables)

| Métrica | Instrumento / Protocolo | Valor medido exacto | Presupuesto / Techo |
|---|---|---|---|
| **Inferencia LID (`st3all-lin`)** | `model.ts` (`1,007` líneas dev x 5, Node 22) | **0.013 ms p50**, **0.044 ms p95**, **0.088 ms p99** | `< 0.3 ms` p95 |
| **Coste DOM por fila** | `row-cost.mjs` (`600` filas, techo DOM `60`, layout forzado) | **0.2 ms p50**, **0.3 ms p95**, **0.4 ms máx** (plano en los 4 cuartos) | `16.7 ms` (60 Hz; margen **55x**, `~5,000` filas/s) |
| **Latencia e2e sin conexión en caliente** | `metrics-offline.mjs` (`n = 26`, motor local simulado) | **44 ms p50**, **45 ms p95**, **82 ms máx** (`41 ms` espera agrupador = `~3-4 ms` de código) | - |
| **Ventana agrupadora de `40 ms`** | Ablación en ráfagas de 3 (`24` traducciones) | Quitar `40 ms` ahorra `44 ms` en chat disperso pero dispara llamadas **6 -> 15 (2.5x)** | Mantenida (`40 ms`) |
| **Primer pintado en frío** | `cold-start.mjs` (perfil limpio, `5` ejecuciones) | **278 ms p50** (`269-300 ms`) frente a **47 ms** en control caliente (`+231 ms` arranque único) | `< 1,000 ms` |
| **Expulsión de service worker MV3** | `worker-eviction.mjs` (CDP `Target.closeTarget`, `5` ejecuciones) | **81 ms** tras expulsión frente a **46 ms** en caliente (**+35 ms** despertar), **0/5** mensajes perdidos | `< 250 ms`, `0` perdidos |
| **Carrera de arranque (`document_idle`)** | `probe-startup-race.mjs` (`19` msgs, `8` antes de marca `41 ms`) | **0/19** mensajes perdidos | `0` perdidos |
| **Heap GC en sesión larga** | `probe-long-session.mjs` (`1,200` msgs, CDP `getHeapUsage`) | Pendiente **0.582 -> 0.051 KB/msg** (decaimiento `0.09`), meseta en msg `750` (`2,464-2,484 KB`) frente a fuga `3,522 KB` (`0.63`) | Meseta acotada |
| **Limitador de vista previa al escribir** | `compose-calls.mjs` (rebote `320 ms`, tope `30/min`) | `< 10` ppm: manda la compuerta (`23`/min a 6 ppm); `10-40` ppm: plano `30/min`; `> 40` ppm: el rebote colapsa a `6-11`/min | `<= 30` req/min |

### 8.2 El rediseño del chat virtual de Kick de diciembre de 2026 y la reparación `v3.9.2`

![Rediseño del chat de Kick diciembre 2026: cortes en el fondo, ensayos de retroceso de scroll y coste de 3.9.2](../../figures/fig6_kick_dec2026_perf_and_scroll.png)
*Figura 6: (a) Porcentaje de muestras cada 200 ms a `> 4 px` del fondo de `#chatroom-messages` (`docs/kick-chat-2026-12-perf.md`): la lista TanStack Virtual de Kick dejaba a `v3.9.1` cortada el `40.5%` del tiempo en chats rápidos de Chrome (`32.7%` lento, `25.8%` Firefox); `keepAtBottom` en `v3.9.2` baja esto a `2.7%`, `0.5%` y `9.7%`. (b) Ensayos suaves de rueda hacia arriba (`300 px` arriba, lectura `1 s` después): retardo cero tiraba hacia abajo el `23.7%` (`33/139`), el retardo de `400 ms` de Kick tiraba el `4.6%` (`10/217`) y la guarda de `2 s` de `v3.9.2` logró `0.0%` (`0/317`). Recuadro: tiempo de tareas del hilo principal en la prueba 9 (`240 s`, `~480` líneas/min) muestra que `v3.9.2` iguala a `v3.9.1` (`44.5 s vs 44.0 s`) reduciendo los indicadores `"..."` un `-91%` (`516 -> 45`).*

A mediados de diciembre de 2026, Kick sustituyó el DOM de su chat por una lista integrada **TanStack Virtual** + React (`div#chatroom-messages.overflow-y-auto.contain-strict` -> dimensionador `div.no-scrollbar` -> `div.absolute[data-index]`). Leer el chunk de chat de producción de Kick y ejecutar 9 mediciones en vivo lado a lado en varios navegadores (`test/e2e/perf-probe.mjs`, `perf-trace.mjs`, `docs/kick-chat-2026-12-perf.md`) determinó la mecánica exacta:

- **Ventana y lotes:** `26 a 27` filas montadas a `~7 msg/s` desde un almacén de `300` entradas (`1,500` en pausa; la última fila queda fija en `data-index="299"` al llenarse). Por encima de `20` mensajes en `5 s`, Kick suelta lotes cada `550 ms` (`1` cada `250 ms` con el ratón encima). Estimación sin medir = `80 px`, fila real `~28 px` (`~46 px` con traducción debajo), sobrescaneo = `10` filas.
- **Por qué desaparecía la última línea (`56.2%` inicial / `40.5%` activo en Chrome):** el efecto de scroll de Kick solo se dispara cuando cambian el array de mensajes, la altura del contenedor, la bandera de pausa o la opción de scroll suave, nunca cuando una fila visible crece en altura. De `144` aperturas de hueco en `100 s`, en `125` aterrizó una traducción en menos de `2` fotogramas y `64` correspondían al crecimiento de la fila traducida (`+23 px` en `52` casos). Incluso un script sintético que insertaba una línea vacía de `18 px` sin la extensión se quedaba fuera del fondo el `55% a 67%` del tiempo.
- **Por qué falló en Firefox la guarda de pausa de scroll de `400 ms` de Kick:** las animaciones suaves de rueda hacia arriba en Firefox duraban hasta `790 ms`, haciendo que un retardo de `400 ms` devolviera abajo a `2/60`, `5/77` (Firefox) y `3/80` (Chrome) lectores. Subir el enfriamiento de rueda/panel táctil en `keepAtBottom` (`src/content/observer.ts`) a **2 segundos** eliminó los retrocesos por completo (**0/77**, **0/80**, **0/80**, **0/80** = **0/317**).
- **Por qué `LOADING_DELAY_MS` pasó de `250 ms` a `1,000 ms`:** en la prueba 4 en directo (`1,061` líneas), la latencia de montaje a traducción fue `444 ms` p25, `649 ms` p50, `938 ms` p75, `1,305 ms` p90, `1,557 ms` p95: el **88%** superaba `250 ms` (`1,171` destellos del indicador en `5 min`), mientras el **79%** respondía en menos de `1 s`. Mover el umbral a `1,000 ms` (el modo al pasar el ratón se queda en `250 ms`) recortó las mutaciones DOM de `"..."` de **-78%** (`1,171 -> 252` en prueba 4) a **-91%** (`516 -> 45` en prueba 9), reduciendo layouts `-13%`, recálculos de estilo `-9%` y tiempo de hilo principal `-5%`.
- **Dónde se va el resto de CPU (y por qué se rechazó `checkVisibility()`):** en la prueba 9 (`240 s`, `~480` líneas/min, PC en reposo), el tiempo ocupado del hilo principal fue `31.5 s` sin extensión frente a `44.0 s` (`v3.9.1`) y `44.5 s` (`v3.9.2`), es decir, **12 a 13 s cada 240 s (~5% de un núcleo de CPU)**. La hoja de estilos de la extensión solo representaba **2.5 ms de 110 ms (2.3%)** del emparejamiento de selectores; el coste dominante es `:root[data-theme="next"]:has([data-page-content])` de la propia Kick (`~0.44 ms`/eval, invalidando `~17` elementos por escritura en el DOM). Aunque `checkVisibility()` consumía `74 de 163 ms` del tiempo propio de la extensión, quitarlo con una caché `ResizeObserver` dio **cero aceleración total** (`1,555 vs 1,496 ms` prueba 2; `1,542 vs 1,527 ms` prueba 4) porque `:has()` ensucia el estilo igualmente, por lo que la optimización se descartó.

| Métrica prueba 9 (`240 s`, `~480` líneas/min, PC tranquilo) | Sin extensión | `v3.9.1` (copia 1 / copia 2) | `v3.9.2` (copia 1 / copia 2) |
|---|---:|---|---|
| Tiempo de tareas del hilo principal | 31.5 s | 44.9 s / 43.1 s | 44.9 s / 44.0 s |
| Tiempo de recálculo de estilos | 11.4 s | 17.7 s / 17.3 s | 18.6 s / 18.5 s |
| Recálculos de estilo / Layouts | 10,009 / 1,879 | 13,126 / 3,456 ; 12,030 / 3,443 | 13,273 / 3,355 ; 12,221 / 3,340 |
| Indicadores `"..."` insertados | 0 | 515 / 517 | **43 / 46 (-91%)** |
| Líneas traducidas / Latencia mediana | 0 / - | 609 (450 ms) / 607 (454 ms) | 604 (454 ms) / 610 (440 ms) |

---

## 9. Ingeniería del paquete, cronología de versiones (v2.0.0 a v3.9.2) y familia de 6 plataformas

![Trayectoria del peso del paquete y crecimiento de la verificación (KCT v2.0.0 a v3.9.2)](../../figures/fig7_bundle_and_engineering_evolution.png)
*Figura 7: (a) Tres reducciones estructurales de peso recortaron `content.js` de `364.6 KB -> 161.0 KB` (`-55.8%`) y `popup.js` de `1,006.2 KB -> 164.3 KB` (`-84.0%`). (b) Las pruebas unitarias Vitest aprobadas crecieron 45x de `57` (`11` archivos) en `v2.0.0` a `2,550` (`143` archivos) en `v3.9.2`, junto con `43` compuertas de navegador sin conexión Playwright y `43` idiomas completos de interfaz.*

### 9.1 La familia pública de 6 extensiones `kilworks` Chat Translator (`sister.txt`)

**Archivos idénticos byte a byte** listados en [sister.txt](../../sister.txt) (`pipeline.ts`, `filters.ts`, `langDetect.ts`, `streamPrior.ts`, `public/lid/st3all-lin.bin`, los 43 idiomas de `src/content/i18n/*` y `src/shared/i18n/*`, clientes de servicios, interfaz de opciones) se comparten en toda la familia mediante `node scripts/sister.mjs copy <dir>` y se verifican automáticamente en cada PR mediante `.github/workflows/sister.yml`. Las diferencias específicas de plataforma viven limpiamente en `selectors.ts`, `shared/bots.ts` y `platform/`:

| Repositorio público (`kilworks/...`) | Plataforma | Versión | Estado en tiendas | Arquitectura específica de plataforma |
|---|---|---|---|---|
| **[kick-chat-translator](https://github.com/kilworks/kick-chat-translator)** *(este repo)* | Kick (`kick.com`) | **3.9.2** | [CWS](https://chromewebstore.google.com/detail/kick-chat-translator/nkkjmbkmacbdkboijmnhjnblcaiclhni) y [AMO](https://addons.mozilla.org/firefox/addon/kick-chat-translator/) | Directos y VOD; TanStack Virtual `keepAtBottom` + guarda `2 s`; emotes 7TV; `Alt+T` / `Alt+W`; `all_frames: false`; Firefox `>= 128`; GA4 opcional. |
| **[twitch-chat-translator](https://github.com/kilworks/twitch-chat-translator)** | Twitch (`www`/`m`/`dashboard.twitch.tv`) | **1.4.1** | [CWS](https://chromewebstore.google.com/detail/twitch-chat-translator/cbfmiinjkceibkpdodaegnmpbeiempib) y [AMO](https://addons.mozilla.org/firefox/addon/twitch-chat-translator-pkkls/) | 7 superficies (`all_frames: true`); APIs `gql.twitch.tv` + `7tv.io`/`BTTV`/`FFZ` con respaldo de caché ante 429; borrado sincronizado por moderación; Tab cede ante 7TV/BTTV; `Alt+Shift+T`; Firefox `>= 128`; GA4 opcional. |
| **[douyin-chat-translator](https://github.com/kilworks/douyin-chat-translator)** | Douyin (`live.douyin.com`) | **1.0.0** | [CWS](https://chromewebstore.google.com/detail/douyin-chat-translator-by/djahhidpfdeeppcjcpmmbkjhfdkhjmia) / revisión AMO | Lista virtual (`~20` filas); evita clases hasheadas; omite avisos de regalos/seguimientos; idioma de sala chino fijo; `followBottom.ts`; sin telemetría; Firefox `>= 128`. |
| **[bilibili-chat-translator](https://github.com/kilworks/bilibili-chat-translator)** | Bilibili (`live.bilibili.com`) | **1.0.0** | [CWS](https://chromewebstore.google.com/detail/bilibili-chat-translator/eafomclgcpopmplgmhkhfbdljffolmnf) / revisión AMO | Lista plana `#chat-items` (tope `300` filas); omite `.gift-item`/`.chat-emoticon`; idioma de sala chino fijo; `followBottom.ts`; sin telemetría; Firefox `>= 128`. |
| **[soop-chat-translator](https://github.com/kilworks/soop-chat-translator)** | SOOP (`play.sooplive.com`) | **1.0.0** | [CWS](https://chromewebstore.google.com/detail/soop-chat-translator-by-k/gadeogiimembkjpkgdbnnokgcabfcohc) / revisión AMO | `#chat_area` (tope `200` filas); idioma de sala coreano por defecto; `followBottom.ts` compensa cortes `>60 px`; ignora el traductor nativo de SOOP; sin telemetría; Firefox `>= 128`. |
| **[youtube-chat-translator](https://github.com/kilworks/youtube-chat-translator)** | YouTube (`youtube.com/live_chat*`) | **1.0.0** | Lanzamiento manual en zip | Light DOM de Polymer (`yt-live-chat-text-message-renderer` y Super Chats); `#chatframe` + ventana emergente (`all_frames: true`); `followBottom.ts`; sin telemetría; Firefox `>= 128`. |

### 9.2 Cronología de versiones (`v2.0.0` a `v3.9.2`: 1,041 commits, 39 lanzamientos)

| Versión (Fecha) | Cambios arquitectónicos principales y mejoras exactas medidas |
|---|---|
| **3.9.2** (`2026-12-19`) | Reparación de emergencia ante el rediseño TanStack Virtual de Kick de dic 2026: `keepAtBottom` + guarda de rueda `2 s` (fuera del fondo **40.5% -> 2.7%** Chrome, **25.8% -> 9.7%** FF, **0/317** retrocesos) + retardo `"..."` de `1,000 ms` (**516 -> 45**, `-91%`). |
| **3.9.1** (`2026-12-17`) | Corregido el scroll desbocado del cuadro de escritura ([#150](https://github.com/kilworks/kick-chat-translator/issues/150)); movido el correo de MyMemory de `storage.sync` a `storage.local` junto a la clave de DeepL; mantenida la URL de Lingva fuera de páginas de Kick; correcciones de alarma GA4 en inactividad a medianoche y espaciado de emotes adyacentes. |
| **3.9.0** (`2026-12-12`) | Publicado **`st3all-lin`** (`3.01 MB` int8, FNV-1a) en el SW sustituyendo `franc-min`: coste `test2` **-58% Brave / -49% Chrome / -43% Firefox**, `content.js` **269,928 -> 161,212 B (-40%)**; correo de contacto de MyMemory; eliminada la instancia caída `lingva.lunar.icu`. |
| **3.8.0** (`2026-12-03`) | Conversión a minúsculas de MAYÚSCULAS (**104 vs 32**); límite por canal cuenta solicitudes reales (corrigió `173/818` rechazos en chats rápidos); corrección de falsas repeticiones `data-index` (`132` líneas/2.5 min); reintento por canal (**598 -> 310**); corrección mismo idioma en MyMemory (`137/399`); **Node 26, Tailwind 4, Preact 11, TypeScript 7** (comprobación de tipos `6x` más rápida; `12/14` capturas idénticas píxel a píxel). |
| **3.7.0** (`2026-11-26`) | Modo de activación bajo demanda; renovación completa de escritura Han (tablas OpenCC `506/592/151` + prior de flujo + contador cantonés); aislamiento de almacenamiento `TRUSTED_CONTEXTS` en Chromium; marca sustituyendo `:has()` (`~180 ms/10 s` de recálculo ahorrados); sección de investigación en Acerca de. |
| **3.6.3** (`2026-11-23`) | Pasada de seguridad y peso: carga diferida de 1 idioma en la ventana emergente (`popup.js` **1,006,153 -> 164,330 B, -84%**), clave DeepL solo en dispositivo, lista blanca SW de `9` tipos, retirada de `lingva.ml`, palabras bloqueadas completas, guarda de Tab obsoleto, procedencia firmada y OpenSSF Scorecard. |
| **3.6.2** (`2026-11-22`) | Retardo `"..."` de `250 ms` (`780 -> 145`/min a `25` msg/s, **-30%** tareas, **-60%** layouts); tiempos límite de `8 s / 12 s / 20 s`. |
| **3.6.0 / 3.6.1** (`2026-11-20`) | Rediseño de Opciones (interruptores, muestras de color, fichas seleccionables); ventana emergente garantizada `<= 576 px` (0 barras de desplazamiento en los 43 idiomas); insignia de filtro de lista blanca; nombres nativos de idiomas (`Deutsch`, `日本語`). |
| **3.5.0** (`2026-11-08`) | Cambio de predeterminado de `local-first` a **`cloud-first`** (MQM `0.90 vs 1.38` en `454` salidas); respaldo nube -> dispositivo; verificación cruzada con `i18n.detectLanguage`. |
| **3.3.0 / 3.4.0** (`2026-10-16..11-06`) | Traslado de 42 tablas i18n del chat al SW (`content.js` **364.6 -> 236.3 KB, -35%**); lista de bots de Kick; GA4 opcional; recuperación de respaldo en 60 s; errores en 500 líneas de chat a ciegas `17 -> 6`. |
| **3.1.0 / 3.2.0** (`2026-10-10..12`) | Ampliación a **43 idiomas de interfaz** (incl. hebreo y persa RTL) y **42 fichas de tienda**; detección en una pasada (`122 -> 51 us`, 5x menos ejecuciones); expansión de abreviaturas en inglés (`952/1,386 -> 0` en bruto); Vite 8 / Zod 4. |
| **2.11.0 a 3.0.2** (`2026-09-24..10-07`) | Cantonés como 43.er idioma (`114/120` Tatoeba); `~450` reglas de detección (aciertos seguros Tatoeba **1,262 -> 3,731**, errores **90 -> 3, -97%**); pausa por canal y reinyección en vivo con `chrome.scripting` (`0/13 -> 12/14` al cambiar de canal); tamaños de destino WCAG 2.5.8 (`>= 24 px`). |
| **2.6.0 a 2.10.0** (`2026-08-14..31`) | Barra de chat interactiva, registro de 50 decisiones en Actividad, eliminación de `zod` en content (`81.3 -> 69.0 KB` gzip), mediana de lotes `217 -> 111 ms`, `180` correcciones de contraste WCAG (`#6b7888 -> #9FA6AD`), 45 formas de risa y 4 sistemas romanizados, tabla directa de 90 entradas. |
| **2.0.0 a 2.5.0** (`2026-05-28..06-04`) | Reescritura completa MV3 en TypeScript + Vite + Preact; vista previa al escribir; caché IndexedDB con TTL/LRU; soporte MV3 para Firefox 121; enrutamiento inteligente de DeepL. |

Historial completo por commit: [CHANGELOG.md](../../CHANGELOG.md) y [Releases](https://github.com/kilworks/kick-chat-translator/releases).

---

## 10. Privacidad, superficie de seguridad, aislamiento de secretos y procedencia de la cadena de suministro

Sin cuenta, sin servidor backend propio y cero analítica por defecto. Si eliminas la extensión, una página pregunta por qué: responder es opcional y anónimo. Especificación legal completa: [PRIVACY.md](../../PRIVACY.md) y [SECURITY.md](../../SECURITY.md).

### 10.1 Superficie exacta de red saliente

| Host de destino | Cuándo se consulta | Datos enviados | Nunca se envía |
|---|---|---|---|
| `translate.googleapis.com` | Traducción en la nube (predeterminada) | Texto del mensaje limpio (sin emotes, URL ni `@menciones`) + `sl`/`tl` opcionales | Nombres de usuario, canales, cookies, claves de API |
| `api-free.deepl.com` / `api.deepl.com` | Solo si el usuario añade una clave de DeepL | Texto limpio + clave de API DeepL del usuario | Claves de otros servicios, historial |
| `api.mymemory.translated.net` | Respaldo cuando el servicio principal falla o se detiene (`8 s`) | Texto limpio + correo de contacto opcional del usuario (`storage.local`) | Nombres de usuario, canales, clave DeepL |
| Host Lingva `https://` propio del usuario | Solo si se configura explícitamente (desactivado por defecto) | Texto limpio | Claves, correos, canales |
| `www.google-analytics.com` | **Solo con consentimiento opcional** (desactivado por defecto; Firefox `< 140` nunca envía) | 1 vez/día, 2 eventos agregados de recuento (versión, navegador, idioma de interfaz/destino, recuentos de motores/caché/errores/omisiones, latencia mediana/p95, ID aleatorio de instalación) | Texto de mensajes, borradores, nombres de usuario, canales, claves |
| `api.github.com` | **Solo instalaciones manuales desde zip** (las versiones de tienda nunca lo consultan; máx. 1 vez cada `6 h`) | Comprobación de solo lectura de la última etiqueta publicada (no requiere permiso de host) | Ningún identificador de usuario |

*En el modo "Solo en el dispositivo (chat entrante)" (Chrome/Edge `138+`), el texto del chat entrante no sale del navegador hacia ninguno de los hosts anteriores, con tres excepciones que siguen yendo a los motores en la nube: lo que escribes con la vista previa, una línea que vuelves a traducir con su botón y algunas líneas que el dispositivo devuelve sin traducir.*

### 10.2 Aislamiento de secretos, seguridad del DOM y cadena de suministro

- **Alcance del almacenamiento:** las preferencias residen en `storage.sync`; la **clave de API de DeepL** y el **correo de contacto de MyMemory** residen estrictamente en `storage.local` solo en el dispositivo (migrados automáticamente fuera de sync tras `v3.9.0`), nunca se sincronizan entre equipos y se excluyen de toda exportación JSON (ni se sobrescriben al importar).
- **Cortafuegos del script de contenido:** en Chrome/Brave/Edge, el nivel de acceso de `chrome.storage` está bloqueado a `TRUSTED_CONTEXTS`, impidiendo que los scripts de `kick.com` lean el almacenamiento de la extensión. Los scripts de contenido hablan con el service worker mediante una lista blanca estricta de **9 tipos de mensaje** y **6 ajustes escribibles**, y nunca reciben la clave DeepL, el correo de MyMemory ni la URL personalizada de Lingva.
- **Cero `web_accessible_resources`:** `scripts/bundle-content.ts` produce un único script de contenido autónomo con los 22 iconos `url()` de las hojas de estilo incrustados como SVG `data:` (`0` referencias `getURL`, `0` importaciones dinámicas), evitando que las páginas web sondeen los activos de la extensión.
- **Aislamiento XSS y bidireccional:** `probe-render-sinks.mjs` verifica **0** sumideros `innerHTML` no confiables (todas las cadenas del chat y de servicios se montan como nodos de texto DOM; el único `innerHTML` escribe iconos SVG internos estáticos). Tanto las filas traducidas como las vistas previas al escribir llevan `dir="auto"` (`unicode-bidi: isolate`).
- **Compilaciones deterministas y procedencia:** `scripts/pack.ts` fija las marcas de tiempo ZIP (`1980-01-01`) y el orden de entrada para que una misma etiqueta git produzca **archivos Chromium y Firefox idénticos byte a byte** entre máquinas y versiones de Node. Los zips de lanzamiento incluyen atestaciones de procedencia de compilación de GitHub (`gh attestation verify <zip> -R kilworks/kick-chat-translator`). Las dependencias de ejecución están acotadas a `3` paquetes (`idb-keyval`, `preact`, `zod`) con **0** avisos en `npm audit --omit=dev`, `allowScripts` restringido únicamente a `esbuild@0.28.2`, Dependabot y supervisión continua con OpenSSF Scorecard.

---

## 11. Ingeniería de verificación: 2,550 pruebas unitarias, compuertas de navegador sin conexión y telemetría de uso en producción

### 11.1 Las compuertas de navegador sin conexión (`test/e2e/run-gates.mjs`)

Las pruebas unitarias por sí solas dejaron pasar fallos reales de integración (una cascada de respaldo truncada aprobó `620` pruebas unitarias; un reescaneo desactivado tras navegación SPA y un acierto de caché sin renderizar aprobaron `621` pruebas unitarias cada uno). Ahora cada PR ejecuta `typecheck + lint + test`, `build (chrome + firefox)` y las compuertas de navegador, repartidas en **5 máquinas en paralelo** bajo una sola comprobación, `browser gates (Playwright, headless)`:

- **Compuertas funcionales principales (18):** `extension-load`, `manual-start`, `translate-offline`, `translate-repli` (cascada de respaldo), `translate-recyclage` (reutilización de filas virtualizadas), `translate-navigation` (remontaje SPA), `nav-monde` (aislamiento de pausa por canal), `mise-a-jour` y `mise-a-jour-firefox` (actualización en vivo sin recargar la pestaña), `translate-survol` (cero llamadas antes de pasar el ratón), `translate-reglages` (actualizaciones en vivo de la barra), `translate-seventv`, `translate-cache`, `emoji-flood`, `translate-maj`, `translate-compose`, `translate-esquive` (esquiva de ventana emergente del cuadro de escritura), `translate-override` (tabla de 90 entradas).
- **Compuertas de interfaz, diseño, RTL y accesibilidad (17):** `snapshot`, `names`, `chip-live`, `chat-live`, `flag-surfaces`, `measure-popup` (verifica altura `<= 600 px` y 0 barras de desplazamiento en **los 43 idiomas de interfaz x 6 estados**), `emote-survival`, `bar-live`, `compose-live`, `rtl-live`, `rtl-surfaces`, `reduced-motion`, `long-content`, `da-surfaces`, `boundaries`, `bar-panel-live`, `bar-widths` (WCAG 2.5.8 `>= 24x24` en 10 anchos).
- **Compuertas estáticas, de recursos y de conformidad de tiendas (9):** `captures-readme` (regenera y comprueba las 4 capturas del README), `audit-strings`, `audit-da`, `audit-rtl`, `audit-surfaces-rtl`, `audit-selecteurs` (detecta selectores muertos del banco), `audit-poids` (guarda de regresión de peso del `2%`), `poids-notes` (demuestra que las tablas de prosa se descartan con tree-shaking), `audit-fiche` (valida los límites de campos Chrome/AMO en los 42 idiomas de tienda).
- **Escalado del ejecutor:** el grupo de trabajadores en paralelo reduce el tiempo total de `61.7 s` en serie a `16.8 s` en 6 núcleos (el punto de inflexión coincide con el número de núcleos; `measure-popup` fija el suelo de una sola compuerta), ejecutándose limpiamente en `--headless=new` con Playwright `1.66.1` fijado fuera del repositorio mediante `UX_KIT`.

### 11.2 Telemetría de uso en producción (instantánea y gráfico actualizado a diario)

![Instantánea de telemetría en producción (2026-12-19): totales de tienda, absorción de caché y navegadores](../../figures/fig9_production_telemetry_and_ecosystem.png)
*Figura 9: Instantánea de la telemetría en producción el 2026-12-19 (`origin/stats`): 588 usuarios combinados en tiendas (`380` KCT `+16/sem`, `208` TCT `+48/sem`) traduciendo `300.0k` líneas de chat con consentimiento por semana. La caché local absorbe el `38%` del volumen de KCT (ahorrando `~96k` llamadas a la nube por semana) y el `19%` del volumen de TCT; Firefox representa del `35% al 37%` de los usuarios activos opcionales en ambas extensiones.*

Para el gráfico diario actualizado automáticamente `stats.png`, los porcentajes en directo de idiomas de interfaz en GA4 a 28 días y el desglose geográfico de 58 países en Chrome Web Store, véase [Alcance global, Google Analytics en directo y comunidad](#alcance-global-google-analytics-en-directo-y-comunidad) al principio de esta página (o `#stats` en el [Discord de Chat Translator](https://discord.gg/udDzxQRyQ9)).

---

## 12. Catálogo completo de hipótesis rechazadas, vías muertas y errores detectados por testigos

Cada vía muerta y defecto descubierto por testigos permanece registrado aquí para que futuros colaboradores no repitan los mismos errores:

### Vías técnicas cerradas (18 caminos rechazados)

1. **Barrido de 15 redes neuronales (MLP `LID2`, 3 oleadas en InstaBox):** `st3all-lr003-d32-h128` (`2.40 MB`) superó ligeramente al modelo lineal en dev par (`0.1513 vs 0.1562` adaptado), pero **perdió en el conjunto reservado `test2`** (`+0.0219` peor en simple `0.2871 vs 0.2652`; IC adaptado `[-0.0049, +0.0181]` sin batir al lineal). Los MLP más anchos (`d64/h256`, hasta `4.57 MB`) sobreajustaron tras la época 1-2.
2. **Sustituto estadístico ligero de 81 KB para `franc-min`:** aunque recortó `93,703 B` (`40%`) y ganó en precisión agregada (`18 vs 11`), ampliar el banco de `30` a `34` líneas disparó los descartes silenciosos de otros idiomas como inglés de `0 vs 1` a **5 vs 1** (`guten abend, tebrikler, velmi dobre -> en`), con umbrales planos entre `0.2..0.8`.
3. **`fastText lid.176.ftz` oficial:** puntuó `79.5%` (`565/711`) y `0.390` de coste en dev (peor que `90.7%` / `0.211` de `st3all-lin`), exigía un motor WASM y llevaba una licencia incompatible CC BY-SA 3.0.
4. **Adaptación LID causal por canal (aplazada):** bajó el coste de Brave en `test2` de `0.261 -> 0.188`, pero una auditoría de `313,989` líneas / `2,050` canales demostró deriva en canales largos (`0.09% -> 7.17%` de tasa de contradicción pasadas `1,000` líneas seguras; llega a invertir incluso predicciones simples `p >= 0.9` con precisión del `98.4%` un `1.24%` de las veces).
5. **Autoentrenamiento solo con Kick (`st-kick-b16`):** degradó el coste simple en dev de `0.306 -> 0.331` porque la etiqueta `'English (India)'` de Kick mezclaba hinglish en pseudoetiquetas `en` (`112/381` filas). Filtrar `en-IN` y sumar Twitch lo resolvió limpiamente.
6. **Priores globales de chat mediante EM de Saerens (E5):** inestable en clases minoritarias (estimó tamil en `9%` a partir de `598` frases de entrenamiento) y filtró la distribución de canales de dev.
7. **Eliminar `checkVisibility()` con caché `ResizeObserver` (pasada de rendimiento `v3.9.2`):** perfilado en `74/163 ms` del tiempo propio de la extensión, pero las ejecuciones en vivo lado a lado mostraron **0% de mejora** (`1,555 vs 1,496 ms`, `1,542 vs 1,527 ms`) porque la cadena `:has()` de Kick forzaba igualmente el recálculo de estilos.
8. **Gemini Nano (Prompt API) en líneas de chat difíciles:** puntuó **2.82 frente a 2.45 de Google** (`31.2% vs 23.1%` errores graves, `43` mejores frente a `71` peores, `1,229 ms` p95).
9. **Paso de caracteres funcionales Han (Caso 001 Cambio 2):** rompió la separación entre Taiwán y China continental, disparando las líneas de Taiwán leídas como simplificado de `1.4% -> 22.7%` (subtítulos) y `0.2% -> 11.7%` (foros). Revertido el 2026-11-26.
10. **Retirada puntual de 5 caracteres Han (`開, 萬, 声, 湾, 嬲`):** redujo la fuga japonesa (`94.1% -> 1.5%` en las `987` líneas coincidentes) a costa de una caída inaceptable de cobertura china (`-1.1` a `-2.8 pp` TW, `-0.4` a `-1.4 pp` CN frente al techo de `<= 0.3 pp`).
11. **Pasadas Han A1, A2 y B:** A1 (`149` bigramas) incumplió el salto de `+3 pp` y el tope de `+725 B`; A2 (`175` car. JP) superó el límite de fuga ZH->JA de `0.02 pp` (`0.07` TW, `0.03` Yue); la Pasada B (`9` modelos logísticos calibrados de hasta `11.4 KB`) aún mantenía `5.9%` de error al `0.995` de confianza.
12. **Listas de vocabulario OpenCC Taiwán/China continental (`753` / `796` términos):** demasiado dispersas y ruidosas para chat (`3.6%` aciertos TW frente a `3.7%` CN en Common Voice continental).
13. **Preconversión de Arabizi a escritura árabe:** bajó el MQM de `22.38 -> 18.97` solo como artefacto de cuadrícula mientras disparaba las traducciones alucinadas de **1 -> 23** sobre `30` salidas.
14. **Subir `SHORT_TEXT_MAX` de `20` a `30`:** duplicó los descartes previos (`3 -> 6`) y elevó los `sl=` erróneos de media frase (`0 -> 4`) en 8 líneas con cambio de código (el veto de `franc` rescató `0/8`).
15. **Eliminar la ventana agrupadora de `40 ms`:** recortó la espera en chat disperso `44 -> 0 ms` al precio de **2.5x** más solicitudes a servicios (`6 -> 15`) en ráfagas de 3.
16. **Recortar idiomas no mapeados de `franc-min`:** liberó `0` bytes e infló las respuestas erróneas (`13 -> 17`; pérdidas decisivas en 42 destinos `43 -> 50`).
17. **Reglas de tecleo aleatorio por ausencia de vocales o un solo eje:** la ausencia de vocales borraba palabras checas (`krk, prst, smrt, vlk`); solo adyacencia fallaba `10/10` tecleos desordenados; el suelo `< 34%` de vocales dejaba `27` FP.
18. **La mitad de las eliminaciones propuestas de exclusividad OpenSubtitles y `42/44` candidatas de jerga:** `che`, `aja`, `-aat` fallaron en las pruebas reservadas congeladas; `vc`, `tb`, `msm` aportaron cero ganancia o ruido puro.

### Errores detectados por testigos en rojo y sondas (14 incidentes)

1. **ReDoS por retroceso catastrófico de 18 minutos** en `k{2,}(?:[a-jl-z]?k{2,})*` sobre una línea en vivo de 73 `K` (escaneo de `16,060` líneas; corregido y verificado en `12,093,235` cadenas).
2. **4.a fuga de clave DeepL a `storage.sync` (`background/index.ts:39`):** autopromocionar DeepL escribía el objeto completo de ajustes (incluida la clave) en `storage.sync` pese a que `withoutKey()` protegía los otros 3 puntos (`probe-key-storage.mjs`).
3. **Error de retroceso de scroll de Kick dic 2026 (`14/60` y `19/79` fallos):** pasó pruebas de gesto único en 3 navegadores, pero falló un `23.7%` bajo pruebas automatizadas de 60 ensayos de rueda hacia arriba (`firefox-remonte.py`), revelando la falta del enfriamiento de `2 s`.
4. **Doble de `MutationObserver` inerte en pruebas unitarias que ocultaba el fallo de filas recicladas:** `8` filas virtuales recicladas recibieron `0` traducciones mientras `620` pruebas unitarias seguían en verde (lo expuso la compuerta `translate-recyclage`).
5. **Truncamiento de cascada de respaldo y acierto de caché sin renderizar:** ambos dejaron `620-621` pruebas unitarias en verde y solo dispararon las compuertas de navegador sin conexión (`translate-repli`, `translate-cache`).
6. **Brecha de mundo aislado en navegación SPA:** desactivar el reescaneo del contenedor dejó `621` pruebas unitarias en verde y solo falló `translate-navigation`.
7. **Agrupador de lotes heredando `sl=` del elemento 0:** enviaba `sl=ja` en un lote mixto de japonés + árabe.
8. **Plegado de clave constante del empaquetador en `poids-notes`:** una búsqueda con clave estática ocultó `1,754 B` de prosa al testigo hasta reescribirse con clave dinámica.
9. **Fuga de URL sin esquema (`probe-link-guards.mjs`):** `6 de 8` formatos de URL (`www.example.com/secret`, `bit.ly/...`) llegaban intactos a los servicios hasta incorporar el filtrado de dominios sin esquema.
10. **Dependencia del reinicio CSS del anfitrión:** el panel de idiomas desbordaba `416 px` dentro de `398 px` (`+18 px`) sin `box-sizing: border-box` del anfitrión; corregido a `390/390 px`.
11. **Patrón glob de Playwright `*.kick.com` omitiendo el ápice `kick.com`:** la compuerta imprimía `70` interceptaciones mientras salía a internet real.
12. **Evasión por control invisible `0x0` en `bar-widths.mjs`:** ocultar botones a `0x0` burlaba la guarda WCAG `24x24` y devolvía código `0` en los 10 anchos.
13. **Reglas `-ez` y `>= 13` caracteres del limpiador de emotes:** pasaron las `10/10` pruebas unitarias durante 13 versiones mientras borraban verbos franceses e invertían negativos turcos.
14. **Errores silenciosos en `i18n-check.mjs` y el banco `E2`:** `i18n-check` informaba `150` claves faltantes en archivos completos de `155` claves; la cifra inicial de `-20%` LID en E2 corrió sin modelo cargado (la guarda ahora aborta si falta el modelo).

---

## 13. Preguntas frecuentes y solución de problemas

**Los mensajes no se traducen.**
Abre **Opciones -> Actividad** y haz clic en **"Leer decisiones"**: muestra las últimas 50 líneas con el motivo exacto por el que cada una se tradujo o se dejó tal cual. La mayoría de las omisiones son intencionadas (en una sesión en vivo, `213` de `234` omisiones fueron repeticiones del mismo usuario, `9` demasiado cortas, `7` solo emojis/risas y `1` ya estaba en el idioma de lectura). Una pequeña marca de filtro en la barra del chat indica que tus "Idiomas de origen permitidos" retuvieron `>= 3` de las últimas `10` líneas (la ventana emergente enlaza directamente a **Filtros**). Si Actividad está completamente vacía, abre una [incidencia](https://github.com/kilworks/kick-chat-translator/issues).

**La barra del chat dice "No se traduce aquí".**
Tus listas de "Canales permitidos (traducir solo en estos)" o "Canales bloqueados" excluyen el canal actual. Usa el botón directo de la ventana emergente hacia **Filtros** para ajustarlo.

**La barra verde desapareció.**
Recarga la página. Si vuelve a ocurrir, abre una [incidencia](https://github.com/kilworks/kick-chat-translator/issues) indicando la versión del navegador y qué ocurrió justo antes.

**¿Cómo consigo mejores traducciones en idiomas europeos?**
Añade tu propia [clave de API de DeepL](https://www.deepl.com/pro-api) (DeepL indica allí sus planes y sus límites) en **Opciones -> Servicios**. Tu clave se queda en tu dispositivo dentro de `storage.local`, y `deeplSmartRouting` ("Reservar DeepL para idiomas europeos") la reserva para los pares donde DeepL supera a los motores gratuitos.

**¿Qué estilo de visualización debería usar?**
**Debajo** del mensaje es el diseño principal probado. "A continuación", "Reemplazar" y "Al pasar el ratón" funcionan y siguen bajo ajuste activo.

**¿Funciona en repeticiones VOD y en mi idioma?**
Sí. Las repeticiones VOD funcionan igual que los directos, y toda la interfaz (ventana emergente, opciones, barra del chat, motivos de omisión) cambia a cualquiera de los 43 idiomas desde la parte superior de Opciones.

**Dejó de funcionar tras una actualización de Kick.**
Kick cambia periódicamente el DOM de su chat (como en el rediseño TanStack Virtual de diciembre de 2026). Abre una [incidencia](https://github.com/kilworks/kick-chat-translator/issues) o publícalo en el [Discord de Chat Translator](https://discord.gg/udDzxQRyQ9) para medirlo y corregirlo.

**¿Dónde puedo hacer preguntas, seguir las estadísticas diarias o ayudar con problemas técnicos abiertos?**
Únete al [Discord de Chat Translator](https://discord.gg/udDzxQRyQ9) para soporte, notas de versión y `#stats` diarios, o consulta [`#open-problems`](https://discord.gg/jXSfz4sp9c) para ver los bloqueos exactos en las herramientas y CI del proyecto.

**¿Tiene relación oficial con Kick?**
No. Es un proyecto independiente de código abierto (`MIT`), sin afiliación con Kick.

---

## 14. Guía completa de reproducción, mapa del repositorio, cuestiones abiertas, investigación relacionada y licencia

### Compilación, pruebas y empaquetado (`Node >= 24`, CI ejecuta `Node 26`)

```bash
git clone https://github.com/kilworks/kick-chat-translator.git
cd kick-chat-translator
npm ci
npm run release:check    # comprobación de tipos (TS 7 nativo), eslint (--max-warnings 0), 2,550 pruebas vitest, build
npm run build:firefox    # compilación Firefox MV3 en dist/
npm run package:all      # zips deterministas de chromium y firefox en release/
npm run dev              # compilación local de desarrollo con HMR
```

Verificar la procedencia de compilación del lanzamiento contra GitHub Actions:

```bash
gh attestation verify release/kick-chat-translator-*-chromium.zip -R kilworks/kick-chat-translator
```

### Ejecutar las compuertas de navegador sin conexión y el generador de capturas de tienda

Playwright (`1.66.1`) se mantiene fuera de `package.json` a propósito; apunta `UX_KIT` a un directorio cuyo `node_modules` contenga Playwright (o ejecuta `npm i -D playwright`):

```bash
node test/e2e/run-gates.mjs --headless                  # las compuertas sin conexión en paralelo por núcleos de CPU
node test/e2e/run-gates.mjs --headless --jobs 8         # menor consumo de memoria en equipos ajustados
node test/e2e/store-shots-fixture.mjs --lang=ja         # capturas de tienda en un idioma de ficha
node test/e2e/store-shots-fixture.mjs --gif             # capturas de tienda en inglés, 4 PNG del README y demo.gif
```

### Ejecutar bancos de rendimiento en vivo, carga y detección

```bash
# Prueba sintética de estrés en chat rápido y veredicto de deriva de heap (motor local simulado, filas virtuales recicladas)
node test/e2e/charge-chat.mjs --debit 20 --duree 120 --recyclage

# Medición lado a lado de rendimiento en Kick en vivo y cortes en el fondo (solo lectura)
node test/e2e/perf-probe.mjs --bas 200
node test/e2e/perf-trace.mjs

# Banco LID de chat real reservado y auditoría de exclusividad OpenSubtitles (corpus externos)
KCT_BENCH=/path/to/bench npx vitest run src/content/realBench.test.ts
node test/e2e/exclusivity-check.mjs
```

### Regenerar las 11 figuras del README basadas en datos

Requiere Python 3, `matplotlib` y `numpy`. Lee estrictamente de [figures/data.json](../../figures/data.json):

```bash
python figures/make_figures.py                  # regenerar los 11 PNG (fig0 a fig10, 150 DPI)
python figures/make_figures.py --only fig0 fig6 # regenerar un subconjunto
```

### Sincronizar archivos hermanos idénticos entre plataformas

```bash
node scripts/sister.mjs copy ../twitch-chat-translator
```

### Mapa del repositorio

- `src/content/`: canalización inyectada en el chat (`pipeline.ts`, `observer.ts` incl. `keepAtBottom`, `langDetect.ts`, `streamPrior.ts`, `filters.ts`, `emoteParser.ts`, `composeUi.ts`, `selectors.ts`, `i18n/` 43 idiomas).
- `src/background/`: service worker MV3 (`index.ts`, `lid.ts`, `translator/` Google/DeepL/MyMemory/Lingva + agrupador, caché IndexedDB, `usage.ts`).
- `src/shared/`: tipos compartidos, `lid/model.ts` (decodificador int8 `LID1` y hash FNV-1a), `i18n/` (43 idiomas de interfaz), `tailwind.css` (tema Tailwind 4).
- `src/popup/` y `src/options/`: ventana emergente en Preact 11 + Tailwind 4 (`164 KB` carga diferida 1 idioma) y página de Opciones de 6 pestañas.
- `public/lid/st3all-lin.bin`: pesos int8 de identificación de idioma de `3,014,974` bytes (verificados por FNV-1a, carga diferida en el SW).
- `docs/`: [language-identification.md](../language-identification.md), [han-detection.md](../han-detection.md), [kick-chat-2026-12-perf.md](../kick-chat-2026-12-perf.md), [STREAM-LEXICON.md](../STREAM-LEXICON.md), [ROADMAP.md](../ROADMAP.md).
- `figures/`: [data.json](../../figures/data.json), [make_figures.py](../../figures/make_figures.py) y las 11 figuras renderizadas (`fig0` a `fig10`).
- `screenshots/`: `demo.gif`, `chat.png`, `popup.png`, `compose.png`, `languages.png`.
- `test/e2e/` y `test/audits/`: compuertas sin conexión, sondas de rendimiento en vivo, bancos MQM/LID, auditorías estáticas/a11y/RTL/peso.
- `scripts/`: `bundle-content.ts`, `pack.ts` (zip determinista), `sister.mjs`, `i18n-add.mjs`, `stores/` (automatización de Chrome Web Store y AMO).
- `store/`: `42` fichas de tienda localizadas, notas de versión y tablas de palabras clave.
- Metadatos raíz: [sister.txt](../../sister.txt) (rutas compartidas), [CHANGELOG.md](../../CHANGELOG.md), [PRIVACY.md](../../PRIVACY.md), [SECURITY.md](../../SECURITY.md), [LICENSE](../../LICENSE).

### Cuestiones abiertas pendientes

1. **Mezcla natural de tráfico sin estratificar:** medir proporciones reales de líneas cortas, cambio de código, transliteración y CJK de 1 carácter en una captura natural de varios días para calibrar `SHORT_TEXT_MAX` y un suelo de brevedad relativo a la escritura.
2. **Adaptación LID por canal acotada:** capturar la caída de coste en Brave de `0.263 -> 0.188` sin sufrir la deriva de `7.17%` en canales largos medida más allá de `1,000` líneas seguras.
3. **MQM de DeepL y paridad E2E en Gecko:** puntuar DeepL en la misma cuadrícula MQM ciega y automatizar la carga de la extensión en Firefox dentro de CI junto a Chromium.
4. **Teclados no QWERTY para tecleo aleatorio y renderizado bidi al escribir:** auditar tasas de tecleo aleatorio en AZERTY/QWERTZ/turco F/móvil y probar visualmente caracteres de anulación bidireccional dentro de la vista previa al escribir.
5. **Residuo de lista virtual en Firefox:** reducir el `8.4% a 10.9%` restante de muestras transitorias fuera del fondo en Firefox hacia el `2.7%` de Chrome sin reintroducir retrocesos al subir la rueda.
6. **Fases 1 a 3 del léxico de directos (`docs/STREAM-LEXICON.md`):** publicar el conjunto sensible a mayúsculas de emotes presentes en `>= 3` canales (`< 20 KB`, `0` colisiones con Tatoeba/marcas) y expansiones de jerga con detección segura.

### Comunidad, investigación pública relacionada y repositorios hermanos

- **[Discord de Chat Translator](https://discord.gg/udDzxQRyQ9):** soporte de la comunidad, avisos de roturas del DOM de Kick, anuncios de versiones, `#stats` diarios y [`#open-problems`](https://discord.gg/jXSfz4sp9c).
- **[Twitch Chat Translator](https://github.com/kilworks/twitch-chat-translator):** extensión hermana para el chat de Twitch (archivos compartidos).
- **[kick-translator-research](https://github.com/kilworks/kick-translator-research):** tesis empírica de 15 capítulos y 32 sondas ejecutables de auditoría que miden qué limita la traducción de chat en directo.
- **[kct-detection-langue](https://github.com/kilworks/kct-detection-langue):** investigación de identificación de idioma en el dispositivo, `docs/data.json`, curvas de calibración y demostración interactiva en navegador.
- **[kick-chat-translator-request](https://github.com/kilworks/kick-chat-translator-request)** y **[twitch-chat-translator-request](https://github.com/kilworks/twitch-chat-translator-request):** expedientes públicos de solicitudes de usuarios (Caso 001 detección de escritura Han, Caso 002 mandarín de Taiwán frente a China continental, sondas Google `sl`).
- **Extensiones hermanas:** [douyin-chat-translator](https://github.com/kilworks/douyin-chat-translator), [bilibili-chat-translator](https://github.com/kilworks/bilibili-chat-translator), [soop-chat-translator](https://github.com/kilworks/soop-chat-translator), [youtube-chat-translator](https://github.com/kilworks/youtube-chat-translator).
- **Inspiración editorial y de gráficos:** [resource-lab](https://github.com/kilworks/resource-lab).

### Licencia

[MIT](../../LICENSE). Sin afiliación con Kick.
