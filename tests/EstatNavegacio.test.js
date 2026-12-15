import { EstatNavegacio } from '../src/EstatNavegacio.js';
import { PREFIX } from '../src/datasources/MemoriaCau.js';

const crearEmmagatzematge = () => {
  const dades = new Map();
  return {
    dades,
    get length() { return dades.size; },
    key(index) { return [...dades.keys()][index] ?? null; },
    getItem(clau) { return dades.has(clau) ? dades.get(clau) : null; },
    setItem(clau, valor) { dades.set(clau, String(valor)); },
    removeItem(clau) { dades.delete(clau); },
  };
};

describe('EstatNavegacio', () => {
  let emmagatzematge;
  let ara;
  let estat;

  beforeEach(() => {
    emmagatzematge = crearEmmagatzematge();
    ara = 2_000_000;
    estat = new EstatNavegacio({ emmagatzematge, ara: () => ara });
  });

  it('desa, recupera i esborra l’estat amb la clau de navegació', () => {
    const dades = {
      vista: 'quadern', quadernId: '456', vistesOrigen: ['dashboard'],
      scroll: 120, scrollOrigen: 40, ordre: { 'Informàtica\nObert': { criteri: 'alumne', descendent: true } },
    };
    estat.desa(dades);
    expect(emmagatzematge.dades.has(`${PREFIX}navegacio:anonim`)).toBe(true);
    expect(estat.recupera()).toEqual(dades);

    estat.esborra();
    expect(estat.recupera()).toBeNull();
    expect(emmagatzematge.dades.size).toBe(0);
  });

  it('caduca als 10 minuts', () => {
    estat.desa({ vista: 'dashboard', scroll: 0, ordre: {} });
    ara += 9 * 60_000;
    expect(estat.recupera()).not.toBeNull();

    ara += 60_000;
    expect(estat.recupera()).toBeNull();
    expect(emmagatzematge.dades.size).toBe(0);
  });

  it('descarta un estat malmès, caducat o amb forma invàlida', () => {
    const clau = `${PREFIX}navegacio:anonim`;

    emmagatzematge.setItem(clau, '{malmès');
    expect(estat.recupera()).toBeNull();
    expect(emmagatzematge.getItem(clau)).toBeNull();

    emmagatzematge.setItem(clau, JSON.stringify({ desat: ara - 10 * 60_000, estat: { vista: 'dashboard' } }));
    expect(estat.recupera()).toBeNull();
    expect(emmagatzematge.getItem(clau)).toBeNull();

    emmagatzematge.setItem(clau, JSON.stringify({ desat: ara, estat: { vista: 'desconeguda' } }));
    expect(estat.recupera()).toBeNull();

    emmagatzematge.setItem(clau, JSON.stringify({ desat: ara, estat: { vista: 'quadern', quadernId: '456', vistesOrigen: [] } }));
    expect(estat.recupera()).toBeNull();

    emmagatzematge.setItem(clau, JSON.stringify({ desat: ara, estat: { vista: 'quadern', quadernId: '', vistesOrigen: ['dashboard'] } }));
    expect(estat.recupera()).toBeNull();

    emmagatzematge.setItem(clau, JSON.stringify({ desat: ara + 60_000, estat: { vista: 'dashboard' } }));
    expect(estat.recupera()).toBeNull();
  });

  it('no fa caure l’script si l’emmagatzematge falla', () => {
    const trencat = {
      getItem: () => { throw new Error('error'); },
      setItem: () => { throw new Error('error'); },
      removeItem: () => { throw new Error('error'); },
    };
    const sense = new EstatNavegacio({ emmagatzematge: trencat, ara: () => ara });
    expect(sense.desa({ vista: 'dashboard' })).toBe(false);
    expect(sense.recupera()).toBeNull();
    expect(() => sense.esborra()).not.toThrow();
  });
});
