import { jest } from '@jest/globals';
import { LlistaAcordsTest } from '../src/componentsUI/LlistaAcordsTest.js';
import { DetallQuadern } from '../src/componentsUI/DetallQuadern.js';

describe('LlistaAcordsTest', () => {
  let container;
  let datasource;
  let component;

  const acord = {
    codi: '123', curs: '2026/2027', estudi: 'Informàtica', tipus: 'General',
    estat: 'Actiu', data_inici: '01/09/2026', data_fi: '30/06/2027',
    alumne: 'Anna Exemple', responsabilitat_ss: 'Empresa',
    codi_provisional: null, programa: '', quadern_id: '456',
  };

  beforeEach(() => {
    document.body.replaceChildren();
    container = document.createElement('div');
    document.body.append(container);
    datasource = { acordsActualsIAdjacents: jest.fn().mockResolvedValue([acord]) };
    component = new LlistaAcordsTest({ document, datasource });
  });

  it('mostra tots els camps en ordre, conserva les dates i distingeix null de text buit', async () => {
    datasource.acordsActualsIAdjacents.mockResolvedValue([acord, { ...acord, codi: '789', curs: '2025/2026' }]);

    await component.render(container);

    expect(datasource.acordsActualsIAdjacents).toHaveBeenCalledTimes(1);
    expect([...container.querySelectorAll('th')].every(cell => cell.scope === 'col')).toBe(true);
    const rows = container.querySelectorAll('tbody tr');
    expect(rows).toHaveLength(2);
    expect([...rows[0].cells].map(cell => cell.textContent)).toEqual([
      '123', '2026/2027', 'Informàtica', 'General', 'Actiu', '01/09/2026',
      '30/06/2027', 'Anna Exemple', 'Empresa', '—', '', '456',
    ]);
    expect(rows[1].cells[0].textContent).toBe('789');
    expect(container.querySelector('table').classList).toContain('sbid-powertoys-table');
    expect(container.querySelector('table').parentElement.classList).toContain('sbid-powertoys-table-region');
    expect([...container.querySelector('button').classList]).toEqual(expect.arrayContaining([
      'sbid-powertoys-button', 'sbid-powertoys-button--primary',
    ]));
    expect(container.querySelector('[role="status"]').textContent).toBe('2 acords carregats.');
    expect(container.querySelector('[role="region"]').getAttribute('aria-busy')).toBe('false');
  });

  it('indica la càrrega i evita duplicar consultes en activar repetidament el component', async () => {
    let resolve;
    datasource.acordsActualsIAdjacents.mockReturnValue(new Promise(done => { resolve = done; }));
    const pending = component.render(container);

    expect(container.querySelector('[role="status"]').textContent).toContain('Carregant');
    expect(container.querySelector('[role="region"]').getAttribute('aria-busy')).toBe('true');
    expect(container.querySelector('button').disabled).toBe(true);
    container.querySelector('button').click();
    await component.render(container);
    expect(datasource.acordsActualsIAdjacents).toHaveBeenCalledTimes(1);
    expect(container.querySelectorAll('section')).toHaveLength(1);

    resolve([acord]);
    await pending;

    expect(container.querySelector('button').disabled).toBe(false);
    expect(container.querySelector('[role="status"]').textContent).toBe('1 acord carregat.');
  });

  it('actualitza les dades amb el botó i elimina resultats anteriors si la consulta és buida', async () => {
    await component.render(container);
    datasource.acordsActualsIAdjacents.mockResolvedValue([]);

    container.querySelector('button').click();
    await Promise.resolve();

    expect(datasource.acordsActualsIAdjacents).toHaveBeenCalledTimes(2);
    expect(container.querySelector('table')).toBeNull();
    expect(container.querySelector('[role="status"]').textContent).toBe('No s’ha trobat cap acord.');
    expect(container.querySelector('[role="region"]').hasAttribute('tabindex')).toBe(false);
  });

  it('mostra errors sense dades obsoletes i permet reintentar', async () => {
    const logger = { error: jest.fn() };
    component = new LlistaAcordsTest({ document, datasource, logger });
    await component.render(container);
    const error = new Error('Comprova la sessió de sBid.');
    datasource.acordsActualsIAdjacents.mockRejectedValueOnce(error);

    await component.carrega();

    expect(container.querySelector('table')).toBeNull();
    expect(container.querySelector('[role="alert"]').textContent).toContain(error.message);
    expect(container.querySelector('[role="status"]').textContent).toBe('');
    expect(container.querySelector('button').disabled).toBe(false);
    expect(container.querySelector('[role="region"]').getAttribute('aria-busy')).toBe('false');
    expect(logger.error).toHaveBeenCalledWith('Error en carregar la llista d’acords', error);

    container.querySelector('button').click();
    await Promise.resolve();

    expect(container.querySelector('[role="alert"]').textContent).toBe('');
    expect(container.querySelectorAll('tbody tr')).toHaveLength(1);
  });

  it('tracta el contingut del datasource i dels errors com a text', async () => {
    const html = '<img src=x onerror="alert(1)">';
    datasource.acordsActualsIAdjacents.mockResolvedValue([{ ...acord, alumne: html }]);
    await component.render(container);
    expect(container.querySelector('tbody').textContent).toContain(html);
    expect(container.querySelector('img')).toBeNull();

    datasource.acordsActualsIAdjacents.mockRejectedValue(new Error(html));
    await component.carrega();
    expect(container.querySelector('[role="alert"]').textContent).toContain(html);
    expect(container.querySelector('img')).toBeNull();
  });

  it('obre el quadern i torna a la mateixa llista sense consultar-la de nou, restaurant el focus', async () => {
    const quaderns = { consultaQuadern: jest.fn().mockResolvedValue({ dades: {}, acords: [], qualificacio: {}, resolucions: '', reconeixements: '' }) };
    const detallQuadern = new DetallQuadern({ document, datasource: quaderns });
    component = new LlistaAcordsTest({ document, datasource, detallQuadern });
    await component.render(container);
    const table = container.querySelector('table');
    const row = table.querySelector('tbody tr');
    const button = row.cells[11].querySelector('button');
    expect(row.cells[0].textContent).toBe('123');
    expect(row.cells[0].querySelector('button, a')).toBeNull();
    expect(button.type).toBe('button');
    expect(button.textContent).toBe('456');
    expect(button.getAttribute('aria-label')).toBe('Veure el quadern 456');
    button.click();
    await Promise.resolve();
    expect(quaderns.consultaQuadern).toHaveBeenCalledWith('456', null);
    expect(container.querySelector('h3').textContent).toContain('Quadern 456');
    container.querySelector('[data-action="torna"]').click();
    expect(container.querySelector('table')).toBe(table);
    expect(document.activeElement).toBe(button);
    expect(datasource.acordsActualsIAdjacents).toHaveBeenCalledTimes(1);
  });

  it('no ofereix obrir quaderns amb identificadors absents o invàlids', async () => {
    const detallQuadern = { render: jest.fn(), desmunta: jest.fn() };
    datasource.acordsActualsIAdjacents.mockResolvedValue([null, '', '0', 'abc'].map(quadern_id => ({ ...acord, quadern_id })));
    component = new LlistaAcordsTest({ document, datasource, detallQuadern });
    await component.render(container);
    expect(container.querySelectorAll('tbody button')).toHaveLength(0);
    expect(container.querySelector('tbody tr').cells[11].title).toContain('no té cap quadern');
    expect(detallQuadern.render).not.toHaveBeenCalled();
  });

  it('mostra l’antiguitat de la cau i «Actualitza els acords» força la consulta', async () => {
    const memoriaCau = {
      obte: jest.fn().mockResolvedValue({ dades: [acord], deCau: true, minuts: 2 }),
    };
    component = new LlistaAcordsTest({ document, datasource, memoriaCau });
    await component.render(container);
    expect(memoriaCau.obte).toHaveBeenCalledWith('acords', expect.any(Function), { forca: false });
    const status = container.querySelector('[role="status"]');
    expect(status.textContent).toBe('1 acord carregat fa 2 min');
    expect(status.title).toBe('Les dades es reconsultaran passats 10 min o abans amb «Actualitza» o «Recarrega tot».');

    container.querySelector('button').click();
    await new Promise(resolve => setTimeout(resolve, 0));
    expect(memoriaCau.obte).toHaveBeenLastCalledWith('acords', expect.any(Function), { forca: true });
  });

  it('restaura la llista, l’antiguitat i el scroll des de la cau sense consultar', () => {
    const memoriaCau = {
      llegeix: jest.fn(() => ({ dades: [acord], minuts: 5 })),
    };
    component = new LlistaAcordsTest({ document, datasource, memoriaCau });
    expect(component.restaura(container, { scroll: 50 })).toBe(true);
    expect(datasource.acordsActualsIAdjacents).not.toHaveBeenCalled();
    expect(container.querySelector('[role="status"]').textContent).toBe('1 acord carregat fa 5 min');
    expect(container.querySelectorAll('tbody tr')).toHaveLength(1);
    expect(container.scrollTop).toBe(50);
    expect(component.acordPerQuadern('456')).toBe(acord);

    memoriaCau.llegeix.mockReturnValue(null);
    expect(component.restaura(container, {})).toBe(false);
  });
});
