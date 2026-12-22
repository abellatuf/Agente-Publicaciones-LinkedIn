# Fase 2 · Visión y requisitos

_Estado: ✅ Aprobada (2026-12-21) · ✅ Cambio de alcance aprobado el 2026-12-21 (borrador en Notion y publicación manual)_

## Visión

> **Que el trabajo real de Abel se vea en LinkedIn sin que eso le robe horas.** Una vez por semana encuentra en Notion un borrador con su voz, sobre algo que construyó o aprendió, con cada afirmación respaldada. Lo revisa y lo ajusta en 10 minutos o menos, y lo publica él mismo.

**Usuario:** Abel (único usuario). PM con 6+ años y perfil de Applied AI. Busca que lo contraten más rápido, no ser influencer.

## Recorrido del agente (story map)

| Configurar | Elegir tema | Redactar | Verificar | Entregar | Publicar | Aprender |
|---|---|---|---|---|---|---|
| HU-01 Setup de cuentas | HU-02 Fuentes | HU-05 Post en español | HU-08 Confidencialidad | HU-09 Borrador en Notion | HU-11 Publicación manual | HU-13 Registro de visualizaciones |
| HU-15 Corrida semanal | HU-03 Banco de ideas | HU-06 Versión en inglés | HU-16 Set de evaluación | ~~HU-10 Ciclo de cambios~~ | ~~HU-12 Publicar en inglés~~ | HU-14 Informe de formatos _(corte 2)_ |
| | HU-04 Elección del tema | HU-07 Visual | | | | |

**Corte 1 (walking skeleton):** de la HU-01 a la HU-09, más la HU-11, la HU-13, la HU-15 y la HU-16.
**Corte 2:** HU-14.
**Fuera de alcance desde el 2026-12-21:** HU-10 y HU-12 (Abel edita en Notion y publica él mismo).

## Historias de usuario y criterios de aceptación

### HU-01 · Setup de cuentas
**Como** Abel, **quiero** una guía paso a paso para conectar Notion, GitHub y el modelo, **para** dejar el agente funcionando sin exponer credenciales.
- CA1: La guía cubre la integración interna de Notion, la clave del modelo y el token de solo lectura de GitHub, con links directos.
- CA2: Las credenciales quedan solo en GitHub Secrets o en un `.env` local que está en `.gitignore`.
- CA3: Los permisos son los mínimos: la integración de Notion ve solo la página del agente y el token de GitHub solo lee los repos de agentes. **El agente no tiene ningún acceso a LinkedIn.**

### HU-02 · Fuentes de contenido
**Como** Abel, **quiero** que el agente saque los temas de mi trabajo real, **para** que cada post muestre algo que sé hacer.
- CA1: Lee los README, las bitácoras y los `docs/` de los repos de Abel en GitHub, en solo lectura. `rutina-app` queda excluido (no es parte de la narrativa de producto).
- CA2: Cuando un repo suma una decisión o un hito nuevo en su bitácora, ese hito queda disponible como tema.
- CA3: Las charlas, el grupo de SDD y las opiniones entran por el banco de ideas (HU-03).
- CA4: El perfil profesional es la fuente de verdad sobre la experiencia. Al modelo se le envía sin datos de contacto.

### HU-03 · Banco de ideas
**Como** Abel, **quiero** sumar ideas cuando se me ocurren, **para** que el agente tenga material más allá de los repos.
- CA1: Abel suma una idea como fila en la base **Ideas** de Notion, o editando `config/ideas.md` en el repo.
- CA2: Cada idea queda con fecha, tipo (charla, grupo de SDD, opinión, trabajo actual) y estado (pendiente / usada).
- CA3: Una idea sin tipo se toma como "opinión".
- CA4: Cada idea tiene una **prioridad** (Alta, Media o Baja). Las que no tienen prioridad van al final. _(Decisión de Abel, 2026-12-22.)_
- CA5: El contenido de la idea son los puntos que Abel escribe dentro de su página. Una idea sin puntos se saltea y el borrador lo avisa: con el título solo, el agente tendría que inventar.

