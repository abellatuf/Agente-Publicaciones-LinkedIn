# Fase 1 · Definición del problema

_Estado: ✅ Aprobada (2026-12-20)_

## Hipótesis inicial

> "El perfil de LinkedIn de Abel no muestra lo que sabe hacer ni lo que construyó. Por eso, los recruiters lo contactan poco y tarda más en conseguir trabajo."

Solución candidata: un agente que arma publicaciones de LinkedIn a partir de su trabajo real y las publica **solo con su aprobación**.

## Objetivo

**Que lo contraten más rápido.** El objetivo **no** es ser influencer ni crecer en seguidores: cada publicación tiene que reforzar su perfil profesional ante quien lo esté evaluando.

## Datos (línea base, 2026-12-20)

| Dato | Valor |
|---|---|
| Conexiones en LinkedIn | 2.800+ (2.384 seguidores) |
| Publicaciones | 13 en total; la última, hace ~1 mes. Antes publicaba 1 cada 2 semanas |
| Reacciones en los últimos 4 posts | 4 a 23 por post (detalle en la [guía de voz](guia-de-voz.md)) |
| Contactos de recruiters (últimos ~2 meses) | ~3, algunos sin avanzar |
| Tiempo disponible | Acotado: trabajo actual + búsqueda activa |

## Hallazgos

1. **Hay mucho para mostrar y nada publicado.** Cuatro agentes con IA documentados con SDD (KPIs, User Personas, Story Map, Búsqueda de Ofertas), charlas internas ("Product Mindset") y un grupo semanal de métodos AI-first. Nada de eso es visible en LinkedIn.
2. **El cuello de botella es el tiempo de armar el post, no la falta de material.** Las bitácoras de los repos ya tienen decisiones, aprendizajes y resultados. Convertirlas en un post es el trabajo que el agente le saca de encima.
3. **La supervisión es innegociable.** Cada afirmación tiene que poder defenderse en una entrevista. No se inventan métricas, y lo inferido se marca como tal (regla del perfil).
4. **La confidencialidad limita el trabajo actual.** No se nombra al cliente, no se insinúan sus relaciones comerciales, no se menciona la tensión metodológica y no se ancla la identidad a la banca. Por eso el trabajo actual queda como **último recurso**.

## Enunciado del problema

> **Abel, PM con 6+ años y perfil de Applied AI, construyó soluciones con IA y tiene experiencia de producto que no se ve en su LinkedIn: no publica desde hace tiempo y armar un buen post le lleva un tiempo que hoy no tiene. Por eso los recruiters ven un perfil estático y lo contactan poco (~3 en 2 meses).**

## Solución candidata (MVP)

Un agente que, **una vez por semana**:

1. Elige un tema de las fuentes, en este orden de prioridad (_desde el 2026-12-22, las ideas que Abel prioriza en Notion van antes que esta lista_):
   1. Repos y agentes (README, bitácoras, decisiones).
   2. Charlas y grupo de SDD.
   3. Opiniones sobre producto e IA.
   4. Trabajo actual anonimizado (**último recurso**).
2. Redacta el post **en español** y una versión **en inglés por separado**. Nunca los dos idiomas en el mismo post. Al principio se publica solo la versión en español; la inglesa queda guardada por si Abel decide publicarla más adelante.
3. Escribe con la **voz de Abel**, según la [guía de voz](guia-de-voz.md) extraída de sus posts anteriores.
4. Verifica las reglas de confidencialidad y de "no inventar" antes de mandarle el borrador.
5. Deja el borrador en una página de **Notion**, donde Abel lo edita.
6. Abel lo publica él mismo en LinkedIn. El agente nunca publica.

_Los pasos 5 y 6 cambiaron el 2026-12-21 (cambio de alcance, ver la bitácora). Antes: borrador por email y publicación por API con el OK de Abel._

## Métricas de éxito

- **Principal:** visualizaciones de cada publicación, **dentro y fuera de su red**.
- **Aprendizaje:** cruzar las visualizaciones con el formato del post (tema, longitud, si lleva imagen, GIF, etc.) para entender qué lee el público y ajustar los posts siguientes.

## Fuera de alcance

- Crecer como influencer, ganar seguidores o interactuar automáticamente (comentar, dar likes, responder).
- Publicar en LinkedIn: lo hace Abel (desde el cambio de alcance del 2026-12-21).
- Scraping de LinkedIn o automatizar el navegador.
- Publicar en dos idiomas en un mismo post.

## Pendientes

Ninguno. La voz quedó definida en la [guía de voz](guia-de-voz.md) (2026-12-20).
