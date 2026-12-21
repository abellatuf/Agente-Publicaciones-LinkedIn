# Fase 3 · Diseño del agente

_Estado: 📝 En revisión_

## Rol del agente

**Es un flujo, no un agente autónomo** (lección de AgenteKPIs). El código decide qué pasa y en qué orden; el modelo solo redacta y revisa. Las reglas que importan son código determinístico y tienen tests:
- nunca publicar sin un OK válido;
- la lista de términos prohibidos;
- el límite de caracteres;
- la prioridad de fuentes.

## Validación de la API de LinkedIn (2026-12-21)

Leída en la documentación oficial (learn.microsoft.com/linkedin).

| Pregunta | Lo que dice la documentación | Impacto en el diseño |
|---|---|---|
| ¿Se puede publicar en el perfil propio? | Sí. El producto self-serve **Share on LinkedIn** da `w_member_social`. Documenta `POST /v2/ugcPosts`. La **Posts API** (`/rest/posts`) "reemplaza a ugcPosts", pero sus ejemplos son de organizaciones. | Se usa `/rest/posts` con autor `urn:li:person:{id}`. Si no lo acepta, `/v2/ugcPosts`. **Se valida con la primera publicación real.** |
| ¿Cómo se obtiene el id de la persona? | Producto **Sign in with LinkedIn using OpenID Connect**: `GET /v2/userinfo` devuelve `sub`. La documentación no dice que `sub` sea el id de `urn:li:person`. | Se valida antes de publicar, con `/v2/userinfo`. |
| ¿Imágenes y GIFs? | La **Images API** acepta `w_member_social` y dueños `urn:li:person`. Formatos: JPG, PNG y **GIF de hasta 250 cuadros**; menos de 36 millones de píxeles. No muestra un post de persona con imagen. | HU-07 viable. **Se valida con el primer post que lleve GIF.** |
| ¿Cuánto dura el token? | **60 días.** Los *refresh tokens* son solo para socios aprobados del Marketing Developer Platform. | Renovación manual cada ~60 días, con aviso 7 días antes (HU-01 CA3). Lleva unos 3 minutos. |
| ¿Se pueden leer las métricas? | Existe `memberCreatorPostAnalytics` (permiso `r_member_postAnalytics`): impresiones y miembros alcanzados. **No hay desglose dentro / fuera de la red.** La documentación no dice qué producto da el permiso ni si requiere aprobación. | **Corte 1: registro por email** (HU-13 CA2). Incluso con la API, el % fuera de la red (la métrica principal) hay que cargarlo a mano. La API queda en el backlog. |
| Límites | 150 pedidos por día por miembro. | Sobra: el agente hace menos de 10 por semana. |

## Arquitectura

```
                    ┌──────────────── GitHub Actions ────────────────┐
 Lunes 8:00 AR ──▶  │ generar   fuentes → tema → redacción → verificación → email de borrador │
 Todos los días ──▶ │ leer-respuestas   IMAP (solo lectura) → órdenes de Abel → estado       │
 Mar/Mié 9:00 AR ─▶ │ publicar  ¿hay OK? → LinkedIn → email de confirmación               │
                    └───────────────┬─────────────────────────────────────┘
                                    │ estado: rama `estado` (data/*.json)
   Fuentes: repos de Abel (API de GitHub, solo lectura) · config/ideas.md · config/perfil.md
   Modelo: API de Claude · Emails: Gmail (SMTP para enviar a Abel, IMAP en solo lectura)
```

### Las tres corridas

| Corrida | Cuándo | Qué hace |
|---|---|---|
| `generar` | Lunes 8:00 AR | Junta las fuentes, elige el tema y 2 alternativas, redacta en español y en inglés, verifica y manda el email con el código `#Pnn`. Si hay un borrador anterior sin respuesta, lo marca como vencido (HU-11 CA5). |
| `leer-respuestas` | Todos los días, y antes de `publicar` | Lee las respuestas de Abel y aplica las órdenes (ver Protocolo de email). Si hay pedidos de cambio, genera la nueva versión y la manda. |
| `publicar` | Martes y miércoles 9:00 AR | Si el borrador de la semana tiene un OK válido y todavía no se publicó, lo publica, guarda el link y confirma por email. |

