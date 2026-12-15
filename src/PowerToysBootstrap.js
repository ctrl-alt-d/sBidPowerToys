import { PowerToysController } from './PowerToysController.js';

/**
 * Inicialitza el userscript només dins de la finestra principal de sBid.
 */
export class PowerToysBootstrap {
  constructor({ window, document, logger, controller } = {}) {
    this.window = window;
    this.document = document ?? window?.document;
    this.logger = logger;
    this.controller = controller ?? new PowerToysController({
      logger,
      document: this.document,
    });
  }

  isTopLevelWindow() {
    try {
      return this.window?.top === this.window;
    } catch {
      // Un iframe sense accés a la finestra pare no ha d'inicialitzar res.
      return false;
    }
  }

  initialize() {
    if (!this.isTopLevelWindow()) {
      this.logger?.info('Inicialització omesa dins d’un iframe');
      return false;
    }

    this.controller.initialize();
    this.window.sBidPowerToys = this.controller;
    // Drecera de consola: llista els noms per poder-los eliminar de les traces.
    this.window.nomsAlumnes = () => this.controller.nomsAlumnes();
    return true;
  }
}
