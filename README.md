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

## Interfície

Els components reutilitzen el Bootstrap 5 que carrega sBid per als modals,
botons, graelles, taules, targetes i barres de progrés. El userscript no inclou
una còpia pròpia de Bootstrap; el CSS específic es limita al posicionament de
la botonera i de l’overlay.

## Dashboard

«Dashboard» és la primera opció del menú, seguida de «Llista acords (test)».
Mostra una taula per estat i estudi amb les columnes **Alumne**, **Hores** i
**Hores informades**, ordenada alfabèticament pel nom de l’alumne. Les taules
de l’estat «Pendent» van primer, la resta d’estats al mig i «Qualificat» al
final. La capçalera de cada taula indica l’estudi i l’estat. Clicar el nom obre la fitxa del
quadern; «Torna a la llista de quaderns» recupera la llista i la posició sense
recarregar-la.

La columna «Hores» mostra les hores curriculars, l'exempció i el total a
realitzar (hores informades + hores restants per informar), així com les hores
pendents de validar, amb un avís ⚠️ quan superen les 40 h. «Hores informades»
mostra les hores informades i les pendents d'informar amb la mateixa mida de
lletra, i una barra amb el percentatge d'hores informades sobre aquest total.
Si sBid no proporciona els comptadors (com en la captura d'un quadern
qualificat), es mostra «—» sense inventar un progrés. El detall dels acords
separa les hores reals i estimades en dues columnes.

La llista inclou els quaderns dels acords del curs actual i dels cursos
adjacents que consulta el datasource existent. Cada ID apareix una sola
vegada encara que tingui diversos acords; es conserven els diferents
quaderns d’un mateix alumne i tots els estats. L’estudi, l’alumne i l’estat
es llegeixen de la fitxa del quadern, no de l’acord.

Les dades es consulten en prémer «Dashboard» o «Actualitza els quaderns».
Si falla una consulta, es mostra un error i es pot reintentar. Tancar i
reobrir l’overlay conserva la vista.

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
