/**
 * Cliente mínimo de la API de Notion (fetch nativo, sin dependencias).
 * Misma versión que AgenteKPIs, probada contra Notion real.
 */
export const NOTION_API = "https://api.notion.com/v1";
export const NOTION_VERSION = "2025-09-03";

export type Metodo = "GET" | "POST" | "PATCH";

export interface ClienteNotion {
  pedir<T = any>(metodo: Metodo, ruta: string, cuerpo?: unknown): Promise<T>;
}

export class NotionError extends Error {
  readonly status: number;
  readonly codigo: string | undefined;
  constructor(metodo: Metodo, ruta: string, status: number, codigo: string | undefined, mensaje: string) {
    super(`Notion ${metodo} ${ruta} → ${status}${codigo ? ` (${codigo})` : ""}: ${mensaje}`);
    this.name = "NotionError";
    this.status = status;
    this.codigo = codigo;
  }
}

export function crearClienteNotion(token: string, fetchFn: typeof fetch = fetch): ClienteNotion {
  return {
    async pedir<T>(metodo: Metodo, ruta: string, cuerpo?: unknown): Promise<T> {
      const r = await fetchFn(`${NOTION_API}${ruta}`, {
        method: metodo,
        headers: {
          Authorization: `Bearer ${token}`,
          "Notion-Version": NOTION_VERSION,
          "Content-Type": "application/json",
        },
        body: cuerpo === undefined ? undefined : JSON.stringify(cuerpo),
      });
      if (!r.ok) {
        // El cuerpo de error de Notion trae { code, message }; nunca incluye el token.
        let codigo: string | undefined;
        let mensaje = "";
        try {
          const e = (await r.json()) as { code?: string; message?: string };
          codigo = e.code;
          mensaje = e.message ?? "";
        } catch {
          mensaje = r.statusText;
        }
        throw new NotionError(metodo, ruta, r.status, codigo, mensaje);
      }
      return (await r.json()) as T;
    },
  };
}

/** Recorre todas las páginas de un listado paginado de Notion. */
export async function todos<T>(
  pedirPagina: (cursor: string | undefined) => Promise<{ results: T[]; has_more: boolean; next_cursor: string | null }>,
): Promise<T[]> {
  const resultados: T[] = [];
  let cursor: string | undefined;
  do {
    const r = await pedirPagina(cursor);
    resultados.push(...r.results);
    cursor = r.has_more && r.next_cursor ? r.next_cursor : undefined;
  } while (cursor);
  return resultados;
}