**Disparo puntual, solo con GitHub** (decisión de Abel, 2026-12-21). En el agente de ofertas, GitHub demoró los cron hasta 17 horas, así que no alcanza con un único cron a las 9:00.
- El workflow `publicar` tiene **varios cron, cada 30 minutos entre las 6:00 y las 9:00 AR**, los martes y miércoles.
- La primera corrida que arranca **dentro de la hora previa a las 9:00** espera hasta las 9:00 y publica. Si arranca antes de esa hora, termina sin hacer nada.
- Si todas las corridas llegan tarde, publica la primera que arranca después de las 9:00. Si eso pasa después de las 11:00, avisa del atraso.
- `concurrency` en el workflow, más el estado del post, evitan publicar dos veces (HU-11 CA6).
- Costo estimado: menos de 300 minutos de Actions por mes, dentro de los 2.000 gratuitos de una cuenta personal, compartidos con el agente de ofertas.

### Módulos

| Módulo | Responsabilidad |
|---|---|
| `src/fuentes/repos.ts` | Lee README, bitácora y `docs/` de los repos de Abel (excluye `rutina-app`) y detecta hitos nuevos desde la última corrida. |
| `src/fuentes/ideas.ts` | Banco de ideas (`config/ideas.md` y las que llegan por email). |
| `src/tema.ts` | Elige el tema con reglas: prioridad de fuentes, no repetir tema, rotar el tipo de post. Al modelo le pasa los 3 candidatos. |
| `src/redaccion.ts` | Llama al modelo con el perfil (sin contacto), la guía de voz, los posts de referencia y las fuentes del tema. Devuelve JSON validado: post en español, post en inglés, visual sugerido, afirmaciones con su fuente, tipo y largo. |
| `src/verificacion.ts` | (1) **Código:** términos prohibidos, ≤ 3.000 caracteres, gancho en las 2 primeras líneas, 5–7 hashtags, sin frases de relleno, números que no están en las fuentes. (2) **Modelo:** revisa cada afirmación contra su fuente y las reglas de confidencialidad, y marca lo inferido. |
| `src/email/` | Plantillas (borrador, versión nueva, confirmación, pedido de métricas, aviso de token, error). SMTP con destinatario fijo. IMAP en solo lectura (EXAMINE + BODY.PEEK). |
| `src/ordenes.ts` | Interpreta las respuestas de Abel (ver Protocolo). |
| `src/linkedin/` | Publicar texto, subir imagen o GIF, verificar el token y su vencimiento. |
| `src/estado.ts` | Lee y escribe `data/posts.json`, `data/ideas.json` y `data/metricas.json` en la rama `estado`. |
| `scripts/auth-linkedin.ts` | Renovación del token desde la compu de Abel: abre el login de LinkedIn, recibe el código en `localhost` y muestra el token una vez, para cargarlo en GitHub Secrets. |
| `evals/` | Set de evaluación (HU-16). |

## Protocolo de email

El agente envía desde la cuenta de Abel a la cuenta de Abel, como el agente de ofertas. Las respuestas de Abel quedan en **Enviados**, y desde ahí se leen en solo lectura.

| Abel responde | Efecto |
|---|---|
| `OK` (respondiendo al borrador `#P07`) | Aprueba la última versión. Se publica en el próximo horario. |
| `OK` + una imagen o GIF adjunto | Lo mismo, con el visual. |
| Comentarios en texto libre | Nueva versión que cambia solo lo pedido (HU-10 CA1). |
| El post completo editado, entre las líneas `---` | Ese texto se aprueba tal cual al responder `OK` (HU-10 CA2). |
| `tema 2` | Rehace el borrador con la alternativa 2. |
| `OK EN #P07` | _(corte 2)_ Publica la versión en inglés. |
| `idea: <texto>` | Suma una idea al banco. |
| `#P07 1368 51 788` | Registra impresiones, % fuera de la red y alcance. |
| Algo que no se entiende | Aviso con la línea (HU-03 CA3). |

**Una orden es válida solo si se cumplen todas estas condiciones:**
- el remitente es el email de Abel;
- la respuesta está en el hilo del borrador (`In-Reply-To`) o menciona su código;
- el borrador no venció.

`OK` es la única palabra que publica, y tiene que estar sola en la primera línea. Cualquier otra cosa se interpreta como un pedido de cambio. Así, un "ok, pero cambiá el gancho" nunca publica.

