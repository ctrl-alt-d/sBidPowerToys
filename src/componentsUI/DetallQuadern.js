/** Mostra la fitxa d'un quadern i els acords de tots els cursos disponibles. */
export class DetallQuadern {
  constructor({ document, datasource, agenda = null, logger } = {}) {
    this.document = document;
    this.datasource = datasource;
    this.agenda = agenda;
    this.logger = logger;
    this.root = null;
    this.consulta = 0;
  }

  render(container, acord, onTorna, {
    textTorna = '← Torna a la llista d’acords',
    navegacio = null,
    enfoca = 'torna',
  } = {}) {
    this.desmunta();
    this.acord = acord;
    this.root = this.document.createElement('section');
    this.root.className = 'sbid-powertoys-quadern';
    this.root.setAttribute('aria-label', 'Detall del quadern');
    this.root.innerHTML = `
      <button class="sbid-powertoys-button sbid-powertoys-button--outline-secondary" type="button" data-action="torna">← Torna a la llista d’acords</button>
      <div class="sbid-powertoys-quadern__navegacio" hidden>
        <button class="sbid-powertoys-button sbid-powertoys-button--outline-secondary" type="button" data-action="anterior" hidden></button>
        <button class="sbid-powertoys-button sbid-powertoys-button--outline-secondary" type="button" data-action="seguent" hidden></button>
      </div>
      <h3></h3>
      <p class="sbid-powertoys-status" role="status" aria-live="polite"></p>
      <p class="sbid-powertoys-quadern__error sbid-powertoys-error" role="alert"></p>
      <button class="sbid-powertoys-button sbid-powertoys-button--primary" type="button" data-action="reintenta" hidden disabled>Torna-ho a intentar</button>
      <div class="sbid-powertoys-quadern__contingut" aria-busy="true"></div>
    `;
    this.root.querySelector('h3').textContent = `Quadern ${acord.quadern_id}${acord.codi ? ` · Acord ${acord.codi}` : ''}`;
    this.status = this.root.querySelector('[role="status"]');
    this.error = this.root.querySelector('[role="alert"]');
    this.content = this.root.querySelector('.sbid-powertoys-quadern__contingut');
    this.retry = this.root.querySelector('[data-action="reintenta"]');
    this.retry.addEventListener('click', () => this.carrega());
    const back = this.root.querySelector('[data-action="torna"]');
    back.textContent = textTorna;
    back.addEventListener('click', onTorna);
    const nav = this.root.querySelector('.sbid-powertoys-quadern__navegacio');
    for (const [accio, prefix, suffix] of [['anterior', '← ', ''], ['seguent', '', ' →']]) {
      const dades = navegacio?.[accio];
      if (!dades) continue;
      const boto = nav.querySelector(`[data-action="${accio}"]`);
      boto.hidden = false;
      boto.textContent = `${prefix}${dades.etiqueta}${suffix}`;
      boto.setAttribute('aria-label', `${accio === 'anterior' ? 'Alumne anterior' : 'Alumne següent'}: ${boto.textContent}`);
      boto.addEventListener('click', dades.onClick);
      nav.hidden = false;
    }
    container.replaceChildren(this.root);
    const desti = this.root.querySelector(`[data-action="${enfoca}"]:not([hidden])`);
    (desti ?? back).focus();
    return this.carrega();
  }

  /** Invalida les respostes pendents quan se surt de la fitxa. */
  desmunta() {
    this.consulta += 1;
    this.carregant = false;
    this.root?.remove();
    this.root = null;
  }

