import { jest } from '@jest/globals';
import { MemoriaCau, PREFIX, TTL_MS } from '../src/datasources/MemoriaCau.js';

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

describe('MemoriaCau', () => {
  let emmagatzematge;
  let ara;
  let cau;

  beforeEach(() => {
    emmagatzematge = crearEmmagatzematge();
    ara = 1_000_000;
    cau = new MemoriaCau({ emmagatzematge, ara: () => ara });
  });

  it('reutilitza la segona crida sense tornar a consultar i retorna una còpia', async () => {
    const consulta = jest.fn().mockResolvedValue({ llista: [1, 2] });

    const primera = await cau.obte('clau', consulta);
    expect(primera).toEqual({ dades: { llista: [1, 2] }, deCau: false, minuts: 0 });
    expect(consulta).toHaveBeenCalledTimes(1);

    const segona = await cau.obte('clau', consulta);
    expect(segona).toEqual({ dades: { llista: [1, 2] }, deCau: true, minuts: 0 });
    expect(consulta).toHaveBeenCalledTimes(1);

    segona.dades.llista.push(3);
    const tercera = await cau.obte('clau', consulta);
    expect(tercera.dades).toEqual({ llista: [1, 2] });
  });

  it('caduca als 10 minuts amb el rellotge injectat', async () => {
    const consulta = jest.fn().mockResolvedValueOnce('vella').mockResolvedValueOnce('nova');
    await cau.obte('clau', consulta);

    ara += 4 * 60_000;
    const dins = await cau.obte('clau', consulta);
    expect(dins).toEqual({ dades: 'vella', deCau: true, minuts: 4 });
    expect(consulta).toHaveBeenCalledTimes(1);

    ara += TTL_MS - 4 * 60_000;
    const caducada = await cau.obte('clau', consulta);
    expect(caducada).toEqual({ dades: 'nova', deCau: false, minuts: 0 });
    expect(consulta).toHaveBeenCalledTimes(2);
  });

  it('amb forca salta la cau i actualitza l’entrada', async () => {
    const consulta = jest.fn().mockResolvedValueOnce('vella').mockResolvedValueOnce('nova');
    await cau.obte('clau', consulta);
    ara += 60_000;

    const forçada = await cau.obte('clau', consulta, { forca: true });
    expect(forçada).toEqual({ dades: 'nova', deCau: false, minuts: 0 });
    expect(consulta).toHaveBeenCalledTimes(2);

    const desada = await cau.obte('clau', consulta);
    expect(desada).toEqual({ dades: 'nova', deCau: true, minuts: 0 });
    expect(consulta).toHaveBeenCalledTimes(2);
  });

  it('no desa res si la consulta falla', async () => {
    const error = new Error('fallada');
    const consulta = jest.fn().mockRejectedValueOnce(error).mockResolvedValueOnce('bona');

    await expect(cau.obte('clau', consulta)).rejects.toThrow('fallada');
    expect(emmagatzematge.dades.size).toBe(0);

    const resultat = await cau.obte('clau', consulta);
    expect(resultat.dades).toBe('bona');
    expect(consulta).toHaveBeenCalledTimes(2);
  });

  it('desa una llista buida com a resultat vàlid', async () => {
    const consulta = jest.fn().mockResolvedValue([]);
    await cau.obte('clau', consulta);
    const segona = await cau.obte('clau', consulta);
    expect(segona).toEqual({ dades: [], deCau: true, minuts: 0 });
    expect(consulta).toHaveBeenCalledTimes(1);
  });

  it('tracta el JSON malmès com a absent i l’esborra', async () => {
    emmagatzematge.setItem(`${PREFIX}anonim:clau`, '{malmés');
    const consulta = jest.fn().mockRejectedValue(new Error('fallada'));
    await expect(cau.obte('clau', consulta)).rejects.toThrow('fallada');
    expect(emmagatzematge.getItem(`${PREFIX}anonim:clau`)).toBeNull();
    expect(consulta).toHaveBeenCalledTimes(1);
  });

  it('tracta una data desada futura com a absent i l’esborra', async () => {
    emmagatzematge.setItem(
      `${PREFIX}anonim:clau`,
      JSON.stringify({ desat: ara + 60_000, dades: 'futura' }),
    );
    const consulta = jest.fn().mockResolvedValue('nova');
    const resultat = await cau.obte('clau', consulta);
    expect(resultat.dades).toBe('nova');
    expect(consulta).toHaveBeenCalledTimes(1);
    const desada = JSON.parse(emmagatzematge.getItem(`${PREFIX}anonim:clau`));
    expect(desada.desat).toBe(ara);
    expect(desada.dades).toBe('nova');
  });

  it('segueix consultant si la quota està plena o l’emmagatzematge falla', async () => {
    const ple = {
      get length() { return 0; },
      key: () => null,
      getItem: () => { throw new Error('quota'); },
      setItem: () => { throw new Error('quota'); },
      removeItem: () => { throw new Error('quota'); },
    };
    const cauPlena = new MemoriaCau({ emmagatzematge: ple, ara: () => ara });
    const consulta = jest.fn().mockResolvedValue('dada');
    expect(await cauPlena.obte('clau', consulta)).toEqual({ dades: 'dada', deCau: false, minuts: 0 });
    expect(await cauPlena.obte('clau', consulta)).toEqual({ dades: 'dada', deCau: false, minuts: 0 });
    expect(consulta).toHaveBeenCalledTimes(2);
    expect(() => cauPlena.esborraTot()).not.toThrow();
  });

  it('segueix consultant si localStorage no està disponible', async () => {
    const cauSense = new MemoriaCau({ emmagatzematge: null, ara: () => ara });
    const consulta = jest.fn().mockResolvedValue('dada');
    expect(await cauSense.obte('clau', consulta)).toEqual({ dades: 'dada', deCau: false, minuts: 0 });
    expect(await cauSense.obte('clau', consulta)).toEqual({ dades: 'dada', deCau: false, minuts: 0 });
    expect(consulta).toHaveBeenCalledTimes(2);
    expect(() => cauSense.esborraTot()).not.toThrow();
  });

  it('inclou l’usuari a la clau', async () => {
    cau = new MemoriaCau({ emmagatzematge, ara: () => ara, usuari: '42' });
    await cau.obte('clau', async () => 'dada');
    expect(emmagatzematge.dades.has(`${PREFIX}42:clau`)).toBe(true);
  });

  it('esborraTot només elimina les claus amb prefix i deixa intactes les de sBid', async () => {
    emmagatzematge.setItem('sBid:sessio', 'intacta');
    emmagatzematge.setItem('una-altra:clau', 'també-intacta');
    await cau.obte('dashboard', async () => 'dada');
    emmagatzematge.setItem(`${PREFIX}navegacio:anonim`, '{"desat":1}');

    cau.esborraTot();

    expect(emmagatzematge.getItem('sBid:sessio')).toBe('intacta');
    expect(emmagatzematge.getItem('una-altra:clau')).toBe('també-intacta');
    expect(emmagatzematge.getItem(`${PREFIX}anonim:dashboard`)).toBeNull();
    expect(emmagatzematge.getItem(`${PREFIX}navegacio:anonim`)).toBeNull();
  });

  it('una consulta iniciada abans d’esborrar no es desa després', async () => {
    let resoldre;
    const consulta = jest.fn().mockReturnValue(new Promise(done => { resoldre = done; }));
    const pendent = cau.obte('clau', consulta);
    cau.esborraTot();
    resoldre('resposta-antiga');
    expect((await pendent).dades).toBe('resposta-antiga');
    expect(emmagatzematge.dades.size).toBe(0);

    const nova = jest.fn().mockResolvedValue('resposta-nova');
    await cau.obte('clau', nova);
    expect(emmagatzematge.dades.has(`${PREFIX}anonim:clau`)).toBe(true);
  });
});
