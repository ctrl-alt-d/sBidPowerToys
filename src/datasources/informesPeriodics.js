const TASQUES_URL = 'https://www.empresaiformacio.org/sBid/modules/Tasques';
const TIPUS_INFORMES_PERIODICS = '1';

/**
 * @typedef {Object} InformePeriodic
 * @property {string|null} data Data de la tasca (YYYY-MM-DD); null si no es pot interpretar.
 * @property {string|null} mes Mes de la tasca (YYYYMM); null si no hi ha data.
 * @property {string} descripcio Descripció de sBid (inclou el nom de l'alumne).
 * @property {'realitzat'|'pendent'|'desconegut'} estat Estat normalitzat.
 * @property {string} text Estat tal com el mostra sBid.
 * @property {string|null} codi_acord Codi de l'acord (`codi_conveni` de l'acció).
 * @property {string|null} valoracio_id `conveni_valoracio_pk` de l'acció.
 */

/**
 * Consulta les tasques «Informes periòdics» del professorat a sBid.
 *
 * Replica la cerca del mòdul Tasques (POST `show`, POST `search` amb
 * `tipusTasques=1` i tots els estats, i una petició per pàgina). Només
 * llegeix: no obre ni modifica cap informe.
 */
export class InformesPeriodics {
  constructor({ document, fetch = document?.defaultView?.fetch?.bind(document.defaultView), timeoutMs = 30_000 } = {}) {
    this.document = document;
    this.fetch = fetch;
    this.timeoutMs = timeoutMs;
    this.consultaEnCurs = null;
  }

  /**
   * Tots els informes periòdics, de totes les pàgines i en l'ordre de sBid.
   * Les crides simultànies a aquesta instància comparteixen la consulta; no
   * hi ha memòria cau. Si falla una pàgina no retorna cap resultat parcial.
   * @returns {Promise<InformePeriodic[]>}
   */
  informesPeriodics() {
    if (!this.consultaEnCurs) {
      this.consultaEnCurs = this.consulta().finally(() => {
        this.consultaEnCurs = null;
      });
    }
    return this.consultaEnCurs;
  }

  async consulta() {
    if (!this.document?.defaultView || typeof this.fetch !== 'function') {
      throw new Error('Cal un document de sBid carregat i fetch per consultar els informes periòdics.');
    }
    // Mateixa seqüència que la navegació manual: obrir el mòdul i cercar.
    await this.envia({
      moduleaction: 'show', avuiAnyMes: '', diaMarcat: '', notificacioTascaPk: '', cod_centre_treball_pk: '',
      tipusTasques: '', data_desde: '', data_fins: '', estat: 'P', professor: '',
    }, 'el mòdul de tasques');
    let pagina = await this.envia({
      moduleaction: 'search', qid: '', tipusTasques: TIPUS_INFORMES_PERIODICS,
      data_desde: '', data_fins: '', estat: '', professor: '',
    }, 'la pàgina 1');
    const informes = this.extreuInformes(pagina);
    const pagines = this.nombrePagines(pagina);
    for (let numero = 2; numero <= pagines; numero += 1) {
      // Cada pàgina s'envia amb els camps ocults del formulari de la resposta anterior.
      const camps = this.campsPaginacio(pagina);
      pagina = await this.envia({ ...camps, moduleaction: 'search', page: String(numero) }, `la pàgina ${numero}`);
      informes.push(...this.extreuInformes(pagina));
    }
    return informes;
  }

