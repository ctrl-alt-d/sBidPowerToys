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

  it('connecta el botó amb el component i consulta el datasource només en activar la llista', async () => {
    const acordsDatasource = { acordsActualsIAdjacents: jest.fn().mockResolvedValue([]) };
    const controller = new PowerToysController({ document, acordsDatasource });
    controller.initialize();
    controller.optionsBanner.openButton.click();
    expect(acordsDatasource.acordsActualsIAdjacents).not.toHaveBeenCalled();

    controller.optionsBanner.agreementsButton.click();
    await Promise.resolve();

    const content = controller.optionsBanner.content;
    expect(acordsDatasource.acordsActualsIAdjacents).toHaveBeenCalledTimes(1);
    expect(content.querySelector('h3').textContent).toBe('Llista acords (test)');
    expect(content.querySelector('[role="status"]').textContent).toBe('No s’ha trobat cap acord.');

    controller.optionsBanner.closeButton.click();
    controller.optionsBanner.openButton.click();
    expect(acordsDatasource.acordsActualsIAdjacents).toHaveBeenCalledTimes(1);

    controller.optionsBanner.agreementsButton.click();
    await Promise.resolve();
    expect(acordsDatasource.acordsActualsIAdjacents).toHaveBeenCalledTimes(2);
    expect(content.querySelectorAll('section')).toHaveLength(1);
  });
});
