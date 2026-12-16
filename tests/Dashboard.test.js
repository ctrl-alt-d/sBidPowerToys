import { jest } from '@jest/globals';
import { Dashboard } from '../src/componentsUI/Dashboard.js';
import { DetallQuadern } from '../src/componentsUI/DetallQuadern.js';

describe('Dashboard', () => {
  let container;
  let datasource;
  let detallQuadern;
  let component;
  const fitxa = (id, alumne, estudi, estat = 'Obert') => ({
    quadern_id: id, programa: '547',
    dades: { 'Alumne/a': alumne, Estudi: estudi, 'Estat Quadern': estat },
    acords: [], qualificacio: {}, resolucions: '', reconeixements: '',
  });

  beforeEach(() => {
    document.body.replaceChildren();
    container = document.createElement('div');
    document.body.append(container);
    datasource = { llistaQuaderns: jest.fn().mockResolvedValue([]) };
    detallQuadern = { render: jest.fn(), desmunta: jest.fn() };
    component = new Dashboard({ document, datasource, detallQuadern });
  });

  it('agrupa per estudi, ordena els estats i els alumnes en català', async () => {
    const quaderns = [
      fitxa('1', 'Zoe', 'Informàtica', 'Qualificat'),
      fitxa('2', 'Bernat', 'Informàtica'),
      fitxa('3', 'àlex', 'Informàtica'),
      fitxa('4', 'Anna', 'Administració'),
      fitxa('5', 'àlex', 'Informàtica', 'Tancat'),
      fitxa('6', 'Pau', 'Informàtica', 'Pendent'),
      fitxa('7', 'Maria', 'Administració', 'Qualificat'),
      fitxa('8', 'Eva', 'Administració', 'Pendent'),
      fitxa('9', 'àlex', 'Informàtica'),
    ];
    datasource.llistaQuaderns.mockResolvedValue(quaderns);
    await component.render(container);
    const estudis = ['Administració', 'Informàtica'];
    const estats = ['Pendent', 'Obert', 'Qualificat', 'Pendent', 'Obert', 'Tancat', 'Qualificat'];
    expect([...container.querySelectorAll('h4')].map(el => el.textContent)).toEqual(estudis);
    expect([...container.querySelectorAll('h5')].map(el => el.textContent)).toEqual(estats);
    expect(container.querySelector('h5').classList).toContain('sbid-powertoys-dashboard__group-title');
    const tables = container.querySelectorAll('table');
    for (const [index, table] of [...tables].entries()) {
      expect(table.classList).toContain('sbid-powertoys-table');
      expect(table.parentElement.classList).toContain('sbid-powertoys-table-region');
      expect(table.getAttribute('aria-label')).toBe([
        'Quaderns de Administració · Pendent', 'Quaderns de Administració · Obert', 'Quaderns de Administració · Qualificat',
        'Quaderns de Informàtica · Pendent', 'Quaderns de Informàtica · Obert',
        'Quaderns de Informàtica · Tancat', 'Quaderns de Informàtica · Qualificat',
      ][index]);
      expect([...table.querySelectorAll('th')].map(el => el.textContent)).toEqual([
        'Alumne ↑', 'Dates i incidències', 'Progrés ↕',
      ]);
      expect([...table.querySelector('tbody tr').cells].map(cell => cell.dataset.label)).toEqual([
        'Alumne', 'Dates i incidències', 'Progrés',
      ]);
    }
    expect([...tables[4].querySelectorAll('tbody button')].map(button => button.textContent))
      .toEqual(['àlex', 'àlex', 'Bernat']);
    expect([...container.querySelectorAll('tbody button')].map(button => button.getAttribute('aria-label')))
      .toEqual(['8', '4', '7', '6', '3', '9', '2', '5', '1'].map(id => {
        const quadern = quaderns.find(item => item.quadern_id === id);
        return `${quadern.dades['Alumne/a']}: veure el quadern ${id}`;
      }));
    expect(container.querySelector('[role="status"]').textContent).toBe('9 quaderns carregats.');
    expect(quaderns.map(quadern => quadern.quadern_id)).toEqual(['1', '2', '3', '4', '5', '6', '7', '8', '9']);
  });

  it('mostra les hores de cada quadern en una sola targeta', async () => {
    const quadern = fitxa('2090297', 'Anna', 'Informàtica');
    datasource.llistaQuaderns.mockResolvedValue([{
      ...quadern,
      dades: { ...quadern.dades, "Hores curriculars de l'estada a l'empresa": '600h', Exempció: '15%' },
      hores_informades: 316, hores_validades: 272,
      hores_restants_per_informar: 199, hores_restants_per_validar: 44,
    }]);
    await component.render(container);
    const cells = container.querySelector('tbody tr').cells;
    expect(cells).toHaveLength(3);
    expect(cells[1].textContent).toBe('—');
    const targeta = cells[2].firstElementChild;
    expect(cells[2].children).toHaveLength(1);
    expect(targeta.classList).toContain('sbid-powertoys-hores');
    expect(targeta.querySelector('.sbid-powertoys-hores__cap').textContent).toBe('316 h de 515 h informades61,36%');
    expect(targeta.querySelectorAll('[role="progressbar"]')).toHaveLength(1);
    expect([...targeta.querySelectorAll('dd')].map(el => el.textContent)).toEqual(['199 h', '44 h', '600h', '15%']);
  });

  it('usa el bloc d’hores injectat', async () => {
    const blocHores = { render: jest.fn(() => document.createElement('i')) };
    component = new Dashboard({ document, datasource, detallQuadern, blocHores });
    const quadern = fitxa('1', 'Anna', 'Informàtica');
    datasource.llistaQuaderns.mockResolvedValue([quadern]);
    await component.render(container);
    expect(blocHores.render).toHaveBeenCalledWith(quadern);
    expect(container.querySelector('tbody tr').cells[2].firstElementChild.tagName).toBe('I');
  });

  it('dona els noms dels alumnes carregats sense repeticions ni buits, en ordre alfabètic', async () => {
    expect(component.nomsAlumnes()).toEqual([]);
    datasource.llistaQuaderns.mockResolvedValue([
      fitxa('1', 'Zoe Vila', 'Informàtica'), fitxa('2', ' àlex Mas ', 'Informàtica', 'Qualificat'),
      fitxa('3', 'Zoe Vila', 'Administració'), fitxa('4', '', 'Administració'), fitxa('5', 'Bernat Pi', 'Administració'),
    ]);
    await component.render(container);
    expect(component.nomsAlumnes()).toEqual(['àlex Mas', 'Bernat Pi', 'Zoe Vila']);
  });

  describe('ordenació', () => {
    const noms = (taula = 0) => [...container.querySelectorAll('table')[taula].querySelectorAll('tbody button')]
      .map(button => button.textContent);
    const capcalera = (criteri, taula = 0) => container.querySelectorAll('table')[taula]
      .querySelector(`th[data-ordre="${criteri}"]`);
    const ordena = (criteri, taula = 0) => capcalera(criteri, taula).querySelector('button').click();
    const ambHores = (id, alumne, informades, restants, estudi = 'Informàtica') => ({
      ...fitxa(id, alumne, estudi), alumne_id: id,
      hores_informades: informades, hores_restants_per_informar: restants,
    });

    it('ofereix l’ordenació a les capçaleres i no pels dies no informats sense agenda', async () => {
      datasource.llistaQuaderns.mockResolvedValue([fitxa('1', 'Anna', 'Informàtica')]);
      await component.render(container);
      expect([...container.querySelectorAll('th[data-ordre]')].map(th => th.dataset.ordre)).toEqual(['alumne', 'progres']);
      expect(capcalera('alumne').getAttribute('aria-sort')).toBe('ascending');
      expect(capcalera('progres').hasAttribute('aria-sort')).toBe(false);
      expect(capcalera('progres').querySelector('button').type).toBe('button');
      expect(container.querySelector('th:nth-child(2) button')).toBeNull();
    });

    it('ordena cada taula pel seu compte, inverteix el sentit i deixa al final els quaderns sense dada', async () => {
      datasource.llistaQuaderns.mockResolvedValue([
        ambHores('1', 'Anna', 50, 50), ambHores('2', 'Bernat', 10, 90), ambHores('3', 'Carla', null, null),
        ambHores('4', 'Dídac', 90, 10), ambHores('5', 'Zoe', 10, 90, 'Administració'), ambHores('6', 'Abel', 90, 10, 'Administració'),
      ]);
      await component.render(container);
      expect(noms(0)).toEqual(['Abel', 'Zoe']);
      expect(noms(1)).toEqual(['Anna', 'Bernat', 'Carla', 'Dídac']);

      ordena('progres', 1);
      expect(capcalera('progres', 1).textContent).toBe('Progrés ↑');
      expect(capcalera('progres', 1).getAttribute('aria-sort')).toBe('ascending');
      expect(capcalera('alumne', 1).textContent).toBe('Alumne ↕');
      expect(capcalera('alumne', 1).hasAttribute('aria-sort')).toBe(false);
      expect(noms(1)).toEqual(['Bernat', 'Anna', 'Dídac', 'Carla']);
      expect(noms(0)).toEqual(['Abel', 'Zoe']);
      expect(capcalera('alumne', 0).getAttribute('aria-sort')).toBe('ascending');

      ordena('progres', 1);
      expect(capcalera('progres', 1).textContent).toBe('Progrés ↓');
      expect(capcalera('progres', 1).getAttribute('aria-sort')).toBe('descending');
      expect(noms(1)).toEqual(['Dídac', 'Anna', 'Bernat', 'Carla']);

      ordena('alumne', 0);
      expect(noms(0)).toEqual(['Zoe', 'Abel']);
      expect(noms(1)).toEqual(['Dídac', 'Anna', 'Bernat', 'Carla']);
    });

    it('conserva l’ordre de cada taula en actualitzar i la navegació del detall segueix l’ordre visible', async () => {
      const quaderns = [ambHores('1', 'Anna', 50, 50), ambHores('2', 'Bernat', 10, 90), ambHores('3', 'Carla', 90, 10)];
      datasource.llistaQuaderns.mockResolvedValue(quaderns);
      await component.render(container);
      ordena('progres');
      await component.carrega();
      expect(capcalera('progres').getAttribute('aria-sort')).toBe('ascending');
      expect(noms()).toEqual(['Bernat', 'Anna', 'Carla']);
      container.querySelectorAll('tbody button')[1].click();
      const [, obert, , opcions] = detallQuadern.render.mock.calls[0];
      expect(obert).toBe(quaderns[0]);
      expect(opcions.navegacio.anterior.etiqueta).toBe('Bernat');
      expect(opcions.navegacio.seguent.etiqueta).toBe('Carla');
    });

    it('ordena pels dies no informats quan arriben els recomptes, amb els errors al final', async () => {
      const resums = { 1: 4, 2: 0, 3: 12, 4: new Error('caducada') };
      const agenda = {
        resumDies: jest.fn(id => resums[id] instanceof Error
          ? Promise.reject(resums[id]) : Promise.resolve({ ultim: null, noInformats: resums[id] })),
      };
      component = new Dashboard({ document, datasource, detallQuadern, agenda });
      datasource.llistaQuaderns.mockResolvedValue([
        ambHores('1', 'Anna', 0, 0), ambHores('2', 'Bernat', 0, 0), ambHores('3', 'Carla', 0, 0), ambHores('4', 'Dídac', 0, 0),
      ]);
      await component.render(container);
      ordena('noInformats');
      expect(noms()).toEqual(['Anna', 'Bernat', 'Carla', 'Dídac']);
      await new Promise(resolve => setTimeout(resolve, 0));
      expect(noms()).toEqual(['Bernat', 'Anna', 'Carla', 'Dídac']);
      ordena('noInformats');
      expect(capcalera('noInformats').textContent).toBe('Dies no informats ↓');
      expect(noms()).toEqual(['Carla', 'Anna', 'Bernat', 'Dídac']);
    });
  });

  describe('informes periòdics', () => {
    const ambAcords = (id, alumne, ...acords) => ({ ...fitxa(id, alumne, 'Informàtica'), acords });
    const enCurs = { estat: 'En curs', document: '2026100 / FP100', dates: 'de 14/09/2026 a 28/05/2027' };
    const informe = (codi_acord, mes) => ({ codi_acord, mes, estat: 'realitzat' });

    it('fa una sola consulta i posa els informes de cada acord sota el seu acord, en curs o no', async () => {
      const llista = [informe('2026100', '202609'), informe('2026200', '202609'), informe('2026100', '202610'), informe('2025999', '202509'), informe(null, '202609')];
      const informes = { informesPeriodics: jest.fn().mockResolvedValue(llista) };
      const informesMensuals = { render: jest.fn(() => document.createElement('ul')), endarrerits: jest.fn(() => []) };
      component = new Dashboard({ document, datasource, detallQuadern, informes, informesMensuals });
      datasource.llistaQuaderns.mockResolvedValue([
        ambAcords('1', 'Anna', { estat: 'Tancat', document: '2025999 / FP99', dates: 'de 15/09/2025 a 29/05/2026' }, enCurs),
        ambAcords('2', 'Bernat', { ...enCurs, document: '2026200 / FP200' }),
        ambAcords('3', 'Carla', { ...enCurs, document: '2026300 / FP300' }, { estat: 'Esborrany', document: '' }),
      ]);
      await component.render(container);
      const contenidors = () => [...container.querySelectorAll('tbody tr')]
        .map(row => [...row.cells[1].querySelectorAll('.sbid-powertoys-dashboard__acord')]
          .map(bloc => bloc.querySelector('.sbid-powertoys-dashboard__informes')));
      expect(contenidors()[0].map(el => el.getAttribute('aria-busy'))).toEqual(['true', 'true']);
      await new Promise(resolve => setTimeout(resolve, 0));
      expect(informes.informesPeriodics).toHaveBeenCalledTimes(1);
      expect(informesMensuals.render.mock.calls.map(([propis]) => propis)).toEqual([
        [llista[3]], [llista[0], llista[2]], [llista[1]],
      ]);
      expect(contenidors().map(fila => fila.map(el => el?.children.length ?? null))).toEqual([[1, 1], [1], [0, null]]);
      expect(contenidors().flat().filter(Boolean).map(el => el.getAttribute('aria-busy')))
        .toEqual(['false', 'false', 'false', 'false']);

      await component.carrega();
      await new Promise(resolve => setTimeout(resolve, 0));
      expect(informes.informesPeriodics).toHaveBeenCalledTimes(2);
    });

    it('posa ⚠️ a «Pendents de validar» només als quaderns amb informes passats sense realitzar', async () => {
      const avui = new Date();
      const iso = dies => new Date(avui.getFullYear(), avui.getMonth(), avui.getDate() + dies, 12).toISOString().slice(0, 10);
      const informes = { informesPeriodics: jest.fn().mockResolvedValue([
        { codi_acord: '2026100', data: iso(-40), estat: 'pendent' },
        { codi_acord: '2026100', data: iso(-10), estat: 'desconegut' },
        { codi_acord: '2026200', data: iso(-40), estat: 'realitzat' },
        { codi_acord: '2026200', data: iso(20), estat: 'pendent' },
        { codi_acord: '2026300', data: iso(-5), estat: 'pendent' },
      ]) };
      component = new Dashboard({ document, datasource, detallQuadern, informes });
      const validar = { hores_restants_per_validar: 400 };
      datasource.llistaQuaderns.mockResolvedValue([
        { ...ambAcords('1', 'Anna', enCurs), ...validar },
        { ...ambAcords('2', 'Bernat', { ...enCurs, document: '2026200 / FP200' }), ...validar },
        { ...ambAcords('3', 'Carla', { ...enCurs, document: '2026300 / FP300' }), ...validar },
        { ...ambAcords('4', 'Dídac'), ...validar },
      ]);
      await component.render(container);
      expect(container.querySelector('tbody [role="img"]')).toBeNull();
      await new Promise(resolve => setTimeout(resolve, 0));
      const avisos = [...container.querySelectorAll('tbody tr')]
        .map(row => row.querySelector('[data-xifra="validar"] [role="img"]')?.getAttribute('aria-label') ?? null);
      expect(avisos).toEqual([
        'Hi ha 2 informes periòdics passats sense realitzar', null,
        'Hi ha 1 informe periòdic passat sense realitzar', null,
      ]);
      expect(container.querySelectorAll('.sbid-powertoys-hores__xifra--alerta')).toHaveLength(2);
    });

    it('avisa una sola vegada si falla la consulta i no hi ha contenidor sense datasource', async () => {
      const error = new Error('caducada');
      const informes = { informesPeriodics: jest.fn().mockRejectedValue(error) };
      const logger = { error: jest.fn() };
      component = new Dashboard({ document, datasource, detallQuadern, informes, logger });
      datasource.llistaQuaderns.mockResolvedValue([ambAcords('1', 'Anna', enCurs), ambAcords('2', 'Bernat', enCurs)]);
      await component.render(container);
      await new Promise(resolve => setTimeout(resolve, 0));
      const contenidors = container.querySelectorAll('.sbid-powertoys-dashboard__informes');
      expect([...contenidors].map(el => el.children.length)).toEqual([0, 0]);
      expect([...contenidors].map(el => el.getAttribute('aria-busy'))).toEqual(['false', 'false']);
      expect(logger.error).toHaveBeenCalledTimes(1);
      expect(logger.error).toHaveBeenCalledWith('Error en consultar els informes periòdics', error);
      expect(container.querySelector('[role="status"]').textContent)
        .toBe('2 quaderns carregats. No s’han pogut carregar els informes periòdics.');

      component = new Dashboard({ document, datasource, detallQuadern });
      await component.render(container);
      expect(container.querySelector('.sbid-powertoys-dashboard__informes')).toBeNull();
    });
  });

  it('mostra les dates i incidències de tots els acords, amb l’estat dels que no estan en curs', async () => {
    const primer = {
      ...fitxa('1', 'Anna', 'Informàtica'),
      acords: [
        { estat: 'Tancat', dates: '01/09/2024 - 30/06/2025' },
        { estat: ' En curs ', dates: '01/09/2025 - 30/06/2026 Incidència pendent' },
        { estat: 'Anul·lat', dates: '<b>01/09/2026 - 30/06/2027</b>' },
        { estat: '', dates: '' },
      ],
    };
    const segon = fitxa('2', 'Bernat', 'Informàtica');
    datasource.llistaQuaderns.mockResolvedValue([primer, segon]);

    await component.render(container);

    const cells = [...container.querySelectorAll('tbody tr')].map(row => row.cells[1]);
    const blocs = [...cells[0].querySelectorAll('.sbid-powertoys-dashboard__acord')];
    expect(blocs.map(bloc => bloc.querySelector('.sbid-powertoys-dashboard__dates').textContent)).toEqual([
      '01/09/2024 - 30/06/2025', '01/09/2025 - 30/06/2026 Incidència pendent', '<b>01/09/2026 - 30/06/2027</b>', '—',
    ]);
    expect(blocs.map(bloc => bloc.querySelector('.sbid-powertoys-dashboard__estat-acord')?.textContent ?? null))
      .toEqual(['Tancat', null, 'Anul·lat', null]);
    expect(blocs.map(bloc => bloc.classList.contains('sbid-powertoys-dashboard__acord--en-curs')))
      .toEqual([false, true, false, false]);
    expect(cells[1].textContent).toBe('—');
    expect(container.querySelector('tbody img, tbody b')).toBeNull();
    expect(container.querySelector('.sbid-powertoys-dashboard__informes')).toBeNull();
  });

  it('obre el detall existent i torna a la mateixa llista sense recarregar-la', async () => {
    const quadern = fitxa('456', 'Anna', 'Informàtica');
    const quadernsDatasource = { consultaQuadern: jest.fn().mockResolvedValue(quadern) };
    detallQuadern = new DetallQuadern({ document, datasource: quadernsDatasource });
    component = new Dashboard({ document, datasource, detallQuadern });
    datasource.llistaQuaderns.mockResolvedValue([quadern]);
    await component.render(container);
    const button = container.querySelector('tbody button');
    container.scrollTop = 120;
    button.click();
    await Promise.resolve();
    expect(quadernsDatasource.consultaQuadern).toHaveBeenCalledTimes(1);
    expect(quadernsDatasource.consultaQuadern).toHaveBeenCalledWith('456', '547');
    expect(container.querySelector('.sbid-powertoys-quadern__ref').textContent).toBe('Quadern 456');
    expect(container.querySelector('h3').textContent).toBe('Anna');
    container.scrollTop = 0;
    const back = container.querySelector('[data-action="torna"]');
    expect(back.textContent).toBe('← Torna a la llista de quaderns');
    back.click();
    expect(container.querySelector('h3').textContent).toBe('Dashboard');
    expect(document.activeElement).toBe(button);
    expect(container.scrollTop).toBe(120);
    expect(datasource.llistaQuaderns).toHaveBeenCalledTimes(1);
  });

  it('passa d’un alumne al veí des del detall i torna enfocant el darrer vist', async () => {
    const quaderns = [
      fitxa('1', 'Anna', 'Informàtica'),
      fitxa('2', 'Bernat', 'Informàtica'),
      fitxa('3', 'Zoe', 'Informàtica'),
    ];
    const quadernsDatasource = {
      consultaQuadern: jest.fn().mockImplementation(id =>
        Promise.resolve(quaderns.find(quadern => quadern.quadern_id === id))),
    };
    detallQuadern = new DetallQuadern({ document, datasource: quadernsDatasource });
    component = new Dashboard({ document, datasource, detallQuadern });
    datasource.llistaQuaderns.mockResolvedValue(quaderns);
    await component.render(container);
    container.scrollTop = 50;

    container.querySelectorAll('tbody button')[0].click();
    await Promise.resolve();
    expect(container.querySelector('.sbid-powertoys-quadern__ref').textContent).toBe('Quadern 1');
    expect(container.querySelector('[data-action="anterior"]').hidden).toBe(true);
    expect(container.querySelector('[data-action="seguent"]').textContent).toBe('Bernat →');
    expect(container.querySelector('[data-action="seguent"]').getAttribute('aria-label'))
      .toBe('Alumne següent: Bernat →');

    container.querySelector('[data-action="seguent"]').click();
    await Promise.resolve();
    expect(container.querySelector('.sbid-powertoys-quadern__ref').textContent).toBe('Quadern 2');
    expect(container.querySelector('[data-action="anterior"]').textContent).toBe('← Anna');
    expect(container.querySelector('[data-action="seguent"]').textContent).toBe('Zoe →');
    expect(document.activeElement).toBe(container.querySelector('[data-action="seguent"]'));

    container.querySelector('[data-action="seguent"]').click();
    await Promise.resolve();
    expect(container.querySelector('.sbid-powertoys-quadern__ref').textContent).toBe('Quadern 3');
    expect(container.querySelector('[data-action="seguent"]').hidden).toBe(true);
    expect(quadernsDatasource.consultaQuadern).toHaveBeenCalledTimes(3);

    container.querySelector('[data-action="torna"]').click();
    expect(container.querySelector('h3').textContent).toBe('Dashboard');
    expect(document.activeElement).toBe(container.querySelectorAll('tbody button')[2]);
    expect(container.scrollTop).toBe(50);
    expect(datasource.llistaQuaderns).toHaveBeenCalledTimes(1);
  });

  it('evita càrregues duplicades i una resposta pendent no substitueix una altra eina', async () => {
    let resolve;
    datasource.llistaQuaderns.mockReturnValue(new Promise(done => { resolve = done; }));
    const pending = component.render(container);
    await component.render(container);
    expect(datasource.llistaQuaderns).toHaveBeenCalledTimes(1);
    expect(container.querySelector('button').disabled).toBe(true);
    expect(container.querySelector('[aria-busy]').getAttribute('aria-busy')).toBe('true');
    container.textContent = 'Una altra eina';
    resolve([fitxa('123', 'Anna', 'Informàtica')]);
    await pending;
    expect(container.textContent).toBe('Una altra eina');
  });

  it('mostra una fase inicial i actualitza el progrés segons els quaderns carregats', async () => {
    let resolve;
    let onProgress;
    datasource.llistaQuaderns.mockImplementation(callback => {
      onProgress = callback;
      return new Promise(done => { resolve = done; });
    });

    const pending = component.render(container);
    const loading = container.querySelector('.sbid-powertoys-dashboard__carrega');
    const progress = loading.querySelector('[role="progressbar"]');
    const bar = progress.querySelector('.sbid-powertoys-progress__bar');
    expect(loading.hidden).toBe(false);
    expect(progress.hasAttribute('aria-valuenow')).toBe(false);
    expect(progress.getAttribute('aria-valuetext')).toBe('Cercant els quaderns disponibles');
    expect(bar.style.width).toBe('100%');

    onProgress({ carregats: 0, total: 3 });
    expect(progress.getAttribute('aria-valuenow')).toBe('0');
    expect(progress.getAttribute('aria-valuemax')).toBe('3');
    expect(bar.style.width).toBe('0%');
    expect(loading.textContent).toContain('0 de 3');

    onProgress({ carregats: 2, total: 3 });
    expect(progress.getAttribute('aria-valuenow')).toBe('2');
    expect(progress.getAttribute('aria-valuetext')).toBe('2 de 3 quaderns carregats');
    expect(bar.style.width).toBe(`${200 / 3}%`);
    resolve([]);
    await pending;
    expect(loading.hidden).toBe(true);
  });

  it('mostra l’estat buit, els errors i permet actualitzar sense conservar dades antigues', async () => {
    await component.render(container);
    expect(container.querySelector('[role="status"]').textContent).toBe('No s’ha trobat cap quadern.');
    datasource.llistaQuaderns.mockResolvedValueOnce([fitxa('123', 'Anna', 'Informàtica')]);
    await component.carrega();
    datasource.llistaQuaderns.mockRejectedValueOnce(new Error('Sessió caducada'));
    await component.carrega();
    expect(container.querySelector('table')).toBeNull();
    expect(container.querySelector('[role="alert"]').textContent).toContain('Sessió caducada');
    expect(container.querySelector('button').disabled).toBe(false);
    expect(container.querySelector('[aria-busy]').getAttribute('aria-busy')).toBe('false');
    container.querySelector('button').click();
    await new Promise(resolve => setTimeout(resolve, 0));
    expect(container.querySelector('[role="alert"]').textContent).toBe('');
    expect(container.querySelector('[role="status"]').textContent).toBe('No s’ha trobat cap quadern.');
  });

  it('representa estudis, alumnes, estats i errors com a text', async () => {
    const html = '<img src=x onerror="alert(1)">';
    const quadern = fitxa('123', html, html, html);
    quadern.dades["Hores curriculars de l'estada a l'empresa"] = html;
    quadern.dades.Exempció = html;
    datasource.llistaQuaderns.mockResolvedValue([quadern]);
    await component.render(container);
    expect(container.querySelector('h4').textContent).toBe(html);
    expect(container.querySelector('h5').textContent).toBe(html);
    expect(container.querySelector('tbody button').textContent).toBe(html);
    expect([...container.querySelectorAll('.sbid-powertoys-hores__detall dd')].map(el => el.textContent)).toEqual([html, html]);
    expect(container.querySelector('img')).toBeNull();
    datasource.llistaQuaderns.mockRejectedValueOnce(new Error(html));
    await component.carrega();
    expect(container.querySelector('[role="alert"]').textContent).toContain(html);
    expect(container.querySelector('img')).toBeNull();
  });

  it('mostra els dies no informats i l’últim dia marcat en una columna pròpia quan hi ha datasource d’agenda', async () => {
    const agenda = { resumDies: jest.fn().mockResolvedValue({ ultim: '2026-11-18', noInformats: 7 }) };
    component = new Dashboard({ document, datasource, detallQuadern, agenda });
    datasource.llistaQuaderns.mockResolvedValue([
      {
        ...fitxa('1', 'Anna', 'Informàtica'), alumne_id: '2412239',
        acords: [
          { estat: 'Tancat', dates: 'de 15/09/2025 a 29/05/2026' },
          { estat: 'En curs', dates: 'de 14/09/2026 a 28/05/2027 Baixa 03/11/2026' },
        ],
      },
      fitxa('2', 'Bernat', 'Informàtica'),
    ]);
    await component.render(container);
    expect(container.querySelector('tbody tr').cells[3].textContent).toBe('…');
    await new Promise(resolve => setTimeout(resolve, 0));
    expect(agenda.resumDies).toHaveBeenCalledTimes(1);
    expect(agenda.resumDies).toHaveBeenCalledWith('2412239', { des: '2025-09-15', fins: '2027-05-28', mesosOmesos: new Set() });
    expect([...container.querySelectorAll('th')].map(el => el.textContent)).toEqual([
      'Alumne ↑', 'Dates i incidències', 'Progrés ↕', 'Dies no informats ↕',
    ]);
    const files = container.querySelectorAll('tbody tr');
    expect(files[0].cells[3].dataset.label).toBe('Dies no informats');
    const recompte = files[0].cells[3].querySelector('.sbid-powertoys-dashboard__no-informats-recompte');
    expect(recompte.textContent).toBe('7');
    expect(recompte.classList).toContain('sbid-powertoys-dashboard__no-informats-recompte--pendents');
    expect(files[0].cells[3].querySelector('.sbid-powertoys-dashboard__ultim-dia').textContent)
      .toBe('Últim dia marcat: 18/11/2026');
    expect(files[0].cells[3].children).toHaveLength(1);
    expect(files[1].cells[3].textContent).toBe('—');
  });

  it('consulta una sola vegada per alumne, amb el període de tots els seus quaderns, i omple totes les files', async () => {
    const agenda = { resumDies: jest.fn().mockResolvedValue({ ultim: '2026-12-01', noInformats: 0 }) };
    component = new Dashboard({ document, datasource, detallQuadern, agenda });
    datasource.llistaQuaderns.mockResolvedValue([
      { ...fitxa('1', 'Anna', 'Informàtica'), alumne_id: '2412239', acords: [{ dates: 'de 14/09/2026 a 28/05/2027' }] },
      { ...fitxa('2', 'Anna', 'Administració'), alumne_id: '2412239', acords: [{ dates: 'de 15/09/2025 a 29/05/2026' }] },
    ]);
    await component.render(container);
    await new Promise(resolve => setTimeout(resolve, 0));
    expect(agenda.resumDies).toHaveBeenCalledTimes(1);
    expect(agenda.resumDies).toHaveBeenCalledWith('2412239', { des: '2025-09-15', fins: '2027-05-28', mesosOmesos: new Set() });
    for (const file of container.querySelectorAll('tbody tr')) {
      const recompte = file.cells[3].querySelector('.sbid-powertoys-dashboard__no-informats-recompte');
      expect(recompte.textContent).toBe('0');
      expect(recompte.classList).not.toContain('sbid-powertoys-dashboard__no-informats-recompte--pendents');
    }
  });

  it('omet de l’agenda els mesos amb tots els informes de l’alumne realitzats', async () => {
    const informe = (codi_acord, mes, estat = 'realitzat') => ({ codi_acord, mes, estat });
    const informes = { informesPeriodics: jest.fn().mockResolvedValue([
      informe('100', '202609'), informe('100', '202610'), informe('200', '202610', 'pendent'),
      informe('100', '202611', 'desconegut'), informe('999', '202612'), informe('100', null),
    ]) };
    const agenda = { resumDies: jest.fn().mockResolvedValue({ ultim: null, ultimDesconegut: true, noInformats: 2 }) };
    component = new Dashboard({ document, datasource, detallQuadern, agenda, informes });
    datasource.llistaQuaderns.mockResolvedValue([
      { ...fitxa('1', 'Anna', 'Informàtica'), alumne_id: '111', acords: [{ document: '100 / FP1' }] },
      { ...fitxa('2', 'Anna', 'Administració'), alumne_id: '111', acords: [{ document: '200 / FP2' }] },
    ]);
    await component.render(container);
    await new Promise(resolve => setTimeout(resolve, 0));
    expect(informes.informesPeriodics).toHaveBeenCalledTimes(1);
    expect(agenda.resumDies.mock.calls).toEqual([['111', { mesosOmesos: new Set(['202609']) }]]);
    expect(container.querySelector('tbody tr').cells[3].textContent).toBe('2');
  });

  it('consulta tots els mesos de l’agenda si fallen els informes', async () => {
    const informes = { informesPeriodics: jest.fn().mockRejectedValue(new Error('caducada')) };
    const agenda = { resumDies: jest.fn().mockResolvedValue({ ultim: '2026-12-01', noInformats: 5 }) };
    component = new Dashboard({ document, datasource, detallQuadern, agenda, informes });
    datasource.llistaQuaderns.mockResolvedValue([
      { ...fitxa('1', 'Anna', 'Informàtica'), alumne_id: '111', acords: [{ document: '100 / FP1' }] },
    ]);
    await component.render(container);
    await new Promise(resolve => setTimeout(resolve, 0));
    expect(agenda.resumDies).toHaveBeenCalledWith('111', { mesosOmesos: new Set() });
    expect(container.querySelector('tbody tr').cells[3].textContent).toBe('5Últim dia marcat: 01/12/2026');
  });

  it('mostra «Cap dia marcat» sense data i «—» amb error sense trencar el render', async () => {
    const error = new Error('La sessió ha caducat.');
    const agenda = {
      resumDies: jest.fn().mockResolvedValueOnce({ ultim: null, noInformats: 3 }).mockRejectedValueOnce(error),
    };
    const logger = { error: jest.fn() };
    component = new Dashboard({ document, datasource, detallQuadern, agenda, logger });
    datasource.llistaQuaderns.mockResolvedValue([
      { ...fitxa('1', 'Anna', 'Informàtica'), alumne_id: '111' },
      { ...fitxa('2', 'Bernat', 'Informàtica'), alumne_id: '222' },
    ]);
    await component.render(container);
    await new Promise(resolve => setTimeout(resolve, 0));
    expect(agenda.resumDies).toHaveBeenCalledWith('111', { mesosOmesos: new Set() });
    const files = container.querySelectorAll('tbody tr');
    expect(files[0].cells[3].textContent).toBe('3Cap dia marcat');
    expect(files[1].cells[3].textContent).toBe('—');
    expect(logger.error).toHaveBeenCalledWith('Error en consultar els dies no informats', error);
  });

  it('mostra l’antiguitat de les dades i el tooltip de reconsulta', async () => {
    const memoriaCau = {
      obte: jest.fn().mockResolvedValue({ dades: [fitxa('1', 'Anna', 'Informàtica')], deCau: true, minuts: 4 }),
    };
    component = new Dashboard({ document, datasource, detallQuadern, memoriaCau });
    await component.render(container);
    expect(memoriaCau.obte).toHaveBeenCalledWith(
      'dashboard',
      expect.any(Function),
      { forca: false },
    );
    expect(container.querySelector('[role="status"]').textContent).toBe('1 quadern carregat fa 4 min');
    expect(container.querySelector('[role="status"]').title).toBe(
      'Les dades es reconsultaran passats 10 min o abans amb «Actualitza» o «Recarrega tot».',
    );

    memoriaCau.obte.mockResolvedValue({ dades: [fitxa('1', 'Anna', 'Informàtica'), fitxa('2', 'Bernat', 'Informàtica')], deCau: false, minuts: 0 });
    await component.carrega();
    expect(container.querySelector('[role="status"]').textContent).toBe('2 quaderns carregats.');

    container.querySelector('button').click();
    await new Promise(resolve => setTimeout(resolve, 0));
    expect(memoriaCau.obte).toHaveBeenLastCalledWith(
      'dashboard',
      expect.any(Function),
      { forca: true },
    );
  });

  it('restaura la llista, l’ordre i el scroll des de la memòria cau sense consultar', async () => {
    const quaderns = [
      fitxa('1', 'Anna', 'Informàtica'),
      fitxa('2', 'Bernat', 'Informàtica'),
    ];
    const memoriaCau = {
      llegeix: jest.fn(() => ({ dades: quaderns, minuts: 3 })),
    };
    component = new Dashboard({ document, datasource, detallQuadern, memoriaCau });
    const estat = {
      scroll: 140,
      ordre: { 'Informàtica\nObert': { criteri: 'alumne', descendent: true } },
    };

    expect(component.restaura(container, estat)).toBe(true);

    expect(datasource.llistaQuaderns).not.toHaveBeenCalled();
    expect([...container.querySelectorAll('tbody button')].map(button => button.textContent)).toEqual(['Bernat', 'Anna']);
    expect(container.querySelector('[role="status"]').textContent).toBe('2 quaderns carregats fa 3 min');
    expect(container.scrollTop).toBe(140);
    expect(component.scrollLlista).toBe(140);

    memoriaCau.llegeix.mockReturnValue(null);
    expect(component.restaura(container, estat)).toBe(false);
  });

  it('«Actualitza els quaderns» interromp una càrrega en curs i la resposta antiga no substitueix la nova', async () => {
    let resoldreVella;
    datasource.llistaQuaderns
      .mockReturnValueOnce(new Promise(done => { resoldreVella = done; }))
      .mockResolvedValueOnce([fitxa('2', 'Nova', 'Informàtica')]);
    const vella = component.render(container);
    expect(container.querySelector('button').disabled).toBe(true);

    const nova = component.carrega({ forca: true });
    expect(datasource.llistaQuaderns).toHaveBeenCalledTimes(2);
    await nova;
    expect(container.querySelector('tbody button').textContent).toBe('Nova');
    expect(container.querySelector('button').disabled).toBe(false);

    resoldreVella([fitxa('1', 'Vella', 'Informàtica')]);
    await vella;
    expect(container.querySelector('tbody button').textContent).toBe('Nova');
    expect(container.querySelector('[role="status"]').textContent).toBe('1 quadern carregat.');
  });

  describe('cerca d’alumnes', () => {
    const escriu = text => {
      const input = container.querySelector('.sbid-powertoys-cerca__input');
      input.value = text;
      input.dispatchEvent(new Event('input', { bubbles: true }));
      return input;
    };
    const files = () => [...container.querySelectorAll('tbody tr')];
    const visibles = () => files().filter(row => !row.hidden);
    const resum = () => container.querySelector('.sbid-powertoys-cerca__resum');

    afterEach(() => {
      jest.useRealTimers();
    });

    it('ofereix un camp de cerca accessible vinculat als resultats', async () => {
      datasource.llistaQuaderns.mockResolvedValue([fitxa('1', 'Anna', 'Informàtica')]);
      await component.render(container);

      const box = container.querySelector('.sbid-powertoys-cerca');
      expect(box.getAttribute('role')).toBe('search');
      // El camp queda al costat del botó d'actualitzar, dins la mateixa fila.
      expect(box.parentElement.classList).toContain('sbid-powertoys-dashboard__accions');
      expect(box.previousElementSibling.tagName).toBe('BUTTON');
      expect(box.previousElementSibling.textContent).toBe('Actualitza els quaderns');
      const input = box.querySelector('input');
      expect(input.type).toBe('search');
      expect(box.querySelector('label').getAttribute('for')).toBe(input.id);
      expect(box.querySelector('label').textContent).toBe('Cerca un alumne');
      expect(input.getAttribute('aria-controls')).toBe('sbid-powertoys-dashboard-resultats');
      expect(container.querySelector('#sbid-powertoys-dashboard-resultats')).toBe(component.results);
      expect(component.searchSummary.getAttribute('role')).toBe('status');
      expect(box.querySelector('.sbid-powertoys-cerca__neteja').hidden).toBe(true);
      expect(resum().textContent).toBe('');
    });

    it('filtra pel nom amb debounce, sense majúscules ni accents, i només pel camp alumne', async () => {
      datasource.llistaQuaderns.mockResolvedValue([
        fitxa('1', 'Anna Pérez', 'Informàtica'),
        fitxa('2', 'Pere Mas', 'Informàtica'),
        fitxa('3', 'Bernat Soler', 'Administració'),
      ]);
      await component.render(container);
      jest.useFakeTimers();
      const spy = jest.spyOn(component, 'aplicaCerca');

      escriu('MAS PERE');
      expect(spy).not.toHaveBeenCalled();
      jest.advanceTimersByTime(150);
      expect(spy).toHaveBeenCalledTimes(1);
      expect(visibles().map(row => row.cells[0].textContent)).toEqual(['Pere Mas']);
      expect(resum().textContent).toBe('1 quadern coincideix amb la cerca.');
      expect(datasource.llistaQuaderns).toHaveBeenCalledTimes(1);

      // Majúscules i accents no compten: «perez» troba «Anna Pérez».
      escriu('PEREZ');
      jest.advanceTimersByTime(150);
      expect(visibles().map(row => row.cells[0].textContent)).toEqual(['Anna Pérez']);

      // L'estudi no és el nom de l'alumne: no ha de rescatar cap fila.
      escriu('informatica');
      jest.advanceTimersByTime(150);
      expect(visibles()).toHaveLength(0);
      expect(resum().textContent).toContain('No s’ha trobat cap alumne');
    });

    it('amaga els grups i estudis buits i mostra el missatge com a text', async () => {
      datasource.llistaQuaderns.mockResolvedValue([
        fitxa('1', 'Anna', 'Informàtica'),
        fitxa('2', 'Bernat', 'Administració'),
      ]);
      await component.render(container);
      jest.useFakeTimers();
      escriu('<img src=x>');
      jest.advanceTimersByTime(150);

      expect(visibles()).toHaveLength(0);
      expect(container.querySelectorAll('.sbid-powertoys-dashboard__study')).toHaveLength(2);
      expect([...container.querySelectorAll('.sbid-powertoys-dashboard__study')].every(section => section.hidden)).toBe(true);
      expect(resum().textContent).toBe('No s’ha trobat cap alumne que coincideixi amb «<img src=x>». Prova amb un altre nom o neteja la cerca.');
      expect(resum().classList).toContain('sbid-powertoys-cerca__resum--buit');
      expect(container.querySelector('.sbid-powertoys-cerca img')).toBeNull();
      expect(container.querySelector('img')).toBeNull();
    });

    it('neteja la cerca amb el botó, torna el focus i restaura les files', async () => {
      datasource.llistaQuaderns.mockResolvedValue([
        fitxa('1', 'Anna', 'Informàtica'),
        fitxa('2', 'Bernat', 'Informàtica'),
      ]);
      await component.render(container);
      jest.useFakeTimers();
      escriu('anna');
      jest.advanceTimersByTime(150);
      expect(visibles()).toHaveLength(1);

      const neteja = container.querySelector('.sbid-powertoys-cerca__neteja');
      expect(neteja.hidden).toBe(false);
      neteja.click();

      expect(container.querySelector('.sbid-powertoys-cerca__input').value).toBe('');
      expect(neteja.hidden).toBe(true);
      expect(visibles()).toHaveLength(2);
      expect(resum().textContent).toBe('Es mostren tots els quaderns.');
      expect(document.activeElement).toBe(container.querySelector('.sbid-powertoys-cerca__input'));
    });

    it('no reconsulta ni re-renderitza en filtrar i conserva l’ordre aplicat', async () => {
      datasource.llistaQuaderns.mockResolvedValue([
        fitxa('1', 'Anna', 'Informàtica'),
        fitxa('2', 'Bernat', 'Informàtica'),
        fitxa('3', 'Carla', 'Informàtica'),
      ]);
      await component.render(container);
      jest.useFakeTimers();
      const filaAnna = files()[0];
      const filaCarla = files()[2];

      escriu('a');
      jest.advanceTimersByTime(150);

      expect(datasource.llistaQuaderns).toHaveBeenCalledTimes(1);
      expect(files()[0]).toBe(filaAnna);
      expect(files()[2]).toBe(filaCarla);
      expect(visibles()).toHaveLength(3);

      // «a» també coincideix amb tot: provem un filtre real i reordenem.
      escriu('anna');
      jest.advanceTimersByTime(150);
      expect(visibles()).toHaveLength(1);
      container.querySelector('th[data-ordre="alumne"] button').click();
      expect(visibles()).toHaveLength(1);
      expect(files().filter(row => !row.hidden)[0]).toBe(filaAnna);
      expect(files().find(row => row.cells[0].textContent === 'Bernat').hidden).toBe(true);
      expect(datasource.llistaQuaderns).toHaveBeenCalledTimes(1);
    });

    it('navega entre els alumnes visibles quan hi ha un filtre actiu', async () => {
      datasource.llistaQuaderns.mockResolvedValue([
        fitxa('1', 'Anna Serra', 'Informàtica'),
        fitxa('2', 'Anna Puig', 'Informàtica'),
        fitxa('3', 'Bernat Soler', 'Informàtica'),
      ]);
      await component.render(container);
      jest.useFakeTimers();
      escriu('anna');
      jest.advanceTimersByTime(150);

      const botoAnna = [...container.querySelectorAll('tbody button')]
        .find(button => button.textContent === 'Anna Serra');
      botoAnna.click();

      expect(detallQuadern.render).toHaveBeenCalledTimes(1);
      const opcions = detallQuadern.render.mock.calls[0][3];
      expect(opcions.navegacio.anterior.etiqueta).toBe('Anna Puig');
      expect(opcions.navegacio.seguent).toBeNull();
    });

    it('restaura la cerca desada amb l’estat de navegació sense consultar', async () => {
      const quaderns = [
        fitxa('1', 'Anna', 'Informàtica'),
        fitxa('2', 'Bernat', 'Informàtica'),
      ];
      const memoriaCau = { llegeix: jest.fn(() => ({ dades: quaderns, minuts: 3 })) };
      component = new Dashboard({ document, datasource, detallQuadern, memoriaCau });

      expect(component.restaura(container, { scroll: 0, cerca: 'anna' })).toBe(true);

      expect(datasource.llistaQuaderns).not.toHaveBeenCalled();
      expect(container.querySelector('.sbid-powertoys-cerca__input').value).toBe('anna');
      expect(container.querySelector('.sbid-powertoys-cerca__neteja').hidden).toBe(false);
      expect(visibles()).toHaveLength(1);
      expect(resum().textContent).toBe('1 quadern coincideix amb la cerca.');
    });

    it('amb text, Escape neteja la cerca i no deixa tancar l’overlay; buit, es propaga', async () => {
      datasource.llistaQuaderns.mockResolvedValue([fitxa('1', 'Anna', 'Informàtica')]);
      await component.render(container);
      jest.useFakeTimers();
      const input = escriu('anna');
      jest.advanceTimersByTime(150);
      const documentSpy = jest.fn();
      document.addEventListener('keydown', documentSpy);

      const ambText = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true });
      input.dispatchEvent(ambText);
      expect(ambText.defaultPrevented).toBe(true);
      expect(input.value).toBe('');
      expect(documentSpy).not.toHaveBeenCalled();

      const buida = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true });
      input.dispatchEvent(buida);
      expect(buida.defaultPrevented).toBe(false);
      expect(documentSpy).toHaveBeenCalledTimes(1);
      document.removeEventListener('keydown', documentSpy);
    });
  });
});
