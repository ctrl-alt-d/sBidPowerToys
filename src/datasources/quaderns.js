const QUADERN_URL = 'https://www.empresaiformacio.org/sBid/modules/QuadernManagement';

/**
 * @typedef {Object} AcordQuadern
 * @property {string} curs
 * @property {string} document
 * @property {string} dates Inclou les incidències, amb el format original de sBid.
 * @property {string} estat
 * @property {number|null} dades_reals Hores reals; null si no consten.
 * @property {number|null} dades_estimades Hores estimades; null si no consten.
 * @property {string[]} accions Textos de les accions disponibles; no s'executen.
 * @property {string|null} codi_conveni Codi de conveni de l'acord, si consta a la fila.
 * @property {string|null} codi_provisional Codi provisional de l'acord, si consta a la fila.
 */

/**
 * @typedef {Object} Quadern
 * @property {string} quadern_id
 * @property {string|null} programa Programa utilitzat a la consulta, si es coneix.
 * @property {string|null} alumne_id
 * @property {Object<string, string>} dades Camps de la capçalera, per etiqueta visible.
 * @property {number|null} hores_informades
 * @property {number|null} hores_validades
 * @property {number|null} hores_restants_per_informar
 * @property {number|null} hores_restants_per_validar Pendents de validar entre les informades.
 * @property {AcordQuadern[]} acords Acords de tots els cursos presents a la fitxa.
 * @property {Object<string, string>} qualificacio
 * @property {string} resolucions
 * @property {string} reconeixements
 */

/** Consulta la fitxa inicial del quadern amb la sessió de sBid del navegador. */
export class Quaderns {
  constructor({ document, fetch = document?.defaultView?.fetch?.bind(document.defaultView), timeoutMs = 30_000 } = {}) {
    this.document = document;
    this.fetch = fetch;
    this.timeoutMs = timeoutMs;
  }

  /**
   * Consulta per ID intern (columna QUADERN, no CODI de l'acord), sense curs.
   * No carrega pestanyes AJAX ni comparteix o desa en memòria cau les consultes.
   * @param {string|number} quadern_id
   * @param {string|number|null} programa Opcional; correspon a newSystem.
   * @returns {Promise<Quadern>}
   */
  async consultaQuadern(quadern_id, programa = null) {
    quadern_id = this.identificador(quadern_id, 'quadern_id');
    programa = programa === null
      ? this.programaDelQuadern(quadern_id)
      : this.identificador(programa, 'programa');
    const finestra = this.document?.defaultView;
    if (!finestra || typeof this.fetch !== 'function') {
      throw new Error('Cal un document de sBid carregat i fetch per consultar un quadern.');
    }
    const url = new URL(QUADERN_URL);
    url.searchParams.set('moduleaction', 'showQuadern');
    url.searchParams.set('quadernId', quadern_id);
    if (programa !== null) url.searchParams.set('newSystem', programa);

    const controller = new finestra.AbortController();
    const timer = finestra.setTimeout(() => controller.abort(), this.timeoutMs);
    try {
      const resposta = await this.fetch(url.href, {
        credentials: 'same-origin',
        signal: controller.signal,
      });
      if (!resposta.ok) {
        throw new Error(`sBid ha retornat HTTP ${resposta.status} en consultar el quadern.`);
      }
      const html = await resposta.text();
      const document = new finestra.DOMParser().parseFromString(html, 'text/html');
      try {
        return this.extreuQuadern(document, quadern_id, programa);
      } catch (error) {
        if (programa !== null) throw error;
        throw new Error(`${error.message} Si cal el programa, indica'l com a segon argument (newSystem, no el curs).`, { cause: error });
      }
    } catch (error) {
      if (controller.signal.aborted) {
        throw new Error(`sBid no ha respost a la consulta del quadern ${quadern_id}.`, { cause: error });
      }
      throw new Error(`No s'ha pogut consultar quadernId=${quadern_id}: ${error.message}`, { cause: error });
    } finally {
      finestra.clearTimeout(timer);
    }
  }

