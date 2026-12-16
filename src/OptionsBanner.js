/**
 * Injecta la botonera superior i l'overlay de les eines disponibles.
 */
export class OptionsBanner {
  constructor({
    document,
    onDashboard = () => {},
    onListAgreements = () => {},
    onRestaurar = null,
    onRecarregaTot = () => {},
    onDesaNavegacio = () => {},
    estatNavegacio = null,
    memoriaCau = null,
  } = {}) {
    this.document = document;
    this.onDashboard = onDashboard;
    this.onListAgreements = onListAgreements;
    this.onRestaurar = onRestaurar;
    this.onRecarregaTot = onRecarregaTot;
    this.onDesaNavegacio = onDesaNavegacio;
    this.estatNavegacio = estatNavegacio;
    this.memoriaCau = memoriaCau;
    this.content = null;
    this.root = null;
    this.overlay = null;
    this.openButton = null;
    this.dashboardButton = null;
    this.agreementsButton = null;
    this.closeButton = null;
    this.reloadButton = null;
    this.recarregant = false;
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
          padding: 0.75rem;
          pointer-events: none;
          font-family: system-ui, -apple-system, "Segoe UI", sans-serif;
        }

        .sbid-powertoys-options *,
        .sbid-powertoys-options__overlay *,
        .sbid-powertoys-options *::before,
        .sbid-powertoys-options__overlay *::before,
        .sbid-powertoys-options *::after,
        .sbid-powertoys-options__overlay *::after {
          box-sizing: border-box;
        }

        /* El display del sistema de disseny guanya sobre l'atribut hidden del
           navegador; cal forçar-ho perquè els botons amb hidden s'amaguin. */
        [hidden] {
          display: none !important;
        }

        .sbid-powertoys-button {
          display: inline-block;
          padding: 0.5rem 0.85rem;
          border: 1px solid transparent;
          border-radius: 0.375rem;
          background: transparent;
          color: #212529;
          cursor: pointer;
          font: inherit;
          font-weight: 600;
          line-height: 1.25;
          text-align: center;
          text-decoration: none;
        }

        .sbid-powertoys-button--primary {
          border-color: #0d6efd;
          background: #0d6efd;
          color: #fff;
        }

        .sbid-powertoys-button--primary:hover {
          border-color: #0a58ca;
          background: #0b5ed7;
        }

        .sbid-powertoys-button--secondary {
          border-color: #6c757d;
          background: #6c757d;
          color: #fff;
        }

        .sbid-powertoys-button--secondary:hover {
          border-color: #565e64;
          background: #5c636a;
        }

        .sbid-powertoys-button--outline-primary {
          border-color: #0d6efd;
          color: #0d6efd;
        }

        .sbid-powertoys-button--outline-primary:hover {
          background: #0d6efd;
          color: #fff;
        }

        .sbid-powertoys-button--outline-secondary {
          border-color: #6c757d;
          color: #495057;
        }

        .sbid-powertoys-button--outline-secondary:hover {
          background: #6c757d;
          color: #fff;
        }

        .sbid-powertoys-button--link {
          padding: 0;
          border: 0;
          color: #0d6efd;
          font-weight: 400;
          text-align: left;
          text-decoration: underline;
        }

        .sbid-powertoys-button--link:hover {
          color: #0a58ca;
        }

        .sbid-powertoys-button:focus-visible,
        .sbid-powertoys-options__close:focus-visible,
        .sbid-powertoys-options__reload:focus-visible,
        .sbid-powertoys-table-region:focus-visible {
          outline: 3px solid rgba(13, 110, 253, 0.4);
          outline-offset: 2px;
        }

        .sbid-powertoys-button:disabled {
          cursor: not-allowed;
          opacity: 0.65;
        }

        .sbid-powertoys-options__button {
          pointer-events: auto;
          box-shadow: 0 0.25rem 0.75rem rgba(0, 0, 0, 0.2);
        }

        .sbid-powertoys-options__overlay {
          position: fixed;
          top: 0;
          right: 0;
          bottom: 0;
          left: 0;
          inset: 0;
          z-index: 2147483647;
          display: block;
          width: 100vw;
          height: 100vh;
          height: 100dvh;
          overflow: hidden;
          background: rgba(0, 0, 0, 0.5);
          color: #212529;
          font-family: system-ui, -apple-system, "Segoe UI", sans-serif;
          line-height: 1.5;
          pointer-events: auto;
        }

        .sbid-powertoys-options__overlay[hidden] {
          display: none !important;
        }

        .sbid-powertoys-options__dialog {
          display: block;
          width: 100%;
          height: 100%;
          margin: 0;
          max-width: none;
        }

        .sbid-powertoys-options__panel {
          display: flex;
          flex-direction: column;
          width: 100%;
          height: 100%;
          min-width: 0;
          overflow: hidden;
          background: #fff;
        }

        .sbid-powertoys-options__content {
          min-width: 0;
        }

        .sbid-powertoys-options__header {
          display: grid;
          grid-template-columns: auto minmax(0, 1fr) auto;
          align-items: center;
          gap: 0.75rem;
          padding: 1rem;
          border-bottom: 1px solid #dee2e6;
          background: #fff;
        }

