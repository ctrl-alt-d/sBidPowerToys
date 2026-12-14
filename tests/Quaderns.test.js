import { jest } from '@jest/globals';
import { Quaderns } from '../src/datasources/quaderns.js';

const parseja = html => new DOMParser().parseFromString(html, 'text/html');
const camp = (nom, valor) => `<div><label>${nom}:</label><div class="form-control-static">${valor}</div></div>`;
const acord = (document, dates, accions = '') => `<tr>
  <td data-title="DOCUMENT"><span>▪</span><a>${document}</a><div class="modal">Duplicat</div></td>
  <td data-title="DATES">${dates}</td><td data-title="ESTAT">Tancat</td>
  <td data-title="REALS/ESTIMADES">35h/35h</td><td data-title="ACCIONS">${accions}</td>
</tr>`;
const capcalera = `
  ${camp('Estat Quadern', 'Qualificat')}
  ${camp('Alumne/a', 'Alumne &amp; exemple<div class="modal">Nom duplicat</div>')}
  ${camp('Estudi', '<span>Informàtica</span>')}
  <div><label>Hores:</label><div><p class="form-control-static">515h</p></div></div>`;
// Estructura Bootstrap 5 de la captura 2026-09-22_162649-new-cuadern.
const capcaleraBootstrap5 = `
  <div class="row mb-3"><label class="col-sm-2 col-form-label">Estat Quadern:</label><div class="col-sm-4"><p class="form-control-plaintext">Pendent</p></div></div>
  <div class="row mb-3"><label class="col-sm-2 col-form-label">Alumne/a:</label><div class="col-sm-4"><p class="form-control-plaintext"><a>Alumne &amp; exemple</a><div class="modal">Nom duplicat</div></p></div></div>
  <div class="row mb-3"><label class="col-sm-2 col-form-label">Estudi:</label><div class="col-sm-10"><p class="form-control-plaintext">Informàtica</p></div></div>
  <div class="row mb-3"><label class="col-sm-2 col-form-label">Data primera matricula:</label><div class="col-sm-4"><p class="form-control-plaintext">2024/2025</p></div><label class="col-sm-2 col-form-label">Hores curriculars de l'estada a l'empresa:</label><div class="col-sm-4 d-flex align-items-center"><span class="me-2">515h</span></div></div>
  <div class="row mb-3"><label class="col-sm-2 col-form-label">Exempció:</label><div class="col-sm-4 d-flex align-items-center"><p class="form-control-plaintext">0%</p></div></div>`;
// Estructura dels comptadors de la captura 2026-09-18_104517-quadern-no-finalitzat.
const comptadors = `
  <div class="row">
    <label class="col-sm-3 control-label">Hores informades:</label>
    <div class="col-sm-3"><span style="color:red">316h</span></div>
    <label class="col-sm-3 control-label">Hores validades:</label>
    <div class="col-sm-3"><span style="color:green">272h</span></div>
  </div>
  <div class="row">
    <label class="col-sm-3 control-label">Hores restants per informar:</label>
    <div class="col-sm-3"><span style="color:red">199h</span></div>
    <label class="col-sm-3 control-label">Hores restants per validar:</label>
    <div class="col-sm-3"><span style="color:red">44h</span></div>
  </div>`;
const fitxa = `
  <script>var quadern = 123;</script>
  <form id="workingForm" action="/sBid/modules/QuadernManagement">
    <input name="cod_alumne_pk" value="456">${capcalera}
    <!-- ${camp('Comentari', 'No')} -->
    <style>.fals { color: red; }</style><noscript>${camp('Sense JS', 'No')}</noscript>
    <div id="conveniTab" class="tab-pane active">
      <span class="label-info">2024/2025</span>
      <table><tr><th>DOCUMENT</th></tr>${acord('100 / FP100', "de 01/09/2024 a 01/01/1900<br>Data d'anul·lació: 02/09/2024", '<button>Acord</button><button> </button><a>Seguiment</a>')}</table>
      <span class="label-info">2025/2026</span>
      <table>${acord('200 / FP200', 'de 01/09/2025 a 10/04/2026<p>Finalització ant.: 29/10/2025</p>')}<tr><td>Fila incompleta</td></tr></table>
    </div>
    <div id="qualificacioTab" class="tab-pane">
      ${camp("Superació de l'estada", 'SUPERAT')}${camp('Observacions', '')}
      <script>${camp('Fals', 'No')}</script>
    </div>
    <div id="resolucioTab" class="tab-pane"><strong>Sense resolucions</strong></div>
    <div id="reconocimientoTab" class="tab-pane"><strong>Sense reconeixements</strong></div>
  </form>`;

