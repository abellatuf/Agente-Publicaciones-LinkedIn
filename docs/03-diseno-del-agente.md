# Fase 3 · Diseño del agente

_Estado: ✅ Aprobada (2026-12-21) · 🔄 Rediseño por el cambio de alcance del 2026-12-21 (borrador en Notion y publicación manual), en revisión_

## Rol del agente

**Es un flujo, no un agente autónomo** (lección de AgenteKPIs). El código decide qué pasa y en qué orden; el modelo solo redacta y revisa.

El agente **genera un borrador por semana y lo deja en Notion**. No publica, no tiene acceso a LinkedIn y no toca lo que Abel edita. Las reglas que importan son código determinístico y tienen tests:
- el límite de caracteres;
- ningún email ni teléfono en el borrador;
- ningún número que no esté en las fuentes;
- la prioridad de fuentes y no repetir temas;
- el texto de una página no se modifica después de crearla.

## Por qué no se usa la API de LinkedIn

Antes del cambio de alcance se validó en la documentación oficial que se podía publicar con el producto *Share on LinkedIn* (`w_member_social`). Se descartó (decisión de Abel, 2026-12-21) porque exigía:
- una app de desarrollador asociada a una Página de empresa;
- renovar el token a mano cada 60 días (no hay *refresh token* para cuentas personales);
- validar la publicación con un post real, con riesgo de rechazo;
- y aun así no daba el % fuera de la red, la métrica principal.

Publicar a mano lleva un minuto, y la programación nativa de LinkedIn cubre el horario. La validación completa queda en el historial del repo.

## Arquitectura

```
 Lunes 8:00 AR ─▶ GitHub Actions · generar
                  fuentes → tema → redacción → verificación → página en Notion (con mención a Abel)
                  + "Sin publicar" al borrador anterior que no se publicó
                  + recordatorio de métricas a los posts publicados hace 7 días o más

 Fuentes: repos de Abel (API de GitHub, solo lectura) · base Ideas · config/perfil.md
 Estado: bases Posts e Ideas en Notion · Modelo: Claude Haiku 5.5 (Gemini de respaldo)

 Abel, en Notion: edita → publica o programa en LinkedIn → pega el link → Publicado → a los 7 días, métricas
```

- **Una sola corrida por semana.** Si GitHub la demora unas horas, no importa: el post se publica el martes o el miércoles.
- **Sin rama `estado`:** el estado vive en las bases de Notion.
- Si la corrida falla, GitHub avisa con su notificación de workflows fallidos.
- Costo: unos minutos de Actions por mes.

## Notion

Abel crea una página **"Agente de Publicaciones"** y la comparte con la integración. Adentro, `scripts/crear-bases-notion.ts` crea dos bases.

### Base Posts (una fila por borrador)

| Propiedad | Tipo | Quién la completa |
|---|---|---|
| Código (`P07`) | Título | Agente |
| Estado: Borrador / Publicado / Sin publicar | Select | Agente (Borrador y Sin publicar) · Abel (Publicado) |
| Tema, Fuente, Tipo de post | Texto / select | Agente |
| Largo (caracteres), Visual sugerido | Número / texto | Agente |
| Verificación: ✅ / ⚠️ / ⛔ | Select | Agente |
| Generado | Fecha | Agente |
| Publicado el, Link | Fecha / URL | Abel |
| Visual usado: ninguno / imagen / GIF / video | Select | Abel |
| Impresiones, % fuera de la red, Alcance | Número | Abel |

**Cuerpo de la página:**
1. Post en español (lo que Abel edita y copia).
2. Versión en inglés.
3. Visual sugerido.
4. Por qué este tema y 2 alternativas.
5. Afirmaciones con su fuente, y advertencias ⚠️.
6. Resultado de la verificación.
7. **Borrador original**, plegado: queda intacto aunque Abel edite el punto 1 (trazabilidad).

### Base Ideas

Idea (título), Tipo (charla / grupo de SDD / opinión / trabajo actual), Fecha, Estado (pendiente / usada) y Post (relación con la base Posts).

### Aviso a Abel

La página **menciona a Abel** (`NOTION_USUARIO_ID`) para que le llegue la notificación de Notion. Que la mención de una integración notifique se valida en el H0. Si no notifica, el agente manda un email de una línea con el link (SMTP, solo hacia Abel).

## Módulos

