import esbuild from 'esbuild';
import { mkdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { version } from './version.js';

const headerPath = fileURLToPath(new URL('./userScriptHeader.raw', import.meta.url));
const outputPath = fileURLToPath(new URL('../dist/script.user.js', import.meta.url));
const entryPoint = fileURLToPath(new URL('../src/main.js', import.meta.url));
const header = readFileSync(headerPath, 'utf8').replace('{{VERSION}}', version);

mkdirSync(fileURLToPath(new URL('../dist/', import.meta.url)), { recursive: true });

await esbuild.build({
  entryPoints: [entryPoint],
  bundle: true,
  outfile: outputPath,
  banner: { js: header },
  format: 'iife',
  minify: true,
  target: ['es2022'],
});
