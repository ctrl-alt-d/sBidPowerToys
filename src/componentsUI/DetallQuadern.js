/** Mostra la fitxa d'un quadern i els acords de tots els cursos disponibles. */
export class DetallQuadern {
  constructor({ document, datasource, logger } = {}) {
    this.document = document;
    this.datasource = datasource;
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
      <style>
        .sbid-powertoys-quadern { color: #dcfce7; font: inherit; }
        .sbid-powertoys-quadern h3, .sbid-powertoys-quadern h4 { color: #f0fdf4; margin: 20px 0 12px; }
        .sbid-powertoys-quadern button {
          padding: 6px 12px; border: 1px solid #4ade80; border-radius: 4px;
          background: #111827; color: #bbf7d0; font: inherit; cursor: pointer;
        }
        .sbid-powertoys-quadern button:hover { background: #166534; }
        .sbid-powertoys-quadern button:focus-visible,
        .sbid-powertoys-quadern [tabindex]:focus-visible { outline: 2px solid #f0fdf4; outline-offset: 2px; }
        .sbid-powertoys-quadern [hidden] { display: none; }
        .sbid-powertoys-quadern__navegacio { display: flex; flex-wrap: wrap; gap: 12px; margin-top: 12px; }
        .sbid-powertoys-quadern__error { color: #fca5a5; }
        .sbid-powertoys-quadern dl {
          display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 260px), 1fr));
          gap: 16px; padding: 16px; background: #172033; border: 1px solid #334155;
        }
        .sbid-powertoys-quadern dt { color: #bbf7d0; font-weight: bold; }
        .sbid-powertoys-quadern dd { margin: 4px 0 0; overflow-wrap: anywhere; }
        .sbid-powertoys-quadern__taula { overflow: auto; max-height: 55vh; }
        .sbid-powertoys-quadern table { width: 100%; border-collapse: collapse; color: inherit; font: inherit; }
        .sbid-powertoys-quadern caption { text-align: left; padding: 8px 0; color: inherit; }
        .sbid-powertoys-quadern th, .sbid-powertoys-quadern td {
          border: 1px solid #334155; padding: 8px 12px; text-align: left; vertical-align: top; min-width: 100px;
        }
        .sbid-powertoys-quadern th { position: sticky; top: 0; background: #172033; color: #f0fdf4; }
        .sbid-powertoys-quadern p { overflow-wrap: anywhere; }
        .sbid-powertoys-quadern progress {
          display: block; width: 100%; min-width: 220px; margin-top: 6px; accent-color: #4ade80;
        }
        .sbid-powertoys-quadern__hores { display: block; margin-top: 4px; }
        .sbid-powertoys-quadern__acord--en-curs td { font-weight: bold; background: #14532d; }
        .sbid-powertoys-quadern__acord--anullat td { text-decoration: line-through; }
      </style>
      <button type="button" data-action="torna">← Torna a la llista d’acords</button>
      <div class="sbid-powertoys-quadern__navegacio" hidden>
        <button type="button" data-action="anterior" hidden></button>
        <button type="button" data-action="seguent" hidden></button>
      </div>
      <h3></h3>
      <p role="status" aria-live="polite"></p>
      <p class="sbid-powertoys-quadern__error" role="alert"></p>
      <button type="button" data-action="reintenta" hidden disabled>Torna-ho a intentar</button>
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
    heading.textContent = 'Acords del quadern';
    this.content.append(heading);
    if (!quadern.acords.length) {
      const empty = this.document.createElement('p');
      empty.textContent = 'Aquest quadern no conté cap acord.';
      this.content.append(empty);
    } else {
      const region = this.document.createElement('div');
      region.className = 'sbid-powertoys-quadern__taula';
      region.setAttribute('role', 'region');
      region.setAttribute('aria-label', 'Acords de tots els cursos del quadern');
      region.tabIndex = 0;
      const table = this.document.createElement('table');
      table.createCaption().textContent = `${quadern.acords.length} acords · Tots els cursos disponibles`;
      const columns = [
        ['curs', 'Curs'], ['document', 'Document'], ['dates', 'Dates i incidències'],
        ['estat', 'Estat'], ['dades_reals', 'Hores reals'], ['dades_estimades', 'Hores estimades'], ['accions', 'Accions disponibles a sBid'],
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
      title.textContent = label;
      const text = this.document.createElement('p');
      text.textContent = quadern[field];
      this.content.append(title, text);
    }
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
        const progress = this.document.createElement('progress');
        progress.max = total;
        progress.value = completades;
        progress.setAttribute('aria-label', `Hores informades · ${quadern.dades['Alumne/a']} · Quadern ${quadern.quadern_id}`);
        progress.setAttribute('aria-valuetext', `${format.format(completades)} de ${format.format(total)} h informades; ${format.format(restants)} h pendents`);
        const percentatge = this.document.createElement('small');
        percentatge.className = 'sbid-powertoys-quadern__hores';
        percentatge.textContent = `${format.format(100 * completades / total)}%`;
        progress.textContent = percentatge.textContent;
        section.append(progress, percentatge);
      }
    }
    section.prepend(heading);
    this.content.append(section);
  }

  mostraCamps(titol, camps) {
    if (!Object.keys(camps).length) return;
    const heading = this.document.createElement('h4');
    heading.textContent = titol;
    const list = this.document.createElement('dl');
    for (const [label, value] of Object.entries(camps)) {
      const group = this.document.createElement('div');
      const term = this.document.createElement('dt');
      term.textContent = label;
      const description = this.document.createElement('dd');
      description.textContent = value || '—';
      group.append(term, description);
      list.append(group);
    }
    this.content.append(heading, list);
  }
}
