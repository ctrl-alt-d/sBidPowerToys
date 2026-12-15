# Datasource d'informes periòdics

[informesPeriodics.js](./informesPeriodics.js) exporta `InformesPeriodics`.
Consulta les tasques «Informes periòdics» (els informes mensuals de cada
acord) que sBid mostra al professorat al mòdul **Tasques**.

```js
import { InformesPeriodics } from './informesPeriodics.js';

const datasource = new InformesPeriodics({ document });
const informes = await datasource.informesPeriodics();
```

L'exemple assumeix el `document` de sBid amb sessió iniciada. El constructor
admet `fetch` per injectar el transport i `timeoutMs` (30 segons per
defecte) per a cada petició.

## Peticions

Seqüència observada a la captura `2026-12-15_141652-informes_periodics`,
sempre amb POST a `/sBid/modules/Tasques` i `application/x-www-form-urlencoded`:

1. `moduleaction=show` amb els filtres inicials (`estat=P`), com en obrir el
   mòdul des del menú.
2. `moduleaction=search&qid=&tipusTasques=1&data_desde=&data_fins=&estat=&professor=`:
   tipus 1 és «INFORMES PERIÒDICS» i `estat` buit vol dir «TOTES».
3. Una petició per pàgina (`novaPag(n)`): els camps ocults del formulari de
   la resposta anterior (`cod_notificacio_pk`, `tipusTasques`, `data_desde`,
   `data_fins`, `estat` i `professor`, que sBid omple amb l'ID del professor)
   amb `moduleaction=search` i `page=n`.

El nombre de pàgines és el valor més alt dels enllaços `novaPag(n)`. Només
llegeix: no obre l'informe (`ActivitatValoracioFct`) ni modifica res.

## Resultat

`informesPeriodics()` retorna `Promise<InformePeriodic[]>`, en l'ordre de
sBid (per data):

| Camp | Contingut |
| --- | --- |
| `data` | Data de la tasca, `YYYY-MM-DD`, o `null` si no és vàlida. |
| `mes` | Mes de la data, `YYYYMM`, o `null`. |
| `descripcio` | Text de sBid, p. ex. `Informe periòdic (Nom de l'alumne)`. |
| `estat` | `realitzat`, `pendent` o `desconegut`. |
| `text` | Estat original de sBid. |
| `codi_acord` | `codi_conveni` de l'acció «Visualitzar», o `null`. |
| `valoracio_id` | `conveni_valoracio_pk` de la mateixa acció, o `null`. |

`codi_acord` és el codi de l'acord: coincideix amb la primera part del
`document` dels acords d'un quadern (`2024277544 / FP1128550`). El Dashboard
el fa servir per assignar cada informe al seu quadern.

Estats observats a la captura: «Realitzada» (`realitzat`) i «Pendent per
part de l'alumne» (`pendent`; qualsevol text que comenci per «Pendent»).
La captura només conté les pàgines 1, 2, 3 i 9 de 9: si sBid té altres
estats, arriben com a `desconegut` amb el `text` original.

Les crides simultànies a una instància comparteixen la consulta. No hi ha
memòria cau ni reintents. Es rebutgen els errors HTTP i de xarxa, els temps
d'espera exhaurits, la pantalla de login i les respostes sense el formulari
de tasques (amb el text de `.alert-danger` si n'hi ha). Si falla una pàgina
no es retorna cap resultat parcial.

[InformesPeriodics.test.js](../../tests/InformesPeriodics.test.js) cobreix
el protocol amb `fetch` simulat i l'extracció amb jsdom. **No s'ha verificat
amb una sessió real**: en particular, que el POST `show` previ sigui
necessari i que la consulta en segon pla no alteri la pantalla de l'usuari.