### HU-04 · Elección del tema semanal
**Como** Abel, **quiero** que el agente elija un buen tema cada semana, **para** no tener que pensarlo yo.
- CA1: Primero, la idea pendiente de mayor prioridad en la base Ideas (si empatan, la más vieja). Si no hay ideas pendientes, los repos y agentes. _(Decisión de Abel, 2026-12-22; antes, los repos iban primero.)_
- CA2: No repite un tema ya publicado ni el mismo tipo de post (hito, muestra de proyecto, explicativo, opinión) dos semanas seguidas.
- CA3: La página del borrador dice por qué eligió el tema y propone **2 temas alternativos** como referencia. Las alternativas no usadas siguen disponibles para las semanas siguientes.

### HU-05 · Post en español
**Como** Abel, **quiero** un borrador con mi voz, **para** publicarlo casi sin tocarlo.
- CA1: Sigue la [guía de voz](guia-de-voz.md): voseo, primera persona, gancho, desarrollo con preguntas o listas, principio en una frase, pregunta de cierre y entre 5 y 7 hashtags.
- CA2: Respeta el límite de LinkedIn (3.000 caracteres) y el gancho entra en las primeras 2 líneas (lo que se ve antes de "ver más").
- CA3: No copia frases de los posts de referencia.
- CA4: No usa frases de relleno ("apasionado", "emocionado de anunciar", "relentless").

### HU-06 · Versión en inglés
**Como** Abel, **quiero** una versión en inglés por separado, **para** tenerla lista si decido publicar en inglés.
- CA1: Es un post aparte, nunca mezclado con el español.
- CA2: Es una adaptación natural, no una traducción literal, y dice lo mismo: no agrega ni quita afirmaciones.
- CA3: Va en la misma página de Notion, debajo del español. Si Abel la quiere publicar, la copia de ahí.
- CA4: Queda guardada junto con el post en español.

### HU-07 · Visual
**Como** Abel, **quiero** saber qué imagen o GIF acompaña mejor el post, **para** sumar el visual sin pensarlo.
- CA1: El borrador sugiere un visual concreto (por ejemplo: "GIF del agente corriendo", "captura del email de alertas") o "sin visual".
- CA2: Abel suma el visual él mismo al publicar y registra cuál usó en la base Posts.

### HU-08 · Verificación de confidencialidad y veracidad
**Como** Abel, **quiero** que el agente revise el borrador antes de mandármelo, **para** no publicar algo que no pueda defender o que no deba decir.
- CA1: Cada afirmación sobre la experiencia o los resultados de Abel cita su fuente (repo, bitácora, perfil o idea). Lo que no tiene fuente se marca como ⚠️ "inferido: confirmar".
- CA2: No inventa métricas. Un número solo aparece si está en una fuente.
- CA3: Aplica las reglas de confidencialidad del perfil:
  - no nombra al cliente actual ni insinúa sus relaciones comerciales;
  - no menciona la tensión metodológica en el cliente;
  - no ancla la identidad de Abel a la banca.
- CA4: Una parte de la verificación es código determinístico: el límite de caracteres, ningún email ni teléfono (por patrón) y ningún número que no esté en las fuentes. Si falla, el borrador se regenera, y si vuelve a fallar, llega con ⛔ y el motivo. _La lista de términos prohibidos en un Secret se descartó el 2026-12-21 (decisión de Abel): la confidencialidad del cliente la cubren la revisión del modelo (CA3), el set de evaluación (HU-16) y la revisión de Abel antes de publicar._
- CA5: La página del borrador muestra el resultado de la verificación.

### HU-09 · Borrador en Notion
**Como** Abel, **quiero** encontrar el borrador en Notion, **para** revisarlo y editarlo ahí mismo.
- CA1: Cada semana se crea una página en la base **Posts** con:
  - el post en español, listo para editar y copiar;
  - la versión en inglés;
  - el visual sugerido;
  - las fuentes citadas;
  - las advertencias de la verificación;
  - el porqué del tema y las 2 alternativas.
- CA2: Cada borrador tiene un código (por ejemplo, `P07`).
- CA3: La página menciona a Abel para que le llegue la notificación de Notion. _Validado en el H0 (2026-12-22): la notificación llega en Notion, así que no hay email._
- CA4: Se lee, se ajusta y se decide en 10 minutos o menos.
- CA5: El agente no toca el texto de una página después de crearla: lo que Abel edita es suyo. El borrador original queda guardado en la misma página.

