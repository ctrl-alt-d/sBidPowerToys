# Context per a la IA: datasource d’acords

[acords.js](./acords.js) exporta la classe `Acords` i replica la consulta
de [llista-acords.py](../../tools/src/llista-acords.py). El patró general
del datasource està explicat al [README d’aquest directori](./README.md).
La classe no renderitza UI. El controlador la injecta al component
[`LlistaAcordsTest`](../componentsUI/LlistaAcordsTest.js), que la consulta
quan s’activa «Veure acords» o es prem el botó d’actualització.

## Ús i resultat

```js
import { Acords } from './acords.js';

const datasource = new Acords({ document, timeoutMs: 30_000 });
const acords = await datasource.acordsActualsIAdjacents();
```

L’exemple assumeix un mòdul dins d’aquest directori i el `document` d’una
pàgina de sBid amb sessió iniciada, `body` i `defaultView` disponibles.
`timeoutMs` és opcional i limita cada navegació, no la consulta completa.

El mètode retorna `Promise<Acord[]>`. Conserva els noms de camps del Python:

| Camp | Tipus | Origen o significat |
| --- | --- | --- |
| `codi` | `string` | Text de la primera cel·la de la fila. |
| `curs` | `string` | Etiqueta visible del curs consultat, com `2026/2027`. |
| `estudi` | `string` | Text de la segona cel·la. |
| `tipus` | `string` | Text de la tercera cel·la. |
| `estat` | `string` | Text de la quarta cel·la. |
| `data_inici` | `string` | Cinquena cel·la, amb el format de data original. |
| `data_fi` | `string` | Sisena cel·la, amb el format de data original. |
| `alumne` | `string` | Text de la setena cel·la. |
| `responsabilitat_ss` | `string \| null` | Text de la cel·la entre `alumne` i accions (vuitena cel·la en el format de 9 cel·les). És `null` en la resposta dual de 8 cel·les, on les accions segueixen directament `alumne`. |
| `codi_provisional` | `string \| null` | Segon argument de `doVeureConveni(...)`. |
| `programa` | `string \| null` | Tercer argument de `doVeureConveni(...)`. |
| `quadern_id` | `string \| null` | Primer argument de `doVeureQuadern(...)` o `doVeureQuadernVET(...)`. |

Els identificadors provenen dels atributs dels elements de la cel·la
d’accions. Aquesta es localitza cercant les crides `doVeureConveni(...)`,
`doVeureQuadern(...)` o `doVeureQuadernVET(...)` en els atributs de cada
cel·la, de manera que s’admeten tant el format de 9 cel·les (responsabilitat SS
a la cel·la 7 i accions a la 8) com la resposta dual de 8 cel·les (accions a la
7, sense responsabilitat SS, que queda `null`). Si cap cel·la no té cap crida,
s’assumeix el format antic de 9 cel·les i s’ometen les files amb menys de nou
cel·les; les files sense cel·la d’accions (com «Sense resultats») també
s’ometen. Si no es troba la crida corresponent, el camp és
`null`; un argument buit continua sent una cadena buida. Els textos
s’extreuen amb `textContent`, es compacten els espais i es retallen els
extrems. No es converteixen les dates ni s’avalua el JavaScript dels botons.

## Selecció de cursos

El curs actual és el seleccionat al primer formulari de cerca, no el
calculat amb la data del sistema. `cursosAConsultar()` exigeix un valor
intern numèric enter segur i cerca les opcions corresponents a aquest
valor, el valor menys un i el valor més un, en aquest ordre. Omet els
adjacents inexistents: no els substitueix per altres cursos disponibles.

Per tant, l’operació inclou també el curs posterior si existeix, igual que
la referència Python. Els valors inicials `2026` o `72026` segueixen la
mateixa regla numèrica. Aquest comportament depèn de la codificació actual
de les opcions de sBid.

Es conserven les etiquetes visibles dels cursos. En reobrir el formulari,
es torna a localitzar cada curs per la seva etiqueta i se’n recupera el
valor intern actual: `2025/2026` pot tenir valor `2025` o `72025` segons
la modalitat. No reutilitzis el valor intern llegit en una càrrega anterior.

