import { Agenda } from '../src/datasources/agenda.js';
import { acordsFalsos, informesFalsos, quadernsFalsos, respostaAgendaFalsa } from './dadesFalses.js';

/**
 * Datasources del playground: compleixen els contractes de `src/datasources`
 * amb dades inventades i sense fer cap petició de xarxa.
 *
 * - `retardMs`: latència simulada de cada consulta.
 * - `error`: `'quaderns'`, `'acords'`, `'agenda'` o `'informes'` fa fallar aquell datasource.
 */
export class DatasourcesFalsos {
  constructor({ document, retardMs = 120, error = null } = {}) {
    this.document = document;
    this.retardMs = retardMs;
    this.error = error;
    this.quaderns = quadernsFalsos();
  }

  espera() {
    return new Promise(resolve => this.document.defaultView.setTimeout(resolve, this.retardMs));
  }

  async falla(nom) {
    await this.espera();
    if (this.error === nom) throw new Error(`Error simulat del datasource «${nom}» (playground).`);
  }

  acords() {
    return {
      acordsActualsIAdjacents: async () => {
        await this.falla('acords');
        return acordsFalsos(this.quaderns);
      },
    };
  }

  quadernsDatasource() {
    return {
      consultaQuadern: async (quadern_id) => {
        await this.falla('quaderns');
        const quadern = this.quaderns.find(item => item.quadern_id === String(quadern_id));
        if (!quadern) throw new Error(`El quadern fals ${quadern_id} no existeix.`);
        const { diesSenseMarcar, ...fitxa } = quadern;
        return structuredClone(fitxa);
      },
    };
  }

  /** Informes mensuals inventats: encara no existeix el datasource real. */
  informes() {
    return {
      informesDelQuadern: async ({ quadern_id }) => {
        await this.falla('informes');
        return informesFalsos(this.quaderns.find(item => item.quadern_id === quadern_id));
      },
    };
  }

  /** L'`Agenda` real amb un `fetch` fals: es prova també el seu parseig. */
  agenda() {
    const fetch = async (url, { body }) => {
      await this.falla('agenda');
      const parametres = new URLSearchParams(body);
      const quadern = this.quaderns.find(item => item.alumne_id === parametres.get('entityAlumne'));
      const text = respostaAgendaFalsa(quadern?.diesSenseMarcar ?? null, parametres.get('dia').slice(0, 6));
      return { ok: true, status: 200, text: async () => text };
    };
    return new Agenda({ document: this.document, fetch });
  }
}