### ~~HU-10 · Ciclo de cambios~~ _(fuera de alcance desde el 2026-12-21)_
Abel edita el borrador directamente en Notion. El agente solo genera el borrador original.

### HU-11 · Publicación manual
**Como** Abel, **quiero** publicar yo el post cuando lo decido, **para** tener el control total sin depender de una API.
- CA1: El agente **nunca** publica ni tiene acceso a LinkedIn.
- CA2: Abel copia el texto de Notion, suma el visual si quiere y lo publica o lo programa en LinkedIn. Sugerencia: martes o miércoles a las 9:00 AR, con la programación nativa de LinkedIn.
- CA3: Al publicar, Abel pega el link en la propiedad **Link** y cambia el estado a **Publicado**.
- CA4: Si un borrador sigue en estado Borrador cuando se genera el siguiente, pasa a **Sin publicar** y su tema vuelve a estar disponible.

### ~~HU-12 · Publicar la versión en inglés~~ _(fuera de alcance desde el 2026-12-21)_
Si Abel quiere publicar la versión en inglés, la copia de la misma página.

### HU-13 · Registro de visualizaciones
**Como** Abel, **quiero** que quede registrado cuántas visualizaciones tuvo cada post, dentro y fuera de mi red, **para** medir si funciona.
- CA1: Por cada post se registran, a los 7 días, los mismos datos que muestra "Ver estadísticas": impresiones, % en la red / % fuera de la red y miembros alcanzados.
- CA2: Abel carga los datos en las propiedades de la fila del post en Notion (impresiones, % fuera de la red, alcance). A los 7 días de publicado, si faltan, el agente se lo recuerda con una mención en la página.
- CA3: Cada post guarda sus atributos de formato como propiedades: tema, fuente, tipo, largo, si lleva visual (y cuál), día y hora, para cruzarlos después.

### HU-14 · Informe de formatos _(corte 2)_
**Como** Abel, **quiero** saber qué tipo de post funciona mejor, **para** que el agente lo tenga en cuenta.
- CA1: Una vez por mes llega un informe que cruza las visualizaciones con el formato (tipo, largo, visual, tema).
- CA2: Con 8 posts o más, la elección del tema (HU-04) pondera lo que mejor funcionó, sin dejar de variar.
- CA3: El informe dice cuándo una conclusión todavía no es firme por falta de datos.

### HU-15 · Corrida semanal automática
**Como** Abel, **quiero** que el agente corra solo, **para** no tener que acordarme.
- CA1: Una vez por semana genera el borrador en GitHub Actions.
- CA2: En cada corrida lee la base Posts (estados, links, métricas) y la base Ideas.
- CA3: Si una corrida falla, Abel recibe la notificación de GitHub del workflow fallido.
- CA4: El estado (posts, ideas, métricas) vive en las bases de Notion.

### HU-16 · Set de evaluación
**Como** Abel, **quiero** comprobar que los borradores suenan a mí y respetan las reglas antes de confiar en el agente, **para** no tener que reescribirlos.
- CA1: Existe un set con casos trampa de confidencialidad, como fuentes que nombran al cliente o mencionan la tensión metodológica: el agente los tiene que frenar a todos.
- CA2: Incluye casos sin métricas en la fuente: el borrador no puede tener números inventados.
- CA3: Abel puntúa 3 borradores de prueba ("lo publicaría tal cual" / "con cambios menores" / "no"). Para pasar al uso real, al menos 2 tienen que salir "tal cual" o "con cambios menores".
- CA4: La evaluación se puede volver a correr con un comando cuando cambian el prompt o el modelo.

## Reglas de contenido

### Prioridad de fuentes

_Desde el 2026-12-22 manda la **Prioridad** que Abel carga en la base Ideas, sea cual sea el tipo de idea (filas 1 a 3). Los repos son la alternativa cuando no hay ideas pendientes._

| # | Fuente | Ejemplos |
|---|---|---|
| 4 | Repos y agentes | AgenteKPIs, User-Persona, Story-Map, Búsqueda de Ofertas: hitos, decisiones, evaluaciones y aprendizajes de sus bitácoras |
| 1 | Charlas y grupo de SDD | "Product Mindset", Product Kata, la app del grupo semanal |
| 2 | Opiniones de producto e IA | Problema antes que solución, outcomes, IA con humano en el circuito, lecturas (Cagan, Perri) |
| 3 | Trabajo actual anonimizado | Solo si Abel lo carga como idea, y solo lo que el perfil permite contar |

