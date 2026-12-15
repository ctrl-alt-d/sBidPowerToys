import { dataAvui, dataCurta } from '../dates.js';

/** Lletra i descripció de cada estat conegut; la resta es mostra amb «?». */
const ESTATS = {
  realitzat: ['R', 'realitzat'],
  pendent: ['P', 'pendent'],
};

/**
 * Tira de xips amb els informes periòdics (mensuals) d'un quadern, tal com
 * els dona el datasource `InformesPeriodics`: mes (`11/26`), color i lletra
 * segons l'estat, i un popup amb el detall en passar-hi el ratolí,
 * enfocar-lo o tocar-lo. Un informe pendent amb la data ja passada es marca
 * com a endarrerit.
 */
export class InformesMensuals {
  constructor({ document, avui = dataAvui } = {}) {
    this.document = document;
    this.avui = avui;
    this.popup = null;
  }

  /** `202611` → `11/26`; un mes absent o mal format es mostra com a `—`. */
  mesCurt(mes) {
    const coincidencia = /^\d{2}(\d{2})(\d{2})$/.exec(String(mes ?? ''));
    return coincidencia ? `${coincidencia[2]}/${coincidencia[1]}` : '—';
  }

  /** Informes amb la data ja passada que no estan realitzats. */
  endarrerits(informes) {
    const avui = this.avui();
    return informes.filter(informe => informe?.estat !== 'realitzat'
      && /^\d{4}-\d{2}-\d{2}$/.test(informe?.data ?? '') && informe.data < avui);
  }

  /** Variant visual, lletra i text del popup d'un informe. */
  descriu(informe) {
    const estat = String(informe?.estat ?? '').trim();
    const original = String(informe?.text ?? '').trim();
    const [lletra, descripcio] = ESTATS[estat] ?? ['?', 'estat desconegut'];
    const endarrerit = estat === 'pendent' && /^\d{4}-\d{2}-\d{2}$/.test(informe.data ?? '') && informe.data < this.avui();
    const variant = endarrerit ? 'endarrerit' : ESTATS[estat] ? estat : 'desconegut';
    const quan = informe?.data ? dataCurta(informe.data) : 'Sense data';
    return {
      variant,
      lletra,
      detall: `${quan}: ${original || descripcio}${endarrerit ? ' · data ja passada' : ''}`,
    };
  }

  /** Construeix la llista; els valors de sBid s'insereixen com a text. */
  render(informes) {
    const llista = this.document.createElement('ul');
    llista.className = 'sbid-powertoys-informes';
    llista.setAttribute('aria-label', 'Informes periòdics');
    for (const informe of [...informes].sort((a, b) => String(a.data ?? '').localeCompare(String(b.data ?? '')))) {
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
