# sBid PowerToys

Userscript de Tampermonkey per afegir millores d'interfície a sBid.

## Desenvolupament

Cal Node.js 22 o superior i pnpm.

```bash
pnpm install
pnpm test
pnpm run build
```

La compilació genera `dist/script.user.js`, que es pot instal·lar des de
Tampermonkey durant el desenvolupament.

## Estructura

- `src/`: codi font modular del userscript.
- `src/componentsUI/`: components de presentació amb dependències injectades.
- `tests/`: proves Jest amb jsdom.
- `build/`: capçalera Tampermonkey i configuració de compilació.
- `doc/`: notes funcionals i documentació d'investigació de sBid.

La versió es defineix a `build/version.js`.

## Datasource d’acords

`src/datasources/acords.js` exporta la classe `Acords`. Es fa servir des
d’un document de sBid amb la sessió iniciada:

```js
import { Acords } from './datasources/acords.js';

const datasource = new Acords({ document });
const acords = await datasource.acordsActualsIAdjacents();
```

Retorna un array d’objectes amb els mateixos camps que `llista-acords.py`:
`codi`, `curs`, `estudi`, `tipus`, `estat`, `data_inici`, `data_fi`, `alumne`,
`responsabilitat_ss`, `codi_provisional`, `programa` i `quadern_id`.
Els valors són text i els identificadors opcionals absents són `null`.
`curs` és l’etiqueta visible; les dates conserven el format de sBid.

Com la referència Python, consulta el curs seleccionat al formulari inicial,
l’anterior i el posterior si existeixen, amb totes les pàgines de cada curs.
Utilitza un iframe ocult temporal per executar `canviarCurs()` i conservar
els camps ocults de sBid. Retira l’iframe en acabar, també en cas d’error.
Les crides simultànies a la mateixa instància comparteixen la consulta;
una crida posterior torna a consultar sBid. El límit per navegació és de
30 segons, configurable amb `timeoutMs` al constructor. Els errors rebutgen
la promesa, sense retornar resultats parcials.

El botó «Llista acords (test)» de sBidPowerToys activa el component
`src/componentsUI/LlistaAcordsTest.js`. Mostra tots els camps en una taula
amb desplaçament, el nombre d’acords i els estats de càrrega, resultat buit
i error. «Actualitza els acords» torna a consultar el datasource i permet
reintentar després d’un error. No es consulta fins que s’activa la llista;
tancar i reobrir l’overlay conserva el resultat. Tornar a prémer l’opció
del menú actualitza les dades.

Les consultes comparteixen
la sessió del navegador i poden modificar l’estat de cerca mantingut per
sBid al servidor.
