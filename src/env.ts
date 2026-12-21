/**
 * Lectura y validación de variables de entorno.
 * Nunca muestra valores: los errores solo nombran la variable.
 */
export type Fuente = Record<string, string | undefined>;

export class EnvError extends Error {
  readonly faltantes: string[];
  constructor(faltantes: string[]) {
    super(
      `Faltan variables de entorno: ${faltantes.join(", ")}. ` +
        "En local van en .env (ver .env.example); en GitHub Actions, en los Secrets y las Variables del repo.",
    );
    this.name = "EnvError";
    this.faltantes = faltantes;
  }
}

/** Devuelve los valores pedidos, sin espacios alrededor, o lanza EnvError con todos los que faltan. */
export function requerir<K extends string>(claves: readonly K[], fuente: Fuente = process.env): Record<K, string> {
  const valores = {} as Record<K, string>;
  const faltantes: string[] = [];
  for (const k of claves) {
    const v = fuente[k]?.trim();
    if (v) valores[k] = v;
    else faltantes.push(k);
  }
  if (faltantes.length > 0) throw new EnvError(faltantes);
  return valores;
}

/** Saca el id de Notion (32 caracteres hexadecimales) de un link o de un id con o sin guiones. */
export function idDeNotion(linkOId: string): string {
  const limpio = linkOId.trim().split(/[?#]/)[0] ?? "";
  const coincidencias = limpio.replace(/-/g, "").match(/[0-9a-f]{32}/gi);
  const id = coincidencias?.at(-1);
  if (!id) throw new Error("NOTION_PAGINA no tiene un id de Notion válido: pegá el link de la página.");
  return id.toLowerCase();
}

export interface EnvNotion {
  token: string;
  postsDs: string;
  ideasDs: string;
  usuarioId: string;
}

/** Lo que necesita el agente para escribir en Notion (después de crear las bases). */
export function leerEnvNotion(fuente: Fuente = process.env): EnvNotion {
  const v = requerir(["NOTION_TOKEN", "NOTION_POSTS_DS", "NOTION_IDEAS_DS", "NOTION_USUARIO_ID"] as const, fuente);
  return {
    token: v.NOTION_TOKEN,
    postsDs: v.NOTION_POSTS_DS,
    ideasDs: v.NOTION_IDEAS_DS,
    usuarioId: v.NOTION_USUARIO_ID,
  };
}
