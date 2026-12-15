# Memòria cau de dades

[MemoriaCau.js](./MemoriaCau.js) exporta `MemoriaCau`, una cau genèrica a
`localStorage` amb caducitat de 10 minuts (`TTL_MS = 600000`) que fa servir
el controlador per evitar tornar a consultar sBid dins de la mateixa finestra
de temps.

```js
import { MemoriaCau, CLAU_DASHBOARD, clauQuadern, TTL_MS, PREFIX } from './MemoriaCau.js';

const cau = new MemoriaCau({
  emmagatzematge: window.localStorage, // opcional; per defecte, el del navegador
  usuari: 'anonim',                   // opcional; forma part de la clau
  ara: () => Date.now(),              // opcional; rellotge injectable
  ttlMs: TTL_MS,                      // opcional
});
const { dades, deCau, minuts } = await cau.obte('dashboard', () => consultar());
```

## Contracte

- `obte(clau, consulta, { forca = false })` retorna
  `{ dades, deCau, minuts }`. Si hi ha una entrada vàlida i no es força,
  retorna les dades desades sense cridar `consulta` (`deCau: true`). Si no,
  crida `consulta()`, desa el resultat i retorna `deCau: false` i `minuts: 0`.
  `minuts` és l'antiguitat arrodonida cap avall; amb dades fresques és `0`.
- Només es desen resultats correctes: si `consulta()` llança o rebutja, l'error
  es propaga i no queda res desat. Una llista buida és un resultat vàlid i es
  desa igualment.
- `forca: true` salta la lectura de la cau, executa `consulta` i sobreescriu
  l'entrada si la consulta va bé.
- `llegeix(clau)` retorna `{ dades, minuts }` o `null` sense consultar res. És
  el que fa servir la restauració de la navegació per saber si les dades hi són
  abans de pintar-les.
- `esborraTot()` elimina només les claus amb el prefix
  `sbid-powertoys:v1:` (també les de l'estat de navegació) i deixa intactes
  les claus de sBid del mateix origen.
- Constants exportades: `TTL_MS`, `PREFIX`, `CLAU_DASHBOARD`, `CLAU_ACORDS` i
  `clauQuadern(id)`.

## Claus i format

Cada clau lògica es desa a `sbid-powertoys:v1:<usuari>:<clau>`. Per defecte
l'usuari és `anonim`; la clau ja està preparada per rebre un identificador
d'usuari fiable quan estigui disponible a la pàgina de sBid. L'estat de
navegació fa servir `sbid-powertoys:v1:navegacio:<usuari>`.

El valor és JSON amb la forma `{ desat, dades }`, on `desat` és el
milisegon de l'última escriptura. Cada lectura fa `JSON.parse`, de manera que
qui rep les dades en té sempre una còpia independent.

## Caducitat i errors

- Una entrada caduca quan `ara - desat >= TTL_MS` (10 minuts exactes).
- Si el JSON és malmès, falta `desat` o `dades`, o `desat` és en una data
  futura (rellotge canviat), es tracta com a absent i s'esborra.
- Si `localStorage` no és disponible, la quota és plena o qualsevol operació
  d'emmagatzematge llança, la consulta es fa igualment sense cau i mai no es
  fa caure l'script.
- `esborraTot()` incrementa un comptador de generació intern: una consulta
  iniciada abans de l'esborrat retorna el seu resultat però no el desa
  després. Les consultes iniciades després tornen a desar normalment.

## Proves

[MemoriaCau.test.js](../../tests/MemoriaCau.test.js) cobreix la reutilització,
la caducitat amb rellotge injectat, `forca`, errors sense desar, llistes
buides, JSON malmès, dates futures, quota plena, emmagatzematge no disponible,
`esborraTot` amb claus alienes i consultes en curs invalidades per l'esborrat.
