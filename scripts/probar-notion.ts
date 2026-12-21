/**
 * T0.6 · Spike: crea una página de prueba en Posts que menciona a Abel,
 * para comprobar si la mención de una integración le llega como notificación.
 *
 *   En GitHub: Actions → "Probar Notion" → Run workflow
 *   En local:  npm run notion:probar
 */
import { leerEnvNotion } from "../src/env.ts";
import { crearClienteNotion } from "../src/notion/api.ts";
import { crearPaginaBorrador } from "../src/notion/posts.ts";

const env = leerEnvNotion();
const cliente = crearClienteNotion(env.token);

const { url } = await crearPaginaBorrador(cliente, env.postsDs, env.usuarioId, {
  codigo: "PRUEBA",
  tema: "Prueba del H0",
  fuente: "Spike de Notion",
  postEs:
    "Esta es una página de prueba del agente.\n\n" +
    "Si te llegó la notificación de Notion, la mención funciona.\n" +
    "Después podés borrar esta página.",
  verificacion: "✅",
  generado: new Date(),
});

console.log(`✅ Página de prueba creada: ${url}`);
console.log("Fijate si te llegó la notificación de Notion (campanita o app del celular).");
