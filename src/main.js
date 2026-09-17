import { PowerToysLogger } from './PowerToysLogger.js';
import { PowerToysBootstrap } from './PowerToysBootstrap.js';

/** Punt d'entrada del userscript. */
(function initializePowerToys() {
  'use strict';

  const logger = new PowerToysLogger();
  const bootstrap = new PowerToysBootstrap({ window, document, logger });
  bootstrap.initialize();
})();
