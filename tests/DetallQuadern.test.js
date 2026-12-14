import { jest } from '@jest/globals';
import { DetallQuadern } from '../src/componentsUI/DetallQuadern.js';

describe('DetallQuadern', () => {
  let container;
  let datasource;
  let component;
  const acord = { codi: '123', quadern_id: '456', programa: '547', curs: '2026/2027' };
  const quadern = {
    quadern_id: '456', programa: '547', alumne_id: '789',
    dades: { 'Estat Quadern': 'Obert', 'Alumne/a': 'Anna Exemple', Estudi: 'Informàtica' },
    acords: [
      { curs: '2026/2027', document: '123', dates: '01/09/2026 - 30/06/2027 Incidència pendent', estat: 'Actiu', dades_reals: 20, dades_estimades: 100, accions: ['Veure', 'Editar'] },
      { curs: '2024/2025', document: '999', dates: '01/10/2024 - 30/06/2025', estat: 'Finalitzat', dades_reals: 100, dades_estimades: null, accions: [] },
    ],
    qualificacio: { Resultat: 'Apte' }, resolucions: 'Resolució acceptada', reconeixements: '10 hores reconegudes',
  };

  beforeEach(() => {
    document.body.replaceChildren();
    container = document.createElement('div');
    document.body.append(container);
    datasource = { consultaQuadern: jest.fn().mockResolvedValue(quadern) };
    component = new DetallQuadern({ document, datasource });
  });

  it('consulta l’ID intern i el programa i mostra capçalera, tots els cursos i dades addicionals', async () => {
    await component.render(container, acord, jest.fn());

    expect(datasource.consultaQuadern).toHaveBeenCalledWith('456', '547');
    expect(container.querySelector('h3').textContent).toBe('Quadern 456 · Acord 123');
    expect([...container.querySelectorAll('dt')].map(el => el.textContent)).toEqual(['Estat Quadern', 'Alumne/a', 'Estudi', 'Resultat']);
    expect([...container.querySelectorAll('dd')].map(el => el.textContent)).toEqual(['Obert', 'Anna Exemple', 'Informàtica', 'Apte']);
    expect([...container.querySelectorAll('th')].every(el => el.scope === 'col')).toBe(true);
    const rows = container.querySelectorAll('tbody tr');
    expect(rows).toHaveLength(2);
    expect([...rows[0].cells].map(el => el.textContent)).toEqual([
      '2026/2027', '123', quadern.acords[0].dates, 'Actiu', '20 h', '100 h', 'Veure · Editar',
    ]);
    expect(rows[1].cells[0].textContent).toBe('2024/2025');
    expect(rows[1].cells[5].textContent).toBe('—');
    expect(rows[1].cells[6].textContent).toBe('—');
    expect(container.querySelector('tbody button, tbody a')).toBeNull();
    expect(container.querySelector('table').classList).toContain('sbid-powertoys-table');
    expect(container.querySelector('table').parentElement.classList).toContain('sbid-powertoys-table-region');
    expect(container.querySelector('dl').classList).toContain('sbid-powertoys-quadern__fields');
    expect(container.textContent).toContain(quadern.resolucions);
    expect(container.textContent).toContain(quadern.reconeixements);
    expect(container.querySelector('[aria-busy]').getAttribute('aria-busy')).toBe('false');
    expect(container.querySelector('[role="region"]').tabIndex).toBe(0);
  });

  it('mostra hores zero, decimals i absents sense convertir-les en el mateix valor', async () => {
    datasource.consultaQuadern.mockResolvedValue({ ...quadern, acords: [
      { ...quadern.acords[0], dades_reals: 0, dades_estimades: 1.5 },
      { ...quadern.acords[1], dades_reals: null },
    ] });
    await component.render(container, acord, jest.fn());
    const rows = container.querySelectorAll('tbody tr');
    expect(rows[0].cells[4].textContent).toBe('0 h');
    expect(rows[0].cells[5].textContent).toBe('1,5 h');
    expect(rows[1].cells[4].textContent).toBe('—');
  });

  it('mostra el progrés de les hores informades i destaca els estats dels acords', async () => {
    datasource.consultaQuadern.mockResolvedValue({
      ...quadern,
      hores_informades: 316,
      hores_restants_per_informar: 199,
      acords: [
        { ...quadern.acords[0], estat: ' En curs ' },
        { ...quadern.acords[1], estat: 'Anul·lat' },
      ],
    });

    await component.render(container, acord, jest.fn());

    const progress = container.querySelector('[role="progressbar"]');
    expect([Number(progress.getAttribute('aria-valuenow')), Number(progress.getAttribute('aria-valuemax'))])
      .toEqual([316, 515]);
    expect(progress.classList).toContain('sbid-powertoys-progress');
    expect(progress.querySelector('.sbid-powertoys-progress__bar').style.width).toBe(`${100 * 316 / 515}%`);
    expect(progress.getAttribute('aria-valuetext')).toBe('316 de 515 h informades; 199 h pendents');
    expect(progress.getAttribute('aria-label')).toContain('Anna Exemple · Quadern 456');
    expect(container.querySelector('.sbid-powertoys-quadern__progres h4').textContent).toBe('Hores informades');
    const rows = container.querySelectorAll('tbody tr');
    expect(rows[0].classList).toContain('sbid-powertoys-quadern__acord--en-curs');
    expect(rows[1].classList).toContain('sbid-powertoys-quadern__acord--anullat');
  });

  it.each([null, undefined, '', '  '])('permet que el datasource resolgui el programa quan falta (%s)', async programa => {
    await component.render(container, { ...acord, programa }, jest.fn());
    expect(datasource.consultaQuadern).toHaveBeenCalledWith('456', null);
  });

  it('obre una fitxa des del Dashboard sense associar-la a un acord concret', async () => {
    const onTorna = jest.fn();
    await component.render(container, quadern, onTorna, { textTorna: '← Torna a la llista de quaderns' });
    expect(container.querySelector('h3').textContent).toBe('Quadern 456');
    const back = container.querySelector('[data-action="torna"]');
    expect(back.textContent).toBe('← Torna a la llista de quaderns');
    expect(container.querySelector('.sbid-powertoys-quadern__navegacio').hidden).toBe(true);
    back.click();
    expect(onTorna).toHaveBeenCalledTimes(1);
  });

  it('mostra la navegació entre alumnes veïns quan es demana i hi passa', async () => {
    const anterior = jest.fn();
    const seguent = jest.fn();
    await component.render(container, quadern, jest.fn(), {
      navegacio: {
        anterior: { etiqueta: 'Anna', onClick: anterior },
        seguent: { etiqueta: 'Bernat', onClick: seguent },
      },
      enfoca: 'seguent',
    });
    const nav = container.querySelector('.sbid-powertoys-quadern__navegacio');
    expect(nav.hidden).toBe(false);
    const botoAnterior = container.querySelector('[data-action="anterior"]');
    const botoSeguent = container.querySelector('[data-action="seguent"]');
    expect(botoAnterior.textContent).toBe('← Anna');
    expect(botoAnterior.getAttribute('aria-label')).toBe('Alumne anterior: ← Anna');
    expect(botoSeguent.textContent).toBe('Bernat →');
    expect(document.activeElement).toBe(botoSeguent);
    botoAnterior.click();
    expect(anterior).toHaveBeenCalledTimes(1);
    botoSeguent.click();
    expect(seguent).toHaveBeenCalledTimes(1);
  });

  it('amaga la navegació als extrems i quan no se’n demana', async () => {
    await component.render(container, quadern, jest.fn(), {
      navegacio: { anterior: { etiqueta: 'Anna', onClick: jest.fn() }, seguent: null },
    });
    expect(container.querySelector('[data-action="anterior"]').hidden).toBe(false);
    expect(container.querySelector('[data-action="seguent"]').hidden).toBe(true);
    expect(document.activeElement).toBe(container.querySelector('[data-action="torna"]'));

    await component.render(container, quadern, jest.fn(), { navegacio: null });
    expect(container.querySelector('.sbid-powertoys-quadern__navegacio').hidden).toBe(true);
  });

  it('indica la càrrega, no duplica la consulta i permet tornar sense esperar-la', async () => {
    let resolve;
    datasource.consultaQuadern.mockReturnValue(new Promise(done => { resolve = done; }));
    const onTorna = jest.fn(() => component.desmunta());
    const pending = component.render(container, acord, onTorna);
    expect(container.querySelector('[role="status"]').textContent).toContain('Carregant');
    expect(container.querySelector('[aria-busy]').getAttribute('aria-busy')).toBe('true');
    expect(document.activeElement).toBe(container.querySelector('[data-action="torna"]'));
    expect(container.querySelector('[data-action="reintenta"]').disabled).toBe(true);
    await component.carrega();
    expect(datasource.consultaQuadern).toHaveBeenCalledTimes(1);
    container.querySelector('[data-action="torna"]').click();
    expect(onTorna).toHaveBeenCalledTimes(1);
    resolve(quadern);
    await pending;
    expect(container.children).toHaveLength(0);
  });

  it.each(['resposta', 'error'])('ignora una %s antiga quan ja s’ha obert un altre quadern', async tipus => {
    let resolve;
    let reject;
    datasource.consultaQuadern.mockReturnValueOnce(new Promise((done, fail) => { resolve = done; reject = fail; }));
    const pending = component.render(container, acord, jest.fn());
    datasource.consultaQuadern.mockResolvedValueOnce({ ...quadern, dades: { 'Alumne/a': 'Un altre alumne' }, acords: [] });
    await component.render(container, { ...acord, quadern_id: '888' }, jest.fn());
    if (tipus === 'error') reject(new Error('Error antic'));
    else resolve(quadern);
    await pending;
    expect(container.querySelector('h3').textContent).toContain('888');
    expect(container.querySelector('dd').textContent).toBe('Un altre alumne');
    expect(container.querySelector('[role="alert"]').textContent).toBe('');
    expect(container.querySelector('[role="status"]').textContent).toBe('Quadern carregat.');
  });

  it('mostra l’error i permet reintentar sense deixar dades anteriors', async () => {
    const logger = { error: jest.fn() };
    component = new DetallQuadern({ document, datasource, logger });
    await component.render(container, acord, jest.fn());
    const error = new Error('La sessió ha caducat.');
    datasource.consultaQuadern.mockRejectedValueOnce(error);
    await component.carrega();
    expect(container.querySelector('table')).toBeNull();
    expect(container.querySelector('[role="alert"]').textContent).toContain(error.message);
    expect(logger.error).toHaveBeenCalledWith('Error en carregar el quadern', error);
    const retry = container.querySelector('[data-action="reintenta"]');
    expect(retry.hidden).toBe(false);
    retry.focus();
    retry.click();
    await Promise.resolve();
    expect(datasource.consultaQuadern).toHaveBeenCalledTimes(3);
    expect(retry.hidden).toBe(true);
    expect(retry.disabled).toBe(true);
    expect(document.activeElement).toBe(container.querySelector('[data-action="torna"]'));
    expect(container.querySelector('[role="alert"]').textContent).toBe('');
    expect(container.querySelectorAll('tbody tr')).toHaveLength(2);
  });

  it('mostra l’estat buit i omet les seccions addicionals absents', async () => {
    datasource.consultaQuadern.mockResolvedValue({ ...quadern, acords: [], qualificacio: {}, resolucions: '', reconeixements: '' });
    await component.render(container, acord, jest.fn());
    expect(container.textContent).toContain('Aquest quadern no conté cap acord.');
    expect(container.querySelector('table')).toBeNull();
    expect([...container.querySelectorAll('h4')].map(el => el.textContent)).toEqual([
      'Dades del quadern', 'Hores informades', 'Acords del quadern',
    ]);
  });

  it('insereix els camps, acords i errors com a text sense interpretar HTML', async () => {
    const html = '<img src=x onerror="alert(1)">';
    datasource.consultaQuadern.mockResolvedValue({
      ...quadern, dades: { [html]: html }, qualificacio: { [html]: html },
      acords: [{ ...quadern.acords[0], document: html, accions: [html] }],
      resolucions: html, reconeixements: html,
    });
    await component.render(container, { ...acord, codi: html }, jest.fn());
    expect(container.querySelector('h3').textContent).toContain(html);
    expect(container.querySelector('dt').textContent).toBe(html);
    expect(container.querySelector('dd').textContent).toBe(html);
    expect(container.querySelector('tbody').textContent).toContain(html);
    expect(container.querySelector('img')).toBeNull();
    datasource.consultaQuadern.mockRejectedValueOnce(new Error(html));
    await component.carrega();
    expect(container.querySelector('[role="alert"]').textContent).toContain(html);
    expect(container.querySelector('img')).toBeNull();
  });

  it('afegeix una columna Agenda amb el botó desactivat quan falten els codis de l’acord', async () => {
    const agenda = { consultaAgenda: jest.fn() };
    component = new DetallQuadern({ document, datasource, agenda });
    await component.render(container, acord, jest.fn());
    expect([...container.querySelectorAll('thead th')].map(th => th.textContent)).toEqual([
      'Curs', 'Document', 'Dates i incidències', 'Estat', 'Hores reals', 'Hores estimades',
      'Accions disponibles a sBid', 'Agenda',
    ]);
    const boto = container.querySelector('tbody tr').cells[7].querySelector('button');
    expect(boto.disabled).toBe(true);
    expect(boto.title).toContain('codis');
    boto.click();
    expect(agenda.consultaAgenda).not.toHaveBeenCalled();
  });

  it('consulta l’agenda de l’acord i mostra el resultat a la consola en prémer el botó', async () => {
    const agenda = { consultaAgenda: jest.fn().mockResolvedValue({ dies: [], resum: { marcat: 1 } }) };
    component = new DetallQuadern({ document, datasource, agenda });
    datasource.consultaQuadern.mockResolvedValue({
      ...quadern,
      acords: [{ ...quadern.acords[0], codi_conveni: '2026187915', codi_provisional: 'FP1358521' }],
    });
    const log = jest.spyOn(console, 'log').mockImplementation(() => {});
    try {
      await component.render(container, acord, jest.fn());
      const boto = container.querySelector('tbody tr').cells[7].querySelector('button');
      expect(boto.disabled).toBe(false);
      boto.click();
      await new Promise(resolve => setTimeout(resolve, 0));
      expect(agenda.consultaAgenda).toHaveBeenCalledWith('2026187915', 'FP1358521');
      expect(log).toHaveBeenCalledWith('[sBid PowerToys] Agenda de l’acord 2026187915', { dies: [], resum: { marcat: 1 } });
      expect(boto.disabled).toBe(false);
    } finally {
      log.mockRestore();
    }
  });

  it('registra l’error de l’agenda a la consola i al logger i torna a habilitar el botó', async () => {
    const error = new Error('La sessió ha caducat.');
    const agenda = { consultaAgenda: jest.fn().mockRejectedValue(error) };
    const logger = { error: jest.fn() };
    component = new DetallQuadern({ document, datasource, agenda, logger });
    datasource.consultaQuadern.mockResolvedValue({
      ...quadern,
      acords: [{ ...quadern.acords[0], codi_conveni: '2026187915', codi_provisional: 'FP1358521' }],
    });
    const logError = jest.spyOn(console, 'error').mockImplementation(() => {});
    try {
      await component.render(container, acord, jest.fn());
      const boto = container.querySelector('tbody tr').cells[7].querySelector('button');
      boto.click();
      await new Promise(resolve => setTimeout(resolve, 0));
      expect(logError).toHaveBeenCalledWith('[sBid PowerToys] Agenda de l’acord 2026187915', error);
      expect(logger.error).toHaveBeenCalledWith('Error en consultar l’agenda', error);
      expect(boto.disabled).toBe(false);
    } finally {
      logError.mockRestore();
    }
  });
});
