const AGENDA_URL = 'https://www.empresaiformacio.org/sBid/modules/Fct';
const AGENDA_AJAX_URL = 'https://www.empresaiformacio.org/sBid/modules/Agenda';

/**
 * @typedef {Object} DiaAgenda
 * @property {string} data Data en format ISO (YYYY-MM-DD).
 * @property {number} dia Dia del mes.
 * @property {'marcat'|'tasques'|'festa'|'info'|'baixa'|'buit'} estat Estat deduït de la classe de la cel·la.
 * @property {string} classe Classe original de sBid.
 */

/**
 * @typedef {Object} MesAgenda
 * @property {string} mes Any i mes (YYYYMM).
 * @property {DiaAgenda[]} dies Dies tornats per sBid, ordenats per dia.
 * @property {Object<string, number>} resum Recompte de dies per estat.
 */

/**
 * @typedef {Object} AgendaAcord
 * @property {string} codi_conveni Codi de conveni consultat.
 * @property {string} codi_provisional Codi provisional consultat.
 * @property {string|null} entity_alumne Entitat de l'alumne a sBid, si consta a la pàgina.
 * @property {string} mes Mes del calendari (YYYYMM): el valor d'`avuiAnyMes` si
 *   n'hi ha, sinó el mes actual (l'agenda de sBid s'obre al mes d'avui).
 * @property {string|null} dia_seleccionat Dia marcat al calendari, amb el format de sBid (YYYYMMDDHHmmss).
 * @property {DiaAgenda[]} dies Dies del mes mostrat, ordenats per dia.
 * @property {Object<string, number>} resum Recompte de dies per estat.
 * @property {MesAgenda|null} mes_anterior Primer mes consultat quan el mes
 *   actual no té cap dia `info`; `null` si no s'ha consultat cap.
 * @property {string|null} ultim_dia_marcat Data (YYYY-MM-DD) de l'últim dia
 *   marcat (estat `info`) trobat recorrent mesos enrere, o `null`.
 */

/**
 * Consulta l'agenda (pàgina d'activitat) d'un acord amb la sessió de sBid.
 *
 * Llegeix la pàgina `showActivitat`, n'extreu el calendari del mes mostrat
 * i, si el mes no té cap dia `info`, recorre mesos enrere (màxim `limitMesos`)
 * fins a trobar-ne o arribar al límit. No canvia de mes ni marca dies.
 */
export class Agenda {
  constructor({ document, fetch = document?.defaultView?.fetch?.bind(document.defaultView), timeoutMs = 30_000, limitMesos = 12 } = {}) {
    this.document = document;
    this.fetch = fetch;
    this.timeoutMs = timeoutMs;
    this.limitMesos = limitMesos;
  }

  /**
   * @param {string|number} codi_conveni Codi de conveni de l'acord (només dígits).
   * @param {string} codi_provisional Codi provisional de l'acord (p. ex. FP1358521).
   * @returns {Promise<AgendaAcord>}
   */
  async consultaAgenda(codi_conveni, codi_provisional) {
    codi_conveni = this.codiConveni(codi_conveni);
    codi_provisional = this.codiProvisional(codi_provisional);
    const finestra = this.document?.defaultView;
    if (!finestra || typeof this.fetch !== 'function') {
      throw new Error('Cal un document de sBid carregat i fetch per consultar l’agenda.');
    }
    const url = new URL(AGENDA_URL);
    url.searchParams.set('moduleaction', 'showActivitat');
    url.searchParams.set('codi_conveni', codi_conveni);
    url.searchParams.set('codi_conveni_provisional', codi_provisional);

    let dades;
    const controller = new finestra.AbortController();
    const timer = finestra.setTimeout(() => controller.abort(), this.timeoutMs);
    try {
      const resposta = await this.fetch(url.href, {
        credentials: 'same-origin',
        signal: controller.signal,
      });
      if (!resposta.ok) {
        throw new Error(`sBid ha retornat HTTP ${resposta.status} en consultar l’agenda.`);
      }
      const html = await resposta.text();
      const document = new finestra.DOMParser().parseFromString(html, 'text/html');
      try {
        dades = this.extreuAgenda(document, { codi_conveni, codi_provisional });
      } catch (error) {
        // Diagnòstic de prova: permet veure la resposta real a la consola.
        console.log(`[sBid PowerToys] Resposta de l’agenda ${codi_conveni} (${html.length} caràcters):`, html);
        throw error;
      }
    } catch (error) {
      if (controller.signal.aborted) {
        throw new Error(`sBid no ha respost a la consulta de l’agenda ${codi_conveni}.`, { cause: error });
      }
      throw new Error(`No s’ha pogut consultar l’agenda codi_conveni=${codi_conveni}: ${error.message}`, { cause: error });
    } finally {
      finestra.clearTimeout(timer);
    }

    // Sense dies «info», es recorren mesos enrere fins a trobar-ne o arribar
    // al límit; el primer mes consultat queda a `mes_anterior`.
    const { mesConsultat, ultim } = await this.recorreMesosEndarrere(
      dades.entity_alumne, dades.mes, dades.dies,
    );
    dades.mes_anterior = mesConsultat;
    dades.ultim_dia_marcat = ultim;
    return dades;
  }