  async carrega() {
    if (!this.root || this.carregant) return;
    const consulta = ++this.consulta;
    this.carregant = true;
    this.content.replaceChildren();
    this.content.setAttribute('aria-busy', 'true');
    this.error.textContent = '';
    if (this.document.activeElement === this.retry) this.root.querySelector('[data-action="torna"]').focus();
    this.retry.hidden = true;
    this.retry.disabled = true;
    this.status.textContent = 'Carregant les dades del quadern…';
    try {
      const programa = String(this.acord.programa ?? '').trim() || null;
      const quadern = await this.datasource.consultaQuadern(this.acord.quadern_id, programa);
      if (consulta !== this.consulta) return;
      this.mostraQuadern(quadern);
      this.status.textContent = 'Quadern carregat.';
    } catch (error) {
      if (consulta !== this.consulta) return;
      this.status.textContent = '';
      this.error.textContent = `No s’han pogut carregar les dades del quadern. ${error?.message || 'Comprova la connexió i la sessió de sBid.'}`;
      this.retry.hidden = false;
      this.retry.disabled = false;
      this.logger?.error('Error en carregar el quadern', error);
    } finally {
      if (consulta === this.consulta) {
        this.carregant = false;
        this.content.setAttribute('aria-busy', 'false');
      }
    }
  }

  /** Tots els valors de sBid es representen com a text. */
  mostraQuadern(quadern) {
    this.mostraCamps('Dades del quadern', quadern.dades);
    this.mostraProgres(quadern);
    const heading = this.document.createElement('h4');
    heading.className = 'sbid-powertoys-quadern__heading';
    heading.textContent = 'Acords del quadern';
    this.content.append(heading);
    if (!quadern.acords.length) {
      const empty = this.document.createElement('p');
      empty.textContent = 'Aquest quadern no conté cap acord.';
      this.content.append(empty);
    } else {
      const region = this.document.createElement('div');
      region.className = 'sbid-powertoys-quadern__taula sbid-powertoys-table-region';
      region.setAttribute('role', 'region');
      region.setAttribute('aria-label', 'Acords de tots els cursos del quadern');
      region.tabIndex = 0;
      const table = this.document.createElement('table');
      table.className = 'sbid-powertoys-table';
      const caption = table.createCaption();
      caption.className = 'sbid-powertoys-table__caption';
      caption.textContent = `${quadern.acords.length} acords · Tots els cursos disponibles`;
      const columns = [
        ['curs', 'Curs'], ['document', 'Document'], ['dates', 'Dates i incidències'],
        ['estat', 'Estat'], ['dades_reals', 'Hores reals'], ['dades_estimades', 'Hores estimades'], ['accions', 'Accions disponibles a sBid'],
        ...(this.agenda ? [['agenda', 'Agenda']] : []),
      ];
      const header = table.createTHead().insertRow();
      for (const [, label] of columns) {
        const th = this.document.createElement('th');
        th.scope = 'col';
        th.textContent = label;
        header.append(th);
      }
      const body = table.createTBody();
      for (const acord of quadern.acords) {
        const row = body.insertRow();
        const estat = String(acord?.estat ?? '').trim();
        if (estat === 'En curs') row.classList.add('sbid-powertoys-quadern__acord--en-curs');
        if (estat === 'Anul·lat') row.classList.add('sbid-powertoys-quadern__acord--anullat');
        for (const [field] of columns) {
          if (field === 'agenda') {
            row.insertCell().append(this.botoAgenda(acord));
            continue;
          }
          if (field === 'dades_reals' || field === 'dades_estimades') {
            row.insertCell().textContent = Number.isFinite(acord[field])
              ? `${new Intl.NumberFormat('ca', { maximumFractionDigits: 2 }).format(acord[field])} h` : '—';
            continue;
          }
          row.insertCell().textContent = (field === 'accions' ? acord.accions.join(' · ') : acord[field]) || '—';
        }
      }
      region.append(table);
      this.content.append(region);
    }
    this.mostraCamps('Qualificació', quadern.qualificacio);
    for (const [field, label] of [['resolucions', 'Resolucions'], ['reconeixements', 'Reconeixements']]) {
      if (!quadern[field]) continue;
      const title = this.document.createElement('h4');
      title.className = 'sbid-powertoys-quadern__heading';
      title.textContent = label;
      const text = this.document.createElement('p');
      text.className = 'sbid-powertoys-quadern__text';
      text.textContent = quadern[field];
      this.content.append(title, text);
    }
  }

