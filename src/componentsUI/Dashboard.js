import { dataCurta } from '../dates.js';

/** Mostra els quaderns agrupats per estat i estudi, ordenats pel nom de l'alumne. */
export class Dashboard {
  constructor({ document, datasource, detallQuadern, agenda = null, logger } = {}) {
    this.document = document;
    this.datasource = datasource;
    this.detallQuadern = detallQuadern;
    this.agenda = agenda;
    this.logger = logger;
    this.root = null;
    this.container = null;
    this.carregant = false;
    this.ordre = [];
    this.botons = [];
    this.scrollLlista = 0;
    this.peticionsDiaMarcats = new Map();
  }

  render(container) {
    this.detallQuadern.desmunta();
    if (!this.root) {
      this.root = this.document.createElement('section');
      this.root.className = 'sbid-powertoys-dashboard';
      this.root.setAttribute('aria-label', 'Dashboard');
      this.root.innerHTML = `
        <h3>Dashboard</h3>
        <p class="sbid-powertoys-dashboard__intro">Quaderns dels acords del curs actual i dels cursos adjacents. Clica l’alumne per veure el quadern.</p>
        <button class="sbid-powertoys-button sbid-powertoys-button--primary" type="button">Actualitza els quaderns</button>
        <div class="sbid-powertoys-dashboard__carrega" hidden>
          <div class="sbid-powertoys-dashboard__progres-info">
            <span class="sbid-powertoys-dashboard__progres-label">Cercant els quaderns disponibles…</span>
            <span class="sbid-powertoys-dashboard__progres-comptador" aria-hidden="true"></span>
          </div>
          <div class="sbid-powertoys-dashboard__progres sbid-powertoys-progress" role="progressbar" aria-label="Progrés de càrrega dels quaderns" aria-valuetext="Cercant els quaderns disponibles">
            <div class="sbid-powertoys-progress__bar sbid-powertoys-progress__bar--striped"></div>
          </div>
        </div>
        <p class="sbid-powertoys-status" role="status" aria-live="polite"></p>
        <p class="sbid-powertoys-dashboard__error sbid-powertoys-error" role="alert"></p>
        <div class="sbid-powertoys-dashboard__resultats"></div>
      `;
      this.refreshButton = this.root.querySelector('button');
      this.loadingProgress = this.root.querySelector('.sbid-powertoys-dashboard__carrega');
      this.progress = this.root.querySelector('.sbid-powertoys-dashboard__progres');
      this.progressBar = this.progress.querySelector('.sbid-powertoys-progress__bar');
      this.progressLabel = this.root.querySelector('.sbid-powertoys-dashboard__progres-label');
      this.progressCount = this.root.querySelector('.sbid-powertoys-dashboard__progres-comptador');
      this.status = this.root.querySelector('[role="status"]');
      this.error = this.root.querySelector('[role="alert"]');
      this.results = this.root.querySelector('.sbid-powertoys-dashboard__resultats');
      this.refreshButton.addEventListener('click', () => this.carrega());
    }
    this.container = container;
    container.replaceChildren(this.root);
    return this.carrega();
  }

  async carrega() {
    if (this.carregant) return;
    this.carregant = true;
    this.refreshButton.disabled = true;
    this.results.setAttribute('aria-busy', 'true');
    this.results.replaceChildren();
    this.error.textContent = '';
    this.status.textContent = '';
    this.iniciaProgres();
    try {
      const quaderns = await this.datasource.llistaQuaderns(progres => this.actualitzaProgres(progres));
      this.mostraQuaderns(quaderns);
      this.status.textContent = quaderns.length === 0 ? 'No s’ha trobat cap quadern.'
        : quaderns.length === 1 ? '1 quadern carregat.' : `${quaderns.length} quaderns carregats.`;
    } catch (error) {
      this.status.textContent = '';
      this.error.textContent = `No s’han pogut carregar els quaderns. ${error?.message || 'Comprova la connexió i la sessió de sBid.'} Pots tornar-ho a intentar amb «Actualitza els quaderns».`;
      this.logger?.error('Error en carregar el Dashboard', error);
    } finally {
      this.loadingProgress.hidden = true;
      this.carregant = false;
      this.refreshButton.disabled = false;
      this.results.setAttribute('aria-busy', 'false');
    }
  }

