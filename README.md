# Agente de Publicaciones en LinkedIn

Agente de IA que arma publicaciones de LinkedIn a partir del trabajo real de Abel (repos, charlas, aprendizajes) y las publica **solo con su aprobación**.

Este repositorio documenta el diseño y la construcción del agente con **Spec Driven Development (SDD)**. Cada fase produce una especificación que funciona como contrato para la siguiente. No se pasa a una fase sin aprobar la anterior.

## Estado del proceso

| # | Fase | Estado |
|---|------|--------|
| 1 | [Definición del problema](docs/01-definicion-del-problema.md) · [Guía de voz](docs/guia-de-voz.md) | ✅ Aprobada |
| 2 | [Visión y requisitos](docs/02-vision-y-requisitos.md) (historias, criterios de aceptación, reglas de contenido, RNF, métricas) | ✅ Aprobada |
| 3 | [Diseño del agente](docs/03-diseno-del-agente.md) (validación de la API de LinkedIn, arquitectura, protocolo de email, modelo, seguridad, evals, trazabilidad) | ✅ Aprobada |
| 4 | [Plan de tareas por hitos](docs/04-plan-de-tareas.md) (walking skeleton primero, 6 hitos, trazabilidad a HU y RNF) | ✅ Aprobada |
| 5 | Implementación y validación | 🚧 En curso (H0) |

## Premisas fijas

- **Humano en el circuito:** el agente propone y Abel aprueba. Nada se publica sin su OK explícito.
- **No es para ser influencer:** cada post refuerza el perfil profesional.
- **Un idioma por post:** español e inglés van por separado, nunca juntos.
- **No inventar:** cada afirmación tiene que poder defenderse en una entrevista.
- **Confidencialidad:** se siguen las reglas del perfil (no nombrar al cliente actual, no anclar la identidad a la banca).
- **Legal:** solo la API oficial de LinkedIn. Nada de scraping ni de automatizar el navegador.
- **Privacidad:** al modelo no se le envían datos de contacto. Las credenciales van en GitHub Secrets.

## Caso de estudio: bitácora del proyecto

### Bitácora de decisiones

