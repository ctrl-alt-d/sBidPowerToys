import { CLAU_ACORDS } from '../datasources/MemoriaCau.js';

const AJUDA_ANTIGUITAT = 'Les dades es reconsultaran passats 10 min o abans amb «Actualitza» o «Recarrega tot».';

/** Mostra els acords del datasource sense dependre de la navegació de sBid. */
export class LlistaAcordsTest {
  constructor({
    document, datasource, detallQuadern, logger,
    memoriaCau = null, onCanviaVista = () => {},
  } = {}) {
    this.document = document;
    this.datasource = datasource;
    this.detallQuadern = detallQuadern;
    this.logger = logger;
    this.memoriaCau = memoriaCau;
    this.onCanviaVista = onCanviaVista;
    this.root = null;
    this.carregant = false;
    this.consulta = 0;
    this.acords = [];
    this.scrollLlista = 0;
    this.botoDe = new Map();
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

  /** Crea l'estructura de la llista una sola vegada. */
  asseguraRoot() {
    if (this.root) return;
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
    this.refreshButton.addEventListener('click', () => this.carrega({ forca: true }));
  }

  /** Munta el component al contenidor i consulta les dades en activar-lo. */
  render(container, { forca = false } = {}) {
    this.detallQuadern?.desmunta();
    this.asseguraRoot();
    if (this.root.parentElement !== container) {
      container.replaceChildren(this.root);
    }
    return this.carrega({ forca });
  }

  /**
   * Restaura la llista des de la memòria cau sense cap consulta. Retorna
   * `false` si les dades no hi són o estan caducades.
   */
  restaura(container, estat = {}) {
    const entrada = this.memoriaCau?.llegeix?.(CLAU_ACORDS);
    if (!entrada || !Array.isArray(entrada.dades)) return false;
    this.consulta += 1;
    this.detallQuadern?.desmunta();
    this.asseguraRoot();
    if (this.root.parentElement !== container) {
      container.replaceChildren(this.root);
    }
    this.carregant = false;
    this.refreshButton.disabled = false;
    this.results.setAttribute('aria-busy', 'false');
    this.error.textContent = '';
    this.acords = entrada.dades;
    if (!entrada.dades.length) {
      this.results.replaceChildren();
      this.results.removeAttribute('tabindex');
      this.botoDe = new Map();
    } else {
      this.mostraAcords(entrada.dades);
    }
    this.status.textContent = this.textEstat(entrada.dades, entrada.minuts);
    this.status.title = AJUDA_ANTIGUITAT;
    const scroll = Number.isFinite(estat.scroll) ? estat.scroll : 0;
    this.scrollLlista = scroll;
    container.scrollTop = scroll;
    return true;
  }

  /** Text de l'estat amb l'etiqueta d'antiguitat quan les dades són de la cau. */
  textEstat(acords, minuts = 0) {
    const edat = Number.isFinite(minuts) && minuts > 0 ? ` fa ${minuts} min` : '';
    if (acords.length === 0) {
      return edat ? `No s’ha trobat cap acord (${edat.trim()}).` : 'No s’ha trobat cap acord.';
    }
    const base = acords.length === 1 ? '1 acord carregat' : `${acords.length} acords carregats`;
    return edat ? `${base}${edat}` : `${base}.`;
  }

  /** Evita consultes simultànies i permet tornar-ho a intentar després d'un error. */
  async carrega({ forca = false } = {}) {
    if (this.carregant && !forca) return;
    const consulta = ++this.consulta;
    this.carregant = true;
    this.refreshButton.disabled = true;
    this.results.setAttribute('aria-busy', 'true');
    this.results.removeAttribute('tabindex');
    this.results.replaceChildren();
    this.error.textContent = '';
    this.status.textContent = 'Carregant els acords del curs actual i dels cursos adjacents…';
    try {
      let acords;
      let minuts;
      if (this.memoriaCau) {
        const resultat = await this.memoriaCau.obte(
          CLAU_ACORDS,
          () => this.datasource.acordsActualsIAdjacents(),
          { forca },
        );
        acords = resultat.dades;
        minuts = resultat.minuts;
      } else {
        acords = await this.datasource.acordsActualsIAdjacents();
        minuts = 0;
      }
      if (consulta !== this.consulta) return;
      this.acords = acords;
      if (acords.length === 0) {
        this.botoDe = new Map();
        this.status.textContent = this.textEstat(acords, minuts);
      } else {
        this.mostraAcords(acords);
        this.status.textContent = this.textEstat(acords, minuts);
      }
      this.status.title = AJUDA_ANTIGUITAT;
    } catch (error) {
      if (consulta !== this.consulta) return;
      this.status.textContent = '';
      this.error.textContent = `No s’han pogut carregar els acords. ${error?.message || 'Comprova la connexió i la sessió de sBid.'} Pots tornar-ho a intentar amb «Actualitza els acords».`;
      this.logger?.error('Error en carregar la llista d’acords', error);
    } finally {
      if (consulta === this.consulta) {
        this.carregant = false;
        this.refreshButton.disabled = false;
        this.results.setAttribute('aria-busy', 'false');
      }
    }
  }

  /** Acord de la llista pel seu quadern_id, o null si no hi és. */
  acordPerQuadern(quadernId) {
    return this.acords.find(acord => String(acord?.quadern_id ?? '').trim() === String(quadernId)) ?? null;
  }

  /** Obre la fitxa d'un acord i torna a la mateixa llista conservant el focus. */
  obreQuadern(acord, boto = this.botoDe.get(acord)) {
    if (!this.root || !this.detallQuadern) return;
    const container = this.root.parentElement;
    if (!container) return;
    this.scrollLlista = container.scrollTop;
    this.detallQuadern.render(container, acord, () => {
      this.detallQuadern.desmunta();
      container.replaceChildren(this.root);
      (boto ?? this.botoDe.get(acord))?.focus();
      container.scrollTop = this.scrollLlista;
      this.onCanviaVista?.();
    });
    this.onCanviaVista?.();
  }

  /** Les dades de sBid s'insereixen com a text, mai com a HTML. */
  mostraAcords(acords) {
    this.botoDe = new Map();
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
            button.addEventListener('click', () => this.obreQuadern(acord, button));
            cell.replaceChildren(button);
            this.botoDe.set(acord, button);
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
