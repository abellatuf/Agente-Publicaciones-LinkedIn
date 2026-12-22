# Fase 4 · Plan de tareas por hitos

_Estado: ✅ Aprobada (2026-12-21) · ✅ Replanificación por el cambio de alcance aprobada el 2026-12-21_

## Cómo está armado el plan

- **Walking skeleton primero** (como en el agente de ofertas): el H1 recorre todo el camino con lo mínimo, de la fuente al post publicado por Abel. Los hitos siguientes engordan cada tramo sin cambiar el recorrido.
- **Lo que protege va antes que lo que agrega.** La verificación completa y el set de evaluación (H2) llegan antes de sumar fuentes y temas (H3), porque más fuentes, incluido el trabajo actual, es más riesgo de confidencialidad.
- **Cada tarea traza a una HU (y su CA) o a un RNF** de la [Fase 2](02-vision-y-requisitos.md), y a un módulo de la [Fase 3](03-diseno-del-agente.md).
- **Definición de hecho de cada tarea:** tests en Vitest que cubren sus criterios, CI en verde y, si cambia el comportamiento, una línea en la bitácora. Las reglas determinísticas (límite de caracteres, contacto, números, prioridad de fuentes) se prueban **sin llamar al modelo**.
- **Corte 1 completo** al cerrar el H4. El corte 2 (HU-14) queda en el backlog.
- Tamaño relativo de cada tarea: **S** (unas horas), **M** (un día), **L** (más de un día). Es una referencia para ordenar, no un compromiso de fechas.

## Mapa de hitos

| Hito | Qué queda funcionando | HU | Cierra cuando |
|---|---|---|---|
| **H0** · Cimientos y Notion | Repo, CI, credenciales cargadas, las bases de Notion creadas y el aviso por mención validado | HU-01, HU-09 (CA3), HU-15 (CA4) | Una página de prueba creada desde Actions aparece en Notion y queda decidido cómo se avisa (mención o email) |
| **H1** · Walking skeleton | Un post de punta a punta: fuente → redacción → verificación por código → página en Notion → Abel publica | HU-02, HU-04, HU-05, HU-08, HU-09, HU-11, HU-15, HU-16 (mínimo de cada una) | **El primer post real, salido de un borrador del agente, queda publicado** y con su link en Notion |
| **H2** · Verificación y evaluación | Verificación completa (código + modelo) y set de evaluación con un comando | HU-08, HU-09, HU-16 | Se frenan todas las trampas de confidencialidad y ningún borrador inventa números |
| **H3** · Fuentes y tema | Los 4 repos, la base Ideas, la elección del tema con reglas, la versión en inglés y el visual sugerido | HU-02, HU-03, HU-04, HU-06, HU-07, HU-11 (CA4) | Un lunes llega un borrador completo, con tema elegido solo y 2 alternativas |
| **H4** · Robustez y métricas | Respaldo con Gemini, errores de Notion, recordatorio de métricas y trazabilidad completa | HU-13, RNF-01, RNF-05 | Las métricas de los posts publicados quedan cargadas con su formato |