  /**
   * Recorre mesos enrere des de `mesInicial` mentre no hi hagi cap dia
   * `info`, fins a `limitMesos` consultes. Amb la pàgina ja es tenen els
   * dies del mes inicial (`diesInicial`); sense ells —consulta directa—
   * es consulta primer el mes inicial mateix.
   * @returns {Promise<{mesConsultat: MesAgenda|null, ultim: string|null}>}
   */
  async recorreMesosEndarrere(entity_alumne, mesInicial, diesInicial) {
    let mesCursor = mesInicial;
    let mesConsultat = null;
    let ultim = this.maximInfo(diesInicial);
    let consultats = 0;
    if (!ultim && !diesInicial.length && entity_alumne) {
      mesConsultat = await this.consultaMes(entity_alumne, mesCursor);
      consultats += 1;
      ultim = this.maximInfo(mesConsultat.dies);
    }
    while (!ultim && entity_alumne && consultats < this.limitMesos) {
      mesCursor = this.mesAnterior(mesCursor);
      const mesDades = await this.consultaMes(entity_alumne, mesCursor);
      consultats += 1;
      mesConsultat ??= mesDades;
      ultim = this.maximInfo(mesDades.dies);
    }
    return { mesConsultat, ultim };
  }

  /**
   * Últim dia marcat (estat `info`) d'un alumne recorrent mesos enrere des
   * del mes actual, sense consultar la pàgina de l'agenda.
   * @returns {Promise<string|null>} Data ISO o `null`.
   */
  async ultimDiaMarcat(entity_alumne) {
    const { ultim } = await this.recorreMesosEndarrere(String(entity_alumne ?? '').trim(), this.mesActual(), []);
    return ultim;
  }

  /** Data (ISO) de l'últim dia amb estat `info` (marcat) d'una llista ordenada, o null. */
  maximInfo(dies) {
    const infos = dies.filter(dia => dia.estat === 'info');
    return infos.length ? infos[infos.length - 1].data : null;
  }

  /**
   * Dies pintats d'un mes concret amb el POST `diesMarcatsMesAjaxAlumne`
   * (`dia` = primer dia del mes, YYYYMMDDHHmmss). Format de resposta
   * verificat: llista `dia-classe,...` separada per comes.
   * @returns {Promise<MesAgenda>}
   */
  async consultaMes(entity_alumne, mes) {
    const dia = `${mes}01000000`;
    const finestra = this.document?.defaultView;
    const controller = new finestra.AbortController();
    const timer = finestra.setTimeout(() => controller.abort(), this.timeoutMs);
    try {
      const resposta = await this.fetch(AGENDA_AJAX_URL, {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: `moduleaction=diesMarcatsMesAjaxAlumne&entityAlumne=${entity_alumne}&dia=${dia}`,
        signal: controller.signal,
      });
      if (!resposta.ok) {
        throw new Error(`sBid ha retornat HTTP ${resposta.status} en consultar el mes ${mes}.`);
      }
      const text = await resposta.text();
      if (/<head/i.test(text)) {
        throw new Error('La sessió de sBid ha caducat.');
      }
      const dies = this.diesDeResposta(text, mes);
      if (!dies.length && text.replace(/\s/g, '')) {
        throw new Error(`Resposta inesperada en consultar el mes ${mes}: ${text.trim().slice(0, 120)}`);
      }
      dies.sort((a, b) => a.dia - b.dia);
      return { mes, dies, resum: this.comptaResum(dies) };
    } catch (error) {
      if (controller.signal.aborted) {
        throw new Error(`sBid no ha respost a la consulta del mes ${mes}.`, { cause: error });
      }
      throw new Error(`No s’ha pogut consultar el mes ${mes}: ${error.message}`, { cause: error });
    } finally {
      finestra.clearTimeout(timer);
    }
  }

