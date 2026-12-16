import { dataCurta } from '../dates.js';
import { coincideixAlumne, normalitzaCerca, termesCerca } from '../cerca.js';
import { CLAU_DASHBOARD } from '../datasources/MemoriaCau.js';
import { BlocHores } from './BlocHores.js';
import { InformesMensuals } from './InformesMensuals.js';

/** Columnes de cada taula: clau d'ordenació (null si no s'hi pot ordenar) i etiqueta. */
const COLUMNES = [
  ['alumne', 'Alumne'],
  [null, 'Dates i incidències'],
  ['progres', 'Progrés'],
  ['noInformats', 'Dies no informats'],
];

const AJUDA_ANTIGUITAT = 'Les dades es reconsultaran passats 10 min o abans amb «Actualitza» o «Recarrega tot».';

/**
 * Mostra els quaderns agrupats per estat i estudi. Cada taula s'ordena pel
 * seu compte en clicar les capçaleres d'Alumne, Progrés o Dies no informats.
 */
export class Dashboard {
  constructor({
    document, datasource, detallQuadern, agenda = null, informes = null,
    blocHores, informesMensuals, logger, memoriaCau = null, onCanviaVista = () => {},
  } = {}) {
    this.document = document;
    this.datasource = datasource;
    this.detallQuadern = detallQuadern;
    this.agenda = agenda;
    this.informes = informes;
    this.blocHores = blocHores ?? new BlocHores({ document });
    this.informesMensuals = informesMensuals ?? new InformesMensuals({ document });
    this.logger = logger;
    this.memoriaCau = memoriaCau;
    this.onCanviaVista = onCanviaVista;
    this.ordreTaules = new Map();
    this.grups = [];
    this.botoDe = new Map();
    this.resumDies = new Map();
    this.root = null;
    this.container = null;
    this.carregant = false;
    this.consulta = 0;
    this.ordre = [];
    this.ordreNavegable = [];
    this.seccionsEstudi = [];
    this.searchInput = null;
    this.searchClear = null;
    this.searchSummary = null;
    this.searchTimer = null;
    this.scrollLlista = 0;
    this.peticionsResumDies = new Map();
    this.periodes = new Map();
    this.codisAcords = new Map();
  }

