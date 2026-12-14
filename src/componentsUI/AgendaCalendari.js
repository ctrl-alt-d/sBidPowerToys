const DIES_SETMANA = ['DL', 'DM', 'DC', 'DJ', 'DV', 'DS', 'DG'];
const NOMS_DIES = ['Dilluns', 'Dimarts', 'Dimecres', 'Dijous', 'Divendres', 'Dissabte', 'Diumenge'];
const ETIQUETES_ESTAT = {
  info: 'dia marcat',
  tasques: 'dia amb tasques',
  festa: 'festiu',
  baixa: 'absència',
  marcat: 'seleccionat',
  buit: '',
};
const LLEGENDA = [
  ['info', 'Marcat'],
  ['tasques', 'Amb tasques'],
  ['festa', 'Festiu'],
  ['baixa', 'Absència'],
  ['marcat', 'Seleccionat'],
  ['buit', 'Dia normal'],
];
const PARTS_RESUM = [
  ['info', 'dia marcat', 'dies marcats'],
  ['tasques', 'dia amb tasques', 'dies amb tasques'],
  ['festa', 'festiu', 'festius'],
  ['baixa', 'absència', 'absències'],
  ['marcat', 'seleccionat', 'seleccionats'],
];

/**
 * Calendari físic de l'agenda d'un alumne, dins de la fitxa del quadern.
 * Mostra el mes actual amb l'estat de cada dia i permet navegar entre mesos
 * amb el POST `diesMarcatsMesAjaxAlumne` del datasource d'agenda.
 */
export class AgendaCalendari {
  constructor({ document, datasource, logger } = {}) {
    this.document = document;
    this.datasource = datasource;
    this.logger = logger;
    this.root = null;
    this.consulta = 0;
    this.cache = new Map();
    this.alumne_id = null;
    this.nom = '';
    this.mes = null;
    this.pendent = null;
    this.badge = null;
  }

  /** Construeix la secció dins del contenidor i carrega el mes actual. */
  render(container, { alumne_id, nom = '' } = {}) {
    this.consulta += 1;
    this.alumne_id = alumne_id;
    this.nom = nom;
    this.mes = this.datasource.mesActual();
    this.pendent = null;
    this.badge = null;
    this.cache = new Map();

    this.root = this.document.createElement('div');
    this.root.className = 'sbid-powertoys-agenda';
    this.root.innerHTML = `
      <h4>Agenda</h4>
      <div class="sbid-powertoys-agenda__capcalera">
        <div class="sbid-powertoys-agenda__nav">
          <button class="sbid-powertoys-button sbid-powertoys-button--outline-secondary" type="button" data-action="anterior" aria-label="Mes anterior">‹</button>
          <span class="sbid-powertoys-agenda__mes" aria-live="polite"></span>
          <button class="sbid-powertoys-button sbid-powertoys-button--outline-secondary" type="button" data-action="seguent" aria-label="Mes següent">›</button>
        </div>
        <p class="sbid-powertoys-agenda__badge sbid-powertoys-status">Últim dia marcat: —</p>
      </div>
      <p class="sbid-powertoys-status" role="status" aria-live="polite"></p>
      <p class="sbid-powertoys-agenda__error sbid-powertoys-error" role="alert" hidden></p>
      <button class="sbid-powertoys-button sbid-powertoys-button--outline-secondary" type="button" data-action="reintenta" hidden>Torna-ho a intentar</button>
      <div class="sbid-powertoys-agenda__taula sbid-powertoys-table-region">
        <table class="sbid-powertoys-agenda__calendari"></table>
      </div>
      <p class="sbid-powertoys-agenda__resum sbid-powertoys-status"></p>
      <ul class="sbid-powertoys-agenda__llegenda"></ul>
    `;
    this.titolMes = this.root.querySelector('.sbid-powertoys-agenda__mes');
    this.badgeElement = this.root.querySelector('.sbid-powertoys-agenda__badge');
    this.missatge = this.root.querySelector('[role="status"]');
    this.errorElement = this.root.querySelector('[role="alert"]');
    this.reintenta = this.root.querySelector('[data-action="reintenta"]');
    this.taula = this.root.querySelector('.sbid-powertoys-agenda__calendari');
    this.regio = this.root.querySelector('.sbid-powertoys-agenda__taula');
    this.resum = this.root.querySelector('.sbid-powertoys-agenda__resum');
    this.llegenda = this.root.querySelector('.sbid-powertoys-agenda__llegenda');

    this.root.querySelector('[data-action="anterior"]').addEventListener('click', () => {
      this.canviaMes(this.datasource.mesAnterior(this.mes));
    });
    this.root.querySelector('[data-action="seguent"]').addEventListener('click', () => {
      this.canviaMes(this.datasource.mesSeguent(this.mes));
    });
    this.reintenta.addEventListener('click', () => this.carregaMes(this.pendent ?? this.mes));
    this.pintaLlegenda();

    container.replaceChildren(this.root);
    this.carregaBadge();
    return this.carregaMes(this.mes);
  }

