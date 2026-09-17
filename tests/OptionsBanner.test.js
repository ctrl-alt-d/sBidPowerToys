import { jest } from '@jest/globals';
import { OptionsBanner } from '../src/OptionsBanner.js';

describe('OptionsBanner', () => {
  beforeEach(() => {
    document.body.replaceChildren();
  });

  it('injecta la botonera accessible i obre l’overlay de sBidPowerToys', () => {
    const banner = new OptionsBanner({ document });

    banner.render();

    const root = document.querySelector('.sbid-powertoys-options');
    const button = root.querySelector('.sbid-powertoys-options__button');
    const overlay = document.querySelector('.sbid-powertoys-options__overlay');

    expect(button.textContent).toBe('sBidPowerToys');
    expect(button.getAttribute('aria-controls')).toBe('sbid-powertoys-options-overlay');
    expect(button.getAttribute('aria-expanded')).toBe('false');
    expect(overlay.hidden).toBe(true);
    expect(root.querySelector('style').textContent).toContain('top: 0;');
    expect(root.querySelector('style').textContent).toContain('right: 0;');
    expect(root.querySelector('style').textContent).toContain('left: 0;');
    expect(root.querySelector('style').textContent).toContain('pointer-events: none;');
    expect(root.querySelector('style').textContent).toContain('inset: 0;');
    expect(root.querySelector('style').textContent).toContain('width: 100%;');
    expect(root.querySelector('style').textContent).toContain('height: 100%;');
    expect(root.querySelector('style').textContent).toContain('justify-content: space-between;');
    expect(overlay.parentElement).toBe(document.body);

    button.click();

    expect(overlay.hidden).toBe(false);
    expect(button.getAttribute('aria-expanded')).toBe('true');
    expect(overlay.querySelector('main.sbid-powertoys-options__dialog')).not.toBeNull();
    expect(overlay.querySelector('.sbid-powertoys-options__header')).not.toBeNull();
    expect(overlay.querySelector('.sbid-powertoys-options__title').textContent).toBe('sBidPowerToys');
    expect(overlay.querySelector('.sbid-powertoys-options__menu-button').textContent).toBe('Llista acords (test)');
    expect(overlay.querySelector('.sbid-powertoys-options__close').getAttribute('aria-label')).toBe('Tancar sBidPowerToys');
    expect(overlay.querySelector('.sbid-powertoys-options__close').textContent).toBe('×');
    expect(document.activeElement).toBe(overlay.querySelector('.sbid-powertoys-options__menu-button'));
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
});
