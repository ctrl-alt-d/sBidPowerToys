import { clauQuadern } from '../datasources/MemoriaCau.js';
import { BlocHores } from './BlocHores.js';

/** Camps de la capçalera de sBid que la fitxa ja mostra en un lloc propi. */
const CAMPS_DESTACATS = new Set([
  'Alumne/a', 'Estudi', 'Estat Quadern', "Hores curriculars de l'estada a l'empresa", 'Exempció',
]);

const AJUDA_ANTIGUITAT = 'Les dades es reconsultaran passats 10 min o abans amb «Actualitza» o «Recarrega tot».';

/**
 * Mostra la fitxa d'un quadern: capçalera amb l'alumne, hores i acords al
 * costat de l'agenda, i la resta de dades de sBid al final.
 */
export class DetallQuadern {
  constructor({ document, datasource, agendaCalendari = null, blocHores, logger, memoriaCau = null } = {}) {
    this.document = document;
    this.datasource = datasource;
    this.agendaCalendari = agendaCalendari;
    this.blocHores = blocHores ?? new BlocHores({ document });
    this.logger = logger;
    this.memoriaCau = memoriaCau;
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
      <div class="sbid-powertoys-quadern__barra">
        <button class="sbid-powertoys-button sbid-powertoys-button--outline-secondary" type="button" data-action="torna">← Torna a la llista d’acords</button>
        <div class="sbid-powertoys-quadern__navegacio" hidden>
          <button class="sbid-powertoys-button sbid-powertoys-button--outline-secondary" type="button" data-action="anterior" hidden></button>
          <button class="sbid-powertoys-button sbid-powertoys-button--outline-secondary" type="button" data-action="seguent" hidden></button>
        </div>
      </div>
      <header class="sbid-powertoys-quadern__capcalera">
        <h3></h3>
        <p class="sbid-powertoys-quadern__meta">
          <span class="sbid-powertoys-quadern__estat" hidden></span>
          <span class="sbid-powertoys-quadern__estudi"></span>
          <span class="sbid-powertoys-quadern__ref"></span>
        </p>
      </header>
      <p class="sbid-powertoys-status" role="status" aria-live="polite"></p>
      <p class="sbid-powertoys-quadern__error sbid-powertoys-error" role="alert"></p>
      <button class="sbid-powertoys-button sbid-powertoys-button--primary" type="button" data-action="reintenta" hidden disabled>Torna-ho a intentar</button>
      <div class="sbid-powertoys-quadern__contingut" aria-busy="true"></div>
    `;
    const referencia = `Quadern ${acord.quadern_id}${acord.codi ? ` · Acord ${acord.codi}` : ''}`;
    this.root.querySelector('.sbid-powertoys-quadern__ref').textContent = referencia;
    // El nom es coneix abans de la consulta si es ve del Dashboard o de la llista d'acords.
    this.mostraCapcalera({
      'Alumne/a': acord.dades?.['Alumne/a'] ?? acord.alumne,
      Estudi: acord.dades?.Estudi ?? acord.estudi,
      'Estat Quadern': acord.dades?.['Estat Quadern'],
    });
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
    this.agendaCalendari?.desmunta();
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
      let resultat;
      if (this.memoriaCau) {
        resultat = await this.memoriaCau.obte(
          clauQuadern(this.acord.quadern_id),
          () => this.datasource.consultaQuadern(this.acord.quadern_id, programa),
        );
      } else {
        resultat = {
          dades: await this.datasource.consultaQuadern(this.acord.quadern_id, programa),
          minuts: 0,
        };
      }
      if (consulta !== this.consulta) return;
      this.mostraQuadern(resultat.dades);
      this.status.textContent = resultat.minuts > 0
        ? `Carregat fa ${resultat.minuts} min`
        : 'Quadern carregat.';
      this.status.title = AJUDA_ANTIGUITAT;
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

  /** Nom de l'alumne com a títol, amb l'estat i l'estudi a sota. */
  mostraCapcalera(dades) {
    const text = valor => String(valor ?? '').trim();
    this.root.querySelector('h3').textContent = text(dades['Alumne/a']) || `Quadern ${this.acord.quadern_id}`;
    this.root.querySelector('.sbid-powertoys-quadern__estudi').textContent = text(dades.Estudi);
    const estat = this.root.querySelector('.sbid-powertoys-quadern__estat');
    estat.textContent = text(dades['Estat Quadern']);
    estat.hidden = !estat.textContent;
    estat.classList.toggle('sbid-powertoys-quadern__estat--pendent', estat.textContent === 'Pendent');
    estat.classList.toggle('sbid-powertoys-quadern__estat--qualificat', estat.textContent === 'Qualificat');
  }

  /** Tots els valors de sBid es representen com a text. */
  mostraQuadern(quadern) {
    this.mostraCapcalera(quadern.dades);
    const cos = this.document.createElement('div');
    cos.className = 'sbid-powertoys-quadern__cos';
    const principal = this.document.createElement('div');
    principal.className = 'sbid-powertoys-quadern__principal';
    cos.append(principal);
    this.content.append(cos);

    const hores = this.document.createElement('section');
    hores.className = 'sbid-powertoys-quadern__progres';
    hores.append(this.titol('Hores'), this.blocHores.render(quadern, { ambValidades: true }));
    principal.append(hores);

    const acords = this.document.createElement('section');
    acords.className = 'sbid-powertoys-quadern__acords';
    acords.append(this.titol('Acords del quadern'));
    principal.append(acords);
    if (!quadern.acords.length) {
      const empty = this.document.createElement('p');
      empty.textContent = 'Aquest quadern no conté cap acord.';
      acords.append(empty);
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
            row.insertCell().textContent = this.blocHores.formatHores(acord[field]);
            continue;
          }
          row.insertCell().textContent = (field === 'accions' ? acord.accions.join(' · ') : acord[field]) || '—';
        }
      }
      region.append(table);
      acords.append(region);
    }

    if (this.agendaCalendari && quadern.alumne_id) {
      const lateral = this.document.createElement('div');
      lateral.className = 'sbid-powertoys-quadern__lateral';
      cos.append(lateral);
      this.agendaCalendari.render(lateral, {
        alumne_id: quadern.alumne_id,
        nom: quadern.dades['Alumne/a'],
      });
    }

    this.mostraCamps('Altres dades del quadern', Object.fromEntries(
      Object.entries(quadern.dades).filter(([etiqueta]) => !CAMPS_DESTACATS.has(etiqueta)),
    ));
    this.mostraCamps('Qualificació', quadern.qualificacio);
    for (const [field, label] of [['resolucions', 'Resolucions'], ['reconeixements', 'Reconeixements']]) {
      if (!quadern[field]) continue;
      const text = this.document.createElement('p');
      text.className = 'sbid-powertoys-quadern__text';
      text.textContent = quadern[field];
      this.content.append(this.titol(label), text);
    }
  }

  titol(text) {
    const heading = this.document.createElement('h4');
    heading.className = 'sbid-powertoys-quadern__heading';
    heading.textContent = text;
    return heading;
  }

  mostraCamps(titol, camps) {
    if (!Object.keys(camps).length) return;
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
    this.content.append(this.titol(titol), list);
  }
}
