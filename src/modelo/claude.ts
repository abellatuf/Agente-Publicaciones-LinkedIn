/**
 * Cliente del modelo (T1.2): Claude con el SDK oficial y salida estructurada.
 * El SDK reintenta solo los 429 y 5xx; acá se reintenta una vez si la respuesta no sirve.
 */
import Anthropic from "@anthropic-ai/sdk";

export const HAIKU = "claude-haiku-5-5";
/** Solo para la prueba de voz: es el modelo que se aprobó comparar en la Fase 4. */
export const OPUS = "claude-opus-5-5";
export type Modelo = typeof HAIKU | typeof OPUS;

/** USD por millón de tokens (entrada, salida), para mostrar el gasto de cada corrida. */
const PRECIOS: Record<Modelo, [number, number]> = { [HAIKU]: [0.1, 0.5], [OPUS]: [4, 20] };

export interface Pedido<T> {
  sistema: string;
  usuario: string;
  esquema: Record<string, unknown>;
  /** Valida el JSON ya parseado; lanza si no cumple. */
  validar: (json: unknown) => T;
}

export interface ClienteModelo {
  readonly modelo: Modelo;
  pedirJson<T>(p: Pedido<T>): Promise<T>;
  /** Gasto acumulado en USD de este cliente. */
  gasto(): number;
}

export class ModeloError extends Error {
  constructor(mensaje: string) {
    super(mensaje);
    this.name = "ModeloError";
  }
}

export function crearClienteClaude(opciones: { apiKey: string; modelo: Modelo; fetchFn?: typeof fetch }): ClienteModelo {
  const { modelo } = opciones;
  const sdk = new Anthropic({ apiKey: opciones.apiKey, ...(opciones.fetchFn ? { fetch: opciones.fetchFn } : {}) });
  let usd = 0;

  async function intentar<T>(p: Pedido<T>): Promise<{ valor: T } | { problema: string }> {
    const r = await sdk.messages.create({
      model: modelo,
      max_tokens: 16_000,
      thinking: { type: "adaptive" },
      output_config: { effort: "high", format: { type: "json_schema", schema: p.esquema } },
      system: p.sistema,
      messages: [{ role: "user", content: p.usuario }],
    });
    const [entrada, salida] = PRECIOS[modelo];
    usd += (r.usage.input_tokens * entrada + r.usage.output_tokens * salida) / 1_000_000;

    if (r.stop_reason === "refusal") throw new ModeloError(`${modelo} rechazó el pedido.`);
    if (r.stop_reason !== "end_turn") return { problema: `terminó por ${r.stop_reason}` };
    const texto = r.content.map((b) => (b.type === "text" ? b.text : "")).join("");
    try {
      return { valor: p.validar(JSON.parse(texto)) };
    } catch {
      // Sin el detalle: el log es público y el error de JSON.parse puede citar el borrador.
      return { problema: "devolvió un JSON que no cumple el formato" };
    }
  }

  return {
    modelo,
    gasto: () => usd,
    async pedirJson(p) {
      let problema = "";
      for (let intento = 0; intento < 2; intento++) {
        const r = await intentar(p);
        if ("valor" in r) return r.valor;
        problema = r.problema;
      }
      throw new ModeloError(`${modelo} ${problema}, dos veces seguidas. No se crea ningún borrador.`);
    },
  };
}