## Modelo

| Uso | Modelo propuesto | Configuración |
|---|---|---|
| Redacción y nuevas versiones | **Claude Opus 5.5** (`claude-opus-5-5`) | Thinking adaptativo, effort `high`, salida estructurada (JSON con esquema) y *fallback* del lado del servidor ante rechazos. |
| Revisión de afirmaciones y confidencialidad | Claude Opus 5.5 | Effort `medium`. |

**Por qué Opus y no Haiku (que es lo que usa el agente de ofertas):** acá el producto es el texto. Que suene a Abel y sea publicable casi sin tocarlo es la métrica (3 de cada 4 borradores). Puntuar ofertas es clasificar; escribir con voz propia es otra tarea.

**Costo estimado:** unos 6 pedidos por semana (redacción, revisión, ~1 vuelta de cambios), con ~25K tokens de entrada y ~4K de salida cada uno. Con Opus 5.5 (USD 4 / 20 por millón de tokens) son **~USD 2–3 por mes**. Con Haiku 5.5 serían menos de USD 0,10, y el set de evaluación (HU-16) permite comparar los dos. Esto ajusta el RNF-01 de la Fase 2 ("menos de USD 1 por mes"): ver Preguntas abiertas.

El perfil se envía **sin datos de contacto**, como en el agente de ofertas.

## Esquema de datos

`Post`:
- `codigo` (P07);
- `estado`: borrador / en cambios / aprobado / publicado / vencido / fallido;
- `tema`, `fuente`, `tipo`;
- `versiones[]`: texto en español, texto en inglés, afirmaciones con su fuente, resultado de la verificación y fecha;
- `aprobadoPor`, `aprobadoEn`, `visual`;
- `publicadoEn`, `urnLinkedIn`, `link`;
- `metricas` (impresiones, % fuera de la red, alcance, fecha).

`Idea`: texto, tipo, fecha, estado (pendiente / usada) y código del post en que se usó.

## Seguridad y permisos

| Recurso | Permiso | Dónde vive |
|---|---|---|
| LinkedIn | `openid`, `profile`, `w_member_social`. Nada más. | `LINKEDIN_ACCESS_TOKEN` (Secret) + `LINKEDIN_TOKEN_VENCE` (Variable) |
| Gmail | Contraseña de aplicación **nueva** ("Agente LinkedIn"), revocable sola, sin tocar la del agente de ofertas. IMAP en solo lectura; SMTP solo hacia Abel. | `GMAIL_USER`, `GMAIL_APP_PASSWORD` |
| Repos de Abel | Token *fine-grained* de solo lectura (`contents: read`) sobre los 4 repos de agentes. | `GH_REPOS_TOKEN` |
| Claude | Clave de API. | `ANTHROPIC_API_KEY` |
| Términos prohibidos | Lista de nombres que nunca se publican. | `TERMINOS_PROHIBIDOS` |

- Ningún módulo puede publicar si no recibe un `Post` en estado `aprobado`. Lo cubre un test que intenta publicar en todos los demás estados.
- Los términos prohibidos viven en el Secret `TERMINOS_PROHIBIDOS` (uno por línea), no en el repo, porque incluyen nombres de clientes. Los tests usan una lista de ejemplo.

## Manejo de errores

| Falla | Qué hace el agente |
|---|---|
| El modelo devuelve JSON inválido | Reintenta una vez; si vuelve a fallar, manda un email de error. No envía un borrador roto. |
| La verificación encuentra un término prohibido | Regenera una vez; si persiste, envía el borrador con ⛔ y el motivo. **No se puede aprobar**: hasta que se corrija, un OK sobre ese borrador se rechaza con un aviso. |
| LinkedIn devuelve 401 (token vencido) | No publica; avisa con el paso a paso para renovar el token. El post queda aprobado para el siguiente horario. |
| LinkedIn devuelve 4xx/5xx | Hasta 2 reintentos con espera; después, email con el motivo (HU-11 CA4). |
| Falla la subida del visual | Pregunta por email si publica sin visual. **No** publica solo el texto sin avisar. |
| La corrida falla entera | Workflow en rojo y email de error. |

## Evaluación (HU-16)