  /** Crea l'estructura del Dashboard una sola vegada. */
  asseguraRoot() {
    if (this.root) return;
    this.root = this.document.createElement('section');
    this.root.className = 'sbid-powertoys-dashboard';
    this.root.setAttribute('aria-label', 'Dashboard');
    this.root.innerHTML = `
      <h3>Dashboard</h3>
      <p class="sbid-powertoys-dashboard__intro">Quaderns dels acords del curs actual i dels cursos adjacents. Clica l’alumne per veure el quadern.</p>
      <div class="sbid-powertoys-dashboard__accions">
        <button class="sbid-powertoys-button sbid-powertoys-button--primary" type="button">Actualitza els quaderns</button>
        <div class="sbid-powertoys-cerca" role="search" aria-labelledby="sbid-powertoys-dashboard-cerca-etiqueta">
          <label class="sbid-powertoys-cerca__label" id="sbid-powertoys-dashboard-cerca-etiqueta" for="sbid-powertoys-dashboard-cerca-input">Cerca un alumne</label>
          <div class="sbid-powertoys-cerca__controls">
            <input class="sbid-powertoys-cerca__input" id="sbid-powertoys-dashboard-cerca-input" type="search" placeholder="Nom o cognoms de l’alumne" title="Escriu una part del nom o dels cognoms. La cerca no distingeix majúscules ni accents." maxlength="200" autocomplete="off" autocapitalize="none" spellcheck="false" enterkeyhint="search" aria-controls="sbid-powertoys-dashboard-resultats">
            <button class="sbid-powertoys-button sbid-powertoys-button--outline-secondary sbid-powertoys-cerca__neteja" type="button" aria-label="Neteja la cerca" title="Neteja la cerca i mostra tots els resultats" hidden>Neteja</button>
          </div>
        </div>
      </div>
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
      <p class="sbid-powertoys-cerca__resum" role="status" aria-live="polite" aria-atomic="true"></p>
      <div class="sbid-powertoys-dashboard__resultats" id="sbid-powertoys-dashboard-resultats"></div>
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

  render(container, { forca = false } = {}) {
    this.detallQuadern.desmunta();
    this.asseguraRoot();
    this.container = container;
    container.replaceChildren(this.root);
    return this.carrega({ forca });
  }

  /**
   * Restaura el Dashboard des de la memòria cau sense cap consulta. Retorna
   * `false` si la llista no hi és o està caducada.
   */
  restaura(container, estat = {}) {
    const entrada = this.memoriaCau?.llegeix?.(CLAU_DASHBOARD);
    if (!entrada || !Array.isArray(entrada.dades)) return false;
    this.consulta += 1;
    this.detallQuadern.desmunta();
    this.asseguraRoot();
    this.container = container;
    container.replaceChildren(this.root);
    this.carregant = false;
    this.refreshButton.disabled = false;
    this.loadingProgress.hidden = true;
    this.results.setAttribute('aria-busy', 'false');
    this.results.replaceChildren();
    this.error.textContent = '';
    this.searchInput.value = typeof estat.cerca === 'string' ? estat.cerca.slice(0, 200) : '';
    this.searchClear.hidden = this.searchInput.value === '';
    this.recuperaOrdre(estat.ordre);
    this.mostraQuaderns(entrada.dades);
    this.status.textContent = this.textEstat(entrada.dades, entrada.minuts);
    this.status.title = AJUDA_ANTIGUITAT;
    const scroll = Number.isFinite(estat.scroll) ? estat.scroll : 0;
    this.scrollLlista = scroll;
    container.scrollTop = scroll;
    return true;
  }

  /** Recupera l'ordre desat de cada taula, ignorant entrades invàlides. */
  recuperaOrdre(ordre) {
    this.ordreTaules = new Map();
    if (!ordre || typeof ordre !== 'object' || Array.isArray(ordre)) return;
    for (const [clau, valor] of Object.entries(ordre)) {
      if (!valor || typeof valor !== 'object') continue;
      if (!['alumne', 'progres', 'noInformats'].includes(valor.criteri)) continue;
      this.ordreTaules.set(clau, {
        criteri: valor.criteri,
        descendent: Boolean(valor.descendent),
      });
    }
  }

  /** Ordre actual de cada taula en forma desable a l'estat de navegació. */
  ordreDesat() {
    return Object.fromEntries([...this.ordreTaules].map(([clau, ordre]) => [
      clau,
      { criteri: ordre.criteri, descendent: Boolean(ordre.descendent) },
    ]));
  }

  /** Text de l'estat amb l'etiqueta d'antiguitat quan les dades són de la cau. */
  textEstat(quaderns, minuts = 0) {
    const edat = Number.isFinite(minuts) && minuts > 0 ? ` fa ${minuts} min` : '';
    if (quaderns.length === 0) {
      return edat ? `No s’ha trobat cap quadern (${edat.trim()}).` : 'No s’ha trobat cap quadern.';
    }
    const base = quaderns.length === 1 ? '1 quadern carregat' : `${quaderns.length} quaderns carregats`;
    return edat ? `${base}${edat}` : `${base}.`;
  }

  /** Obté la llista de quaderns de la cau o del datasource. */
  async obteQuaderns(forca, onProgress) {
    if (!this.memoriaCau) {
      return { quaderns: await this.datasource.llistaQuaderns(onProgress), minuts: 0 };
    }
    const { dades, minuts } = await this.memoriaCau.obte(
      CLAU_DASHBOARD,
      () => this.datasource.llistaQuaderns(onProgress, { forca }),
      { forca },
    );
    return { quaderns: dades, minuts };
  }

  async carrega({ forca = false } = {}) {
    if (this.carregant && !forca) return;
    const consulta = ++this.consulta;
    this.carregant = true;
    this.refreshButton.disabled = true;
    this.results.setAttribute('aria-busy', 'true');
    this.results.replaceChildren();
    this.error.textContent = '';
    this.status.textContent = '';
    this.netejaResumCerca({ pendent: true });
    this.iniciaProgres();
    try {
      const { quaderns, minuts } = await this.obteQuaderns(forca, progres => {
        if (consulta === this.consulta) this.actualitzaProgres(progres);
      });
      if (consulta !== this.consulta) return;
      this.mostraQuaderns(quaderns);
      this.status.textContent = this.textEstat(quaderns, minuts);
      this.status.title = AJUDA_ANTIGUITAT;
    } catch (error) {
      if (consulta !== this.consulta) return;
      this.status.textContent = '';
      this.netejaResumCerca();
      this.error.textContent = `No s’han pogut carregar els quaderns. ${error?.message || 'Comprova la connexió i la sessió de sBid.'} Pots tornar-ho a intentar amb «Actualitza els quaderns».`;
      this.logger?.error('Error en carregar el Dashboard', error);
    } finally {
      if (consulta === this.consulta) {
        this.loadingProgress.hidden = true;
        this.carregant = false;
        this.refreshButton.disabled = false;
        this.results.setAttribute('aria-busy', 'false');
      }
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
    this.grups = [];
    this.seccionsEstudi = [];
    this.botoDe = new Map();
    this.resumDies = new Map();
    this.peticionsResumDies = new Map();
    this.periodes = this.periodesAlumnes(quaderns);
    this.codisAcords = this.codisAcordsAlumnes(quaderns);
    this.peticioInformes = null;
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
    const columnes = COLUMNES.filter(([clau]) => clau !== 'noInformats' || this.agenda);
    const prioritat = estat => estat === 'Pendent' ? 0 : estat === 'Qualificat' ? 2 : 1;
    for (const [estudi, estats] of [...estudis].sort(([a], [b]) => ordre.compare(a, b))) {
      const studySection = this.document.createElement('section');
      studySection.className = 'sbid-powertoys-dashboard__study';
      const studyHeading = this.document.createElement('h4');
      studyHeading.className = 'sbid-powertoys-dashboard__study-title';
      studyHeading.textContent = estudi;
      studySection.append(studyHeading);
      const grupsEstudi = [];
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
        const clauTaula = `${estudi}\n${estat}`;
        if (!this.ordreTaules.has(clauTaula)) this.ordreTaules.set(clauTaula, { criteri: 'alumne', descendent: false });
        const taula = { body: null, files: [], capcaleres: [], ordre: this.ordreTaules.get(clauTaula), section };
        const header = table.createTHead().insertRow();
        for (const [clau, label] of columnes) {
          const th = this.document.createElement('th');
          th.scope = 'col';
          if (clau) {
            th.dataset.ordre = clau;
            const boto = this.document.createElement('button');
            boto.type = 'button';
            boto.className = 'sbid-powertoys-table__ordena';
            boto.dataset.etiqueta = label;
            boto.addEventListener('click', () => this.ordenaPer(taula, clau));
            th.append(boto);
            taula.capcaleres.push(th);
          } else {
            th.textContent = label;
          }
          header.append(th);
        }
        const body = table.createTBody();
        taula.body = body;
        const { files } = taula;
        for (const quadern of grup) {
          const row = this.document.createElement('tr');
          const button = this.document.createElement('button');
          button.type = 'button';
          button.className = 'sbid-powertoys-dashboard__alumne sbid-powertoys-button sbid-powertoys-button--link';
          button.textContent = quadern.dades['Alumne/a'] || '—';
          button.setAttribute('aria-label', `${button.textContent}: veure el quadern ${quadern.quadern_id}`);
          button.addEventListener('click', () => {
            this.scrollLlista = this.container.scrollTop;
            this.obreQuadern(quadern);
          });
          this.botoDe.set(quadern, button);
          const alumne = row.insertCell();
          alumne.dataset.label = 'Alumne';
          alumne.append(button);
          const targetaHores = this.blocHores.render(quadern);
          const dates = row.insertCell();
          dates.dataset.label = 'Dates i incidències';
          this.mostraDatesIncidencies(dates, quadern, targetaHores);
          const hores = row.insertCell();
          hores.dataset.label = 'Progrés';
          hores.append(targetaHores);
          if (this.agenda) {
            const noInformats = row.insertCell();
            noInformats.dataset.label = 'Dies no informats';
            noInformats.className = 'sbid-powertoys-dashboard__no-informats';
            this.mostraDiesNoInformats(noInformats, quadern);
          }
          files.push({ quadern, row, nomNormalitzat: normalitzaCerca(quadern.dades['Alumne/a']) });
        }
        this.grups.push(taula);
        grupsEstudi.push(taula);
        this.pintaCapcaleres(taula);
        region.append(table);
        section.append(heading, region);
        studySection.append(section);
      }
      this.seccionsEstudi.push({ section: studySection, grups: grupsEstudi });
      this.results.append(studySection);
    }
    this.aplicaOrdre();
    this.aplicaCerca();
  }

  /**
   * Noms dels alumnes dels quaderns carregats, tal com els mostra sBid, sense
   * repeticions i en ordre alfabètic. Buit si el Dashboard encara no ha carregat.
   */
  nomsAlumnes() {
    const noms = new Set(this.ordre.map(quadern => String(quadern.dades['Alumne/a'] ?? '').trim()).filter(Boolean));
    return [...noms].sort(new Intl.Collator('ca', { sensitivity: 'base' }).compare);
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
    if (termes.length === 0 || this.ordre.length === 0) {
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
      ? '1 quadern coincideix amb la cerca.'
      : `${visibles} quaderns coincideixen amb la cerca.`;
  }

  /**
   * Filtra les files pel nom de l'alumne sense re-renderitzar: només canvia
   * `hidden` de cada fila i amaga els grups i estudis sense coincidències.
   */
  aplicaCerca({ interaccio = false } = {}) {
    if (!this.root) return;
    const termes = termesCerca(this.searchInput?.value);
    let visibles = 0;
    for (const { files, section } of this.grups) {
      let recompteGrup = 0;
      for (const fila of files) {
        const amagat = termes.length > 0 && !coincideixAlumne(fila.nomNormalitzat, termes);
        fila.row.hidden = amagat;
        if (!amagat) recompteGrup += 1;
      }
      section.hidden = recompteGrup === 0;
      visibles += recompteGrup;
    }
    for (const { section, grups } of this.seccionsEstudi) {
      section.hidden = grups.every(grup => grup.section.hidden);
    }
    this.actualitzaOrdreNavegable();
    this.actualitzaResumCerca(termes, visibles);
    if (interaccio) this.onCanviaVista?.();
  }

  /** Seqüència de quaderns amb fila visible; és la que navega la fitxa. */
  actualitzaOrdreNavegable() {
    this.ordreNavegable = this.grups.flatMap(({ files }) => files
      .filter(({ row }) => !row.hidden)
      .map(({ quadern }) => quadern));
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
    if (this.searchSummary) this.searchSummary.textContent = 'Es mostren tots els quaderns.';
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

  /** Canvia el criteri d'una taula; repetir-lo inverteix el sentit. */
  ordenaPer(taula, criteri) {
    const { ordre } = taula;
    if (criteri === ordre.criteri) {
      ordre.descendent = !ordre.descendent;
    } else {
      ordre.criteri = criteri;
      ordre.descendent = false;
    }
    this.pintaCapcaleres(taula);
    this.aplicaOrdre();
  }

  pintaCapcaleres({ capcaleres, ordre }) {
    for (const th of capcaleres) {
      const boto = th.querySelector('button');
      const actiu = th.dataset.ordre === ordre.criteri;
      if (actiu) th.setAttribute('aria-sort', ordre.descendent ? 'descending' : 'ascending');
      else th.removeAttribute('aria-sort');
      boto.textContent = `${boto.dataset.etiqueta} ${actiu ? (ordre.descendent ? '↓' : '↑') : '↕'}`;
      boto.title = actiu ? 'Inverteix l’ordre' : `Ordena per ${boto.dataset.etiqueta.toLowerCase()}`;
    }
  }

  /**
   * Valor d'ordenació d'un quadern; null vol dir «sense dada» i va sempre al
   * final.
   */
  valorOrdre(quadern, criteri) {
    if (criteri === 'progres') return this.blocHores.progres(quadern);
    if (criteri === 'noInformats') {
      const resultat = this.resumDies.get(quadern.alumne_id);
      return !resultat || resultat.error ? null : resultat.noInformats;
    }
    return null;
  }

  /** Reordena les files de cada taula i la seqüència de navegació entre alumnes. */
  aplicaOrdre() {
    const collator = new Intl.Collator('ca', { sensitivity: 'base', numeric: true });
    const perNom = (a, b) => collator.compare(a.dades['Alumne/a'], b.dades['Alumne/a'])
      || collator.compare(a.quadern_id, b.quadern_id);
    const enfocat = this.document.activeElement;
    this.ordre = [];
    for (const { body, files, ordre: { criteri, descendent } } of this.grups) {
      const sentit = descendent ? -1 : 1;
      files.sort(({ quadern: a }, { quadern: b }) => {
        if (criteri === 'alumne') return sentit * perNom(a, b);
        const [va, vb] = [this.valorOrdre(a, criteri), this.valorOrdre(b, criteri)];
        if (va === null || vb === null) return (va === null) - (vb === null) || perNom(a, b);
        return sentit * (va < vb ? -1 : va > vb ? 1 : 0) || perNom(a, b);
      });
      body.append(...files.map(fila => fila.row));
      this.ordre.push(...files.map(fila => fila.quadern));
    }
    // Moure una fila pot fer perdre el focus del seu botó.
    if (enfocat?.isConnected && this.root?.contains(enfocat) && this.document.activeElement !== enfocat) {
      enfocat.focus({ preventScroll: true });
    }
    this.actualitzaOrdreNavegable();
  }

  /** Quadern carregat a la llista pel seu ID, o null si no hi és. */
  quadernPerId(quadernId) {
    return this.ordre.find(quadern => String(quadern.quadern_id) === String(quadernId)) ?? null;
  }

  /** Obre la fitxa d'un quadern i permet passar als alumnes veïns visibles de la llista. */
  obreQuadern(quadern, enfoca = 'torna') {
    // La navegació anterior/següent segueix el filtratge; si el quadern no hi
    // és (restauració excepcional), es mostra sense veïns.
    let llista = this.ordreNavegable;
    let index = llista.indexOf(quadern);
    if (index === -1) {
      llista = [quadern];
      index = 0;
    }
    const nom = item => item.dades['Alumne/a'] || '—';
    const anterior = index > 0 ? llista[index - 1] : null;
    const seguent = index + 1 < llista.length ? llista[index + 1] : null;
    this.detallQuadern.render(this.container, quadern, () => {
      this.detallQuadern.desmunta();
      this.container.replaceChildren(this.root);
      this.botoDe.get(quadern)?.focus({ preventScroll: true });
      this.container.scrollTop = this.scrollLlista;
      this.onCanviaVista?.();
    }, {
      textTorna: '← Torna a la llista de quaderns',
      navegacio: {
        anterior: anterior && { etiqueta: nom(anterior), onClick: () => this.obreQuadern(anterior, 'anterior') },
        seguent: seguent && { etiqueta: nom(seguent), onClick: () => this.obreQuadern(seguent, 'seguent') },
      },
      enfoca,
    });
    this.onCanviaVista?.();
  }

  /**
   * Mostra tots els acords del quadern, estiguin en curs o no: les dates i
   * incidències de cadascun (amb l'estat si no és «En curs») i, si hi ha
   * datasource d'informes periòdics, els seus informes. Si n'hi ha de passats
   * sense realitzar, marca l'avís a la targeta d'hores de la fila.
   */
  mostraDatesIncidencies(cell, quadern, targetaHores) {
    const acords = quadern.acords ?? [];
    if (!acords.length) {
      cell.textContent = '—';
      return;
    }
    const pendents = [];
    for (const acord of acords) {
      const estat = String(acord?.estat ?? '').trim();
      const bloc = this.document.createElement('div');
      bloc.className = 'sbid-powertoys-dashboard__acord';
      if (estat === 'En curs') bloc.classList.add('sbid-powertoys-dashboard__acord--en-curs');
      const dates = this.document.createElement('span');
      dates.className = 'sbid-powertoys-dashboard__dates';
      dates.textContent = acord?.dates || '—';
      bloc.append(dates);
      if (estat && estat !== 'En curs') {
        const etiqueta = this.document.createElement('span');
        etiqueta.className = 'sbid-powertoys-dashboard__estat-acord';
        etiqueta.textContent = estat;
        bloc.append(' ', etiqueta);
      }
      const codi = this.codiAcord(acord);
      if (this.informes && codi) {
        const contenidor = this.document.createElement('div');
        contenidor.className = 'sbid-powertoys-dashboard__informes';
        contenidor.setAttribute('aria-busy', 'true');
        bloc.append(contenidor);
        pendents.push({ codi, contenidor });
      }
      cell.append(bloc);
    }
    if (!pendents.length) return;
    this.informesPeriodics().then(informes => {
      let endarrerits = 0;
      for (const { codi, contenidor } of pendents) {
        const propis = (informes ?? []).filter(informe => informe.codi_acord === codi);
        if (propis.length) contenidor.append(this.informesMensuals.render(propis));
        endarrerits += this.informesMensuals.endarrerits(propis).length;
        contenidor.setAttribute('aria-busy', 'false');
      }
      if (endarrerits) {
        this.blocHores.marcaAlerta(targetaHores, endarrerits === 1
          ? 'Hi ha 1 informe periòdic passat sense realitzar'
          : `Hi ha ${endarrerits} informes periòdics passats sense realitzar`);
      }
    });
  }

  /** Una sola consulta d'informes per render; si falla, s'avisa i es resol amb null. */
  informesPeriodics() {
    if (!this.peticioInformes) {
      const status = this.status;
      this.peticioInformes = Promise.resolve().then(() => this.informes.informesPeriodics()).catch(error => {
        this.logger?.error('Error en consultar els informes periòdics', error);
        status.textContent = `${status.textContent} No s’han pogut carregar els informes periòdics.`.trim();
        return null;
      });
    }
    return this.peticioInformes;
  }

  /**
   * Període de pràctiques de cada alumne (`alumne_id` → `{ des, fins }` en
   * ISO): la data més antiga i la més nova que apareixen al text de dates
   * dels acords de tots els seus quaderns. Acota els mesos d'agenda a consultar.
   */
  periodesAlumnes(quaderns) {
    const periodes = new Map();
    for (const quadern of quaderns) {
      if (!quadern.alumne_id) continue;
      for (const acord of quadern.acords ?? []) {
        for (const [, dia, mes, any] of String(acord?.dates ?? '').matchAll(/\b(\d{2})\/(\d{2})\/(\d{4})\b/g)) {
          const data = `${any}-${mes}-${dia}`;
          const periode = periodes.get(quadern.alumne_id) ?? { des: data, fins: data };
          if (data < periode.des) periode.des = data;
          if (data > periode.fins) periode.fins = data;
          periodes.set(quadern.alumne_id, periode);
        }
      }
    }
    return periodes;
  }

  /** Codi d'un acord: el seu `document` és «codi / codi provisional». */
  codiAcord(acord) {
    return String(acord?.document ?? '').split('/')[0].trim();
  }

  /** Codis dels acords de tots els quaderns de cada alumne (`alumne_id` → `Set`). */
  codisAcordsAlumnes(quaderns) {
    const codis = new Map();
    for (const { alumne_id, acords } of quaderns) {
      if (!alumne_id) continue;
      if (!codis.has(alumne_id)) codis.set(alumne_id, new Set());
      for (const acord of acords ?? []) {
        const codi = this.codiAcord(acord);
        if (codi) codis.get(alumne_id).add(codi);
      }
    }
    return codis;
  }

  /**
   * Mesos (YYYYMM) amb tots els informes periòdics d'aquests acords
   * realitzats: no cal consultar-ne l'agenda. Buit si no hi ha informes.
   */
  mesosRealitzats(informes, codis) {
    const realitzats = new Map();
    for (const { codi_acord, mes, estat } of informes ?? []) {
      if (!mes || !codis?.has(codi_acord)) continue;
      realitzats.set(mes, (realitzats.get(mes) ?? true) && estat === 'realitzat');
    }
    return new Set([...realitzats].filter(([, realitzat]) => realitzat).map(([mes]) => mes));
  }

  /** Consulta l'agenda d'un alumne sense els mesos amb l'informe realitzat. */
  async consultaResumDies(alumne_id) {
    const periode = this.periodes.get(alumne_id);
    const codis = this.codisAcords.get(alumne_id);
    const informes = this.informes && codis?.size ? await this.informesPeriodics() : null;
    return this.agenda.resumDies(alumne_id, { ...periode, mesosOmesos: this.mesosRealitzats(informes, codis) });
  }

  /**
   * Omple la cel·la amb els dies no informats de l'alumne (dies amb tasques
   * sense marcar anteriors a avui) i, a sota, l'últim dia marcat si es coneix.
   * Una sola consulta per render i alumne; `—` si falla.
   */
  mostraDiesNoInformats(cell, quadern) {
    const { alumne_id } = quadern;
    if (!alumne_id) {
      cell.textContent = '—';
      return;
    }
    cell.textContent = '…';
    const resumDies = this.resumDies;
    let peticio = this.peticionsResumDies.get(alumne_id);
    if (!peticio) {
      peticio = this.consultaResumDies(alumne_id).then(
        resum => resum,
        error => {
          this.logger?.error('Error en consultar els dies no informats', error);
          return { error: true };
        },
      ).then(resultat => {
        resumDies.set(alumne_id, resultat);
        // Una recàrrega posterior substitueix el mapa: no cal reordenar.
        if (resumDies === this.resumDies && this.grups.some(grup => grup.ordre.criteri === 'noInformats')) this.aplicaOrdre();
        return resultat;
      });
      this.peticionsResumDies.set(alumne_id, peticio);
    }
    peticio.then(resultat => {
      if (resultat.error) {
        cell.textContent = '—';
        return;
      }
      const recompte = this.document.createElement('span');
      recompte.className = 'sbid-powertoys-dashboard__no-informats-recompte';
      if (resultat.noInformats > 0) recompte.classList.add('sbid-powertoys-dashboard__no-informats-recompte--pendents');
      recompte.textContent = String(resultat.noInformats);
      // Un sol fill: a la vista mòbil la cel·la és una graella etiqueta/valor.
      const bloc = this.document.createElement('div');
      bloc.append(recompte);
      if (!resultat.ultimDesconegut) {
        const ultim = this.document.createElement('span');
        ultim.className = 'sbid-powertoys-dashboard__ultim-dia';
        ultim.textContent = resultat.ultim ? `Últim dia marcat: ${dataCurta(resultat.ultim)}` : 'Cap dia marcat';
        bloc.append(ultim);
      }
      cell.replaceChildren(bloc);
    }).catch(error => {
      this.logger?.error('Error en mostrar els dies no informats', error);
      cell.textContent = '—';
    });
  }
}
