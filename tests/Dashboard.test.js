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
        'Alumne', 'Dates i incidències', 'Hores', 'Hores informades',
      ]);
      expect([...table.querySelector('tbody tr').cells].map(cell => cell.dataset.label)).toEqual([
        'Alumne', 'Dates i incidències', 'Hores', 'Hores informades',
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

  it('mostra el pendent de validar a Hores i les hores informades i pendents amb el mateix estil', async () => {
    const quadern = fitxa('2090297', 'Anna', 'Informàtica');
    datasource.llistaQuaderns.mockResolvedValue([{
      ...quadern,
      dades: { ...quadern.dades, "Hores curriculars de l'estada a l'empresa": '600h', Exempció: '15%' },
      hores_informades: 316, hores_validades: 272,
      hores_restants_per_informar: 199, hores_restants_per_validar: 44,
    }]);
    await component.render(container);
    const cells = container.querySelector('tbody tr').cells;
    expect(cells).toHaveLength(4);
    expect(cells[1].textContent).toBe('—');
    expect([...cells[2].querySelectorAll('dt')].map(el => el.textContent))
      .toEqual(['Hores curriculars', 'Exempció', 'Total a realitzar', 'Hores pendents de validar']);
    expect([...cells[2].querySelectorAll('dd')].map(el => el.textContent)).toEqual(['600h', '15%', '515 h', '44 h ⚠️']);
    const definitionList = cells[2].querySelector('dl');
    expect(definitionList.classList).toContain('sbid-powertoys-dashboard__hours-list');
    expect(definitionList.querySelector('dt').className).toBe('');
    expect(definitionList.querySelector('dd').className).toBe('');
    const resums = cells[3].querySelectorAll('span');
    expect([...resums].map(el => el.textContent)).toEqual(['316 h informades', '199 h pendents d’informar']);
    expect(resums[0].className).toBe(resums[1].className);
    expect(getComputedStyle(resums[0]).fontSize).toBe(getComputedStyle(resums[1]).fontSize);
    expect(cells[3].querySelector('small').textContent).toBe('61,36%');
    const bars = cells[3].querySelectorAll('[role="progressbar"]');
    expect(bars).toHaveLength(1);
    expect([Number(bars[0].getAttribute('aria-valuenow')), Number(bars[0].getAttribute('aria-valuemax'))])
      .toEqual([316, 515]);
    expect(bars[0].querySelector('.sbid-powertoys-progress__bar').style.width).toBe(`${100 * 316 / 515}%`);
    expect(bars[0].getAttribute('aria-valuetext')).toBe('316 de 515 h informades; 199 h pendents');
    expect(bars[0].getAttribute('aria-label')).toContain('Anna · Quadern 2090297');
  });

  it('mostra les dates i incidències només dels acords en curs', async () => {
    const primer = {
      ...fitxa('1', 'Anna', 'Informàtica'),
      acords: [
        { estat: 'Tancat', dates: '01/09/2024 - 30/06/2025' },
        { estat: ' En curs ', dates: '01/09/2025 - 30/06/2026 Incidència pendent' },
        { estat: 'En curs', dates: '<b>01/09/2026 - 30/06/2027</b>' },
      ],
    };
    const segon = { ...fitxa('2', 'Bernat', 'Informàtica'), acords: [{ estat: 'Finalitzat', dates: '01/09/2024 - 30/06/2025' }] };
    datasource.llistaQuaderns.mockResolvedValue([primer, segon]);

    await component.render(container);

    const dates = [...container.querySelectorAll('tbody tr')].map(row => row.cells[1].textContent);
    expect(dates).toEqual(['01/09/2025 - 30/06/2026 Incidència pendent · <b>01/09/2026 - 30/06/2027</b>', '—']);
    expect(container.querySelector('tbody img, tbody b')).toBeNull();
  });

  it.each([
    [null, null, null], [undefined, undefined, null], [0, 0, null],
    [0, 515, [0, 515]], [515, 0, [515, 515]], [0.5, 1.5, [0.5, 2]],
    [316, null, null], [null, 199, null], [NaN, 199, null], [316, -1, null],
  ])('tracta les hores %s i el pendent %s sense fabricar un progrés', async (completades, restants, valors) => {
    datasource.llistaQuaderns.mockResolvedValue([{
      ...fitxa('1', 'Anna', 'Informàtica', 'Qualificat'),
      hores_informades: completades, hores_restants_per_informar: restants,
      hores_validades: null, hores_restants_per_validar: null,
    }]);
    await component.render(container);
    const cells = container.querySelector('tbody tr').cells;
    expect(cells[3].children[0].textContent).toBe(`${Number.isFinite(completades)
      ? `${new Intl.NumberFormat('ca').format(completades)} h` : '—'} informades`);
    expect(cells[3].children[1].textContent).toBe(`${Number.isFinite(restants)
      ? `${new Intl.NumberFormat('ca').format(restants)} h` : '—'} pendents d’informar`);
    expect([...cells[2].querySelectorAll('dd')].map(el => el.textContent)).toEqual([
      '—', '—', Number.isFinite(completades) && Number.isFinite(restants)
        ? `${new Intl.NumberFormat('ca').format(completades + restants)} h` : '—',
      '—',
    ]);
    const bar = cells[3].querySelector('[role="progressbar"]');
    if (valors) {
      expect([Number(bar.getAttribute('aria-valuenow')), Number(bar.getAttribute('aria-valuemax'))]).toEqual(valors);
    } else expect(bar).toBeNull();
    expect(container.textContent).not.toMatch(/NaN|Infinity/);
  });

  it('conserva zero hores pendents de validar i l’exempció del 0%', async () => {
    const quadern = fitxa('1', 'Anna', 'Informàtica');
    datasource.llistaQuaderns.mockResolvedValue([{
      ...quadern, dades: { ...quadern.dades, Exempció: '0%' }, hores_restants_per_validar: 0,
    }]);
    await component.render(container);
    const cells = container.querySelector('tbody tr').cells;
    expect(cells[2].querySelectorAll('dd')[1].textContent).toBe('0%');
    expect(cells[2].querySelectorAll('dd')[3].textContent).toBe('0 h');
    expect(cells[3].querySelector('[role="progressbar"]')).toBeNull();
  });

  it.each([0, 40, 40.01, 44, null, undefined, NaN, Infinity])(
    'només alerta si les hores pendents de validar (%s) superen 40 h', async hores => {
      datasource.llistaQuaderns.mockResolvedValue([{
        ...fitxa('1', 'Anna', 'Informàtica'), hores_restants_per_validar: hores,
      }]);
      await component.render(container);
      const alerta = container.querySelector('tbody [role="img"]');
      if (Number.isFinite(hores) && hores > 40) {
        expect(alerta.textContent).toBe('⚠️');
        expect(alerta.getAttribute('aria-label')).toBe('Més de 40 h pendents de validar');
      } else {
        expect(alerta).toBeNull();
      }
    },
  );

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
    expect(container.querySelector('h3').textContent).toBe('Quadern 456');
    expect(container.querySelector('dd').textContent).toBe('Anna');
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
    expect(container.querySelector('h3').textContent).toBe('Quadern 1');
    expect(container.querySelector('[data-action="anterior"]').hidden).toBe(true);
    expect(container.querySelector('[data-action="seguent"]').textContent).toBe('Bernat →');
    expect(container.querySelector('[data-action="seguent"]').getAttribute('aria-label'))
      .toBe('Alumne següent: Bernat →');

    container.querySelector('[data-action="seguent"]').click();
    await Promise.resolve();
    expect(container.querySelector('h3').textContent).toBe('Quadern 2');
    expect(container.querySelector('[data-action="anterior"]').textContent).toBe('← Anna');
    expect(container.querySelector('[data-action="seguent"]').textContent).toBe('Zoe →');
    expect(document.activeElement).toBe(container.querySelector('[data-action="seguent"]'));

    container.querySelector('[data-action="seguent"]').click();
    await Promise.resolve();
    expect(container.querySelector('h3').textContent).toBe('Quadern 3');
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
    await Promise.resolve();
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
    expect([...container.querySelectorAll('dd')].slice(0, 2).map(el => el.textContent)).toEqual([html, html]);
    expect(container.querySelector('img')).toBeNull();
    datasource.llistaQuaderns.mockRejectedValueOnce(new Error(html));
    await component.carrega();
    expect(container.querySelector('[role="alert"]').textContent).toContain(html);
    expect(container.querySelector('img')).toBeNull();
  });

  it('mostra l’últim dia marcat a la cel·la Hores quan hi ha datasource d’agenda', async () => {
    const agenda = { ultimDiaMarcat: jest.fn().mockResolvedValue('2026-11-18') };
    component = new Dashboard({ document, datasource, detallQuadern, agenda });
    datasource.llistaQuaderns.mockResolvedValue([
      { ...fitxa('1', 'Anna', 'Informàtica'), alumne_id: '2412239' },
    ]);
    await component.render(container);
    await new Promise(resolve => setTimeout(resolve, 0));
    expect(agenda.ultimDiaMarcat).toHaveBeenCalledWith('2412239');
    const cell = container.querySelectorAll('tbody tr')[0].cells[2];
    expect([...cell.querySelectorAll('dt')].map(el => el.textContent)).toEqual([
      'Hores curriculars', 'Exempció', 'Total a realitzar', 'Hores pendents de validar', 'Últim dia marcat',
    ]);
    expect([...cell.querySelectorAll('dd')].pop().textContent).toBe('18/11/2026');
  });

  it('consulta una sola vegada per alumne i omple totes les files del mateix alumne', async () => {
    const agenda = { ultimDiaMarcat: jest.fn().mockResolvedValue('2026-12-01') };
    component = new Dashboard({ document, datasource, detallQuadern, agenda });
    datasource.llistaQuaderns.mockResolvedValue([
      { ...fitxa('1', 'Anna', 'Informàtica'), alumne_id: '2412239' },
      { ...fitxa('2', 'Anna', 'Administració'), alumne_id: '2412239' },
    ]);
    await component.render(container);
    await new Promise(resolve => setTimeout(resolve, 0));
    expect(agenda.ultimDiaMarcat).toHaveBeenCalledTimes(1);
    for (const file of container.querySelectorAll('tbody tr')) {
      expect([...file.cells[2].querySelectorAll('dd')].pop().textContent).toBe('01/12/2026');
    }
  });

  it('mostra «Cap dia marcat en els darrers12 mesos» sense data i «—» amb error sense trenkar el render', async () => {
    const error = new Error('La sessió ha caducat.');
    const agenda = {
      limitMesos: 12,
      ultimDiaMarcat: jest.fn().mockResolvedValueOnce(null).mockRejectedValueOnce(error),
    };
    const logger = { error: jest.fn() };
    component = new Dashboard({ document, datasource, detallQuadern, agenda, logger });
    datasource.llistaQuaderns.mockResolvedValue([
      { ...fitxa('1', 'Anna', 'Informàtica'), alumne_id: '111' },
      { ...fitxa('2', 'Bernat', 'Informàtica'), alumne_id: '222' },
    ]);
    await component.render(container);
    await new Promise(resolve => setTimeout(resolve, 0));
    const files = container.querySelectorAll('tbody tr');
    expect([...files[0].cells[2].querySelectorAll('dd')].pop().textContent)
      .toBe('Cap dia marcat en els darrers 12 mesos');
    expect([...files[1].cells[2].querySelectorAll('dd')].pop().textContent).toBe('—');
    expect(logger.error).toHaveBeenCalledWith('Error en consultar l’últim dia marcat', error);
  });
});
