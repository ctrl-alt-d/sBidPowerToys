const GESTIO_ACORDS_URL = 'https://www.empresaiformacio.org/sBid/modules/GestioFuncioConveni';
const CERCA_ACORDS_URL = `${GESTIO_ACORDS_URL}?moduleaction=show&clearBackStack=true`;

/**
 * @typedef {Object} Acord
 * @property {string} codi
 * @property {string} curs Etiqueta visible del curs.
 * @property {string} estudi
 * @property {string} tipus
 * @property {string} estat
 * @property {string} data_inici Data tal com la mostra sBid.
 * @property {string} data_fi Data tal com la mostra sBid.
 * @property {string} alumne
 * @property {string|null} responsabilitat_ss Text de la cel·la entre alumne i
 * accions; `null` en el format dual de 8 cel·les, on les accions segueixen
 * directament l'alumne.
 * @property {string|null} codi_provisional
 * @property {string|null} programa
 * @property {string|null} quadern_id
 */

/** Consulta acords amb la sessió de sBid del document injectat. */
export class Acords {
  constructor({ document, timeoutMs = 30_000 } = {}) {
    this.document = document;
    this.timeoutMs = timeoutMs;
    this.consultaEnCurs = null;
  }

  /**
   * Replica llista_acords.py: curs actual, anterior i posterior disponibles,
   * en aquest ordre, amb totes les pàgines de cadascun.
   * Les crides simultànies a aquesta instància comparteixen la consulta.
   * @returns {Promise<Acord[]>}
   */
  acordsActualsIAdjacents() {
    if (!this.consultaEnCurs) {
      this.consultaEnCurs = this.consulta().finally(() => {
        this.consultaEnCurs = null;
      });
    }
    return this.consultaEnCurs;
  }

  async consulta() {
    if (!this.document?.body) {
      throw new Error('Cal un document de sBid carregat per consultar acords.');
    }
    // El formulari necessita els scripts de sBid per actualitzar les restriccions.
    const iframe = this.document.createElement('iframe');
    iframe.hidden = true;
    iframe.title = 'Consulta interna d’acords';
    try {
      await this.navega(iframe, () => {
        iframe.src = CERCA_ACORDS_URL;
        this.document.body.append(iframe);
      });
      const cursos = this.cursosAConsultar(iframe.contentDocument);
      const acords = [];
      for (const [index, curs] of cursos.entries()) {
        if (index > 0) {
          await this.navega(iframe, () => { iframe.src = CERCA_ACORDS_URL; });
        }
        await this.enviaCerca(iframe, 1, curs);
        const pagines = this.nombrePagines(iframe.contentDocument);
        acords.push(...this.extreuAcords(iframe.contentDocument, curs));
        for (let pagina = 2; pagina <= pagines; pagina += 1) {
          await this.enviaCerca(iframe, pagina);
          acords.push(...this.extreuAcords(iframe.contentDocument, curs));
        }
      }
      return acords;
    } finally {
      iframe.remove();
    }
  }

  /** Espera cada navegació i allibera els listeners fins i tot en cas d'error. */
  navega(iframe, inicia) {
    return new Promise((resolve, reject) => {
      const finestra = this.document.defaultView;
      const acaba = (error) => {
        finestra.clearTimeout(timer);
        iframe.removeEventListener('load', carregat);
        iframe.removeEventListener('error', fallit);
        if (error) reject(error);
        else resolve();
      };
      const carregat = () => {
        try {
          this.formulari(iframe.contentDocument);
          acaba();
        } catch (error) {
          acaba(error);
        }
      };
      const fallit = () => acaba(new Error('No s’ha pogut carregar la pàgina d’acords.'));
      const timer = finestra.setTimeout(() => {
        acaba(new Error('sBid no ha respost a la cerca d’acords.'));
      }, this.timeoutMs);
      iframe.addEventListener('load', carregat);
      iframe.addEventListener('error', fallit);
      try {
        inicia();
      } catch (error) {
        acaba(error);
      }
    });
  }

  formulari(document) {
    const form = document?.querySelector('form#workingForm');
    if (!form) {
      throw new Error('No s’ha trobat el formulari d’acords. Comprova la sessió de sBid.');
    }
    return form;
  }

  selectorCurs(document) {
    const selector = this.formulari(document).querySelector('select[name="curs"]');
    if (!selector) throw new Error('No s’ha trobat el selector de curs.');
    return selector;
  }

  cursosAConsultar(document) {
    const selector = this.selectorCurs(document);
    const actual = selector.value;
    if (!/^\d+$/.test(actual) || !Number.isSafeInteger(Number(actual))) {
      throw new Error('No s’ha pogut determinar el curs actual dels acords.');
    }
    const opcions = Array.from(selector.options);
    return [Number(actual), Number(actual) - 1, Number(actual) + 1]
      .map(any => opcions.find(opcio => opcio.value === String(any)))
      .filter(Boolean)
      .map(opcio => opcio.text.trim());
  }

