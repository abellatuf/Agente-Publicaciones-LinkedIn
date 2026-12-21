# Resumen del proyecto · Agente de Publicaciones en LinkedIn

> Contexto completo para retomar el trabajo en un chat nuevo o en un Proyecto de Claude. Actualizado el 2026-12-21. La fuente de verdad es el repo: [abellatuf/Agente-Publicaciones-LinkedIn](https://github.com/abellatuf/Agente-Publicaciones-LinkedIn) (privado).

## Qué es

Un agente que arma publicaciones de LinkedIn a partir del trabajo real de Abel (repos, charlas, aprendizajes) y las publica **solo con su aprobación**.

**Objetivo:** que lo contraten más rápido. **No** es para ser influencer.

## Cómo trabajamos

- **Spec Driven Development**, en 5 fases. Cada fase vive en un archivo de `docs/` y no se avanza sin la aprobación explícita de Abel.
- Todo en español. El README tiene el índice y la bitácora de decisiones.
- Abel define y decide. El asistente propone, cuestiona y redacta.
- Se pregunta lo justo: los temas técnicos (permisos, stack, estructura) los propone el asistente.
- Feedback punto por punto, con reescrituras dirigidas y no completas.
- Se marca qué está confirmado y qué es inferido.
- Mismo formato y stack que los otros agentes de Abel ([Agente-Busqueda-Ofertas-Laborales](https://github.com/abellatuf/Agente-Busqueda-Ofertas-Laborales), AgenteKPIs, User-Persona, Story-Map).

## Estado (2026-12-21)

| # | Fase | Estado |
|---|---|---|
| 1 | [Definición del problema](01-definicion-del-problema.md) + [Guía de voz](guia-de-voz.md) | ✅ Aprobada |
| 2 | [Visión y requisitos](02-vision-y-requisitos.md) | ✅ Aprobada |
| 3 | [Diseño del agente](03-diseno-del-agente.md) | 📝 Falta decidir el modelo |
| 4 | Plan de tareas por hitos | ⏳ |
| 5 | Implementación y validación | ⏳ |

**Próximo paso:**
1. Abel confirma el modelo propuesto: Haiku 5.5 como principal y Gemini gratis de respaldo (ver Pendiente de decisión).
2. Con eso se aprueba la Fase 3.
3. Se redacta la Fase 4 (hitos con un walking skeleton primero, como en el agente de ofertas).

## Decisiones clave

**Producto**
- **1 post por semana.** El borrador llega el **lunes** por email; con el OK, se publica el **martes o el miércoles a las 9:00 AR**.
- Cada post se genera **en español y en inglés por separado**, nunca mezclados. Se publica en español; el inglés queda guardado (publicarlo es el corte 2).
- **Fuentes, por prioridad:**
  1. repos y agentes;
  2. charlas y grupo de SDD;
  3. opiniones de producto e IA;
  4. trabajo actual anonimizado, como **último recurso**.
- **Voz:** la [guía de voz](guia-de-voz.md), extraída de 5 posts de Abel. Usa voseo y primera persona, y estos recursos:
  - gancho con pregunta, anécdota o analogía;
  - listas con → o un emoji por ítem;
  - cita a referentes (Cagan, Perri);
  - un principio en una frase;
  - pregunta de cierre;
  - entre 5 y 7 hashtags.
- **Confidencialidad, según el perfil:**
  - no nombrar al cliente actual ni sus relaciones;
  - no mencionar la tensión metodológica;
  - no anclar la identidad a la banca;
  - no inventar métricas;
  - marcar lo inferido.

**Métricas**
- Línea base de los 5 posts: **mediana de 842 impresiones**, **45 % fuera de la red** y mediana de 454 miembros alcanzados.
- Objetivo a 8 semanas: **mediana ≥ 1.000 impresiones** y **≥ 50 % fuera de la red**.
- Hallazgo: **las reacciones no predicen el alcance**. Los posts de opinión con experiencia propia son los que más llegaron fuera de la red.

**Aprobación y publicación**
- Por **email**. Solo `OK`, sola en la primera línea y respondiendo al borrador `#Pnn`, publica. Los comentarios generan una nueva versión.
- Otras órdenes por email:
  - `tema 2`: rehace el borrador con otro tema;
  - `idea: ...`: suma una idea al banco;
  - `#P07 1368 51 788`: registra las métricas.
- **API oficial de LinkedIn** (producto self-serve *Share on LinkedIn*, `w_member_social`). Admite GIFs de hasta 250 cuadros.
- El token dura **60 días**, sin renovación automática. El agente avisa 7 días antes y se renueva con un script en ~3 minutos.
- Las **métricas se cargan por email**: la API no da el desglose dentro / fuera de la red.
- **No hay post de prueba:** el primer post real valida la API. Si falla, Abel lo publica a mano.

**Técnica**
- Es un **flujo, no un agente autónomo**: el código decide y el modelo redacta y revisa. Las reglas críticas son código con tests:
  - nunca publicar sin OK;
  - términos prohibidos (en el Secret `TERMINOS_PROHIBIDOS`);
  - límite de 3.000 caracteres.
- Tres corridas en **GitHub Actions**: `generar` (lunes), `leer-respuestas` (diaria) y `publicar` (martes y miércoles).
- **Disparo solo con GitHub:** cron cada 30 min entre las 6:00 y las 9:00 AR. La primera corrida que arranca en la hora previa espera hasta las 9:00 y publica.
- Stack: TypeScript con Node 24 (sin build), `@anthropic-ai/sdk`, Vitest, CI en cada push y estado en la rama `estado`. Reutiliza los módulos de Gmail del agente de ofertas (IMAP en solo lectura, SMTP con destinatario fijo).
- **Secrets:** `LINKEDIN_ACCESS_TOKEN`, `GMAIL_USER`, `GMAIL_APP_PASSWORD` (una contraseña de aplicación nueva), `GH_REPOS_TOKEN` (solo lectura de los repos de agentes), `ANTHROPIC_API_KEY` y `TERMINOS_PROHIBIDOS`.

## Pendiente de decisión

- **Modelo.** Abel tiene **USD 5 de crédito prepago** en la API de Claude, compartido con el agente de ofertas, que gasta menos de USD 1 por mes. Las opciones:

  | Modelo | Costo de este agente | Cuánto duran los USD 5 (los dos agentes) |
  |---|---|---|
  | Haiku 5.5 | ~USD 0,10–0,15 por mes | 4 meses o más |
  | Opus 5.5 | ~USD 2–3 por mes | ~1,5 meses |

  **Propuesta:**
  - **Haiku 5.5 como principal** y la **capa gratuita de Gemini como respaldo**, reutilizando la cadena de respaldo y los reintentos ante errores 503 y 429 del agente de ofertas.
  - Una clave de Gemini en un proyecto de Google Cloud propio, para no compartir los 20 pedidos por día.
  - Antes del uso real, el set de evaluación (HU-16) compara Haiku con Opus: si Haiku no da la voz, se pasa a Opus.

  **Falta el OK de Abel.** Con eso se aprueba la Fase 3.

## Decidido el 2026-12-21

- **Clave de API aparte** ("Agente LinkedIn") en la misma organización de Claude, para ver en Usage el gasto de cada agente por separado.

## Datos que no van al repo

- Datos de contacto de Abel y nombres de clientes: solo en el perfil privado y en el Secret `TERMINOS_PROHIBIDOS`.
- El perfil profesional completo está en la compu de Abel (`Documents/Abel_Latuf_Professional_Profile.md`). Al modelo se le envía una versión **sin datos de contacto**.

## Instrucciones sugeridas para el Proyecto

> Sos mi asistente para construir el "Agente de Publicaciones en LinkedIn" con Spec Driven Development. El repo https://github.com/abellatuf/Agente-Publicaciones-LinkedIn es la fuente de verdad: antes de proponer algo, leé el README (bitácora y próximo paso) y los archivos de `docs/`. Trabajamos fase por fase, en español, y no avanzamos sin mi aprobación explícita. Preguntame solo lo que tengo que decidir yo; los temas técnicos (permisos, stack, estructura) proponelos vos. Cada decisión que tomemos se registra en la bitácora del README. Nunca incluyas mis datos de contacto ni nombres de clientes en el repo ni en los prompts del modelo.
