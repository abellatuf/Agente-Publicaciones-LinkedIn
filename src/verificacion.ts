/**
 * Verificación por código (T1.4, HU-08 CA4). El H2 suma números sin fuente, hashtags, relleno y la revisión del modelo.
 */
import { buscarContacto } from "./contacto.ts";

export const MAX_CARACTERES = 3000;

/** Motivos por los que el post no pasa; vacío si está bien. No repiten el dato encontrado. */
export function verificar(post: string): string[] {
  const motivos: string[] = [];
  // `length` cuenta un emoji como 2: es la cuenta más exigente.
  if (post.length > MAX_CARACTERES) motivos.push(`tiene ${post.length} caracteres y el máximo es ${MAX_CARACTERES}`);
  const { emails, telefonos } = buscarContacto(post);
  if (emails.length) motivos.push("incluye un email");
  if (telefonos.length) motivos.push("incluye un teléfono");
  return motivos;
}
