import { dataAvui, dataCurta } from '../dates.js';

const DIES_SETMANA = ['DL', 'DM', 'DC', 'DJ', 'DV', 'DS', 'DG'];
const NOMS_DIES = ['Dilluns', 'Dimarts', 'Dimecres', 'Dijous', 'Divendres', 'Dissabte', 'Diumenge'];
const ETIQUETES_ESTAT = {
  info: 'dia marcat',
  tasques: 'dia amb tasques',
  festa: 'dia festiu',
  baixa: 'absència',
  marcat: 'dia seleccionat',
  buit: 'dia normal',
};
const LLEGENDA = [
  ['info', 'Dia marcat'],
  ['tasques', 'Dia amb tasques'],
  ['festa', 'Dia festiu'],
  ['baixa', 'Absència'],
  ['marcat', 'Dia seleccionat'],
  ['buit', 'Dia normal'],
  ['avui', 'Avui'],
];
const PARTS_RESUM = [
  ['info', 'dia marcat', 'dies marcats'],
  ['tasques', 'dia amb tasques', 'dies amb tasques'],
  ['festa', 'dia festiu', 'dies festius'],
  ['baixa', 'absència', 'absències'],
  ['marcat', 'dia seleccionat', 'dies seleccionats'],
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
    this.generacio = 0;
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
    this.generacio += 1;
    this.alumne_id = alumne_id;
    this.nom = nom;
    this.mes = this.datasource.mesActual();
    this.pendent = null;
    this.badge = null;
    this.cache = new Map();

    this.root = this.document.createElement('div');
    this.root.className = 'sbid-powertoys-agenda';
    this.root.innerHTML = `
      <h4 class="sbid-powertoys-quadern__heading">Agenda</h4>
      <div class="sbid-powertoys-agenda__capcalera">
        <div class="sbid-powertoys-agenda__nav">
          <button class="sbid-powertoys-button sbid-powertoys-button--outline-secondary" type="button" data-action="anterior" aria-label="Mes anterior">‹</button>
          <span class="sbid-powertoys-agenda__mes" aria-live="polite"></span>
          <button class="sbid-powertoys-button sbid-powertoys-button--outline-secondary" type="button" data-action="seguent" aria-label="Mes següent">›</button>
        </div>
        <p class="sbid-powertoys-agenda__badge">Últim dia marcat: —</p>
      </div>
      <p class="sbid-powertoys-agenda__estat sbid-powertoys-status" role="status" aria-live="polite"></p>
      <p class="sbid-powertoys-agenda__error sbid-powertoys-error" role="alert" hidden></p>
      <button class="sbid-powertoys-button sbid-powertoys-button--primary" type="button" data-action="reintenta" hidden>Torna-ho a intentar</button>
      <div class="sbid-powertoys-agenda__taula sbid-powertoys-table-region" role="region" aria-label="Graella de l’agenda" tabindex="0">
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
    this.botoAnterior = this.root.querySelector('[data-action="anterior"]');
    this.botoSeguent = this.root.querySelector('[data-action="seguent"]');

    this.botoAnterior.addEventListener('click', () => {
      this.canviaMes(this.datasource.mesAnterior(this.mes));
    });
    this.botoSeguent.addEventListener('click', () => {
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
    this.generacio += 1;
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
      // Normalitza rebuigs falsy (null, '') perquè l'alerta es mostri sempre.
      this.mostraError(error ?? new Error('Error desconegut'));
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
    const generacio = this.generacio;
    this.datasource.ultimDiaMarcat(this.alumne_id).then(
      data => {
        if (generacio !== this.generacio) return;
        this.badge = data;
        if (this.badgeElement?.isConnected) {
          this.badgeElement.textContent = data
            ? `Últim dia marcat: ${dataCurta(data)}`
            : `Cap dia marcat en els darrers ${this.datasource.limitMesos} mesos`;
        }
      },
      error => {
        if (generacio !== this.generacio) return;
        this.badge = null;
        this.logger?.error('Error en consultar l’últim dia marcat', error);
        if (this.badgeElement?.isConnected) this.badgeElement.textContent = 'Últim dia marcat: no disponible';
      },
    );
  }

  setCarregant(carregant) {
    this.regio.setAttribute('aria-busy', String(carregant));
    this.regio.classList.toggle('sbid-powertoys-agenda__carregant', carregant);
    this.missatge.textContent = carregant
      ? `Carregant l’agenda${this.nom ? ` de ${this.nom}` : ' de l’alumne'}…`
      : '';
    for (const boto of this.root.querySelectorAll('.sbid-powertoys-agenda__nav button')) {
      boto.disabled = carregant;
    }
  }

  mostraError(error) {
    const detall = error?.message ?? String(error ?? 'Error desconegut');
    this.errorElement.hidden = !error;
    this.reintenta.hidden = !error;
    this.errorElement.textContent = error
      ? `No s’ha pogut consultar l’agenda${this.nom ? ` de ${this.nom}` : ''}. Comprova la connexió i la sessió de sBid. (${detall})`
      : '';
  }

  /** Pinta la graella, el títol i el resum del mes consultat. */
  pinta(dades) {
    const { any, nomMes } = this.nomMesDe(this.mes);
    const numero = Number(this.mes.slice(4, 6));
    const primer = new Date(any, numero - 1, 1);
    const offset = (primer.getDay() + 6) % 7;
    const diesMes = new Date(any, numero, 0).getDate();
    this.titolMes.textContent = `${nomMes} ${any}`;
    this.taula.setAttribute('aria-label', `Agenda de ${this.nom || 'l’alumne'} · ${nomMes} ${any}`);
    this.pintaNavegacio();

    const perDia = new Map(dades.dies.map(dia => [dia.dia, dia]));
    const avui = dataAvui();
    const total = Math.ceil((offset + diesMes) / 7) * 7;

    const header = this.document.createElement('thead');
    const filaHeader = header.insertRow();
    for (const [index, abbrev] of DIES_SETMANA.entries()) {
      const th = this.document.createElement('th');
      th.scope = 'col';
      th.textContent = abbrev;
      th.title = NOMS_DIES[index];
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
        td.setAttribute('aria-label',
          `${dia} de ${nomMes.toLowerCase()} de ${any}, ${ETIQUETES_ESTAT[estat]}${data === avui ? ', avui' : ''}`);
      }
      fila.append(td);
    }

    this.taula.replaceChildren(header, body);
    this.pintaResum(dades.resum);
  }

  /** Actualitza els aria-labels de la navegació amb el mes de destí. */
  pintaNavegacio() {
    const anterior = this.nomMesDe(this.datasource.mesAnterior(this.mes));
    const seguent = this.nomMesDe(this.datasource.mesSeguent(this.mes));
    this.botoAnterior.setAttribute('aria-label', `Mes anterior: ${anterior.nomMes} ${anterior.any}`);
    this.botoSeguent.setAttribute('aria-label', `Mes següent: ${seguent.nomMes} ${seguent.any}`);
  }

  pintaResum(resum) {
    const parts = PARTS_RESUM
      .map(([estat, singular, plural]) => [resum[estat] ?? 0, singular, plural])
      .filter(([compte]) => compte > 0)
      .map(([compte, singular, plural]) => `${compte} ${compte === 1 ? singular : plural}`);
    if (parts.length) {
      this.resum.textContent = parts.join(' · ');
      return;
    }
    const { any, nomMes } = this.nomMesDe(this.mes);
    this.resum.textContent = `Cap dia marcat durant ${nomMes.toLowerCase()} de ${any}.`;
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

  /** Nom i any d'un mes YYYYMM (p. ex. { nomMes: 'Desembre', any: 2026 }). */
  nomMesDe(mes) {
    const any = Number(mes.slice(0, 4));
    const numero = Number(mes.slice(4, 6));
    const data = new Date(any, numero - 1, 1);
    return {
      any,
      nomMes: this.capitalitzat(new Intl.DateTimeFormat('ca', { month: 'long' }).format(data)),
    };
  }

  capitalitzat(text) {
    return text.charAt(0).toUpperCase() + text.slice(1);
  }
}
