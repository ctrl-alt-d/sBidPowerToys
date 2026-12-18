import { jest } from '@jest/globals';
import { Acords } from '../src/datasources/acords.js';

const parseja = html => new DOMParser().parseFromString(html, 'text/html');
const opcions = (prefix = '') => [2027, 2026, 2025, 2024].map(any =>
  `<option value="${prefix}${any}" ${any === 2026 ? 'selected' : ''}>${any}/${any + 1}</option>`
).join('');
const formulari = (options = opcions()) => `
  <form id="workingForm" target="_top">
    <input name="moduleaction"><input id="query_page" name="query_page">
    <input name="token" value="token-cerca">
    <input name="specialWhereAlumne"><input name="specialWhereEmpresa">
    <input name="helped_restriction">
    <select name="curs">${options}</select>
  </form>`;
const fila = (codi = '123', accions = `
  <a onclick="doVeureConveni('123', ' provisional ', ' programa ')">Acord</a>
  <a href="javascript:doVeureQuadernVET(' quadern ')">Quadern</a>`) => `
  <tr><td>${codi}</td><td><span>DAW</span> &amp; DAM</td><td>Acord</td>
  <td>En curs</td><td>01/09/26</td><td>01/03/27</td><td> Alumne\n Cognom </td>
  <td>Centre</td><td>${accions}</td></tr>`;
const resultats = (codi, pagines = 1) => `
  <form id="workingForm" target="_top">
    <input name="moduleaction"><input id="query_page" name="query_page">
    <input name="token" value="token-resultats-${codi}">
  </form>
  <table><tbody>${codi ? fila(codi) : ''}</tbody></table>
  <a onclick="novaPag(${pagines})">Última</a>`;

/** Simula les navegacions mantenint formularis DOM i els scripts de canvi de curs. */
function entorn(pagines, timeoutMs = 1000) {
  const iframe = document.createElement('div');
  const remove = jest.spyOn(iframe, 'remove');
  const obertures = [];
  const enviaments = [];
  const carrega = () => {
    const html = pagines.shift();
    if (html === undefined) return;
    iframe.contentDocument = parseja(html);
    queueMicrotask(() => iframe.dispatchEvent(new Event('load')));
  };
  const canviarCurs = jest.fn(() => {
    const form = iframe.contentDocument.querySelector('form');
    for (const nom of ['specialWhereAlumne', 'specialWhereEmpresa', 'helped_restriction']) {
      form.elements[nom].value = `restriccio-${form.elements.curs.value}`;
    }
  });
  iframe.contentWindow = {
    canviarCurs,
    HTMLFormElement: { prototype: { submit() {
      enviaments.push({
        action: this.action,
        method: this.method,
        target: this.target,
        dades: Object.fromEntries(new FormData(this)),
      });
      carrega();
    } } },
  };
  Object.defineProperty(iframe, 'src', { set(url) {
    obertures.push(url);
    carrega();
  } });
  const append = jest.fn();
  const datasource = new Acords({
    document: { createElement: () => iframe, body: { append }, defaultView: window },
    timeoutMs,
  });
  return { datasource, iframe, remove, append, obertures, enviaments, canviarCurs };
}

