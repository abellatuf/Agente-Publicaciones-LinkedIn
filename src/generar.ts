/**
 * Orquesta la corrida semanal: tema → redacción → verificación → página en Notion.
 */
import { marcarUsada, temasDeIdeas } from "./fuentes/ideas.ts";
import type { Tema } from "./fuentes/tipos.ts";
import type { ClienteModelo } from "./modelo/claude.ts";
import type { ClienteNotion } from "./notion/api.ts";
import { crearPaginaBorrador, leerPosts } from "./notion/posts.ts";
import { redactar, type Contexto, type Redaccion } from "./redaccion.ts";
import { verificar } from "./verificacion.ts";

export interface BorradorVerificado extends Redaccion {
  motivos: string[];
}

/** Redacta y verifica; si no pasa, regenera una vez con los motivos. */
export async function redactarVerificado(modelo: ClienteModelo, ctx: Contexto, tema: Tema): Promise<BorradorVerificado> {
  const primero = await redactar(modelo, ctx, tema);
  const motivos = verificar(primero.post);
  if (motivos.length === 0) return { ...primero, motivos };
  const segundo = await redactar(modelo, ctx, tema, motivos);
  return { ...segundo, motivos: verificar(segundo.post) };
}

/** P01, P02… a partir del código más alto que ya existe. */
export function siguienteCodigo(codigos: string[]): string {
  const numeros = codigos.map((c) => Number(c.match(/^P(\d+)$/)?.[1] ?? 0));
  return `P${String(Math.max(0, ...numeros) + 1).padStart(2, "0")}`;
}

export const avisoSinPuntos = (titulo: string) =>
  `Salteé la idea "${titulo}" porque su página está vacía. Abrila y escribí 4 o 5 puntos debajo de las propiedades (no en los comentarios, que no se leen).`;

export interface Dependencias {
  notion: ClienteNotion;
  modelo: ClienteModelo;
  contexto: Contexto;
  postsDs: string;
  ideasDs: string;
  usuarioId: string;
  /** Alternativa cuando no hay ideas pendientes con puntos. */
  temaDeRepo: () => Promise<Tema>;
  ahora: Date;
}

export interface Resultado {
  codigo: string;
  origen: "idea" | "repo";
  pasoVerificacion: boolean;
}

export async function generar(d: Dependencias): Promise<Resultado> {
  const { temas, sinPuntos } = await temasDeIdeas(d.notion, d.ideasDs, 1);
  const tema = temas[0] ?? (await d.temaDeRepo());
  const codigo = siguienteCodigo((await leerPosts(d.notion, d.postsDs)).map((p) => p.codigo));
  const borrador = await redactarVerificado(d.modelo, d.contexto, tema);
  const paso = borrador.motivos.length === 0;

  const pagina = await crearPaginaBorrador(d.notion, d.postsDs, d.usuarioId, {
    codigo,
    tema: tema.titulo,
    fuente: tema.fuente,
    tipo: borrador.tipo,
    postEs: borrador.post,
    verificacion: paso ? "✅" : "⛔",
    motivosVerificacion: paso ? ["Largo y datos de contacto, revisados por código."] : borrador.motivos,
    avisos: sinPuntos.map(avisoSinPuntos),
    generado: d.ahora,
  });
  if (tema.ideaId) await marcarUsada(d.notion, tema.ideaId, pagina.id);
  return { codigo, origen: tema.ideaId ? "idea" : "repo", pasoVerificacion: paso };
}
