import { jest } from '@jest/globals';
import { InformesPeriodics } from '../src/datasources/informesPeriodics.js';

// Estructura de la captura 2026-12-15_141652-informes_periodics, amb dades inventades.
const fila = (data, alumne, estat, codi, pk) => `<tr>
  <td data-title="DATA"><font >${data}</font></td>
  <td data-title="DESCRIPCI&#211;"><font >Informe periòdic (${alumne})</font></td>
  <td data-title="ESTAT" class="centrado"><font class="pildora"><span class="badge rounded-pill">${estat}</span></font></td>
  <td data-title="ACCIONS" class="centrado"><button class="btn btn-primary" type="button" onClick="location.href='/sBid/modules/ActivitatValoracioFct?moduleaction=show&conveni_valoracio_pk=${pk}&codi_conveni=${codi}&codi_conveni_provisional=FP1&hash_code=abc&newSystem=547';" ><span name="Visualitzar"></span>&nbsp;Visualitzar</button></td>
</tr>`;
const pagina = (files, { pagines = 1, actual = 1, professor = '77' } = {}) => `
  <form id="workingForm" name="workingForm" method="POST" action="/sBid/modules/Tasques">
    <input type="hidden" name="moduleaction" value="">
    <input type="hidden" name="cod_notificacio_pk" value="">
    <input type="hidden" name="page" value="${actual}">
    <input type="hidden" name="tipusTasques" value="1">
    <input type="hidden" name="data_desde" value="">
    <input type="hidden" name="data_fins" value="">
    <input type="hidden" name="estat" value="">
    <input type="hidden" name="professor" value="${professor}">
    <input type="text" name="visible" value="no">
    ${pagines > 1 ? `<nav><ul class="pagination pagination-sm">${Array.from({ length: pagines }, (_, i) =>
    `<li class="page-item"><a class="page-link"href="javascript:novaPag(${i + 1})"><span>${i + 1}</span></a></li>`).join('')}
    <li class="page-item"><a class="page-link"href="javascript:novaPag(${Math.min(actual + 1, pagines)})">&raquo;</a></li></ul></nav>` : ''}
    <table><thead><tr><th>DATA</th><th>DESCRIPCI&#211;</th><th>ESTAT</th><th>ACCIONS</th></tr></thead><tbody>${files.join('')}</tbody></table>
  </form>`;
const resposta = (html, extra = {}) => ({ ok: true, status: 200, text: async () => html, ...extra });

