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
      this.root.setAttribute('aria-label', 'Llista acords (test)');
      this.root.innerHTML = `
        <style>
          .sbid-powertoys-acords { color: #dcfce7; font: inherit; }
          .sbid-powertoys-acords h3 { margin: 0 0 12px; color: #f0fdf4; }
          .sbid-powertoys-acords button {
            padding: 6px 12px;
            border: 1px solid #4ade80;
            border-radius: 4px;
            background: #111827;
            color: #bbf7d0;
            font: inherit;
            cursor: pointer;
          }
          .sbid-powertoys-acords button:disabled { opacity: 0.6; cursor: wait; }
          .sbid-powertoys-acords button.sbid-powertoys-acords__quadern {
            padding: 0; border: 0; background: transparent; text-decoration: underline;
          }
          .sbid-powertoys-acords__quadern:hover { color: #f0fdf4; }
          .sbid-powertoys-acords button:focus-visible,
          .sbid-powertoys-acords__resultats:focus-visible {
            outline: 2px solid #f0fdf4;
            outline-offset: 2px;
          }
          .sbid-powertoys-acords__error { color: #fca5a5; }
          .sbid-powertoys-acords__resultats { overflow: auto; max-height: 65vh; }
          .sbid-powertoys-acords table {
            width: 100%; border-collapse: collapse; font: inherit; color: inherit;
          }
          .sbid-powertoys-acords caption { text-align: left; padding: 8px 0; }
          .sbid-powertoys-acords th, .sbid-powertoys-acords td {
            border: 1px solid #334155;
            padding: 8px 12px;
            text-align: left;
            vertical-align: top;
            min-width: 100px;
          }
          .sbid-powertoys-acords th {
            position: sticky; top: 0; background: #172033; color: #f0fdf4;
          }
        </style>
        <h3>Llista acords (test)</h3>
        <p>Clica l’ID del quadern per consultar-ne les dades.</p>
        <button type="button">Actualitza els acords</button>
        <p role="status" aria-live="polite"></p>
        <p class="sbid-powertoys-acords__error" role="alert"></p>
        <div class="sbid-powertoys-acords__resultats" role="region" aria-label="Resultats dels acords"></div>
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
    table.createCaption().textContent = 'Acords del curs actual i dels cursos adjacents disponibles';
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
            button.className = 'sbid-powertoys-acords__quadern';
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
