import { jest } from '@jest/globals';
import { PowerToysBootstrap } from '../src/PowerToysBootstrap.js';

describe('PowerToysBootstrap', () => {
  it('inicialitza el controlador i l’exposa a la finestra principal', () => {
    const window = {};
    window.top = window;
    const controller = { initialize: jest.fn(), nomsAlumnes: jest.fn(() => ['Anna Exemple']) };
    const bootstrap = new PowerToysBootstrap({ window, controller });

    expect(bootstrap.initialize()).toBe(true);
    expect(controller.initialize).toHaveBeenCalledTimes(1);
    expect(window.sBidPowerToys).toBe(controller);
    expect(window.nomsAlumnes()).toEqual(['Anna Exemple']);
  });

  it('no inicialitza el controlador dins d’un iframe', () => {
    const controller = { initialize: jest.fn() };
    const bootstrap = new PowerToysBootstrap({
      window: { top: {} },
      controller,
    });

    const window = { top: {} };
    expect(new PowerToysBootstrap({ window, controller }).initialize()).toBe(false);
    expect(window.nomsAlumnes).toBeUndefined();
    expect(bootstrap.initialize()).toBe(false);
    expect(controller.initialize).not.toHaveBeenCalled();
  });
});