| Fecha | Fase | Decisión |
|-------|------|----------|
| 2026-12-20 | 1 | Arranca el proyecto. Objetivo: que lo contraten más rápido, **no** ser influencer. Línea base: 2.800+ conexiones, sin publicar desde hace mucho (antes, cada 2 semanas), ~3 contactos de recruiters en 2 meses. |
| 2026-12-20 | 1 | **1 post por semana.** Se genera en español y en inglés por separado. Al principio se publica solo en español; la versión en inglés se guarda por si Abel decide publicarla más adelante. |
| 2026-12-20 | 1 | Fuentes por prioridad: repos y agentes, charlas y grupo de SDD, opiniones de producto e IA. El trabajo actual anonimizado queda como **último recurso**. |
| 2026-12-20 | 1 | La aprobación se hace **por email** (mismo patrón que el agente de ofertas). |
| 2026-12-20 | 1 | Métrica de éxito: **visualizaciones dentro y fuera de la red**, cruzadas con el formato del post (tema, longitud, imagen, GIF) para aprender qué funciona. |
| 2026-12-20 | 1 | **Guía de voz** extraída de 4 posts de Abel: voseo, primera persona, gancho con pregunta o anécdota, listas con → o emoji, cita a referentes, principio en una frase, cierre con pregunta y 5–7 hashtags. Primera observación (n = 4): más reacciones en el post corto de hito (AI Day, 23) y más comentarios en el explicativo (SDD, 3). |
| 2026-12-20 | 1 | **Abel aprueba la Fase 1 y la guía de voz.** |
| 2026-12-20 | 2 | Borrador de la Fase 2: 16 historias. Corte 1: de la HU-01 a la HU-11, más la HU-13, la HU-15 y la HU-16. Corte 2: publicar en inglés e informe de formatos. Se publica solo con `OK #código` desde el email de Abel. La confidencialidad se verifica en código, con una lista de términos prohibidos. Las métricas salen de la API o, si no se puede, de la respuesta al email. |
| 2026-12-20 | — | El conector de GitHub no puede crear repos (403) y `gh` no está instalado: Abel crea el repo vacío a mano. |
| 2026-12-21 | 2 | Abel aprueba el horario: borrador el **lunes**; publicación el **martes o miércoles a las 9:00 AR**. |
| 2026-12-21 | 2 | **Línea base** con las estadísticas de 5 posts que pasó Abel: mediana de 842 impresiones (de 397 a 1.368), 45 % fuera de la red en promedio y mediana de 454 miembros alcanzados. Hallazgo: **las reacciones no predicen el alcance** (AI Day, 23 reacciones y 842 impresiones; "¿Para cuándo?", 6 reacciones, 1.031 impresiones y 64 % fuera de la red). Se suma el post de Product Kata a la guía de voz. Objetivo propuesto: mediana ≥ 1.000 impresiones y ≥ 50 % fuera de la red. |
| 2026-12-21 | 2 | **Abel aprueba la Fase 2**, con el objetivo a 8 semanas (mediana ≥ 1.000 impresiones y ≥ 50 % fuera de la red) y la lista de términos prohibidos armada desde el perfil. |
| 2026-12-21 | 3 | **API de LinkedIn validada en la documentación oficial:** se puede publicar con el producto self-serve *Share on LinkedIn* (`w_member_social`). Las imágenes aceptan GIF de hasta 250 cuadros. El token dura 60 días y no hay *refresh token* para cuentas personales. La API de métricas (`memberCreatorPostAnalytics`) da impresiones y alcance, pero **no el desglose dentro / fuera de la red**. Decisión de diseño: las métricas del corte 1 se registran por email. Quedan 3 puntos sin confirmar en la documentación, para la spike del H1. |
| 2026-12-21 | — | Abel crea el repo [abellatuf/Agente-Publicaciones-LinkedIn](https://github.com/abellatuf/Agente-Publicaciones-LinkedIn) (privado) y se sube la spec. |
| 2026-12-21 | 3 | Borrador de la Fase 3: un flujo con 3 corridas (`generar`, `leer-respuestas`, `publicar`), disparo externo para publicar a las 9:00 en punto (GitHub demora los cron), protocolo de email (`OK` solo en la primera línea es lo único que publica), Opus 5.5 para redactar y términos prohibidos en un Secret. |
| 2026-12-21 | 3 | **Disparo solo con GitHub** (decisión de Abel): se descarta cron-job.org. El workflow `publicar` tiene cron cada 30 min entre las 6:00 y las 9:00 AR (martes y miércoles). La primera corrida que arranca en la hora previa espera hasta las 9:00 y publica. Si todas llegan tarde, publica la primera que arranca después de las 9:00. Si eso pasa después de las 11:00, avisa del atraso. `concurrency` y el estado evitan publicar dos veces. |
| 2026-12-21 | 3 | **Sin post de prueba** (decisión de Abel): el primer post real valida la publicación por API. Si LinkedIn lo rechaza, el agente avisa y Abel lo publica a mano. El GIF se valida con el primer post que lleve visual. |
| 2026-12-21 | 3 | **Modelo pendiente.** Abel tiene USD 5 de crédito prepago en la API de Claude, compartido con el agente de ofertas, y va a revisar el saldo en la consola. Propuesta: una clave aparte para este agente, para ver el gasto por agente, y decidir entre Opus 5.5 y Haiku 5.5 con el set de evaluación. |
| 2026-12-21 | 3 | Abel aprueba una **clave de API aparte** ("Agente LinkedIn") para ver el gasto por agente. Propuesta de modelo, pendiente de su OK: **Haiku 5.5 como principal** (~USD 0,10–0,15 por mes; los USD 5 duran 4 meses o más entre los dos agentes) y **Gemini gratis de respaldo**, con la cadena del agente de ofertas. El set de evaluación compara Haiku con Opus antes del uso real. |
| 2026-12-21 | — | Se agrega el [resumen del proyecto](docs/resumen-del-proyecto.md) para continuar el trabajo en un Proyecto de Claude. |
| 2026-12-21 | 3 | **Abel confirma el modelo: Haiku 5.5 como principal y la capa gratuita de Gemini como respaldo.** Estimación revisada con los supuestos del diseño (~26 pedidos por mes, ~650K tokens de entrada y ~104K de salida): Haiku 5.5 cuesta **~USD 0,12 por mes** (hasta ~0,17 con razonamiento) y cumple el RNF-01. Se corrige la cifra de Opus 5.5: **~USD 4,7 por mes**, no USD 2–3. El set de evaluación compara Haiku con Opus antes del uso real. Se suma el Secret `GEMINI_API_KEY`. |
| 2026-12-21 | 3 | **Abel aprueba la Fase 3.** |
| 2026-12-21 | 4 | Borrador de la Fase 4: 6 hitos. **H0** cimientos y spike de LinkedIn sin publicar; **H1** walking skeleton de punta a punta, con una prueba de voz (Haiku 5.5 contra Opus 5.5, 3 temas que puntúa Abel) como compuerta y el **primer post real como cierre**; **H2** verificación y evaluación completas, antes de sumar fuentes porque más fuentes es más riesgo de confidencialidad; **H3** fuentes, tema, inglés y visual; **H4** cambios por email, GIF, Gemini y errores; **H5** métricas y trazabilidad. El corte 2 queda en el backlog. |
| 2026-12-21 | 4 | **Abel aprueba la Fase 4** sin cambios: orden de los hitos, walking skeleton en el H1 con la prueba de voz como compuerta y el primer post real como cierre. Arranca la Fase 5 por el H0. |

### Próximo paso

Fase 5, **H0** del [plan de la Fase 4](docs/04-plan-de-tareas.md) (cimientos y spike de LinkedIn sin publicar). El asistente presenta la propuesta del H0 y Abel la aprueba antes de escribir código.

### Cómo retomar en otro chat

Si el contexto de un chat se agota, o para seguir desde un Proyecto de Claude, empezá por el [resumen del proyecto](docs/resumen-del-proyecto.md), o pegá este mensaje:

> Estoy construyendo un agente con Spec Driven Development. Toda la spec y las decisiones están en https://github.com/abellatuf/Agente-Publicaciones-LinkedIn. Leé el README (índice y bitácora), `docs/resumen-del-proyecto.md` y los archivos de `docs/`, y seguí desde el **Próximo paso** de la bitácora. Trabajamos fase por fase, en español, y no se avanza sin mi aprobación.
