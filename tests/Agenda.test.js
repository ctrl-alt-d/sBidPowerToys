import { jest } from '@jest/globals';
import { Agenda } from '../src/datasources/agenda.js';

const resposta = text => ({ ok: true, status: 200, text: async () => text });

function entorn(opcions = {}) {
  const fetch = jest.fn().mockResolvedValue(resposta(''));
  const datasource = new Agenda({ document, fetch, ...opcions });
  return { datasource, fetch };
}

describe('Agenda', () => {
  beforeEach(() => { document.body.innerHTML = ''; });
  afterEach(() => jest.useRealTimers());

  it('consulta un mes amb el POST diesMarcatsMesAjaxAlumne', async () => {
    const { datasource, fetch } = entorn();
    fetch.mockResolvedValueOnce(resposta('\n 3-AgCellInfo,17-AgCellBaixa,18-AgCellInfo'));
    await expect(datasource.consultaMes('2412239', '202611')).resolves.toEqual({
      mes: '202611',
      dies: [
        { data: '2026-11-03', dia: 3, estat: 'info', classe: 'AgCellInfo' },
        { data: '2026-11-17', dia: 17, estat: 'baixa', classe: 'AgCellBaixa' },
        { data: '2026-11-18', dia: 18, estat: 'info', classe: 'AgCellInfo' },
      ],
      resum: { marcat: 0, tasques: 0, festa: 0, info: 2, baixa: 1, buit: 0 },
    });
    const [url, options] = fetch.mock.calls[0];
    expect(url).toBe('https://www.empresaiformacio.org/sBid/modules/Agenda');
    expect(options).toMatchObject({
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: 'moduleaction=diesMarcatsMesAjaxAlumne&entityAlumne=2412239&dia=20261101000000',
      signal: expect.any(AbortSignal),
    });
    expect(document.body.innerHTML).toBe('');
  });

  it('ignora entrades invàlides i prioritza AgCellSelected dins un mateix dia', async () => {
    const { datasource, fetch } = entorn();
    fetch.mockResolvedValueOnce(resposta('4-AgCellData, respostastranya, ,4-AgCellSelected,10-AgCellFesta'));
    const dades = await datasource.consultaMes('2412239', '202612');
    expect(dades.dies).toEqual([
      { data: '2026-12-04', dia: 4, estat: 'marcat', classe: 'AgCellSelected' },
      { data: '2026-12-10', dia: 10, estat: 'festa', classe: 'AgCellFesta' },
    ]);
    expect(dades.resum).toEqual({ marcat: 1, tasques: 0, festa: 1, info: 0, baixa: 0, buit: 0 });
  });

  it('valida l’entitat, el mes i les dependències abans de consultar', async () => {
    const { datasource, fetch } = entorn();
    await expect(datasource.consultaMes('abc', '202611')).rejects.toThrow('entity_alumne');
    await expect(datasource.consultaMes('2412239', '202613')).rejects.toThrow('YYYYMM');
    await expect(datasource.consultaMes('2412239', '2026')).rejects.toThrow('YYYYMM');
    await expect(new Agenda().consultaMes('2412239', '202611')).rejects.toThrow('Cal un document');
    expect(fetch).not.toHaveBeenCalled();
  });

  it('propaga errors HTTP i de xarxa amb el mes consultat', async () => {
    const { datasource, fetch } = entorn();
    fetch.mockResolvedValueOnce({ ok: false, status: 403 });
    await expect(datasource.consultaMes('2412239', '202611')).rejects.toThrow('HTTP 403');
    fetch.mockResolvedValueOnce({ ok: false, status: 403 });
    await expect(datasource.consultaMes('2412239', '202611')).rejects.toThrow('el mes 202611');
    fetch.mockRejectedValueOnce(new TypeError('Xarxa no disponible'));
    await expect(datasource.consultaMes('2412239', '202611')).rejects.toThrow('Xarxa no disponible');
  });

  it('rebutja una resposta amb sessió caducada o sense entrades vàlides', async () => {
    const { datasource, fetch } = entorn();
    fetch.mockResolvedValueOnce(resposta('<html><head></head></html>'));
    await expect(datasource.consultaMes('2412239', '202611')).rejects.toThrow('sessió');
    fetch.mockResolvedValueOnce(resposta('resposta estranya'));
    await expect(datasource.consultaMes('2412239', '202611')).rejects.toThrow('Resposta inesperada');
  });

  it('avorta si sBid no respon dins del temps màxim', async () => {
    jest.useFakeTimers();
    const { datasource, fetch } = entorn();
    fetch.mockImplementation((_url, { signal }) => new Promise((_resolve, reject) => {
      signal.addEventListener('abort', () => reject(new DOMException('Cancel·lat', 'AbortError')), { once: true });
    }));
    const comprovacio = expect(datasource.consultaMes('2412239', '202611')).rejects.toThrow('sBid no ha respost');
    await jest.advanceTimersByTimeAsync(30_000);
    await comprovacio;
    expect(fetch.mock.calls[0][1].signal.aborted).toBe(true);
    expect(jest.getTimerCount()).toBe(0);
  });

  it('rebutja entitats no numèriques i dies fora del mes', async () => {
    const { datasource, fetch } = entorn();
    await expect(datasource.consultaMes('0', '202611')).rejects.toThrow('entity_alumne');
    await expect(datasource.consultaMes('123&x=1', '202611')).rejects.toThrow('entity_alumne');
    expect(fetch).not.toHaveBeenCalled();

    fetch.mockResolvedValueOnce(resposta('0-AgCellInfo,31-AgCellInfo,15-AgCellInfo'));
    const dades = await datasource.consultaMes('2412239', '202611'); // novembre té30 dies
    expect(dades.dies.map(dia => dia.dia)).toEqual([15]);
  });

  it('rebutja mesos invàlids al calcular el mes veí', () => {
    const { datasource } = entorn();
    expect(() => datasource.mesAnterior('202600')).toThrow('YYYYMM');
    expect(() => datasource.mesSeguent('202613')).toThrow('YYYYMM');
  });

  it('calcula el mes actual, l’anterior i el següent creuant gener i desembre', () => {
    const { datasource } = entorn();
    expect(datasource.mesActual()).toMatch(/^\d{6}$/);
    expect(datasource.mesAnterior('202612')).toBe('202611');
    expect(datasource.mesAnterior('202601')).toBe('202512');
    expect(datasource.mesAnterior('202610')).toBe('202609');
    expect(datasource.mesSeguent('202612')).toBe('202701');
    expect(datasource.mesSeguent('202611')).toBe('202612');
    expect(datasource.mesSeguent('202601')).toBe('202602');
  });

  it('recorre mesos enrere fins a trobar un dia info i respecta el límit', async () => {
    const { datasource, fetch } = entorn();
    fetch.mockResolvedValueOnce(resposta('10-AgCellData'))
      .mockResolvedValueOnce(resposta('10-AgCellData'))
      .mockResolvedValueOnce(resposta('5-AgCellInfo,6-AgCellInfo'));
    const ara = new Date();
    const mesActual = `${ara.getFullYear()}${String(ara.getMonth() + 1).padStart(2, '0')}`;
    const primer = datasource.mesAnterior(mesActual);
    const segon = datasource.mesAnterior(primer);
    await expect(datasource.ultimDiaMarcat('2412239'))
      .resolves.toBe(`${segon.slice(0, 4)}-${segon.slice(4, 6)}-06`);
    expect(fetch).toHaveBeenCalledTimes(3);
    expect(fetch.mock.calls[0][1].body).toContain(`entityAlumne=2412239&dia=${mesActual}01000000`);
    expect(fetch.mock.calls[1][1].body).toContain(`dia=${primer}01000000`);
    expect(fetch.mock.calls[2][1].body).toContain(`dia=${segon}01000000`);

    const limitat = entorn({ limitMesos: 2 });
    await expect(limitat.datasource.ultimDiaMarcat('2412239')).resolves.toBeNull();
    expect(limitat.fetch).toHaveBeenCalledTimes(2);
  });

  it('no consulta res sense entitat i torna null', async () => {
    const { datasource, fetch } = entorn();
    await expect(datasource.ultimDiaMarcat('')).resolves.toBeNull();
    await expect(datasource.ultimDiaMarcat()).resolves.toBeNull();
    expect(fetch).not.toHaveBeenCalled();
  });

  it('propaga l’error d’un mes intermedi del recorregut sense continuar', async () => {
    const { datasource, fetch } = entorn();
    fetch.mockResolvedValueOnce(resposta('10-AgCellData'))
      .mockRejectedValueOnce(new TypeError('Xarxa caiguda'));
    await expect(datasource.ultimDiaMarcat('2412239')).rejects.toThrow('Xarxa caiguda');
    expect(fetch).toHaveBeenCalledTimes(2);
  });

  it('prioritza AgCellSelected quan ve abans d’AgCellData a la resposta', async () => {
    const { datasource, fetch } = entorn();
    fetch.mockResolvedValueOnce(resposta('4-AgCellSelected,4-AgCellData'));
    const dades = await datasource.consultaMes('2412239', '202612');
    expect(dades.dies).toEqual([
      { data: '2026-12-04', dia: 4, estat: 'marcat', classe: 'AgCellSelected' },
    ]);
    expect(dades.resum).toEqual({ marcat: 1, tasques: 0, festa: 0, info: 0, baixa: 0, buit: 0 });
  });

  describe('resumDies', () => {
    const mesos = fetch => fetch.mock.calls.map(([, { body }]) => new URLSearchParams(body).get('dia').slice(0, 6));
    const ambMesos = (respostes, opcions) => {
      const { datasource, fetch } = entorn(opcions);
      fetch.mockImplementation(async (url, { body }) => resposta(respostes[new URLSearchParams(body).get('dia').slice(0, 6)] ?? ''));
      return { datasource, fetch };
    };

    beforeEach(() => {
      jest.useFakeTimers({ now: new Date(2026, 11, 15, 10) });
    });

    it('compta els dies amb tasques sense marcar anteriors a avui i troba l’últim dia marcat', async () => {
      const { datasource, fetch } = ambMesos({
        202612: '1-AgCellInfo,2-AgCellData,8-AgCellFesta,9-AgCellBaixa,14-AgCellData,15-AgCellData,16-AgCellData',
        202611: '3-AgCellData,4-AgCellInfo,5-AgCellData',
        202610: '1-AgCellData',
      });
      await expect(datasource.resumDies('2412239', { des: '2026-11-03', fins: '2027-05-28' }))
        .resolves.toEqual({ ultim: '2026-12-01', ultimDesconegut: false, noInformats: 4 });
      expect(mesos(fetch)).toEqual(['202612', '202611']);
    });

    it('comença al mes de fi si el període ja ha acabat i no passa de limitMesos', async () => {
      const { datasource, fetch } = ambMesos({ 202605: '28-AgCellData', 202604: '7-AgCellInfo' }, { limitMesos: 3 });
      await expect(datasource.resumDies('2412239', { des: '2025-09-15', fins: '2026-05-29' }))
        .resolves.toEqual({ ultim: '2026-04-07', ultimDesconegut: false, noInformats: 1 });
      expect(mesos(fetch)).toEqual(['202605', '202604', '202603']);
    });

    it('sense període s’atura al primer mes sense dies marcats ni amb tasques', async () => {
      const { datasource, fetch } = ambMesos({ 202612: '1-AgCellData', 202611: '1-AgCellFesta', 202610: '1-AgCellData' });
      await expect(datasource.resumDies('2412239')).resolves.toEqual({ ultim: null, ultimDesconegut: false, noInformats: 1 });
      expect(mesos(fetch)).toEqual(['202612', '202611']);
    });

    it('no consulta els mesos omesos i conserva l’últim dia marcat si és posterior', async () => {
      const { datasource, fetch } = ambMesos({ 202612: '1-AgCellInfo,2-AgCellData', 202611: '3-AgCellData', 202610: '1-AgCellData' });
      await expect(datasource.resumDies('2412239', { des: '2026-10-01', mesosOmesos: new Set(['202611']) }))
        .resolves.toEqual({ ultim: '2026-12-01', ultimDesconegut: false, noInformats: 2 });
      expect(mesos(fetch)).toEqual(['202612', '202610']);
    });

    it('dona l’últim dia marcat per desconegut si pot ser en un mes omès, i els mesos omesos compten per al límit', async () => {
      const { datasource, fetch } = ambMesos({ 202612: '1-AgCellData', 202610: '1-AgCellInfo' }, { limitMesos: 3 });
      await expect(datasource.resumDies('2412239', { des: '2026-01-01', mesosOmesos: new Set(['202611']) }))
        .resolves.toEqual({ ultim: null, ultimDesconegut: true, noInformats: 1 });
      expect(mesos(fetch)).toEqual(['202612', '202610']);
    });

    it('no consulta res sense entitat ni si el període encara no ha començat, i propaga els errors', async () => {
      const { datasource, fetch } = entorn();
      await expect(datasource.resumDies('')).resolves.toEqual({ ultim: null, ultimDesconegut: false, noInformats: 0 });
      await expect(datasource.resumDies('2412239', { des: '2027-01-10', fins: '2027-05-28' }))
        .resolves.toEqual({ ultim: null, ultimDesconegut: false, noInformats: 0 });
      expect(fetch).not.toHaveBeenCalled();
      fetch.mockRejectedValueOnce(new TypeError('Xarxa caiguda'));
      await expect(datasource.resumDies('2412239')).rejects.toThrow('Xarxa caiguda');
    });
  });
});
