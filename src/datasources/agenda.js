import { dataAvui } from '../dates.js';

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
 * @typedef {Object} ResumDies
 * @property {string|null} ultim Data ISO de l'últim dia marcat (`info`), o `null` si no s'ha trobat.
 * @property {boolean} ultimDesconegut Cert si l'últim dia marcat pot ser en un mes omès: `ultim` és `null`.
 * @property {number} noInformats Dies amb tasques (`tasques`) sense marcar anteriors a avui.
 */

/**
 * Consulta els dies de l'agenda d'un alumne amb la sessió de sBid.
 *
 * Fa POST a `diesMarcatsMesAjaxAlumne` per a qualsevol mes i recorre mesos
 * enrere fins a trobar l'últim dia marcat. Només llegeix: no marca dies ni
 * canvia cap estat a sBid.
 */
export class Agenda {
  constructor({ document, fetch = document?.defaultView?.fetch?.bind(document.defaultView), timeoutMs = 30_000, limitMesos = 12 } = {}) {
    this.document = document;
    this.fetch = fetch;
    this.timeoutMs = timeoutMs;
    this.limitMesos = limitMesos;
  }

  /**
   * Últim dia marcat (estat `info`) d'un alumne, recorrent mesos enrere des
   * del mes actual fins a `limitMesos` consultes.
   * @returns {Promise<string|null>} Data ISO (YYYY-MM-DD) o `null`.
   */
  async ultimDiaMarcat(entity_alumne) {
    return this.recorreMesosEndarrere(entity_alumne, this.mesActual());
  }

  /**
   * Dies no informats i últim dia marcat d'un alumne. Un dia no informat és
   * un dia amb tasques (`tasques`) sense marcar i anterior a avui.
   *
   * Recorre fins a `limitMesos` mesos enrere, amb consultes seqüencials,
   * des del mes de `fins` (o l'actual, si `fins` és posterior o absent) fins
   * al mes de `des`. Sense `des`, s'atura al primer mes sense cap dia marcat
   * ni amb tasques. Els `mesosOmesos` (informe mensual realitzat) no es
   * consulten i compten com a informats.
   * @param {string} entity_alumne
   * @param {{ des?: string|null, fins?: string|null, mesosOmesos?: Set<string> }} [opcions]
   *   Dates ISO (YYYY-MM-DD) i mesos YYYYMM.
   * @returns {Promise<ResumDies>}
   */
  async resumDies(entity_alumne, { des = null, fins = null, mesosOmesos = new Set() } = {}) {
    const avui = dataAvui();
    const mesDe = data => /^\d{4}-\d{2}-\d{2}$/.test(data ?? '') ? data.slice(0, 7).replace('-', '') : null;
    const mesInici = mesDe(des);
    const mesFi = mesDe(fins);
    let mesCursor = this.mesActual();
    if (mesFi && mesFi < mesCursor) mesCursor = mesFi;
    let ultim = null;
    let noInformats = 0;
    let ultimDesconegut = false;
    let recorreguts = 0;
    while (entity_alumne && recorreguts < this.limitMesos && (!mesInici || mesCursor >= mesInici)) {
      if (mesosOmesos.has(mesCursor)) {
        // Un dia marcat d'un mes anterior a l'omès ja no seria segur que fos l'últim.
        if (!ultim) ultimDesconegut = true;
      } else {
        const { dies } = await this.consultaMes(entity_alumne, mesCursor);
        if (!ultimDesconegut) ultim ??= this.maximInfo(dies);
        noInformats += dies.filter(dia => dia.estat === 'tasques' && dia.data < avui).length;
        if (!mesInici && !dies.some(dia => dia.estat === 'tasques' || dia.estat === 'info')) break;
      }
      recorreguts += 1;
      mesCursor = this.mesAnterior(mesCursor);
    }
    return { ultim, ultimDesconegut, noInformats };
  }

  /** Recorre mesos enrere fins a trobar un dia `info` o arribar al límit. */
  async recorreMesosEndarrere(entity_alumne, mesInicial) {
    let mesCursor = mesInicial;
    let consultats = 0;
    while (entity_alumne && consultats < this.limitMesos) {
      const mesDades = await this.consultaMes(entity_alumne, mesCursor);
      consultats += 1;
      const ultim = this.maximInfo(mesDades.dies);
      if (ultim) return ultim;
      mesCursor = this.mesAnterior(mesCursor);
    }
    return null;
  }