  /** POST al mòdul Tasques; retorna el document de la resposta. */
  async envia(camps, context) {
    const finestra = this.document.defaultView;
    const controller = new finestra.AbortController();
    const timer = finestra.setTimeout(() => controller.abort(), this.timeoutMs);
    try {
      const resposta = await this.fetch(TASQUES_URL, {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new finestra.URLSearchParams(camps).toString(),
        signal: controller.signal,
      });
      if (!resposta.ok) throw new Error(`sBid ha retornat HTTP ${resposta.status}.`);
      const document = new finestra.DOMParser().parseFromString(await resposta.text(), 'text/html');
      this.comprova(document);
      return document;
    } catch (error) {
      if (controller.signal.aborted) {
        throw new Error(`sBid no ha respost en consultar ${context} dels informes periòdics.`, { cause: error });
      }
      const detall = error?.message ?? String(error);
      throw new Error(`No s'ha pogut consultar ${context} dels informes periòdics: ${detall}`, { cause: error });
    } finally {
      finestra.clearTimeout(timer);
    }
  }

  /** Rebutja el login i les pantalles d'error, que poden arribar amb HTTP 200. */
  comprova(document) {
    if (document.querySelector('#loginForm')) throw new Error('La sessió de sBid ha caducat.');
    if (!document.querySelector('form#workingForm[action*="Tasques"]')) {
      const errors = [...new Set(Array.from(document.querySelectorAll('.alert-danger'), element => this.text(element)).filter(Boolean))];
      throw new Error(errors.length ? `sBid ha retornat: ${errors.join('; ')}` : "No s'ha rebut la pàgina de tasques.");
    }
  }

  text(element) {
    return (element?.textContent ?? '').replace(/\s+/g, ' ').trim();
  }

  /** Camps ocults del formulari de resultats (inclou `professor`, que omple sBid). */
  campsPaginacio(document) {
    const camps = {};
    for (const input of document.querySelectorAll('form#workingForm input[type="hidden"][name]')) {
      camps[input.getAttribute('name')] = input.getAttribute('value') ?? '';
    }
    return camps;
  }

  /** Pàgina més alta dels enllaços `novaPag(n)`; 1 si no hi ha paginació. */
  nombrePagines(document) {
    let pagines = 1;
    for (const enllac of document.querySelectorAll('.pagination a[href]')) {
      const match = /novaPag\((\d+)\)/.exec(enllac.getAttribute('href'));
      if (match) pagines = Math.max(pagines, Number(match[1]));
    }
    return pagines;
  }

  /** `30/09/2026` → `2026-09-30`; null si no és una data vàlida. */
  dataIso(text) {
    const match = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(text);
    if (!match) return null;
    const [, dia, mes, any] = match;
    const data = new Date(Number(any), Number(mes) - 1, Number(dia));
    return data.getMonth() === Number(mes) - 1 && data.getDate() === Number(dia) ? `${any}-${mes}-${dia}` : null;
  }

  /** Estats observats: «Realitzada» i «Pendent per part de l'alumne». */
  estat(text) {
    if (/^realitzad/i.test(text)) return 'realitzat';
    if (/^pendent/i.test(text)) return 'pendent';
    return 'desconegut';
  }

  /** @returns {InformePeriodic[]} */
  extreuInformes(document) {
    const informes = [];
    for (const fila of document.querySelectorAll('tr')) {
      const cells = Object.fromEntries(Array.from(fila.cells)
        .filter(cell => cell.tagName === 'TD').map(cell => [cell.getAttribute('data-title'), cell]));
      if (!cells.DATA || !cells.ESTAT) continue;
      const accions = Array.from(cells.ACCIONS?.querySelectorAll('*') ?? [])
        .flatMap(element => Array.from(element.attributes, atribut => atribut.value)).join(' ');
      const data = this.dataIso(this.text(cells.DATA));
      const descripcio = Object.entries(cells).find(([titol]) => /^DESCRIP/i.test(titol ?? ''))?.[1];
      const text = this.text(cells.ESTAT);
      informes.push({
        data,
        mes: data ? data.slice(0, 7).replace('-', '') : null,
        descripcio: this.text(descripcio),
        estat: this.estat(text),
        text,
        codi_acord: /[?&]codi_conveni=(\d+)/.exec(accions)?.[1] ?? null,
        valoracio_id: /[?&]conveni_valoracio_pk=(\d+)/.exec(accions)?.[1] ?? null,
      });
    }
    return informes;
  }
}
