/**
 * Detección de datos de contacto por patrón (RNF-03, HU-08 CA4).
 * Se usa dos veces: para limpiar las fuentes antes de mandarlas al modelo y para frenar un borrador.
 */
const EMAIL = /[\p{L}\p{N}._%+-]+@[\p{L}\p{N}-]+(?:\.[\p{L}\p{N}-]+)+/gu;
/** Secuencias de dígitos con separadores típicos de teléfono; después se filtra por cantidad de dígitos. */
const TELEFONO = /(?<![\p{L}\p{N}])(?:\+\s?)?(?:\(\d{1,5}\)|\d)(?:[ .\-/]?(?:\(\d{1,5}\)|\d)){6,}(?![\p{L}\p{N}])/gu;

const FECHA = /^(?:\d{4}[-/.]\d{1,2}[-/.]\d{1,2}|\d{1,2}[-/.]\d{1,2}[-/.]\d{4})$/;
const RANGO_DE_ANIOS = /^(?:19|20)\d{2}\s?[-/]\s?(?:19|20)\d{2}$/;
const MILES = /^\d{1,3}(?:\.\d{3})+$/;

function esTelefono(candidato: string): boolean {
  const c = candidato.trim();
  if (FECHA.test(c) || RANGO_DE_ANIOS.test(c) || MILES.test(c)) return false;
  const digitos = c.replace(/\D/g, "").length;
  return digitos >= 8 && digitos <= 15;
}

export interface Contacto {
  emails: string[];
  telefonos: string[];
}

export function buscarContacto(texto: string): Contacto {
  return {
    emails: texto.match(EMAIL) ?? [],
    telefonos: (texto.match(TELEFONO) ?? []).filter(esTelefono),
  };
}

export function quitarContacto(texto: string): string {
  return texto.replace(EMAIL, "[email]").replace(TELEFONO, (t) => (esTelefono(t) ? "[teléfono]" : t));
}
