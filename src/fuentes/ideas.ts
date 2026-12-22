/**
 * Base Ideas (HU-03): los temas que Abel carga y prioriza en Notion.
 */
import { todos, type ClienteNotion } from "../notion/api.ts";
import { I, PRIORIDADES, type Prioridad } from "../notion/esquema.ts";
import type { Tema } from "./tipos.ts";

export interface Idea {
  id: string;
  titulo: string;
  tipo: string;
  prioridad: Prioridad | null;
  creada: string;
  estado: string | null;
}

const plano = (rich: { plain_text?: string }[] | undefined) => (rich ?? []).map((t) => t.plain_text ?? "").join("");

export function ideaDePagina(pagina: { id: string; created_time?: string; properties: Record<string, any> }): Idea {
  const p = pagina.properties;
  return {
    id: pagina.id,
    titulo: plano(p[I.idea]?.title).trim(),
    tipo: p[I.tipo]?.select?.name ?? "Opinión",
    prioridad: p[I.prioridad]?.select?.name ?? null,
    creada: p[I.creada]?.created_time ?? pagina.created_time ?? "",
    estado: p[I.estado]?.select?.name ?? null,
  };
}

/** Pendientes (o sin estado) por prioridad; si empatan, la más vieja. Sin prioridad, al final. */
export function ordenarIdeas(ideas: Idea[]): Idea[] {
  const rango = (i: Idea) => {
    const n = i.prioridad ? PRIORIDADES.indexOf(i.prioridad) : -1;
    return n === -1 ? PRIORIDADES.length : n;
  };
  return ideas
    .filter((i) => i.titulo !== "" && (i.estado === null || i.estado === "Pendiente"))
    .sort((a, b) => rango(a) - rango(b) || a.creada.localeCompare(b.creada));
}

export async function leerIdeas(cliente: ClienteNotion, ideasDs: string): Promise<Idea[]> {
  const paginas = await todos<{ id: string; created_time?: string; properties: Record<string, any> }>((cursor) =>
    cliente.pedir("POST", `/data_sources/${ideasDs}/query`, { page_size: 100, ...(cursor ? { start_cursor: cursor } : {}) }),
  );
  return paginas.map(ideaDePagina);
}

const MAX_NIVELES = 4;

/** Texto de una página: una línea por bloque, con sangría para los bloques anidados. */
export async function textoDePagina(cliente: ClienteNotion, bloqueId: string, nivel = 0): Promise<string> {
  const bloques = await todos<any>((cursor) =>
    cliente.pedir("GET", `/blocks/${bloqueId}/children?page_size=100${cursor ? `&start_cursor=${cursor}` : ""}`),
  );
  const lineas: string[] = [];
  for (const b of bloques) {
    const contenido = plano(b[b.type]?.rich_text).trim();
    if (contenido) lineas.push(`${"  ".repeat(nivel)}- ${contenido}`);
    if (b.has_children && nivel < MAX_NIVELES && b.type !== "child_page" && b.type !== "child_database") {
      const hijos = await textoDePagina(cliente, b.id, nivel + 1);
      if (hijos) lineas.push(hijos);
    }
  }
  return lineas.join("\n");
}

export interface TemasDeIdeas {
  temas: Tema[];
  /** Títulos de ideas pendientes que no tienen puntos: con el título solo habría que inventar. */
  sinPuntos: string[];
}

/** Los primeros `cantidad` temas con contenido, en orden de prioridad. */
export async function temasDeIdeas(cliente: ClienteNotion, ideasDs: string, cantidad: number): Promise<TemasDeIdeas> {
  const temas: Tema[] = [];
  const sinPuntos: string[] = [];
  for (const idea of ordenarIdeas(await leerIdeas(cliente, ideasDs))) {
    if (temas.length === cantidad) break;
    const puntos = await textoDePagina(cliente, idea.id);
    if (!puntos) {
      sinPuntos.push(idea.titulo);
      continue;
    }
    temas.push({
      titulo: idea.titulo,
      fuente: `Idea de Abel (${idea.tipo})`,
      material: `Idea: ${idea.titulo}\nTipo: ${idea.tipo}\n\nPuntos escritos por Abel:\n${puntos}`,
      ideaId: idea.id,
    });
  }
  return { temas, sinPuntos };
}

/** Marca la idea como usada y la relaciona con su post. No toca el texto de la idea. */
export async function marcarUsada(cliente: ClienteNotion, ideaId: string, postId: string): Promise<void> {
  await cliente.pedir("PATCH", `/pages/${ideaId}`, {
    properties: { [I.estado]: { select: { name: "Usada" } }, [I.post]: { relation: [{ id: postId }] } },
  });
}
