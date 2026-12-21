# Fase 2 · Visión y requisitos

_Estado: ✅ Aprobada (2026-12-21)_

## Visión

> **Que el trabajo real de Abel se vea en LinkedIn sin que eso le robe horas.** Una vez por semana recibe por email un borrador con su voz, sobre algo que construyó o aprendió, con cada afirmación respaldada. Lo revisa en 10 minutos o menos y, con un "OK", queda publicado.

**Usuario:** Abel (único usuario). PM con 6+ años y perfil de Applied AI. Busca que lo contraten más rápido, no ser influencer.

## Recorrido del agente (story map)

| Configurar | Elegir tema | Redactar | Verificar | Aprobar | Publicar | Aprender |
|---|---|---|---|---|---|---|
| HU-01 Setup de cuentas | HU-02 Fuentes | HU-05 Post en español | HU-08 Confidencialidad | HU-09 Email de borrador | HU-11 Publicación con OK | HU-13 Registro de visualizaciones |
| HU-15 Corrida semanal | HU-03 Banco de ideas | HU-06 Versión en inglés | HU-16 Set de evaluación | HU-10 Ciclo de cambios | HU-12 Publicar en inglés _(corte 2)_ | HU-14 Informe de formatos _(corte 2)_ |
| | HU-04 Elección del tema | HU-07 Visual | | | | |

**Corte 1 (walking skeleton):** de la HU-01 a la HU-11, más la HU-13, la HU-15 y la HU-16.
**Corte 2:** HU-12 y HU-14.

## Historias de usuario y criterios de aceptación

### HU-01 · Setup de cuentas
**Como** Abel, **quiero** una guía paso a paso para conectar LinkedIn, Gmail y el modelo, **para** dejar el agente funcionando sin exponer credenciales.
- CA1: La guía cubre la app de LinkedIn (producto "Share on LinkedIn" y permiso `w_member_social`), la contraseña de aplicación de Gmail y la clave del modelo, con links directos.
- CA2: Las credenciales quedan solo en GitHub Secrets o en un `.env` local que está en `.gitignore`.
- CA3: El agente avisa por email **7 días antes** de que venza el token de LinkedIn (dura 60 días) y la guía explica cómo renovarlo.
- CA4: Los permisos son los mínimos: publicar en el perfil de Abel y leer su perfil básico. Ninguno para leer mensajes, conexiones ni actuar sobre otras cuentas.

### HU-02 · Fuentes de contenido
**Como** Abel, **quiero** que el agente saque los temas de mi trabajo real, **para** que cada post muestre algo que sé hacer.
- CA1: Lee los README, las bitácoras y los `docs/` de los repos de Abel en GitHub, en solo lectura. `rutina-app` queda excluido (no es parte de la narrativa de producto).
- CA2: Cuando un repo suma una decisión o un hito nuevo en su bitácora, ese hito queda disponible como tema.
- CA3: Las charlas, el grupo de SDD y las opiniones entran por el banco de ideas (HU-03).
- CA4: El perfil profesional es la fuente de verdad sobre la experiencia. Al modelo se le envía sin datos de contacto.

### HU-03 · Banco de ideas
**Como** Abel, **quiero** sumar ideas cuando se me ocurren, **para** que el agente tenga material más allá de los repos.
- CA1: Abel suma una idea respondiendo cualquier email del agente con una línea `idea: <texto>`, o editando `config/ideas.md` en el repo.
- CA2: Cada idea queda con fecha, tipo (charla, grupo de SDD, opinión, trabajo actual) y estado (pendiente / usada).
- CA3: Si una línea no se entiende, llega un aviso con esa línea.

### HU-04 · Elección del tema semanal
**Como** Abel, **quiero** que el agente elija un buen tema cada semana, **para** no tener que pensarlo yo.
- CA1: Prioridad de fuentes: (1) repos y agentes, (2) charlas y grupo de SDD, (3) opiniones de producto e IA, (4) trabajo actual anonimizado. La 4 solo se usa si no queda nada en las otras.
- CA2: No repite un tema ya publicado ni el mismo tipo de post (hito, muestra de proyecto, explicativo, opinión) dos semanas seguidas.
- CA3: El email del borrador dice por qué eligió el tema y propone **2 temas alternativos**. Abel puede pedir uno con `tema 2`.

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
- CA3: Va en el mismo email, debajo del español, marcada como "no se publica".
- CA4: Queda guardada junto con el post en español.

