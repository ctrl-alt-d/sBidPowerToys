import { jest } from '@jest/globals';
import { PowerToysController } from '../src/PowerToysController.js';

describe('PowerToysController', () => {
  beforeEach(() => {
    document.body.replaceChildren();
  });

  it('inicialitza el userscript amb la pàgina actual', () => {
    const logger = { info: jest.fn() };
    const optionsBanner = { render: jest.fn() };
    const document = { location: { href: 'https://www.empresaiformacio.org/sBid/' } };
    const controller = new PowerToysController({ logger, document, optionsBanner });

    controller.initialize();

    expect(optionsBanner.render).toHaveBeenCalledTimes(1);
    expect(logger.info).toHaveBeenCalledWith('Userscript inicialitzat', {
      url: document.location.href,
    });
  });

  it('carrega el Dashboard en obrir i manté la llista d’acords com a opció secundària', async () => {
    const acordsDatasource = { acordsActualsIAdjacents: jest.fn().mockResolvedValue([]) };
    const controller = new PowerToysController({ document, acordsDatasource });
    controller.initialize();
    controller.optionsBanner.openButton.click();
    expect(acordsDatasource.acordsActualsIAdjacents).toHaveBeenCalledTimes(1);
    expect(controller.optionsBanner.content.querySelector('h3').textContent).toBe('Dashboard');

    controller.optionsBanner.agreementsButton.click();
    await Promise.resolve();

    const content = controller.optionsBanner.content;
    expect(acordsDatasource.acordsActualsIAdjacents).toHaveBeenCalledTimes(2);
    expect(content.querySelector('h3').textContent).toBe('Acords');
    expect(content.querySelector('[role="status"]').textContent).toBe('No s’ha trobat cap acord.');
    for (let i = 0; i < 5; i += 1) await Promise.resolve();

    controller.optionsBanner.closeButton.click();
    controller.optionsBanner.openButton.click();
    expect(acordsDatasource.acordsActualsIAdjacents).toHaveBeenCalledTimes(3);
    expect(content.querySelector('h3').textContent).toBe('Dashboard');

    controller.optionsBanner.agreementsButton.click();
    await Promise.resolve();
    expect(acordsDatasource.acordsActualsIAdjacents).toHaveBeenCalledTimes(4);
    expect(content.querySelectorAll('section')).toHaveLength(1);
  });

  it('connecta el Dashboard amb les fitxes i permet canviar d’eina mentre es carrega un detall', async () => {
    const acordsDatasource = { acordsActualsIAdjacents: jest.fn().mockResolvedValue([
      { quadern_id: '456', programa: '547', estat: 'En curs' },
      { quadern_id: '456', programa: '547', estat: 'Finalitzat' },
    ]) };
    const fitxa = {
      quadern_id: '456', programa: '547',
      dades: { 'Alumne/a': 'Anna', Estudi: 'Informàtica', 'Estat Quadern': 'Qualificat' },
      acords: [], qualificacio: {}, resolucions: '', reconeixements: '',
    };
    const quadernsDatasource = { consultaQuadern: jest.fn().mockResolvedValue(fitxa) };
    const controller = new PowerToysController({ document, acordsDatasource, quadernsDatasource });
    controller.initialize();
    controller.optionsBanner.openButton.click();
    expect(acordsDatasource.acordsActualsIAdjacents).toHaveBeenCalledTimes(1);
    // Espera la cadena asíncrona acords → fitxes → renderització.
    for (let i = 0; i < 10; i += 1) await Promise.resolve();
    const content = controller.optionsBanner.content;
    expect(content.querySelector('h3').textContent).toBe('Dashboard');
    expect(content.querySelectorAll('tbody tr')).toHaveLength(1);
    expect(content.querySelector('h4').textContent).toBe('Informàtica');
    expect(content.querySelector('h5').textContent).toBe('Qualificat');
    expect(quadernsDatasource.consultaQuadern).toHaveBeenCalledTimes(1);

    let resolve;
    quadernsDatasource.consultaQuadern.mockReturnValueOnce(new Promise(done => { resolve = done; }));
    content.querySelector('tbody button').click();
    expect(content.querySelector('.sbid-powertoys-quadern__ref').textContent).toBe('Quadern 456');
    controller.optionsBanner.agreementsButton.click();
    await Promise.resolve();
    resolve(fitxa);
    await Promise.resolve();
    expect(content.querySelector('h3').textContent).toBe('Acords');
    controller.optionsBanner.dashboardButton.click();
    for (let i = 0; i < 10; i += 1) await Promise.resolve();
    expect(content.querySelector('h3').textContent).toBe('Dashboard');
    expect(content.querySelectorAll('tbody tr')).toHaveLength(1);
  });

  it('connecta el detall amb el datasource de quaderns i permet activar la llista durant una consulta', async () => {
    const acordsDatasource = { acordsActualsIAdjacents: jest.fn().mockResolvedValue([{ codi: '123', quadern_id: '456', programa: '547' }]) };
    let resolve;
    const quadernsDatasource = { consultaQuadern: jest.fn().mockReturnValue(new Promise(done => { resolve = done; })) };
    const controller = new PowerToysController({ document, acordsDatasource, quadernsDatasource });
    controller.initialize();
    controller.optionsBanner.openButton.click();
    controller.optionsBanner.agreementsButton.click();
    await Promise.resolve();
    expect(quadernsDatasource.consultaQuadern).toHaveBeenCalledTimes(1);
    const content = controller.optionsBanner.content;
    content.querySelector('tbody button').click();
    expect(quadernsDatasource.consultaQuadern).toHaveBeenCalledWith('456', '547');
    expect(quadernsDatasource.consultaQuadern).toHaveBeenCalledTimes(2);
    expect(content.querySelector('h3').textContent).toContain('Quadern 456');
    controller.optionsBanner.agreementsButton.click();
    await Promise.resolve();
    resolve({ dades: {}, acords: [], qualificacio: {}, resolucions: '', reconeixements: '' });
    await Promise.resolve();
    expect(content.querySelector('h3').textContent).toBe('Acords');
    expect(content.querySelector('[role="status"]').textContent).toBe('1 acord carregat.');
    expect(content.querySelectorAll('tbody tr')).toHaveLength(1);
  });

  it('exposa els noms dels alumnes del Dashboard', () => {
    const dashboard = { render: jest.fn(), nomsAlumnes: jest.fn(() => ['Anna Exemple']) };
    const controller = new PowerToysController({ document, dashboard });
    expect(controller.nomsAlumnes()).toEqual(['Anna Exemple']);
  });
});
