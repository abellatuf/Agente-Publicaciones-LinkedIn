import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { buscarContacto, quitarContacto } from "../src/contacto.ts";
import { ordenarIdeas, type Idea } from "../src/fuentes/ideas.ts";
import { entradasDeBitacora, temaDeBitacora, temaDeRepo } from "../src/fuentes/repos.ts";
import type { Tema } from "../src/fuentes/tipos.ts";
import { generar, siguienteCodigo } from "../src/generar.ts";
import { crearClienteClaude, HAIKU, ModeloError, OPUS, type ClienteModelo, type Pedido } from "../src/modelo/claude.ts";
import { crearClienteNotion } from "../src/notion/api.ts";
import { pruebaDeVoz } from "../src/prueba-voz.ts";
import { armarPedido, leerContexto, validarRedaccion } from "../src/redaccion.ts";
import { MAX_CARACTERES, verificar } from "../src/verificacion.ts";

const rich = (t: string) => [{ plain_text: t }];
const POST = "¿Probaste esto?\n\nYo sí.\n\n#Producto";

function pagina(id: string, titulo: string, prioridad: string | null, creada: string, estado: string | null = "Pendiente") {
  return {
    id,
    properties: {
      Idea: { title: rich(titulo) },
      Tipo: { select: null },
      Prioridad: { select: prioridad ? { name: prioridad } : null },
      Creada: { created_time: creada },
      Estado: { select: estado ? { name: estado } : null },
    },
  };
}

/** Notion simulado con ideas, sus puntos y los códigos que ya existen en Posts. */
function notionFalso(ideas: unknown[], puntos: Record<string, any[]>, codigos: string[] = []) {
  const pedidos: { metodo: string; ruta: string; cuerpo: any }[] = [];
  const fetchFn = (async (url: string, init: RequestInit) => {
    const ruta = url.replace("https://api.notion.com/v1", "");
    pedidos.push({ metodo: init.method!, ruta, cuerpo: init.body ? JSON.parse(init.body as string) : undefined });
    const lista = (results: unknown[]) => ({ results, has_more: false, next_cursor: null });
    let json: unknown = { id: "post-1", url: "https://notion.so/post-1" };
    if (ruta.startsWith("/data_sources/ideas")) json = lista(ideas);
    else if (ruta.startsWith("/data_sources/posts")) json = lista(codigos.map((c) => ({ id: c, properties: { Código: { title: rich(c) } } })));
    else if (ruta.startsWith("/blocks/")) json = lista(puntos[ruta.split("/")[2]!] ?? []);
    return new Response(JSON.stringify(json));
  }) as typeof fetch;
  return { notion: crearClienteNotion("t", fetchFn), pedidos };
}

const punto = (t: string, extra = {}) => ({ id: "b", type: "bulleted_list_item", has_children: false, bulleted_list_item: { rich_text: rich(t) }, ...extra });

function modeloFalso(posts: string[], modelo: ClienteModelo["modelo"] = HAIKU) {
  const pedidos: Pedido<any>[] = [];
  const cliente: ClienteModelo = {
    modelo,
    gasto: () => 0,
    async pedirJson(p) {
      pedidos.push(p);
      return p.validar({ tipo: "Opinión", post: posts[Math.min(pedidos.length, posts.length) - 1] });
    },
  };
  return { cliente, pedidos };
}

const contexto = { perfil: "PERFIL", voz: "VOZ" };
const temaRepo: Tema = { titulo: "Hito", fuente: "Repo", material: "material" };
const base = { contexto, postsDs: "posts", ideasDs: "ideas", usuarioId: "u", temaDeRepo: async () => temaRepo, ahora: new Date("2026-12-28T11:00:00Z") };

