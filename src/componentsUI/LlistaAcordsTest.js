import { CLAU_ACORDS } from '../datasources/MemoriaCau.js';
import { coincideixAlumne, normalitzaCerca, termesCerca } from '../cerca.js';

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
    this.filesAcords = [];
    this.taulaAcords = null;
    this.searchInput = null;
    this.searchClear = null;
    this.searchSummary = null;
    this.searchTimer = null;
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
      <div class="sbid-powertoys-acords__accions">
        <button class="sbid-powertoys-button sbid-powertoys-button--primary" type="button">Actualitza els acords</button>
        <div class="sbid-powertoys-cerca" role="search" aria-labelledby="sbid-powertoys-acords-cerca-etiqueta">
          <label class="sbid-powertoys-cerca__label" id="sbid-powertoys-acords-cerca-etiqueta" for="sbid-powertoys-acords-cerca-input">Cerca un alumne</label>
          <div class="sbid-powertoys-cerca__controls">
            <input class="sbid-powertoys-cerca__input" id="sbid-powertoys-acords-cerca-input" type="search" placeholder="Nom o cognoms de l’alumne" title="Escriu una part del nom o dels cognoms. La cerca no distingeix majúscules ni accents." maxlength="200" autocomplete="off" autocapitalize="none" spellcheck="false" enterkeyhint="search" aria-controls="sbid-powertoys-acords-resultats">
            <button class="sbid-powertoys-button sbid-powertoys-button--outline-secondary sbid-powertoys-cerca__neteja" type="button" aria-label="Neteja la cerca" title="Neteja la cerca i mostra tots els resultats" hidden>Neteja</button>
          </div>
        </div>
      </div>
      <p class="sbid-powertoys-status" role="status" aria-live="polite"></p>
      <p class="sbid-powertoys-acords__error sbid-powertoys-error" role="alert"></p>
      <p class="sbid-powertoys-cerca__resum" role="status" aria-live="polite" aria-atomic="true"></p>
      <div class="sbid-powertoys-acords__resultats sbid-powertoys-table-region" id="sbid-powertoys-acords-resultats" role="region" aria-label="Resultats dels acords"></div>
    `;
    this.refreshButton = this.root.querySelector('button');
    this.status = this.root.querySelector('[role="status"]');
    this.error = this.root.querySelector('[role="alert"]');
    this.results = this.root.querySelector('.sbid-powertoys-acords__resultats');
    this.searchBox = this.root.querySelector('.sbid-powertoys-cerca');
    this.searchInput = this.root.querySelector('.sbid-powertoys-cerca__input');
    this.searchClear = this.root.querySelector('.sbid-powertoys-cerca__neteja');
    this.searchSummary = this.root.querySelector('.sbid-powertoys-cerca__resum');
    this.refreshButton.addEventListener('click', () => this.carrega({ forca: true }));
    this.searchInput.addEventListener('input', () => this.enCanviaCerca());
    this.searchInput.addEventListener('search', () => this.enCanviaCerca({ immediat: true }));
    this.searchInput.addEventListener('keydown', event => {
      if (event.key === 'Enter') {
        event.preventDefault();
        this.enCanviaCerca({ immediat: true });
      }
    });
    this.searchClear.addEventListener('click', () => this.netejaCerca({ enfocar: true }));
    this.searchBox.addEventListener('keydown', event => {
      // Escape neteja la cerca sense tancar l'overlay; amb el camp buit, el
      // gestor del document tanca l'overlay com sempre.
      if (event.key === 'Escape' && this.searchInput.value !== '') {
        event.preventDefault();
        event.stopPropagation();
        this.netejaCerca({ enfocar: true });
      }
    });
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
    this.searchInput.value = typeof estat.cerca === 'string' ? estat.cerca.slice(0, 200) : '';
    this.searchClear.hidden = this.searchInput.value === '';
    this.acords = entrada.dades;
    if (!entrada.dades.length) {
      this.results.replaceChildren();
      this.results.removeAttribute('tabindex');
      this.botoDe = new Map();
      this.filesAcords = [];
      this.taulaAcords = null;
      this.aplicaCerca();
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
    this.netejaResumCerca({ pendent: true });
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
        this.filesAcords = [];
        this.taulaAcords = null;
        this.aplicaCerca();
        this.status.textContent = this.textEstat(acords, minuts);
      } else {
        this.mostraAcords(acords);
        this.status.textContent = this.textEstat(acords, minuts);
      }
      this.status.title = AJUDA_ANTIGUITAT;
    } catch (error) {
      if (consulta !== this.consulta) return;
      this.status.textContent = '';
      this.netejaResumCerca();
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
    this.filesAcords = [];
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
      this.filesAcords.push({ acord, row, nomNormalitzat: normalitzaCerca(acord?.alumne) });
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
    this.taulaAcords = table;
    this.results.replaceChildren(table);
    this.results.tabIndex = 0;
    this.aplicaCerca();
  }

  /** Buida el recompte de la cerca; amb `pendent`, avisa que s'aplicarà en acabar la càrrega. */
  netejaResumCerca({ pendent = false } = {}) {
    if (!this.searchSummary) return;
    this.searchSummary.classList.remove('sbid-powertoys-cerca__resum--buit');
    const text = this.searchInput?.value.trim() ?? '';
    this.searchSummary.textContent = pendent && text ? 'La cerca s’aplicarà quan acabi la càrrega.' : '';
  }

  /** Text del recompte: buit sense cerca ni dades, avís si no hi ha cap coincidència. */
  actualitzaResumCerca(termes, visibles) {
    if (!this.searchSummary) return;
    this.searchSummary.classList.remove('sbid-powertoys-cerca__resum--buit');
    if (termes.length === 0 || this.filesAcords.length === 0) {
      this.searchSummary.textContent = '';
      return;
    }
    if (visibles === 0) {
      this.searchSummary.classList.add('sbid-powertoys-cerca__resum--buit');
      const text = String(this.searchInput?.value ?? '').trim();
      this.searchSummary.textContent = `No s’ha trobat cap alumne que coincideixi amb «${text}». Prova amb un altre nom o neteja la cerca.`;
      return;
    }
    this.searchSummary.textContent = visibles === 1
      ? '1 acord coincideix amb la cerca.'
      : `${visibles} acords coincideixen amb la cerca.`;
  }

  /**
   * Filtra les files pel nom de l'alumne sense re-renderitzar: només canvia
   * `hidden` de cada fila i, si cap coincideix, amaga la taula sencera.
   */
  aplicaCerca({ interaccio = false } = {}) {
    if (!this.root) return;
    const termes = termesCerca(this.searchInput?.value);
    let visibles = 0;
    for (const { row, nomNormalitzat } of this.filesAcords) {
      const amagat = termes.length > 0 && !coincideixAlumne(nomNormalitzat, termes);
      row.hidden = amagat;
      if (!amagat) visibles += 1;
    }
    if (this.taulaAcords && this.results.contains(this.taulaAcords)) {
      const amagaTaula = termes.length > 0 && visibles === 0;
      this.taulaAcords.hidden = amagaTaula;
      if (amagaTaula) this.results.removeAttribute('tabindex');
      else this.results.tabIndex = 0;
    }
    this.actualitzaResumCerca(termes, visibles);
    if (interaccio) this.onCanviaVista?.();
  }

  /** Buida la cerca, torna el filtre inicial i, si cal, el focus al camp. */
  netejaCerca({ enfocar = false, desa = true } = {}) {
    if (!this.searchInput) return;
    if (this.searchTimer) {
      clearTimeout(this.searchTimer);
      this.searchTimer = null;
    }
    this.searchInput.value = '';
    this.searchClear.hidden = true;
    this.aplicaCerca();
    if (this.searchSummary) this.searchSummary.textContent = 'Es mostren tots els acords.';
    if (enfocar) this.searchInput.focus({ preventScroll: true });
    if (desa) this.onCanviaVista?.();
  }

  /** Actualitza el botó de neteja i programa l'aplicació del filtre. */
  enCanviaCerca({ immediat = false } = {}) {
    this.searchClear.hidden = this.searchInput.value === '';
    if (this.searchTimer) {
      clearTimeout(this.searchTimer);
      this.searchTimer = null;
    }
    if (immediat) {
      this.aplicaCerca({ interaccio: true });
      return;
    }
    this.searchTimer = setTimeout(() => {
      this.searchTimer = null;
      this.aplicaCerca({ interaccio: true });
    }, 150);
  }
}
