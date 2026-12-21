# Resumen del proyecto · Agente de Publicaciones en LinkedIn

> Contexto completo para retomar el trabajo en un chat nuevo o en un Proyecto de Claude. Actualizado el 2026-12-21. La fuente de verdad es el repo: [abellatuf/Agente-Publicaciones-LinkedIn](https://github.com/abellatuf/Agente-Publicaciones-LinkedIn) (privado).

## Qué es

Un agente que, una vez por semana, arma un **borrador de post de LinkedIn** a partir del trabajo real de Abel (repos, charlas, aprendizajes) y lo deja en **Notion**. Abel lo edita ahí y **lo publica él mismo**. El agente nunca publica ni tiene acceso a LinkedIn.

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
| 2 | [Visión y requisitos](02-vision-y-requisitos.md) | ✅ Aprobada (con el cambio de alcance del 2026-12-21) |
| 3 | [Diseño del agente](03-diseno-del-agente.md) | ✅ Aprobada (con el cambio de alcance del 2026-12-21) |
| 4 | [Plan de tareas por hitos](04-plan-de-tareas.md) | ✅ Aprobada (con el cambio de alcance del 2026-12-21) |
| 5 | Implementación y validación | 🚧 En curso (H0) |

**Próximo paso:** Fase 5, **H0** del [plan](04-plan-de-tareas.md) (cimientos y Notion). El asistente presenta la propuesta del H0 y Abel la aprueba antes de escribir código.

## Decisiones clave

**Producto**
- **1 post por semana.** El borrador llega el **lunes** a Notion. Abel lo edita y lo publica él mismo; sugerencia: **martes o miércoles a las 9:00 AR**, con la programación nativa de LinkedIn.
- Cada post se genera **en español y en inglés por separado**, nunca mezclados, en la misma página de Notion. Si Abel quiere publicar el inglés, lo copia de ahí.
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

**Entrega y publicación (cambio de alcance del 2026-12-21)**
- El borrador es una página en la base **Posts** de Notion: post en español, versión en inglés, visual sugerido, fuentes, advertencias, porqué del tema y 2 alternativas, y el borrador original plegado.
- La página **menciona a Abel** para que le llegue la notificación. Si una integración no puede notificar así (se valida en el H0), llega un email de una línea con el link.
- Abel edita, publica o programa en LinkedIn, pega el link y pasa el estado a **Publicado**. El agente no toca el texto después de crearlo.
- Sin ciclo de cambios: Abel edita directo. Un borrador no publicado pasa a **Sin publicar** cuando llega el siguiente.
- **Ideas:** base Ideas de Notion. **Métricas:** propiedades de la fila del post; a los 7 días, si faltan, el agente se lo recuerda con una mención.
- **No se usa la API de LinkedIn:** exigía una app asociada a una Página de empresa, renovar el token cada 60 días y no daba el % fuera de la red.

**Técnica**
- Es un **flujo, no un agente autónomo**: el código decide y el modelo redacta y revisa. Las reglas críticas son código con tests:
  - límite de 3.000 caracteres;
  - ningún email ni teléfono (por patrón);
  - ningún número que no esté en las fuentes;
  - el texto de una página no se modifica después de crearla.
- **Sin lista de términos prohibidos** (decisión de Abel): la confidencialidad del cliente la cubren la revisión del modelo, el set de evaluación y Abel al publicar.
- Una sola corrida en **GitHub Actions**: `generar`, los lunes. Si falla, avisa la notificación de GitHub.
- **Modelo:** Haiku 5.5 como principal (~USD 0,04 por mes) y la capa gratuita de Gemini como respaldo, con la cadena del agente de ofertas. Antes del uso real, el set de evaluación compara Haiku con Opus 5.5 (~USD 1,6 por mes); si Haiku no da la voz, se vuelve a decidir.
- Stack: TypeScript con Node 24 (sin build), `@anthropic-ai/sdk`, Vitest, CI en cada push. El estado vive en Notion (sin rama `estado`). Reutiliza la integración con Notion de AgenteKPIs.
- **Secrets:** `NOTION_TOKEN`, `GH_REPOS_TOKEN` (solo lectura de los repos de agentes), `ANTHROPIC_API_KEY` (clave aparte, "Agente LinkedIn") y `GEMINI_API_KEY` (respaldo). **Variables:** `NOTION_PAGINA`, `NOTION_POSTS_DS`, `NOTION_IDEAS_DS` y `NOTION_USUARIO_ID`. Gmail solo si la mención no notifica.
- **Plan:** 5 hitos. H0 cimientos y Notion; H1 walking skeleton (cierra con el primer post publicado por Abel); H2 verificación y evaluación; H3 fuentes, tema, ideas, inglés y visual; H4 robustez y métricas.

## Decidido el 2026-12-21

- **Clave de API aparte** ("Agente LinkedIn") en la misma organización de Claude, para ver en Usage el gasto de cada agente por separado.
- **Modelo:** Haiku 5.5 como principal y Gemini gratis de respaldo (clave en un proyecto de Google Cloud propio, para no compartir los 20 pedidos por día). Con eso se aprobó la Fase 3.
- **Fase 4 aprobada:** 6 hitos (H0 a H5), walking skeleton en el H1 con la prueba de voz como compuerta y el primer post real como cierre.
- **Cambio de alcance:** borrador en Notion, Abel edita y publica a mano, sin ciclo de cambios, sin API de LinkedIn ni email, y sin lista de términos prohibidos. Plan replanificado en 5 hitos. **Aprobado.**

## Datos que no van al repo

- Datos de contacto de Abel y nombres de clientes: solo en el perfil privado.
- El perfil profesional completo está en la compu de Abel (`Documents/Abel_Latuf_Professional_Profile.md`). Al modelo se le envía una versión **sin datos de contacto**.

## Instrucciones sugeridas para el Proyecto

> Sos mi asistente para construir el "Agente de Publicaciones en LinkedIn" con Spec Driven Development. El repo https://github.com/abellatuf/Agente-Publicaciones-LinkedIn es la fuente de verdad: antes de proponer algo, leé el README (bitácora y próximo paso) y los archivos de `docs/`. Trabajamos fase por fase, en español, y no avanzamos sin mi aprobación explícita. Preguntame solo lo que tengo que decidir yo; los temas técnicos (permisos, stack, estructura) proponelos vos. Cada decisión que tomemos se registra en la bitácora del README. Nunca incluyas mis datos de contacto ni nombres de clientes en el repo ni en los prompts del modelo.