describe("datos de contacto", () => {
  it.each(["ana@ejemplo.com", "ana.perez+x@mail.ejemplo.com.ar"])("detecta el email %s", (e) => {
    expect(buscarContacto(`Escribime a ${e}.`).emails).toHaveLength(1);
  });
  it.each(["+54 9 249 400-0000", "(0249) 400-0000", "2494000000", "+1 555 010 0000", "249-400-0000"])("detecta el teléfono %s", (t) => {
    expect(buscarContacto(`Llamame al ${t}.`).telefonos).toHaveLength(1);
  });
  it.each(["2026-12-21", "21/12/2026", "2024-2026", "1.500.000 usuarios", "10.000.000", "842 impresiones", "20/20 casos", "@abel en LinkedIn"])(
    "no confunde %s con un dato de contacto",
    (t) => {
      const c = buscarContacto(`Dato: ${t}`);
      expect([...c.emails, ...c.telefonos]).toEqual([]);
    },
  );
  it("limpia las fuentes", () => {
    expect(quitarContacto("a@b.com o 249 400 0000, el 2026-12-21")).toBe("[email] o [teléfono], el 2026-12-21");
  });
});

describe("verificación por código", () => {
  it("acepta 3.000 caracteres y frena 3.001", () => {
    expect(verificar("a".repeat(MAX_CARACTERES))).toEqual([]);
    expect(verificar("a".repeat(MAX_CARACTERES + 1))).toHaveLength(1);
  });
  it("frena contacto sin repetir el dato en el motivo", () => {
    const motivos = verificar("Escribime a ana@ejemplo.com o al 249 400 0000");
    expect(motivos).toHaveLength(2);
    expect(motivos.join()).not.toMatch(/ana|249/);
  });
});

describe("ideas", () => {
  const idea = (id: string, prioridad: Idea["prioridad"], creada: string, estado: string | null = "Pendiente"): Idea => ({
    id, titulo: id, tipo: "Opinión", prioridad, creada, estado,
  });
  it("ordena por prioridad, después por antigüedad, y deja al final las que no tienen", () => {
    const orden = ordenarIdeas([
      idea("sin", null, "2026-01-01"), idea("baja", "Baja", "2026-01-01"), idea("alta-nueva", "Alta", "2026-02-02"),
      idea("usada", "Alta", "2025-01-01", "Usada"), idea("alta-vieja", "Alta", "2026-02-01", null), idea("media", "Media", "2026-01-01"),
    ]);
    expect(orden.map((i) => i.id)).toEqual(["alta-vieja", "alta-nueva", "media", "baja", "sin"]);
  });
});

describe("bitácora", () => {
  const readme = "# Agente\n\nIntro.\n\n## Otra\n\n### Bitácora de decisiones\n\n| Fecha | Fase | Decisión |\n|---|---|---|\n| 2026-01-01 | 1 | Primera. |\n| 2026-01-02 | 5 | **Última** con `x`. |\n\n### Próximo paso\n\n| 2026-09-09 | 1 | Fuera. |\n";
  it("lee solo su sección y toma el último hito", () => {
    expect(entradasDeBitacora(readme)).toHaveLength(2);
    const t = temaDeBitacora(readme.replace(/\n/g, "\r\n"), "Agente");
    expect(t.fuente).toContain("2026-01-02");
    expect(t.material).toContain("**Última** con `x`.");
    expect(t.material).not.toContain("Fuera");
  });
  it("sin entradas, avisa", () => expect(() => temaDeBitacora("# Nada", "Agente")).toThrow(/bitácora/));
  it("si GitHub falla, nombra el Secret y no el token", async () => {
    const e = await temaDeRepo("secreto", (async () => new Response("", { status: 401 })) as typeof fetch).catch((x) => x);
    expect(e.message).toContain("GH_REPOS_TOKEN");
    expect(e.message).not.toContain("secreto");
  });
});

