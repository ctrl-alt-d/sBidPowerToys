# Datasource de quaderns

[quaderns.js](./quaderns.js) exporta `Quaderns`. El mètode
`consultaQuadern(quadern_id, programa = null)` adapta la consulta de
[dades-quadern.py](../../tools/src/dades-quadern.py) al userscript.

```js
import { Quaderns } from './quaderns.js';

const quaderns = new Quaderns({ document });
const quadern = await quaderns.consultaQuadern('1853659');
```

L'exemple assumeix un mòdul dins d'aquest directori i el `document` de sBid
amb sessió iniciada. El constructor admet `fetch` per injectar el transport
i `timeoutMs` (30 segons per defecte), que limita la petició i la lectura
de la resposta.

Cal l'ID intern de la columna **QUADERN**, no el codi de l'acord. No cal
indicar curs: un quadern pot contenir acords de diversos cursos. La consulta
fa un GET a `QuadernManagement?moduleaction=showQuadern&quadernId=...`
amb les credencials del mateix origen, sense navegar la pantalla principal.
La resposta inicial ja conté les dades; no cal executar scripts en un iframe.

Si la pàgina actual conté `doVeureQuadern('ID', 'programa')` per al quadern
sol·licitat, se n'afegeix el programa com a `newSystem`. També es pot indicar
explícitament amb `consultaQuadern('1853659', '547')`, que té prioritat.
Si no es coneix, s'omet `newSystem`. La traça de referència inclou aquest
paràmetre: cal verificar amb una sessió real si el servidor admet ometre'l
en cada context. El programa no és el curs.

## Resultat

Retorna `Promise<Quadern>`. Amplia la referència Python amb comptadors
numèrics i separa les hores reals i estimades dels acords:

| Camp | Contingut |
| --- | --- |
| `quadern_id` | ID consultat, com a cadena. |
| `programa` | Programa utilitzat o `null` si no es coneix. |
| `alumne_id` | Valor de `cod_alumne_pk` o `null` si falta. |
| `dades` | Objecte d'etiquetes i valors de la capçalera. |
| `hores_informades` | Hores informades, com a nombre o `null`. |
| `hores_validades` | Hores validades, com a nombre o `null`. |
| `hores_restants_per_informar` | Hores pendents d'informar, com a nombre o `null`. |
| `hores_restants_per_validar` | Hores informades pendents de validar, com a nombre o `null`. |
| `acords` | Array amb `curs`, `document`, `dates`, `estat`, `dades_reals`, `dades_estimades`, `accions`, `codi_conveni` i `codi_provisional`. |
| `qualificacio` | Objecte d'etiquetes i valors de la pestanya de qualificació. |
| `resolucions` | Text de la pestanya de resolucions. |
| `reconeixements` | Text de la pestanya de reconeixements. |

Conserva l'ordre dels acords i el text de dates i incidències. Les
accions són només textos; no s'executen. Els codis de l'acord
(`codi_conveni`, `codi_provisional`) es llegeixen de la fila amb aquesta
prioritat: enllaç `...?moduleaction=showActivitat&codi_conveni=...`,
crida `doVeureConveni('...', '...')` i, en últim lloc, el text
«codi / codi provisional» de la cel·la DOCUMENT. Si cap font els conté,
els camps són `null`. Cal verificar amb una sessió real quina font
apareix a la fitxa i que coincideixi amb el `codi_conveni` de l'agenda.
Omet scripts, estils, comentaris
i modals, i compacta els espais. Les pestanyes absents donen `{}` o `''`;
els acords absents donen `[]`. Un acord sense etiqueta de curs anterior
té `curs: ''`. No carrega contingut addicional de pestanyes AJAX.

Rebutja identificadors invàlids, errors HTTP, errors de xarxa, temps
d'espera exhaurits i respostes que no continguin la fitxa i els camps
`Estat Quadern`, `Alumne/a` i `Estudi`. També comprova que les declaracions
`var quadern = ...;`, si existeixen, coincideixin amb l'ID demanat.
Les pantalles d'error de sBid poden arribar amb HTTP 200: en aquest cas
inclou el text de `.alert-danger` si no hi ha el formulari esperat.

No hi ha memòria cau, agrupació de crides simultànies, reintents ni
deduplicació d'acords. Cada crida fa una petició independent i allibera el
temporitzador en acabar. Les consultes comparteixen la sessió del navegador.

[Quaderns.test.js](../../tests/Quaderns.test.js) cobreix el protocol amb
`fetch` simulat i l'extracció amb jsdom, inclosos comptadors, decimals,
zeros i hores absents. També s'ha comprovat l'extracció amb les captures
locals dels quaderns qualificat i no finalitzat. La captura d'error
`2026-09-18_094703-testquadern` es rebutja correctament. Aquestes
comprovacions no substitueixen la verificació amb una sessió real de sBid.

## Hores numèriques i progrés

La captura `2026-09-18_104517-quadern-no-finalitzat/bodies/00001.bin`
conté els quatre comptadors del quadern `2090297` a `#conveniTab`.
Les etiquetes van seguides d'un `div` amb un `span`, sense la classe
`.form-control-static`. S'extreuen de la resposta inicial, sense cap
petició addicional:

```json
{
  "hores_informades": 316,
  "hores_validades": 272,
  "hores_restants_per_informar": 199,
  "hores_restants_per_validar": 44
}
```

El Dashboard mostra una columna «Hores» amb les hores curriculars i
l'exempció de `dades`, i el total a realitzar calculat com
`hores_informades + hores_restants_per_informar` (`515`). No es torna a
descomptar l'exempció d'aquest total. Si falta algun dels dos comptadors,
el total es mostra com a «—».

La columna «Hores informades» mostra les hores pendents d'informar (`199 h`)
i una barra amb el percentatge `hores_informades / (hores_informades +
hores_restants_per_informar)` (`316/515`, un `61,36%`). La columna
«Hores pendents de validar» mostra només el nombre pendent (`44 h`),
sense barra. Aquest pendent correspon a les hores ja informades:
`44 = 316 - 272`, no `515 - 272`.
No es genera cap barra si falten dades, hi ha valors negatius o el total
és zero. Les hores zero es mostren com a `0 h`.

Els comptadors absents o invàlids són `null`, mai zero ni valors deduïts
dels acords o de l'estat. Això passa amb el quadern qualificat `1853659`
de `2026-09-18_092342-getquadern/bodies/00077.bin`: no hi ha comptadors.

Als acords, `hores_reals_estimades` se substitueix per `dades_reals` i
`dades_estimades`, amb unitat d'hores. Per exemple, `44h/204h` retorna
`dades_reals: 44, dades_estimades: 204`; `176h` retorna
`dades_reals: 176, dades_estimades: null`; `-` retorna tots dos a `null`.
Els zeros es conserven, s'admeten decimals amb punt o coma (`35,5h` es
converteix en `35.5`) i el format hores i minuts (`89h 15min` es converteix
en `89.25`; s'accepta també `89h15min` i `89 h 15 min`). Un valor només amb
minuts (`15min`) o incomplet (`89h 15`) és `null`. La capçalera `dades` conserva els textos originals.
