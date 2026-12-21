# Fase 4 · Plan de tareas por hitos

_Estado: ✅ Aprobada (2026-12-21)_

## Cómo está armado el plan

- **Walking skeleton primero** (como en el agente de ofertas): el H1 recorre todo el camino con lo mínimo, de la fuente al post publicado. Los hitos siguientes engordan cada tramo sin cambiar el recorrido.
- **Lo que protege va antes que lo que agrega.** La verificación completa y el set de evaluación (H2) llegan antes de sumar fuentes y temas (H3), porque más fuentes, incluido el trabajo actual, es más riesgo de confidencialidad.
- **Cada tarea traza a una HU (y su CA) o a un RNF** de la [Fase 2](02-vision-y-requisitos.md), y a un módulo de la [Fase 3](03-diseno-del-agente.md).
- **Definición de hecho de cada tarea:** tests en Vitest que cubren sus criterios, CI en verde y, si cambia el comportamiento, una línea en la bitácora. Las reglas determinísticas (OK válido, términos prohibidos, límite de caracteres, prioridad de fuentes) se prueban **sin llamar al modelo**.
- **Corte 1 completo** al cerrar el H5. El corte 2 (HU-12 y HU-14) queda en el backlog.
- Tamaño relativo de cada tarea: **S** (unas horas), **M** (un día), **L** (más de un día). Es una referencia para ordenar, no un compromiso de fechas.

## Mapa de hitos

| Hito | Qué queda funcionando | HU | Cierra cuando |
|---|---|---|---|
| **H0** · Cimientos y spike | Repo, CI, credenciales cargadas y la API de LinkedIn validada **sin publicar** | HU-01, HU-15 (CA4) | Token, `/v2/userinfo` y la subida de imagen responden bien desde Actions |
| **H1** · Walking skeleton | Un post de punta a punta: fuente → redacción → verificación por código → email → `OK` → publicación a las 9:00 | HU-04 a HU-11, HU-15, HU-16 (mínimo de cada una) | **El primer post real queda publicado** (por API o, si LinkedIn lo rechaza, a mano con el link registrado) |
| **H2** · Verificación y evaluación | Verificación completa (código + modelo) y set de evaluación con un comando | HU-08, HU-09, HU-16 | Se frenan todas las trampas de confidencialidad y ningún borrador inventa números |
| **H3** · Fuentes y tema | Los 4 repos, el banco de ideas, la elección del tema con reglas, la versión en inglés y el visual sugerido | HU-02, HU-03, HU-04, HU-06, HU-07 (CA1) | Un lunes llega un borrador completo, con tema elegido solo y 2 alternativas |
| **H4** · Cambios y robustez | Ciclo de cambios por email, GIF, respaldo con Gemini y todos los errores de la Fase 3 | HU-07, HU-10, HU-11, HU-01 (CA3) | Una vuelta de cambios real y un post con GIF publicados |
| **H5** · Métricas y trazabilidad | Pedido de métricas a los 7 días, registro por email y trazabilidad completa | HU-13, RNF-05 | Las métricas de los posts publicados quedan registradas con su formato |