  /** Mes anterior d'un mes YYYYMM (gener → desembre de l'any anterior). */
  mesAnterior(mes) {
    const any = Number(mes.slice(0, 4));
    const numero = Number(mes.slice(4, 6));
    if (numero === 1) return `${any - 1}12`;
    return `${any}${String(numero - 1).padStart(2, '0')}`;
  }

  /** Mes següent d'un mes YYYYMM (desembre → gener de l'any següent). */
  mesSeguent(mes) {
    const any = Number(mes.slice(0, 4));
    const numero = Number(mes.slice(4, 6));
    if (numero === 12) return `${any + 1}01`;
    return `${any}${String(numero + 1).padStart(2, '0')}`;
  }

  /**
   * Mes actual (YYYYMM). L'agenda de sBid sempre s'obre al mes d'avui
   * (`_initAgenda` de `agenda_alumne.js` fa `selectedDate = new Date()`),
   * i a la resposta crua l'input `avuiAnyMes` ve buit.
   */
  mesActual() {
    const ara = new Date();
    return `${ara.getFullYear()}${String(ara.getMonth() + 1).padStart(2, '0')}`;
  }

  /** Dies d'una resposta `dia-classe,...` del POST d'agenda. */
  diesDeResposta(text, mes) {
    const dies = new Map();
    for (const fragment of String(text).replace(/\s/g, '').split(',').filter(Boolean)) {
      const match = /^(\d+)-(AgCell\w+)$/.exec(fragment);
      if (!match) continue;
      const dia = Number(match[1]);
      const classe = match[2];
      const anterior = dies.get(dia);
      // Si un dia apareix amb diverses classes, `AgCellSelected` té prioritat.
      if (!anterior || classe === 'AgCellSelected') {
        dies.set(dia, this.diaDeClasse(dia, classe, mes));
      }
    }
    return [...dies.values()];
  }

  /** Objecte dia a partir del número i la classe de sBid. */
  diaDeClasse(dia, classe, mes) {
    return { data: this.dataIso(mes, dia), dia, estat: this.estatCel(classe), classe };
  }

  /** Recompte de dies per estat. */
  comptaResum(dies) {
    const resum = { marcat: 0, tasques: 0, festa: 0, info: 0, baixa: 0, buit: 0 };
    for (const dia of dies) resum[dia.estat] += 1;
    return resum;
  }

  codiConveni(valor) {
    const codi = String(valor ?? '').trim();
    if (!/^\d+$/.test(codi) || /^0+$/.test(codi)) {
      throw new Error('codi_conveni ha de ser una cadena de dígits.');
    }
    return codi;
  }

  codiProvisional(valor) {
    const codi = String(valor ?? '').trim();
    if (!codi) {
      throw new Error('codi_provisional no pot ser buit.');
    }
    return codi;
  }

  /** Resum del que sí que conté la resposta, per orientar el diagnòstic. */
  diagnostics(document) {
    const html = document.documentElement.outerHTML;
    const titol = document.querySelector('title')?.textContent?.trim();
    const alerts = [...new Set(Array.from(document.querySelectorAll('.alert, .alert-danger'), element => this.text(element)).filter(Boolean))];
    const marcs = document.querySelectorAll('iframe, frame, frameset').length;
    const senyals = ['monthView', 'daysMonth', 'cellDay', 'moveAgenda', 'entityAlumne']
      .filter(paraula => html.includes(paraula));
    const parts = [];
    if (titol) parts.push(`títol «${titol}»`);
    if (alerts.length) parts.push(`avisos de sBid: ${alerts.join('; ')}`);
    if (marcs) parts.push(`${marcs} marcs (iframe/frame)`);
    if (senyals.length) parts.push(`elements: ${senyals.join(', ')}`);
    return parts.length ? ` Detalls: ${parts.join(' · ')}.` : '';
  }

  /** Separa els textos units per salts de línia o elements HTML. */
  text(element) {
    if (!element) return '';
    if (element.nodeType === 3) return element.textContent.replace(/\s+/g, ' ').trim();
    if (![1, 9, 11].includes(element.nodeType)) return '';
    return Array.from(element.childNodes, node => this.text(node)).join(' ').replace(/\s+/g, ' ').trim();
  }

