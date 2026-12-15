import esbuild from 'esbuild';
import { fileURLToPath } from 'node:url';

/**
 * Serveix el playground (pàgina falsa amb datasources falsos) i el
 * recompila a cada petició. No genera ni toca `dist/script.user.js`.
 */
const directori = fileURLToPath(new URL('../playground/', import.meta.url));
const port = Number(process.env.PORT ?? 8123);

const context = await esbuild.context({
  entryPoints: [`${directori}main.js`],
  bundle: true,
  outfile: `${directori}dist/playground.js`,
  format: 'iife',
  sourcemap: true,
  target: ['es2022'],
});

const servidor = await context.serve({ servedir: directori, host: '127.0.0.1', port });
console.log(`Playground a http://127.0.0.1:${servidor.port}/`);