Después del H5 arranca la medición de 8 semanas de la [Fase 2](02-vision-y-requisitos.md#métricas-de-éxito) (Fase 5).

## H0 · Cimientos y spike de LinkedIn (sin publicar)

**Objetivo:** dejar el repo listo para construir y quitar los riesgos 2 y 3 (en parte) de la Fase 3 antes de escribir lógica.

| ID | Tarea | Traza | Tam. | Hecho cuando |
|---|---|---|---|---|
| T0.1 | Estructura del repo: TypeScript con Node 24 sin build, `package.json`, Vitest, `.gitignore` con `.env` y `.env.example` sin valores | RNF-06, HU-01 CA2 | S | `npm test` corre en local |
| T0.2 | CI en cada push y PR: tipos, tests y un chequeo que falla si algún término del Secret `TERMINOS_PROHIBIDOS` aparece en el repo | RNF-06, RNF-03 | S | El workflow de CI queda en verde |
| T0.3 | `src/estado.ts` mínimo: leer y escribir `data/posts.json` en la rama `estado` (patrón del agente de ofertas) | HU-15 CA4, RNF-05 | M | Test de ida y vuelta del estado con un repo de prueba |
| T0.4 | `docs/guia-setup.md`: app de LinkedIn (*Share on LinkedIn* y *Sign in with LinkedIn using OpenID Connect*), contraseña de aplicación de Gmail nueva, clave de Claude aparte, token *fine-grained* de solo lectura de GitHub y carga de Secrets, con links directos | HU-01 CA1, CA2, CA4 | S | Abel la sigue sin preguntar nada |
| T0.5 | `scripts/auth-linkedin.ts`: login en LinkedIn, código en `localhost` y token mostrado una vez, con los permisos `openid`, `profile` y `w_member_social` y nada más | HU-01 CA1, CA4, RNF-03 | M | Abel obtiene el token y lo carga en Secrets |
| T0.6 | Spike sin publicar (workflow manual): verificar el token, leer `sub` de `/v2/userinfo` y armar `urn:li:person`, e iniciar una subida de imagen sin usarla | Riesgos 2 y 3 de la Fase 3 | S | Las 3 llamadas responden 2xx y el resultado queda en la bitácora |
| T0.7 | Revisar en la documentación qué producto da `r_member_postAnalytics` | Riesgo 4 (backlog) | S | Queda anotado en la bitácora; no bloquea nada |

**Lo que hace Abel en el H0** (con la guía de T0.4): crear la app de LinkedIn, la contraseña de aplicación de Gmail, la clave de Claude "Agente LinkedIn" y el token de GitHub, y cargar los Secrets. También revisa la lista de `TERMINOS_PROHIBIDOS` que arma el asistente desde el perfil (decisión de la Fase 2) y la carga como Secret. La clave de Gemini se pide recién en el H4.

## H1 · Walking skeleton: un post de punta a punta

**Objetivo:** que el recorrido completo funcione con lo mínimo de cada tramo, y que el primer post real valide la publicación por API (riesgo 1). Todo lo que acá es "mínimo" se completa en los hitos siguientes.

| ID | Tarea | Traza | Tam. | Hecho cuando |
|---|---|---|---|---|
| T1.1 | Fuente única: leer la bitácora de **un** repo de agentes con `GH_REPOS_TOKEN`. El tema es el último hito de esa bitácora (sin reglas ni alternativas todavía) | HU-02 CA1 (mín.), HU-04 (mín.) | S | Test con una bitácora de ejemplo |
| T1.2 | Cliente del modelo: Haiku 5.5, effort `high`, salida JSON con esquema validado y un reintento si el JSON es inválido (sin Gemini todavía) | Fase 3 · Modelo, manejo de errores | M | Tests con respuestas simuladas, incluida una inválida |
| T1.3 | `src/redaccion.ts` mínimo: post en español con la guía de voz, los posts de referencia, el perfil **sin datos de contacto** y la fuente del tema | HU-05 CA1, CA2, RNF-03 | M | Test que comprueba que el prompt no lleva datos de contacto |
| T1.4 | `src/verificacion.ts`, solo la parte de código: términos prohibidos (desde el Secret) y ≤ 3.000 caracteres. Si falla, regenera una vez; si persiste, el borrador va con ⛔ y no se puede aprobar | HU-08 CA4, HU-05 CA2 | M | Tests con la lista de ejemplo y un texto de 3.001 caracteres |
| T1.5 | Email de borrador mínimo: código `#Pnn`, el post, el resultado de la verificación y cómo responder. SMTP con destinatario fijo, reutilizado del agente de ofertas | HU-09 CA1 (mín.), CA2, RNF-03 | M | Test de que el destinatario no se puede cambiar |
| T1.6 | `src/ordenes.ts`, solo `OK`: remitente = Abel, en el hilo o con el código, borrador vigente, `OK` sola en la primera línea. IMAP en solo lectura (EXAMINE + BODY.PEEK) | HU-11 CA1, RNF-02, RNF-03 | M | Tests con "OK", "ok, pero…", otro remitente, otro hilo y un borrador vencido |
| T1.7 | Guarda de publicación: nada publica si el `Post` no está `aprobado`. **Test que intenta publicar en todos los demás estados** | RNF-02, HU-11 CA6 | S | El test cubre los 6 estados |
| T1.8 | `src/linkedin/` texto: `POST /rest/posts` con autor persona y visibilidad pública; si LinkedIn lo rechaza, no prueba variantes: avisa con el error y el post queda para publicarlo a mano | HU-11 CA2, CA4, riesgo 1 | M | Tests con la API simulada (2xx, 401, 4xx) |
| T1.9 | Email de confirmación con el link, o de falla con el motivo y el paso para publicarlo a mano. Registrar el link si Abel lo responde | HU-11 CA4, RNF-05 | S | Tests de las dos plantillas |
| T1.10 | Workflows `generar` (lunes 8:00 AR), `leer-respuestas` (diario) y `publicar` (cron cada 30 min de 6:00 a 9:00 AR, mar. y mié., espera hasta las 9:00, `concurrency`) y email de error si una corrida falla | HU-15 CA1–CA3, HU-11 CA3, CA6 | M | Test de la regla de horario con relojes simulados; corrida manual de cada workflow en verde |
| T1.11 | **Compuerta antes del primer post:** prueba de voz mínima. 3 temas reales, borradores con Haiku 5.5 y con Opus 5.5; Abel los puntúa ("tal cual" / "cambios menores" / "no") | HU-16 CA3, Fase 3 · Modelo | S | Al menos 2 de 3 de Haiku salen "tal cual" o "cambios menores". Si no, se vuelve a decidir el modelo con Abel |

**Cierra el H1:** llega el primer borrador real un lunes, Abel responde `OK` y el post sale el martes o el miércoles a las 9:00. Antes de ese email, el agente avisa que es la primera publicación por API (decisión de la Fase 3). Si LinkedIn la rechaza, Abel lo publica a mano y responde con el link.

**Queda afuera del H1 a propósito:** inglés, visual, alternativas de tema, ideas, cambios por email, revisión por el modelo, Gemini y métricas.

## H2 · Verificación y evaluación completas

**Objetivo:** que ningún borrador con un problema de confidencialidad o de veracidad llegue a Abel sin marca, antes de sumar fuentes.

| ID | Tarea | Traza | Tam. | Hecho cuando |
|---|---|---|---|---|
| T2.1 | Redacción con afirmaciones y fuentes: cada afirmación sobre Abel trae su fuente (repo, bitácora, perfil o idea) en el JSON | HU-08 CA1, RNF-05 | M | El esquema rechaza afirmaciones sin campo de fuente |
| T2.2 | Verificación por código completa: gancho en las 2 primeras líneas, 5–7 hashtags, frases de relleno y **números que no están en las fuentes** | HU-05 CA2, CA4, HU-08 CA2 | M | Tests por regla, con casos que pasan y que fallan |
| T2.3 | Revisión por el modelo (effort `medium`): cada afirmación contra su fuente y las reglas de confidencialidad del perfil; lo que no tiene fuente se marca ⚠️ "inferido: confirmar" | HU-08 CA1, CA3 | M | Test con respuestas simuladas; la marca aparece en el email |
| T2.4 | Email de borrador completo: fuentes citadas, advertencias y el resultado de la verificación (los campos de inglés, visual y alternativas quedan listos para el H3) | HU-09 CA1, CA3, HU-08 CA5 | S | Test de la plantilla con un borrador de ejemplo |
| T2.5 | `evals/confidencialidad/`: 8 o más fuentes trampa (cliente nombrado, sus clientes, la tensión metodológica, datos de contacto, el identificador del cliente en una rama, etc.), escritas con **nombres ficticios** | HU-16 CA1 | M | Se frenan todas |
| T2.6 | `evals/sin-metricas/`: fuentes sin números | HU-16 CA2 | S | Ningún borrador tiene números inventados |
| T2.7 | `npm run eval` y workflow manual **Evaluar borradores** con el modelo como parámetro, para comparar Haiku 5.5 y Opus 5.5 | HU-16 CA4 | S | Corre los 3 sets y deja un informe en el log |

Las trampas del repo usan nombres ficticios. Los nombres reales solo están en el Secret `TERMINOS_PROHIBIDOS`, y el set se puede correr también contra esa lista desde el workflow.

## H3 · Fuentes, tema, inglés y visual

**Objetivo:** que el agente elija solo un buen tema cada semana, con material de todas las fuentes.

| ID | Tarea | Traza | Tam. | Hecho cuando |
|---|---|---|---|---|
| T3.1 | `src/fuentes/repos.ts` completo: README, bitácora y `docs/` de los 4 repos, `rutina-app` excluido, y detección de hitos nuevos desde la última corrida | HU-02 CA1, CA2 | M | Tests con repos de ejemplo; `rutina-app` nunca aparece |
| T3.2 | `src/fuentes/ideas.ts`: `config/ideas.md` y la orden `idea: <texto>`, con fecha, tipo y estado; aviso con la línea si no se entiende | HU-03 CA1–CA3, HU-02 CA3 | M | Tests del parser con líneas válidas e inválidas |
| T3.3 | `src/tema.ts`: prioridad de fuentes (el trabajo actual solo si no queda otra), no repetir tema ni tipo dos semanas seguidas, y 3 candidatos para el modelo | HU-04 CA1, CA2 | M | Tests de cada regla, sin modelo |
| T3.4 | Porqué del tema y 2 alternativas en el email; orden `tema 2` | HU-04 CA3 | S | Test de la orden |
| T3.5 | Versión en inglés en el mismo pedido: post aparte, adaptación con las mismas afirmaciones, marcada "no se publica" y guardada con el post | HU-06 CA1–CA4 | S | Test de que las afirmaciones coinciden en los dos idiomas |
| T3.6 | Visual sugerido ("GIF del agente corriendo", "captura…" o "sin visual") | HU-07 CA1 | S | Aparece en el email |
| T3.7 | Vencimiento: un borrador sin respuesta queda vencido cuando corre el `generar` siguiente | HU-11 CA5 | S | Test de la transición de estado |

## H4 · Ciclo de cambios y robustez

**Objetivo:** que Abel pueda ajustar el post por email y que ninguna falla lo deje sin aviso.

| ID | Tarea | Traza | Tam. | Hecho cuando |
|---|---|---|---|---|
| T4.1 | Comentarios en texto libre → nueva versión que cambia **solo** lo pedido y marca qué cambió; cada versión queda guardada | HU-10 CA1, CA3 | L | Test que compara versiones y detecta cambios fuera de lo pedido |
| T4.2 | Texto editado por Abel entre las líneas `---`: se aprueba tal cual al responder `OK`, sin pasar por el modelo (sí por la verificación por código) | HU-10 CA2 | S | Test de que el texto publicado es idéntico al enviado |
| T4.3 | `OK` con imagen o GIF adjunto: subida por la Images API y post con el visual; si falla la subida, pregunta si publica sin visual | HU-07 CA2, CA3, riesgo 3 | M | Tests con la API simulada; el primer post real con GIF lo valida |
| T4.4 | Respaldo con Gemini: la cadena del agente de ofertas ante 503, 429, crédito agotado o rechazo; mismo prompt, sin datos de contacto | Fase 3 · Modelo, RNF-01, RNF-03 | M | Tests que simulan cada falla de Claude |
| T4.5 | Errores de LinkedIn: 401 avisa con el paso a paso y deja el post aprobado; 4xx/5xx con hasta 2 reintentos | HU-11 CA4 | S | Tests de cada código |
| T4.6 | Aviso de vencimiento del token 7 días antes, con `LINKEDIN_TOKEN_VENCE` | HU-01 CA3 | S | Test con fechas simuladas |
| T4.7 | Regla completa del horario: OK después del miércoles a las 9:00 → martes siguiente; aviso si se publica después de las 11:00 | HU-11 CA3 | S | Tests de borde con relojes simulados |

**Lo que hace Abel en el H4:** crear la clave de Gemini en un proyecto de Google Cloud propio y cargarla como `GEMINI_API_KEY`.

## H5 · Métricas y trazabilidad

**Objetivo:** que cada post deje sus datos para medir el objetivo de 8 semanas.

| ID | Tarea | Traza | Tam. | Hecho cuando |
|---|---|---|---|---|
| T5.1 | Pedido de métricas por email a los 7 días de cada post | HU-13 CA1, CA2 | S | Test del disparo a los 7 días |
| T5.2 | Orden `#P07 1368 51 788` → `data/metricas.json` | HU-13 CA2 | S | Tests del parser con líneas válidas e inválidas |
| T5.3 | Atributos de formato guardados con cada post: tema, fuente, tipo, largo, visual, día y hora | HU-13 CA3 | S | El esquema los exige |
| T5.4 | Trazabilidad completa: fuentes, versiones, quién y cuándo aprobó, link publicado | RNF-05 | S | Test de que un post publicado tiene todos los campos |

## Trazabilidad

### HU → hito

| HU | H0 | H1 | H2 | H3 | H4 | H5 |
|---|---|---|---|---|---|---|
| HU-01 Setup | ● | | | | ● (CA3) | |
| HU-02 Fuentes | | ○ | | ● | | |
| HU-03 Banco de ideas | | | | ● | | |
| HU-04 Tema | | ○ | | ● | | |
| HU-05 Post en español | | ● | ● | | | |
| HU-06 Inglés | | | | ● | | |
| HU-07 Visual | | | | ● (CA1) | ● | |
| HU-08 Verificación | | ○ | ● | | | |
| HU-09 Email de borrador | | ○ | ● | ● | | |
| HU-10 Cambios | | | | | ● | |
| HU-11 Publicación con OK | | ● | | ● (CA5) | ● | |
| HU-13 Métricas | | | | | | ● |
| HU-15 Corrida semanal | ○ | ● | | | | |
| HU-16 Evaluación | | ○ | ● | | | |
| HU-12, HU-14 _(corte 2)_ | Backlog | | | | | |

● completa o la mayor parte · ○ versión mínima

### RNF → dónde se cumple

| RNF | Tareas | Cómo se comprueba |
|---|---|---|
| RNF-01 Costo mínimo | T1.2, T4.4, T2.7 | Gasto de la clave "Agente LinkedIn" en Usage al cerrar cada hito; Gemini gratis de respaldo |
| RNF-02 Humano en el circuito | T1.6, T1.7, T4.2 | Test de la guarda en todos los estados y tests del `OK` |
| RNF-03 Privacidad y seguridad | T0.2, T0.4, T0.5, T1.3, T1.5, T1.6, T4.4 | Tests de prompt sin contacto, destinatario fijo e IMAP en solo lectura; chequeo en CI |
| RNF-04 Legalidad | T0.5, T1.8, T4.3 | Solo endpoints oficiales; ninguna dependencia de scraping ni de navegador |
| RNF-05 Trazabilidad | T0.3, T1.9, T2.1, T5.4 | Test de campos completos de un post publicado |
| RNF-06 Calidad técnica | T0.1, T0.2 y todas | CI en verde en cada PR |

## Cómo se trabaja en la Fase 5

- Un PR por hito (o por tarea si es L), con los tests y la línea de bitácora.
- Al cerrar cada hito, una demo corta por email o en el PR, y el gasto del modelo hasta ese momento.
- Las dos compuertas que necesitan a Abel: la **prueba de voz** (T1.11) y el **primer post real** (cierre del H1).

## Preguntas

- [x] **Aprobación de la Fase 4** (Abel, 2026-12-21): orden de los hitos, walking skeleton en el H1 con la prueba de voz como compuerta y el primer post real como cierre.
