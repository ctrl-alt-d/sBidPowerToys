# Datasource d'agenda

[agenda.js](./agenda.js) exporta `Agenda`. Consulta la pàgina d'activitat
(agenda) d'un acord i n'extreu el calendari del mes mostrat, per calcular després
quins dies l'alumne no ha marcat.

```js
import { Agenda } from './agenda.js';

const agenda = new Agenda({ document });
const dades = await agenda.consultaAgenda('2026187915', 'FP1358521');
```

L'exemple assumeix el `document` de sBid amb sessió iniciada. El constructor
admet `fetch` per injectar el transport i `timeoutMs` (30 segons per defecte).

## Petició

GET a `Fct?moduleaction=showActivitat&codi_conveni=...&codi_conveni_provisional=...`
amb les credencials del mateix origen, sense navegar la pantalla principal.
`codi_conveni` ha de ser una cadena de dígits i `codi_provisional` no buit;
la resta es rebutja abans de fer la petició.

La resposta és l'HTML de la pàgina de l'agenda; es parseja amb `DOMParser` i
no s'executen els seus scripts.

## Resultat

Retorna `Promise<AgendaAcord>`:

| Camp | Contingut |
| --- | --- |
| `codi_conveni`, `codi_provisional` | Cods consultats. |
| `entity_alumne` | Entitat de l'alumne (`entityAlumne=...` dels scripts de la pàgina) o `null`. |
| `mes` | Mes del calendari, `YYYYMM`: el valor d'`avuiAnyMes` si és un mes vàlid; si l'input ve buit (que és com arriba a la resposta crua), el mes actual. |
| `dia_seleccionat` | Valor del camp `diaMarcat`, `YYYYMMDDHHmmss`, o `null` (ve buit a la resposta crua). |
| `dies` | Dies del mes, ordenats: `{ data, dia, estat, classe }`. |
| `resum` | Recompte per estat: `{ marcat, tasques, festa, info, baixa, buit }`. |
| `mes_anterior` | `{ mes, dies, resum }` del primer mes consultat quan el mes actual no té cap dia `info`; `null` si no s'ha consultat cap. |
| `ultim_dia_marcat` | Data (`YYYY-MM-DD`) de l'últim dia marcat trobat, o `null` si no n'hi ha cap dins del límit. |

`dies` surt de dues fonts, en aquest ordre:

1. Les cel·les `td[id^="cellDay"]` del document, si n'hi ha (el DOM ja
   renderitzat).
2. Si no n'hi ha —que és el cas de la resposta crua, perquè `calendar.js`
   crea les cel·les a client— els literals generats pel servidor
   `daysMonth[i] = 'N-Classe';` dins dels `<script>`. La captura local de
   `Agenda.html` és el DOM després d'executar els scripts, no la resposta crua.

El mes de les dates surt d'`avuiAnyMes` si té un valor `YYYYMM`; a la resposta
cruda l'input ve buit, així que es fa servir el mes actual, que és el que
mostra l'agenda de sBid (`_initAgenda` de `agenda_alumne.js` inicialitza
`selectedDate = new Date()`).

`estat` es dedueix de la classe (`classe` conserva el valor original):

- `marcat` → `AgCellSelected` (dia marcat a sBid).
- `tasques` → `AgCellData` (dia amb tasques; si un dia està marcat i té
  tasques, la classe `AgCellSelected` té prioritat i el dia queda com a
  `marcat`).
- `festa` → `AgCellFesta`; `info` → `AgCellInfo`; `baixa` → `AgCellBaixa`;
  `buit` → la resta.

**Hipòtesi a verificar amb una sessió real:** que `AgCellSelected` signifiqui
«dia marcat per l'alumne», `AgCellData` «dia amb tasques sense marcar» i
`AgCellBaixa` una absència (el nom coincideix amb `createAbsenciaAjax`).
La data de cada cel·la surt de l'`onclick` `moveAgenda('YYYY', 'MM', 'DD', ...)`;
si no hi és, es completa amb el mes.

