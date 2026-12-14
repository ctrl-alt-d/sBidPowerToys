import { jest } from '@jest/globals';
import { Agenda } from '../src/datasources/agenda.js';

const parseja = html => new DOMParser().parseFromString(html, 'text/html');
// Estructura de la captura Agenda.html (pàgina showActivitat d'un acord).
const pagina = `
  <script>var postBody = 'moduleaction=diesMarcatsMesAjaxAlumne&entityAlumne=2621506&dia=' + dataBD;</script>
  <input type="hidden" name="avuiAnyMes" id="avuiAnyMes" value="202612">
  <input type="hidden" name="diaMarcat" id="diaMarcat" value="20261203000000">
  <table id="monthView" cellpadding="0"><tbody><tr>
    <td id="cellDay1" class="AgCellInfo" onclick="popupAgenda.moveAgenda('2026', '12', '1', true);"></td>
    <td id="cellDay3" class="AgCellSelected" onclick="popupAgenda.moveAgenda('2026', '12', '3', true);"></td>
    <td id="cellDay4" class="AgCellData" onclick="popupAgenda.moveAgenda('2026', '12', '4', true);"></td>
    <td id="cellDay8" class="AgCellFesta" onclick="popupAgenda.moveAgenda('2026', '12', '8', true);"></td>
    <td id="cellDay9" class="AgCell" onclick="popupAgenda.moveAgenda('2026', '12', '9', true);"></td>
  </tr></tbody></table>`;

function entorn(html = pagina) {
  const fetch = jest.fn().mockResolvedValue({ ok: true, status: 200, text: async () => html });
  const datasource = new Agenda({ document, fetch });
  return { datasource, fetch };
}

