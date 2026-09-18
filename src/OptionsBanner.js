/**
 * Injecta la botonera superior i l'overlay de les eines disponibles.
 */
export class OptionsBanner {
  constructor({ document, onDashboard = () => {}, onListAgreements = () => {} } = {}) {
    this.document = document;
    this.onDashboard = onDashboard;
    this.onListAgreements = onListAgreements;
    this.content = null;
    this.root = null;
    this.overlay = null;
    this.openButton = null;
    this.dashboardButton = null;
    this.agreementsButton = null;
    this.closeButton = null;
  }

  render() {
    if (!this.document?.body || this.root) {
      return;
    }

    this.root = this.document.createElement('div');
    this.root.className = 'sbid-powertoys-options';
    this.root.innerHTML = `
      <style>
        .sbid-powertoys-options {
          position: fixed;
          top: 0;
          right: 0;
          left: 0;
          z-index: 2147483646;
          display: flex;
          justify-content: center;
          box-sizing: border-box;
          padding: 12px;
          pointer-events: none;
          font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", monospace;
        }

        .sbid-powertoys-options__button,
        .sbid-powertoys-options__menu-button,
        .sbid-powertoys-options__close {
          border: 1px solid #4ade80;
          border-radius: 4px;
          background: #111827;
          color: #bbf7d0;
          cursor: pointer;
          font: inherit;
          pointer-events: auto;
        }

        .sbid-powertoys-options__button {
          padding: 8px 12px;
          box-shadow: 0 5px 18px rgba(0, 0, 0, 0.35);
        }

        .sbid-powertoys-options__button:disabled {
          cursor: not-allowed;
          background: #374151;
          color: #9ca3af;
          box-shadow: none;
        }

        .sbid-powertoys-options__button:not(:disabled):hover,
        .sbid-powertoys-options__menu-button:hover,
        .sbid-powertoys-options__close:hover {
          background: #166534;
          color: #f0fdf4;
        }

        .sbid-powertoys-options__button:focus-visible,
        .sbid-powertoys-options__menu-button:focus-visible,
        .sbid-powertoys-options__close:focus-visible {
          outline: 2px solid #f0fdf4;
          outline-offset: 2px;
          background: #166534;
          color: #f0fdf4;
        }

        .sbid-powertoys-options__overlay {
          position: fixed;
          inset: 0;
          z-index: 2147483647;
          display: grid;
          place-items: center;
          background: rgba(3, 7, 18, 0.94);
          color: #dcfce7;
          pointer-events: auto;
        }

        .sbid-powertoys-options__overlay[hidden] {
          display: none;
        }

        .sbid-powertoys-options__dialog {
          box-sizing: border-box;
          display: flex;
          flex-direction: column;
          overflow: auto;
          width: 100%;
          height: 100%;
          border: 1px solid #22c55e;
          border-radius: 6px;
          background: #0b1220;
          box-shadow: 0 20px 60px rgba(0, 0, 0, 0.6);
          padding: 32px;
        }

        .sbid-powertoys-options__dialog::before {
          content: '> sbid-powertoys';
          display: block;
          margin-bottom: 18px;
          color: #4ade80;
          font-size: 12px;
        }

        .sbid-powertoys-options__title {
          margin: 0;
          color: #f0fdf4;
          font-size: 20px;
          font-weight: 600;
        }

        .sbid-powertoys-options__header {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          justify-content: space-between;
          gap: 16px;
        }

        .sbid-powertoys-options__menu {
          display: flex;
          flex: 1;
          flex-wrap: wrap;
          justify-content: flex-start;
          gap: 8px;
        }

        .sbid-powertoys-options__close { margin-left: auto; }

        .sbid-powertoys-options__menu-button,
        .sbid-powertoys-options__close {
          padding: 4px 8px;
        }

        .sbid-powertoys-options__content {
          min-height: 0;
          margin-top: 24px;
          overflow: auto;
        }
      </style>
      <button class="sbid-powertoys-options__button" type="button" aria-controls="sbid-powertoys-options-overlay" aria-expanded="false">sBidPowerToys</button>
    `;

    this.overlay = this.document.createElement('div');
    this.overlay.id = 'sbid-powertoys-options-overlay';
    this.overlay.className = 'sbid-powertoys-options__overlay';
    this.overlay.hidden = true;
    this.overlay.innerHTML = `
      <main class="sbid-powertoys-options__dialog" role="dialog" aria-modal="true" aria-labelledby="sbid-powertoys-options-title">
        <header class="sbid-powertoys-options__header">
          <h2 class="sbid-powertoys-options__title" id="sbid-powertoys-options-title">sBidPowerToys</h2>
          <nav class="sbid-powertoys-options__menu" aria-label="Opcions de sBidPowerToys">
            <button class="sbid-powertoys-options__menu-button" data-action="dashboard" type="button">Dashboard</button>
            <button class="sbid-powertoys-options__menu-button" data-action="acords" type="button">Llista acords (test)</button>
            <button class="sbid-powertoys-options__close" type="button" aria-label="Tancar sBidPowerToys"><span aria-hidden="true">×</span></button>
          </nav>
        </header>
        <div class="sbid-powertoys-options__content"></div>
      </main>
    `;

    this.document.body.append(this.root, this.overlay);
    this.openButton = this.root.querySelector('.sbid-powertoys-options__button');
    this.dashboardButton = this.overlay.querySelector('[data-action="dashboard"]');
    this.agreementsButton = this.overlay.querySelector('[data-action="acords"]');
    this.closeButton = this.overlay.querySelector('.sbid-powertoys-options__close');
    this.content = this.overlay.querySelector('.sbid-powertoys-options__content');
    this.updateButtonAvailability();

    this.openButton.addEventListener('click', () => this.openOverlay());
    this.dashboardButton.addEventListener('click', () => this.onDashboard(this.content));
    this.agreementsButton.addEventListener('click', () => this.onListAgreements(this.content));
    this.closeButton.addEventListener('click', () => this.closeOverlay());
    this.overlay.addEventListener('click', (event) => {
      if (event.target === this.overlay) {
        this.closeOverlay();
      }
    });
    this.document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') {
        this.closeOverlay();
      } else if (event.key === 'Tab' && !this.overlay.hidden) {
        this.keepFocusInOverlay(event);
      }
    });
  }

  openOverlay() {
    this.updateButtonAvailability();

    if (!this.overlay || this.openButton.disabled) {
      return;
    }

    this.overlay.hidden = false;
    this.openButton.setAttribute('aria-expanded', 'true');
    this.dashboardButton.focus();
  }

  closeOverlay() {
    if (this.overlay && !this.overlay.hidden) {
      this.overlay.hidden = true;
      this.openButton.setAttribute('aria-expanded', 'false');
      this.openButton.focus();
    }
  }

  updateButtonAvailability() {
    if (!this.openButton) {
      return;
    }

    const loginRequired = Boolean(this.document.getElementById('loginForm'));
    this.openButton.disabled = loginRequired;

    if (loginRequired) {
      this.openButton.title = 'Inicia sessió per activar sBidPowerToys';
    } else {
      this.openButton.removeAttribute('title');
    }
  }

  keepFocusInOverlay(event) {
    const focusableElements = [...this.overlay.querySelectorAll(
      'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
    )].filter((element) => element.getAttribute('aria-hidden') !== 'true');

    if (focusableElements.length === 0) {
      event.preventDefault();
      return;
    }

    const firstElement = focusableElements[0];
    const lastElement = focusableElements.at(-1);
    const activeElement = this.document.activeElement;

    if (
      !this.overlay.contains(activeElement)
      || (event.shiftKey && activeElement === firstElement)
      || (!event.shiftKey && activeElement === lastElement)
    ) {
      event.preventDefault();
      (event.shiftKey ? lastElement : firstElement).focus();
    }
  }
}
