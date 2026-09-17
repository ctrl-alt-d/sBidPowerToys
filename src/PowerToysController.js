import { OptionsBanner } from './OptionsBanner.js';
import { Acords } from './datasources/acords.js';
import { LlistaAcordsTest } from './componentsUI/LlistaAcordsTest.js';

/**
 * Connecta els datasources, els components i la navegació de les eines.
 */
export class PowerToysController {
  constructor({ logger, document, optionsBanner, acordsDatasource, llistaAcordsTest } = {}) {
    this.logger = logger;
    this.document = document;
    this.acordsDatasource = acordsDatasource ?? new Acords({ document });
    this.llistaAcordsTest = llistaAcordsTest ?? new LlistaAcordsTest({
      document,
      datasource: this.acordsDatasource,
      logger,
    });
    this.optionsBanner = optionsBanner ?? new OptionsBanner({
      document,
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