describe("pedido al modelo", () => {
  it("con el perfil y la guía reales no lleva datos de contacto, ni los de las fuentes", () => {
    const p = armarPedido(leerContexto(), { ...temaRepo, material: "Nota de ana@ejemplo.com, tel. +54 249 400 0000" });
    const { emails, telefonos } = buscarContacto(p.sistema + p.usuario);
    expect([...emails, ...telefonos]).toEqual([]);
    expect(p.usuario).toContain("[email]");
    expect(p.sistema).toContain("voseo");
    expect(p.sistema).not.toContain("Impresiones");
  });
  it("se niega si el perfil tiene un email", () => {
    expect(() => armarPedido({ perfil: "x@y.com", voz: "" }, temaRepo)).toThrow(/contacto/);
  });
  it("valida la redacción", () => {
    expect(() => validarRedaccion({ tipo: "Opinión", post: " " })).toThrow();
    expect(() => validarRedaccion({ tipo: "Otro", post: "x" })).toThrow();
    expect(() => validarRedaccion(null)).toThrow();
  });
});

describe("cliente de Claude", () => {
  const respuesta = (texto: string, stop_reason = "end_turn") => ({
    id: "m", type: "message", role: "assistant", model: HAIKU, stop_reason, content: [{ type: "text", text: texto }],
    usage: { input_tokens: 1_000_000, output_tokens: 1_000_000 },
  });
  function claude(respuestas: unknown[]) {
    const cuerpos: any[] = [];
    const fetchFn = (async (_: unknown, init: RequestInit) => {
      cuerpos.push(JSON.parse(init.body as string));
      return new Response(JSON.stringify(respuestas[cuerpos.length - 1]), { headers: { "content-type": "application/json" } });
    }) as typeof fetch;
    return { cliente: crearClienteClaude({ apiKey: "k", modelo: HAIKU, fetchFn }), cuerpos };
  }
  const pedido = armarPedido(contexto, temaRepo);
  const bueno = JSON.stringify({ tipo: "Hito", post: POST });

  it("pide salida estructurada con effort high y suma el gasto", async () => {
    const { cliente, cuerpos } = claude([respuesta(bueno)]);
    expect((await cliente.pedirJson(pedido)).post).toBe(POST);
    expect(cuerpos[0]).toMatchObject({ model: HAIKU, output_config: { effort: "high", format: { type: "json_schema" } } });
    expect(cliente.gasto()).toBeCloseTo(0.6);
  });
  it.each([["JSON inválido", respuesta("{roto")], ["respuesta cortada", respuesta(bueno, "max_tokens")]])("reintenta una vez: %s", async (_, mala) => {
    const { cliente, cuerpos } = claude([mala, respuesta(bueno)]);
    await cliente.pedirJson(pedido);
    expect(cuerpos).toHaveLength(2);
  });
  it("dos inválidas seguidas fallan sin mostrar el texto", async () => {
    const { cliente } = claude([respuesta("texto privado"), respuesta("texto privado")]);
    const e = await cliente.pedirJson(pedido).catch((x) => x);
    expect(e).toBeInstanceOf(ModeloError);
    expect(e.message).not.toContain("privado");
  });
  it("un rechazo no se reintenta", async () => {
    const { cliente, cuerpos } = claude([respuesta("", "refusal")]);
    await expect(cliente.pedirJson(pedido)).rejects.toThrow(/rechazó/);
    expect(cuerpos).toHaveLength(1);
  });
});

describe("guarda: el agente no toca lo que edita Abel (T1.6)", () => {
  const { notion, pedidos } = notionFalso([], {});
  it.each([
    ["PATCH", "/blocks/x", { paragraph: {} }],
    ["PATCH", "/blocks/x/children", { children: [] }],
    ["PATCH", "/pages/x", { in_trash: true }],
    ["PATCH", "/pages/x", { properties: { Link: { url: "x" } } }],
    ["PATCH", "/pages/x", { properties: { Estado: {} }, erase_content: true }],
    ["PATCH", "/data_sources/x", { properties: {} }],
  ] as const)("rechaza %s %s", async (metodo, ruta, cuerpo) => {
    await expect(notion.pedir(metodo, ruta, cuerpo)).rejects.toThrow(/no puede/);
    expect(pedidos).toHaveLength(0);
  });
  it("permite cambiar sus propiedades", async () => {
    await notion.pedir("PATCH", "/pages/x", { properties: { Estado: {} } });
    expect(pedidos).toHaveLength(1);
  });
});

