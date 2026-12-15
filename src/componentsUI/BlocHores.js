/**
 * Targeta amb el resum d'hores d'un quadern: progrés de les hores informades
 * sobre el total a realitzar, xifres pendents i dades curriculars. L'avís ⚠️
 * de «Pendents de validar» el decideix qui la fa servir, amb `marcaAlerta`.
 * No fabrica cap valor: els comptadors absents es mostren com a «—».
 */
export class BlocHores {
  constructor({ document } = {}) {
    this.document = document;
    this.format = new Intl.NumberFormat('ca', { maximumFractionDigits: 2 });
  }

  formatHores(hores) {
    return Number.isFinite(hores) ? `${this.format.format(hores)} h` : '—';
  }

  /** El total es calcula amb els comptadors, sense deduir-lo de l'exempció. */
  totalHores(quadern) {
    const { hores_informades: informades, hores_restants_per_informar: restants } = quadern;
    if (!Number.isFinite(informades) || !Number.isFinite(restants)) return null;
    return informades + restants;
  }

  /** Fracció informada (0..1), o null si falten dades, són negatives o el total és zero. */
  progres(quadern) {
    const { hores_informades: informades, hores_restants_per_informar: restants } = quadern;
    const total = this.totalHores(quadern);
    if (total === null || informades < 0 || restants < 0 || total <= 0) return null;
    return informades / total;
  }

  /**
   * Ressalta la xifra «Pendents de validar» d'una targeta ja construïda i hi
   * afegeix ⚠️ amb el motiu. Repetir la crida només n'actualitza el motiu.
   */
  marcaAlerta(root, motiu) {
    const grup = root.querySelector('[data-xifra="validar"]');
    if (!grup) return;
    grup.classList.add('sbid-powertoys-hores__xifra--alerta');
    let icona = grup.querySelector('[role="img"]');
    if (!icona) {
      icona = this.document.createElement('span');
      icona.setAttribute('role', 'img');
      icona.textContent = '⚠️';
      grup.querySelector('dd').append(' ', icona);
    }
    icona.setAttribute('aria-label', motiu);
    icona.title = motiu;
  }

  /**
   * Construeix la targeta; tots els valors de sBid s'insereixen com a text.
   * `ambValidades` hi afegeix la xifra d'hores validades (fitxa del quadern).
   */
  render(quadern, { ambValidades = false } = {}) {
    const root = this.document.createElement('div');
    root.className = 'sbid-powertoys-hores';
    const { hores_informades: informades, hores_restants_per_informar: restants } = quadern;
    const total = this.totalHores(quadern);
    const progres = this.progres(quadern);

    const cap = this.document.createElement('p');
    cap.className = 'sbid-powertoys-hores__cap';
    const principal = this.document.createElement('strong');
    principal.className = 'sbid-powertoys-hores__informades';
    principal.textContent = this.formatHores(informades);
    const totalText = this.document.createElement('span');
    totalText.className = 'sbid-powertoys-hores__total';
    totalText.textContent = `de ${this.formatHores(total)} informades`;
    cap.append(principal, ' ', totalText);
    if (progres !== null) {
      const percentatge = this.document.createElement('span');
      percentatge.className = 'sbid-powertoys-hores__percentatge';
      percentatge.textContent = `${this.format.format(100 * progres)}%`;
      cap.append(percentatge);
    }
    root.append(cap);

    if (progres !== null) {
      const barra = this.document.createElement('div');
      barra.className = 'sbid-powertoys-progress';
      barra.setAttribute('role', 'progressbar');
      barra.setAttribute('aria-valuemin', '0');
      barra.setAttribute('aria-valuemax', String(total));
      barra.setAttribute('aria-valuenow', String(informades));
      barra.setAttribute('aria-label', `Hores informades · ${quadern.dades['Alumne/a']} · Quadern ${quadern.quadern_id}`);
      barra.setAttribute('aria-valuetext', `${this.format.format(informades)} de ${this.format.format(total)} h informades; ${this.format.format(restants)} h pendents`);
      const farciment = this.document.createElement('div');
      farciment.className = 'sbid-powertoys-progress__bar';
      farciment.style.width = `${100 * progres}%`;
      barra.append(farciment);
      root.append(barra);
    }

    const xifres = this.document.createElement('dl');
    xifres.className = 'sbid-powertoys-hores__xifres';
    for (const [clau, etiqueta, valor] of [
      ['informar', 'Falten per informar', restants],
      ['validar', 'Pendents de validar', quadern.hores_restants_per_validar],
      ...(ambValidades ? [['validades', 'Validades', quadern.hores_validades]] : []),
    ]) {
      const grup = this.document.createElement('div');
      grup.className = 'sbid-powertoys-hores__xifra';
      grup.dataset.xifra = clau;
      const terme = this.document.createElement('dt');
      terme.textContent = etiqueta;
      const descripcio = this.document.createElement('dd');
      descripcio.textContent = this.formatHores(valor);
      grup.append(terme, descripcio);
      xifres.append(grup);
    }
    root.append(xifres);

    const detall = this.document.createElement('dl');
    detall.className = 'sbid-powertoys-hores__detall';
    for (const [clau, etiqueta, valor] of [
      ['curriculars', 'Curriculars', quadern.dades["Hores curriculars de l'estada a l'empresa"]],
      ['exempcio', 'Exempció', quadern.dades.Exempció],
    ]) {
      const grup = this.document.createElement('div');
      grup.dataset.detall = clau;
      const terme = this.document.createElement('dt');
      terme.textContent = etiqueta;
      const descripcio = this.document.createElement('dd');
      descripcio.textContent = String(valor ?? '').trim() || '—';
      grup.append(terme, descripcio);
      detall.append(grup);
    }
    root.append(detall);
    return root;
  }
}
