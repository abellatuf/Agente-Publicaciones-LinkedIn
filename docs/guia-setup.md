# Guía de setup

Todo se hace desde el navegador: no hace falta clonar el repo ni instalar nada. Las credenciales van solo en GitHub Secrets; nunca en el repo ni en un chat.

**Dónde se cargan Secrets y Variables:** en el repo, *Settings → Secrets and variables → Actions*. Los **Secrets** quedan ocultos (solo el token). Las **Variables** se pueden leer (ids que no son secretos).

## Parte 1 · Notion (H0)

### 1. Crear la integración

1. Entrá a [notion.so/profile/integrations](https://www.notion.so/profile/integrations) y creá una integración nueva.
2. Datos:
   - Nombre: **Agente LinkedIn**.
   - Tipo: **Interna**.
   - Espacio de trabajo: el tuyo.
3. En **Capacidades** dejá solo esto:
   - Contenido: **Leer**, **Actualizar** e **Insertar**.
   - Comentarios: ninguno.
   - Información de usuarios: **Leer información de usuarios sin direcciones de email**. El agente la usa solo para obtener tu id y mencionarte.
4. Guardá y copiá el **token** (empieza con `ntn_`).
5. En GitHub, creá el Secret **`NOTION_TOKEN`** con ese token.

### 2. Crear la página del agente

1. En Notion, creá una página vacía llamada **Agente de Publicaciones**, donde quieras.
2. Compartila con la integración. Hay dos caminos:
   - en la página: **··· → Conexiones** y agregá **Agente LinkedIn**;
   - o en la integración: pestaña **Acceso**, y elegí la página.
3. Copiá el link de la página (**··· → Copiar link**).
4. En GitHub, creá la Variable **`NOTION_PAGINA`** con ese link.

La integración ve **solo** esa página y lo que tiene adentro.

### 3. Crear las bases

1. En GitHub: **Actions → Crear bases de Notion → Run workflow**.
2. Cuando termine en verde, abrí la corrida y el paso `node scripts/crear-bases-notion.ts`. El log muestra tres valores.
3. Creá las Variables **`NOTION_POSTS_DS`**, **`NOTION_IDEAS_DS`** y **`NOTION_USUARIO_ID`** con esos valores.

En la página aparecen dos bases: **Posts** e **Ideas**. Si el workflow dice que la integración no ve la página, revisá el paso 2.2. Si ya existen bases con esos nombres, el workflow no crea nada para no duplicar.

### 4. Probar la mención

1. En GitHub: **Actions → Probar Notion → Run workflow**.
2. En Posts aparece una página **PRUEBA** que te menciona.
3. Contale al asistente **si te llegó la notificación** de Notion (campanita o celular). Con eso se decide si alcanza con la mención o si se suma un email de una línea.
4. Después podés borrar la página de prueba.

## Parte 2 · Modelo y repos (para el H1)

Se pueden hacer ahora o cuando arranque el H1.

### 5. Clave de Claude

1. En [console.anthropic.com](https://console.anthropic.com/settings/keys), creá una clave nueva llamada **Agente LinkedIn**, aparte de la del agente de ofertas, para ver el gasto por agente en Usage.
2. Creá el Secret **`ANTHROPIC_API_KEY`**.

### 6. Token de solo lectura de GitHub

1. En [github.com/settings/personal-access-tokens/new](https://github.com/settings/personal-access-tokens/new), creá un token *fine-grained*:
   - Nombre: **Agente LinkedIn · fuentes**.
   - Vencimiento: 1 año.
   - Repositorios: **solo los 4 repos de agentes** (no `rutina-app`).
   - Permisos: **Contents → Read-only** (Metadata queda en solo lectura sola). Nada más.
2. Creá el Secret **`GH_REPOS_TOKEN`**.

## Parte 3 · Ideas y prueba de voz (H1)

### 7. Cargar ideas

1. En la base **Ideas**, creá una fila por tema, con su **Tipo** y su **Prioridad** (Alta, Media o Baja).
2. Pasá el mouse por el título de la idea y tocá **Abrir**.
3. Bajá hasta el final, **debajo de las propiedades, de los comentarios y de la línea divisoria**. Hacé clic donde dice **"Pulsa «Intro» para continuar con una página vacía"** y escribí ahí.
   - ⚠️ **No uses "Añadir un comentario…"**: el agente no lee los comentarios.
   - Dejá vacía la columna **Post**: la completa el agente cuando usa la idea.
4. Escribí 4 o 5 puntos sueltos con lo tuyo, no solo las preguntas a responder: qué hacés, un ejemplo concreto, qué no te funcionó y tu opinión en una frase. Sin nombrar al cliente ni dar detalles que lo identifiquen.
5. Una idea sin nada en ese espacio se saltea: con el título solo, el agente tendría que inventar.

### 8. Prueba de voz

1. Cargá al menos 2 ideas con puntos. El tercer tema sale de la bitácora del agente de ofertas.
2. En GitHub: **Actions → Prueba de voz → Run workflow**.
3. En la base **Posts** aparecen las páginas `VOZ-1`, `VOZ-2` y `VOZ-3`, cada una con el mismo tema en dos versiones. Puntuá cada opción (tal cual / cambios menores / no) **antes** de abrir el desplegable que dice qué modelo la escribió.
4. Pasale los puntajes al asistente.

## Resumen

| Nombre | Tipo | Hito |
|---|---|---|
| `NOTION_TOKEN` | Secret | H0 |
| `NOTION_PAGINA` | Variable | H0 |
| `NOTION_POSTS_DS`, `NOTION_IDEAS_DS`, `NOTION_USUARIO_ID` | Variables | H0 (los da el workflow) |
| `ANTHROPIC_API_KEY` | Secret | H1 |
| `GH_REPOS_TOKEN` | Secret | H1 |
| `GEMINI_API_KEY` | Secret | H4 |
