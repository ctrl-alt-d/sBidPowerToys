import { jest } from '@jest/globals';
import { AgendaCalendari } from '../src/componentsUI/AgendaCalendari.js';

const flush = () => new Promise(resolve => setTimeout(resolve, 0));
const resumBuit = { marcat: 0, tasques: 0, festa: 0, info: 0, baixa: 0, buit: 0 };
const diesDesembre = [
  { data: '2026-12-03', dia: 3, estat: 'info', classe: 'AgCellInfo' },
  { data: '2026-12-08', dia: 8, estat: 'festa', classe: 'AgCellFesta' },
  { data: '2026-12-17', dia: 17, estat: 'baixa', classe: 'AgCellBaixa' },
  { data: '2026-12-18', dia: 18, estat: 'tasques', classe: 'AgCellData' },
];
const resumDesembre = { marcat: 0, tasques: 1, festa: 1, info: 1, baixa: 1, buit: 0 };
const mesAnterior = mes => {
  const any = Number(mes.slice(0, 4));
  const numero = Number(mes.slice(4, 6));
  return numero === 1 ? `${any - 1}12` : `${any}${String(numero - 1).padStart(2, '0')}`;
};
const mesSeguent = mes => {
  const any = Number(mes.slice(0, 4));
  const numero = Number(mes.slice(4, 6));
  return numero === 12 ? `${any + 1}01` : `${any}${String(numero + 1).padStart(2, '0')}`;
};