  /**
   * Botó de prova a la línia de cada acord: consulta l'agenda i escriu el
   * resultat a la consola del navegador; encara no hi ha UI per a això.
   */
  botoAgenda(acord) {
    const button = this.document.createElement('button');
    button.type = 'button';
    button.className = 'sbid-powertoys-button sbid-powertoys-button--outline-secondary';
    button.textContent = 'Agenda';
    if (!acord.codi_conveni || !acord.codi_provisional) {
      button.disabled = true;
      button.title = 'No s’han trobat els codis de l’acord a la fitxa del quadern.';
      return button;
    }
    button.addEventListener('click', async () => {
      button.disabled = true;
      try {
        const dades = await this.agenda.consultaAgenda(acord.codi_conveni, acord.codi_provisional);
        console.log(`[sBid PowerToys] Agenda de l’acord ${acord.codi_conveni}`, dades);
      } catch (error) {
        console.error(`[sBid PowerToys] Agenda de l’acord ${acord.codi_conveni}`, error);
        this.logger?.error('Error en consultar l’agenda', error);
      } finally {
        button.disabled = false;
      }
    });
    return button;
  }

  formatHores(hores) {
    return Number.isFinite(hores)
      ? `${new Intl.NumberFormat('ca', { maximumFractionDigits: 2 }).format(hores)} h` : '—';
  }

  /** El total es calcula amb els comptadors, sense deduir-lo de l'exempció. */
  totalHores(quadern) {
    const { hores_informades: informades, hores_restants_per_informar: restants } = quadern;
    if (!Number.isFinite(informades) || !Number.isFinite(restants)) return null;
    const total = informades + restants;
    return Number.isFinite(total) ? total : null;
  }

  /** Mostra les hores informades i el progrés sobre el total a realitzar. */
  mostraProgres(quadern) {
    const section = this.document.createElement('section');
    section.className = 'sbid-powertoys-quadern__progres';
    const heading = this.document.createElement('h4');
    heading.className = 'sbid-powertoys-quadern__heading';
    heading.textContent = 'Hores informades';
    const { hores_informades: completades, hores_restants_per_informar: restants } = quadern;
    const format = new Intl.NumberFormat('ca', { maximumFractionDigits: 2 });
    for (const [hores, etiqueta] of [[completades, 'informades'], [restants, 'pendents d’informar']]) {
      const resum = this.document.createElement('span');
      resum.className = 'sbid-powertoys-quadern__hores';
      resum.textContent = `${this.formatHores(hores)} ${etiqueta}`;
      section.append(resum);
    }
    if (Number.isFinite(completades) && Number.isFinite(restants)
      && completades >= 0 && restants >= 0) {
      const total = this.totalHores(quadern);
      if (Number.isFinite(total) && total > 0) {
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
        percentatge.className = 'sbid-powertoys-quadern__hores';
        percentatge.textContent = `${format.format(100 * completades / total)}%`;
        progress.append(bar);
        section.append(progress, percentatge);
      }
    }
    section.prepend(heading);
    this.content.append(section);
  }

  mostraCamps(titol, camps) {
    if (!Object.keys(camps).length) return;
    const heading = this.document.createElement('h4');
    heading.className = 'sbid-powertoys-quadern__heading';
    heading.textContent = titol;
    const list = this.document.createElement('dl');
    list.className = 'sbid-powertoys-quadern__fields';
    for (const [label, value] of Object.entries(camps)) {
      const group = this.document.createElement('div');
      group.className = 'sbid-powertoys-quadern__field';
      const term = this.document.createElement('dt');
      term.className = 'sbid-powertoys-quadern__field-label';
      term.textContent = label;
      const description = this.document.createElement('dd');
      description.className = 'sbid-powertoys-quadern__field-value';
      description.textContent = value || '—';
      group.append(term, description);
      list.append(group);
    }
    this.content.append(heading, list);
  }
}