## Mesos enrere i últim dia marcat

**Senyal de marca:** estat `info` (`AgCellInfo`) — confirmat per l'usuari
el 2026-12-14. `AgCellData` = dia amb tasques sense marcar, `AgCellBaixa` =
absència.

Quan el mes consultat **no té cap dia `info`** (`diesInicial` sense `info`)
i es coneix `entity_alumne`, es recorren mesos enrere amb

```
POST /sBid/modules/Agenda
moduleaction=diesMarcatsMesAjaxAlumne&entityAlumne=...&dia=YYYYMM01000000
```

(`dia` = primer dia del mes) fins a trobar un mes amb dies `info` o arribar
a `limitMesos` (12 per defecte, configurable al constructor). Les consultes
són seqüencials. El **primer** mes consultat queda a `mes_anterior`
(`{ mes, dies, resum }`); si no es consulta cap, el camp és `null`.

`ultim_dia_marcat` és el dia `info` més gran del primer mes que en té
(la llista ja ve ordenada per dia). `ultimDiaMarcat(entity_alumne)` permet
obtenir-ho directament amb l'entitat de l'alumne, sense consultar la pàgina
de l'agenda: comença pel mes actual i només fa POST.

Navegació de mesos: `mesActual()` (mes en curs), `mesAnterior(mes)` i
`mesSeguent(mes)` calculen el mes veí en format YYYYMM (travessen gener i
desembre). El component [AgendaCalendari](../componentsUI/AgendaCalendari.js)
—la secció «Agenda» de la fitxa del quadern— fa servir `consultaMes`,
`ultimDiaMarcat` i aquests mètodes per pintar el calendari i navegar.

Format verificat amb una sessió real (2026-12-14, novembre de 2026): llista
separada per comes de `dia-classe` (p. ex. `6-AgCellInfo,17-AgCellBaixa,...`),
amb espais i salts de línia per davant. Una resposta buida vol dir «cap dia»
i no és error; una resposta HTML (p. ex. `<head>`, sessió caducada) o sense
cap entrada vàlida es rebutja amb el seu motiu.

## Errors

Rebutja codis invàlids, errors HTTP, errors de xarxa i temps d'espera
exhaurit. Una resposta sense cel·les `cellDayN` (sigui quina sigui la taula
que les contingui) es rebutja amb el motiu: sessió caducada si hi ha un
formulari de login, o el codi de l'acord consultat; s'hi afegeix un resum
del títol, els avisos (`.alert`) i els marcs (iframe/frame) que contingui
la resposta. Si el calendari no s'hi troba, s'escriu a la consola el text
complet de la resposta per poder-lo diagnosticar. No hi ha memòria cau ni
agrupació de crides.

## Per verificar i pendents

- **Per al Dashboard:** confirmar que `cod_alumne_pk` de la fitxa del quadern
  (`alumne_id`) és el mateix que `entityAlumne` de l'agenda. Si ho és, el
  Dashboard pot cridar `ultimDiaMarcat(alumne_id)` sense consultar la pàgina
  de l'agenda (que pesa ~74 KB per acord).
- El significat exacte de cada estat (`info`, `tasques`, `marcat`, `baixa`)
  i si `diesMarcatsMesAjaxAlumne` del mes actual torna el mateix que els
  literals `daysMonth`.
- `moduleaction=tasquesDiaAjaxAlumne` (tasques d'un dia concret): encara no
  s'utilitza.
- D'on es pot obtenir `codi_conveni` i `codi_provisional` per acord a la fitxa
  del quadern (veure `quaderns.md`).
- Que la pàgina d'activitat correspongui sempre a l'acord demanat.

[Agenda.test.js](../../tests/Agenda.test.js) cobreix el protocol amb `fetch`
simulat i l'extracció amb jsdom. No substitueix la verificació amb una sessió
real de sBid.
