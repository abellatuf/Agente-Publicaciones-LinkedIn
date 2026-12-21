import { describe, expect, it } from "vitest";
import { crearClienteNotion, NOTION_VERSION, NotionError } from "../src/notion/api.ts";
import { crearBases, personas } from "../src/notion/bases.ts";
import { MAX_TEXTO, postEnParrafos, texto } from "../src/notion/bloques.ts";
import { P, PROPIEDADES_DEL_AGENTE, propiedadesPosts } from "../src/notion/esquema.ts";
import { crearPaginaBorrador, cuerpoBorrador, filaDePagina, leerPosts, type BorradorNotion } from "../src/notion/posts.ts";

interface Pedido {
  metodo: string;
  url: string;
  headers: Record<string, string>;
  cuerpo: any;
}

/** fetch simulado: responde según el método y la ruta, y guarda cada pedido. */
function notionFalso(responder: (metodo: string, ruta: string, cuerpo: any) => { status?: number; json: unknown }) {
  const pedidos: Pedido[] = [];
  const fetchFn = (async (url: string, init: RequestInit) => {
    const cuerpo = init.body ? JSON.parse(init.body as string) : undefined;
    const ruta = url.replace("https://api.notion.com/v1", "");
    pedidos.push({ metodo: init.method!, url, headers: init.headers as Record<string, string>, cuerpo });
    const { status = 200, json } = responder(init.method!, ruta, cuerpo);
    return new Response(JSON.stringify(json), { status });
  }) as typeof fetch;
  return { cliente: crearClienteNotion("ntn_secreto", fetchFn), pedidos };
}

const borrador: BorradorNotion = {
  codigo: "P07",
  tema: "Evaluar modelos midiendo",
  fuente: "AgenteKPIs · bitácora",
  tipo: "Hito",
  postEs: "¿Cómo elegís un modelo?\nYo lo mido.\n\n→ 20/20 con Gemini Flash\n\n#IA #Producto",
  verificacion: "⚠️",
  motivosVerificacion: ["inferido: confirmar el 20/20"],
  generado: new Date("2026-12-28T11:00:00Z"),
};

describe("cliente de Notion", () => {
  it("manda el token, la versión y el cuerpo en JSON", async () => {
    const { cliente, pedidos } = notionFalso(() => ({ json: { ok: true } }));
    await cliente.pedir("POST", "/pages", { a: 1 });
    expect(pedidos[0]!.headers).toMatchObject({ Authorization: "Bearer ntn_secreto", "Notion-Version": NOTION_VERSION });
    expect(pedidos[0]!.cuerpo).toEqual({ a: 1 });
  });

  it("un error trae el código de Notion y nunca el token", async () => {
    const { cliente } = notionFalso(() => ({ status: 401, json: { code: "unauthorized", message: "API token is invalid." } }));
    const error = await cliente.pedir("GET", "/users").catch((e) => e);
    expect(error).toBeInstanceOf(NotionError);
    expect(error.status).toBe(401);
    expect(error.message).toContain("unauthorized");
    expect(error.message).not.toContain("ntn_secreto");
  });
});

describe("bloques", () => {
  it("parte textos largos en trozos de 2.000 sin perder caracteres", () => {
    const largo = "a".repeat(MAX_TEXTO * 2 + 5);
    const partes = texto(largo);
    expect(partes).toHaveLength(3);
    expect(partes.map((p) => (p.type === "text" ? p.text.content : "")).join("")).toBe(largo);
  });

  it("no corta un emoji por la mitad", () => {
    const conEmoji = "a".repeat(MAX_TEXTO - 1) + "🚀b";
    const [primero, segundo] = texto(conEmoji);
    expect(primero!.type === "text" && primero!.text.content.endsWith("🚀")).toBe(true);
    expect(segundo!.type === "text" && segundo!.text.content).toBe("b");
  });

  it("un párrafo por bloque separado por línea en blanco, con los saltos simples adentro", () => {
    const bloques = postEnParrafos("Línea 1\nLínea 2\n\n\nOtro párrafo\r\n\r\nFin");
    expect(bloques).toHaveLength(3);
    expect((bloques[0] as any).paragraph.rich_text[0].text.content).toBe("Línea 1\nLínea 2");
  });
});

