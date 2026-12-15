/**
 * @typedef {Object} InformeMensual
 * @property {string} mes Mes de l'informe (YYYYMM).
 * @property {'pendent'|'omplert'|'signat'|string} estat Estat normalitzat.
 * @property {string} [text] Estat tal com el mostra sBid, per al popup.
 */

/** Lletra i descripció de cada estat conegut; la resta es mostra amb «?». */
const ESTATS = {
  pendent: ['P', 'pendent d’omplir'],
  omplert: ['O', 'omplert per l’alumne, pendent de signar'],
  signat: ['S', 'signat'],
};

/**
 * Tira de xips amb els informes mensuals d'un quadern: mes (`11/26`), color
 * i lletra segons l'estat, i un popup amb el detall en passar-hi el ratolí,
 * enfocar-lo o tocar-lo. Un informe pendent d'un mes ja acabat es marca com
 * a endarrerit.
 */
export class InformesMensuals {
  constructor({ document, avui = () => new Date() } = {}) {
    this.document = document;
    this.avui = avui;
    this.popup = null;
  }

  mesActual() {
    const ara = this.avui();
    return `${ara.getFullYear()}${String(ara.getMonth() + 1).padStart(2, '0')}`;
  }

  /** `202611` → `11/26`; un mes mal format es mostra tal com arriba. */
  mesCurt(mes) {
    const coincidencia = /^\d{2}(\d{2})(\d{2})$/.exec(String(mes ?? ''));
    return coincidencia ? `${coincidencia[2]}/${coincidencia[1]}` : String(mes ?? '—');
  }

  nomMes(mes) {
    if (!/^\d{6}$/.test(String(mes ?? ''))) return String(mes ?? '—');
    const data = new Date(Number(mes.slice(0, 4)), Number(mes.slice(4, 6)) - 1, 1);
    return new Intl.DateTimeFormat('ca', { month: 'long', year: 'numeric' }).format(data);
  }

  /** Variant visual, lletra i text del popup d'un informe. */
  descriu(informe) {
    const estat = String(informe?.estat ?? '').trim();
    const [lletra, descripcio] = ESTATS[estat] ?? ['?', informe?.text || estat || 'estat desconegut'];
    const endarrerit = estat === 'pendent' && /^\d{6}$/.test(informe.mes) && informe.mes < this.mesActual();
    const variant = endarrerit ? 'endarrerit' : ESTATS[estat] ? estat : 'desconegut';
    const original = informe?.text && ESTATS[estat] ? ` (${informe.text})` : '';
    return {
      variant,
      lletra,
      detall: `${this.nomMes(informe?.mes)}: ${endarrerit ? 'pendent d’omplir, mes ja acabat' : descripcio}${original}`,
    };
  }

  /** Construeix la llista; els valors de sBid s'insereixen com a text. */
  render(informes) {
    const llista = this.document.createElement('ul');
    llista.className = 'sbid-powertoys-informes';
    llista.setAttribute('aria-label', 'Informes mensuals');
    for (const informe of [...informes].sort((a, b) => String(a.mes).localeCompare(String(b.mes)))) {
      const { variant, lletra, detall } = this.descriu(informe);
      const xip = this.document.createElement('li');
      xip.className = `sbid-powertoys-informes__informe sbid-powertoys-informes__informe--${variant}`;
      xip.tabIndex = 0;
      xip.setAttribute('aria-label', detall);
      const mes = this.document.createElement('span');
      mes.className = 'sbid-powertoys-informes__mes';
      mes.textContent = this.mesCurt(informe.mes);
      const estat = this.document.createElement('span');
      estat.className = 'sbid-powertoys-informes__lletra';
      estat.textContent = lletra;
      mes.setAttribute('aria-hidden', 'true');
      estat.setAttribute('aria-hidden', 'true');
      xip.append(mes, estat);
      for (const esdeveniment of ['mouseenter', 'focus', 'click']) {
        xip.addEventListener(esdeveniment, () => this.mostraPopup(xip, detall));
      }
      for (const esdeveniment of ['mouseleave', 'blur']) {
        xip.addEventListener(esdeveniment, () => this.amagaPopup());
      }
      llista.append(xip);
    }
    return llista;
  }

  /**
   * Popup compartit amb posició fixa: així no el retallen les taules amb
   * desplaçament. Es munta al costat de la llista per heretar-ne els estils.
   */
  mostraPopup(xip, detall) {
    if (!this.popup) {
      this.popup = this.document.createElement('div');
      this.popup.className = 'sbid-powertoys-informes__popup';
      this.popup.setAttribute('role', 'tooltip');
    }
    this.popup.textContent = detall;
    xip.parentElement.after(this.popup);
    const caixa = xip.getBoundingClientRect();
    this.popup.style.left = `${caixa.left + caixa.width / 2}px`;
    this.popup.style.top = `${caixa.bottom + 6}px`;
    this.popup.hidden = false;
  }

  amagaPopup() {
    if (this.popup) this.popup.hidden = true;
  }
}
