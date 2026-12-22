/**
 * Páginas de borrador en la base Posts (HU-09).
 * El agente crea la página y nunca vuelve a tocar su cuerpo: lo que Abel edita es suyo.
 */
import { todos, type ClienteNotion } from "./api.ts";
import { desplegable, mencion, parrafo, postEnParrafos, texto, titulo2, type Bloque } from "./bloques.ts";
import { P, type EstadoPost, type TipoPost, type Verificacion } from "./esquema.ts";

export const MAX_BLOQUES = 100;

export interface BorradorNotion {
  codigo: string;
  tema: string;
  fuente: string;
  tipo?: TipoPost;
  postEs: string;
  verificacion: Verificacion;
  motivosVerificacion?: string[];
  /** Notas para Abel, aparte del resultado de la verificación. */
  avisos?: string[];
  visualSugerido?: string;
  generado: Date;
}

const fecha = (d: Date) => d.toISOString().slice(0, 10);

export function propiedadesBorrador(b: BorradorNotion): Record<string, unknown> {
  const props: Record<string, unknown> = {
    [P.codigo]: { title: texto(b.codigo) },
    [P.estado]: { select: { name: "Borrador" satisfies EstadoPost } },
    [P.tema]: { rich_text: texto(b.tema) },
    [P.fuente]: { rich_text: texto(b.fuente) },
    [P.largo]: { number: Array.from(b.postEs).length },
    [P.verificacion]: { select: { name: b.verificacion } },
    [P.generado]: { date: { start: fecha(b.generado) } },
  };
  if (b.tipo) props[P.tipo] = { select: { name: b.tipo } };
  if (b.visualSugerido) props[P.visualSugerido] = { rich_text: texto(b.visualSugerido) };
  return props;
}

export function cuerpoBorrador(b: BorradorNotion, usuarioId: string): Bloque[] {
  const motivos = b.motivosVerificacion?.length ? ` ${b.motivosVerificacion.join(" · ")}` : "";
  const bloques: Bloque[] = [
    parrafo(mencion(usuarioId), " tenés un borrador nuevo para revisar."),
    titulo2("Post en español"),
    ...postEnParrafos(b.postEs),
    titulo2("Verificación"),
    parrafo(`${b.verificacion}${motivos}`),
    ...(b.avisos ?? []).map((a) => parrafo(`ℹ️ ${a}`)),
    desplegable("Borrador original (no editar: queda para la trazabilidad)", postEnParrafos(b.postEs)),
  ];
  if (bloques.length > MAX_BLOQUES) {
    throw new Error(`El borrador ${b.codigo} tiene ${bloques.length} bloques; Notion acepta hasta ${MAX_BLOQUES} por pedido.`);
  }
  return bloques;
}

/** Crea la página del borrador y devuelve su id y su link. */
export async function crearPaginaBorrador(
  cliente: ClienteNotion,
  postsDataSourceId: string,
  usuarioId: string,
  b: BorradorNotion,
): Promise<{ id: string; url: string }> {
  const r = await cliente.pedir<{ id: string; url: string }>("POST", "/pages", {
    parent: { type: "data_source_id", data_source_id: postsDataSourceId },
    properties: propiedadesBorrador(b),
    children: cuerpoBorrador(b, usuarioId),
  });
  return { id: r.id, url: r.url };
}

export interface FilaPost {
  id: string;
  codigo: string;
  estado: EstadoPost | null;
  tema: string;
  link: string | null;
  publicadoEl: string | null;
  impresiones: number | null;
  fueraDeRed: number | null;
  alcance: number | null;
}

const plano = (rich: { plain_text?: string }[] | undefined) => (rich ?? []).map((t) => t.plain_text ?? "").join("");

export function filaDePagina(pagina: { id: string; properties: Record<string, any> }): FilaPost {
  const p = pagina.properties;
  return {
    id: pagina.id,
    codigo: plano(p[P.codigo]?.title),
    estado: (p[P.estado]?.select?.name as EstadoPost | undefined) ?? null,
    tema: plano(p[P.tema]?.rich_text),
    link: p[P.link]?.url ?? null,
    publicadoEl: p[P.publicadoEl]?.date?.start ?? null,
    impresiones: p[P.impresiones]?.number ?? null,
    fueraDeRed: p[P.fueraDeRed]?.number ?? null,
    alcance: p[P.alcance]?.number ?? null,
  };
}

/** Lee todas las filas de la base Posts. */
export async function leerPosts(cliente: ClienteNotion, postsDataSourceId: string): Promise<FilaPost[]> {
  const paginas = await todos<{ id: string; properties: Record<string, any> }>((cursor) =>
    cliente.pedir("POST", `/data_sources/${postsDataSourceId}/query`, {
      page_size: 100,
      ...(cursor ? { start_cursor: cursor } : {}),
    }),
  );
  return paginas.map(filaDePagina);
}