  identificador(valor, nom) {
    if (typeof valor === 'number' && !Number.isSafeInteger(valor)) {
      throw new Error(`${nom} ha de ser un enter positiu segur o una cadena de dígits.`);
    }
    const id = String(valor).trim();
    if (!/^\d+$/.test(id) || /^0+$/.test(id)) {
      throw new Error(`${nom} ha de ser un enter positiu.`);
    }
    return id;
  }

  /** Busca el programa només en una acció del quadern demanat. */
  programaDelQuadern(quadern_id) {
    const elements = this.document?.querySelectorAll('[onclick], [href], script') ?? [];
    for (const element of elements) {
      const textos = [element.getAttribute('onclick'), element.getAttribute('href')];
      if (element.tagName === 'SCRIPT') textos.push(element.textContent);
      for (const text of textos) {
        for (const match of (text ?? '').matchAll(/\bdoVeureQuadern\(\s*['"](\d+)['"]\s*,\s*['"](\d+)['"]/g)) {
          if (match[1] === quadern_id) return this.identificador(match[2], 'programa');
        }
      }
    }
    return null;
  }

  /** Separa també els textos units per salts de línia o elements HTML. */
  text(element) {
    if (!element) return '';
    if (element.nodeType === 3) return element.textContent.replace(/\s+/g, ' ').trim();
    if (![1, 9, 11].includes(element.nodeType)) return '';
    return Array.from(element.childNodes, node => this.text(node)).join(' ').replace(/\s+/g, ' ').trim();
  }

  camps(element) {
    const camps = [];
    for (const label of element?.querySelectorAll('label') ?? []) {
      const valor = label.nextElementSibling;
      const estatic = valor?.matches('.form-control-static, .form-control-plaintext')
        ? valor
        : valor?.querySelector('.form-control-static, .form-control-plaintext');
      // La interfície nova usa text pla, i alguns camps només contenen un span.
      const contingut = estatic ?? valor;
      if (contingut) camps.push([this.text(label).replace(/:+$/, ''), this.text(contingut)]);
    }
    return Object.fromEntries(camps);
  }

  /**
   * Converteix hores decimals amb punt o coma (`35,5h`) o hores i minuts
   * (`89h 15min` → 89,25); les dades absents o invàlides són null.
   */
  hores(valor) {
    const match = /^([+-]?\d+(?:[.,]\d+)?)\s*(?:h\s*(\d+)\s*min)?\s*h?$/i.exec((valor ?? '').trim());
    if (!match) return null;
    const hores = Number(match[1].replace(',', '.'));
    if (!Number.isFinite(hores)) return null;
    return hores + (match[2] === undefined ? 0 : Number(match[2]) / 60);
  }

  /** Els comptadors de la pestanya d'acords no tenen .form-control-static. */
  comptadorsHores(element) {
    const valors = new Map(Array.from(element?.querySelectorAll('label') ?? [], label => [
      this.text(label).replace(/:+$/, '').trim(), this.text(label.nextElementSibling),
    ]));
    return Object.fromEntries([
      ['hores_informades', 'Hores informades'],
      ['hores_validades', 'Hores validades'],
      ['hores_restants_per_informar', 'Hores restants per informar'],
      ['hores_restants_per_validar', 'Hores restants per validar'],
    ].map(([camp, etiqueta]) => [camp, this.hores(valors.get(etiqueta))]));
  }

  /**
   * Codis de l'acord a la seva fila: enllaços `showActivitat`, crides
   * `doVeureConveni` o, com a últim recurs, el text «codi / codi provisional»
   * del document. Retorna `null` en els dos camps si no es pot determinar.
   * @param {Element} fila Fila `tr` de l'acord a la taula de convenis.
   * @param {string} documentAcord Text de la cel·la DOCUMENT.
   * @returns {{codi_conveni: string|null, codi_provisional: string|null}}
   */
  codisAcord(fila, documentAcord) {
    const atributs = Array.from(fila.querySelectorAll('*'))
      .flatMap(element => Array.from(element.attributes, atribut => atribut.value)).join(' ');
    const href = /codi_conveni=(\d+)[^"'<>\s]*codi_conveni_provisional=([^\s&"'#]+)/.exec(atributs);
    const crida = /doVeureConveni\(\s*['"](\d+)['"]\s*,\s*['"]([^'"]+)['"]/.exec(atributs);
    const text = /^(\d+)\s*\/\s*(\S+)$/.exec(documentAcord);
    const conveni = href ?? crida ?? text;
    return {
      codi_conveni: conveni?.[1] ?? null,
      codi_provisional: conveni?.[2] ?? null,
    };
  }

  /** Extreu dades sense modificar el document rebut ni executar els seus scripts. */
  extreuQuadern(document, quadern_id, programa = null) {
    quadern_id = this.identificador(quadern_id, 'quadern_id');
    const ids = Array.from(document.querySelectorAll('script'))
      .flatMap(script => Array.from(script.textContent.matchAll(/\bvar\s+quadern\s*=\s*(\d+)\s*;/g), match => match[1]));
    const copia = document.cloneNode(true);
    copia.querySelectorAll('script, style, noscript, .modal').forEach(element => element.remove());
    const form = copia.querySelector('form#workingForm[action*="QuadernManagement"]');
    if (!form) {
      const errors = [...new Set(Array.from(copia.querySelectorAll('.alert-danger'), element => this.text(element)).filter(Boolean))];
      const detall = errors.length ? `sBid ha retornat: ${errors.join('; ')}` : "No s'ha rebut la fitxa del quadern.";
      throw new Error(`${detall} S'ha consultat quadernId=${quadern_id}. Cal l'ID intern del quadern (columna QUADERN de llista acords), no el codi de l'acord (columna CODI). Comprova també la sessió de sBid.`);
    }
    if (ids.some(id => id !== quadern_id)) throw new Error('La resposta correspon a un altre quadern.');

    const alumne_id = copia.querySelector('input[name="cod_alumne_pk"]')?.getAttribute('value') ?? null;
    const sections = new Map(Array.from(copia.querySelectorAll('.tab-pane'), element => [element.id, element]));
    form.querySelectorAll('.tab-pane').forEach(element => element.remove());
    const dades = this.camps(form);
    if (!['Estat Quadern', 'Alumne/a', 'Estudi'].every(nom => dades[nom])) {
      throw new Error('La resposta no conté les dades principals del quadern.');
    }

    const acords = [];
    let curs = '';
    for (const element of sections.get('conveniTab')?.querySelectorAll('.label-info, tr') ?? []) {
      if (element.matches('.label-info') && /^\d{4}\/\d{4}$/.test(this.text(element))) {
        curs = this.text(element);
      }
      if (element.tagName !== 'TR') continue;
      const cells = Object.fromEntries(Array.from(element.cells)
        .filter(cell => cell.tagName === 'TD').map(cell => [cell.getAttribute('data-title'), cell]));
      if (!['DOCUMENT', 'DATES', 'ESTAT', 'REALS/ESTIMADES'].every(nom => cells[nom])) continue;
      const hores = this.text(cells['REALS/ESTIMADES']).split('/');
      const documentAcord = this.text(cells.DOCUMENT.querySelector('a') ?? cells.DOCUMENT);
      acords.push({
        curs,
        document: documentAcord,
        dates: this.text(cells.DATES),
        estat: this.text(cells.ESTAT),
        dades_reals: hores.length <= 2 ? this.hores(hores[0]) : null,
        dades_estimades: hores.length === 2 ? this.hores(hores[1]) : null,
        ...this.codisAcord(element, documentAcord),
        accions: Array.from(cells.ACCIONS?.querySelectorAll('button, a') ?? [], accio => this.text(accio)).filter(Boolean),
      });
    }
    return {
      quadern_id, programa, alumne_id, dades, acords,
      ...this.comptadorsHores(sections.get('conveniTab')),
      qualificacio: this.camps(sections.get('qualificacioTab')),
      resolucions: this.text(sections.get('resolucioTab')),
      reconeixements: this.text(sections.get('reconocimientoTab')),
    };
  }
}