  iniciaProgres() {
    this.loadingProgress.hidden = false;
    this.progressLabel.textContent = 'Cercant els quaderns disponibles…';
    this.progressCount.textContent = '';
    this.progress.removeAttribute('aria-valuemin');
    this.progress.removeAttribute('aria-valuemax');
    this.progress.removeAttribute('aria-valuenow');
    this.progress.setAttribute('aria-valuetext', 'Cercant els quaderns disponibles');
    this.progressBar.classList.add('sbid-powertoys-progress__bar--striped');
    this.progressBar.style.width = '100%';
  }

  actualitzaProgres({ carregats, total } = {}) {
    if (!Number.isInteger(total) || total <= 0 || !Number.isInteger(carregats)) return;
    const completats = Math.min(Math.max(carregats, 0), total);
    this.progressLabel.textContent = 'Carregant els quaderns…';
    this.progressCount.textContent = `${completats} de ${total}`;
    this.progress.setAttribute('aria-valuemin', '0');
    this.progress.setAttribute('aria-valuemax', String(total));
    this.progress.setAttribute('aria-valuenow', String(completats));
    this.progress.setAttribute('aria-valuetext', `${completats} de ${total} quaderns carregats`);
    this.progressBar.style.width = `${100 * completats / total}%`;
  }

  /** Conserva cada quadern i insereix les dades de sBid només com a text. */
  mostraQuaderns(quaderns) {
    this.ordre = [];
    this.botons = [];
    this.peticionsDiaMarcats = new Map();
    const estudis = new Map();
    const ordre = new Intl.Collator('ca', { sensitivity: 'base', numeric: true });
    for (const quadern of quaderns) {
      const estat = quadern.dades['Estat Quadern'] || 'Sense estat';
      const estudi = quadern.dades.Estudi || 'Sense estudi';
      if (!estudis.has(estudi)) estudis.set(estudi, new Map());
      const estats = estudis.get(estudi);
      if (!estats.has(estat)) estats.set(estat, []);
      estats.get(estat).push(quadern);
    }
    const prioritat = estat => estat === 'Pendent' ? 0 : estat === 'Qualificat' ? 2 : 1;
    for (const [estudi, estats] of [...estudis].sort(([a], [b]) => ordre.compare(a, b))) {
      const studySection = this.document.createElement('section');
      studySection.className = 'sbid-powertoys-dashboard__study';
      const studyHeading = this.document.createElement('h4');
      studyHeading.className = 'sbid-powertoys-dashboard__study-title';
      studyHeading.textContent = estudi;
      studySection.append(studyHeading);
      for (const [estat, grup] of [...estats]
        .sort(([a], [b]) => prioritat(a) - prioritat(b) || ordre.compare(a, b))) {
        const section = this.document.createElement('section');
        section.className = 'sbid-powertoys-dashboard__group';
        const heading = this.document.createElement('h5');
        heading.className = 'sbid-powertoys-dashboard__group-title';
        heading.textContent = estat;
        const region = this.document.createElement('div');
        region.className = 'sbid-powertoys-dashboard__taula sbid-powertoys-table-region';
        region.setAttribute('role', 'region');
        region.setAttribute('aria-label', `Quaderns de ${estudi} · ${estat}`);
        region.tabIndex = 0;
        const table = this.document.createElement('table');
        table.className = 'sbid-powertoys-table';
        table.setAttribute('aria-label', `Quaderns de ${estudi} · ${estat}`);
        const header = table.createTHead().insertRow();
        for (const label of ['Alumne', 'Dates i incidències', 'Hores', 'Hores informades']) {
          const th = this.document.createElement('th');
          th.scope = 'col';
          th.textContent = label;
          header.append(th);
        }
        const body = table.createTBody();
        grup.sort((a, b) => ordre.compare(a.dades['Alumne/a'], b.dades['Alumne/a'])
          || ordre.compare(a.quadern_id, b.quadern_id));
        for (const quadern of grup) {
          const index = this.ordre.push(quadern) - 1;
          const row = body.insertRow();
          const button = this.document.createElement('button');
          button.type = 'button';
          button.className = 'sbid-powertoys-dashboard__alumne sbid-powertoys-button sbid-powertoys-button--link';
          button.textContent = quadern.dades['Alumne/a'] || '—';
          button.setAttribute('aria-label', `${button.textContent}: veure el quadern ${quadern.quadern_id}`);
          button.addEventListener('click', () => {
            this.scrollLlista = this.container.scrollTop;
            this.obreQuadern(index);
          });
          this.botons.push(button);
          const alumne = row.insertCell();
          alumne.dataset.label = 'Alumne';
          alumne.append(button);
          const dates = row.insertCell();
          dates.dataset.label = 'Dates i incidències';
          this.mostraDatesIncidencies(dates, quadern);
          const hores = row.insertCell();
          hores.dataset.label = 'Hores';
          this.mostraHores(hores, quadern);
          const horesInformades = row.insertCell();
          horesInformades.dataset.label = 'Hores informades';
          this.mostraProgres(horesInformades, quadern);
        }
        region.append(table);
        section.append(heading, region);
        studySection.append(section);
      }
      this.results.append(studySection);
    }
  }

