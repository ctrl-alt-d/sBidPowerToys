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
| `mes` | Mes mostrat al calendari, `YYYYMM`, o `null`. |
| `dia_seleccionat` | Valor del camp `diaMarcat`, `YYYYMMDDHHmmss`, o `null`. |
| `dies` | Dies del mes, ordenats: `{ data, dia, estat, classe }`. |
| `resum` | Recompte per estat: `{ marcat, tasques, festa, info, buit }`. |

`dies` surt de dues fonts, en aquest ordre:

1. Les cel·les `td[id^="cellDay"]` del document, si n'hi ha (el DOM ja
   renderitzat).
2. Si no n'hi ha —que és el cas de la resposta crua, perquè `calendar.js`
   crea les cel·les a client— els literals generats pel servidor
   `daysMonth[i] = 'N-Classe';` dins dels `<script>`, amb el mes d'`avuiAnyMes`
   per completar la data. La captura local de `Agenda.html` és el DOM després
   d'executar els scripts, no la resposta crua.

`estat` es dedueix de la classe (`classe` conserva el valor original):

- `marcat` → `AgCellSelected` (dia marcat a sBid).
- `tasques` → `AgCellData` (dia amb tasques; si un dia està marcat i té
  tasques, la classe `AgCellSelected` té prioritat i el dia queda com a
  `marcat`).
- `festa` → `AgCellFesta`; `info` → `AgCellInfo`; `buit` → la resta.

**Hipòtesi a verificar amb una sessió real:** que `AgCellSelected` signifiqui
«dia marcat per l'alumne» i `AgCellData` «dia amb tasques sense marcar». La
data de cada cel·la surt de l'`onclick` `moveAgenda('YYYY', 'MM', 'DD', ...)`;
si no hi és, es completa amb `avuiAnyMes` i pot ser `null` si falta el mes.

## Errors

Rebutja codis invàlids, errors HTTP, errors de xarxa i temps d'espera
exhaurit. Una resposta sense cel·les `cellDayN` (sigui quina sigui la taula
que les contingui) es rebutja amb el motiu: sessió caducada si hi ha un
formulari de login, o el codi de l'acord consultat; s'hi afegeix un resum
del títol, els avisos (`.alert`) i els marcs (iframe/frame) que contingui
la resposta. Si el calendari no s'hi troba, es escriu a la consola el text
complet de la resposta per poder-lo diagnosticar. No hi ha memòria cau ni
agrupació de crides.

## Per verificar i pendents

- Canviar de mes: `POST /sBid/modules/Agenda` amb
  `moduleaction=diesMarcatsMesAjaxAlumne&entityAlumne=...&dia=YYYYMMDD000000`
  (retorna una llista `dia-classe` separada per comes) i
  `moduleaction=tasquesDiaAjaxAlumne` per a les tasques d'un dia. Encara no
  s'utilitzen.
- D'on es pot obtenir `codi_conveni` i `codi_provisional` per acord a la fitxa
  del quadern (veure `quaderns.md`).
- Que la pàgina d'activitat correspongui sempre a l'acord demanat.

[Agenda.test.js](../../tests/Agenda.test.js) cobreix el protocol amb `fetch`
simulat i l'extracció amb jsdom. No substitueix la verificació amb una sessió
real de sBid.
