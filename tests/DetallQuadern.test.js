import { jest } from '@jest/globals';
import { DetallQuadern } from '../src/componentsUI/DetallQuadern.js';
import { MemoriaCau } from '../src/datasources/MemoriaCau.js';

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
    expect(container.querySelector('.sbid-powertoys-quadern__ref').textContent).toBe('Quadern 456 · Acord 123');
    expect(container.querySelector('h3').textContent).toBe('Anna Exemple');
    expect(container.querySelector('.sbid-powertoys-quadern__estat').textContent).toBe('Obert');
    expect(container.querySelector('.sbid-powertoys-quadern__estat').hidden).toBe(false);
    expect(container.querySelector('.sbid-powertoys-quadern__estudi').textContent).toBe('Informàtica');
    const camps = '.sbid-powertoys-quadern__fields';
    expect([...container.querySelectorAll(`${camps} dt`)].map(el => el.textContent)).toEqual(['Resultat']);
    expect([...container.querySelectorAll(`${camps} dd`)].map(el => el.textContent)).toEqual(['Apte']);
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
    expect(container.querySelector('.sbid-powertoys-quadern__progres h4').textContent).toBe('Hores');
    expect(container.querySelector('.sbid-powertoys-quadern__progres .sbid-powertoys-hores')).not.toBeNull();
    expect(container.querySelector('[data-xifra="validades"] dt').textContent).toBe('Validades');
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
    expect(container.querySelector('.sbid-powertoys-quadern__ref').textContent).toBe('Quadern 456');
    expect(container.querySelector('h3').textContent).toBe('Anna Exemple');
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
    expect(container.querySelector('.sbid-powertoys-quadern__ref').textContent).toContain('888');
    expect(container.querySelector('h3').textContent).toBe('Un altre alumne');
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
      'Hores', 'Acords del quadern',
    ]);
    expect(container.querySelector('.sbid-powertoys-quadern__fields')).toBeNull();
  });

  it('insereix els camps, acords i errors com a text sense interpretar HTML', async () => {
    const html = '<img src=x onerror="alert(1)">';
    datasource.consultaQuadern.mockResolvedValue({
      ...quadern, dades: { [html]: html }, qualificacio: { [html]: html },
      acords: [{ ...quadern.acords[0], document: html, accions: [html] }],
      resolucions: html, reconeixements: html,
    });
    await component.render(container, { ...acord, codi: html }, jest.fn());
    expect(container.querySelector('.sbid-powertoys-quadern__ref').textContent).toContain(html);
    expect(container.querySelector('.sbid-powertoys-quadern__fields dt').textContent).toBe(html);
    expect(container.querySelector('.sbid-powertoys-quadern__fields dd').textContent).toBe(html);
    expect(container.querySelector('tbody').textContent).toContain(html);
    expect(container.querySelector('img')).toBeNull();
    datasource.consultaQuadern.mockRejectedValueOnce(new Error(html));
    await component.carrega();
    expect(container.querySelector('[role="alert"]').textContent).toContain(html);
    expect(container.querySelector('img')).toBeNull();
  });

  it('mostra el nom abans de la consulta, separa les dades destacades i posa l’agenda al costat', async () => {
    let resolve;
    datasource.consultaQuadern.mockReturnValue(new Promise(done => { resolve = done; }));
    const agendaCalendari = { render: jest.fn(), desmunta: jest.fn() };
    const blocHores = { render: jest.fn(() => document.createElement('i')), formatHores: () => 'x' };
    component = new DetallQuadern({ document, datasource, agendaCalendari, blocHores });
    const pending = component.render(container, { codi: '123', quadern_id: '456', alumne: 'Anna de la llista', estudi: 'Estudi llista' }, jest.fn());
    expect(container.querySelector('h3').textContent).toBe('Anna de la llista');
    expect(container.querySelector('.sbid-powertoys-quadern__estudi').textContent).toBe('Estudi llista');
    expect(container.querySelector('.sbid-powertoys-quadern__estat').hidden).toBe(true);
    const complet = {
      ...quadern,
      dades: {
        ...quadern.dades, 'Estat Quadern': 'Pendent', 'Data primera matricula': '2025/2026',
        "Hores curriculars de l'estada a l'empresa": '515h', Exempció: '0%',
      },
      qualificacio: {},
    };
    resolve(complet);
    await pending;
    expect(container.querySelector('h3').textContent).toBe('Anna Exemple');
    expect(container.querySelector('.sbid-powertoys-quadern__estat').classList)
      .toContain('sbid-powertoys-quadern__estat--pendent');
    expect(blocHores.render).toHaveBeenCalledWith(complet, { ambValidades: true });
    expect([...container.querySelectorAll('h4')].map(el => el.textContent)).toEqual([
      'Hores', 'Acords del quadern', 'Altres dades del quadern', 'Resolucions', 'Reconeixements',
    ]);
    expect([...container.querySelectorAll('.sbid-powertoys-quadern__fields dt')].map(el => el.textContent))
      .toEqual(['Data primera matricula']);
    const cos = container.querySelector('.sbid-powertoys-quadern__cos');
    expect([...cos.children].map(el => el.className))
      .toEqual(['sbid-powertoys-quadern__principal', 'sbid-powertoys-quadern__lateral']);
    expect(agendaCalendari.render.mock.calls[0][0]).toBe(cos.lastElementChild);
  });

  it('afegeix la secció Agenda amb l’alumne de la fitxa quan rep el component', async () => {
    const agendaCalendari = { render: jest.fn(), desmunta: jest.fn() };
    component = new DetallQuadern({ document, datasource, agendaCalendari });
    await component.render(container, acord, jest.fn());
    expect(agendaCalendari.render).toHaveBeenCalledTimes(1);
    const [contingut, context] = agendaCalendari.render.mock.calls[0];
    expect(context).toEqual({ alumne_id: '789', nom: 'Anna Exemple' });
    expect(container.contains(contingut)).toBe(true);
    // render() ja passa per desmunta(); el desmuntat explícit també es propaga.
    expect(agendaCalendari.desmunta).toHaveBeenCalledTimes(1);
    component.desmunta();
    expect(agendaCalendari.desmunta).toHaveBeenCalledTimes(2);
  });

  it('omet la secció Agenda sense component o sense alumne_id', async () => {
    component = new DetallQuadern({ document, datasource });
    await component.render(container, acord, jest.fn());
    expect(container.querySelector('.sbid-powertoys-agenda')).toBeNull();

    const agendaCalendari = { render: jest.fn(), desmunta: jest.fn() };
    component = new DetallQuadern({ document, datasource, agendaCalendari });
    datasource.consultaQuadern.mockResolvedValue({ ...quadern, alumne_id: null });
    await component.render(container, acord, jest.fn());
    expect(agendaCalendari.render).not.toHaveBeenCalled();
  });

  it('desa i reutilitza la fitxa per ID a la memòria cau i mostra l’antiguitat', async () => {
    const dades = new Map();
    const emmagatzematge = {
      get length() { return dades.size; },
      key(index) { return [...dades.keys()][index] ?? null; },
      getItem(clau) { return dades.has(clau) ? dades.get(clau) : null; },
      setItem(clau, valor) { dades.set(clau, String(valor)); },
      removeItem(clau) { dades.delete(clau); },
    };
    let ara = 1_000_000;
    const memoriaCau = new MemoriaCau({ emmagatzematge, ara: () => ara });
    component = new DetallQuadern({ document, datasource, memoriaCau });

    await component.render(container, acord, jest.fn());
    expect(datasource.consultaQuadern).toHaveBeenCalledTimes(1);
    expect(container.querySelector('[role="status"]').textContent).toBe('Quadern carregat.');
    expect(emmagatzematge.getItem('sbid-powertoys:v1:anonim:quadern:456')).not.toBeNull();

    ara += 4 * 60_000;
    await component.render(container, acord, jest.fn());
    expect(datasource.consultaQuadern).toHaveBeenCalledTimes(1);
    const status = container.querySelector('[role="status"]');
    expect(status.textContent).toBe('Carregat fa 4 min');
    expect(status.title).toBe('Les dades es reconsultaran passats 10 min o abans amb «Actualitza» o «Recarrega tot».');
  });
});
