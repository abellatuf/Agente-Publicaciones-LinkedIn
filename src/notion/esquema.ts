/**
 * Esquema de las bases de Notion (Fase 3 · Notion).
 * Los nombres de las propiedades son el contrato entre el agente y lo que Abel ve.
 */
export const BASE_POSTS = "Posts";
export const BASE_IDEAS = "Ideas";

export const P = {
  codigo: "Código",
  estado: "Estado",
  tema: "Tema",
  fuente: "Fuente",
  tipo: "Tipo",
  largo: "Largo",
  visualSugerido: "Visual sugerido",
  verificacion: "Verificación",
  generado: "Generado",
  publicadoEl: "Publicado el",
  link: "Link",
  visualUsado: "Visual usado",
  impresiones: "Impresiones",
  fueraDeRed: "% fuera de la red",
  alcance: "Alcance",
} as const;

export const I = {
  idea: "Idea",
  tipo: "Tipo",
  prioridad: "Prioridad",
  creada: "Creada",
  estado: "Estado",
  post: "Post",
} as const;

export const ESTADOS_POST = ["Borrador", "Publicado", "Sin publicar"] as const;
export type EstadoPost = (typeof ESTADOS_POST)[number];

export const TIPOS_POST = ["Hito", "Muestra de proyecto", "Explicativo", "Opinión"] as const;
export type TipoPost = (typeof TIPOS_POST)[number];

export const VERIFICACIONES = ["✅", "⚠️", "⛔"] as const;
export type Verificacion = (typeof VERIFICACIONES)[number];

export const TIPOS_IDEA = ["Charla", "Grupo de SDD", "Opinión", "Trabajo actual"] as const;
export const ESTADOS_IDEA = ["Pendiente", "Usada"] as const;
/** De mayor a menor. */
export const PRIORIDADES = ["Alta", "Media", "Baja"] as const;
export type Prioridad = (typeof PRIORIDADES)[number];

/** Propiedades que completa el agente. Las demás son de Abel y el agente nunca las escribe. */
export const PROPIEDADES_DEL_AGENTE: readonly string[] = [
  P.codigo,
  P.estado,
  P.tema,
  P.fuente,
  P.tipo,
  P.largo,
  P.visualSugerido,
  P.verificacion,
  P.generado,
];

/** Lo único que el agente escribe en la base Ideas. */
export const PROPIEDADES_DEL_AGENTE_EN_IDEAS: readonly string[] = [I.estado, I.post];

type Color = "default" | "gray" | "brown" | "orange" | "yellow" | "green" | "blue" | "purple" | "pink" | "red";
const opciones = (pares: [string, Color][]) => ({ select: { options: pares.map(([name, color]) => ({ name, color })) } });

export function propiedadesPosts() {
  return {
    [P.codigo]: { title: {} },
    [P.estado]: opciones([["Borrador", "yellow"], ["Publicado", "green"], ["Sin publicar", "gray"]]),
    [P.tema]: { rich_text: {} },
    [P.fuente]: { rich_text: {} },
    [P.tipo]: opciones([["Hito", "blue"], ["Muestra de proyecto", "purple"], ["Explicativo", "orange"], ["Opinión", "pink"]]),
    [P.largo]: { number: { format: "number" } },
    [P.visualSugerido]: { rich_text: {} },
    [P.verificacion]: opciones([["✅", "green"], ["⚠️", "yellow"], ["⛔", "red"]]),
    [P.generado]: { date: {} },
    [P.publicadoEl]: { date: {} },
    [P.link]: { url: {} },
    [P.visualUsado]: opciones([["Ninguno", "gray"], ["Imagen", "blue"], ["GIF", "purple"], ["Video", "orange"]]),
    [P.impresiones]: { number: { format: "number" } },
    [P.fueraDeRed]: { number: { format: "number" } },
    [P.alcance]: { number: { format: "number" } },
  };
}

export function propiedadesIdeas(postsDataSourceId: string) {
  return {
    [I.idea]: { title: {} },
    [I.tipo]: opciones([["Charla", "blue"], ["Grupo de SDD", "purple"], ["Opinión", "pink"], ["Trabajo actual", "gray"]]),
    [I.prioridad]: opciones([["Alta", "red"], ["Media", "yellow"], ["Baja", "gray"]]),
    [I.creada]: { created_time: {} },
    [I.estado]: opciones([["Pendiente", "yellow"], ["Usada", "green"]]),
    [I.post]: { relation: { data_source_id: postsDataSourceId, type: "single_property", single_property: {} } },
  };
}
