import { jest } from '@jest/globals';
import { OptionsBanner } from '../src/OptionsBanner.js';

describe('OptionsBanner', () => {
  beforeEach(() => {
    document.body.replaceChildren();
  });

  it('injecta la botonera accessible, obre l’overlay i activa el Dashboard', () => {
    const onDashboard = jest.fn();
    const banner = new OptionsBanner({ document, onDashboard });

    banner.render();

    const root = document.querySelector('.sbid-powertoys-options');
    const button = root.querySelector('.sbid-powertoys-options__button');
    const overlay = document.querySelector('.sbid-powertoys-options__overlay');

    expect(button.textContent).toBe('sBidPowerToys');
    expect(button.getAttribute('aria-controls')).toBe('sbid-powertoys-options-overlay');
    expect(button.getAttribute('aria-expanded')).toBe('false');
    expect(overlay.hidden).toBe(true);
    expect(root.className).toBe('sbid-powertoys-options');
    expect([...button.classList]).toEqual(expect.arrayContaining([
      'sbid-powertoys-button', 'sbid-powertoys-button--primary',
    ]));
    expect(overlay.className).toBe('sbid-powertoys-options__overlay');
    expect(root.querySelector('style').textContent).toContain('top: 0;');
    expect(root.querySelector('style').textContent).toContain('right: 0;');
    expect(root.querySelector('style').textContent).toContain('left: 0;');
    expect(root.querySelector('style').textContent).toContain('pointer-events: none;');
    expect(root.querySelector('style').textContent).toContain('inset: 0;');
    expect(root.querySelector('style').textContent).toContain('position: fixed;');
    expect(root.querySelector('style').textContent).toContain('width: 100vw;');
    expect(root.querySelector('style').textContent).toContain('height: 100dvh;');
    expect(overlay.parentElement).toBe(document.body);

    button.click();

    expect(overlay.hidden).toBe(false);
    expect(button.getAttribute('aria-expanded')).toBe('true');
    const overlayStyle = getComputedStyle(overlay);
    expect(overlayStyle.position).toBe('fixed');
    expect([overlayStyle.top, overlayStyle.right, overlayStyle.bottom, overlayStyle.left]).toEqual([
      '0px', '0px', '0px', '0px',
    ]);
    expect(overlayStyle.width).toBe('100vw');
    expect(overlayStyle.height).toBe('100dvh');
    expect(overlay.querySelector('main.sbid-powertoys-options__dialog')).not.toBeNull();
    const panel = overlay.querySelector('.sbid-powertoys-options__panel');
    expect(getComputedStyle(panel).backgroundColor).toBe('rgb(255, 255, 255)');
    expect(overlay.querySelector('.sbid-powertoys-options__title').textContent).toBe('sBidPowerToys');
    expect([...overlay.querySelectorAll('.sbid-powertoys-options__menu-button')].map(button => button.textContent))
      .toEqual(['Dashboard', 'Veure acords']);
    expect(onDashboard).toHaveBeenCalledTimes(1);
    expect(onDashboard).toHaveBeenCalledWith(banner.content);
    expect(banner.dashboardButton.getAttribute('aria-pressed')).toBe('true');
    expect(banner.agreementsButton.getAttribute('aria-pressed')).toBe('false');
    expect(banner.agreementsButton.classList).toContain('sbid-powertoys-button--outline-secondary');
    expect(overlay.querySelector('.sbid-powertoys-options__close').getAttribute('aria-label')).toBe('Tancar sBidPowerToys');
    expect(overlay.querySelector('.sbid-powertoys-options__close').textContent).toBe('×');
    expect(overlay.querySelector('.sbid-powertoys-options__content')).not.toBeNull();
    expect(document.activeElement).toBe(overlay.querySelector('.sbid-powertoys-options__menu-button'));
    expect(root.querySelector('style').textContent).toContain('@media (max-width: 767.98px)');
    expect(root.querySelector('style').textContent).toContain('content: attr(data-label)');
    expect(root.querySelector('style').textContent).toContain('.sbid-powertoys-dashboard__informes[aria-busy="true"]::before');
    expect(root.querySelector('style').textContent).toContain('@keyframes sbid-powertoys-skeleton');
  });

  it('tanca l’overlay amb la tecla Esc', () => {
    const banner = new OptionsBanner({ document });
    banner.render();
    banner.openOverlay();

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));

    expect(document.querySelector('.sbid-powertoys-options__overlay').hidden).toBe(true);
    expect(document.activeElement).toBe(document.querySelector('.sbid-powertoys-options__button'));
  });

  it('delega la llista al callback amb el contenidor de contingut', () => {
    const onListAgreements = jest.fn();
    const banner = new OptionsBanner({ document, onListAgreements });
    banner.render();
    banner.render();
    banner.openOverlay();
    expect(onListAgreements).not.toHaveBeenCalled();

    banner.agreementsButton.click();

    expect(onListAgreements).toHaveBeenCalledTimes(1);
    expect(onListAgreements).toHaveBeenCalledWith(banner.content);
    expect(banner.overlay.contains(banner.content)).toBe(true);
    expect(banner.dashboardButton.getAttribute('aria-pressed')).toBe('false');
    expect(banner.agreementsButton.getAttribute('aria-pressed')).toBe('true');
    expect(banner.agreementsButton.classList).toContain('sbid-powertoys-button--secondary');
  });

  it('delega el Dashboard al callback i manté el focus dins del diàleg', () => {
    const onDashboard = jest.fn();
    const banner = new OptionsBanner({ document, onDashboard });
    banner.render();
    banner.openOverlay();
    expect(onDashboard).toHaveBeenCalledTimes(1);
    banner.dashboardButton.click();
    expect(onDashboard).toHaveBeenCalledTimes(2);
    expect(onDashboard).toHaveBeenCalledWith(banner.content);
    banner.closeButton.focus();
    banner.closeButton.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', bubbles: true }));
    expect(document.activeElement).toBe(banner.dashboardButton);
    banner.dashboardButton.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', shiftKey: true, bubbles: true }));
    expect(document.activeElement).toBe(banner.closeButton);
  });

  it('deshabilita el botó quan la pàgina mostra el formulari d’inici de sessió', () => {
    document.body.insertAdjacentHTML('afterbegin', '<form id="loginForm"></form>');
    const banner = new OptionsBanner({ document });

    banner.render();

    const button = document.querySelector('.sbid-powertoys-options__button');
    const overlay = document.querySelector('.sbid-powertoys-options__overlay');
    expect(button.disabled).toBe(true);
    expect(button.title).toBe('Inicia sessió per activar sBidPowerToys');

    button.click();

    expect(overlay.hidden).toBe(true);
  });

  it('afegeix el botó «Recarrega tot» abans de la creu i el desactiva mentre carrega', async () => {
    let resoldre;
    const onRecarregaTot = jest.fn(() => new Promise(done => { resoldre = done; }));
    const onDashboard = jest.fn();
    const banner = new OptionsBanner({ document, onRecarregaTot, onDashboard });
    banner.render();

    const reload = banner.overlay.querySelector('[data-action="recarrega-tot"]');
    expect(reload).toBe(banner.reloadButton);
    expect(reload.textContent).toContain('Recarrega tot');
    expect(reload.getAttribute('aria-label')).toBe('Recarrega tot');
    expect(reload.title).toBe('Torna a consultar totes les dades i descarta tot el que hi ha desat al navegador');
    expect(reload.nextElementSibling).toBe(banner.closeButton);
    expect(banner.root.querySelector('style').textContent).toContain('.sbid-powertoys-options__reload');
    expect(banner.root.querySelector('style').textContent).toContain('.sbid-powertoys-options__reload-text');

    reload.click();
    expect(onRecarregaTot).toHaveBeenCalledTimes(1);
    expect(reload.disabled).toBe(true);
    onDashboard.mockClear();

    resoldre();
    await new Promise(resolve => setTimeout(resolve, 0));
    expect(reload.disabled).toBe(false);
    expect(onDashboard).toHaveBeenCalledWith(banner.content, { forca: true });
  });

  it('en obrir restaura la vista desada en lloc del Dashboard', () => {
    const estatDesat = { vista: 'acords', scroll: 30, ordre: {} };
    const estatNavegacio = { recupera: jest.fn(() => estatDesat), esborra: jest.fn() };
    const onDashboard = jest.fn();
    const onListAgreements = jest.fn();
    const banner = new OptionsBanner({ document, estatNavegacio, onDashboard, onListAgreements });
    banner.render();

    banner.openOverlay();

    expect(onListAgreements).toHaveBeenCalledTimes(1);
    expect(onListAgreements).toHaveBeenCalledWith(banner.content, { restauracio: estatDesat });
    expect(onDashboard).not.toHaveBeenCalled();
    expect(banner.agreementsButton.getAttribute('aria-pressed')).toBe('true');
    expect(banner.dashboardButton.getAttribute('aria-pressed')).toBe('false');
    expect(estatNavegacio.esborra).not.toHaveBeenCalled();
  });

  it('si no es pot restaurar l’estat esborra el desat i torna al Dashboard', () => {
    const estatNavegacio = { recupera: jest.fn(() => ({ vista: 'quadern', quadernId: '456', vistesOrigen: ['dashboard'] })), esborra: jest.fn() };
    const onRestaurar = jest.fn(() => false);
    const onDashboard = jest.fn();
    const banner = new OptionsBanner({ document, estatNavegacio, onRestaurar, onDashboard });
    banner.render();

    banner.openOverlay();

    expect(onRestaurar).toHaveBeenCalledTimes(1);
    expect(estatNavegacio.esborra).toHaveBeenCalledTimes(1);
    expect(onDashboard).toHaveBeenCalledTimes(1);
    expect(onDashboard).toHaveBeenCalledWith(banner.content);
  });

  it('el focus trap ignora els elements amagats, com el botó de netejar de la cerca', () => {
    const banner = new OptionsBanner({ document });
    banner.render();
    banner.openOverlay();
    const visible = document.createElement('button');
    visible.type = 'button';
    visible.textContent = 'Visible';
    const ocult = document.createElement('button');
    ocult.type = 'button';
    ocult.hidden = true;
    ocult.textContent = 'Ocult';
    banner.content.append(visible, ocult);

    visible.focus();
    visible.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', bubbles: true }));
    expect(document.activeElement).toBe(banner.dashboardButton);

    banner.dashboardButton.focus();
    banner.dashboardButton.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', shiftKey: true, bubbles: true }));
    expect(document.activeElement).toBe(visible);
  });

  it('en detectar el login esborra la cau i l’estat de navegació', () => {
    document.body.insertAdjacentHTML('afterbegin', '<form id="loginForm"></form>');
    const memoriaCau = { esborraTot: jest.fn() };
    const estatNavegacio = { esborra: jest.fn() };
    const banner = new OptionsBanner({ document, memoriaCau, estatNavegacio });

    banner.render();

    expect(memoriaCau.esborraTot).toHaveBeenCalled();
    expect(estatNavegacio.esborra).toHaveBeenCalled();
  });
});
