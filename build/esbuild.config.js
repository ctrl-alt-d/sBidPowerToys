import esbuild from 'esbuild';
import { mkdirSync, readFileSync } from 'node:fs';
import { version } from './version.js';

const headerPath = new URL('./userScriptHeader.raw', import.meta.url);
const outputPath = new URL('../dist/script.user.js', import.meta.url);
const entryPoint = new URL('../src/main.js', import.meta.url);
const header = readFileSync(headerPath, 'utf8').replace('{{VERSION}}', version);

mkdirSync(new URL('../dist/', import.meta.url), { recursive: true });

await esbuild.build({
  entryPoints: [entryPoint.pathname],
  bundle: true,
  outfile: outputPath.pathname,
  banner: { js: header },
  format: 'iife',
  minify: true,
  target: ['es2022'],
});