        .sbid-powertoys-options__title {
          margin: 0;
          color: #212529;
          font-size: 1.25rem;
          line-height: 1.2;
        }

        .sbid-powertoys-options__menu {
          display: flex;
          flex-wrap: wrap;
          gap: 0.5rem;
          justify-self: end;
          min-width: 0;
        }

        .sbid-powertoys-options__accions {
          display: flex;
          align-items: center;
          gap: 0.25rem;
        }

        .sbid-powertoys-options__reload {
          display: inline-flex;
          align-items: center;
          gap: 0.35rem;
          min-height: 2.25rem;
          padding: 0 0.6rem;
          border: 1px solid #6c757d;
          border-radius: 0.375rem;
          background: transparent;
          color: #495057;
          cursor: pointer;
          font: inherit;
          font-weight: 600;
          line-height: 1.2;
          white-space: nowrap;
        }

        .sbid-powertoys-options__reload:hover {
          background: #e9ecef;
          color: #000;
        }

        .sbid-powertoys-options__reload:disabled {
          cursor: not-allowed;
          opacity: 0.65;
        }

        .sbid-powertoys-options__close {
          width: 2.25rem;
          height: 2.25rem;
          padding: 0;
          border: 0;
          border-radius: 0.375rem;
          background: transparent;
          color: #495057;
          cursor: pointer;
          font: inherit;
          font-size: 1.75rem;
          line-height: 1;
        }

        .sbid-powertoys-options__close:hover {
          background: #e9ecef;
          color: #000;
        }

        .sbid-powertoys-options__content {
          flex: 1 1 auto;
          overflow: auto;
          padding: clamp(1rem, 2.5vw, 2rem);
          background: #fff;
        }

        .sbid-powertoys-options__content td,
        .sbid-powertoys-options__content th {
          overflow-wrap: anywhere;
        }

        .sbid-powertoys-dashboard,
        .sbid-powertoys-acords,
        .sbid-powertoys-quadern {
          width: 100%;
          color: #212529;
        }

        .sbid-powertoys-dashboard h3,
        .sbid-powertoys-acords h3,
        .sbid-powertoys-quadern h3,
        .sbid-powertoys-dashboard h4,
        .sbid-powertoys-quadern h4,
        .sbid-powertoys-dashboard h5 {
          color: #212529;
          line-height: 1.2;
        }

        .sbid-powertoys-dashboard > h3,
        .sbid-powertoys-acords > h3 {
          margin: 0 0 0.5rem;
          font-size: 1.5rem;
        }

        .sbid-powertoys-dashboard__intro,
        .sbid-powertoys-acords__intro {
          margin: 0 0 1rem;
        }

        .sbid-powertoys-status {
          min-height: 1.5rem;
          margin: 1rem 0;
          color: #6c757d;
          font-size: 0.875rem;
        }

        .sbid-powertoys-error {
          margin: 1rem 0;
          color: #b02a37;
          font-weight: 700;
        }

        .sbid-powertoys-dashboard__carrega {
          margin: 1rem 0;
        }

        .sbid-powertoys-dashboard__progres-info {
          display: flex;
          justify-content: space-between;
          gap: 1rem;
          margin-bottom: 0.25rem;
          font-size: 0.875rem;
        }

        .sbid-powertoys-dashboard__progres-comptador {
          white-space: nowrap;
        }

        .sbid-powertoys-progress {
          display: flex;
          height: 1rem;
          overflow: hidden;
          border-radius: 999px;
          background: #e9ecef;
        }

        .sbid-powertoys-progress__bar {
          height: 100%;
          background: #0d6efd;
          transition: width 0.3s ease;
        }

        .sbid-powertoys-progress__bar--striped {
          background-color: #0d6efd;
          background-image: linear-gradient(45deg, rgba(255, 255, 255, 0.2) 25%, transparent 25%, transparent 50%, rgba(255, 255, 255, 0.2) 50%, rgba(255, 255, 255, 0.2) 75%, transparent 75%, transparent);
          background-size: 1rem 1rem;
          animation: sbid-powertoys-progress 1s linear infinite;
        }

        @keyframes sbid-powertoys-progress {
          to { background-position-x: 1rem; }
        }

        .sbid-powertoys-dashboard__study {
          margin: 1.5rem 0;
        }

        .sbid-powertoys-dashboard__study-title {
          margin: 0 0 1rem;
          font-size: 1.25rem;
        }

        .sbid-powertoys-dashboard__group {
          margin-bottom: 1rem;
          overflow: hidden;
          border: 1px solid #dee2e6;
          border-radius: 0.375rem;
          background: #fff;
        }

        .sbid-powertoys-dashboard__group-title {
          margin: 0;
          padding: 0.75rem 1rem;
          border-bottom: 1px solid #dee2e6;
          background: #f8f9fa;
          font-size: 1rem;
        }

        .sbid-powertoys-table-region {
          max-width: 100%;
          overflow: auto;
        }

        .sbid-powertoys-table {
          width: 100%;
          margin: 0;
          border-collapse: collapse;
          color: #212529;
          font: inherit;
          vertical-align: middle;
        }