describe("página del borrador", () => {
  it("crea la página en la base Posts con las propiedades del agente", async () => {
    const { cliente, pedidos } = notionFalso(() => ({ json: { id: "pag1", url: "https://notion.so/pag1" } }));
    const r = await crearPaginaBorrador(cliente, "ds-posts", "usuario-abel", borrador);
    expect(r).toEqual({ id: "pag1", url: "https://notion.so/pag1" });

    const { cuerpo } = pedidos[0]!;
    expect(cuerpo.parent).toEqual({ type: "data_source_id", data_source_id: "ds-posts" });
    expect(cuerpo.properties[P.estado]).toEqual({ select: { name: "Borrador" } });
    expect(cuerpo.properties[P.generado]).toEqual({ date: { start: "2026-12-28" } });
    expect(cuerpo.properties[P.largo]).toEqual({ number: Array.from(borrador.postEs).length });
    // El agente solo escribe sus propiedades: nunca las de Abel (link, métricas, visual usado).
    for (const nombre of Object.keys(cuerpo.properties)) expect(PROPIEDADES_DEL_AGENTE).toContain(nombre);
  });

  it("menciona a Abel al principio", () => {
    const [primero] = cuerpoBorrador(borrador, "usuario-abel") as any[];
    expect(primero.paragraph.rich_text[0]).toEqual({ type: "mention", mention: { type: "user", user: { id: "usuario-abel" } } });
  });

  it("guarda el borrador original en un desplegable, igual al post", () => {
    const cuerpo = cuerpoBorrador(borrador, "u") as any[];
    const original = cuerpo.find((b) => b.type === "toggle");
    expect(original.toggle.children).toEqual(postEnParrafos(borrador.postEs));
  });

  it("muestra el resultado de la verificación con sus motivos", () => {
    const cuerpo = JSON.stringify(cuerpoBorrador(borrador, "u"));
    expect(cuerpo).toContain("⚠️ inferido: confirmar el 20/20");
  });

  it("no pasa el límite de 100 bloques por pedido", () => {
    const enorme = { ...borrador, postEs: Array.from({ length: 120 }, (_, i) => `p${i}`).join("\n\n") };
    expect(() => cuerpoBorrador(enorme, "u")).toThrow(/100/);
  });
});

describe("lectura de Posts", () => {
  const pagina = (id: string, codigo: string, extra: Record<string, unknown> = {}) => ({
    id,
    properties: { [P.codigo]: { title: [{ plain_text: codigo }] }, ...extra },
  });

  it("recorre todas las páginas del listado", async () => {
    const { cliente, pedidos } = notionFalso((_m, _r, cuerpo) =>
      cuerpo.start_cursor
        ? { json: { results: [pagina("b", "P02")], has_more: false, next_cursor: null } }
        : { json: { results: [pagina("a", "P01")], has_more: true, next_cursor: "c1" } },
    );
    const filas = await leerPosts(cliente, "ds-posts");
    expect(filas.map((f) => f.codigo)).toEqual(["P01", "P02"]);
    expect(pedidos[0]!.url).toContain("/data_sources/ds-posts/query");
    expect(pedidos[1]!.cuerpo.start_cursor).toBe("c1");
  });

  it("lee lo que carga Abel: estado, link y métricas", () => {
    const fila = filaDePagina(
      pagina("a", "P01", {
        [P.estado]: { select: { name: "Publicado" } },
        [P.link]: { url: "https://www.linkedin.com/feed/update/x" },
        [P.impresiones]: { number: 1368 },
        [P.fueraDeRed]: { number: 51 },
        [P.alcance]: { number: 788 },
      }),
    );
    expect(fila).toMatchObject({ estado: "Publicado", impresiones: 1368, fueraDeRed: 51, alcance: 788 });
  });
});

describe("creación de las bases", () => {
  function notionConPagina(hijos: unknown[] = []) {
    let n = 0;
    return notionFalso((metodo, ruta) => {
      if (metodo === "GET" && ruta.startsWith("/pages/")) return { json: { id: "pagina" } };
      if (metodo === "GET" && ruta.startsWith("/blocks/")) return { json: { results: hijos, has_more: false, next_cursor: null } };
      if (metodo === "POST" && ruta === "/databases") return { json: { id: `db${++n}`, data_sources: [{ id: `ds${n}` }] } };
      return { status: 404, json: { code: "object_not_found", message: "no" } };
    });
  }

  it("crea Posts y después Ideas, relacionada con Posts", async () => {
    const { cliente, pedidos } = notionConPagina();
    expect(await crearBases(cliente, "pagina")).toEqual({ postsDs: "ds1", ideasDs: "ds2" });

    const [posts, ideas] = pedidos.filter((p) => p.metodo === "POST");
    expect(posts!.cuerpo.parent).toEqual({ type: "page_id", page_id: "pagina" });
    expect(Object.keys(posts!.cuerpo.initial_data_source.properties)).toEqual(Object.keys(propiedadesPosts()));
    expect(ideas!.cuerpo.initial_data_source.properties.Post.relation.data_source_id).toBe("ds1");
  });

  it("no duplica bases que ya existen", async () => {
    const { cliente, pedidos } = notionConPagina([{ type: "child_database", child_database: { title: "Posts" } }]);
    await expect(crearBases(cliente, "pagina")).rejects.toThrow(/ya tiene Posts/);
    expect(pedidos.some((p) => p.metodo === "POST")).toBe(false);
  });

  it("explica cómo compartir la página si la integración no la ve", async () => {
    const { cliente } = notionFalso(() => ({ status: 404, json: { code: "object_not_found", message: "no" } }));
    await expect(crearBases(cliente, "pagina")).rejects.toThrow(/Conexiones/);
  });

  it("lista solo personas, sin bots", async () => {
    const { cliente } = notionFalso(() => ({
      json: {
        results: [
          { id: "u1", type: "person", name: "Abel" },
          { id: "b1", type: "bot", name: "Agente LinkedIn" },
        ],
        has_more: false,
        next_cursor: null,
      },
    }));
    expect(await personas(cliente)).toEqual([{ id: "u1", nombre: "Abel" }]);
  });
});