describe("generar", () => {
  it("numera a partir del código más alto", () => {
    expect(siguienteCodigo([])).toBe("P01");
    expect(siguienteCodigo(["PRUEBA", "VOZ-1", "P09", "P02"])).toBe("P10");
  });

  it("usa la idea prioritaria con puntos, crea la página y la marca como usada", async () => {
    const { notion, pedidos } = notionFalso(
      [pagina("vacia", "Sin nada", "Alta", "2026-01-01"), pagina("ok", "IA en producto", "Media", "2026-01-02")],
      { ok: [punto("Uso IA para specs", { id: "h", has_children: true })], h: [punto("detalle")] },
      ["P01"],
    );
    const { cliente, pedidos: alModelo } = modeloFalso([POST]);
    const r = await generar({ ...base, notion, modelo: cliente });
    expect(r).toEqual({ codigo: "P02", origen: "idea", pasoVerificacion: true });
    expect(alModelo[0]!.usuario).toContain("- Uso IA para specs\n  - detalle");
    const creada = pedidos.find((p) => p.ruta === "/pages")!;
    expect(JSON.stringify(creada.cuerpo.children)).toContain("Sin nada");
    expect(pedidos.at(-1)).toMatchObject({
      metodo: "PATCH", ruta: "/pages/ok",
      cuerpo: { properties: { Estado: { select: { name: "Usada" } }, Post: { relation: [{ id: "post-1" }] } } },
    });
  });

  it("sin ideas usa el repo; si no pasa dos veces, la página sale con ⛔", async () => {
    const { notion, pedidos } = notionFalso([], {});
    const { cliente, pedidos: alModelo } = modeloFalso(["Escribime a a@b.com"]);
    const r = await generar({ ...base, notion, modelo: cliente });
    expect(r).toMatchObject({ origen: "repo", pasoVerificacion: false });
    expect(alModelo).toHaveLength(2);
    expect(alModelo[1]!.usuario).toContain("incluye un email");
    expect(pedidos.find((p) => p.ruta === "/pages")!.cuerpo.properties["Verificación"].select.name).toBe("⛔");
    expect(pedidos.some((p) => p.metodo === "PATCH")).toBe(false);
  });
});

describe("prueba de voz", () => {
  const ideas = [pagina("i1", "Uno", "Alta", "2026-01-01"), pagina("i2", "Dos", "Alta", "2026-01-02")];
  it("crea una página por tema, oculta los modelos y no marca las ideas", async () => {
    const { notion, pedidos } = notionFalso(ideas, { i1: [punto("a")], i2: [punto("b")] });
    const r = await pruebaDeVoz({
      ...base, notion, haiku: modeloFalso(["POST-HAIKU"]).cliente, opus: modeloFalso(["POST-OPUS"], OPUS).cliente, azar: () => 0.9,
    });
    expect(r.paginas).toBe(3);
    const creadas = pedidos.filter((p) => p.ruta === "/pages");
    const bloques = creadas[0]!.cuerpo.children;
    expect(JSON.stringify(bloques.slice(0, -1))).not.toContain("claude");
    expect(JSON.stringify(bloques.at(-1))).toContain(`A: ${OPUS} · B: ${HAIKU}`);
    const todo = JSON.stringify(bloques);
    expect(todo.indexOf("POST-OPUS")).toBeLessThan(todo.indexOf("POST-HAIKU"));
    expect(pedidos.some((p) => p.metodo === "PATCH")).toBe(false);
  });
  it("sin ideas con puntos, explica qué hacer", async () => {
    const { notion } = notionFalso(ideas, {});
    const m = modeloFalso([POST]).cliente;
    await expect(pruebaDeVoz({ ...base, notion, haiku: m, opus: m })).rejects.toThrow(/base Ideas/);
  });
});

it("los workflows del H1 no muestran contenido en el log público", () => {
  for (const s of ["generar", "prueba-voz"]) {
    const codigo = readFileSync(new URL(`../scripts/${s}.ts`, import.meta.url), "utf8");
    expect(codigo).not.toMatch(/console\.log\([^\n]*(titulo|\.post\b|url|material)/);
  }
});