  /** Obre la fitxa d'un quadern i permet passar als alumnes veïns de la llista. */
  obreQuadern(index, enfoca = 'torna') {
    const quadern = this.ordre[index];
    const nom = item => item.dades['Alumne/a'] || '—';
    const anterior = index > 0 ? this.ordre[index - 1] : null;
    const seguent = index + 1 < this.ordre.length ? this.ordre[index + 1] : null;
    this.detallQuadern.render(this.container, quadern, () => {
      this.detallQuadern.desmunta();
      this.container.replaceChildren(this.root);
      this.botons[index]?.focus({ preventScroll: true });
      this.container.scrollTop = this.scrollLlista;
    }, {
      textTorna: '← Torna a la llista de quaderns',
      navegacio: {
        anterior: anterior && { etiqueta: nom(anterior), onClick: () => this.obreQuadern(index - 1, 'anterior') },
        seguent: seguent && { etiqueta: nom(seguent), onClick: () => this.obreQuadern(index + 1, 'seguent') },
      },
      enfoca,
    });
  }

  formatHores(hores) {
    return Number.isFinite(hores)
      ? `${new Intl.NumberFormat('ca', { maximumFractionDigits: 2 }).format(hores)} h` : '—';
  }

  /** Mostra les dates i incidències dels acords que estan en curs. */
  mostraDatesIncidencies(cell, quadern) {
    const dates = (quadern.acords ?? [])
      .filter(acord => String(acord?.estat ?? '').trim() === 'En curs')
      .map(acord => acord.dates || '—');
    cell.textContent = dates.length ? dates.join(' · ') : '—';
  }

  /** El total es calcula amb els comptadors, sense deduir-lo de l'exempció. */
  totalHores(quadern) {
    const { hores_informades: informades, hores_restants_per_informar: restants } = quadern;
    if (!Number.isFinite(informades) || !Number.isFinite(restants)) return null;
    const total = informades + restants;
    return Number.isFinite(total) ? total : null;
  }

