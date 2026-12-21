/**
 * Creación de las bases Posts e Ideas (se corre una sola vez) y búsqueda del id de Abel.
 */
import { NotionError, todos, type ClienteNotion } from "./api.ts";
import { texto } from "./bloques.ts";
import { BASE_IDEAS, BASE_POSTS, propiedadesIdeas, propiedadesPosts } from "./esquema.ts";

export interface BasesCreadas {
  postsDs: string;
  ideasDs: string;
}

/** Comprueba que la integración ve la página; si no, explica qué hacer. */
export async function verificarAcceso(cliente: ClienteNotion, paginaId: string): Promise<void> {
  try {
    await cliente.pedir("GET", `/pages/${paginaId}`);
  } catch (e) {
    if (e instanceof NotionError && (e.status === 404 || e.status === 403)) {
      throw new Error(
        "La integración no ve la página. En Notion: abrí la página → ··· → Conexiones → agregá la integración \"Agente LinkedIn\".",
      );
    }
    throw e;
  }
}

/** Títulos de las bases que ya existen dentro de la página. */
export async function basesExistentes(cliente: ClienteNotion, paginaId: string): Promise<string[]> {
  const hijos = await todos<{ type: string; child_database?: { title: string } }>((cursor) =>
    cliente.pedir("GET", `/blocks/${paginaId}/children?page_size=100${cursor ? `&start_cursor=${cursor}` : ""}`),
  );
  return hijos.filter((h) => h.type === "child_database").map((h) => h.child_database?.title ?? "");
}

async function crearBase(cliente: ClienteNotion, paginaId: string, titulo: string, properties: unknown): Promise<string> {
  const r = await cliente.pedir<{ data_sources?: { id: string }[] }>("POST", "/databases", {
    parent: { type: "page_id", page_id: paginaId },
    title: texto(titulo),
    initial_data_source: { properties },
  });
  const id = r.data_sources?.[0]?.id;
  if (!id) throw new Error(`Notion creó la base ${titulo} pero no devolvió el id de su fuente de datos.`);
  return id;
}

/** Crea Posts y después Ideas (que se relaciona con Posts). No pisa bases que ya existen. */
export async function crearBases(cliente: ClienteNotion, paginaId: string): Promise<BasesCreadas> {
  await verificarAcceso(cliente, paginaId);
  const existentes = await basesExistentes(cliente, paginaId);
  const repetidas = [BASE_POSTS, BASE_IDEAS].filter((t) => existentes.includes(t));
  if (repetidas.length > 0) {
    throw new Error(
      `La página ya tiene ${repetidas.join(" y ")}. Para no duplicar nada, no creo bases nuevas: ` +
        "si querés empezar de cero, borralas en Notion y volvé a correr el script.",
    );
  }
  const postsDs = await crearBase(cliente, paginaId, BASE_POSTS, propiedadesPosts());
  const ideasDs = await crearBase(cliente, paginaId, BASE_IDEAS, propiedadesIdeas(postsDs));
  return { postsDs, ideasDs };
}

export interface Persona {
  id: string;
  nombre: string;
}

/** Personas del espacio de trabajo (sin emails: la integración no tiene ese permiso). */
export async function personas(cliente: ClienteNotion): Promise<Persona[]> {
  const usuarios = await todos<{ id: string; type: string; name: string | null }>((cursor) =>
    cliente.pedir("GET", `/users?page_size=100${cursor ? `&start_cursor=${cursor}` : ""}`),
  );
  return usuarios.filter((u) => u.type === "person").map((u) => ({ id: u.id, nombre: u.name ?? "(sin nombre)" }));
}