## Seqüència de consulta

La base és `https://www.empresaiformacio.org/sBid/modules/GestioFuncioConveni`.
`consulta()` crea un iframe ocult i carrega aquesta URL amb
`?moduleaction=show&clearBackStack=true` per obtenir `form#workingForm`.

Per a cada curs, `enviaCerca()` prepara un `POST` a la URL base, fixa
`target="_self"`, posa `moduleaction=consultaConveni` i deixa `query_page`
buit per a la primera pàgina. Selecciona el valor intern recuperat per
etiqueta i crida `iframe.contentWindow.canviarCurs()` si la funció existeix.

Segons el context de l’eina Python, `canviarCurs()` actualitza
`specialWhereAlumne`, `specialWhereEmpresa` i `helped_restriction`.
Canviar només el selector pot deixar restriccions incoherents. La
implementació actual no falla si la funció és absent, però propaga un
error si la funció existeix i la seva execució falla. A continuació envia
el formulari natiu, conservant els altres controls i camps ocults.

La resposta té un formulari de paginació que pot no incloure `curs`.
`nombrePagines()` obté el màxim número de les crides `novaPag(n)`, o `1`
si no en troba. Inspecciona l’HTML i els atributs `onclick` i `href`
descodificats pel DOM. El nombre de pàgines es calcula una vegada per curs,
a partir de la primera resposta.

Les pàgines següents s’envien amb `query_page` igual a `2`, `3`, etc.,
utilitzant el formulari de la resposta anterior. En aquesta fase no es
busca el selector de curs ni es crida `canviarCurs()`. Abans de passar al
curs següent, es torna a obrir la pàgina inicial de cerca.

`extreuAcords()` llegeix només el primer `tbody` del document i localitza la
cel·la d’accions per les crides JavaScript dels atributs (vegeu més amunt); si
no en troba cap, aplica el format de nou cel·les i omet files amb menys de nou
cel·les. Si no hi ha `tbody`, retorna un array buit.
La col·lecció final conserva l’ordre de cursos, pàgines i files, sense
ordenació addicional ni eliminació de duplicats.

## Errors, recursos i concurrència

`navega()` registra els listeners abans de navegar i comprova el formulari
després de `load`. Rebutja la promesa quan falta el formulari, falla la
càrrega, s’esgota el temps o l’acció que inicia la navegació llança un error.
La consulta també falla si falten controls necessaris, el curs seleccionat
és invàlid o desapareix una etiqueta de curs en reobrir el formulari.

Una pantalla d’inici de sessió sense `workingForm` es tracta com a error,
però no hi ha detecció específica de totes les possibles pantalles d’error
de sBid. Un document amb el formulari esperat però sense taula pot donar
un resultat buit. Cal tenir-ho present si canvia l’HTML del servidor.

No es retornen resultats parcials en cas d’error ni hi ha reintents
automàtics. Els listeners i temporitzadors es netegen després de cada
navegació, i l’iframe es retira al `finally` de la consulta.

`acordsActualsIAdjacents()` guarda la promesa a `consultaEnCurs`: les crides
simultànies a la mateixa instància comparteixen aquesta promesa. S’allibera
en acabar, tant amb èxit com amb error. La crida següent fa una consulta
nova; no hi ha memòria cau ni coordinació entre instàncies diferents.
L’iframe comparteix la sessió i pot modificar l’estat de cerca del servidor.

## Proves i punts pendents de verificar

[Acords.test.js](../../tests/Acords.test.js) cobreix l’extracció, els
identificadors opcionals, la selecció de cursos, el canvi de valors interns,
la paginació, la preservació de restriccions i altres camps, les crides
simultànies, els errors i la neteja de recursos. Fa servir formularis DOM
amb navegacions i scripts de sBid simulats.

La implementació inicial ha superat els tests i el build, però encara no
s’ha validat amb una sessió real de sBid. Aquesta validació ha de comprovar
la càrrega dins de l’iframe, l’execució real de `canviarCurs()`, els
formularis rebuts i la correspondència amb els resultats de la consulta
manual. Consulta també [el context de captura](../../tools/src/captura.md)
si cal comparar les peticions.