  /** Invalida les consultes pendents quan es surt de la fitxa. */
  desmunta() {
    this.consulta += 1;
  }

  async canviaMes(mesNou) {
    if (!mesNou || mesNou === this.mes) return;
    await this.carregaMes(mesNou);
  }

  async carregaMes(mes) {
    const consulta = ++this.consulta;
    this.setCarregant(true);
    this.mostraError(null);
    try {
      const dades = await this.obteMes(mes);
      if (consulta !== this.consulta) return;
      this.mes = mes;
      this.pendent = null;
      this.pinta(dades);
    } catch (error) {
      if (consulta !== this.consulta) return;
      this.pendent = mes;
      this.logger?.error('Error en consultar l’agenda de l’alumne', error);
      this.mostraError(error);
    } finally {
      if (consulta === this.consulta) this.setCarregant(false);
    }
  }

  /** Consulta d'un mes amb memòria cau per (alumne, mes); els errors no es desen. */
  obteMes(mes) {
    const clau = `${this.alumne_id}:${mes}`;
    let peticio = this.cache.get(clau);
    if (!peticio) {
      peticio = this.datasource.consultaMes(this.alumne_id, mes);
      this.cache.set(clau, peticio);
      peticio.catch(() => this.cache.delete(clau));
    }
    return peticio;
  }

  /** Badge amb l'últim dia marcat de l'alumne (una consulta per render). */
  carregaBadge() {
    if (this.badge !== null) return;
    this.datasource.ultimDiaMarcat(this.alumne_id).then(
      data => {
        this.badge = data;
        if (this.badgeElement?.isConnected) {
          this.badgeElement.textContent = `Últim dia marcat: ${data ? this.dataCurta(data) : 'cap'}`;
        }
      },
      error => {
        this.badge = null;
        this.logger?.error('Error en consultar l’últim dia marcat', error);
        if (this.badgeElement?.isConnected) this.badgeElement.textContent = 'Últim dia marcat: —';
      },
    );
  }

  setCarregant(carregant) {
    this.regio.setAttribute('aria-busy', String(carregant));
    this.regio.classList.toggle('sbid-powertoys-agenda__carregant', carregant);
    this.missatge.textContent = carregant ? 'Carregant l’agenda de l’alumne…' : '';
    for (const boto of this.root.querySelectorAll('.sbid-powertoys-agenda__nav button')) {
      boto.disabled = carregant;
    }
  }

  mostraError(error) {
    this.errorElement.hidden = !error;
    this.reintenta.hidden = !error;
    this.errorElement.textContent = error
      ? `No s’ha pogut consultar l’agenda de ${this.nom || 'l’alumne'}. ${error.message} Comprova la connexió i la sessió de sBid.`
      : '';
  }