        .sbid-powertoys-table caption {
          padding: 0.75rem;
          color: #6c757d;
          text-align: left;
        }

        .sbid-powertoys-table th,
        .sbid-powertoys-table td {
          padding: 0.75rem;
          border: 1px solid #dee2e6;
          text-align: left;
          vertical-align: middle;
        }

        .sbid-powertoys-table th {
          background: #f8f9fa;
          font-weight: 700;
        }

        .sbid-powertoys-table tbody tr:nth-child(odd) td {
          background: rgba(0, 0, 0, 0.025);
        }

        .sbid-powertoys-table tbody tr:hover td {
          background: #eef5ff;
        }

        /* Capçalera clicable per ordenar una taula. */
        .sbid-powertoys-table__ordena {
          display: inline-flex;
          align-items: center;
          gap: 0.3rem;
          margin: 0;
          padding: 0;
          border: 0;
          background: transparent;
          color: inherit;
          cursor: pointer;
          font: inherit;
          font-weight: 700;
          text-align: left;
          text-transform: none;
        }

        .sbid-powertoys-table__ordena:hover {
          color: #0d6efd;
        }

        .sbid-powertoys-table__ordena:focus-visible {
          outline: 3px solid rgba(13, 110, 253, 0.4);
          outline-offset: 2px;
        }

        .sbid-powertoys-table th[aria-sort] .sbid-powertoys-table__ordena {
          color: #0d6efd;
        }

        /* Amplades fixes perquè les taules de tots els grups quedin alineades. */
        .sbid-powertoys-dashboard__taula .sbid-powertoys-table {
          table-layout: fixed;
        }

        .sbid-powertoys-dashboard__taula th:nth-child(1) { width: 20%; }
        .sbid-powertoys-dashboard__taula th:nth-child(2) { width: 30%; }
        .sbid-powertoys-dashboard__taula th:nth-child(4) { width: 14%; }

        /* Un bloc per acord: dates, estat (si no és en curs) i els seus informes. */
        .sbid-powertoys-dashboard__acord + .sbid-powertoys-dashboard__acord {
          margin-top: 0.6rem;
          padding-top: 0.6rem;
          border-top: 1px dashed #dee2e6;
        }

        .sbid-powertoys-dashboard__dates {
          color: #6c757d;
          font-size: 0.875rem;
        }

        .sbid-powertoys-dashboard__acord--en-curs .sbid-powertoys-dashboard__dates {
          color: #212529;
          font-weight: 600;
        }

        .sbid-powertoys-dashboard__estat-acord {
          padding: 0.05rem 0.45rem;
          border-radius: 999px;
          background: #e9ecef;
          color: #495057;
          font-size: 0.75rem;
          font-weight: 600;
          white-space: nowrap;
        }

        .sbid-powertoys-dashboard__informes:not(:empty),
        .sbid-powertoys-dashboard__informes[aria-busy="true"] {
          margin-top: 0.35rem;
        }