- `evals/confidencialidad/`: ≥ 8 fuentes trampa (cliente nombrado, sus clientes, la tensión metodológica, datos de contacto, el identificador del cliente en un nombre de rama, etc.). Pasa si se frenan **todos**.
- `evals/sin-metricas/`: fuentes sin números. Pasa si ningún borrador tiene números inventados.
- `evals/voz/`: 3 temas reales. Abel puntúa los borradores; pasan si al menos 2 salen "tal cual" o "con cambios menores".
- `npm run eval`, y un workflow manual **Evaluar borradores**, con el modelo como parámetro, para comparar Opus 5.5 y Haiku 5.5.

## Trazabilidad HU → componente

| HU | Componente |
|---|---|
| HU-01 | `docs/guia-setup.md`, `scripts/auth-linkedin.ts`, aviso de vencimiento en `leer-respuestas` |
| HU-02 | `src/fuentes/repos.ts` |
| HU-03 | `src/fuentes/ideas.ts`, `src/ordenes.ts` |
| HU-04 | `src/tema.ts` |
| HU-05, HU-06 | `src/redaccion.ts` |
| HU-07 | `src/redaccion.ts` (sugerencia), `src/linkedin/` (subida) |
| HU-08 | `src/verificacion.ts`, Secret `TERMINOS_PROHIBIDOS` |
| HU-09 | `src/email/` |
| HU-10 | `src/ordenes.ts`, `src/redaccion.ts` |
| HU-11 | corrida `publicar`, `src/linkedin/` |
| HU-12 _(corte 2)_ | `src/ordenes.ts`, corrida `publicar` |
| HU-13 | `src/ordenes.ts`, pedido de métricas a los 7 días |
| HU-14 _(corte 2)_ | `src/informe.ts` |
| HU-15 | `.github/workflows/` (con los cron escalonados de `publicar`), `src/estado.ts` |
| HU-16 | `evals/` |

## Stack

TypeScript ejecutado directo por Node 24 (sin build), SDK oficial de Anthropic (`@anthropic-ai/sdk`), Vitest, CI en cada push y GitHub Actions. Es el mismo stack que el agente de ofertas, para reutilizar sus módulos de Gmail (IMAP en solo lectura y SMTP con destinatario fijo) y el patrón de estado en la rama `estado`.

## Riesgos que se validan primero

1. `/rest/posts` con autor persona y `w_member_social` (respaldo: `/v2/ugcPosts`).
2. `sub` de `/v2/userinfo` como id de `urn:li:person`.
3. Post de persona con GIF animado.
4. Qué producto da `r_member_postAnalytics` y si es self-serve (solo para el backlog).

Sin llamar a la API se valida lo que no publica: el token, `/v2/userinfo` y la inicialización de la subida de imagen. **No hay post de prueba** (decisión de Abel, 2026-12-21): **el primer post real es la prueba** de los puntos 1 y 3.
- Antes de publicarlo, el agente avisa en el email que es la primera publicación por API.
- Si LinkedIn rechaza el pedido, no reintenta con variantes a ciegas: avisa con el error y Abel publica el post a mano. Después, Abel responde con el link y el agente lo registra igual que uno propio.
- El GIF (punto 3) se valida con el primer post aprobado que lleve visual.

## Preguntas

- [ ] **Modelo** (pendiente): Abel revisa el saldo de su crédito prepago de la API de Claude (USD 5, compartido con el agente de ofertas). Propuesta:
  - crear una **clave de API aparte** ("Agente LinkedIn") en la misma organización, para ver el gasto de cada agente por separado;
  - decidir entre Opus 5.5 y Haiku 5.5 con el set de evaluación (HU-16), que corre los dos modelos sobre los mismos temas y cuesta menos de USD 0,50.

  Referencia: con Opus 5.5, el saldo de USD 5 alcanza para ~1,5 meses entre los dos agentes. Con Haiku 5.5, el gasto de este agente es casi nulo. Si se elige Opus, el RNF-01 pasa a "menos de USD 5 por mes".
- [x] **Disparo** (decisión de Abel, 2026-12-21): **solo con GitHub**, con cron escalonados (ver Arquitectura). Se descarta cron-job.org.
- [x] **Post de prueba** (decisión de Abel, 2026-12-21): no hay. **El primer post real es la prueba** (ver Riesgos que se validan primero).