describe('Agenda', () => {
  beforeEach(() => { document.body.innerHTML = ''; });
  afterEach(() => jest.useRealTimers());

  it('consulta la pàgina d’activitat de l’acord amb la sessió del navegador', async () => {
    const { datasource, fetch } = entorn();
    await datasource.consultaAgenda(' 2026187915 ', 'FP1358521');
    const url = new URL(fetch.mock.calls[0][0]);
    expect(url.origin + url.pathname).toBe('https://www.empresaiformacio.org/sBid/modules/Fct');
    expect(url.searchParams.get('moduleaction')).toBe('showActivitat');
    expect(url.searchParams.get('codi_conveni')).toBe('2026187915');
    expect(url.searchParams.get('codi_conveni_provisional')).toBe('FP1358521');
    expect(fetch.mock.calls[0][1]).toMatchObject({ credentials: 'same-origin', signal: expect.any(AbortSignal) });
    expect(document.body.innerHTML).toBe('');
  });

  it('extreu l’entitat, el mes i els dies classificats per estat', async () => {
    const { datasource } = entorn();
    await expect(datasource.consultaAgenda('2026187915', 'FP1358521')).resolves.toEqual({
      codi_conveni: '2026187915',
      codi_provisional: 'FP1358521',
      entity_alumne: '2621506',
      mes: '202612',
      dia_seleccionat: '20261203000000',
      dies: [
        { data: '2026-12-01', dia: 1, estat: 'info', classe: 'AgCellInfo' },
        { data: '2026-12-03', dia: 3, estat: 'marcat', classe: 'AgCellSelected' },
        { data: '2026-12-04', dia: 4, estat: 'tasques', classe: 'AgCellData' },
        { data: '2026-12-08', dia: 8, estat: 'festa', classe: 'AgCellFesta' },
        { data: '2026-12-09', dia: 9, estat: 'buit', classe: 'AgCell' },
      ],
      resum: { marcat: 1, tasques: 1, festa: 1, info: 1, buit: 1 },
    });
  });

  it('completa la data amb avuiAnyMes quan la cel·la no té onclick', async () => {
    const html = pagina.replace(` onclick="popupAgenda.moveAgenda('2026', '12', '4', true);"`, '');
    const { datasource } = entorn(html);
    const dades = await datasource.consultaAgenda('2026187915', 'FP1358521');
    expect(dades.dies.find(dia => dia.dia === 4)).toMatchObject({ data: '2026-12-04', estat: 'tasques' });
  });

  it('retorna data null quan falta el mes conegut i l’onclick', async () => {
    const html = pagina.replace('value="202612"', 'value=""')
      .replace(` onclick="popupAgenda.moveAgenda('2026', '12', '4', true);"`, '');
    const { datasource } = entorn(html);
    const dades = await datasource.consultaAgenda('2026187915', 'FP1358521');
    expect(dades.mes).toBeNull();
    expect(dades.dies.find(dia => dia.dia === 4)).toMatchObject({ data: null });
  });

  it.each(['abc', '', '0', '123&x', null, undefined])('rebutja el codi de conveni invàlid %s abans de consultar', async codi => {
    const { datasource, fetch } = entorn();
    await expect(datasource.consultaAgenda(codi, 'FP1358521')).rejects.toThrow('codi_conveni');
    expect(fetch).not.toHaveBeenCalled();
  });

  it.each(['', '   ', null, undefined])('rebutja el codi provisional invàlid %s abans de consultar', async codi => {
    const { datasource, fetch } = entorn();
    await expect(datasource.consultaAgenda('2026187915', codi)).rejects.toThrow('codi_provisional');
    expect(fetch).not.toHaveBeenCalled();
  });

  it('valida les dependències abans de consultar', async () => {
    await expect(new Agenda().consultaAgenda('2026187915', 'FP1358521')).rejects.toThrow('Cal un document');
  });

  it('propaga errors HTTP i de xarxa amb el codi de l’acord', async () => {
    const { datasource, fetch } = entorn();
    fetch.mockResolvedValueOnce({ ok: false, status: 403 });
    await expect(datasource.consultaAgenda('2026187915', 'FP1358521')).rejects.toThrow('HTTP 403');
    fetch.mockResolvedValueOnce({ ok: false, status: 403 });
    await expect(datasource.consultaAgenda('2026187915', 'FP1358521')).rejects.toThrow('codi_conveni=2026187915');
    fetch.mockRejectedValueOnce(new TypeError('Xarxa no disponible'));
    await expect(datasource.consultaAgenda('2026187915', 'FP1358521')).rejects.toThrow('Xarxa no disponible');
  });

  it.each([
    ['<form id="login">Login</form>', 'sessió'],
    ['<p>Error intern</p>', 'No s’ha rebut l’agenda'],
  ])('rebutja una resposta sense calendari: %s', async (html, missatge) => {
    const { datasource } = entorn(html);
    await expect(datasource.consultaAgenda('2026187915', 'FP1358521')).rejects.toThrow(missatge);
  });

  it('inclou el títol i els avisos de la resposta quan no hi ha calendari', async () => {
    const html = '<html><head><title>Cerca acords</title></head><body><div class="alert-danger">Aquest acord no té agenda</div></body></html>';
    const { datasource } = entorn(html);
    await expect(datasource.consultaAgenda('2026187915', 'FP1358521')).rejects.toThrow('Aquest acord no té agenda');
    await expect(datasource.consultaAgenda('2026187915', 'FP1358521')).rejects.toThrow('títol «Cerca acords»');
  });

  it('llegeix les cel·les encara que la taula no tingui l’id monthView', async () => {
    const html = pagina.replace('id="monthView"', 'id="calendari"');
    const { datasource } = entorn(html);
    const dades = await datasource.consultaAgenda('2026187915', 'FP1358521');
    expect(dades.dies).toHaveLength(5);
  });

  // La resposta crua no té cel·les: calendar.js les crea a client i els dies
  // arriben en literals `daysMonth` generats pel servidor.
  const paginaSenseCelles = `
    <script>function repaintDays() {
      daysMonth[i] = '3-AgCellSelected';
      daysMonth[i] = '4-AgCellData';
      daysMonth[i] = '8-AgCellFesta';
      daysMonth[i] = '4-AgCellData';
    }</script>
    <script>var postBody = 'moduleaction=diesMarcatsMesAjaxAlumne&entityAlumne=2621506&dia=' + dataBD;</script>
    <input type="hidden" name="avuiAnyMes" id="avuiAnyMes" value="202612">
    <input type="hidden" name="diaMarcat" id="diaMarcat" value="20261203000000">`;

  it('llegeix els dies del script del servidor quan les cel·les es creen a client', async () => {
    const { datasource } = entorn(paginaSenseCelles);
    await expect(datasource.consultaAgenda('2026187915', 'FP1358521')).resolves.toMatchObject({
      entity_alumne: '2621506',
      mes: '202612',
      dia_seleccionat: '20261203000000',
      dies: [
        { data: '2026-12-03', dia: 3, estat: 'marcat', classe: 'AgCellSelected' },
        { data: '2026-12-04', dia: 4, estat: 'tasques', classe: 'AgCellData' },
        { data: '2026-12-08', dia: 8, estat: 'festa', classe: 'AgCellFesta' },
      ],
      resum: { marcat: 1, tasques: 1, festa: 1, info: 0, buit: 0 },
    });
  });

  it('prioritza AgCellSelected quan un dia apareix amb diverses classes al script', async () => {
    const html = paginaSenseCelles.replace(`daysMonth[i] = '8-AgCellFesta';`, `daysMonth[i] = '4-AgCellSelected';
      daysMonth[i] = '8-AgCellFesta';`);
    const { datasource } = entorn(html);
    const dades = await datasource.consultaAgenda('2026187915', 'FP1358521');
    expect(dades.dies.find(dia => dia.dia === 4)).toMatchObject({ estat: 'marcat', classe: 'AgCellSelected' });
  });

  it('avorta si sBid no respon dins del temps màxim', async () => {
    jest.useFakeTimers();
    const { datasource, fetch } = entorn();
    fetch.mockImplementation((_url, { signal }) => new Promise((_resolve, reject) => {
      signal.addEventListener('abort', () => reject(new DOMException('Cancel·lat', 'AbortError')), { once: true });
    }));
    const comprovacio = expect(datasource.consultaAgenda('2026187915', 'FP1358521')).rejects.toThrow('sBid no ha respost');
    await jest.advanceTimersByTimeAsync(30_000);
    await comprovacio;
    expect(fetch.mock.calls[0][1].signal.aborted).toBe(true);
    expect(jest.getTimerCount()).toBe(0);
  });

  it('ordena els dies per dia del mes encara que la taula no ho faci', () => {
    const paginaParsejada = parseja(`
      <table id="monthView"><tbody><tr>
        <td id="cellDay9" class="AgCellData"></td>
        <td id="cellDay3" class="AgCellSelected"></td>
      </tr></tbody></table>`);
    const dades = new Agenda().extreuAgenda(paginaParsejada, { codi_conveni: '1', codi_provisional: 'FP1' });
    expect(dades.dies.map(dia => dia.dia)).toEqual([3, 9]);
    expect(dades.entity_alumne).toBeNull();
    expect(dades.dies[0]).toMatchObject({ data: null, estat: 'marcat' });
  });
});
