# Datasource d'agenda

[agenda.js](./agenda.js) exporta `Agenda`. Consulta els dies de l'agenda
d'un alumne a sBid per saber quins dies ha marcat i quin és l'últim dia.

```js
import { Agenda } from './agenda.js';

const agenda = new Agenda({ document });
const ultim = await agenda.ultimDiaMarcat('2412239'); // '2026-11-18' | null
const resum = await agenda.resumDies('2412239', { des: '2026-09-14', fins: '2027-05-28' }); // { ultim, ultimDesconegut, noInformats }
const mes = await agenda.consultaMes('2412239', '202611'); // { mes, dies, resum }
```

L'exemple assumeix el `document` de sBid amb sessió iniciada. El constructor
admet `fetch` per injectar el transport, `timeoutMs` (30 segons per defecte)
i `limitMesos` (12, límit del recorregut enrere).

## Petició

POST a `/sBid/modules/Agenda` amb cos
`moduleaction=diesMarcatsMesAjaxAlumne&entityAlumne=...&dia=YYYYMM01000000`
(`dia` = primer dia del mes), `Content-Type: application/x-www-form-urlencoded`
i les credencials del mateix origen. `entity_alumne` ha de ser una cadena de
dígits i `mes` un `YYYYMM` amb mes entre 01 i 12; la resta es rebutja abans
de fer la petició. Només llegeix: no marca dies ni canvia cap estat a sBid.

Format de resposta verificat amb una sessió real (2026-12-14, novembre de
2026): llista separada per comes de `dia-classe` (p. ex.
`6-AgCellInfo,17-AgCellBaixa,...`), amb espais i salts de línia per davant.
Una resposta buida vol dir «cap dia» i no és error; una resposta HTML
(p. ex. `<head>`, sessió caducada) o sense cap entrada vàlida es rebutja
amb el seu motiu.

## Resultat

`consultaMes` retorna `Promise<MesAgenda>`:

| Camp | Contingut |
| --- | --- |
| `mes` | Mes consultat, `YYYYMM`. |
| `dies` | Dies pintats per sBid, ordenats: `{ data, dia, estat, classe }`. |
| `resum` | Recompte per estat: `{ marcat, tasques, festa, info, baixa, buit }`. |

`data` és ISO (`YYYY-MM-DD`). `estat` es dedueix de la classe (`classe`
conserva el valor original de sBid):

- `info` → **dia marcat** (confirmat per l'usuari el 2026-12-14: és el
  senyal de «marcat» que busquem).
- `tasques` → dia amb tasques sense marcar (`AgCellData`).
- `festa` → `AgCellFesta`; `baixa` → `AgCellBaixa` (absència, verificada
  amb la resposta de novembre); `marcat` → `AgCellSelected` (selecció del
  calendari de sBid, significat no confirmat); `buit` → la resta.

Si un dia apareix amb diverses classes, `AgCellSelected` té prioritat, igual
que al calendari real de sBid. Els dies que sBid no torna no apareixen a
`dies` (no se'ls assigna cap estat), i els dies fora de l'1..diesDelMes del
mes consultat (p. ex. un31 en un mes de30 dies) es descarten encara que
vinguin a la resposta.

## Dies no informats

`resumDies(entity_alumne, { des, fins, mesosOmesos })` retorna
`{ ultim, ultimDesconegut, noInformats }`: l'últim dia `info` trobat (o
`null`) i quants dies `tasques` hi ha anteriors a avui. Recorre mesos enrere
amb consultes seqüencials, des del mes de `fins` (o l'actual, si és
anterior) fins al de `des`, sense passar de `limitMesos` mesos. Sense `des`,
s'atura al primer mes consultat sense cap dia `info` ni `tasques`. Sense
entitat, no fa cap petició.

`mesosOmesos` és un `Set` de mesos `YYYYMM` que no es consulten i compten
com a informats. Si se n'omet algun abans de trobar cap dia `info`,
`ultimDesconegut` és cert i `ultim` és `null`.

El Dashboard el fa servir per a la columna «Dies no informats»: `des` i
`fins` són la data més antiga i la més nova dels acords de l'alumne, i
`mesosOmesos` els mesos amb tots els seus informes periòdics realitzats.

## Últim dia marcat

`ultimDiaMarcat(entity_alumne)` recorre mesos enrere des del mes actual
fins a trobar un dia `info` o arribar a `limitMesos` consultes (seqüencials).
Retorna la data ISO del dia `info` més gran del primer mes que en té, o
`null`. Sense entitat, no fa cap petició.

Navegació de mesos: `mesActual()` (mes en curs), `mesAnterior(mes)` i
`mesSeguent(mes)` calculen el mes veí en format YYYYMM (travessen gener i
desembre). `mesAnterior` i `mesSeguent` validen l'entrada i llancen error
si el mes no té el format YYYYMM amb mes entre01 i12. El component [AgendaCalendari](../componentsUI/AgendaCalendari.js)
—la secció «Agenda» de la fitxa del quadern— fa servir `consultaMes`,
`ultimDiaMarcat` i aquests mètodes per pintar el calendari i navegar.

## Errors

Rebutja entitat o mes invàlids, manca de `document`/`fetch`, errors HTTP,
errors de xarxa, temps d'espera exhaurit, respostes amb sessió caducada
(HTML) i respostes sense entrades vàlides. No hi ha memòria cau ni
agrupació de crides: cada consulta és una petició independent.

## Per verificar i pendents

- El significat d'`AgCellSelected` (estat `marcat`): selecció del calendari
  de sBid o alguna altra cosa. `info` (dia marcat) i `baixa` (absència) ja
  estan confirmats.
- `moduleaction=tasquesDiaAjaxAlumne` (tasques d'un dia concret): encara no
  s'utilitza.
- Fins on deixa navegar sBid (`shiftAgenda`) i si `diesMarcatsMesAjaxAlumne`
  admet mesos futurs.

[Agenda.test.js](../../tests/Agenda.test.js) cobreix el protocol amb `fetch`
simulat. No substitueix la verificació amb una sessió real de sBid.