describe('Acords', () => {
  const datasource = new Acords({ document });

  afterEach(() => jest.useRealTimers());

  it('extreu tots els camps i normalitza el text sense perdre les dates originals', () => {
    expect(datasource.extreuAcords(parseja(`<table><tbody>${fila()}</tbody></table>`), '2026/2027'))
      .toEqual([{
        codi: '123', curs: '2026/2027', estudi: 'DAW & DAM', tipus: 'Acord',
        estat: 'En curs', data_inici: '01/09/26', data_fi: '01/03/27',
        alumne: 'Alumne Cognom', responsabilitat_ss: 'Centre',
        codi_provisional: 'provisional', programa: 'programa', quadern_id: 'quadern',
      }]);
  });

  it('retorna null per als identificadors absents i omet files incompletes', () => {
    const document = parseja(`<table><tbody><tr><td>Sense resultats</td></tr>${fila('1', '')}</tbody></table>`);
    expect(datasource.extreuAcords(document)).toEqual([expect.objectContaining({
      codi: '1', curs: '', codi_provisional: null, programa: null, quadern_id: null,
    })]);
    expect(datasource.extreuAcords(parseja('<p>Sense taula</p>'))).toEqual([]);
  });

  it('admet el format dual de 8 cel·les sense responsabilitat SS i omet les files sense accions', () => {
    const document = parseja(`<table><tbody>
      <tr><td>Sense resultats</td></tr>
      <tr><td>2025280083</td><td>DAW</td><td>Acord</td><td>En curs</td>
        <td>01/06/26</td><td>29/01/27</td><td>A SÁNCHEZ</td>
        <td><a onclick="doVeureConveni('2025280083', 'FD0145722', '566')">Acord</a>
        <a onclick="doVeureQuadern('2083035', '566')">Quadern</a></td></tr>
      <tr><td>1</td><td>DAW</td><td>Acord</td><td>En curs</td>
        <td>01/06/26</td><td>29/01/27</td><td>Alumne</td><td></td></tr>
    </tbody></table>`);
    expect(datasource.extreuAcords(document, '2025/2026')).toEqual([{
      codi: '2025280083', curs: '2025/2026', estudi: 'DAW', tipus: 'Acord',
      estat: 'En curs', data_inici: '01/06/26', data_fi: '29/01/27',
      alumne: 'A SÁNCHEZ', responsabilitat_ss: null,
      codi_provisional: 'FD0145722', programa: '566', quadern_id: '2083035',
    }]);
  });

  it.each(['doVeureQuadern', 'doVeureQuadernVET'])('extreu %s sense botó de conveni', funcio => {
    const document = parseja(`<table><tbody>${fila('1', `<a onclick="${funcio}(&quot;42&quot;)">Quadern</a>`)}</tbody></table>`);
    expect(datasource.extreuAcords(document)[0]).toMatchObject({ quadern_id: '42', programa: null });
  });

  it('calcula l’última pàgina i descodifica les entitats dels atributs', () => {
    expect(datasource.nombrePagines(parseja('<a onclick="novaPag(2)"></a><a href="javascript:novaPag&#40; 12 &#41;"></a>'))).toBe(12);
    expect(datasource.nombrePagines(parseja(''))).toBe(1);
  });

  it.each(['', '7'])('selecciona l’actual i els adjacents amb el prefix intern «%s»', prefix => {
    expect(datasource.cursosAConsultar(parseja(formulari(opcions(prefix)))))
      .toEqual(['2026/2027', '2025/2026', '2027/2028']);
  });

  it('omet els adjacents inexistents i no consulta altres cursos', () => {
    expect(datasource.cursosAConsultar(parseja(formulari(`
      <option value="2026" selected>2026/2027</option><option value="2024">2024/2025</option>`))))
      .toEqual(['2026/2027']);
  });

  it.each(['', 'actual', '2026x'])('rebutja el curs actual invàlid «%s»', valor => {
    expect(() => datasource.cursosAConsultar(parseja(formulari(`<option value="${valor}">Actual</option>`))))
      .toThrow('No s’ha pogut determinar el curs actual');
  });

  it('consulta tots els cursos i pàgines preservant restriccions i formularis de paginació', async () => {
    const ent = entorn([
      formulari(), resultats('1', 2), resultats('2'),
      formulari(opcions('7')), resultats('3', 2), resultats('4'),
      formulari(), resultats('5'),
    ]);
    const acords = await ent.datasource.acordsActualsIAdjacents();
    expect(acords.map(({ codi, curs }) => [codi, curs])).toEqual([
      ['1', '2026/2027'], ['2', '2026/2027'], ['3', '2025/2026'],
      ['4', '2025/2026'], ['5', '2027/2028'],
    ]);
    expect(ent.obertures).toEqual(Array(3).fill(
      'https://www.empresaiformacio.org/sBid/modules/GestioFuncioConveni?moduleaction=show&clearBackStack=true'
    ));
    expect(ent.enviaments.map(({ dades }) => dades)).toEqual([
      expect.objectContaining({ curs: '2026', query_page: '', token: 'token-cerca' }),
      { moduleaction: 'consultaConveni', query_page: '2', token: 'token-resultats-1' },
      expect.objectContaining({ curs: '72025', query_page: '', token: 'token-cerca' }),
      { moduleaction: 'consultaConveni', query_page: '2', token: 'token-resultats-3' },
      expect.objectContaining({ curs: '2027', query_page: '', token: 'token-cerca' }),
    ]);
    for (const enviament of ent.enviaments) {
      expect(enviament).toMatchObject({
        action: 'https://www.empresaiformacio.org/sBid/modules/GestioFuncioConveni',
        method: 'post', target: '_self', dades: { moduleaction: 'consultaConveni' },
      });
      if (enviament.dades.curs) {
        for (const camp of ['specialWhereAlumne', 'specialWhereEmpresa', 'helped_restriction']) {
          expect(enviament.dades[camp]).toBe(`restriccio-${enviament.dades.curs}`);
        }
      }
    }
    expect(ent.canviarCurs).toHaveBeenCalledTimes(3);
    expect(ent.iframe.hidden).toBe(true);
    expect(ent.append).toHaveBeenCalledTimes(1);
    expect(ent.remove).toHaveBeenCalledTimes(1);
  });

  it('comparteix les crides simultànies i permet tornar a consultar després', async () => {
    const cerca = formulari('<option value="2026">2026/2027</option>');
    const ent = entorn([cerca, resultats(''), cerca, resultats('1')]);
    const primera = ent.datasource.acordsActualsIAdjacents();
    expect(ent.datasource.acordsActualsIAdjacents()).toBe(primera);
    await expect(primera).resolves.toEqual([]);
    await expect(ent.datasource.acordsActualsIAdjacents()).resolves.toHaveLength(1);
    expect(ent.remove).toHaveBeenCalledTimes(2);
  });

  it('rebutja la consulta si falta el document', async () => {
    await expect(new Acords().acordsActualsIAdjacents()).rejects.toThrow('Cal un document');
  });

  it.each([
    ['la sessió ha caducat', ['<form id="login"></form>'], 'Comprova la sessió'],
    ['falta el selector de curs', [resultats('')], 'selector de curs'],
    ['falten camps de cerca', [formulari().replace('name="moduleaction"', '')], 'camps de cerca'],
    ['un curs desapareix en reobrir', [formulari(), resultats('1'), formulari('<option value="2026">2026/2027</option>')], 'No s’ha trobat el curs 2025/2026'],
    ['falla una pàgina intermèdia', [formulari(), resultats('1', 2), '<p>Error</p>'], 'Comprova la sessió'],
  ])('rebutja i retira l’iframe quan %s', async (_cas, pagines, missatge) => {
    const ent = entorn(pagines);
    await expect(ent.datasource.acordsActualsIAdjacents()).rejects.toThrow(missatge);
    expect(ent.remove).toHaveBeenCalledTimes(1);
    expect(ent.datasource.consultaEnCurs).toBeNull();
  });

  it('propaga errors del canvi de curs sense enviar el formulari', async () => {
    const ent = entorn([formulari()]);
    ent.canviarCurs.mockImplementation(() => { throw new Error('Error de restriccions'); });
    await expect(ent.datasource.acordsActualsIAdjacents()).rejects.toThrow('Error de restriccions');
    expect(ent.enviaments).toEqual([]);
    expect(ent.remove).toHaveBeenCalledTimes(1);
  });

  it('retira l’iframe i els listeners si s’esgota el temps d’espera', async () => {
    jest.useFakeTimers();
    const ent = entorn([], 30_000);
    const removeListener = jest.spyOn(ent.iframe, 'removeEventListener');
    const consulta = ent.datasource.acordsActualsIAdjacents();
    const comprovacio = expect(consulta).rejects.toThrow('sBid no ha respost');
    await jest.advanceTimersByTimeAsync(30_000);
    await comprovacio;
    expect(ent.remove).toHaveBeenCalledTimes(1);
    expect(removeListener).toHaveBeenCalledWith('load', expect.any(Function));
    expect(removeListener).toHaveBeenCalledWith('error', expect.any(Function));
    expect(jest.getTimerCount()).toBe(0);
  });

  it('propaga errors de càrrega i allibera l’iframe', async () => {
    const ent = entorn([]);
    const consulta = ent.datasource.acordsActualsIAdjacents();
    ent.iframe.dispatchEvent(new Event('error'));
    await expect(consulta).rejects.toThrow('No s’ha pogut carregar');
    expect(ent.remove).toHaveBeenCalledTimes(1);
  });
});