### HU-07 · Visual
**Como** Abel, **quiero** saber qué imagen o GIF acompaña mejor el post, **para** sumar el visual sin pensarlo.
- CA1: El borrador sugiere un visual concreto (por ejemplo: "GIF del agente corriendo", "captura del email de alertas") o "sin visual".
- CA2: Si Abel adjunta una imagen o un GIF en su respuesta de aprobación, se publica con el post.
- CA3: Si no adjunta nada, se publica solo el texto.

### HU-08 · Verificación de confidencialidad y veracidad
**Como** Abel, **quiero** que el agente revise el borrador antes de mandármelo, **para** no publicar algo que no pueda defender o que no deba decir.
- CA1: Cada afirmación sobre la experiencia o los resultados de Abel cita su fuente (repo, bitácora, perfil o idea). Lo que no tiene fuente se marca como ⚠️ "inferido: confirmar".
- CA2: No inventa métricas. Un número solo aparece si está en una fuente.
- CA3: Aplica las reglas de confidencialidad del perfil:
  - no nombra al cliente actual ni insinúa sus relaciones comerciales;
  - no menciona la tensión metodológica en el cliente;
  - no ancla la identidad de Abel a la banca.
- CA4: Una parte de la verificación es código determinístico: una lista de términos prohibidos (nombres de clientes, de sus clientes, datos de contacto). Si aparece uno, el borrador no se envía: se regenera, y si vuelve a fallar, llega con ⛔ y el motivo.
- CA5: El email muestra el resultado de la verificación.

### HU-09 · Email de borrador
**Como** Abel, **quiero** recibir el borrador por email, **para** revisarlo sin entrar a otra herramienta.
- CA1: Incluye:
  - el post en español, listo para copiar;
  - la versión en inglés;
  - el visual sugerido;
  - las fuentes citadas;
  - las advertencias de la verificación;
  - el porqué del tema y las 2 alternativas;
  - cómo responder.
- CA2: Cada borrador tiene un código (por ejemplo, `#P07`).
- CA3: Se lee y se decide en 10 minutos o menos.

### HU-10 · Ciclo de cambios
**Como** Abel, **quiero** pedir cambios respondiendo el email, **para** ajustar el post sin reescribirlo.
- CA1: Si Abel responde con comentarios, llega una nueva versión que cambia **solo** lo pedido (reescrituras dirigidas, no completas) y marca qué cambió.
- CA2: Si Abel responde con el texto ya editado por él, ese texto es el que se publica, tal cual.
- CA3: No hay límite de vueltas. Cada versión queda guardada.

### HU-11 · Publicación con OK
**Como** Abel, **quiero** que el agente publique por mí solo cuando lo apruebo, **para** ahorrarme el paso sin perder el control.
- CA1: **Solo** publica ante una respuesta de Abel, desde su email, con `OK` y el código del borrador. Cualquier otra respuesta no publica.
- CA2: Publica la última versión aprobada en español, en el perfil de Abel, con visibilidad pública.
- CA3: Publica el **martes o el miércoles a las 9:00 AR**, el que venga primero después del OK. Si el OK llega después del miércoles a las 9:00, publica el martes siguiente.
- CA4: Confirma por email con el link al post. Si falla, avisa con el motivo y no reintenta más de 2 veces.
- CA5: Un borrador sin respuesta no se publica nunca. A la semana siguiente queda vencido y llega el próximo.
- CA6: Nunca publica dos veces el mismo borrador.

### HU-12 · Publicar la versión en inglés _(corte 2)_
**Como** Abel, **quiero** publicar la versión en inglés cuando lo decida, **para** llegar a otro público sin que el agente vuelva a redactar.
- CA1: Se publica solo si Abel responde `OK EN #código`, como un post aparte.
- CA2: Se publica al menos 1 día después de la versión en español, para no competir con ella.

### HU-13 · Registro de visualizaciones
**Como** Abel, **quiero** que quede registrado cuántas visualizaciones tuvo cada post, dentro y fuera de mi red, **para** medir si funciona.
- CA1: Por cada post se registran, a los 7 días, los mismos datos que muestra "Ver estadísticas": impresiones, % en la red / % fuera de la red y miembros alcanzados.
- CA2: El agente toma el dato de la API de LinkedIn si lo permite (se valida en la Fase 3). Si no, se lo pide a Abel por email y él responde en una línea: `#P07 1368 51 788` (impresiones, % fuera de la red, alcance).
- CA3: Cada post guarda sus atributos de formato: tema, fuente, tipo, largo, si lleva visual (y cuál), día y hora, para cruzarlos después.

