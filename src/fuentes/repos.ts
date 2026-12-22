/**
 * Bitácora de un repo de agentes (HU-02, mínimo del H1). Es la alternativa cuando no hay ideas pendientes.
 * El H3 suma los otros 3 repos y la detección de hitos nuevos.
 */
import type { Tema } from "./tipos.ts";

export const REPO = { duenio: "abellatuf", nombre: "Agente-Busqueda-Ofertas-Laborales", titulo: "Agente de Búsqueda de Ofertas" };
/** Entradas de la bitácora que recibe el modelo como contexto; la última es el tema. */
const CONTEXTO = 6;

export interface Entrada {
  fecha: string;
  decision: string;
}

/** Filas `| fecha | fase | decisión |` de la sección "Bitácora de decisiones". */
export function entradasDeBitacora(readme: string): Entrada[] {
  const seccion = readme.replace(/\r\n/g, "\n").split(/^#+ Bitácora de decisiones\s*$/m)[1]?.split(/^#+ /m)[0] ?? "";
  return [...seccion.matchAll(/^\|\s*(\d{4}-\d{2}-\d{2})\s*\|[^|]*\|\s*(.+?)\s*\|\s*$/gm)].map((m) => ({
    fecha: m[1]!,
    decision: m[2]!,
  }));
}

export function temaDeBitacora(readme: string, titulo: string): Tema {
  const entradas = entradasDeBitacora(readme);
  const ultima = entradas.at(-1);
  if (!ultima) throw new Error(`No encontré entradas en la bitácora de ${titulo}.`);
  const intro = readme.replace(/\r\n/g, "\n").split(/^## /m)[0]!.trim();
  const previas = entradas.slice(-CONTEXTO, -1).map((e) => `- ${e.fecha}: ${e.decision}`).join("\n");
  return {
    titulo: `Último hito de ${titulo} (${ultima.fecha})`,
    fuente: `${titulo} · bitácora ${ultima.fecha}`,
    material:
      `Proyecto de Abel:\n${intro}\n\nHito del que trata el post (${ultima.fecha}):\n${ultima.decision}` +
      (previas ? `\n\nEntradas anteriores de la bitácora, solo como contexto:\n${previas}` : ""),
  };
}

export async function temaDeRepo(token: string, fetchFn: typeof fetch = fetch): Promise<Tema> {
  const r = await fetchFn(`https://api.github.com/repos/${REPO.duenio}/${REPO.nombre}/readme`, {
    headers: { Authorization: `Bearer ${token}`, Accept: "application/vnd.github.raw+json", "X-GitHub-Api-Version": "2022-11-28" },
  });
  if (!r.ok) throw new Error(`GitHub respondió ${r.status} al leer ${REPO.nombre}. Revisá que GH_REPOS_TOKEN esté vigente y tenga acceso a ese repo.`);
  return temaDeBitacora(await r.text(), REPO.titulo);
}
