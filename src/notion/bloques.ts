/**
 * Armado de bloques y rich text de Notion.
 * Límites de la API: 2.000 caracteres por objeto de texto y 100 elementos por arreglo.
 */
export const MAX_TEXTO = 2000;

export type RichText =
  | { type: "text"; text: { content: string } }
  | { type: "mention"; mention: { type: "user"; user: { id: string } } };

export type Bloque = Record<string, unknown> & { object: "block"; type: string };

/** Parte un texto en objetos de ≤ 2.000 caracteres, sin perder ni agregar nada. */
export function texto(contenido: string): RichText[] {
  if (contenido === "") return [];
  const partes: RichText[] = [];
  const caracteres = Array.from(contenido); // no corta emojis por la mitad
  for (let i = 0; i < caracteres.length; i += MAX_TEXTO) {
    partes.push({ type: "text", text: { content: caracteres.slice(i, i + MAX_TEXTO).join("") } });
  }
  return partes;
}

export function mencion(usuarioId: string): RichText {
  return { type: "mention", mention: { type: "user", user: { id: usuarioId } } };
}

export function parrafo(...contenido: (string | RichText)[]): Bloque {
  const rich = contenido.flatMap((c) => (typeof c === "string" ? texto(c) : [c]));
  return { object: "block", type: "paragraph", paragraph: { rich_text: rich } };
}

export function titulo2(contenido: string): Bloque {
  return { object: "block", type: "heading_2", heading_2: { rich_text: texto(contenido) } };
}

export function desplegable(contenido: string, hijos: Bloque[]): Bloque {
  return { object: "block", type: "toggle", toggle: { rich_text: texto(contenido), children: hijos } };
}

/**
 * Convierte un post en párrafos: uno por cada bloque separado por una línea en blanco,
 * con los saltos de línea simples adentro. Así se copia a LinkedIn con el mismo formato.
 */
export function postEnParrafos(post: string): Bloque[] {
  return post
    .replace(/\r\n/g, "\n")
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter((p) => p !== "")
    .map((p) => parrafo(p));
}
