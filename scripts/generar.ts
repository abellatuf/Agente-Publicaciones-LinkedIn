/**
 * T1.7 · Genera el borrador de la semana y lo deja en Notion.
 * El log es público: no muestra temas, textos ni links.
 */
import { leerEnvNotion, requerir } from "../src/env.ts";
import { temaDeRepo } from "../src/fuentes/repos.ts";
import { generar } from "../src/generar.ts";
import { crearClienteClaude, HAIKU } from "../src/modelo/claude.ts";
import { crearClienteNotion } from "../src/notion/api.ts";
import { leerContexto } from "../src/redaccion.ts";

const env = leerEnvNotion();
const claves = requerir(["ANTHROPIC_API_KEY", "GH_REPOS_TOKEN"] as const);
const modelo = crearClienteClaude({ apiKey: claves.ANTHROPIC_API_KEY, modelo: HAIKU });

const r = await generar({
  notion: crearClienteNotion(env.token),
  modelo,
  contexto: leerContexto(),
  postsDs: env.postsDs,
  ideasDs: env.ideasDs,
  usuarioId: env.usuarioId,
  temaDeRepo: () => temaDeRepo(claves.GH_REPOS_TOKEN),
  ahora: new Date(),
});

console.log(`${r.pasoVerificacion ? "✅" : "⛔"} Borrador ${r.codigo} creado en Notion (tema: ${r.origen === "idea" ? "base Ideas" : "bitácora de un repo"}).`);
console.log(`Gasto del modelo: USD ${modelo.gasto().toFixed(4)}`);
