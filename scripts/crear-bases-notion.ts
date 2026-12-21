/**
 * T0.4 · Crea las bases Posts e Ideas dentro de la página del agente y muestra
 * los valores que hay que cargar como Variables en GitHub. Se corre una sola vez.
 *
 *   En GitHub: Actions → "Crear bases de Notion" → Run workflow
 *   En local:  npm run notion:crear-bases   (con NOTION_TOKEN y NOTION_PAGINA en .env)
 */
import { idDeNotion, requerir } from "../src/env.ts";
import { crearClienteNotion } from "../src/notion/api.ts";
import { crearBases, personas } from "../src/notion/bases.ts";

const env = requerir(["NOTION_TOKEN", "NOTION_PAGINA"] as const);
const cliente = crearClienteNotion(env.NOTION_TOKEN);
const paginaId = idDeNotion(env.NOTION_PAGINA);

const { postsDs, ideasDs } = await crearBases(cliente, paginaId);
console.log("✅ Bases creadas: Posts e Ideas.\n");
console.log("Cargá estas Variables en GitHub (Settings → Secrets and variables → Actions → Variables):");
console.log(`  NOTION_POSTS_DS = ${postsDs}`);
console.log(`  NOTION_IDEAS_DS = ${ideasDs}`);

const gente = await personas(cliente);
if (gente.length === 1) {
  console.log(`  NOTION_USUARIO_ID = ${gente[0]!.id}`);
} else if (gente.length > 1) {
  console.log("\nHay varias personas en el espacio de trabajo. Usá tu id como NOTION_USUARIO_ID:");
  for (const p of gente) console.log(`  ${p.nombre}: ${p.id}`);
} else {
  console.log("\n⚠️ No encontré personas: revisá que la integración tenga \"Leer información de usuarios sin emails\".");
}