describe('AgendaCalendari', () => {
  let container;
  let datasource;
  let component;

  beforeEach(() => {
    document.body.replaceChildren();
    container = document.createElement('div');
    document.body.append(container);
    datasource = {
      mesActual: jest.fn(() => '202612'),
      mesAnterior: jest.fn(mesAnterior),
      mesSeguent: jest.fn(mesSeguent),
      consultaMes: jest.fn(() => Promise.resolve({ mes: '202612', dies: diesDesembre, resum: resumDesembre })),
      ultimDiaMarcat: jest.fn(() => Promise.resolve('2026-12-03')),
      limitMesos: 12,
    };
    component = new AgendaCalendari({ document, datasource });
  });
  afterEach(() => jest.useRealTimers());

  it('carrega el mes actual, pinta la graella amb els estats i mostra el badge', async () => {
    await component.render(container, { alumne_id: '2412239', nom: 'Anna Exemple' });
    expect(datasource.consultaMes).toHaveBeenCalledWith('2412239', '202612');
    expect(container.querySelector('h4').textContent).toBe('Agenda');
    expect(container.querySelector('.sbid-powertoys-agenda__mes').textContent).toBe('Desembre 2026');
    expect(container.querySelector('table').getAttribute('aria-label'))
      .toBe('Agenda de Anna Exemple · Desembre 2026');
    expect([...container.querySelectorAll('th')].map(th => th.textContent))
      .toEqual(['DL', 'DM', 'DC', 'DJ', 'DV', 'DS', 'DG']);

    const celles = [...container.querySelectorAll('tbody td')];
    const offset = (new Date(2026, 11, 1).getDay() + 6) % 7;
    expect(celles).toHaveLength(Math.ceil((offset + 31) / 7) * 7);
    expect(celles[0].getAttribute('aria-hidden')).toBe('true');
    expect(celles[offset].textContent).toBe('1');

    const dia3 = celles[offset + 2];
    expect(dia3.className).toContain('sbid-powertoys-agenda__dia--info');
    expect(dia3.getAttribute('aria-label')).toMatch(/^3 de desembre de 2026, dia marcat/);
    const dia17 = celles[offset + 16];
    expect(dia17.className).toContain('sbid-powertoys-agenda__dia--baixa');
    expect(dia17.getAttribute('aria-label')).toMatch(/^17 de desembre de 2026, absència/);
    const dia20 = celles[offset + 19]; // diumenge sense estat
    expect(dia20.className).toContain('sbid-powertoys-agenda__dia--buit');
    expect(dia20.className).toContain('sbid-powertoys-agenda__dia--cap-setmana');
    expect(dia20.getAttribute('aria-label')).toMatch(/^20 de desembre de 2026, dia normal/);

    expect(container.querySelector('.sbid-powertoys-agenda__resum').textContent)
      .toBe('1 dia marcat · 1 dia amb tasques · 1 dia festiu · 1 absència');
    expect(container.querySelector('.sbid-powertoys-agenda__badge').textContent)
      .toBe('Últim dia marcat: 03/12/2026');
    expect(container.querySelectorAll('.sbid-powertoys-agenda__llegenda li')).toHaveLength(7);
    expect(container.querySelector('[role="alert"]').hidden).toBe(true);
  });

  it('canvia de mes, actualitza el títol quan arriben les dades i reutilitza la memòria cau', async () => {
    await component.render(container, { alumne_id: '2412239', nom: 'Anna' });
    datasource.consultaMes.mockResolvedValueOnce({ mes: '202701', dies: [], resum: resumBuit });
    container.querySelector('[data-action="seguent"]').click();
    await flush();
    expect(datasource.mesSeguent).toHaveBeenCalledWith('202612');
    expect(datasource.consultaMes).toHaveBeenLastCalledWith('2412239', '202701');
    expect(container.querySelector('.sbid-powertoys-agenda__mes').textContent).toBe('Gener 2027');
    expect(container.querySelector('.sbid-powertoys-agenda__resum').textContent)
      .toBe('Cap dia marcat durant gener de 2027.');

    container.querySelector('[data-action="anterior"]').click();
    await flush();
    // Desembre ja estava consultat: no es torna a fer la petició.
    expect(datasource.consultaMes).toHaveBeenCalledTimes(2);
    expect(container.querySelector('.sbid-powertoys-agenda__mes').textContent).toBe('Desembre 2026');
    expect(container.querySelector('.sbid-powertoys-agenda__resum').textContent)
      .toBe('1 dia marcat · 1 dia amb tasques · 1 dia festiu · 1 absència');
  });

  it('mostra l’error amb el nom de l’alumne, manté la graella i permet reintentar el mes fallit', async () => {
    const logger = { error: jest.fn() };
    component = new AgendaCalendari({ document, datasource, logger });
    await component.render(container, { alumne_id: '2412239', nom: 'Anna Exemple' });

    datasource.consultaMes.mockRejectedValueOnce(new Error('HTTP 500'));
    container.querySelector('[data-action="seguent"]').click();
    await flush();
    const alerta = container.querySelector('[role="alert"]');
    expect(alerta.hidden).toBe(false);
    expect(alerta.textContent).toContain('Anna Exemple');
    expect(alerta.textContent).toContain('HTTP 500');
    expect(container.querySelector('[data-action="reintenta"]').hidden).toBe(false);
    expect(container.querySelector('.sbid-powertoys-agenda__mes').textContent).toBe('Desembre 2026');
    expect(logger.error).toHaveBeenCalled();

    datasource.consultaMes.mockResolvedValueOnce({ mes: '202701', dies: [], resum: resumBuit });
    container.querySelector('[data-action="reintenta"]').click();
    await flush();
    // El reintent prova el mes que va fallar (gener), no el visible.
    expect(datasource.consultaMes).toHaveBeenLastCalledWith('2412239', '202701');
    expect(container.querySelector('[role="alert"]').hidden).toBe(true);
    expect(container.querySelector('.sbid-powertoys-agenda__mes').textContent).toBe('Gener 2027');
  });

  it('mostra «Cap dia marcat en els darrers12 mesos» al badge sense dades', async () => {
    datasource.ultimDiaMarcat.mockResolvedValue(null);
    await component.render(container, { alumne_id: '2412239', nom: 'Anna' });
    await flush();
    expect(container.querySelector('.sbid-powertoys-agenda__badge').textContent)
      .toBe('Cap dia marcat en els darrers 12 mesos');
  });

  it('indica la càrrega i ignora la resposta després de desmuntar', async () => {
    let resolve;
    datasource.consultaMes.mockReturnValue(new Promise(done => { resolve = done; }));
    const pendent = component.render(container, { alumne_id: '2412239', nom: 'Anna' });
    expect(container.querySelector('[role="status"]').textContent).toContain('Carregant');
    expect(container.querySelector('.sbid-powertoys-agenda__taula').getAttribute('aria-busy')).toBe('true');
    expect(container.querySelector('[data-action="anterior"]').disabled).toBe(true);
    expect(container.querySelector('[data-action="seguent"]').disabled).toBe(true);
    component.desmunta();
    resolve({ mes: '202612', dies: diesDesembre, resum: resumDesembre });
    await pendent;
    expect(container.querySelector('.sbid-powertoys-agenda__mes').textContent).toBe('');
  });

  it('reactiva els botons de navegació quan la càrrega acaba bé', async () => {
    await component.render(container, { alumne_id: '2412239', nom: 'Anna' });
    expect(container.querySelector('[data-action="anterior"]').disabled).toBe(false);
    expect(container.querySelector('[data-action="seguent"]').disabled).toBe(false);
    expect(container.querySelector('.sbid-powertoys-agenda__taula').getAttribute('aria-busy')).toBe('false');
  });

  it('mostra el detall de l’error encara que sBid no llanci un Error', async () => {
    await component.render(container, { alumne_id: '2412239', nom: 'Anna Exemple' });
    datasource.consultaMes.mockRejectedValueOnce('error estrany');
    container.querySelector('[data-action="seguent"]').click();
    await flush();
    const alerta = container.querySelector('[role="alert"]');
    expect(alerta.hidden).toBe(false);
    expect(alerta.textContent).toContain('Anna Exemple');
    expect(alerta.textContent).toContain('error estrany');
  });

  it('mostra «no disponible» al badge quan la consulta falla', async () => {
    const logger = { error: jest.fn() };
    component = new AgendaCalendari({ document, datasource, logger });
    datasource.ultimDiaMarcat.mockRejectedValueOnce(new Error('Sessió caducada'));
    await component.render(container, { alumne_id: '2412239', nom: 'Anna' });
    await flush();
    expect(container.querySelector('.sbid-powertoys-agenda__badge').textContent)
      .toBe('Últim dia marcat: no disponible');
    expect(logger.error).toHaveBeenCalled();
  });

  it('ignora la resposta del badge d’un render anterior', async () => {
    let resolve;
    datasource.ultimDiaMarcat.mockReturnValue(new Promise(done => { resolve = done; }));
    const pendent = component.render(container, { alumne_id: '2412239', nom: 'Anna' });
    component.desmunta();
    resolve('2026-11-18');
    await pendent;
    await flush();
    expect(component.badge).toBeNull();
    expect(container.querySelector('.sbid-powertoys-agenda__badge').textContent)
      .toBe('Últim dia marcat: —');
  });

  it('pinta l’estat marcat amb la classe, l’aria i el resum corresponents', async () => {
    datasource.consultaMes.mockResolvedValueOnce({
      mes: '202612',
      dies: [{ data: '2026-12-05', dia: 5, estat: 'marcat', classe: 'AgCellSelected' }],
      resum: { marcat: 1, tasques: 0, festa: 0, info: 0, baixa: 0, buit: 0 },
    });
    await component.render(container, { alumne_id: '2412239', nom: 'Anna' });
    const celles = [...container.querySelectorAll('tbody td')];
    const offset = (new Date(2026, 11, 1).getDay() + 6) % 7;
    const dia5 = celles[offset + 4];
    expect(dia5.className).toContain('sbid-powertoys-agenda__dia--marcat');
    expect(dia5.getAttribute('aria-label')).toMatch(/^5 de desembre de 2026, dia seleccionat/);
    expect(container.querySelector('.sbid-powertoys-agenda__resum').textContent)
      .toBe('1 dia seleccionat');
  });

  it('destaca el dia d’avui a la graella, a l’aria i a la llegenda', async () => {
    jest.useFakeTimers();
    jest.setSystemTime(new Date(2026, 11, 14)); //14 de desembre de2026
    await component.render(container, { alumne_id: '2412239', nom: 'Anna' });
    const celles = [...container.querySelectorAll('tbody td')];
    const offset = (new Date(2026, 11, 1).getDay() + 6) % 7;
    const dia14 = celles[offset + 13];
    expect(dia14.className).toContain('sbid-powertoys-agenda__dia--avui');
    expect(dia14.getAttribute('aria-label')).toContain(', avui');
    const llegenda = [...container.querySelectorAll('.sbid-powertoys-agenda__llegenda li')]
      .map(item => item.textContent);
    expect(llegenda).toContain('Avui');
  });
});
