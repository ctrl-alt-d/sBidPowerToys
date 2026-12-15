import { OptionsBanner } from './OptionsBanner.js';
import { Acords } from './datasources/acords.js';
import { LlistaAcordsTest } from './componentsUI/LlistaAcordsTest.js';
import { Quaderns } from './datasources/quaderns.js';
import { Agenda } from './datasources/agenda.js';
import { DetallQuadern } from './componentsUI/DetallQuadern.js';
import { AgendaCalendari } from './componentsUI/AgendaCalendari.js';
import { LlistaQuaderns } from './datasources/llistaQuaderns.js';
import { Dashboard } from './componentsUI/Dashboard.js';

/**
 * Connecta els datasources, els components i la navegació de les eines.
 */
export class PowerToysController {
  constructor({ logger, document, optionsBanner, acordsDatasource, quadernsDatasource, agendaDatasource, informesDatasource = null, agendaCalendari, detallQuadern, llistaAcordsTest, dashboard } = {}) {
    this.logger = logger;
    this.document = document;
    this.acordsDatasource = acordsDatasource ?? new Acords({ document });
    this.quadernsDatasource = quadernsDatasource ?? new Quaderns({ document });
    this.agendaDatasource = agendaDatasource ?? new Agenda({ document });
    this.agendaCalendari = agendaCalendari ?? new AgendaCalendari({
      document, datasource: this.agendaDatasource, logger,
    });
    this.detallQuadern = detallQuadern ?? new DetallQuadern({
      document, datasource: this.quadernsDatasource, agendaCalendari: this.agendaCalendari, logger,
    });
    this.llistaAcordsTest = llistaAcordsTest ?? new LlistaAcordsTest({
      document,
      datasource: this.acordsDatasource,
      detallQuadern: this.detallQuadern,
      logger,
    });
    this.dashboard = dashboard ?? new Dashboard({
      document,
      datasource: new LlistaQuaderns({
        acordsDatasource: this.acordsDatasource,
        quadernsDatasource: this.quadernsDatasource,
      }),
      detallQuadern: this.detallQuadern,
      agenda: this.agendaDatasource,
      // Encara no hi ha datasource real d'informes mensuals: només s'injecta des del playground.
      informes: informesDatasource,
      logger,
    });
    this.optionsBanner = optionsBanner ?? new OptionsBanner({
      document,
      onDashboard: (container) => this.dashboard.render(container),
      onListAgreements: (container) => this.llistaAcordsTest.render(container),
    });
  }

  initialize() {
    this.optionsBanner.render();
    this.logger?.info('Userscript inicialitzat', {
      url: this.document?.location?.href,
    });
  }
}