describe('InformesPeriodics', () => {
  const cos = (fetch, crida) => Object.fromEntries(new URLSearchParams(fetch.mock.calls[crida][1].body));

  it('obre el mòdul, cerca els informes periòdics i recorre totes les pàgines amb els camps ocults', async () => {
    const fetch = jest.fn()
      .mockResolvedValueOnce(resposta(pagina([])))
      .mockResolvedValueOnce(resposta(pagina([
        fila('30/09/2026', 'Anna Exemple', 'Realitzada', '2026100', '501'),
        fila('30/10/2026', 'Anna Exemple', "Pendent per part de l'alumne", '2026100', '502'),
      ], { pagines: 3 })))
      .mockResolvedValueOnce(resposta(pagina([fila('30/11/2026', 'Bernat Prova', 'Signada', '2026200', '601')], { pagines: 3, actual: 2 })))
      .mockResolvedValueOnce(resposta(pagina([], { pagines: 3, actual: 3 })));
    const informes = await new InformesPeriodics({ document, fetch }).informesPeriodics();

    expect(fetch).toHaveBeenCalledTimes(4);
    for (const [url, opcions] of fetch.mock.calls) {
      expect(url).toBe('https://www.empresaiformacio.org/sBid/modules/Tasques');
      expect(opcions.method).toBe('POST');
      expect(opcions.credentials).toBe('same-origin');
      expect(opcions.headers).toEqual({ 'Content-Type': 'application/x-www-form-urlencoded' });
    }
    expect(cos(fetch, 0)).toMatchObject({ moduleaction: 'show', estat: 'P', tipusTasques: '' });
    expect(fetch.mock.calls[1][1].body).toBe('moduleaction=search&qid=&tipusTasques=1&data_desde=&data_fins=&estat=&professor=');
    expect(cos(fetch, 2)).toEqual({
      moduleaction: 'search', cod_notificacio_pk: '', page: '2', tipusTasques: '1',
      data_desde: '', data_fins: '', estat: '', professor: '77',
    });
    expect(cos(fetch, 3).page).toBe('3');
    expect(informes).toEqual([
      { data: '2026-09-30', mes: '202609', descripcio: 'Informe periòdic (Anna Exemple)', estat: 'realitzat', text: 'Realitzada', codi_acord: '2026100', valoracio_id: '501' },
      { data: '2026-10-30', mes: '202610', descripcio: 'Informe periòdic (Anna Exemple)', estat: 'pendent', text: "Pendent per part de l'alumne", codi_acord: '2026100', valoracio_id: '502' },
      { data: '2026-11-30', mes: '202611', descripcio: 'Informe periòdic (Bernat Prova)', estat: 'desconegut', text: 'Signada', codi_acord: '2026200', valoracio_id: '601' },
    ]);
  });

  it('extreu files sense acció o amb dates invàlides sense inventar valors i ignora les files alienes', () => {
    const html = pagina([
      '<tr><td data-title="DATA">31/02/2026</td><td data-title="DESCRIPCIÓ">Informe</td><td data-title="ESTAT">Realitzada</td><td data-title="ACCIONS"></td></tr>',
      '<tr><td data-title="DATA"></td><td data-title="ESTAT"></td></tr>',
      '<tr><td>Fila sense títols</td></tr>',
    ]);
    const informes = new InformesPeriodics({ document }).extreuInformes(new DOMParser().parseFromString(html, 'text/html'));
    expect(informes).toEqual([
      { data: null, mes: null, descripcio: 'Informe', estat: 'realitzat', text: 'Realitzada', codi_acord: null, valoracio_id: null },
      { data: null, mes: null, descripcio: '', estat: 'desconegut', text: '', codi_acord: null, valoracio_id: null },
    ]);
  });

  it('retorna una llista buida sense resultats i comparteix les crides simultànies', async () => {
    const fetch = jest.fn().mockResolvedValue(resposta(pagina([])));
    const datasource = new InformesPeriodics({ document, fetch });
    const [primera, segona] = await Promise.all([datasource.informesPeriodics(), datasource.informesPeriodics()]);
    expect(primera).toEqual([]);
    expect(segona).toBe(primera);
    expect(fetch).toHaveBeenCalledTimes(2);
    await datasource.informesPeriodics();
    expect(fetch).toHaveBeenCalledTimes(4);
  });

  it.each([
    ['un error HTTP', resposta('', { ok: false, status: 500 }), 'HTTP 500'],
    ['la pantalla de login', resposta('<form id="loginForm"></form>'), 'La sessió de sBid ha caducat.'],
    ['una pantalla d’error', resposta('<div class="alert alert-danger">Error intern</div>'), 'sBid ha retornat: Error intern'],
    ['una resposta sense formulari', resposta('<p>Res</p>'), "No s'ha rebut la pàgina de tasques."],
  ])('rebutja %s', async (_, dolenta, missatge) => {
    const fetch = jest.fn().mockResolvedValueOnce(resposta(pagina([]))).mockResolvedValueOnce(dolenta);
    await expect(new InformesPeriodics({ document, fetch }).informesPeriodics())
      .rejects.toThrow(`No s'ha pogut consultar la pàgina 1 dels informes periòdics: ${missatge.startsWith('HTTP') ? `sBid ha retornat ${missatge}.` : missatge}`);
  });

  it('no retorna resultats parcials si falla una pàgina i indica quina', async () => {
    const fetch = jest.fn()
      .mockResolvedValueOnce(resposta(pagina([])))
      .mockResolvedValueOnce(resposta(pagina([fila('30/09/2026', 'Anna', 'Realitzada', '1', '2')], { pagines: 2 })))
      .mockRejectedValueOnce(new Error('xarxa caiguda'));
    await expect(new InformesPeriodics({ document, fetch }).informesPeriodics())
      .rejects.toThrow("No s'ha pogut consultar la pàgina 2 dels informes periòdics: xarxa caiguda");
  });

  it('avorta la petició quan s’esgota el temps i exigeix document i fetch', async () => {
    jest.useFakeTimers();
    const fetch = jest.fn((url, { signal }) => new Promise((_, reject) => {
      signal.addEventListener('abort', () => reject(new Error('aborted')));
    }));
    const pendent = new InformesPeriodics({ document, fetch, timeoutMs: 50 }).informesPeriodics();
    const comprovacio = expect(pendent).rejects.toThrow('sBid no ha respost en consultar el mòdul de tasques dels informes periòdics.');
    jest.advanceTimersByTime(50);
    await comprovacio;
    jest.useRealTimers();
    await expect(new InformesPeriodics({ document, fetch: null }).informesPeriodics())
      .rejects.toThrow('Cal un document de sBid carregat i fetch');
  });
});
