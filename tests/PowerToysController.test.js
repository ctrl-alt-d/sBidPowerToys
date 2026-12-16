import { jest } from '@jest/globals';
import { PowerToysController } from '../src/PowerToysController.js';

const espera = () => new Promise(resolve => setTimeout(resolve, 0));

describe('PowerToysController', () => {
  beforeEach(() => {
    document.body.replaceChildren();
    localStorage.clear();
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

  it('carrega el Dashboard en obrir, reutilitza la cau i restaura l’última vista en reobrir', async () => {
    const acordsDatasource = { acordsActualsIAdjacents: jest.fn().mockResolvedValue([]) };
    const controller = new PowerToysController({ document, acordsDatasource });
    controller.initialize();
    controller.optionsBanner.openButton.click();
    await espera();
    expect(acordsDatasource.acordsActualsIAdjacents).toHaveBeenCalledTimes(1);
    expect(controller.optionsBanner.content.querySelector('h3').textContent).toBe('Dashboard');

    controller.optionsBanner.agreementsButton.click();
    await espera();

    const content = controller.optionsBanner.content;
    expect(acordsDatasource.acordsActualsIAdjacents).toHaveBeenCalledTimes(1);
    expect(content.querySelector('h3').textContent).toBe('Acords');
    expect(content.querySelector('[role="status"]').textContent).toBe('No s’ha trobat cap acord.');

    controller.optionsBanner.closeButton.click();
    controller.optionsBanner.openButton.click();
    await espera();
    expect(acordsDatasource.acordsActualsIAdjacents).toHaveBeenCalledTimes(1);
    expect(content.querySelector('h3').textContent).toBe('Acords');
    expect(controller.optionsBanner.agreementsButton.getAttribute('aria-pressed')).toBe('true');

    controller.optionsBanner.dashboardButton.click();
    await espera();
    expect(acordsDatasource.acordsActualsIAdjacents).toHaveBeenCalledTimes(1);
    expect(content.querySelector('h3').textContent).toBe('Dashboard');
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
    await espera();
    expect(acordsDatasource.acordsActualsIAdjacents).toHaveBeenCalledTimes(1);
    const content = controller.optionsBanner.content;
    expect(content.querySelector('h3').textContent).toBe('Dashboard');
    expect(content.querySelectorAll('tbody tr')).toHaveLength(1);
    expect(content.querySelector('h4').textContent).toBe('Informàtica');
    expect(content.querySelector('h5').textContent).toBe('Qualificat');
    expect(quadernsDatasource.consultaQuadern).toHaveBeenCalledTimes(1);

    // Una fitxa ja és a la cau; per provar la càrrega en curs, se n'esborra l'entrada.
    localStorage.removeItem('sbid-powertoys:v1:anonim:quadern:456');
    let resolve;
    quadernsDatasource.consultaQuadern.mockReturnValueOnce(new Promise(done => { resolve = done; }));
    content.querySelector('tbody button').click();
    expect(content.querySelector('.sbid-powertoys-quadern__ref').textContent).toBe('Quadern 456');
    expect(quadernsDatasource.consultaQuadern).toHaveBeenCalledTimes(2);
    controller.optionsBanner.agreementsButton.click();
    await espera();
    resolve(fitxa);
    await espera();
    expect(content.querySelector('h3').textContent).toBe('Acords');
    controller.optionsBanner.dashboardButton.click();
    await espera();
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
    await espera();
    expect(quadernsDatasource.consultaQuadern).toHaveBeenCalledTimes(1);
    const content = controller.optionsBanner.content;
    content.querySelector('tbody button').click();
    expect(quadernsDatasource.consultaQuadern).toHaveBeenCalledWith('456', '547');
    expect(quadernsDatasource.consultaQuadern).toHaveBeenCalledTimes(2);
    expect(content.querySelector('h3').textContent).toContain('Quadern 456');
    controller.optionsBanner.agreementsButton.click();
    await espera();
    resolve({ dades: {}, acords: [], qualificacio: {}, resolucions: '', reconeixements: '' });
    await espera();
    expect(content.querySelector('h3').textContent).toBe('Acords');
    expect(content.querySelector('[role="status"]').textContent).toBe('1 acord carregat.');
    expect(content.querySelectorAll('tbody tr')).toHaveLength(1);
  });

  it('obre la fitxa des de la cau en reobrir una nova instància sense consultar res', async () => {
    const fitxa = {
      quadern_id: '456', programa: '547',
      dades: { 'Alumne/a': 'Anna', Estudi: 'Informàtica', 'Estat Quadern': 'Obert' },
      acords: [], qualificacio: {}, resolucions: '', reconeixements: '',
    };
    const acordsDatasource = { acordsActualsIAdjacents: jest.fn().mockResolvedValue([{ quadern_id: '456', programa: '547' }]) };
    const quadernsDatasource = { consultaQuadern: jest.fn().mockResolvedValue(fitxa) };
    const primer = new PowerToysController({ document, acordsDatasource, quadernsDatasource });
    primer.initialize();
    primer.optionsBanner.openButton.click();
    await espera();
    expect(quadernsDatasource.consultaQuadern).toHaveBeenCalledTimes(1);
    primer.optionsBanner.content.querySelector('tbody button').click();
    await espera();
    expect(primer.optionsBanner.content.querySelector('h3').textContent).toBe('Anna');
    primer.optionsBanner.closeButton.click();

    const acordsSegon = { acordsActualsIAdjacents: jest.fn().mockRejectedValue(new Error('no s’ha de consultar')) };
    const quadernsSegon = { consultaQuadern: jest.fn().mockRejectedValue(new Error('no s’ha de consultar')) };
    const segon = new PowerToysController({ document, acordsDatasource: acordsSegon, quadernsDatasource: quadernsSegon });
    segon.initialize();
    segon.optionsBanner.openButton.click();
    await espera();

    expect(acordsSegon.acordsActualsIAdjacents).not.toHaveBeenCalled();
    expect(quadernsSegon.consultaQuadern).not.toHaveBeenCalled();
    const content = segon.optionsBanner.content;
    expect(content.querySelector('.sbid-powertoys-quadern__ref').textContent).toBe('Quadern 456');
    expect(content.querySelector('h3').textContent).toBe('Anna');
    expect(content.querySelectorAll('tbody tr')).toHaveLength(0);
  });

  it('«Recarrega tot» esborra la cau i l’estat, va al Dashboard i reconsulta', async () => {
    const acordsDatasource = { acordsActualsIAdjacents: jest.fn().mockResolvedValue([{ quadern_id: '456', programa: '547' }]) };
    const fitxa = {
      quadern_id: '456', programa: '547',
      dades: { 'Alumne/a': 'Anna', Estudi: 'Informàtica', 'Estat Quadern': 'Obert' },
      acords: [], qualificacio: {}, resolucions: '', reconeixements: '',
    };
    const quadernsDatasource = { consultaQuadern: jest.fn().mockResolvedValue(fitxa) };
    const controller = new PowerToysController({ document, acordsDatasource, quadernsDatasource });
    controller.initialize();
    controller.optionsBanner.openButton.click();
    await espera();
    controller.optionsBanner.agreementsButton.click();
    await espera();
    expect(controller.optionsBanner.content.querySelector('h3').textContent).toBe('Acords');
    expect(acordsDatasource.acordsActualsIAdjacents).toHaveBeenCalledTimes(1);
    expect(quadernsDatasource.consultaQuadern).toHaveBeenCalledTimes(1);
    localStorage.setItem('sBid:sessio', 'intacta');
    expect(localStorage.getItem('sbid-powertoys:v1:navegacio:anonim')).not.toBeNull();

    controller.optionsBanner.reloadButton.click();
    await espera();

    expect(localStorage.getItem('sBid:sessio')).toBe('intacta');
    expect(localStorage.getItem('sbid-powertoys:v1:navegacio:anonim')).toBeNull();
    expect(acordsDatasource.acordsActualsIAdjacents).toHaveBeenCalledTimes(2);
    expect(quadernsDatasource.consultaQuadern).toHaveBeenCalledTimes(2);
    expect(controller.optionsBanner.content.querySelector('h3').textContent).toBe('Dashboard');
    expect(controller.optionsBanner.content.querySelectorAll('tbody tr')).toHaveLength(1);
    expect(controller.optionsBanner.reloadButton.disabled).toBe(false);
  });

  it('en detectar la pàgina de login esborra la cau i l’estat de navegació', () => {
    document.body.insertAdjacentHTML('afterbegin', '<form id="loginForm"></form>');
    localStorage.setItem('sbid-powertoys:v1:anonim:dashboard', '{}');
    localStorage.setItem('sbid-powertoys:v1:navegacio:anonim', '{}');
    localStorage.setItem('sBid:sessio', 'intacta');
    const controller = new PowerToysController({ document });

    controller.initialize();

    expect(localStorage.getItem('sbid-powertoys:v1:anonim:dashboard')).toBeNull();
    expect(localStorage.getItem('sbid-powertoys:v1:navegacio:anonim')).toBeNull();
    expect(localStorage.getItem('sBid:sessio')).toBe('intacta');
  });

  it('exposa els noms dels alumnes del Dashboard', () => {
    const dashboard = { render: jest.fn(), nomsAlumnes: jest.fn(() => ['Anna Exemple']) };
    const controller = new PowerToysController({ document, dashboard });
    expect(controller.nomsAlumnes()).toEqual(['Anna Exemple']);
  });

  it('desa la cerca de la vista activa a l’estat de navegació', async () => {
    const acordsDatasource = { acordsActualsIAdjacents: jest.fn().mockResolvedValue([]) };
    const controller = new PowerToysController({ document, acordsDatasource });
    controller.initialize();
    controller.optionsBanner.openButton.click();
    await espera();

    controller.dashboard.searchInput.value = 'anna';
    expect(controller.estatActual().cerca).toBe('anna');

    controller.optionsBanner.agreementsButton.click();
    await espera();
    expect(controller.estatActual().cerca).toBe('');
    controller.llistaAcordsTest.searchInput.value = 'pere';
    expect(controller.estatActual().cerca).toBe('pere');
  });

  it('restaura la cerca desada en reobrir l’overlay sense consultar res', async () => {
    const acordsDatasource = { acordsActualsIAdjacents: jest.fn().mockResolvedValue([]) };
    const primer = new PowerToysController({ document, acordsDatasource });
    primer.initialize();
    primer.optionsBanner.openButton.click();
    await espera();
    primer.dashboard.searchInput.value = 'anna';
    primer.dashboard.aplicaCerca({ interaccio: true });
    primer.optionsBanner.closeButton.click();

    const acordsSegon = { acordsActualsIAdjacents: jest.fn().mockResolvedValue([]) };
    const segon = new PowerToysController({ document, acordsDatasource: acordsSegon });
    segon.initialize();
    segon.optionsBanner.openButton.click();
    await espera();

    expect(acordsSegon.acordsActualsIAdjacents).not.toHaveBeenCalled();
    expect(segon.dashboard.searchInput.value).toBe('anna');
    expect(segon.dashboard.ordre).toEqual([]);
    expect(segon.optionsBanner.content.querySelector('.sbid-powertoys-cerca__input').value).toBe('anna');
  });

  it('«Recarrega tot» buida les cerques de les dues vistes', async () => {
    const acordsDatasource = { acordsActualsIAdjacents: jest.fn().mockResolvedValue([]) };
    const controller = new PowerToysController({ document, acordsDatasource });
    controller.initialize();
    controller.optionsBanner.openButton.click();
    await espera();
    controller.dashboard.searchInput.value = 'anna';
    controller.optionsBanner.agreementsButton.click();
    await espera();
    controller.llistaAcordsTest.searchInput.value = 'pere';

    controller.optionsBanner.reloadButton.click();
    await espera();

    expect(controller.dashboard.searchInput.value).toBe('');
    expect(controller.llistaAcordsTest.searchInput.value).toBe('');
    expect(localStorage.getItem('sbid-powertoys:v1:navegacio:anonim')).toBeNull();
  });
});
