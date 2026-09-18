/** Mostra la fitxa d'un quadern i els acords de tots els cursos disponibles. */
export class DetallQuadern {
  constructor({ document, datasource, logger } = {}) {
    this.document = document;
    this.datasource = datasource;
    this.logger = logger;
    this.root = null;
    this.consulta = 0;
  }

  render(container, acord, onTorna, { textTorna = '← Torna a la llista d’acords' } = {}) {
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
      </style>
      <button type="button" data-action="torna">← Torna a la llista d’acords</button>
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
    container.replaceChildren(this.root);
    back.focus();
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
