/**
 * T1.8 · Prueba de voz: hasta 3 temas, cada uno escrito por Haiku y por Opus, a ciegas.
 * El log es público: no muestra temas, textos ni qué modelo es cada opción.
 */
import { leerEnvNotion, requerir } from "../src/env.ts";
import { temaDeRepo } from "../src/fuentes/repos.ts";
import { crearClienteClaude, HAIKU, OPUS } from "../src/modelo/claude.ts";
import { crearClienteNotion } from "../src/notion/api.ts";
import { pruebaDeVoz } from "../src/prueba-voz.ts";
import { leerContexto } from "../src/redaccion.ts";

const env = leerEnvNotion();
const claves = requerir(["ANTHROPIC_API_KEY", "GH_REPOS_TOKEN"] as const);
const haiku = crearClienteClaude({ apiKey: claves.ANTHROPIC_API_KEY, modelo: HAIKU });
const opus = crearClienteClaude({ apiKey: claves.ANTHROPIC_API_KEY, modelo: OPUS });

const r = await pruebaDeVoz({
  notion: crearClienteNotion(env.token),
  haiku,
  opus,
  contexto: leerContexto(),
  postsDs: env.postsDs,
  ideasDs: env.ideasDs,
  usuarioId: env.usuarioId,
  temaDeRepo: () => temaDeRepo(claves.GH_REPOS_TOKEN),
  ahora: new Date(),
});

console.log(`✅ ${r.paginas} páginas VOZ-n creadas en la base Posts. Puntuá cada opción antes de abrir el desplegable.`);
if (r.ideasSinPuntos > 0) console.log(`Ideas salteadas por no tener puntos adentro: ${r.ideasSinPuntos}`);
console.log(`Gasto: Haiku USD ${haiku.gasto().toFixed(4)} · Opus USD ${opus.gasto().toFixed(4)}`);
