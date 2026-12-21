import { describe, expect, it } from "vitest";
import { EnvError, idDeNotion, leerEnvNotion, requerir } from "../src/env.ts";

describe("requerir", () => {
  it("devuelve los valores sin espacios", () => {
    expect(requerir(["A", "B"] as const, { A: " uno ", B: "dos" })).toEqual({ A: "uno", B: "dos" });
  });

  it("nombra todas las variables que faltan y nunca muestra valores", () => {
    const secreto = "ntn_valor_secreto";
    try {
      requerir(["NOTION_TOKEN", "A", "B"] as const, { NOTION_TOKEN: secreto, A: "  " });
      expect.unreachable();
    } catch (e) {
      expect(e).toBeInstanceOf(EnvError);
      expect((e as EnvError).faltantes).toEqual(["A", "B"]);
      expect((e as Error).message).not.toContain(secreto);
    }
  });
});

describe("leerEnvNotion", () => {
  it("lee las cuatro variables de Notion", () => {
    expect(
      leerEnvNotion({ NOTION_TOKEN: "t", NOTION_POSTS_DS: "p", NOTION_IDEAS_DS: "i", NOTION_USUARIO_ID: "u" }),
    ).toEqual({ token: "t", postsDs: "p", ideasDs: "i", usuarioId: "u" });
  });

  it("falla si falta alguna", () => {
    expect(() => leerEnvNotion({ NOTION_TOKEN: "t" })).toThrow(/NOTION_POSTS_DS, NOTION_IDEAS_DS, NOTION_USUARIO_ID/);
  });
});

describe("idDeNotion", () => {
  const id = "1a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d";

  it("saca el id de un link con título y parámetros", () => {
    expect(idDeNotion(`https://www.notion.so/mi-espacio/Agente-de-Publicaciones-${id}?pvs=4`)).toBe(id);
  });

  it("acepta el id con guiones", () => {
    expect(idDeNotion("1a2b3c4d-5e6f-7a8b-9c0d-1e2f3a4b5c6d")).toBe(id);
  });

  it("explica el error si no hay id", () => {
    expect(() => idDeNotion("https://www.notion.so/algo")).toThrow(/pegá el link/);
  });
});
