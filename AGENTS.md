# Instruccions per a agents IA

## Descripció del projecte

Userscript de Tampermonkey per millorar la plataforma sBid. És un script
injectat en una aplicació web existent: no hi ha framework ni backend propi.

## Stack i comandes

- JavaScript ES modules (`"type": "module"`), Node.js >= 22 i pnpm.
- esbuild genera `dist/script.user.js`.
- Jest + jsdom prova el codi que treballa amb el DOM.

```bash
pnpm install
pnpm test
pnpm run build
```

## Arquitectura

- `src/`: una classe exportada per fitxer, organitzada per funcionalitat quan calgui.
- `src/main.js`: punt d'entrada IIFE del userscript.
- `tests/`: un test per classe amb el patró `NomClasse.test.js`.
- `build/`: configuració d'esbuild, versió i capçalera Tampermonkey.
- `dist/`: resultat generat; no s'edita manualment.

Injecta dependències per constructor. No facis servir globals per comunicar
classes; passa instàncies o callbacks explícitament.

## Regles

- Només usa pnpm, mai npm ni yarn.
- Afegeix o actualitza tests en modificar lògica de `src/`.
- No afegeixis dependències sense una justificació clara.
- No afegeixis TypeScript.
- Mantén comentaris, JSDoc i documentació en català.
- La versió es canvia només a `build/version.js`; el build la sincronitza a
  `package.json` i la posa a la capçalera Tampermonkey.
- No canviïs `@match` sense verificar-lo amb sBid.