  /** Extreu el calendari i els identificadors de la pàgina d'activitat. */
  extreuAgenda(document, { codi_conveni, codi_provisional }) {
    const html = document.documentElement.outerHTML;
    const entity_alumne = /entityAlumne=(\d+)/.exec(html)?.[1] ?? null;
    const avui = document.querySelector('#avuiAnyMes, [name="avuiAnyMes"]');
    const valorMes = avui?.value?.trim();
    const mes = /^\d{6}$/.test(valorMes ?? '') ? valorMes : this.mesActual();
    const marcat = document.querySelector('#diaMarcat, [name="diaMarcat"]');
    const dia_seleccionat = marcat?.value?.trim() || null;

    const dies = this.diesCalendari(document, mes);
    if (!dies.length) {
      const sessio = document.querySelector('form#login, input[name="j_username"]');
      const detall = sessio
        ? 'La sessió de sBid ha caducat.'
        : `No s’ha rebut l’agenda de l’acord codi_conveni=${codi_conveni}.`;
      throw new Error(`${detall} Comprova la sessió i que l’acord tingui agenda.${this.diagnostics(document)}`);
    }
    dies.sort((a, b) => a.dia - b.dia);

    return {
      codi_conveni, codi_provisional, entity_alumne, mes, dia_seleccionat,
      dies, resum: this.comptaResum(dies),
    };
  }

  /**
   * Dies del calendari. A la resposta crua les cel·les les crea `calendar.js`
   * a client, així que s'agafen dels literals `daysMonth` del script del
   * servidor; si la resposta ja ve renderitzada, es llegeixen les cel·les.
   */
  diesCalendari(document, mes) {
    const celles = Array.from(document.querySelectorAll('td[id^="cellDay"]'));
    if (celles.length) {
      return celles.map(cel => this.diaDeCela(cel, mes)).filter(Boolean);
    }
    return this.diesDelScript(document, mes);
  }

  /** Cel·la renderitzada a data i estat. */
  diaDeCela(cel, mes) {
    const numero = /cellDay(\d+)/.exec(cel.id)?.[1];
    if (!numero) return null;
    const dia = Number(numero);
    const moviment = /moveAgenda\(\s*['"]?(\d{4})['"]?\s*,\s*['"]?(\d{1,2})['"]?\s*,\s*['"]?(\d{1,2})['"]?/
      .exec(cel.getAttribute('onclick') ?? '');
    const data = moviment
      ? `${moviment[1]}-${moviment[2].padStart(2, '0')}-${String(dia).padStart(2, '0')}`
      : this.dataIso(mes, dia);
    return { data, dia, estat: this.estatCel(cel.className), classe: cel.className };
  }

  /** Dies que pinta el script generat pel servidor (`daysMonth[i] = 'N-Classe';`). */
  diesDelScript(document, mes) {
    const dies = new Map();
    for (const script of document.querySelectorAll('script')) {
      const font = script.textContent ?? '';
      for (const match of font.matchAll(/daysMonth\s*\[[^\]]*\]\s*=\s*['"](\d+)\s*-\s*(AgCell\w+)['"]/g)) {
        const dia = Number(match[1]);
        const classe = match[2];
        const anterior = dies.get(dia);
        // Si un dia apareix amb diverses classes, `AgCellSelected` té prioritat.
        if (!anterior || classe === 'AgCellSelected') {
          dies.set(dia, this.diaDeClasse(dia, classe, mes));
        }
      }
    }
    return [...dies.values()];
  }

  /** Data ISO a partir del mes d'`avuiAnyMes` (YYYYMM); null si no es pot completar. */
  dataIso(mes, dia) {
    if (!/^\d{6}$/.test(mes ?? '')) return null;
    return `${mes.slice(0, 4)}-${mes.slice(4, 6)}-${String(dia).padStart(2, '0')}`;
  }

  /**
   * Classe de la cel·la a estat. `AgCellSelected` (dia marcat) té prioritat
   * sobre `AgCellData` (dia amb tasques), igual que al calendari de sBid.
   * `AgCellBaixa` (absència) es va verificar amb la resposta del mes de novembre.
   */
  estatCel(classe) {
    if (classe.includes('AgCellSelected')) return 'marcat';
    if (classe.includes('AgCellData')) return 'tasques';
    if (classe.includes('AgCellFesta')) return 'festa';
    if (classe.includes('AgCellInfo')) return 'info';
    if (classe.includes('AgCellBaixa')) return 'baixa';
    return 'buit';
  }
}
