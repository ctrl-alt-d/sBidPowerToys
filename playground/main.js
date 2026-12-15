import { PowerToysLogger } from '../src/PowerToysLogger.js';
import { PowerToysController } from '../src/PowerToysController.js';
import { DatasourcesFalsos } from './DatasourcesFalsos.js';

/**
 * Punt d'entrada del playground: el mateix controlador del userscript amb
 * datasources falsos injectats. Paràmetres de la URL:
 * `?retard=300` (ms per consulta), `?error=quaderns|acords|agenda|informes` i
 * `?obre=0` (no obre l'overlay en carregar).
 */
(function initializePlayground() {
  'use strict';

  const parametres = new URLSearchParams(window.location.search);
  const falsos = new DatasourcesFalsos({
    document,
    retardMs: Number(parametres.get('retard') ?? 120),
    error: parametres.get('error'),
  });
  const controller = new PowerToysController({
    logger: new PowerToysLogger(),
    document,
    acordsDatasource: falsos.acords(),
    quadernsDatasource: falsos.quadernsDatasource(),
    agendaDatasource: falsos.agenda(),
    informesDatasource: falsos.informes(),
  });
  controller.initialize();
  window.sBidPowerToys = controller;
  window.nomsAlumnes = () => controller.nomsAlumnes();
  if (parametres.get('obre') !== '0') controller.optionsBanner.openOverlay();
})();
