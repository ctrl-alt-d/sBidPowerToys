/** Mostra els quaderns agrupats per estat i estudi, ordenats pel nom de l'alumne. */
export class Dashboard {
  constructor({ document, datasource, detallQuadern, logger } = {}) {
    this.document = document;
    this.datasource = datasource;
    this.detallQuadern = detallQuadern;
    this.logger = logger;
    this.root = null;
    this.container = null;
    this.carregant = false;
    this.ordre = [];
    this.botons = [];
    this.scrollLlista = 0;
  }

  render(container) {
    this.detallQuadern.desmunta();
    if (!this.root) {
      this.root = this.document.createElement('section');
      this.root.className = 'sbid-powertoys-dashboard';
      this.root.setAttribute('aria-label', 'Dashboard');
      this.root.innerHTML = `
        <style>
          .sbid-powertoys-dashboard { color: #dcfce7; font: inherit; }
          .sbid-powertoys-dashboard h3, .sbid-powertoys-dashboard h4, .sbid-powertoys-dashboard h5 { color: #f0fdf4; margin: 0 0 12px; }
          .sbid-powertoys-dashboard section { margin-top: 24px; }
          .sbid-powertoys-dashboard section section { margin-top: 16px; }
          .sbid-powertoys-dashboard h5 { font-size: 1.1em; }
          .sbid-powertoys-dashboard button {
            padding: 6px 12px; border: 1px solid #4ade80; border-radius: 4px;
            background: #111827; color: #bbf7d0; font: inherit; cursor: pointer;
          }
          .sbid-powertoys-dashboard button:disabled { opacity: 0.6; cursor: wait; }
          .sbid-powertoys-dashboard button:hover { background: #166534; }
          .sbid-powertoys-dashboard button:focus-visible,
          .sbid-powertoys-dashboard [tabindex]:focus-visible { outline: 2px solid #f0fdf4; outline-offset: 2px; }
          .sbid-powertoys-dashboard button.sbid-powertoys-dashboard__alumne {
            padding: 0; border: 0; background: transparent; text-decoration: underline; text-align: left;
          }
          .sbid-powertoys-dashboard__alumne:hover { color: #f0fdf4; }
          .sbid-powertoys-dashboard__error { color: #fca5a5; }
          .sbid-powertoys-dashboard__taula { overflow: auto; }
          .sbid-powertoys-dashboard table { width: 100%; border-collapse: collapse; font: inherit; color: inherit; }
          .sbid-powertoys-dashboard th, .sbid-powertoys-dashboard td {
            border: 1px solid #334155; padding: 8px 12px; text-align: left; overflow-wrap: anywhere;
          }
          .sbid-powertoys-dashboard th { background: #172033; color: #f0fdf4; }
          .sbid-powertoys-dashboard progress { display: block; width: 100%; min-width: 160px; margin-top: 6px; accent-color: #4ade80; }
          .sbid-powertoys-dashboard__hores { display: block; margin-top: 4px; }
          .sbid-powertoys-dashboard dl { display: grid; grid-template-columns: max-content 1fr; gap: 6px 12px; margin: 0; }
          .sbid-powertoys-dashboard dt { grid-column: 1; font-weight: normal; }
          .sbid-powertoys-dashboard dd { grid-column: 2; margin: 0; font-weight: bold; }
        </style>
        <h3>Dashboard</h3>
        <p>Quaderns dels acords del curs actual i dels cursos adjacents. Clica l’alumne per veure el quadern.</p>
        <button type="button">Actualitza els quaderns</button>
        <p role="status" aria-live="polite"></p>
        <p class="sbid-powertoys-dashboard__error" role="alert"></p>
        <div class="sbid-powertoys-dashboard__resultats"></div>
      `;
      this.refreshButton = this.root.querySelector('button');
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
    this.status.textContent = 'Carregant els quaderns…';
    try {
      const quaderns = await this.datasource.llistaQuaderns();
      this.mostraQuaderns(quaderns);
      this.status.textContent = quaderns.length === 0 ? 'No s’ha trobat cap quadern.'
        : quaderns.length === 1 ? '1 quadern carregat.' : `${quaderns.length} quaderns carregats.`;
    } catch (error) {
      this.status.textContent = '';
      this.error.textContent = `No s’han pogut carregar els quaderns. ${error?.message || 'Comprova la connexió i la sessió de sBid.'} Pots tornar-ho a intentar amb «Actualitza els quaderns».`;
      this.logger?.error('Error en carregar el Dashboard', error);
    } finally {
      this.carregant = false;
      this.refreshButton.disabled = false;
      this.results.setAttribute('aria-busy', 'false');
    }
  }

  /** Conserva cada quadern i insereix les dades de sBid només com a text. */
  mostraQuaderns(quaderns) {
    this.ordre = [];
    this.botons = [];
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
      const studyHeading = this.document.createElement('h4');
      studyHeading.textContent = estudi;
      studySection.append(studyHeading);
      for (const [estat, grup] of [...estats]
        .sort(([a], [b]) => prioritat(a) - prioritat(b) || ordre.compare(a, b))) {
        const section = this.document.createElement('section');
        const heading = this.document.createElement('h5');
        heading.textContent = estat;
        const region = this.document.createElement('div');
        region.className = 'sbid-powertoys-dashboard__taula';
        region.setAttribute('role', 'region');
        region.setAttribute('aria-label', `Quaderns de ${estudi} · ${estat}`);
        region.tabIndex = 0;
        const table = this.document.createElement('table');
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
          button.className = 'sbid-powertoys-dashboard__alumne';
          button.textContent = quadern.dades['Alumne/a'] || '—';
          button.setAttribute('aria-label', `${button.textContent}: veure el quadern ${quadern.quadern_id}`);
          button.addEventListener('click', () => {
            this.scrollLlista = this.container.scrollTop;
            this.obreQuadern(index);
          });
          this.botons.push(button);
          row.insertCell().append(button);
          this.mostraDatesIncidencies(row.insertCell(), quadern);
          this.mostraHores(row.insertCell(), quadern);
          this.mostraProgres(row.insertCell(), quadern);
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
    cell.append(list);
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
    const progress = this.document.createElement('progress');
    progress.max = total;
    progress.value = completades;
    progress.setAttribute('aria-label', `Hores informades · ${quadern.dades['Alumne/a']} · Quadern ${quadern.quadern_id}`);
    progress.setAttribute('aria-valuetext', `${format.format(completades)} de ${format.format(total)} h informades; ${format.format(restants)} h pendents`);
    const percentatge = this.document.createElement('small');
    percentatge.className = 'sbid-powertoys-dashboard__hores';
    percentatge.textContent = `${format.format(100 * completades / total)}%`;
    progress.textContent = percentatge.textContent;
    cell.append(progress, percentatge);
  }

}