  enviaCerca(iframe, pagina, curs = null) {
    return this.navega(iframe, () => {
      const form = this.formulari(iframe.contentDocument);
      const accio = form.querySelector('[name="moduleaction"]');
      const paginaCamp = form.querySelector('#query_page');
      if (!accio || !paginaCamp) {
        throw new Error('El formulari d’acords no conté els camps de cerca i paginació.');
      }
      form.action = GESTIO_ACORDS_URL;
      form.method = 'post';
      form.target = '_self';
      accio.value = 'consultaConveni';
      paginaCamp.value = pagina === 1 ? '' : String(pagina);
      if (curs !== null) {
        const selector = this.selectorCurs(iframe.contentDocument);
        const opcio = Array.from(selector.options).find(item => item.text.trim() === curs);
        if (!opcio?.value) throw new Error(`No s’ha trobat el curs ${curs} al formulari d’acords.`);
        selector.value = opcio.value;
        if (typeof iframe.contentWindow.canviarCurs === 'function') {
          iframe.contentWindow.canviarCurs();
        }
      }
      // La submissió nativa conserva tots els camps ocults i evita camps «submit».
      iframe.contentWindow.HTMLFormElement.prototype.submit.call(form);
    });
  }

  nombrePagines(document) {
    const atributs = Array.from(document.querySelectorAll('[onclick], [href]'))
      .flatMap(element => [element.getAttribute('onclick'), element.getAttribute('href')]);
    const text = [document.documentElement.outerHTML, ...atributs].join(' ');
    const pagines = Array.from(text.matchAll(/novaPag\(\s*(\d+)\s*\)/g), match => Number(match[1]));
    return Math.max(1, ...pagines);
  }

  /**
   * Atributs (onclick, href…) d'una cel·la i els seus descendents, units en
   * un sol text per cercar-hi les crides JavaScript de les accions.
   */
  atributsCella(cell) {
    return [cell, ...cell.querySelectorAll('*')]
      .flatMap(element => Array.from(element.attributes, atribut => atribut.value))
      .join(' ');
  }

  /**
   * Extreu els acords del primer `tbody`. Localitza la cel·la d'accions per les
   * crides `doVeureConveni(...)`, `doVeureQuadern(...)` o `doVeureQuadernVET(...)`
   * en els seus atributs, de manera que admet el format de 9 cel·les (amb
   * `responsabilitat_ss` a la cel·la 7 i accions a la 8) i el format dual de 8
   * cel·les (accions a la 7, sense `responsabilitat_ss`). Si cap cel·la no té
   * cap crida, aplica el format antic de 9 cel·les (accions a la 8) i omet les
   * files amb menys de 9 cel·les.
   * @returns {Acord[]}
   */
  extreuAcords(document, curs = '') {
    const files = document.querySelector('tbody')?.rows ?? [];
    const ACORDS_CERCA = /doVeure(?:Conveni|Quadern(?:VET)?)\s*\(/;
    const resultats = [];
    for (const fila of Array.from(files)) {
      const cells = Array.from(fila.cells);
      let accionsIndex = cells.findIndex(cell => ACORDS_CERCA.test(this.atributsCella(cell)));
      if (accionsIndex === -1) {
        if (cells.length < 9) continue;
        accionsIndex = 8;
      }
      // Calen les cel·les codi..alumne (0..6) abans de les accions o la responsabilitat.
      if (cells.length < 7 || accionsIndex < 7) continue;
      const text = cells.map(cell => cell.textContent.replace(/\s+/g, ' ').trim());
      const accions = this.atributsCella(cells[accionsIndex]);
      const conveni = accions.match(/doVeureConveni\(\s*['"]([^'"]*)['"]\s*,\s*['"]([^'"]*)['"]\s*,\s*['"]([^'"]*)['"]\s*\)/);
      const quadern = accions.match(/doVeureQuadern(?:VET)?\(\s*['"]([^'"]*)['"]/);
      const responsabilitat = text.slice(7, accionsIndex);
      resultats.push({
        codi: text[0],
        curs,
        estudi: text[1],
        tipus: text[2],
        estat: text[3],
        data_inici: text[4],
        data_fi: text[5],
        alumne: text[6],
        responsabilitat_ss: responsabilitat.length ? responsabilitat.join(' ') : null,
        codi_provisional: conveni ? conveni[2].trim() : null,
        programa: conveni ? conveni[3].trim() : null,
        quadern_id: quadern ? quadern[1].trim() : null,
      });
    }
    return resultats;
  }
}