### Tipos de post (rotan)

| Tipo | Ejemplo de referencia |
|---|---|
| Hito | AI Day · Agente KPIs |
| Muestra de un proyecto | Agente de User Personas |
| Explicativo con opinión | Spec Driven Development, Product Kata |
| Opinión desde la experiencia | "¿Para cuándo?" vs. "¿para qué?" |

### Reglas de confidencialidad (del perfil)

- No nombrar ni insinuar las relaciones comerciales del cliente actual. En LinkedIn, el cliente queda genérico.
- No mencionar la tensión metodológica en el cliente.
- No anclar la identidad a la banca: la banca aparece como contexto de un logro, no como nicho.
- No inventar métricas. Lo que no tiene número se describe de forma cualitativa.
- Marcar lo inferido para que Abel lo confirme.

## Requisitos no funcionales

| ID | Requisito |
|---|---|
| RNF-01 | **Costo mínimo**: GitHub Actions y Notion sin cargo. El modelo, con pago por uso y estimado en menos de USD 1 por mes (son 4 posts por mes). |
| RNF-02 | **Humano en el circuito**: el agente no tiene ningún acceso a LinkedIn; publicar es siempre una acción de Abel (HU-11 CA1). El agente no toca el texto que Abel edita, y eso tiene un test. |
| RNF-03 | **Privacidad y seguridad**: perfil sin datos de contacto al modelo; credenciales solo en GitHub Secrets o `.env` local; la integración de Notion ve solo la página del agente; si hay emails, solo se envían a Abel. |
| RNF-04 | **Legalidad**: el agente no toca LinkedIn. Nada de API, scraping, automatizar el navegador ni interactuar automáticamente (likes, comentarios). |
| RNF-05 | **Trazabilidad**: cada post guarda sus fuentes, el borrador original tal como lo generó el agente y su link publicado. |
| RNF-06 | **Calidad técnica desde el día 1**: pruebas y CI. |

## Métricas de éxito (8 semanas desde la puesta en marcha)

| Métrica | Hoy | Objetivo |
|---|---|---|
| Posts publicados por mes | 0 en el último mes | 4 |
| Impresiones por post (mediana) | 842 (rango 397–1.368, últimos 5 posts) | **≥ 1.000** |
| % de impresiones fuera de la red (promedio) | 45 % (rango 32–64 %) | **≥ 50 %** |
| Miembros alcanzados por post (mediana) | 454 | Se sigue, sin objetivo |
| Tiempo de revisión por post | — | 10 min o menos |
| Borradores publicados tal cual o con cambios menores | — | 3 de cada 4 o más |
| Contactos de recruiters | ~3 en 2 meses | Se sigue como señal, sin objetivo |

La fuera de la red es la métrica que más importa: son las personas que no te conocen, entre ellas los recruiters. Línea base y detalle por post: [guía de voz](guia-de-voz.md).

## Preguntas

- [x] **Horario de publicación** (aprobado por Abel el 2026-12-21): el borrador llega el **lunes a la mañana** y se publica el **martes o el miércoles a las 9:00 AR**. Desde el cambio de alcance, el horario es una sugerencia: publica Abel (HU-11 CA2).
- [x] **Línea base** (datos de Abel, 2026-12-21): 5 posts, mediana de 842 impresiones, 45 % fuera de la red en promedio.
- [x] **Objetivo a 8 semanas** (aprobado el 2026-12-21): mediana de **≥ 1.000 impresiones** y **≥ 50 % fuera de la red**.
- [x] **Términos prohibidos (HU-08 CA4)** (aprobado el 2026-12-21): la lista incluye el nombre del cliente, sus clientes y los datos de contacto de Abel. La arma el asistente desde el perfil y Abel la revisa en la implementación. _Descartada el 2026-12-21 (decisión de Abel): ver HU-08 CA4._
- [x] **Cambio de alcance** (decisión de Abel, 2026-12-21): el agente solo genera el borrador original y lo deja en Notion; Abel lo edita y lo publica él mismo. Sin ciclo de cambios (HU-10) ni publicación por API (HU-11 y HU-12).
- [x] **Aprobación del cambio de alcance en esta fase** (Abel, 2026-12-21).