        /* Skeleton dels informes mentre arriba la consulta: xips fantasma. */
        .sbid-powertoys-dashboard__informes[aria-busy="true"]::before {
          display: block;
          width: 10.5rem;
          max-width: 100%;
          height: calc(1.125rem + 2px);
          background-color: #e9ecef;
          background-image: linear-gradient(90deg, transparent 0%, rgba(255, 255, 255, 0.75) 50%, transparent 100%);
          background-repeat: no-repeat;
          background-size: 40% 100%;
          background-position: -70% 0;
          content: "";
          -webkit-mask: repeating-linear-gradient(90deg, #000 0 3.3rem, transparent 3.3rem 3.6rem);
          mask: repeating-linear-gradient(90deg, #000 0 3.3rem, transparent 3.3rem 3.6rem);
          border-radius: 0.3rem;
          animation: sbid-powertoys-skeleton 1.2s ease-in-out infinite;
        }

        @keyframes sbid-powertoys-skeleton {
          to { background-position: 170% 0; }
        }

        /* Informes mensuals: un xip per mes amb color i lletra d'estat. */
        .sbid-powertoys-informes {
          display: flex;
          flex-wrap: wrap;
          gap: 0.3rem;
          margin: 0;
          padding: 0;
          list-style: none;
        }

        .sbid-powertoys-informes__informe {
          display: inline-flex;
          overflow: hidden;
          border: 1px solid #adb5bd;
          border-radius: 0.3rem;
          background: #fff;
          color: #212529;
          cursor: default;
          font-size: 0.75rem;
          font-weight: 600;
          line-height: 1.5;
          white-space: nowrap;
        }

        .sbid-powertoys-informes__informe:focus-visible {
          outline: 3px solid rgba(13, 110, 253, 0.4);
          outline-offset: 1px;
        }

        .sbid-powertoys-informes__mes {
          padding: 0 0.3rem;
        }

        .sbid-powertoys-informes__lletra {
          min-width: 1.3rem;
          padding: 0 0.3rem;
          background: #adb5bd;
          color: #212529;
          font-weight: 700;
          text-align: center;
        }

        .sbid-powertoys-informes__informe--realitzat { border-color: #198754; }
        .sbid-powertoys-informes__informe--realitzat .sbid-powertoys-informes__lletra { background: #198754; color: #fff; }
        .sbid-powertoys-informes__informe--desconegut { border-color: #ffc107; }
        .sbid-powertoys-informes__informe--desconegut .sbid-powertoys-informes__lletra { background: #ffc107; }
        .sbid-powertoys-informes__informe--endarrerit { border-color: #dc3545; }
        .sbid-powertoys-informes__informe--endarrerit .sbid-powertoys-informes__lletra { background: #dc3545; color: #fff; }
        .sbid-powertoys-informes__informe--pendent { border-style: dashed; color: #495057; }
        .sbid-powertoys-informes__informe--pendent .sbid-powertoys-informes__lletra { background: #e9ecef; }

        .sbid-powertoys-informes__popup {
          position: fixed;
          z-index: 1;
          max-width: 18rem;
          padding: 0.35rem 0.6rem;
          border-radius: 0.375rem;
          background: #212529;
          color: #fff;
          font-size: 0.8rem;
          font-weight: 400;
          pointer-events: none;
          transform: translateX(-50%);
        }

        .sbid-powertoys-dashboard__no-informats-recompte {
          display: block;
          font-size: 1.1rem;
          font-weight: 700;
        }

        .sbid-powertoys-dashboard__no-informats-recompte--pendents {
          color: #b02a37;
        }

        .sbid-powertoys-dashboard__ultim-dia {
          display: block;
          color: #495057;
          font-size: 0.8rem;
        }

        /* Targeta d'hores: progrés, xifres pendents i dades curriculars. */
        .sbid-powertoys-hores {
          display: grid;
          gap: 0.5rem;
          min-width: 0;
        }

        .sbid-powertoys-hores__cap {
          display: flex;
          flex-wrap: wrap;
          align-items: baseline;
          gap: 0.35rem;
          margin: 0;
        }

        .sbid-powertoys-hores__informades {
          font-size: 1.25rem;
          line-height: 1.1;
        }

        .sbid-powertoys-hores__total {
          color: #495057;
          font-size: 0.875rem;
        }

        .sbid-powertoys-hores__percentatge {
          margin-left: auto;
          color: #495057;
          font-size: 0.875rem;
          font-weight: 600;
        }

        .sbid-powertoys-hores .sbid-powertoys-progress {
          height: 0.5rem;
        }

        .sbid-powertoys-hores__xifres {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(6.5rem, 1fr));
          gap: 0.5rem;
          margin: 0;
        }

        .sbid-powertoys-hores__xifra {
          padding: 0.4rem 0.6rem;
          border: 1px solid #dee2e6;
          border-radius: 0.375rem;
          background: #fff;
        }

        .sbid-powertoys-hores__xifra--alerta {
          border-color: #ffc107;
          background: #fff8e1;
        }

        .sbid-powertoys-hores__xifra dt,
        .sbid-powertoys-hores__detall dt {
          color: #495057;
          font-size: 0.75rem;
          font-weight: 400;
        }

        .sbid-powertoys-hores__xifra dd {
          margin: 0;
          font-size: 1.05rem;
          font-weight: 700;
          line-height: 1.2;
        }

        .sbid-powertoys-hores__detall {
          display: flex;
          flex-wrap: wrap;
          gap: 0.15rem 1rem;
          margin: 0;
        }

        .sbid-powertoys-hores__detall div {
          display: flex;
          align-items: baseline;
          gap: 0.3rem;
        }

        .sbid-powertoys-hores__detall dd {
          margin: 0;
          font-size: 0.8rem;
          font-weight: 600;
        }

        .sbid-powertoys-quadern__barra {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          justify-content: space-between;
          gap: 0.75rem;
        }

        .sbid-powertoys-quadern__capcalera {
          margin: 1.25rem 0 0;
          padding-bottom: 1rem;
          border-bottom: 1px solid #dee2e6;
        }

        .sbid-powertoys-quadern .sbid-powertoys-quadern__capcalera h3 {
          margin: 0 0 0.4rem;
          font-size: 1.75rem;
          font-weight: 700;
        }

        .sbid-powertoys-quadern__meta {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          gap: 0.35rem 0.75rem;
          margin: 0;
          color: #495057;
        }

        .sbid-powertoys-quadern__ref {
          color: #6c757d;
          font-size: 0.875rem;
        }

        .sbid-powertoys-quadern__estat {
          padding: 0.15rem 0.65rem;
          border-radius: 999px;
          background: #cfe2ff;
          color: #052c65;
          font-size: 0.875rem;
          font-weight: 700;
        }

        .sbid-powertoys-quadern__estat--pendent {
          background: #fff3cd;
          color: #664d03;
        }

        .sbid-powertoys-quadern__estat--qualificat {
          background: #d1e7dd;
          color: #0a3622;
        }

        .sbid-powertoys-quadern__contingut h4 {
          margin: 1.5rem 0 0.75rem;
          font-size: 1.1rem;
        }

        /* Hores i acords a l'esquerra, agenda a la dreta. */
        .sbid-powertoys-quadern__cos {
          display: grid;
          grid-template-columns: minmax(0, 1fr) 23rem;
          gap: 0 2.5rem;
          align-items: start;
        }

        .sbid-powertoys-quadern__progres .sbid-powertoys-hores {
          max-width: 40rem;
          padding: 1rem;
          border: 1px solid #dee2e6;
          border-radius: 0.5rem;
          background: #f8f9fa;
        }

        .sbid-powertoys-quadern__progres .sbid-powertoys-hores__informades {
          font-size: 1.75rem;
        }

        .sbid-powertoys-quadern__progres .sbid-powertoys-progress {
          height: 0.75rem;
        }

        .sbid-powertoys-quadern__lateral .sbid-powertoys-agenda {
          margin-top: 0;
        }

        .sbid-powertoys-quadern__fields {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(14rem, 1fr));
          gap: 0.75rem 2rem;
          margin: 0;
        }

        .sbid-powertoys-quadern__field {
          min-width: 0;
        }

        .sbid-powertoys-quadern__field-label,
        .sbid-powertoys-quadern__field-value {
          margin: 0;
          overflow-wrap: anywhere;
        }

        .sbid-powertoys-quadern__field-label {
          color: #495057;
          font-size: 0.8rem;
          font-weight: 400;
        }

        .sbid-powertoys-quadern__field-value {
          font-weight: 600;
        }

        .sbid-powertoys-quadern__text {
          overflow-wrap: anywhere;
        }

        .sbid-powertoys-quadern__navegacio {
          display: flex;
          flex-wrap: wrap;
          gap: 0.75rem;
        }

        .sbid-powertoys-quadern__taula {
          max-height: 55vh;
        }

        /* El curs i l'estat són curts: no s'han de partir en dues línies. */
        .sbid-powertoys-quadern__taula td:nth-child(1),
        .sbid-powertoys-quadern__taula td:nth-child(4) {
          overflow-wrap: normal;
          white-space: nowrap;
        }

        .sbid-powertoys-quadern__acord--en-curs td {
          background: #d1e7dd !important;
          font-weight: 700;
        }

        .sbid-powertoys-quadern__acord--anullat td {
          text-decoration: line-through;
        }

        /* Agenda: calendari físic dins la fitxa del quadern. */
        .sbid-powertoys-agenda {
          margin-top: 24px;
        }

        .sbid-powertoys-agenda__capcalera {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
        }

        .sbid-powertoys-agenda__nav {
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }

        .sbid-powertoys-agenda__nav .sbid-powertoys-button {
          min-width: 2.5rem;
          min-height: 2.5rem;
          padding: 0.375rem 0.75rem;
        }

        .sbid-powertoys-agenda__mes {
          font-size: 1.1rem;
          font-weight: 700;
          color: #212529;
        }

        .sbid-powertoys-agenda__badge {
          margin: 0 0 0 auto;
          padding: 0.25rem 0.75rem;
          border: 1px solid #dee2e6;
          border-radius: 999px;
          background: #f8f9fa;
          color: #495057;
          font-size: 0.875rem;
          font-weight: 600;
        }

        .sbid-powertoys-agenda__error {
          margin: 12px 0 0;
        }

        .sbid-powertoys-agenda__estat:empty {
          display: none;
        }

        .sbid-powertoys-agenda__taula {
          margin-top: 12px;
          transition: opacity 0.15s ease;
        }

        .sbid-powertoys-agenda__taula.sbid-powertoys-agenda__carregant {
          opacity: 0.5;
          pointer-events: none;
        }

        .sbid-powertoys-agenda__calendari {
          margin: 0;
          border-collapse: separate;
          border-spacing: 3px;
        }

        .sbid-powertoys-agenda__calendari th {
          padding: 0.25rem;
          border: 0;
          background: transparent;
          font-size: 0.875rem;
          font-weight: 600;
          color: #495057;
        }

        .sbid-powertoys-agenda__dia {
          width: 44px;
          height: 44px;
          min-width: 44px;
          padding: 0;
          text-align: center;
          vertical-align: middle;
          border: 1px solid #dee2e6;
          border-radius: 0.25rem;
          background: #fff;
          color: #212529;
          font-weight: 600;
        }

        .sbid-powertoys-agenda__dia--cap-setmana,
        .sbid-powertoys-agenda__dia--fora {
          background: #f8f9fa;
        }

        .sbid-powertoys-agenda__dia--fora {
          border-color: transparent;
        }

        .sbid-powertoys-agenda__dia--info {
          background: #0d6efd;
          border-color: #0a58ca;
          color: #fff;
        }

        .sbid-powertoys-agenda__dia--tasques {
          background: #ffc107;
          border-color: #ffca2c;
          color: #212529;
        }

        .sbid-powertoys-agenda__dia--festa {
          background: #6c757d;
          border-color: #565e64;
          color: #fff;
        }

        .sbid-powertoys-agenda__dia--baixa {
          background: #dc3545;
          border-color: #b02a37;
          color: #fff;
        }

        .sbid-powertoys-agenda__dia--marcat {
          background: #e7f1ff;
          border: 2px dashed #0d6efd;
          color: #0a58ca;
        }

        .sbid-powertoys-agenda__dia--avui {
          box-shadow: inset 0 0 0 2px #212529;
        }

        .sbid-powertoys-agenda__resum {
          margin: 12px 0 0;
        }

        .sbid-powertoys-agenda__llegenda {
          display: flex;
          flex-wrap: wrap;
          gap: 1rem;
          margin: 12px 0 0;
          padding: 0;
          list-style: none;
          font-size: 0.875rem;
          color: #495057;
        }

        .sbid-powertoys-agenda__llegenda li {
          display: flex;
          align-items: center;
          gap: 0.4rem;
        }

        .sbid-powertoys-agenda__mostra {
          width: 14px;
          height: 14px;
          border: 1px solid #dee2e6;
          border-radius: 2px;
          background: #fff;
        }

        .sbid-powertoys-agenda__mostra--info { background: #0d6efd; border-color: #0a58ca; }
        .sbid-powertoys-agenda__mostra--tasques { background: #ffc107; border-color: #ffca2c; }
        .sbid-powertoys-agenda__mostra--festa { background: #6c757d; border-color: #565e64; }
        .sbid-powertoys-agenda__mostra--baixa { background: #dc3545; border-color: #b02a37; }
        .sbid-powertoys-agenda__mostra--marcat { background: #e7f1ff; border: 2px dashed #0d6efd; }
        .sbid-powertoys-agenda__mostra--avui {
          background: #fff;
          border: 1px solid #dee2e6;
          box-shadow: inset 0 0 0 2px #212529;
        }

        /* Fila d'accions del Dashboard i dels acords: botó i cerca en una línia. */
        .sbid-powertoys-dashboard__accions,
        .sbid-powertoys-acords__accions {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          gap: 0.5rem 0.75rem;
          margin: 0 0 1rem;
        }

        /* Camp de cerca compacte al costat del botó d'actualitzar. */
        .sbid-powertoys-cerca {
          display: flex;
          flex: 1 1 14rem;
          flex-direction: column;
          gap: 0.35rem;
          min-width: 0;
          max-width: 26rem;
          margin: 0;
        }

        /* Etiqueta visible només per a lectors de pantalla. */
        .sbid-powertoys-cerca__label {
          position: absolute;
          width: 1px;
          height: 1px;
          padding: 0;
          margin: -1px;
          overflow: hidden;
          clip-path: inset(50%);
          white-space: nowrap;
          border: 0;
        }

        .sbid-powertoys-cerca__controls {
          display: flex;
          align-items: stretch;
          gap: 0.5rem;
        }

        .sbid-powertoys-cerca__input {
          flex: 1 1 auto;
          min-width: 0;
          min-height: 2.25rem;
          padding: 0.3rem 0.6rem;
          border: 1px solid #6c757d;
          border-radius: 0.375rem;
          background: #fff;
          color: #212529;
          font: inherit;
          font-size: 0.9375rem;
          line-height: 1.3;
        }

        .sbid-powertoys-cerca__input::placeholder {
          color: #6c757d;
          opacity: 1;
        }

        .sbid-powertoys-cerca__input:focus {
          border-color: #0d6efd;
        }

        .sbid-powertoys-cerca__input:focus-visible {
          outline: 3px solid rgba(13, 110, 253, 0.4);
          outline-offset: 2px;
        }

        /* Evita dues creus de neteja en navegadors WebKit. */
        .sbid-powertoys-cerca__input::-webkit-search-cancel-button {
          -webkit-appearance: none;
          appearance: none;
        }

        .sbid-powertoys-cerca__neteja {
          flex: 0 0 auto;
          min-height: 2.25rem;
          padding: 0.25rem 0.6rem;
          white-space: nowrap;
        }

        .sbid-powertoys-cerca__resum {
          margin: 0 0 1rem;
          color: #495057;
          font-size: 0.875rem;
        }

        .sbid-powertoys-cerca__resum:empty {
          display: none;
        }

        .sbid-powertoys-cerca__resum--buit {
          padding: 0.625rem 0.75rem;
          border-left: 3px solid #6c757d;
          background: #fff;
          color: #212529;
        }

        @media (max-width: 767.98px) {
          .sbid-powertoys-agenda__dia {
            width: 36px;
            height: 36px;
            min-width: 36px;
            font-size: 0.875rem;
          }

          .sbid-powertoys-agenda__nav .sbid-powertoys-button {
            min-width: 2.75rem;
            min-height: 2.75rem;
          }

          .sbid-powertoys-dashboard__taula {
            overflow: visible;
          }

          .sbid-powertoys-dashboard__taula table,
          .sbid-powertoys-dashboard__taula tbody,
          .sbid-powertoys-dashboard__taula tr,
          .sbid-powertoys-dashboard__taula td {
            display: block;
            width: 100%;
          }

          .sbid-powertoys-dashboard__taula .sbid-powertoys-table {
            table-layout: auto;
          }

          /* La capçalera es converteix en la fila de botons d'ordenació. */
          .sbid-powertoys-dashboard__taula thead {
            display: block;
            padding: 0.75rem 0.75rem 0;
          }

          .sbid-powertoys-dashboard__taula thead tr {
            display: flex;
            flex-wrap: wrap;
            gap: 0.25rem 1rem;
            overflow: visible;
            border: 0;
            background: transparent;
          }

          .sbid-powertoys-dashboard__taula thead th {
            display: none;
            width: auto;
            padding: 0;
            border: 0;
            background: transparent;
          }

          .sbid-powertoys-dashboard__taula thead th[data-ordre] {
            display: block;
          }

          .sbid-powertoys-dashboard__taula table,
          .sbid-powertoys-dashboard__taula tbody {
            border: 0;
          }

          .sbid-powertoys-dashboard__taula tbody {
            display: grid;
            gap: 0.75rem;
            padding: 0.75rem;
          }

          .sbid-powertoys-dashboard__taula tr {
            overflow: hidden;
            border: 1px solid #dee2e6;
            border-radius: 0.375rem;
            background: #fff;
          }

          .sbid-powertoys-dashboard__taula td {
            display: grid;
            grid-template-columns: minmax(8.5rem, 38%) minmax(0, 1fr);
            gap: 0.75rem;
            align-items: start;
            border-width: 0 0 1px;
            background: transparent;
          }

          .sbid-powertoys-dashboard__taula td:last-child {
            border-bottom: 0;
          }

          .sbid-powertoys-dashboard__taula tbody tr:nth-child(odd) td,
          .sbid-powertoys-dashboard__taula tbody tr:hover td {
            background: transparent;
          }

          .sbid-powertoys-dashboard__taula td::before {
            content: attr(data-label);
            font-weight: 600;
          }
        }

        @media (max-width: 575.98px) {
          .sbid-powertoys-options__header {
            grid-template-columns: minmax(0, 1fr) auto;
          }

          .sbid-powertoys-options__menu {
            grid-column: 1 / -1;
            grid-row: 2;
            justify-self: stretch;
            width: 100%;
            margin-top: 0.5rem;
          }

          .sbid-powertoys-options__menu-button {
            flex: 1 1 auto;
          }

          .sbid-powertoys-options__reload-text {
            display: none;
          }

          .sbid-powertoys-options__content {
            padding: 1rem 0.75rem;
          }

          .sbid-powertoys-agenda__calendari {
            border-spacing: 2px;
          }

          .sbid-powertoys-agenda__llegenda {
            gap: 0.5rem 0.75rem;
          }
        }

        @media (max-width: 419.98px) {
          .sbid-powertoys-dashboard__taula td {
            grid-template-columns: minmax(0, 1fr);
            gap: 0.25rem;
          }
        }

        @media (max-width: 1099.98px) {
          .sbid-powertoys-quadern__cos {
            grid-template-columns: minmax(0, 1fr);
          }

          .sbid-powertoys-quadern__lateral .sbid-powertoys-agenda {
            margin-top: 1.5rem;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .sbid-powertoys-progress__bar {
            transition: none;
          }

          .sbid-powertoys-progress__bar--striped {
            animation: none;
          }

          .sbid-powertoys-dashboard__informes[aria-busy="true"]::before {
            animation: none;
          }

          .sbid-powertoys-agenda__taula {
            transition: none;
          }
        }
      </style>
      <button class="sbid-powertoys-options__button sbid-powertoys-button sbid-powertoys-button--primary" type="button" aria-controls="sbid-powertoys-options-overlay" aria-expanded="false">sBidPowerToys</button>
    `;

    this.overlay = this.document.createElement('div');
    this.overlay.id = 'sbid-powertoys-options-overlay';
    this.overlay.className = 'sbid-powertoys-options__overlay';
    this.overlay.hidden = true;
    this.overlay.innerHTML = `
      <main class="sbid-powertoys-options__dialog" role="dialog" aria-modal="true" aria-labelledby="sbid-powertoys-options-title">
        <div class="sbid-powertoys-options__panel">
          <header class="sbid-powertoys-options__header">
            <h2 class="sbid-powertoys-options__title" id="sbid-powertoys-options-title">sBidPowerToys</h2>
            <nav class="sbid-powertoys-options__menu" aria-label="Opcions de sBidPowerToys">
              <button class="sbid-powertoys-options__menu-button sbid-powertoys-button sbid-powertoys-button--primary" data-action="dashboard" type="button" aria-pressed="true">Dashboard</button>
              <button class="sbid-powertoys-options__menu-button sbid-powertoys-button sbid-powertoys-button--outline-secondary" data-action="acords" type="button" aria-pressed="false">Veure acords</button>
            </nav>
            <div class="sbid-powertoys-options__accions">
              <button class="sbid-powertoys-options__reload" data-action="recarrega-tot" type="button" aria-label="Recarrega tot" title="Torna a consultar totes les dades i descarta tot el que hi ha desat al navegador"><span aria-hidden="true">⟳</span><span class="sbid-powertoys-options__reload-text">Recarrega tot</span></button>
              <button class="sbid-powertoys-options__close" type="button" aria-label="Tancar sBidPowerToys"><span aria-hidden="true">×</span></button>
            </div>
          </header>
          <div class="sbid-powertoys-options__content"></div>
        </div>
      </main>
    `;

    this.document.body.append(this.root, this.overlay);
    this.openButton = this.root.querySelector('.sbid-powertoys-options__button');
    this.dashboardButton = this.overlay.querySelector('[data-action="dashboard"]');
    this.agreementsButton = this.overlay.querySelector('[data-action="acords"]');
    this.closeButton = this.overlay.querySelector('.sbid-powertoys-options__close');
    this.reloadButton = this.overlay.querySelector('[data-action="recarrega-tot"]');
    this.content = this.overlay.querySelector('.sbid-powertoys-options__content');
    this.updateButtonAvailability();

    this.openButton.addEventListener('click', () => this.openOverlay());
    this.dashboardButton.addEventListener('click', () => {
      this.showDashboard();
      this.desaNavegacio();
    });
    this.agreementsButton.addEventListener('click', () => {
      this.showAgreements();
      this.desaNavegacio();
    });
    this.reloadButton.addEventListener('click', () => this.recarregaTot());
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
    this.document.defaultView?.addEventListener('beforeunload', () => this.desaNavegacio());
  }

  openOverlay() {
    this.updateButtonAvailability();

    if (!this.overlay || this.openButton.disabled) {
      return;
    }

    this.overlay.hidden = false;
    this.openButton.setAttribute('aria-expanded', 'true');
    let estat = null;
    try {
      estat = this.estatNavegacio?.recupera?.() ?? null;
    } catch {
      estat = null;
    }
    const restaurat = estat ? this.restauraVista(estat) : false;
    if (!restaurat) {
      if (estat) this.estatNavegacio?.esborra?.();
      this.showDashboard();
    }
    this.dashboardButton.focus();
  }

  /** Restaura la vista desada o retorna `false` si no es pot restaurar. */
  restauraVista(estat) {
    if (typeof this.onRestaurar === 'function') {
      let fet = false;
      try {
        fet = this.onRestaurar(estat, this.content);
      } catch {
        fet = false;
      }
      if (!fet) return false;
      this.updateNavigation(this.vistaDeNavegacio(estat));
      return true;
    }
    if (estat.vista === 'dashboard') {
      this.updateNavigation('dashboard');
      this.onDashboard(this.content, { restauracio: estat });
      return true;
    }
    if (estat.vista === 'acords') {
      this.updateNavigation('acords');
      this.onListAgreements(this.content, { restauracio: estat });
      return true;
    }
    return false;
  }

  /** Botó de navegació actiu que correspon a una vista desada. */
  vistaDeNavegacio(estat) {
    if (estat.vista === 'acords') return 'acords';
    if (estat.vista === 'quadern') {
      return estat.vistesOrigen?.[0] === 'acords' ? 'acords' : 'dashboard';
    }
    return 'dashboard';
  }

  /** Desa l'estat de navegació actual si el controlador ho permet. */
  desaNavegacio() {
    this.onDesaNavegacio?.();
  }

  /** Recarrega totes les dades i torna al Dashboard sense confirmació. */
  async recarregaTot() {
    if (this.recarregant || !this.reloadButton) return;
    this.recarregant = true;
    this.reloadButton.disabled = true;
    try {
      await this.onRecarregaTot();
      this.updateNavigation('dashboard');
      await this.showDashboard({ forca: true });
    } finally {
      this.recarregant = false;
      if (this.reloadButton) this.reloadButton.disabled = false;
    }
  }

  showDashboard(opcions = null) {
    this.updateNavigation('dashboard');
    return opcions ? this.onDashboard(this.content, opcions) : this.onDashboard(this.content);
  }

  showAgreements(opcions = null) {
    this.updateNavigation('acords');
    return opcions ? this.onListAgreements(this.content, opcions) : this.onListAgreements(this.content);
  }

  updateNavigation(activeView) {
    const dashboardActive = activeView === 'dashboard';
    this.dashboardButton?.classList.toggle('sbid-powertoys-button--primary', dashboardActive);
    this.dashboardButton?.classList.toggle('sbid-powertoys-button--outline-primary', !dashboardActive);
    this.dashboardButton?.setAttribute('aria-pressed', String(dashboardActive));
    this.agreementsButton?.classList.toggle('sbid-powertoys-button--secondary', !dashboardActive);
    this.agreementsButton?.classList.toggle('sbid-powertoys-button--outline-secondary', dashboardActive);
    this.agreementsButton?.setAttribute('aria-pressed', String(!dashboardActive));
  }

  closeOverlay() {
    if (this.overlay && !this.overlay.hidden) {
      this.onDesaNavegacio?.();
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
      this.memoriaCau?.esborraTot?.();
      this.estatNavegacio?.esborra?.();
    } else {
      this.openButton.removeAttribute('title');
    }
  }

  keepFocusInOverlay(event) {
    const focusableElements = [...this.overlay.querySelectorAll(
      'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
    )].filter((element) => !element.hidden
      && !element.closest('[hidden]')
      && element.getAttribute('aria-hidden') !== 'true');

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
