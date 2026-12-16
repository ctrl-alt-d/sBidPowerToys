import { PowerToysLogger } from '../src/PowerToysLogger.js';
import { PowerToysController } from '../src/PowerToysController.js';
import { MemoriaCau, PREFIX, TTL_MS } from '../src/datasources/MemoriaCau.js';
import { DatasourcesFalsos } from './DatasourcesFalsos.js';

/**
 * Punt d'entrada del playground: el mateix controlador del userscript amb
 * datasources falsos injectats. Paràmetres de la URL:
 * `?retard=300` (ms per consulta), `?error=quaderns|acords|agenda|informes`,
 * `?obre=0` (no obre l'overlay en carregar) i
 * `?cau=0|caducada|malmesa` (desactiva la cau o la fa caducar/malmetre).
 */
(function initializePlayground() {
  'use strict';

  const parametres = new URLSearchParams(window.location.search);
  const cau = parametres.get('cau');
  ajustaCau(cau);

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
    ...(cau === '0' ? { memoriaCau: new MemoriaCau({ emmagatzematge: null }) } : {}),
  });
  controller.initialize();
  window.sBidPowerToys = controller;
  window.nomsAlumnes = () => controller.nomsAlumnes();
  if (parametres.get('obre') !== '0') controller.optionsBanner.openOverlay();

  /** Fa caducar o malmet les entrades desades per provar la tornada al Dashboard. */
  function ajustaCau(mode) {
    if (mode !== 'caducada' && mode !== 'malmesa') return;
    let claus = [];
    try {
      for (let index = 0; index < window.localStorage.length; index += 1) {
        const clau = window.localStorage.key(index);
        if (typeof clau === 'string' && clau.startsWith(PREFIX)) claus.push(clau);
      }
    } catch {
      return;
    }
    for (const clau of claus) {
      try {
        if (mode === 'malmesa') {
          window.localStorage.setItem(clau, '{malmesa');
          continue;
        }
        const entrada = JSON.parse(window.localStorage.getItem(clau));
        if (entrada && typeof entrada === 'object') {
          entrada.desat = Date.now() - TTL_MS - 1;
          window.localStorage.setItem(clau, JSON.stringify(entrada));
        }
      } catch {
        // Si una entrada ja és malmesa, es deixa com està.
      }
    }
  }
})();
