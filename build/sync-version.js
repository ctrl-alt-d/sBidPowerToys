import { readFileSync, writeFileSync } from 'node:fs';
import { version } from './version.js';

const packagePath = new URL('../package.json', import.meta.url);
const packageJson = JSON.parse(readFileSync(packagePath, 'utf8'));

packageJson.version = version;
writeFileSync(packagePath, `${JSON.stringify(packageJson, null, 2)}\n`);

console.log(`Versió sincronitzada: ${version}`);
