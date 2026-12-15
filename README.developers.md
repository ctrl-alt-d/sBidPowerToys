# sBid PowerToys · Guia per a desenvolupadors

Userscript de Tampermonkey per afegir millores d'interfície a sBid. Si només el
vols fer servir, vés al [README](README.md).

## Desenvolupament

Cal Node.js 22 o superior i pnpm.

```bash
pnpm install
pnpm test
pnpm run build
```

La compilació genera `dist/script.user.js`, que es pot instal·lar des de
Tampermonkey durant el desenvolupament.

### Playground

Pàgina falsa amb el mateix controlador del userscript i dades inventades
(`playground/`), per treballar la interfície sense sessió ni cap petició a
sBid.

```bash
pnpm run playground              # http://127.0.0.1:8123/
PORT=8200 pnpm run playground    # en un altre port
```

S'atura amb `Ctrl+C`. Cada recàrrega de la pàgina recompila el codi de
`src/`: no cal reiniciar-lo. Si surt `address already in use`, ja n'hi ha un
d'engegat o el port està ocupat: `lsof -i :8123` diu quin procés és.

Paràmetres de la URL:

- `?retard=1000`: latència en ms de cada consulta (per veure els estats de càrrega).
- `?error=quaderns|acords|agenda|informes`: fa fallar un datasource.
- `?obre=0`: no obre l'overlay en carregar.

## Estructura

- `src/`: codi font modular del userscript.
- `src/componentsUI/`: components de presentació amb dependències injectades.
- `src/datasources/`: consultes a sBid (vegeu [Datasources](#datasources)).
- `playground/`: pàgina de proves amb datasources falsos.
- `tests/`: proves Jest amb jsdom.
- `build/`: capçalera Tampermonkey, versió i configuració de compilació.
- `dist/`: userscript generat; no s'edita a mà.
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
amples: un calendari mensual navegable amb l’estat de cada dia
(`src/componentsUI/AgendaCalendari.js`). Els camps de la capçalera de sBid que no tenen lloc propi surten a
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

## Veure acords

El botó secundari «Veure acords» mostra tots els camps dels acords en una
taula (`src/componentsUI/LlistaAcordsTest.js`). No consulta res fins que
s’activa; tornar-lo a prémer, o «Actualitza els acords», en refresca les
dades i permet reintentar després d’un error.

## Datasources

Les classes de `src/datasources/` consulten sBid amb la sessió iniciada del
navegador i retornen dades, sense presentació. Només llegeixen, però les
cerques poden canviar els filtres que sBid manté a la sessió.

| Classe | Què retorna | On es fa servir |
| --- | --- | --- |
| `Acords` ([acords.md](src/datasources/acords.md)) | Acords del curs actual i dels adjacents. | «Veure acords» i `LlistaQuaderns` |
| `Quaderns` ([quaderns.md](src/datasources/quaderns.md)) | Fitxa d’un quadern: capçalera, hores, acords i qualificació. | Fitxa del quadern i `LlistaQuaderns` |
| `LlistaQuaderns` | Fitxes de tots els quaderns dels acords, sense repeticions. Combina els dos anteriors. | Dashboard |
| `Agenda` ([agenda.md](src/datasources/agenda.md)) | Dies de l’agenda d’un alumne, dies no informats i últim dia marcat. | Dashboard i fitxa del quadern |
| `InformesPeriodics` ([informesPeriodics.md](src/datasources/informesPeriodics.md)) | Informes mensuals de cada acord i el seu estat. | Dashboard |

El [README del directori](src/datasources/README.md) explica el patró comú i
com afegir-ne un de nou. Cada document detalla el contracte, les peticions i
els errors.