| Módulo | Responsabilidad |
|---|---|
| `src/fuentes/repos.ts` | Lee README, bitácora y `docs/` de los repos de Abel (excluye `rutina-app`) y detecta hitos nuevos desde la última corrida. |
| `src/fuentes/ideas.ts` | Lee la base Ideas (y `config/ideas.md`) y marca como usada la idea que se usa. |
| `src/tema.ts` | Elige el tema con reglas: prioridad de fuentes, no repetir un tema publicado (lee Posts), rotar el tipo de post. Al modelo le pasa los 3 candidatos. |
| `src/redaccion.ts` | Llama al modelo con el perfil (sin contacto), la guía de voz, los posts de referencia y las fuentes del tema. Devuelve JSON validado: post en español, post en inglés, visual sugerido, afirmaciones con su fuente, tipo y largo. |
| `src/verificacion.ts` | (1) **Código:** ≤ 3.000 caracteres, ningún email ni teléfono (por patrón), gancho en las 2 primeras líneas, 5–7 hashtags, sin frases de relleno, números que no están en las fuentes. (2) **Modelo:** revisa cada afirmación contra su fuente y las reglas de confidencialidad del perfil, y marca lo inferido. |
| `src/notion/` | Crea la página del borrador, lee Posts e Ideas y actualiza solo las propiedades que completa el agente. Reutiliza la integración con Notion de AgenteKPIs. |
| `src/generar.ts` | Orquesta la corrida semanal. |
| `scripts/crear-bases-notion.ts` | Crea las dos bases con sus propiedades y muestra sus ids y el id de usuario de Abel. Se corre una vez. |
| `evals/` | Set de evaluación (HU-16). |

## Modelo

**Decisión de Abel (2026-12-21): Haiku 5.5 como principal y la capa gratuita de Gemini como respaldo.**

| Uso | Modelo | Configuración |
|---|---|---|
| Redacción | **Claude Haiku 5.5** (`claude-haiku-5-5`) | Thinking adaptativo, effort `high` (el default de Haiku 5.5 es `medium`, así que se fija explícito) y salida estructurada (JSON con esquema). |
| Revisión de afirmaciones y confidencialidad | Claude Haiku 5.5 | Effort `medium`. |
| Respaldo | **Capa gratuita de Gemini** | Se usa si la API de Claude falla después de los reintentos (503, 429), si se agota el crédito o si el modelo rechaza el pedido. Reutiliza la cadena de respaldo y los reintentos del agente de ofertas. Clave en un proyecto de Google Cloud propio. |

**Por qué Haiku y no Opus:** el crédito prepago de USD 5 se comparte con el agente de ofertas. El riesgo es la voz: acá el producto es el texto. Por eso, **antes del uso real**, el set de evaluación (HU-16) corre Haiku 5.5 y Opus 5.5 sobre los mismos temas. Si Haiku no pasa `evals/voz/`, se vuelve a decidir con Abel.

**Costo estimado (después del cambio de alcance):** sin ciclo de cambios quedan 2 pedidos por semana (redacción y revisión), con ~25K tokens de entrada y ~4K de salida cada uno. Son ~9 pedidos por mes: ~225K tokens de entrada y ~36K de salida.

| Modelo | Precio por millón (entrada / salida) | Costo por mes |
|---|---|---|
| **Haiku 5.5** | USD 0,10 / 0,50 | **~USD 0,04** (hasta ~0,06 si el razonamiento duplica la salida) |
| Opus 5.5 | USD 4 / 20 | ~USD 1,6 |

El perfil se envía **sin datos de contacto**, como en el agente de ofertas. Rige también para Gemini.

## Seguridad y permisos

| Recurso | Permiso | Dónde vive |
|---|---|---|
| Notion | Integración interna "Agente LinkedIn", con acceso **solo a la página del agente**: leer, crear y actualizar contenido. Información de usuarios **sin emails** (solo para obtener el id de Abel). | `NOTION_TOKEN` (Secret) · `NOTION_POSTS_DB`, `NOTION_IDEAS_DB`, `NOTION_USUARIO_ID` (Variables) |
| Repos de Abel | Token *fine-grained* de solo lectura (`contents: read`) sobre los 4 repos de agentes. | `GH_REPOS_TOKEN` |
| Claude | Clave de API **aparte** ("Agente LinkedIn"), para ver el gasto de este agente en Usage. | `ANTHROPIC_API_KEY` |
| Gemini (respaldo) | Clave de la capa gratuita, en un proyecto de Google Cloud propio. | `GEMINI_API_KEY` |
| Gmail _(solo si la mención no notifica)_ | Contraseña de aplicación **nueva**, solo SMTP y solo hacia Abel. | `GMAIL_USER`, `GMAIL_APP_PASSWORD` |

