/**
 * Prueba de voz (T1.8, HU-16 CA3): el mismo tema escrito por Haiku y por Opus, a ciegas.
 * No marca las ideas como usadas: después se pueden publicar.
 */
import { temasDeIdeas } from "./fuentes/ideas.ts";
import type { Tema } from "./fuentes/tipos.ts";
import { redactarVerificado } from "./generar.ts";
import type { ClienteModelo } from "./modelo/claude.ts";
import type { ClienteNotion } from "./notion/api.ts";
import { desplegable, mencion, parrafo, postEnParrafos, texto, titulo2, type Bloque } from "./notion/bloques.ts";
import { P } from "./notion/esquema.ts";
import type { Contexto } from "./redaccion.ts";

export const TEMAS_DE_PRUEBA = 3;

export interface Opcion {
  modelo: string;
  post: string;
  motivos: string[];
}

export function cuerpoPrueba(usuarioId: string, a: Opcion, b: Opcion): Bloque[] {
  const seccion = (nombre: string, o: Opcion) => [
    titulo2(`Opción ${nombre}`),
    ...postEnParrafos(o.post),
    ...(o.motivos.length ? [parrafo(`⛔ ${o.motivos.join(" · ")}`)] : []),
    parrafo(`Puntaje de la opción ${nombre} (tal cual / cambios menores / no): `),
  ];
  return [
    parrafo(mencion(usuarioId), " prueba de voz: puntuá cada opción antes de abrir el desplegable del final."),
    ...seccion("A", a),
    ...seccion("B", b),
    desplegable("Qué modelo escribió cada una (abrir después de puntuar)", [parrafo(`A: ${a.modelo} · B: ${b.modelo}`)]),
  ];
}

export interface DependenciasPrueba {
  notion: ClienteNotion;
  haiku: ClienteModelo;
  opus: ClienteModelo;
  contexto: Contexto;
  postsDs: string;
  ideasDs: string;
  usuarioId: string;
  temaDeRepo: () => Promise<Tema>;
  ahora: Date;
  azar?: () => number;
}

export async function pruebaDeVoz(d: DependenciasPrueba): Promise<{ paginas: number; ideasSinPuntos: number }> {
  const { temas, sinPuntos } = await temasDeIdeas(d.notion, d.ideasDs, TEMAS_DE_PRUEBA);
  if (temas.length === 0) {
    throw new Error("No hay ideas pendientes con puntos en la base Ideas. Abrí una idea, escribí 4 o 5 puntos debajo de las propiedades (no en los comentarios, que no se leen) y volvé a correr la prueba.");
  }
  if (temas.length < TEMAS_DE_PRUEBA) temas.push(await d.temaDeRepo());

  // Primero se redacta todo: si algo falla, no quedan páginas a medias.
  const pares = await Promise.all(
    temas.map(async (tema) => {
      const [h, o] = await Promise.all([d.haiku, d.opus].map(async (m) => {
        const r = await redactarVerificado(m, d.contexto, tema);
        return { modelo: m.modelo, post: r.post, motivos: r.motivos };
      })) as [Opcion, Opcion];
      return { tema, opciones: (d.azar ?? Math.random)() < 0.5 ? ([h, o] as const) : ([o, h] as const) };
    }),
  );

  for (const [i, { tema, opciones }] of pares.entries()) {
    await d.notion.pedir("POST", "/pages", {
      parent: { type: "data_source_id", data_source_id: d.postsDs },
      properties: {
        [P.codigo]: { title: texto(`VOZ-${i + 1}`) },
        [P.estado]: { select: { name: "Sin publicar" } },
        [P.tema]: { rich_text: texto(tema.titulo) },
        [P.fuente]: { rich_text: texto(tema.fuente) },
        [P.generado]: { date: { start: d.ahora.toISOString().slice(0, 10) } },
      },
      children: cuerpoPrueba(d.usuarioId, opciones[0], opciones[1]),
    });
  }
  return { paginas: pares.length, ideasSinPuntos: sinPuntos.length };
}
