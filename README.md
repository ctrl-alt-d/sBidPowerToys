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

## Playground

`pnpm run playground` serveix a `http://127.0.0.1:8123/` una pàgina falsa amb
el mateix controlador del userscript i datasources falsos
(`playground/`). Totes les dades són inventades i no es fa cap petició a
sBid, de manera que es pot treballar la interfície sense sessió ni dades
reals. Cada recàrrega recompila el codi de `src/`.

Paràmetres de la URL: `?retard=300` (latència en ms de cada consulta),
`?error=quaderns|acords|agenda|informes` (fa fallar un datasource) i `?obre=0` (no
obre l'overlay en carregar). El port es canvia amb la variable `PORT`.

## Estructura

- `src/`: codi font modular del userscript.
- `src/componentsUI/`: components de presentació amb dependències injectades.
- `tests/`: proves Jest amb jsdom.
- `build/`: capçalera Tampermonkey i configuració de compilació.
- `doc/`: notes funcionals i documentació d'investigació de sBid.

La versió es defineix a `build/version.js`.

## Interfície

Els components utilitzen CSS propi amb classes prefixades amb
`sbid-powertoys-`. El userscript no depèn del Bootstrap ni dels estils que
carregui sBid: defineix el modal, els botons, les graelles, les taules, les
targetes i les barres de progrés. El mateix CSS adapta el dashboard i el detall
del quadern a pantalles estretes.

## Dashboard

En obrir sBidPowerToys es carrega directament el «Dashboard». La barra de
progrés mostra quants quaderns s’han carregat respecte del total. «Veure
acords» queda disponible com a acció secundària de la capçalera.
Mostra una taula per estudi i estat amb les columnes **Alumne**, **Dates i
incidències**, **Progrés** i **Dies no informats**. Les taules de l’estat
«Pendent» van primer, la resta d’estats al mig i «Qualificat» al final. La
capçalera de cada taula indica l’estudi i l’estat. Clicar el nom obre la fitxa
del quadern; «Torna a la llista de quaderns» recupera la llista i la posició
sense recarregar-la.

Cada taula s’ordena pel seu compte clicant les capçaleres «Alumne», «Progrés»
(percentatge d’hores informades) o «Dies no informats»; tornar a clicar la
capçalera activa n’inverteix el sentit. Els quaderns sense la dada queden
sempre al final. L’ordre de cada taula es conserva en actualitzar, i la navegació
anterior/següent de la fitxa segueix l’ordre visible.

«Dies no informats» compta els dies de l’agenda anteriors a avui que tenen
tasques i no estan marcats, dins del període dels acords de l’alumne (màxim
12 mesos enrere), i mostra a sota l’últim dia marcat. Els mesos amb
l’informe mensual realitzat es donen per informats i no es consulten; si
l’últim dia marcat pot ser en un d’aquests mesos, no es mostra.

«Dates i incidències» mostra tots els acords del quadern, estiguin en curs
o no: les dates i incidències de cadascun (amb l’estat si no és «En curs»)
i, a sota, un xip per cada informe periòdic (mensual) d’aquell acord
(`src/componentsUI/InformesMensuals.js`): mes (`11/26`), color i lletra
d’estat (R realitzat en verd, P pendent en gris, o en vermell si la data ja
ha passat, i «?» per a un estat desconegut) i un popup amb la data i el text
de sBid. Els informes surten del mòdul Tasques
(`src/datasources/informesPeriodics.js`) amb una sola consulta per càrrega,
i s’assignen a cada quadern pel codi de l’acord. Si la consulta falla, la
taula es mostra igualment i l’estat ho indica.

En pantalles estretes, cada fila del dashboard es transforma en una targeta
amb les etiquetes de camp visibles. La resta de taules mantenen desplaçament
horitzontal i la capçalera reorganitza les accions per aprofitar l’amplada.

La columna «Progrés» és una targeta (`src/componentsUI/BlocHores.js`): hores
informades sobre el total a realitzar (hores informades + hores restants per
informar) amb barra i percentatge, les xifres «Falten per informar» i
«Pendents de validar» (ressaltada amb ⚠️ quan el quadern té algun informe
periòdic amb la data passada que no està realitzat) i, en petit,
les hores curriculars i l’exempció. Si sBid no proporciona els comptadors
(com en un quadern qualificat), es mostra «—» sense inventar un progrés. El
detall dels acords separa les hores reals i estimades en dues columnes.

La fitxa del quadern té el nom de l’alumne com a títol, amb l’estat, l’estudi
i l’ID del quadern a sota. A continuació mostra la targeta d’hores (amb les
hores validades) i la taula d’acords, amb l’agenda al costat en pantalles
amples. Els camps de la capçalera de sBid que no tenen lloc propi surten a
«Altres dades del quadern», abans de la qualificació, les resolucions i els
reconeixements.

La llista inclou els quaderns dels acords del curs actual i dels cursos
adjacents que consulta el datasource existent. Cada ID apareix una sola
vegada encara que tingui diversos acords; es conserven els diferents
quaderns d’un mateix alumne i tots els estats. L’estudi, l’alumne i l’estat
es llegeixen de la fitxa del quadern, no de l’acord.

Les dades es consulten en obrir sBidPowerToys, en prémer «Dashboard» o
«Actualitza els quaderns».
Si falla una consulta, es mostra un error i es pot reintentar. Tancar i
reobrir l’overlay torna al Dashboard i n’actualitza les dades.

### Noms dels alumnes des de la consola

Amb el Dashboard carregat, `nomsAlumnes()` a la consola del navegador retorna
els noms dels alumnes tal com els mostra sBid, sense repeticions i ordenats.
Serveix per eliminar-los de les traces abans de compartir-les;
`copy(nomsAlumnes().join('\n'))` els copia al porta-retalls.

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

El botó secundari «Veure acords» de sBidPowerToys activa el component
`src/componentsUI/LlistaAcordsTest.js`. Mostra tots els camps en una taula
amb desplaçament, el nombre d’acords i els estats de càrrega, resultat buit
i error. «Actualitza els acords» torna a consultar el datasource i permet
reintentar després d’un error. La llista no fa la seva consulta addicional
fins que s’activa «Veure acords». Tornar a prémer l’opció del menú actualitza
les dades.

Les consultes comparteixen
la sessió del navegador i poden modificar l’estat de cerca mantingut per
sBid al servidor.