  /** Pinta la graella, el títol i el resum del mes consultat. */
  pinta(dades) {
    const [any, numero] = [Number(this.mes.slice(0, 4)), Number(this.mes.slice(4, 6))];
    const primer = new Date(any, numero - 1, 1);
    const offset = (primer.getDay() + 6) % 7;
    const diesMes = new Date(any, numero, 0).getDate();
    const nomMes = this.capitalitzat(new Intl.DateTimeFormat('ca', { month: 'long' }).format(primer));
    this.titolMes.textContent = `${nomMes} ${any}`;
    this.taula.setAttribute('aria-label', `Agenda de ${this.nom || 'l’alumne'} · ${nomMes} ${any}`);

    const perDia = new Map(dades.dies.map(dia => [dia.dia, dia]));
    const avui = this.dataAvui();
    const total = Math.ceil((offset + diesMes) / 7) * 7;

    const header = this.document.createElement('thead');
    const filaHeader = header.insertRow();
    for (const [index, abbrev] of DIES_SETMANA.entries()) {
      const th = this.document.createElement('th');
      th.scope = 'col';
      th.abbr = NOMS_DIES[index];
      th.textContent = abbrev;
      filaHeader.append(th);
    }
    const body = this.document.createElement('tbody');
    let fila = null;
    for (let index = 0; index < total; index += 1) {
      if (index % 7 === 0) fila = body.insertRow();
      const td = this.document.createElement('td');
      if (index < offset || index >= offset + diesMes) {
        td.className = 'sbid-powertoys-agenda__dia sbid-powertoys-agenda__dia--fora';
        td.setAttribute('aria-hidden', 'true');
      } else {
        const dia = index - offset + 1;
        const dada = perDia.get(dia);
        const estat = dada?.estat ?? 'buit';
        const data = `${this.mes.slice(0, 4)}-${this.mes.slice(4, 6)}-${String(dia).padStart(2, '0')}`;
        const dataTemporal = new Date(any, numero - 1, dia);
        const capSetmana = dataTemporal.getDay() === 0 || dataTemporal.getDay() === 6;
        td.className = [
          'sbid-powertoys-agenda__dia',
          `sbid-powertoys-agenda__dia--${estat}`,
          capSetmana ? 'sbid-powertoys-agenda__dia--cap-setmana' : '',
          data === avui ? 'sbid-powertoys-agenda__dia--avui' : '',
        ].filter(Boolean).join(' ');
        td.textContent = String(dia);
        const etiqueta = ETIQUETES_ESTAT[estat];
        td.setAttribute('aria-label', `${dia} de ${nomMes.toLowerCase()} de ${any}${etiqueta ? `, ${etiqueta}` : ''}`);
      }
      fila.append(td);
    }

    this.taula.replaceChildren(header, body);
    this.pintaResum(dades.resum);
  }

  pintaResum(resum) {
    const parts = PARTS_RESUM
      .map(([estat, singular, plural]) => [resum[estat] ?? 0, singular, plural])
      .filter(([compte]) => compte > 0)
      .map(([compte, singular, plural]) => `${compte} ${compte === 1 ? singular : plural}`);
    this.resum.textContent = parts.length ? parts.join(' · ') : 'Cap dia marcat aquest mes.';
  }

  pintaLlegenda() {
    for (const [estat, etiqueta] of LLEGENDA) {
      const item = this.document.createElement('li');
      const mostra = this.document.createElement('span');
      mostra.className = `sbid-powertoys-agenda__mostra sbid-powertoys-agenda__mostra--${estat}`;
      mostra.setAttribute('aria-hidden', 'true');
      item.append(mostra, etiqueta);
      this.llegenda.append(item);
    }
  }

  /** Data ISO (YYYY-MM-DD) d'avui segons el reotge del client. */
  dataAvui() {
    const ara = new Date();
    const mes = String(ara.getMonth() + 1).padStart(2, '0');
    const dia = String(ara.getDate()).padStart(2, '0');
    return `${ara.getFullYear()}-${mes}-${dia}`;
  }

  /** Data ISO (YYYY-MM-DD) en format curt DD/MM/YYYY. */
  dataCurta(data) {
    const [any, mes, dia] = data.split('-');
    return `${dia}/${mes}/${any}`;
  }

  capitalitzat(text) {
    return text.charAt(0).toUpperCase() + text.slice(1);
  }
}
