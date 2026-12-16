import { jest } from '@jest/globals';
import { LlistaQuaderns } from '../src/datasources/llistaQuaderns.js';

describe('LlistaQuaderns', () => {
  let acordsDatasource;
  let quadernsDatasource;
  let datasource;

  beforeEach(() => {
    acordsDatasource = { acordsActualsIAdjacents: jest.fn().mockResolvedValue([]) };
    quadernsDatasource = { consultaQuadern: jest.fn(async (id, programa) => ({ quadern_id: id, programa })) };
    datasource = new LlistaQuaderns({ acordsDatasource, quadernsDatasource });
  });

  it('deduplica per quadern entre acords i cursos, conservant el programa disponible', async () => {
    const onProgress = jest.fn();
    acordsDatasource.acordsActualsIAdjacents.mockResolvedValue([
      { quadern_id: '123', programa: null, alumne: 'Anna', curs: '2026/2027' },
      { quadern_id: '123', programa: '547', alumne: 'Anna', curs: '2025/2026' },
      { quadern_id: '456', programa: ' ', alumne: 'Anna' },
      { quadern_id: '123', programa: '547' },
      ...[null, undefined, '', '0', '000', 'abc', '-1'].map(quadern_id => ({ quadern_id })),
    ]);
    expect(await datasource.llistaQuaderns(onProgress)).toEqual([
      { quadern_id: '123', programa: '547' }, { quadern_id: '456', programa: null },
    ]);
    expect(quadernsDatasource.consultaQuadern.mock.calls).toEqual([['123', '547'], ['456', null]]);
    expect(onProgress.mock.calls.map(([progres]) => progres)).toEqual([
      { carregats: 0, total: 2 },
      { carregats: 1, total: 2 },
      { carregats: 2, total: 2 },
    ]);
  });

  it('retorna una llista buida sense consultar fitxes si no hi ha acords', async () => {
    const onProgress = jest.fn();
    expect(await datasource.llistaQuaderns(onProgress)).toEqual([]);
    expect(quadernsDatasource.consultaQuadern).not.toHaveBeenCalled();
    expect(onProgress).toHaveBeenCalledWith({ carregats: 0, total: 0 });
  });

  it('propaga els errors de cerca i no presenta resultats parcials si falla una fitxa', async () => {
    acordsDatasource.acordsActualsIAdjacents.mockRejectedValueOnce(new Error('Sessió caducada'));
    await expect(datasource.llistaQuaderns()).rejects.toThrow('Sessió caducada');
    acordsDatasource.acordsActualsIAdjacents.mockResolvedValue([{ quadern_id: '123' }, { quadern_id: '456' }]);
    quadernsDatasource.consultaQuadern.mockResolvedValueOnce({ quadern_id: '123' }).mockRejectedValueOnce(new Error('Error 456'));
    const onProgress = jest.fn();
    await expect(datasource.llistaQuaderns(onProgress)).rejects.toThrow('Error 456');
    expect(onProgress.mock.calls.map(([progres]) => progres)).toEqual([
      { carregats: 0, total: 2 }, { carregats: 1, total: 2 },
    ]);
  });

  it('fa servir la memòria cau per als acords i per a cada fitxa i propaga forca', async () => {
    const memoriaCau = {
      obte: jest.fn(async (clau) => (clau === 'acords'
        ? { dades: [{ quadern_id: '123', programa: '547' }], deCau: true, minuts: 0 }
        : { dades: { quadern_id: '123', programa: '547' }, deCau: true, minuts: 0 })),
    };
    const ambCau = new LlistaQuaderns({ acordsDatasource, quadernsDatasource, memoriaCau });

    expect(await ambCau.llistaQuaderns()).toEqual([{ quadern_id: '123', programa: '547' }]);
    expect(acordsDatasource.acordsActualsIAdjacents).not.toHaveBeenCalled();
    expect(quadernsDatasource.consultaQuadern).not.toHaveBeenCalled();
    expect(memoriaCau.obte.mock.calls.map(([clau]) => clau)).toEqual(['acords', 'quadern:123']);
    expect(memoriaCau.obte.mock.calls[0][2]).toEqual({ forca: false });

    await ambCau.llistaQuaderns(() => {}, { forca: true });
    expect(memoriaCau.obte.mock.calls.slice(-2).map(([, , opcions]) => opcions))
      .toEqual([{ forca: true }, { forca: true }]);
  });
});