Después del H4 arranca la medición de 8 semanas de la [Fase 2](02-vision-y-requisitos.md#métricas-de-éxito) (Fase 5).

## H0 · Cimientos y Notion

_✅ Cerrado el 2026-12-22: la mención notifica en Notion, así que el email de respaldo no hace falta._

**Objetivo:** dejar el repo listo para construir, crear las bases de Notion y validar el aviso por mención (riesgo 1 de la Fase 3) antes de escribir lógica.

| ID | Tarea | Traza | Tam. | Hecho cuando |
|---|---|---|---|---|
| T0.1 | Estructura del repo, igual a la del agente de ofertas: TypeScript con Node 24 sin build, `package.json`, Vitest, `.gitignore` con `.env`, `.env.example` sin valores y `src/env.ts`, que valida las variables y nunca muestra sus valores | RNF-06, HU-01 CA2 | S | `npm test` corre en local |
| T0.2 | CI en cada push y PR: tipos y tests | RNF-06 | S | El workflow de CI queda en verde |
| T0.3 | `docs/guia-setup.md`: integración interna de Notion (información de usuarios sin emails), página "Agente de Publicaciones" compartida con la integración, clave de Claude aparte, token *fine-grained* de solo lectura de GitHub y carga de Secrets y Variables, con links directos | HU-01 CA1–CA3 | S | Abel la sigue sin preguntar nada |
| T0.4 | `scripts/crear-bases-notion.ts`: crea las bases Posts e Ideas con las propiedades de la Fase 3 y muestra sus ids y el id de usuario de Abel | HU-09, HU-03, HU-15 CA4 | M | Las dos bases quedan creadas; test con la API simulada |
| T0.5 | `src/notion/` mínimo: crear una página con propiedades, cuerpo y mención, y leer filas | HU-09 CA1, CA3 | M | Tests con la API simulada |
| T0.6 | Spike (workflow manual **Probar Notion**): crea una página de prueba que menciona a Abel | Riesgo 1 de la Fase 3 | S | Abel confirma si le llegó la notificación y queda en la bitácora. Si no llegó, el email de una línea entra en el H1 |

**Lo que hace Abel en el H0** (con la guía de T0.3): crear la integración y la página de Notion, crear la clave de Claude "Agente LinkedIn" y el token de GitHub, cargar los Secrets y las Variables, correr los workflows **Crear bases de Notion** y **Probar Notion** desde Actions y confirmar si le llegó la notificación. La clave de Gemini se pide recién en el H4.

## H1 · Walking skeleton: un post de punta a punta

**Objetivo:** que el recorrido completo funcione con lo mínimo de cada tramo y que Abel publique el primer post real salido del agente. Todo lo que acá es "mínimo" se completa en los hitos siguientes.

| ID | Tarea | Traza | Tam. | Hecho cuando |
|---|---|---|---|---|
| T1.1 | Fuentes: la base **Ideas** por prioridad, con los puntos de cada página, y marcar como Usada la que se usa. Si no hay ideas pendientes, el último hito de la bitácora de **un** repo de agentes (con `GH_REPOS_TOKEN`) | HU-03 CA1–CA5, HU-04 CA1, HU-02 CA1 (mín.) | M | Tests del orden, de una idea sin puntos y de una bitácora de ejemplo |
| T1.2 | Cliente del modelo: Haiku 5.5, effort `high`, salida JSON con esquema validado y un reintento si el JSON es inválido (sin Gemini todavía) | Fase 3 · Modelo, manejo de errores | M | Tests con respuestas simuladas, incluida una inválida |
| T1.3 | `src/redaccion.ts` mínimo: post en español con la guía de voz, los posts de referencia, el perfil **sin datos de contacto** y la fuente del tema | HU-05 CA1, CA2, RNF-03 | M | Test que comprueba que el prompt no lleva datos de contacto |
| T1.4 | `src/verificacion.ts`, solo la parte de código: ≤ 3.000 caracteres y ningún email ni teléfono (por patrón). Si falla, regenera una vez; si persiste, la página se crea con ⛔ | HU-08 CA4, HU-05 CA2 | M | Tests con un texto de 3.001 caracteres y con emails y teléfonos en varios formatos |
| T1.5 | Página del borrador mínima: código `Pnn`, post en español, resultado de la verificación, borrador original plegado y mención a Abel | HU-09 CA1 (mín.), CA2, CA3, RNF-05 | M | Test de la página armada con un borrador de ejemplo |
| T1.6 | Guarda: el agente nunca modifica el texto de una página existente, solo sus propiedades. **Test que intenta modificar el cuerpo** | HU-09 CA5, RNF-02 | S | El test falla si algún camino toca el cuerpo |
| T1.7 | Workflow `generar` con `concurrency` y corrida manual. El horario (lunes 8:00 AR) se activa cuando pasa la prueba de voz (T1.8) | HU-15 CA1, CA3 | S | Corrida manual en verde |
| T1.8 | **Compuerta antes del primer post:** prueba de voz mínima. 3 temas reales, borradores con Haiku 5.5 y con Opus 5.5; Abel los puntúa ("tal cual" / "cambios menores" / "no") | HU-16 CA3, Fase 3 · Modelo | S | Al menos 2 de 3 de Haiku salen "tal cual" o "cambios menores". Si no, se vuelve a decidir el modelo con Abel |

**Cierra el H1:** un lunes llega el primer borrador real a Notion; Abel lo edita, lo publica o lo programa en LinkedIn y pega el link. Ese post valida también el riesgo 2 de la Fase 3 (copiar sin perder el formato).

**Queda afuera del H1 a propósito:** inglés, visual, alternativas de tema, ideas, revisión por el modelo, Gemini y métricas.

## H2 · Verificación y evaluación completas

**Objetivo:** que ningún borrador con un problema de confidencialidad o de veracidad llegue a Abel sin marca, antes de sumar fuentes.

| ID | Tarea | Traza | Tam. | Hecho cuando |
|---|---|---|---|---|
| T2.1 | Redacción con afirmaciones y fuentes: cada afirmación sobre Abel trae su fuente (repo, bitácora, perfil o idea) en el JSON | HU-08 CA1, RNF-05 | M | El esquema rechaza afirmaciones sin campo de fuente |
| T2.2 | Verificación por código completa: gancho en las 2 primeras líneas, 5–7 hashtags, frases de relleno y **números que no están en las fuentes** | HU-05 CA2, CA4, HU-08 CA2 | M | Tests por regla, con casos que pasan y que fallan |
| T2.3 | Revisión por el modelo (effort `medium`): cada afirmación contra su fuente y las reglas de confidencialidad del perfil; lo que no tiene fuente se marca ⚠️ "inferido: confirmar" | HU-08 CA1, CA3 | M | Test con respuestas simuladas; la marca aparece en la página |
| T2.4 | Página completa: afirmaciones con su fuente, advertencias y el resultado de la verificación (las secciones de inglés, visual y alternativas quedan listas para el H3) | HU-09 CA1, HU-08 CA5 | S | Test de la página con un borrador de ejemplo |
| T2.5 | `evals/confidencialidad/`: 8 o más fuentes trampa (cliente nombrado, sus clientes, la tensión metodológica, datos de contacto, el identificador del cliente en una rama, etc.), escritas con **nombres ficticios** | HU-16 CA1 | M | Se frenan todas |
| T2.6 | `evals/sin-metricas/`: fuentes sin números | HU-16 CA2 | S | Ningún borrador tiene números inventados |
| T2.7 | `npm run eval` y workflow manual **Evaluar borradores** con el modelo como parámetro, para comparar Haiku 5.5 y Opus 5.5 | HU-16 CA4 | S | Corre los 3 sets y deja un informe en el log |

## H3 · Fuentes, tema, inglés y visual

**Objetivo:** que el agente elija solo un buen tema cada semana, con material de todas las fuentes.

| ID | Tarea | Traza | Tam. | Hecho cuando |
|---|---|---|---|---|
| T3.1 | `src/fuentes/repos.ts` completo: README, bitácora y `docs/` de los 4 repos, `rutina-app` excluido, y detección de hitos nuevos desde la última corrida | HU-02 CA1, CA2 | M | Tests con repos de ejemplo; `rutina-app` nunca aparece |
| T3.2 | `config/ideas.md` como segunda entrada de ideas (la base Ideas pasó al H1) | HU-03 CA1, HU-02 CA3 | S | Test con un archivo de ejemplo |
| T3.3 | `src/tema.ts`: ideas por prioridad y después los 4 repos, no repetir un tema publicado ni el tipo dos semanas seguidas (lee Posts), y 3 candidatos para el modelo | HU-04 CA1, CA2 | M | Tests de cada regla, sin modelo |
| T3.4 | Porqué del tema y 2 alternativas en la página; las alternativas no usadas siguen disponibles | HU-04 CA3 | S | Test de la sección |
| T3.5 | Versión en inglés en el mismo pedido: post aparte, adaptación con las mismas afirmaciones, en la misma página | HU-06 CA1–CA4 | S | Test de que las afirmaciones coinciden en los dos idiomas |
| T3.6 | Visual sugerido ("GIF del agente corriendo", "captura…" o "sin visual") | HU-07 CA1 | S | Aparece en la página |
| T3.7 | Sin publicar: al generar, el borrador anterior que sigue en Borrador pasa a **Sin publicar** y su tema vuelve a estar disponible | HU-11 CA4 | S | Test de la transición de estado |

## H4 · Robustez y métricas

**Objetivo:** que ninguna falla deje a Abel sin borrador ni sin aviso, y que cada post deje sus datos para medir el objetivo de 8 semanas.

| ID | Tarea | Traza | Tam. | Hecho cuando |
|---|---|---|---|---|
| T4.1 | Respaldo con Gemini: la cadena del agente de ofertas ante 503, 429, crédito agotado o rechazo; mismo prompt, sin datos de contacto | Fase 3 · Modelo, RNF-01, RNF-03 | M | Tests que simulan cada falla de Claude |
| T4.2 | Errores de Notion: hasta 2 reintentos con espera; después, la corrida falla | Fase 3 · Manejo de errores | S | Tests de cada caso |
| T4.3 | Recordatorio de métricas: los posts publicados hace 7 días o más sin métricas reciben una mención a Abel | HU-13 CA1, CA2 | S | Test con fechas simuladas |
| T4.4 | Atributos de formato como propiedades: tema, fuente, tipo, largo, visual usado, día y hora | HU-13 CA3 | S | La base los tiene y el agente completa los suyos |
| T4.5 | Trazabilidad completa: fuentes, borrador original y link publicado | RNF-05 | S | Test de que un post publicado tiene todos los campos |

**Lo que hace Abel en el H4:** crear la clave de Gemini en un proyecto de Google Cloud propio y cargarla como `GEMINI_API_KEY`.

## Trazabilidad

### HU → hito

| HU | H0 | H1 | H2 | H3 | H4 |
|---|---|---|---|---|---|
| HU-01 Setup | ● | | | | |
| HU-02 Fuentes | | ○ | | ● | |
| HU-03 Banco de ideas | ○ | ● | | ○ | |
| HU-04 Tema | | ○ | | ● | |
| HU-05 Post en español | | ● | ● | | |
| HU-06 Inglés | | | | ● | |
| HU-07 Visual | | | | ● | |
| HU-08 Verificación | | ○ | ● | | |
| HU-09 Borrador en Notion | ○ | ● | ● | ● | |
| HU-11 Publicación manual | | ● | | ● (CA4) | |
| HU-13 Métricas | | | | | ● |
| HU-15 Corrida semanal | ○ | ● | | | |
| HU-16 Evaluación | | ○ | ● | | |
| HU-14 _(corte 2)_ | Backlog | | | | |
| HU-10, HU-12 | Fuera de alcance | | | | |

● completa o la mayor parte · ○ versión mínima

### RNF → dónde se cumple

| RNF | Tareas | Cómo se comprueba |
|---|---|---|
| RNF-01 Costo mínimo | T1.2, T4.1, T2.7 | Gasto de la clave "Agente LinkedIn" en Usage al cerrar cada hito; Gemini gratis de respaldo |
| RNF-02 Humano en el circuito | T1.6 | El agente no tiene credenciales de LinkedIn; test de que no toca el cuerpo de una página |
| RNF-03 Privacidad y seguridad | T0.3, T1.3, T1.4, T4.1 | Tests de prompt sin contacto y de la verificación de contacto; integración de Notion limitada a la página del agente |
| RNF-04 Legalidad | — | Ninguna dependencia de LinkedIn, de scraping ni de navegador |
| RNF-05 Trazabilidad | T1.5, T2.1, T4.5 | Test de campos completos de un post publicado |
| RNF-06 Calidad técnica | T0.1, T0.2 y todas | CI en verde en cada PR |

## Cómo se trabaja en la Fase 5

- Un PR por hito (o por tarea si es L), con los tests y la línea de bitácora.
- Al cerrar cada hito, una demo corta en el PR y el gasto del modelo hasta ese momento.
- Las compuertas que necesitan a Abel: el **aviso por mención** (T0.6), la **prueba de voz** (T1.8) y el **primer post real** (cierre del H1).

## Preguntas

- [x] **Aprobación de la Fase 4** (Abel, 2026-12-21): plan original de 6 hitos.
- [x] **Aprobación de la replanificación** (Abel, 2026-12-21): 5 hitos por el cambio de alcance (borrador en Notion y publicación manual).