### HU-14 · Informe de formatos _(corte 2)_
**Como** Abel, **quiero** saber qué tipo de post funciona mejor, **para** que el agente lo tenga en cuenta.
- CA1: Una vez por mes llega un informe que cruza las visualizaciones con el formato (tipo, largo, visual, tema).
- CA2: Con 8 posts o más, la elección del tema (HU-04) pondera lo que mejor funcionó, sin dejar de variar.
- CA3: El informe dice cuándo una conclusión todavía no es firme por falta de datos.

### HU-15 · Corrida semanal automática
**Como** Abel, **quiero** que el agente corra solo, **para** no tener que acordarme.
- CA1: Una vez por semana genera el borrador en GitHub Actions.
- CA2: Revisa a diario las respuestas de Abel (OK, cambios, ideas, vistas).
- CA3: Si una corrida falla, Abel recibe un email de error.
- CA4: El estado (posts, versiones, ideas, métricas) se conserva entre corridas.

### HU-16 · Set de evaluación
**Como** Abel, **quiero** comprobar que los borradores suenan a mí y respetan las reglas antes de confiar en el agente, **para** no tener que reescribirlos.
- CA1: Existe un set con casos trampa de confidencialidad, como fuentes que nombran al cliente o mencionan la tensión metodológica: el agente los tiene que frenar a todos.
- CA2: Incluye casos sin métricas en la fuente: el borrador no puede tener números inventados.
- CA3: Abel puntúa 3 borradores de prueba ("lo publicaría tal cual" / "con cambios menores" / "no"). Para pasar al uso real, al menos 2 tienen que salir "tal cual" o "con cambios menores".
- CA4: La evaluación se puede volver a correr con un comando cuando cambian el prompt o el modelo.

## Reglas de contenido

### Prioridad de fuentes

| # | Fuente | Ejemplos |
|---|---|---|
| 1 | Repos y agentes | AgenteKPIs, User-Persona, Story-Map, Búsqueda de Ofertas: hitos, decisiones, evaluaciones y aprendizajes de sus bitácoras |
| 2 | Charlas y grupo de SDD | "Product Mindset", Product Kata, la app del grupo semanal |
| 3 | Opiniones de producto e IA | Problema antes que solución, outcomes, IA con humano en el circuito, lecturas (Cagan, Perri) |
| 4 | Trabajo actual anonimizado | Último recurso. Solo lo que el perfil permite contar |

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
| RNF-01 | **Costo mínimo**: GitHub Actions, Gmail y la API de LinkedIn sin cargo. El modelo, con pago por uso y estimado en menos de USD 1 por mes (son 4 posts por mes). |
| RNF-02 | **Humano en el circuito**: ningún camino del código publica sin un OK explícito y válido (HU-11 CA1). Esta regla tiene un test. |
| RNF-03 | **Privacidad y seguridad**: perfil sin datos de contacto al modelo; credenciales solo en GitHub Secrets o `.env` local; el buzón se abre en solo lectura y solo se aceptan órdenes desde el email de Abel; los emails solo se envían a Abel; permisos mínimos en LinkedIn. |
| RNF-04 | **Legalidad**: solo la API oficial de LinkedIn. Nada de scraping, automatizar el navegador ni interactuar automáticamente (likes, comentarios). |
| RNF-05 | **Trazabilidad**: cada post guarda sus fuentes, sus versiones, quién y cuándo lo aprobó, y su link publicado. |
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

- [x] **Horario de publicación** (aprobado por Abel el 2026-12-21): el borrador llega el **lunes a la mañana** y, con el OK, se publica el **martes o el miércoles a las 9:00 AR** (el que venga primero). Se aplica en la HU-11 CA3.
- [x] **Línea base** (datos de Abel, 2026-12-21): 5 posts, mediana de 842 impresiones, 45 % fuera de la red en promedio.
- [x] **Objetivo a 8 semanas** (aprobado el 2026-12-21): mediana de **≥ 1.000 impresiones** y **≥ 50 % fuera de la red**.
- [x] **Términos prohibidos (HU-08 CA4)** (aprobado el 2026-12-21): la lista incluye el nombre del cliente, sus clientes y los datos de contacto de Abel. La arma el asistente desde el perfil y Abel la revisa en la implementación.
