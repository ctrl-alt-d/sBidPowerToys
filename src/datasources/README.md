# Context per a la IA: datasources de sBid

Aquest directori conté les classes que consulten sBid i transformen les
respostes en dades estructurades. El projecte és un userscript injectat a
la plataforma, sense backend propi. Un datasource retorna dades mitjançant
una promesa; la presentació i la interacció amb l’usuari corresponen a altres
classes.

La implementació de referència és [acords.js](./acords.js). Abans de
modificar-la, llegeix també [acords.md](./acords.md), que descriu el seu
contracte i les particularitats dels formularis d’acords.

[quaderns.js](./quaderns.js) consulta la fitxa inicial d'un quadern pel seu
ID intern. [quaderns.md](./quaderns.md) en documenta el contracte, el programa
opcional i els límits de la consulta.

[llistaQuaderns.js](./llistaQuaderns.js) exporta `LlistaQuaderns`, que rep
`acordsDatasource` i `quadernsDatasource` pel constructor. El mètode
`llistaQuaderns(onProgress)` retorna les fitxes dels quaderns presents als
acords del curs actual i dels adjacents: deduplica per ID, omet els acords
sense ID vàlid i aprofita el primer programa disponible per a cada quadern.
El callback opcional rep `{ carregats, total }` abans de la primera fitxa i
després de cadascuna. Consulta les fitxes seqüencialment, sense memòria cau
ni filtres per estat. Si falla una consulta, rebutja la promesa sense
retornar una llista parcial.

[agenda.js](./agenda.js) exporta `Agenda`, que consulta els dies de
l’agenda d’un alumne per a qualsevol mes (POST `diesMarcatsMesAjaxAlumne`)
i calcula el seu últim dia marcat i els dies no informats. [agenda.md](./agenda.md) documenta el
contracte i els estats de les cel·les. La fitxa del quadern mostra la
secció «Agenda» ([AgendaCalendari.js](../componentsUI/AgendaCalendari.js)),
un calendari de mes amb l’estat de cada dia, i el Dashboard mostra
els dies no informats i l’últim dia marcat a la columna «Dies no informats».

[informesPeriodics.js](./informesPeriodics.js) exporta `InformesPeriodics`,
que consulta amb `fetch` les tasques «Informes periòdics» del mòdul Tasques
(totes les pàgines) i en retorna la data, l'estat i el codi de l'acord.
[informesPeriodics.md](./informesPeriodics.md) en documenta la seqüència de
peticions i els estats. El Dashboard en mostra els xips a «Dates i
incidències».

[MemoriaCau.js](./MemoriaCau.js) exporta `MemoriaCau`, una cau genèrica a
`localStorage` amb TTL de 10 minuts que no és un datasource de sBid: embolcalla
consultes ja existents i desa llistes, acords i fitxes per ID.
[MemoriaCau.md](./MemoriaCau.md) en documenta el contracte, les claus i els
errors. L'estat de navegació persistent viu a
[EstatNavegacio.js](../EstatNavegacio.js).

## Investigar una operació abans d’implementar-la

Identifica la seqüència que fa sBid: pàgina inicial, formulari, camps,
funcions JavaScript de canvi de filtres, enviament i paginació. No dedueixis
una API només a partir dels camps visibles: el servidor pot dependre de
camps ocults i de l’estat de la sessió.

Les eines de [tools/src](../../tools/src/) poden servir de referència.
[captura.md](../../tools/src/captura.md) explica com observar les peticions
i documenta particularitats ja identificades. Contrasta qualsevol operació
nova amb el codi, els formularis o les captures disponibles; no inventis
endpoints ni noms de camps.

## Tècnica de l’iframe ocult

Quan la consulta depèn de scripts de la pàgina, un iframe ocult permet
carregar el formulari real i executar-los en el seu propi context. Comparteix
la sessió del navegador. Per llegir-ne el DOM i cridar-ne funcions, el
document carregat ha de ser accessible des del mateix origen.

La seqüència utilitzada pel datasource d’acords és:

1. Crear l’iframe amb el `document` injectat i preparar els listeners abans
   d’iniciar la navegació.
2. Carregar la pàgina de cerca, esperar `load` i comprovar que el formulari
   esperat existeix. Un `load` per si sol no garanteix una resposta vàlida.
3. Localitzar els controls en el document actual de l’iframe, establir els
   filtres i executar les funcions de sBid que actualitzen camps dependents.
4. Enviar el formulari natiu amb el mètode i l’acció observats, i amb
   `target="_self"` perquè l’enviament es resolgui dins de l’iframe.
5. Extreure les dades de la resposta i recórrer les pàgines seqüencialment,
   utilitzant el formulari nou de cada resposta.
6. Retirar l’iframe en un `finally` i eliminar listeners i temporitzadors
   tant en cas d’èxit com d’error.

La crida `iframe.contentWindow.HTMLFormElement.prototype.submit.call(form)`
evita que un control anomenat `submit` amagui el mètode. Aquest enviament
natiu no executa `onsubmit` ni la validació interactiva del navegador:
qualsevol lògica necessària s’ha d’identificar i executar explícitament.

`fetch` amb parseig d’HTML pot ser adequat quan es coneix completament el
protocol de consulta. No substitueix automàticament aquesta tècnica:
parsejar HTML no executa els scripts que preparen els camps del formulari.

## Contracte i arquitectura

Segueix les instruccions de l’[AGENTS.md del projecte](../../AGENTS.md):
una classe exportada per fitxer, JavaScript ES modules, dependències
injectades pel constructor i documentació en català. No utilitzis globals
per comunicar classes. Les funcions pròpies de sBid es consulten a la
finestra de l’iframe que conté el formulari corresponent.

Defineix el mètode de consulta, la forma del resultat, els tipus i el
significat dels camps absents. Retorna objectes de dades, sense nodes DOM
ni referències a l’iframe que es retirarà. Separa els mètodes d’extracció
i interpretació dels que naveguen o envien formularis per poder-los provar.

Estableix un temps màxim per navegació i propaga els errors amb context.
Si una consulta promet una col·lecció completa, no retornis silenciosament
un resultat parcial quan falla una pàgina. Documenta també si hi ha memòria
cau, deduplicació de registres o agrupació de crides simultànies.

Un iframe separa la navegació de la pantalla principal, però no aïlla la
sessió del servidor. Els filtres i la paginació poden compartir estat amb
altres consultes o amb accions manuals de l’usuari. Agrupar crides d’una
instància no coordina automàticament instàncies diferents.

## Proves i manteniment

En modificar lògica, afegeix o actualitza `tests/NomClasse.test.js` amb
Jest i jsdom. Comprova l’extracció de camps, resultats buits, filtres,
paginació, preservació dels camps ocults, errors i neteja de recursos.
Les navegacions i funcions de sBid es poden simular amb formularis DOM.

Executa `pnpm test` i, quan correspongui, `pnpm run build`. No editis
`dist/` manualment ni afegeixis dependències sense justificació.

Les proves simulades no validen la sessió real, les polítiques que permeten
carregar sBid en un iframe ni els scripts efectius del servidor. Distingeix
sempre entre comportament cobert pels tests i verificació al navegador.
Actualitza el document específic quan canviï el contracte del datasource.