  mostraHores(cell, quadern) {
    const list = this.document.createElement('dl');
    list.className = 'sbid-powertoys-dashboard__hours-list';
    for (const [etiqueta, valor] of [
      ['Hores curriculars', quadern.dades["Hores curriculars de l'estada a l'empresa"]],
      ['Exempció', quadern.dades.Exempció],
      ['Total a realitzar', this.formatHores(this.totalHores(quadern))],
      ['Hores pendents de validar', this.formatHores(quadern.hores_restants_per_validar)],
    ]) {
      const term = this.document.createElement('dt');
      term.textContent = etiqueta;
      const description = this.document.createElement('dd');
      description.textContent = valor ?? '—';
      if (description.textContent.trim() === '') description.textContent = '—';
      if (etiqueta === 'Hores pendents de validar'
        && Number.isFinite(quadern.hores_restants_per_validar)
        && quadern.hores_restants_per_validar > 40) {
        const alerta = this.document.createElement('span');
        alerta.setAttribute('role', 'img');
        alerta.setAttribute('aria-label', 'Més de 40 h pendents de validar');
        alerta.textContent = '⚠️';
        description.append(' ', alerta);
      }
      list.append(term, description);
    }
    if (this.agenda && quadern.alumne_id) {
      const term = this.document.createElement('dt');
      term.textContent = 'Últim dia marcat';
      const description = this.document.createElement('dd');
      description.textContent = '…';
      list.append(term, description);
      this.carregaUltimDiaMarcat(quadern.alumne_id, description);
    }
    cell.append(list);
  }

  /**
   * Carrega l'últim dia marcat d'un alumne (una sola vegada per render i
   * alumne) i actualitza la descripció: data, `cap` o `—` si falla.
   */
  carregaUltimDiaMarcat(alumne_id, description) {
    let peticio = this.peticionsDiaMarcats.get(alumne_id);
    if (!peticio) {
      peticio = this.agenda.ultimDiaMarcat(alumne_id).then(
        data => ({ data }),
        error => {
          this.logger?.error('Error en consultar l’últim dia marcat', error);
          return { error: true };
        },
      );
      this.peticionsDiaMarcats.set(alumne_id, peticio);
    }
    peticio.then(resultat => {
      description.textContent = resultat?.error
        ? '—'
        : resultat?.data
          ? dataCurta(resultat.data)
          : `Cap dia marcat en els darrers ${this.agenda.limitMesos} mesos`;
    }).catch(error => {
      this.logger?.error('Error en mostrar l’últim dia marcat', error);
      description.textContent = '—';
    });
  }

  /** Mostra les hores informades, les pendents i el progrés sobre el total a realitzar. */
  mostraProgres(cell, quadern) {
    const { hores_informades: completades, hores_restants_per_informar: restants } = quadern;
    const format = new Intl.NumberFormat('ca', { maximumFractionDigits: 2 });
    for (const [hores, etiqueta] of [[completades, 'informades'], [restants, 'pendents d’informar']]) {
      const resum = this.document.createElement('span');
      resum.className = 'sbid-powertoys-dashboard__hores';
      resum.textContent = `${this.formatHores(hores)} ${etiqueta}`;
      cell.append(resum);
    }
    if (!Number.isFinite(completades) || !Number.isFinite(restants) || completades < 0 || restants < 0) return;
    const total = this.totalHores(quadern);
    if (!Number.isFinite(total) || total <= 0) return;
    const progress = this.document.createElement('div');
    progress.className = 'sbid-powertoys-progress';
    progress.setAttribute('role', 'progressbar');
    progress.setAttribute('aria-valuemin', '0');
    progress.setAttribute('aria-valuemax', String(total));
    progress.setAttribute('aria-valuenow', String(completades));
    progress.setAttribute('aria-label', `Hores informades · ${quadern.dades['Alumne/a']} · Quadern ${quadern.quadern_id}`);
    progress.setAttribute('aria-valuetext', `${format.format(completades)} de ${format.format(total)} h informades; ${format.format(restants)} h pendents`);
    const bar = this.document.createElement('div');
    bar.className = 'sbid-powertoys-progress__bar';
    bar.style.width = `${100 * completades / total}%`;
    const percentatge = this.document.createElement('small');
    percentatge.className = 'sbid-powertoys-dashboard__hores';
    percentatge.textContent = `${format.format(100 * completades / total)}%`;
    progress.append(bar);
    cell.append(progress, percentatge);
  }

}