function entorn(html = fitxa) {
  const fetch = jest.fn().mockResolvedValue({ ok: true, status: 200, text: async () => html });
  const datasource = new Quaderns({ document, fetch });
  return { datasource, fetch };
}

describe('Quaderns', () => {
  beforeEach(() => { document.body.innerHTML = ''; });
  afterEach(() => jest.useRealTimers());

  it('extreu la fitxa i els acords de tots els cursos sense duplicats dels modals', () => {
    const origen = parseja(fitxa);
    const html = origen.documentElement.outerHTML;
    expect(new Quaderns().extreuQuadern(origen, '123', '547')).toEqual({
      quadern_id: '123', programa: '547', alumne_id: '456',
      hores_informades: null, hores_validades: null,
      hores_restants_per_informar: null, hores_restants_per_validar: null,
      dades: { 'Estat Quadern': 'Qualificat', 'Alumne/a': 'Alumne & exemple', Estudi: 'Informàtica', Hores: '515h' },
      acords: [
        { curs: '2024/2025', document: '100 / FP100', dates: "de 01/09/2024 a 01/01/1900 Data d'anul·lació: 02/09/2024", estat: 'Tancat', dades_reals: 35, dades_estimades: 35, codi_conveni: '100', codi_provisional: 'FP100', accions: ['Acord', 'Seguiment'] },
        { curs: '2025/2026', document: '200 / FP200', dates: 'de 01/09/2025 a 10/04/2026 Finalització ant.: 29/10/2025', estat: 'Tancat', dades_reals: 35, dades_estimades: 35, codi_conveni: '200', codi_provisional: 'FP200', accions: [] },
      ],
      qualificacio: { "Superació de l'estada": 'SUPERAT', Observacions: '' },
      resolucions: 'Sense resolucions', reconeixements: 'Sense reconeixements',
    });
    expect(origen.documentElement.outerHTML).toBe(html);
  });

  it('extreu els codis de l’enllaç showActivitat amb prioritat sobre la crida i el text', () => {
    const html = fitxa
      .replace('<a>100 / FP100</a>', '<a href="https://www.empresaiformacio.org/sBid/modules/Fct?moduleaction=showActivitat&amp;codi_conveni=2026187915&amp;codi_conveni_provisional=FP1358521#">100 / FP100</a>')
      .replace('<button>Acord</button>', `<button onclick="doVeureConveni('9999999999', 'FP9999999', '547');">Acord</button>`);
    expect(new Quaderns().extreuQuadern(parseja(html), '123').acords[0])
      .toMatchObject({ codi_conveni: '2026187915', codi_provisional: 'FP1358521' });
  });

  it('usa la crida doVeureConveni quan la fila no té enllaç', () => {
    const html = fitxa.replace('<button>Acord</button>', `<button onclick="doVeureConveni('9999999999', 'FP9999999', '547');">Acord</button>`);
    expect(new Quaderns().extreuQuadern(parseja(html), '123').acords[0])
      .toMatchObject({ codi_conveni: '9999999999', codi_provisional: 'FP9999999' });
  });

  it('deixa els codis a null quan l’acord no els conté', () => {
    const html = fitxa.replace('<a>100 / FP100</a>', '<a>Acord sense codi</a>');
    expect(new Quaderns().extreuQuadern(parseja(html), '123').acords[0])
      .toMatchObject({ codi_conveni: null, codi_provisional: null });
  });

  it('extreu la capçalera Bootstrap 5 amb text pla i valors dins d’un span', () => {
    const html = fitxa.replace(capcalera, capcaleraBootstrap5);
    expect(new Quaderns().extreuQuadern(parseja(html), '123').dades).toEqual({
      'Estat Quadern': 'Pendent',
      'Alumne/a': 'Alumne & exemple',
      Estudi: 'Informàtica',
      'Data primera matricula': '2024/2025',
      "Hores curriculars de l'estada a l'empresa": '515h',
      Exempció: '0%',
    });
  });

  it('retorna els quatre comptadors numèrics de la pestanya d’acords en consultar', async () => {
    const html = fitxa.replace('<span class="label-info">2024/2025</span>', comptadors)
      .replace('35h/35h', '44h/204h');
    const { datasource } = entorn(html);
    const resultat = await datasource.consultaQuadern('123');
    expect(resultat).toMatchObject({
      hores_informades: 316, hores_validades: 272,
      hores_restants_per_informar: 199, hores_restants_per_validar: 44,
    });
    expect(resultat.acords[0]).toMatchObject({ dades_reals: 44, dades_estimades: 204 });
    expect(resultat.acords[0]).not.toHaveProperty('hores_reals_estimades');
  });

  it('conserva zeros i decimals, no inventa comptadors i ignora modals i altres pestanyes', () => {
    const resum = comptadors.replace('316h', '0h').replace('272h', '0,5 h')
      .replace('199h', 'pendent').replace('44h', '');
    const html = fitxa.replace('<span class="label-info">2024/2025</span>', `${resum}<div class="modal">${comptadors}</div>`)
      .replace('Sense resolucions', comptadors);
    expect(new Quaderns().extreuQuadern(parseja(html), '123')).toMatchObject({
      hores_informades: 0, hores_validades: 0.5,
      hores_restants_per_informar: null, hores_restants_per_validar: null,
    });
  });

  it('accepta hores i minuts als comptadors i els converteix a decimal', () => {
    const resum = comptadors.replace('199h', '89h 15min').replace('44h', '1h 30min');
    const html = fitxa.replace('<span class="label-info">2024/2025</span>', resum);
    expect(new Quaderns().extreuQuadern(parseja(html), '123')).toMatchObject({
      hores_restants_per_informar: 89.25, hores_restants_per_validar: 1.5,
    });
  });

  it.each([
    ['272h/272h', 272, 272], ['44h/204h', 44, 204], ['176h', 176, null],
    ['0h/0h', 0, 0], ['35,5h / 40.25h', 35.5, 40.25], [' 0 h ', 0, null],
    ['-', null, null], ['', null, null], ['pendent/40h', null, 40],
    ['35h/-', 35, null], ['35h/40h/50h', null, null], ['35hores', null, null],
    ['89h 15min/204h', 89.25, 204], ['89h15min/35h', 89.25, 35],
    ['89 h 15 min/35h', 89.25, 35], ['35h/89h 15min', 35, 89.25],
    ['89h 15', null, null], ['15min', null, null], ['89min/15min', null, null],
  ])('interpreta les hores de l’acord %s sense confondre absència i zero', (text, reals, estimades) => {
    const html = fitxa.replace('35h/35h', text);
    expect(new Quaderns().extreuQuadern(parseja(html), '123').acords[0])
      .toMatchObject({ dades_reals: reals, dades_estimades: estimades });
  });

  it('admet una fitxa sense acords, pestanyes ni alumne_id', () => {
    const resultat = new Quaderns().extreuQuadern(parseja(`<form id="workingForm" action="QuadernManagement">${capcalera}</form>`), '123');
    expect(resultat).toMatchObject({
      alumne_id: null, programa: null, acords: [], qualificacio: {}, resolucions: '', reconeixements: '',
      hores_informades: null, hores_validades: null, hores_restants_per_informar: null, hores_restants_per_validar: null,
    });
  });

  it('admet el document sense enllaç i conserva el curs buit si no hi ha etiqueta', () => {
    const html = fitxa.replace('<span class="label-info">2024/2025</span>', '').replace('<span>▪</span><a>100 / FP100</a>', '100 / FP100');
    expect(new Quaderns().extreuQuadern(parseja(html), '123').acords[0])
      .toMatchObject({ curs: '', document: '100 / FP100' });
  });

  it('consulta només amb quadern_id i reutilitza la sessió sense canviar la pàgina', async () => {
    const { datasource, fetch } = entorn();
    await expect(datasource.consultaQuadern(' 123 ')).resolves.toMatchObject({ quadern_id: '123', programa: null });
    expect(fetch).toHaveBeenCalledWith(
      'https://www.empresaiformacio.org/sBid/modules/QuadernManagement?moduleaction=showQuadern&quadernId=123',
      { credentials: 'same-origin', signal: expect.any(AbortSignal) },
    );
    expect(document.body.innerHTML).toBe('');
  });

  it.each([
    `<a onclick="doVeureQuadern('999', '111')"></a><a onclick="doVeureQuadern('123', '547')"></a>`,
    '<a href="javascript:doVeureQuadern(&quot;123&quot;, &quot;547&quot;)"></a>',
    `<script>doVeureQuadern('123', '547');</script>`,
  ])('dedueix el programa de l’acció del quadern sol·licitat', async html => {
    document.body.innerHTML = html;
    const { datasource, fetch } = entorn();
    await expect(datasource.consultaQuadern(123)).resolves.toMatchObject({ programa: '547' });
    expect(new URL(fetch.mock.calls[0][0]).searchParams.get('newSystem')).toBe('547');
  });

  it('no reutilitza programes d’altres quaderns i prioritza el programa explícit', async () => {
    document.body.innerHTML = `<a onclick="doVeureQuadern('999', '111')"></a>`;
    const { datasource, fetch } = entorn();
    await expect(datasource.consultaQuadern(123)).resolves.toMatchObject({ programa: null });
    expect(new URL(fetch.mock.calls[0][0]).searchParams.has('newSystem')).toBe(false);
    document.body.innerHTML = `<a onclick="doVeureQuadern('123', '547')"></a>`;
    await expect(datasource.consultaQuadern(123, 999)).resolves.toMatchObject({ programa: '999' });
    expect(new URL(fetch.mock.calls[1][0]).searchParams.get('newSystem')).toBe('999');
  });

  it.each(['', 'abc', '0', '000', -1, 1.5, Number.MAX_SAFE_INTEGER + 1, null, undefined, '123&curs=2026'])('rebutja l’ID invàlid %s abans de consultar', async id => {
    const { datasource, fetch } = entorn();
    await expect(datasource.consultaQuadern(id)).rejects.toThrow('quadern_id ha de ser');
    expect(fetch).not.toHaveBeenCalled();
  });

  it('valida el programa i les dependències', async () => {
    const { datasource, fetch } = entorn();
    await expect(datasource.consultaQuadern('123', '2025/2026')).rejects.toThrow('programa ha de ser');
    expect(fetch).not.toHaveBeenCalled();
    await expect(new Quaderns().consultaQuadern('123')).rejects.toThrow('Cal un document');
  });

  it.each([
    ['<form id="login">Login</form>', 'Comprova també la sessió'],
    [fitxa.replace('Qualificat', ''), 'dades principals'],
    [fitxa.replace('var quadern = 123;', 'var quadern = 999;'), 'un altre quadern'],
    [fitxa.replace('var quadern = 123;', 'var quadern = 123; var quadern = 999;'), 'un altre quadern'],
    ['<form id="workingForm"><div class="alert-danger">Error de sBid</div></form>', 'sBid ha retornat: Error de sBid'],
  ])('rebutja una resposta invàlida encara que sigui HTTP 200', async (html, missatge) => {
    const { datasource } = entorn(html);
    await expect(datasource.consultaQuadern('123')).rejects.toThrow(missatge);
  });

  it('explica l’ID intern i el programa opcional quan no arriba la fitxa', async () => {
    const { datasource } = entorn('<p>Error</p>');
    await expect(datasource.consultaQuadern(123)).rejects.toThrow('columna QUADERN');
    await expect(datasource.consultaQuadern(123)).rejects.toThrow('newSystem, no el curs');
    await expect(datasource.consultaQuadern(123, 547)).rejects.not.toThrow('segon argument');
  });

  it('propaga errors HTTP, de xarxa i de lectura amb l’ID consultat', async () => {
    const { datasource, fetch } = entorn();
    fetch.mockResolvedValueOnce({ ok: false, status: 403 });
    await expect(datasource.consultaQuadern(123)).rejects.toThrow('HTTP 403');
    fetch.mockRejectedValueOnce(new TypeError('Xarxa no disponible'));
    await expect(datasource.consultaQuadern(123)).rejects.toThrow('quadernId=123: Xarxa no disponible');
    fetch.mockResolvedValueOnce({ ok: true, text: async () => { throw new Error('Lectura fallida'); } });
    await expect(datasource.consultaQuadern(123)).rejects.toThrow('Lectura fallida');
  });

  it.each([false, true])('avorta si el temps s’esgota durant la petició o la lectura (lectura=%s)', async lectura => {
    jest.useFakeTimers();
    const { datasource, fetch } = entorn();
    fetch.mockImplementation((_url, { signal }) => {
      const pendent = () => new Promise((_resolve, reject) => {
        signal.addEventListener('abort', () => reject(new DOMException('Cancel·lat', 'AbortError')), { once: true });
      });
      return lectura ? Promise.resolve({ ok: true, text: pendent }) : pendent();
    });
    const comprovacio = expect(datasource.consultaQuadern(123)).rejects.toThrow('sBid no ha respost');
    await jest.advanceTimersByTimeAsync(30_000);
    await comprovacio;
    expect(fetch.mock.calls[0][1].signal.aborted).toBe(true);
    expect(jest.getTimerCount()).toBe(0);
  });

  it('neteja els temporitzadors i torna a consultar després d’èxit o error', async () => {
    jest.useFakeTimers();
    const { datasource, fetch } = entorn();
    await datasource.consultaQuadern(123);
    expect(jest.getTimerCount()).toBe(0);
    fetch.mockRejectedValueOnce(new Error('Error temporal'));
    await expect(datasource.consultaQuadern(123)).rejects.toThrow('Error temporal');
    expect(jest.getTimerCount()).toBe(0);
    await datasource.consultaQuadern(123);
    expect(fetch).toHaveBeenCalledTimes(3);
    expect(jest.getTimerCount()).toBe(0);
  });
});