  /**
   * Dies pintats d'un mes concret amb el POST `diesMarcatsMesAjaxAlumne`
   * (`dia` = primer dia del mes, YYYYMMDDHHmmss). Format de resposta
   * verificat: llista `dia-classe,...` separada per comes.
   * @returns {Promise<MesAgenda>}
   */
  async consultaMes(entity_alumne, mes) {
    entity_alumne = this.entitat(entity_alumne);
    mes = this.mesValid(mes);
    const finestra = this.document?.defaultView;
    if (!finestra || typeof this.fetch !== 'function') {
      throw new Error('Cal un document de sBid carregat i fetch per consultar l’agenda.');
    }
    const dia = `${mes}01000000`;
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
      const detall = error?.message ?? String(error);
      throw new Error(`No s’ha pogut consultar el mes ${mes}: ${detall}`, { cause: error });
    } finally {
      finestra.clearTimeout(timer);
    }
  }

  /** Entitat d'alumne: només dígits positius (sBid no en accepta cap altre). */
  entitat(valor) {
    const codi = String(valor ?? '').trim();
    if (!/^\d+$/.test(codi) || /^0+$/.test(codi)) {
      throw new Error('entity_alumne ha de ser una cadena de dígits.');
    }
    return codi;
  }

  /** Mes en format YYYYMM amb mes vàlid (01–12). */
  mesValid(mes) {
    const valor = String(mes ?? '').trim();
    const numero = Number(valor.slice(4, 6));
    if (!/^\d{6}$/.test(valor) || numero < 1 || numero > 12) {
      throw new Error('mes ha de tenir el format YYYYMM amb un mes entre 01 i 12.');
    }
    return valor;
  }

  /** Mes anterior d'un mes YYYYMM (gener → desembre de l'any anterior). */
  mesAnterior(mes) {
    mes = this.mesValid(mes);
    const any = Number(mes.slice(0, 4));
    const numero = Number(mes.slice(4, 6));
    if (numero === 1) return `${any - 1}12`;
    return `${any}${String(numero - 1).padStart(2, '0')}`;
  }

  /** Mes següent d'un mes YYYYMM (desembre → gener de l'any següent). */
  mesSeguent(mes) {
    mes = this.mesValid(mes);
    const any = Number(mes.slice(0, 4));
    const numero = Number(mes.slice(4, 6));
    if (numero === 12) return `${any + 1}01`;
    return `${any}${String(numero + 1).padStart(2, '0')}`;
  }

  /**
   * Mes actual (YYYYMM). L'agenda de sBid sempre s'obre al mes d'avui
   * (`_initAgenda` de `agenda_alumne.js` fa `selectedDate = new Date()`).
   */
  mesActual() {
    const ara = new Date();
    return `${ara.getFullYear()}${String(ara.getMonth() + 1).padStart(2, '0')}`;
  }

  /** Dies d'una resposta `dia-classe,...` del POST d'agenda. */
  diesDeResposta(text, mes) {
    const dies = new Map();
    const diesDelMes = new Date(Number(mes.slice(0, 4)), Number(mes.slice(4, 6)), 0).getDate();
    for (const fragment of String(text).replace(/\s/g, '').split(',').filter(Boolean)) {
      const match = /^(\d+)-(AgCell\w+)$/.exec(fragment);
      if (!match) continue;
      const dia = Number(match[1]);
      // sBid només accepta dies del mes consultat; la resta es descarta.
      if (!Number.isInteger(dia) || dia < 1 || dia > diesDelMes) continue;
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

  /** Data ISO (YYYY-MM-DD) d'un mes YYYYMM i dia; null si el mes no té 6 dígits. */
  dataIso(mes, dia) {
    if (!/^\d{6}$/.test(mes ?? '')) return null;
    return `${mes.slice(0, 4)}-${mes.slice(4, 6)}-${String(dia).padStart(2, '0')}`;
  }

  /**
   * Classe de la cel·la a estat. `AgCellSelected` (selecció del calendari de
   * sBid) té prioritat sobre `AgCellData` (dia amb tasques), igual que al
   * calendari real. `AgCellBaixa` (absència) es va verificar amb la resposta
   * del mes de novembre de 2026.
   */
  estatCel(classe) {
    if (classe.includes('AgCellSelected')) return 'marcat';
    if (classe.includes('AgCellData')) return 'tasques';
    if (classe.includes('AgCellFesta')) return 'festa';
    if (classe.includes('AgCellInfo')) return 'info';
    if (classe.includes('AgCellBaixa')) return 'baixa';
    return 'buit';
  }

  /** Data (ISO) del dia més avançat (últim) amb estat `info` (dia marcat) d'una llista ordenada, o null. */
  maximInfo(dies) {
    const infos = dies.filter(dia => dia.estat === 'info');
    return infos.length ? infos[infos.length - 1].data : null;
  }
}