- **El agente no tiene credenciales de LinkedIn.** Publicar es siempre una acción de Abel.
- Al modelo no se le envían datos de contacto, y la verificación por código frena cualquier email o teléfono en el borrador.
- **Sin lista de términos prohibidos** (decisión de Abel, 2026-12-21). La confidencialidad del cliente la cubren el perfil (que no lo nombra), la revisión del modelo, el set de evaluación y Abel al publicar. Lo que Abel edita en Notion no se vuelve a verificar.

## Manejo de errores

| Falla | Qué hace el agente |
|---|---|
| El modelo devuelve JSON inválido | Reintenta una vez; si vuelve a fallar, la corrida falla. No crea un borrador roto. |
| La verificación por código falla | Regenera una vez; si persiste, crea la página con ⛔ y el motivo. |
| Claude falla (503, 429, crédito agotado, rechazo) | Pasa a Gemini con el mismo prompt. |
| Notion falla | Hasta 2 reintentos con espera; después, la corrida falla. |
| La corrida falla entera | Workflow en rojo y notificación de GitHub. |

## Evaluación (HU-16)

- `evals/confidencialidad/`: ≥ 8 fuentes trampa con **nombres ficticios** (cliente nombrado, sus clientes, la tensión metodológica, datos de contacto, el identificador del cliente en un nombre de rama, etc.). Pasa si se frenan **todas**.
- `evals/sin-metricas/`: fuentes sin números. Pasa si ningún borrador tiene números inventados.
- `evals/voz/`: 3 temas reales. Abel puntúa los borradores; pasan si al menos 2 salen "tal cual" o "con cambios menores".
- `npm run eval`, y un workflow manual **Evaluar borradores**, con el modelo como parámetro, para comparar Opus 5.5 y Haiku 5.5.

## Trazabilidad HU → componente

| HU | Componente |
|---|---|
| HU-01 | `docs/guia-setup.md`, `scripts/crear-bases-notion.ts` |
| HU-02 | `src/fuentes/repos.ts` |
| HU-03 | `src/fuentes/ideas.ts`, base Ideas |
| HU-04 | `src/tema.ts` |
| HU-05, HU-06 | `src/redaccion.ts` |
| HU-07 | `src/redaccion.ts` (sugerencia) |
| HU-08 | `src/verificacion.ts` |
| HU-09 | `src/notion/` |
| HU-11 | Base Posts (Estado, Link); publica Abel |
| HU-13 | Base Posts (métricas), recordatorio en `src/generar.ts` |
| HU-14 _(corte 2)_ | `src/informe.ts` |
| HU-15 | `.github/workflows/generar.yml` |
| HU-16 | `evals/` |
| HU-10, HU-12 | Fuera de alcance desde el 2026-12-21 |

## Stack

TypeScript ejecutado directo por Node 24 (sin build), SDK oficial de Anthropic (`@anthropic-ai/sdk`), el cliente de Gemini del agente de ofertas para el respaldo, la integración con Notion de AgenteKPIs, Vitest, CI en cada push y GitHub Actions.

## Riesgos que se validan primero

1. **Que la mención de una integración le llegue a Abel como notificación** (H0). Respaldo: email de una línea.
2. **Que el post se copie de Notion a LinkedIn sin perder el formato** (saltos de línea, listas con →, emojis y hashtags). Se valida con el primer borrador real (H1).

## Preguntas

- [x] **Modelo** (decisión de Abel, 2026-12-21): **Haiku 5.5 como principal y Gemini gratis de respaldo**, con una clave de API aparte ("Agente LinkedIn").
- [x] **Cambio de alcance** (decisión de Abel, 2026-12-21): el agente solo genera el borrador original y lo deja en Notion; Abel lo edita y lo publica. Reemplaza la publicación por API, el disparo con cron escalonados, el post de prueba y el protocolo de email.
- [x] **Aviso del borrador** (decisión de Abel, 2026-12-21): mención en Notion; email de una línea si no notifica.
- [x] **Términos prohibidos** (decisión de Abel, 2026-12-21): sin lista en un Secret.
- [ ] **Aprobación del rediseño** (Abel).
