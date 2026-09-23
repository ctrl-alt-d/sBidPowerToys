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
    this.root.className = 'sbid-powertoys-options d-flex justify-content-center p-2 p-sm-3';
    this.root.innerHTML = `
      <style>
        .sbid-powertoys-options {
          position: fixed;
          top: 0;
          right: 0;
          left: 0;
          z-index: 2147483646;
          pointer-events: none;
        }

        .sbid-powertoys-options__button {
          pointer-events: auto;
        }

        .sbid-powertoys-options__overlay {
          inset: 0;
          z-index: 2147483647;
          background: rgba(0, 0, 0, 0.5);
        }

        .sbid-powertoys-options__overlay[hidden] {
          display: none !important;
        }

        .sbid-powertoys-options__dialog {
          max-width: none;
        }
      </style>
      <button class="sbid-powertoys-options__button btn btn-primary shadow-sm" type="button" aria-controls="sbid-powertoys-options-overlay" aria-expanded="false">sBidPowerToys</button>
    `;

    this.overlay = this.document.createElement('div');
    this.overlay.id = 'sbid-powertoys-options-overlay';
    this.overlay.className = 'sbid-powertoys-options__overlay modal show d-block';
    this.overlay.hidden = true;
    this.overlay.innerHTML = `
      <main class="sbid-powertoys-options__dialog modal-dialog modal-fullscreen modal-dialog-scrollable m-0" role="dialog" aria-modal="true" aria-labelledby="sbid-powertoys-options-title">
        <div class="modal-content">
          <header class="sbid-powertoys-options__header modal-header flex-wrap gap-2">
            <h2 class="sbid-powertoys-options__title modal-title fs-5" id="sbid-powertoys-options-title">sBidPowerToys</h2>
            <nav class="sbid-powertoys-options__menu d-flex flex-wrap gap-2 ms-sm-auto" aria-label="Opcions de sBidPowerToys">
              <button class="sbid-powertoys-options__menu-button btn btn-outline-primary" data-action="dashboard" type="button">Dashboard</button>
              <button class="sbid-powertoys-options__menu-button btn btn-outline-primary" data-action="acords" type="button">Llista acords (test)</button>
            </nav>
            <button class="sbid-powertoys-options__close btn-close ms-auto ms-sm-2" type="button" aria-label="Tancar sBidPowerToys"></button>
          </header>
          <div class="sbid-powertoys-options__content modal-body"></div>
        </div>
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
