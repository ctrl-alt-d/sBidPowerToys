/**
 * Centralitza els missatges de diagnòstic del userscript.
 */
export class PowerToysLogger {
  constructor({ debug = false } = {}) {
    this.debug = debug;
  }

  info(message, context) {
    if (!this.debug) {
      return;
    }

    console.info('[sBid PowerToys]', message, context ?? '');
  }

  error(message, error) {
    console.error('[sBid PowerToys]', message, error ?? '');
  }
}
