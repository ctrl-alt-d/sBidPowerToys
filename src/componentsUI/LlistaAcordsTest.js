/** Mostra els acords del datasource sense dependre de la navegació de sBid. */
export class LlistaAcordsTest {
  constructor({ document, datasource, detallQuadern, logger } = {}) {
    this.document = document;
    this.datasource = datasource;
    this.detallQuadern = detallQuadern;
    this.logger = logger;
    this.root = null;
    this.carregant = false;
    this.columnes = [
      ['codi', 'Codi'],
      ['curs', 'Curs'],
      ['estudi', 'Estudi'],
      ['tipus', 'Tipus'],
      ['estat', 'Estat'],
      ['data_inici', 'Data d’inici'],
      ['data_fi', 'Data de fi'],
      ['alumne', 'Alumne'],
      ['responsabilitat_ss', 'Responsabilitat SS'],
      ['codi_provisional', 'Codi provisional'],
      ['programa', 'Programa'],
      ['quadern_id', 'ID del quadern'],
    ];
  }

  /** Munta el component al contenidor i consulta les dades en activar-lo. */
  render(container) {
    this.detallQuadern?.desmunta();
    if (!this.root) {
      this.root = this.document.createElement('section');
      this.root.className = 'sbid-powertoys-acords';
      this.root.setAttribute('aria-label', 'Llista d’acords');
      this.root.innerHTML = `
        <h3>Acords</h3>
        <p class="sbid-powertoys-acords__intro">Clica l’ID del quadern per consultar-ne les dades.</p>
        <button class="sbid-powertoys-button sbid-powertoys-button--primary" type="button">Actualitza els acords</button>
        <p class="sbid-powertoys-status" role="status" aria-live="polite"></p>
        <p class="sbid-powertoys-acords__error sbid-powertoys-error" role="alert"></p>
        <div class="sbid-powertoys-acords__resultats sbid-powertoys-table-region" role="region" aria-label="Resultats dels acords"></div>
      `;
      this.refreshButton = this.root.querySelector('button');
      this.status = this.root.querySelector('[role="status"]');
      this.error = this.root.querySelector('[role="alert"]');
      this.results = this.root.querySelector('.sbid-powertoys-acords__resultats');
      this.refreshButton.addEventListener('click', () => this.carrega());
    }
    if (this.root.parentElement !== container) {
      container.replaceChildren(this.root);
    }
    return this.carrega();
  }

  /** Evita consultes simultànies i permet tornar-ho a intentar després d'un error. */
  async carrega() {
    if (this.carregant) return;
    this.carregant = true;
    this.refreshButton.disabled = true;
    this.results.setAttribute('aria-busy', 'true');
    this.results.removeAttribute('tabindex');
    this.results.replaceChildren();
    this.error.textContent = '';
    this.status.textContent = 'Carregant els acords del curs actual i dels cursos adjacents…';
    try {
      const acords = await this.datasource.acordsActualsIAdjacents();
      if (acords.length === 0) {
        this.status.textContent = 'No s’ha trobat cap acord.';
      } else {
        this.mostraAcords(acords);
        this.status.textContent = acords.length === 1 ? '1 acord carregat.' : `${acords.length} acords carregats.`;
      }
    } catch (error) {
      this.status.textContent = '';
      this.error.textContent = `No s’han pogut carregar els acords. ${error?.message || 'Comprova la connexió i la sessió de sBid.'} Pots tornar-ho a intentar amb «Actualitza els acords».`;
      this.logger?.error('Error en carregar la llista d’acords', error);
    } finally {
      this.carregant = false;
      this.refreshButton.disabled = false;
      this.results.setAttribute('aria-busy', 'false');
    }
  }

  /** Les dades de sBid s'insereixen com a text, mai com a HTML. */
  mostraAcords(acords) {
    const table = this.document.createElement('table');
    table.className = 'sbid-powertoys-table';
    const caption = table.createCaption();
    caption.className = 'sbid-powertoys-table__caption';
    caption.textContent = 'Acords del curs actual i dels cursos adjacents disponibles';
    const header = table.createTHead().insertRow();
    for (const [, titol] of this.columnes) {
      const cell = this.document.createElement('th');
      cell.scope = 'col';
      cell.textContent = titol;
      header.append(cell);
    }
    const body = table.createTBody();
    for (const acord of acords) {
      const row = body.insertRow();
      for (const [camp] of this.columnes) {
        const cell = row.insertCell();
        cell.textContent = acord[camp] ?? '—';
        if (camp === 'quadern_id' && this.detallQuadern) {
          const id = String(acord.quadern_id ?? '').trim();
          if (/^\d+$/.test(id) && !/^0+$/.test(id)) {
            const button = this.document.createElement('button');
            button.type = 'button';
            button.className = 'sbid-powertoys-acords__quadern sbid-powertoys-button sbid-powertoys-button--link';
            button.textContent = id;
            button.setAttribute('aria-label', `Veure el quadern ${id}`);
            button.addEventListener('click', () => {
              const container = this.root.parentElement;
              this.detallQuadern.render(container, acord, () => {
                this.detallQuadern.desmunta();
                container.replaceChildren(this.root);
                button.focus();
              });
            });
            cell.replaceChildren(button);
          } else {
            cell.title = 'Aquest acord no té cap quadern disponible.';
          }
        }
      }
    }
    this.results.replaceChildren(table);
    this.results.tabIndex = 0;
  }
}
