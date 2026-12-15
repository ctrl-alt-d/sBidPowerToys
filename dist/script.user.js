// ==UserScript==
// @name         sBid PowerToys
// @namespace    https://github.com/ctrl-alt-d/sBidPowerToys
// @version      0.3.1
// @description  Millores d'interfície per a la plataforma sBid
// @author       ctrl-alt-d
// @license      MIT
// @match        https://www.empresaiformacio.org/sBid*
// @grant        none
// @run-at       document-idle
// @noframes
// ==/UserScript==

(()=>{var $=class{constructor({debug:e=!1}={}){this.debug=e}info(e,t){this.debug&&console.info("[sBid PowerToys]",e,t??"")}error(e,t){console.error("[sBid PowerToys]",e,t??"")}};var D=class{constructor({document:e,onDashboard:t=()=>{},onListAgreements:s=()=>{}}={}){this.document=e,this.onDashboard=t,this.onListAgreements=s,this.content=null,this.root=null,this.overlay=null,this.openButton=null,this.dashboardButton=null,this.agreementsButton=null,this.closeButton=null}render(){!this.document?.body||this.root||(this.root=this.document.createElement("div"),this.root.className="sbid-powertoys-options",this.root.innerHTML=`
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
           navegador; cal for\xE7ar-ho perqu\xE8 els botons amb hidden s'amaguin. */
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

        /* Cap\xE7alera clicable per ordenar una taula. */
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

        /* Amplades fixes perqu\xE8 les taules de tots els grups quedin alineades. */
        .sbid-powertoys-dashboard__taula .sbid-powertoys-table {
          table-layout: fixed;
        }

        .sbid-powertoys-dashboard__taula th:nth-child(1) { width: 20%; }
        .sbid-powertoys-dashboard__taula th:nth-child(2) { width: 30%; }
        .sbid-powertoys-dashboard__taula th:nth-child(4) { width: 14%; }

        /* Un bloc per acord: dates, estat (si no \xE9s en curs) i els seus informes. */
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

        /* Targeta d'hores: progr\xE9s, xifres pendents i dades curriculars. */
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

        /* El curs i l'estat s\xF3n curts: no s'han de partir en dues l\xEDnies. */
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

        /* Agenda: calendari f\xEDsic dins la fitxa del quadern. */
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

          /* La cap\xE7alera es converteix en la fila de botons d'ordenaci\xF3. */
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
    `,this.overlay=this.document.createElement("div"),this.overlay.id="sbid-powertoys-options-overlay",this.overlay.className="sbid-powertoys-options__overlay",this.overlay.hidden=!0,this.overlay.innerHTML=`
      <main class="sbid-powertoys-options__dialog" role="dialog" aria-modal="true" aria-labelledby="sbid-powertoys-options-title">
        <div class="sbid-powertoys-options__panel">
          <header class="sbid-powertoys-options__header">
            <h2 class="sbid-powertoys-options__title" id="sbid-powertoys-options-title">sBidPowerToys</h2>
            <nav class="sbid-powertoys-options__menu" aria-label="Opcions de sBidPowerToys">
              <button class="sbid-powertoys-options__menu-button sbid-powertoys-button sbid-powertoys-button--primary" data-action="dashboard" type="button" aria-pressed="true">Dashboard</button>
              <button class="sbid-powertoys-options__menu-button sbid-powertoys-button sbid-powertoys-button--outline-secondary" data-action="acords" type="button" aria-pressed="false">Veure acords</button>
            </nav>
            <button class="sbid-powertoys-options__close" type="button" aria-label="Tancar sBidPowerToys"><span aria-hidden="true">\xD7</span></button>
          </header>
          <div class="sbid-powertoys-options__content"></div>
        </div>
      </main>
    `,this.document.body.append(this.root,this.overlay),this.openButton=this.root.querySelector(".sbid-powertoys-options__button"),this.dashboardButton=this.overlay.querySelector('[data-action="dashboard"]'),this.agreementsButton=this.overlay.querySelector('[data-action="acords"]'),this.closeButton=this.overlay.querySelector(".sbid-powertoys-options__close"),this.content=this.overlay.querySelector(".sbid-powertoys-options__content"),this.updateButtonAvailability(),this.openButton.addEventListener("click",()=>this.openOverlay()),this.dashboardButton.addEventListener("click",()=>this.showDashboard()),this.agreementsButton.addEventListener("click",()=>this.showAgreements()),this.closeButton.addEventListener("click",()=>this.closeOverlay()),this.overlay.addEventListener("click",e=>{e.target===this.overlay&&this.closeOverlay()}),this.document.addEventListener("keydown",e=>{e.key==="Escape"?this.closeOverlay():e.key==="Tab"&&!this.overlay.hidden&&this.keepFocusInOverlay(e)}))}openOverlay(){this.updateButtonAvailability(),!(!this.overlay||this.openButton.disabled)&&(this.overlay.hidden=!1,this.openButton.setAttribute("aria-expanded","true"),this.showDashboard(),this.dashboardButton.focus())}showDashboard(){return this.updateNavigation("dashboard"),this.onDashboard(this.content)}showAgreements(){return this.updateNavigation("acords"),this.onListAgreements(this.content)}updateNavigation(e){let t=e==="dashboard";this.dashboardButton?.classList.toggle("sbid-powertoys-button--primary",t),this.dashboardButton?.classList.toggle("sbid-powertoys-button--outline-primary",!t),this.dashboardButton?.setAttribute("aria-pressed",String(t)),this.agreementsButton?.classList.toggle("sbid-powertoys-button--secondary",!t),this.agreementsButton?.classList.toggle("sbid-powertoys-button--outline-secondary",t),this.agreementsButton?.setAttribute("aria-pressed",String(!t))}closeOverlay(){this.overlay&&!this.overlay.hidden&&(this.overlay.hidden=!0,this.openButton.setAttribute("aria-expanded","false"),this.openButton.focus())}updateButtonAvailability(){if(!this.openButton)return;let e=!!this.document.getElementById("loginForm");this.openButton.disabled=e,e?this.openButton.title="Inicia sessi\xF3 per activar sBidPowerToys":this.openButton.removeAttribute("title")}keepFocusInOverlay(e){let t=[...this.overlay.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])')].filter(r=>r.getAttribute("aria-hidden")!=="true");if(t.length===0){e.preventDefault();return}let s=t[0],o=t.at(-1),i=this.document.activeElement;(!this.overlay.contains(i)||e.shiftKey&&i===s||!e.shiftKey&&i===o)&&(e.preventDefault(),(e.shiftKey?o:s).focus())}};var G="https://www.empresaiformacio.org/sBid/modules/GestioFuncioConveni",U=`${G}?moduleaction=show&clearBackStack=true`,k=class{constructor({document:e,timeoutMs:t=3e4}={}){this.document=e,this.timeoutMs=t,this.consultaEnCurs=null}acordsActualsIAdjacents(){return this.consultaEnCurs||(this.consultaEnCurs=this.consulta().finally(()=>{this.consultaEnCurs=null})),this.consultaEnCurs}async consulta(){if(!this.document?.body)throw new Error("Cal un document de sBid carregat per consultar acords.");let e=this.document.createElement("iframe");e.hidden=!0,e.title="Consulta interna d\u2019acords";try{await this.navega(e,()=>{e.src=U,this.document.body.append(e)});let t=this.cursosAConsultar(e.contentDocument),s=[];for(let[o,i]of t.entries()){o>0&&await this.navega(e,()=>{e.src=U}),await this.enviaCerca(e,1,i);let r=this.nombrePagines(e.contentDocument);s.push(...this.extreuAcords(e.contentDocument,i));for(let a=2;a<=r;a+=1)await this.enviaCerca(e,a),s.push(...this.extreuAcords(e.contentDocument,i))}return s}finally{e.remove()}}navega(e,t){return new Promise((s,o)=>{let i=this.document.defaultView,r=l=>{i.clearTimeout(d),e.removeEventListener("load",a),e.removeEventListener("error",n),l?o(l):s()},a=()=>{try{this.formulari(e.contentDocument),r()}catch(l){r(l)}},n=()=>r(new Error("No s\u2019ha pogut carregar la p\xE0gina d\u2019acords.")),d=i.setTimeout(()=>{r(new Error("sBid no ha respost a la cerca d\u2019acords."))},this.timeoutMs);e.addEventListener("load",a),e.addEventListener("error",n);try{t()}catch(l){r(l)}})}formulari(e){let t=e?.querySelector("form#workingForm");if(!t)throw new Error("No s\u2019ha trobat el formulari d\u2019acords. Comprova la sessi\xF3 de sBid.");return t}selectorCurs(e){let t=this.formulari(e).querySelector('select[name="curs"]');if(!t)throw new Error("No s\u2019ha trobat el selector de curs.");return t}cursosAConsultar(e){let t=this.selectorCurs(e),s=t.value;if(!/^\d+$/.test(s)||!Number.isSafeInteger(Number(s)))throw new Error("No s\u2019ha pogut determinar el curs actual dels acords.");let o=Array.from(t.options);return[Number(s),Number(s)-1,Number(s)+1].map(i=>o.find(r=>r.value===String(i))).filter(Boolean).map(i=>i.text.trim())}enviaCerca(e,t,s=null){return this.navega(e,()=>{let o=this.formulari(e.contentDocument),i=o.querySelector('[name="moduleaction"]'),r=o.querySelector("#query_page");if(!i||!r)throw new Error("El formulari d\u2019acords no cont\xE9 els camps de cerca i paginaci\xF3.");if(o.action=G,o.method="post",o.target="_self",i.value="consultaConveni",r.value=t===1?"":String(t),s!==null){let a=this.selectorCurs(e.contentDocument),n=Array.from(a.options).find(d=>d.text.trim()===s);if(!n?.value)throw new Error(`No s\u2019ha trobat el curs ${s} al formulari d\u2019acords.`);a.value=n.value,typeof e.contentWindow.canviarCurs=="function"&&e.contentWindow.canviarCurs()}e.contentWindow.HTMLFormElement.prototype.submit.call(o)})}nombrePagines(e){let t=Array.from(e.querySelectorAll("[onclick], [href]")).flatMap(i=>[i.getAttribute("onclick"),i.getAttribute("href")]),s=[e.documentElement.outerHTML,...t].join(" "),o=Array.from(s.matchAll(/novaPag\(\s*(\d+)\s*\)/g),i=>Number(i[1]));return Math.max(1,...o)}extreuAcords(e,t=""){let s=e.querySelector("tbody")?.rows??[];return Array.from(s).filter(o=>o.cells.length>=9).map(o=>{let i=Array.from(o.cells),r=i.map(l=>l.textContent.replace(/\s+/g," ").trim()),a=Array.from(i[8].querySelectorAll("*")).flatMap(l=>Array.from(l.attributes,p=>p.value)).join(" "),n=a.match(/doVeureConveni\(\s*['"]([^'"]*)['"]\s*,\s*['"]([^'"]*)['"]\s*,\s*['"]([^'"]*)['"]\s*\)/),d=a.match(/doVeureQuadern(?:VET)?\(\s*['"]([^'"]*)['"]/);return{codi:r[0],curs:t,estudi:r[1],tipus:r[2],estat:r[3],data_inici:r[4],data_fi:r[5],alumne:r[6],responsabilitat_ss:r[7],codi_provisional:n?n[2].trim():null,programa:n?n[3].trim():null,quadern_id:d?d[1].trim():null}})}};var N=class{constructor({document:e,datasource:t,detallQuadern:s,logger:o}={}){this.document=e,this.datasource=t,this.detallQuadern=s,this.logger=o,this.root=null,this.carregant=!1,this.columnes=[["codi","Codi"],["curs","Curs"],["estudi","Estudi"],["tipus","Tipus"],["estat","Estat"],["data_inici","Data d\u2019inici"],["data_fi","Data de fi"],["alumne","Alumne"],["responsabilitat_ss","Responsabilitat SS"],["codi_provisional","Codi provisional"],["programa","Programa"],["quadern_id","ID del quadern"]]}render(e){return this.detallQuadern?.desmunta(),this.root||(this.root=this.document.createElement("section"),this.root.className="sbid-powertoys-acords",this.root.setAttribute("aria-label","Llista d\u2019acords"),this.root.innerHTML=`
        <h3>Acords</h3>
        <p class="sbid-powertoys-acords__intro">Clica l\u2019ID del quadern per consultar-ne les dades.</p>
        <button class="sbid-powertoys-button sbid-powertoys-button--primary" type="button">Actualitza els acords</button>
        <p class="sbid-powertoys-status" role="status" aria-live="polite"></p>
        <p class="sbid-powertoys-acords__error sbid-powertoys-error" role="alert"></p>
        <div class="sbid-powertoys-acords__resultats sbid-powertoys-table-region" role="region" aria-label="Resultats dels acords"></div>
      `,this.refreshButton=this.root.querySelector("button"),this.status=this.root.querySelector('[role="status"]'),this.error=this.root.querySelector('[role="alert"]'),this.results=this.root.querySelector(".sbid-powertoys-acords__resultats"),this.refreshButton.addEventListener("click",()=>this.carrega())),this.root.parentElement!==e&&e.replaceChildren(this.root),this.carrega()}async carrega(){if(!this.carregant){this.carregant=!0,this.refreshButton.disabled=!0,this.results.setAttribute("aria-busy","true"),this.results.removeAttribute("tabindex"),this.results.replaceChildren(),this.error.textContent="",this.status.textContent="Carregant els acords del curs actual i dels cursos adjacents\u2026";try{let e=await this.datasource.acordsActualsIAdjacents();e.length===0?this.status.textContent="No s\u2019ha trobat cap acord.":(this.mostraAcords(e),this.status.textContent=e.length===1?"1 acord carregat.":`${e.length} acords carregats.`)}catch(e){this.status.textContent="",this.error.textContent=`No s\u2019han pogut carregar els acords. ${e?.message||"Comprova la connexi\xF3 i la sessi\xF3 de sBid."} Pots tornar-ho a intentar amb \xABActualitza els acords\xBB.`,this.logger?.error("Error en carregar la llista d\u2019acords",e)}finally{this.carregant=!1,this.refreshButton.disabled=!1,this.results.setAttribute("aria-busy","false")}}}mostraAcords(e){let t=this.document.createElement("table");t.className="sbid-powertoys-table";let s=t.createCaption();s.className="sbid-powertoys-table__caption",s.textContent="Acords del curs actual i dels cursos adjacents disponibles";let o=t.createTHead().insertRow();for(let[,r]of this.columnes){let a=this.document.createElement("th");a.scope="col",a.textContent=r,o.append(a)}let i=t.createTBody();for(let r of e){let a=i.insertRow();for(let[n]of this.columnes){let d=a.insertCell();if(d.textContent=r[n]??"\u2014",n==="quadern_id"&&this.detallQuadern){let l=String(r.quadern_id??"").trim();if(/^\d+$/.test(l)&&!/^0+$/.test(l)){let p=this.document.createElement("button");p.type="button",p.className="sbid-powertoys-acords__quadern sbid-powertoys-button sbid-powertoys-button--link",p.textContent=l,p.setAttribute("aria-label",`Veure el quadern ${l}`),p.addEventListener("click",()=>{let c=this.root.parentElement;this.detallQuadern.render(c,r,()=>{this.detallQuadern.desmunta(),c.replaceChildren(this.root),p.focus()})}),d.replaceChildren(p)}else d.title="Aquest acord no t\xE9 cap quadern disponible."}}}this.results.replaceChildren(t),this.results.tabIndex=0}};var W="https://www.empresaiformacio.org/sBid/modules/QuadernManagement",M=class{constructor({document:e,fetch:t=e?.defaultView?.fetch?.bind(e.defaultView),timeoutMs:s=3e4}={}){this.document=e,this.fetch=t,this.timeoutMs=s}async consultaQuadern(e,t=null){e=this.identificador(e,"quadern_id"),t=t===null?this.programaDelQuadern(e):this.identificador(t,"programa");let s=this.document?.defaultView;if(!s||typeof this.fetch!="function")throw new Error("Cal un document de sBid carregat i fetch per consultar un quadern.");let o=new URL(W);o.searchParams.set("moduleaction","showQuadern"),o.searchParams.set("quadernId",e),t!==null&&o.searchParams.set("newSystem",t);let i=new s.AbortController,r=s.setTimeout(()=>i.abort(),this.timeoutMs);try{let a=await this.fetch(o.href,{credentials:"same-origin",signal:i.signal});if(!a.ok)throw new Error(`sBid ha retornat HTTP ${a.status} en consultar el quadern.`);let n=await a.text(),d=new s.DOMParser().parseFromString(n,"text/html");try{return this.extreuQuadern(d,e,t)}catch(l){if(t!==null)throw l;let p=l?.message??String(l);throw new Error(`${p} Si cal el programa, indica'l com a segon argument (newSystem, no el curs).`,{cause:l})}}catch(a){if(i.signal.aborted)throw new Error(`sBid no ha respost a la consulta del quadern ${e}.`,{cause:a});let n=a?.message??String(a);throw new Error(`No s'ha pogut consultar quadernId=${e}: ${n}`,{cause:a})}finally{s.clearTimeout(r)}}identificador(e,t){if(typeof e=="number"&&!Number.isSafeInteger(e))throw new Error(`${t} ha de ser un enter positiu segur o una cadena de d\xEDgits.`);let s=String(e).trim();if(!/^\d+$/.test(s)||/^0+$/.test(s))throw new Error(`${t} ha de ser un enter positiu.`);return s}programaDelQuadern(e){let t=this.document?.querySelectorAll("[onclick], [href], script")??[];for(let s of t){let o=[s.getAttribute("onclick"),s.getAttribute("href")];s.tagName==="SCRIPT"&&o.push(s.textContent);for(let i of o)for(let r of(i??"").matchAll(/\bdoVeureQuadern\(\s*['"](\d+)['"]\s*,\s*['"](\d+)['"]/g))if(r[1]===e)return this.identificador(r[2],"programa")}return null}text(e){return e?e.nodeType===3?e.textContent.replace(/\s+/g," ").trim():[1,9,11].includes(e.nodeType)?Array.from(e.childNodes,t=>this.text(t)).join(" ").replace(/\s+/g," ").trim():"":""}camps(e){let t=[];for(let s of e?.querySelectorAll("label")??[]){let o=s.nextElementSibling,r=(o?.matches(".form-control-static, .form-control-plaintext")?o:o?.querySelector(".form-control-static, .form-control-plaintext"))??o;r&&t.push([this.text(s).replace(/:+$/,""),this.text(r)])}return Object.fromEntries(t)}hores(e){let t=/^([+-]?\d+(?:[.,]\d+)?)\s*(?:h\s*(\d+)\s*min)?\s*h?$/i.exec((e??"").trim());if(!t)return null;let s=Number(t[1].replace(",","."));return Number.isFinite(s)?s+(t[2]===void 0?0:Number(t[2])/60):null}comptadorsHores(e){let t=new Map(Array.from(e?.querySelectorAll("label")??[],s=>[this.text(s).replace(/:+$/,"").trim(),this.text(s.nextElementSibling)]));return Object.fromEntries([["hores_informades","Hores informades"],["hores_validades","Hores validades"],["hores_restants_per_informar","Hores restants per informar"],["hores_restants_per_validar","Hores restants per validar"]].map(([s,o])=>[s,this.hores(t.get(o))]))}extreuQuadern(e,t,s=null){t=this.identificador(t,"quadern_id");let o=Array.from(e.querySelectorAll("script")).flatMap(c=>Array.from(c.textContent.matchAll(/\bvar\s+quadern\s*=\s*(\d+)\s*;/g),u=>u[1])),i=e.cloneNode(!0);i.querySelectorAll("script, style, noscript, .modal").forEach(c=>c.remove());let r=i.querySelector('form#workingForm[action*="QuadernManagement"]');if(!r){let c=[...new Set(Array.from(i.querySelectorAll(".alert-danger"),m=>this.text(m)).filter(Boolean))],u=c.length?`sBid ha retornat: ${c.join("; ")}`:"No s'ha rebut la fitxa del quadern.";throw new Error(`${u} S'ha consultat quadernId=${t}. Cal l'ID intern del quadern (columna QUADERN de llista acords), no el codi de l'acord (columna CODI). Comprova tamb\xE9 la sessi\xF3 de sBid.`)}if(o.some(c=>c!==t))throw new Error("La resposta correspon a un altre quadern.");let a=i.querySelector('input[name="cod_alumne_pk"]')?.getAttribute("value")??null,n=new Map(Array.from(i.querySelectorAll(".tab-pane"),c=>[c.id,c]));r.querySelectorAll(".tab-pane").forEach(c=>c.remove());let d=this.camps(r);if(!["Estat Quadern","Alumne/a","Estudi"].every(c=>d[c]))throw new Error("La resposta no cont\xE9 les dades principals del quadern.");let l=[],p="";for(let c of n.get("conveniTab")?.querySelectorAll(".label-info, tr")??[]){if(c.matches(".label-info")&&/^\d{4}\/\d{4}$/.test(this.text(c))&&(p=this.text(c)),c.tagName!=="TR")continue;let u=Object.fromEntries(Array.from(c.cells).filter(h=>h.tagName==="TD").map(h=>[h.getAttribute("data-title"),h]));if(!["DOCUMENT","DATES","ESTAT","REALS/ESTIMADES"].every(h=>u[h]))continue;let m=this.text(u["REALS/ESTIMADES"]).split("/");l.push({curs:p,document:this.text(u.DOCUMENT.querySelector("a")??u.DOCUMENT),dates:this.text(u.DATES),estat:this.text(u.ESTAT),dades_reals:m.length<=2?this.hores(m[0]):null,dades_estimades:m.length===2?this.hores(m[1]):null,accions:Array.from(u.ACCIONS?.querySelectorAll("button, a")??[],h=>this.text(h)).filter(Boolean)})}return{quadern_id:t,programa:s,alumne_id:a,dades:d,acords:l,...this.comptadorsHores(n.get("conveniTab")),qualificacio:this.camps(n.get("qualificacioTab")),resolucions:this.text(n.get("resolucioTab")),reconeixements:this.text(n.get("reconocimientoTab"))}}};function A(){let f=new Date,e=String(f.getMonth()+1).padStart(2,"0"),t=String(f.getDate()).padStart(2,"0");return`${f.getFullYear()}-${e}-${t}`}function E(f){let e=/^(\d{4})-(\d{2})-(\d{2})$/.exec(String(f??""));if(!e)return String(f??"\u2014");let[,t,s,o]=e;return`${o}/${s}/${t}`}var K="https://www.empresaiformacio.org/sBid/modules/Agenda",T=class{constructor({document:e,fetch:t=e?.defaultView?.fetch?.bind(e.defaultView),timeoutMs:s=3e4,limitMesos:o=12}={}){this.document=e,this.fetch=t,this.timeoutMs=s,this.limitMesos=o}async ultimDiaMarcat(e){return this.recorreMesosEndarrere(e,this.mesActual())}async resumDies(e,{des:t=null,fins:s=null,mesosOmesos:o=new Set}={}){let i=A(),r=m=>/^\d{4}-\d{2}-\d{2}$/.test(m??"")?m.slice(0,7).replace("-",""):null,a=r(t),n=r(s),d=this.mesActual();n&&n<d&&(d=n);let l=null,p=0,c=!1,u=0;for(;e&&u<this.limitMesos&&(!a||d>=a);){if(o.has(d))l||(c=!0);else{let{dies:m}=await this.consultaMes(e,d);if(c||(l??=this.maximInfo(m)),p+=m.filter(h=>h.estat==="tasques"&&h.data<i).length,!a&&!m.some(h=>h.estat==="tasques"||h.estat==="info"))break}u+=1,d=this.mesAnterior(d)}return{ultim:l,ultimDesconegut:c,noInformats:p}}async recorreMesosEndarrere(e,t){let s=t,o=0;for(;e&&o<this.limitMesos;){let i=await this.consultaMes(e,s);o+=1;let r=this.maximInfo(i.dies);if(r)return r;s=this.mesAnterior(s)}return null}async consultaMes(e,t){e=this.entitat(e),t=this.mesValid(t);let s=this.document?.defaultView;if(!s||typeof this.fetch!="function")throw new Error("Cal un document de sBid carregat i fetch per consultar l\u2019agenda.");let o=`${t}01000000`,i=new s.AbortController,r=s.setTimeout(()=>i.abort(),this.timeoutMs);try{let a=await this.fetch(K,{method:"POST",credentials:"same-origin",headers:{"Content-Type":"application/x-www-form-urlencoded"},body:`moduleaction=diesMarcatsMesAjaxAlumne&entityAlumne=${e}&dia=${o}`,signal:i.signal});if(!a.ok)throw new Error(`sBid ha retornat HTTP ${a.status} en consultar el mes ${t}.`);let n=await a.text();if(/<head/i.test(n))throw new Error("La sessi\xF3 de sBid ha caducat.");let d=this.diesDeResposta(n,t);if(!d.length&&n.replace(/\s/g,""))throw new Error(`Resposta inesperada en consultar el mes ${t}: ${n.trim().slice(0,120)}`);return d.sort((l,p)=>l.dia-p.dia),{mes:t,dies:d,resum:this.comptaResum(d)}}catch(a){if(i.signal.aborted)throw new Error(`sBid no ha respost a la consulta del mes ${t}.`,{cause:a});let n=a?.message??String(a);throw new Error(`No s\u2019ha pogut consultar el mes ${t}: ${n}`,{cause:a})}finally{s.clearTimeout(r)}}entitat(e){let t=String(e??"").trim();if(!/^\d+$/.test(t)||/^0+$/.test(t))throw new Error("entity_alumne ha de ser una cadena de d\xEDgits.");return t}mesValid(e){let t=String(e??"").trim(),s=Number(t.slice(4,6));if(!/^\d{6}$/.test(t)||s<1||s>12)throw new Error("mes ha de tenir el format YYYYMM amb un mes entre 01 i 12.");return t}mesAnterior(e){e=this.mesValid(e);let t=Number(e.slice(0,4)),s=Number(e.slice(4,6));return s===1?`${t-1}12`:`${t}${String(s-1).padStart(2,"0")}`}mesSeguent(e){e=this.mesValid(e);let t=Number(e.slice(0,4)),s=Number(e.slice(4,6));return s===12?`${t+1}01`:`${t}${String(s+1).padStart(2,"0")}`}mesActual(){let e=new Date;return`${e.getFullYear()}${String(e.getMonth()+1).padStart(2,"0")}`}diesDeResposta(e,t){let s=new Map,o=new Date(Number(t.slice(0,4)),Number(t.slice(4,6)),0).getDate();for(let i of String(e).replace(/\s/g,"").split(",").filter(Boolean)){let r=/^(\d+)-(AgCell\w+)$/.exec(i);if(!r)continue;let a=Number(r[1]);if(!Number.isInteger(a)||a<1||a>o)continue;let n=r[2];(!s.get(a)||n==="AgCellSelected")&&s.set(a,this.diaDeClasse(a,n,t))}return[...s.values()]}diaDeClasse(e,t,s){return{data:this.dataIso(s,e),dia:e,estat:this.estatCel(t),classe:t}}comptaResum(e){let t={marcat:0,tasques:0,festa:0,info:0,baixa:0,buit:0};for(let s of e)t[s.estat]+=1;return t}dataIso(e,t){return/^\d{6}$/.test(e??"")?`${e.slice(0,4)}-${e.slice(4,6)}-${String(t).padStart(2,"0")}`:null}estatCel(e){return e.includes("AgCellSelected")?"marcat":e.includes("AgCellData")?"tasques":e.includes("AgCellFesta")?"festa":e.includes("AgCellInfo")?"info":e.includes("AgCellBaixa")?"baixa":"buit"}maximInfo(e){let t=e.filter(s=>s.estat==="info");return t.length?t[t.length-1].data:null}};var J="https://www.empresaiformacio.org/sBid/modules/Tasques";var B=class{constructor({document:e,fetch:t=e?.defaultView?.fetch?.bind(e.defaultView),timeoutMs:s=3e4}={}){this.document=e,this.fetch=t,this.timeoutMs=s,this.consultaEnCurs=null}informesPeriodics(){return this.consultaEnCurs||(this.consultaEnCurs=this.consulta().finally(()=>{this.consultaEnCurs=null})),this.consultaEnCurs}async consulta(){if(!this.document?.defaultView||typeof this.fetch!="function")throw new Error("Cal un document de sBid carregat i fetch per consultar els informes peri\xF2dics.");await this.envia({moduleaction:"show",avuiAnyMes:"",diaMarcat:"",notificacioTascaPk:"",cod_centre_treball_pk:"",tipusTasques:"",data_desde:"",data_fins:"",estat:"P",professor:""},"el m\xF2dul de tasques");let e=await this.envia({moduleaction:"search",qid:"",tipusTasques:"1",data_desde:"",data_fins:"",estat:"",professor:""},"la p\xE0gina 1"),t=this.extreuInformes(e),s=this.nombrePagines(e);for(let o=2;o<=s;o+=1){let i=this.campsPaginacio(e);e=await this.envia({...i,moduleaction:"search",page:String(o)},`la p\xE0gina ${o}`),t.push(...this.extreuInformes(e))}return t}async envia(e,t){let s=this.document.defaultView,o=new s.AbortController,i=s.setTimeout(()=>o.abort(),this.timeoutMs);try{let r=await this.fetch(J,{method:"POST",credentials:"same-origin",headers:{"Content-Type":"application/x-www-form-urlencoded"},body:new s.URLSearchParams(e).toString(),signal:o.signal});if(!r.ok)throw new Error(`sBid ha retornat HTTP ${r.status}.`);let a=new s.DOMParser().parseFromString(await r.text(),"text/html");return this.comprova(a),a}catch(r){if(o.signal.aborted)throw new Error(`sBid no ha respost en consultar ${t} dels informes peri\xF2dics.`,{cause:r});let a=r?.message??String(r);throw new Error(`No s'ha pogut consultar ${t} dels informes peri\xF2dics: ${a}`,{cause:r})}finally{s.clearTimeout(i)}}comprova(e){if(e.querySelector("#loginForm"))throw new Error("La sessi\xF3 de sBid ha caducat.");if(!e.querySelector('form#workingForm[action*="Tasques"]')){let t=[...new Set(Array.from(e.querySelectorAll(".alert-danger"),s=>this.text(s)).filter(Boolean))];throw new Error(t.length?`sBid ha retornat: ${t.join("; ")}`:"No s'ha rebut la p\xE0gina de tasques.")}}text(e){return(e?.textContent??"").replace(/\s+/g," ").trim()}campsPaginacio(e){let t={};for(let s of e.querySelectorAll('form#workingForm input[type="hidden"][name]'))t[s.getAttribute("name")]=s.getAttribute("value")??"";return t}nombrePagines(e){let t=1;for(let s of e.querySelectorAll(".pagination a[href]")){let o=/novaPag\((\d+)\)/.exec(s.getAttribute("href"));o&&(t=Math.max(t,Number(o[1])))}return t}dataIso(e){let t=/^(\d{2})\/(\d{2})\/(\d{4})$/.exec(e);if(!t)return null;let[,s,o,i]=t,r=new Date(Number(i),Number(o)-1,Number(s));return r.getMonth()===Number(o)-1&&r.getDate()===Number(s)?`${i}-${o}-${s}`:null}estat(e){return/^realitzad/i.test(e)?"realitzat":/^pendent/i.test(e)?"pendent":"desconegut"}extreuInformes(e){let t=[];for(let s of e.querySelectorAll("tr")){let o=Object.fromEntries(Array.from(s.cells).filter(d=>d.tagName==="TD").map(d=>[d.getAttribute("data-title"),d]));if(!o.DATA||!o.ESTAT)continue;let i=Array.from(o.ACCIONS?.querySelectorAll("*")??[]).flatMap(d=>Array.from(d.attributes,l=>l.value)).join(" "),r=this.dataIso(this.text(o.DATA)),a=Object.entries(o).find(([d])=>/^DESCRIP/i.test(d??""))?.[1],n=this.text(o.ESTAT);t.push({data:r,mes:r?r.slice(0,7).replace("-",""):null,descripcio:this.text(a),estat:this.estat(n),text:n,codi_acord:/[?&]codi_conveni=(\d+)/.exec(i)?.[1]??null,valoracio_id:/[?&]conveni_valoracio_pk=(\d+)/.exec(i)?.[1]??null})}return t}};var C=class{constructor({document:e}={}){this.document=e,this.format=new Intl.NumberFormat("ca",{maximumFractionDigits:2})}formatHores(e){return Number.isFinite(e)?`${this.format.format(e)} h`:"\u2014"}totalHores(e){let{hores_informades:t,hores_restants_per_informar:s}=e;return!Number.isFinite(t)||!Number.isFinite(s)?null:t+s}progres(e){let{hores_informades:t,hores_restants_per_informar:s}=e,o=this.totalHores(e);return o===null||t<0||s<0||o<=0?null:t/o}marcaAlerta(e,t){let s=e.querySelector('[data-xifra="validar"]');if(!s)return;s.classList.add("sbid-powertoys-hores__xifra--alerta");let o=s.querySelector('[role="img"]');o||(o=this.document.createElement("span"),o.setAttribute("role","img"),o.textContent="\u26A0\uFE0F",s.querySelector("dd").append(" ",o)),o.setAttribute("aria-label",t),o.title=t}render(e,{ambValidades:t=!1}={}){let s=this.document.createElement("div");s.className="sbid-powertoys-hores";let{hores_informades:o,hores_restants_per_informar:i}=e,r=this.totalHores(e),a=this.progres(e),n=this.document.createElement("p");n.className="sbid-powertoys-hores__cap";let d=this.document.createElement("strong");d.className="sbid-powertoys-hores__informades",d.textContent=this.formatHores(o);let l=this.document.createElement("span");if(l.className="sbid-powertoys-hores__total",l.textContent=`de ${this.formatHores(r)} informades`,n.append(d," ",l),a!==null){let u=this.document.createElement("span");u.className="sbid-powertoys-hores__percentatge",u.textContent=`${this.format.format(100*a)}%`,n.append(u)}if(s.append(n),a!==null){let u=this.document.createElement("div");u.className="sbid-powertoys-progress",u.setAttribute("role","progressbar"),u.setAttribute("aria-valuemin","0"),u.setAttribute("aria-valuemax",String(r)),u.setAttribute("aria-valuenow",String(o)),u.setAttribute("aria-label",`Hores informades \xB7 ${e.dades["Alumne/a"]} \xB7 Quadern ${e.quadern_id}`),u.setAttribute("aria-valuetext",`${this.format.format(o)} de ${this.format.format(r)} h informades; ${this.format.format(i)} h pendents`);let m=this.document.createElement("div");m.className="sbid-powertoys-progress__bar",m.style.width=`${100*a}%`,u.append(m),s.append(u)}let p=this.document.createElement("dl");p.className="sbid-powertoys-hores__xifres";for(let[u,m,h]of[["informar","Falten per informar",i],["validar","Pendents de validar",e.hores_restants_per_validar],...t?[["validades","Validades",e.hores_validades]]:[]]){let g=this.document.createElement("div");g.className="sbid-powertoys-hores__xifra",g.dataset.xifra=u;let b=this.document.createElement("dt");b.textContent=m;let x=this.document.createElement("dd");x.textContent=this.formatHores(h),g.append(b,x),p.append(g)}s.append(p);let c=this.document.createElement("dl");c.className="sbid-powertoys-hores__detall";for(let[u,m,h]of[["curriculars","Curriculars",e.dades["Hores curriculars de l'estada a l'empresa"]],["exempcio","Exempci\xF3",e.dades.Exempci\u00F3]]){let g=this.document.createElement("div");g.dataset.detall=u;let b=this.document.createElement("dt");b.textContent=m;let x=this.document.createElement("dd");x.textContent=String(h??"").trim()||"\u2014",g.append(b,x),c.append(g)}return s.append(c),s}};var X=new Set(["Alumne/a","Estudi","Estat Quadern","Hores curriculars de l'estada a l'empresa","Exempci\xF3"]),I=class{constructor({document:e,datasource:t,agendaCalendari:s=null,blocHores:o,logger:i}={}){this.document=e,this.datasource=t,this.agendaCalendari=s,this.blocHores=o??new C({document:e}),this.logger=i,this.root=null,this.consulta=0}render(e,t,s,{textTorna:o="\u2190 Torna a la llista d\u2019acords",navegacio:i=null,enfoca:r="torna"}={}){this.desmunta(),this.acord=t,this.root=this.document.createElement("section"),this.root.className="sbid-powertoys-quadern",this.root.setAttribute("aria-label","Detall del quadern"),this.root.innerHTML=`
      <div class="sbid-powertoys-quadern__barra">
        <button class="sbid-powertoys-button sbid-powertoys-button--outline-secondary" type="button" data-action="torna">\u2190 Torna a la llista d\u2019acords</button>
        <div class="sbid-powertoys-quadern__navegacio" hidden>
          <button class="sbid-powertoys-button sbid-powertoys-button--outline-secondary" type="button" data-action="anterior" hidden></button>
          <button class="sbid-powertoys-button sbid-powertoys-button--outline-secondary" type="button" data-action="seguent" hidden></button>
        </div>
      </div>
      <header class="sbid-powertoys-quadern__capcalera">
        <h3></h3>
        <p class="sbid-powertoys-quadern__meta">
          <span class="sbid-powertoys-quadern__estat" hidden></span>
          <span class="sbid-powertoys-quadern__estudi"></span>
          <span class="sbid-powertoys-quadern__ref"></span>
        </p>
      </header>
      <p class="sbid-powertoys-status" role="status" aria-live="polite"></p>
      <p class="sbid-powertoys-quadern__error sbid-powertoys-error" role="alert"></p>
      <button class="sbid-powertoys-button sbid-powertoys-button--primary" type="button" data-action="reintenta" hidden disabled>Torna-ho a intentar</button>
      <div class="sbid-powertoys-quadern__contingut" aria-busy="true"></div>
    `;let a=`Quadern ${t.quadern_id}${t.codi?` \xB7 Acord ${t.codi}`:""}`;this.root.querySelector(".sbid-powertoys-quadern__ref").textContent=a,this.mostraCapcalera({"Alumne/a":t.dades?.["Alumne/a"]??t.alumne,Estudi:t.dades?.Estudi??t.estudi,"Estat Quadern":t.dades?.["Estat Quadern"]}),this.status=this.root.querySelector('[role="status"]'),this.error=this.root.querySelector('[role="alert"]'),this.content=this.root.querySelector(".sbid-powertoys-quadern__contingut"),this.retry=this.root.querySelector('[data-action="reintenta"]'),this.retry.addEventListener("click",()=>this.carrega());let n=this.root.querySelector('[data-action="torna"]');n.textContent=o,n.addEventListener("click",s);let d=this.root.querySelector(".sbid-powertoys-quadern__navegacio");for(let[p,c,u]of[["anterior","\u2190 ",""],["seguent",""," \u2192"]]){let m=i?.[p];if(!m)continue;let h=d.querySelector(`[data-action="${p}"]`);h.hidden=!1,h.textContent=`${c}${m.etiqueta}${u}`,h.setAttribute("aria-label",`${p==="anterior"?"Alumne anterior":"Alumne seg\xFCent"}: ${h.textContent}`),h.addEventListener("click",m.onClick),d.hidden=!1}return e.replaceChildren(this.root),(this.root.querySelector(`[data-action="${r}"]:not([hidden])`)??n).focus(),this.carrega()}desmunta(){this.consulta+=1,this.agendaCalendari?.desmunta(),this.carregant=!1,this.root?.remove(),this.root=null}async carrega(){if(!this.root||this.carregant)return;let e=++this.consulta;this.carregant=!0,this.content.replaceChildren(),this.content.setAttribute("aria-busy","true"),this.error.textContent="",this.document.activeElement===this.retry&&this.root.querySelector('[data-action="torna"]').focus(),this.retry.hidden=!0,this.retry.disabled=!0,this.status.textContent="Carregant les dades del quadern\u2026";try{let t=String(this.acord.programa??"").trim()||null,s=await this.datasource.consultaQuadern(this.acord.quadern_id,t);if(e!==this.consulta)return;this.mostraQuadern(s),this.status.textContent="Quadern carregat."}catch(t){if(e!==this.consulta)return;this.status.textContent="",this.error.textContent=`No s\u2019han pogut carregar les dades del quadern. ${t?.message||"Comprova la connexi\xF3 i la sessi\xF3 de sBid."}`,this.retry.hidden=!1,this.retry.disabled=!1,this.logger?.error("Error en carregar el quadern",t)}finally{e===this.consulta&&(this.carregant=!1,this.content.setAttribute("aria-busy","false"))}}mostraCapcalera(e){let t=o=>String(o??"").trim();this.root.querySelector("h3").textContent=t(e["Alumne/a"])||`Quadern ${this.acord.quadern_id}`,this.root.querySelector(".sbid-powertoys-quadern__estudi").textContent=t(e.Estudi);let s=this.root.querySelector(".sbid-powertoys-quadern__estat");s.textContent=t(e["Estat Quadern"]),s.hidden=!s.textContent,s.classList.toggle("sbid-powertoys-quadern__estat--pendent",s.textContent==="Pendent"),s.classList.toggle("sbid-powertoys-quadern__estat--qualificat",s.textContent==="Qualificat")}mostraQuadern(e){this.mostraCapcalera(e.dades);let t=this.document.createElement("div");t.className="sbid-powertoys-quadern__cos";let s=this.document.createElement("div");s.className="sbid-powertoys-quadern__principal",t.append(s),this.content.append(t);let o=this.document.createElement("section");o.className="sbid-powertoys-quadern__progres",o.append(this.titol("Hores"),this.blocHores.render(e,{ambValidades:!0})),s.append(o);let i=this.document.createElement("section");if(i.className="sbid-powertoys-quadern__acords",i.append(this.titol("Acords del quadern")),s.append(i),e.acords.length){let r=this.document.createElement("div");r.className="sbid-powertoys-quadern__taula sbid-powertoys-table-region",r.setAttribute("role","region"),r.setAttribute("aria-label","Acords de tots els cursos del quadern"),r.tabIndex=0;let a=this.document.createElement("table");a.className="sbid-powertoys-table";let n=a.createCaption();n.className="sbid-powertoys-table__caption",n.textContent=`${e.acords.length} acords \xB7 Tots els cursos disponibles`;let d=[["curs","Curs"],["document","Document"],["dates","Dates i incid\xE8ncies"],["estat","Estat"],["dades_reals","Hores reals"],["dades_estimades","Hores estimades"],["accions","Accions disponibles a sBid"]],l=a.createTHead().insertRow();for(let[,c]of d){let u=this.document.createElement("th");u.scope="col",u.textContent=c,l.append(u)}let p=a.createTBody();for(let c of e.acords){let u=p.insertRow(),m=String(c?.estat??"").trim();m==="En curs"&&u.classList.add("sbid-powertoys-quadern__acord--en-curs"),m==="Anul\xB7lat"&&u.classList.add("sbid-powertoys-quadern__acord--anullat");for(let[h]of d){if(h==="dades_reals"||h==="dades_estimades"){u.insertCell().textContent=this.blocHores.formatHores(c[h]);continue}u.insertCell().textContent=(h==="accions"?c.accions.join(" \xB7 "):c[h])||"\u2014"}}r.append(a),i.append(r)}else{let r=this.document.createElement("p");r.textContent="Aquest quadern no cont\xE9 cap acord.",i.append(r)}if(this.agendaCalendari&&e.alumne_id){let r=this.document.createElement("div");r.className="sbid-powertoys-quadern__lateral",t.append(r),this.agendaCalendari.render(r,{alumne_id:e.alumne_id,nom:e.dades["Alumne/a"]})}this.mostraCamps("Altres dades del quadern",Object.fromEntries(Object.entries(e.dades).filter(([r])=>!X.has(r)))),this.mostraCamps("Qualificaci\xF3",e.qualificacio);for(let[r,a]of[["resolucions","Resolucions"],["reconeixements","Reconeixements"]]){if(!e[r])continue;let n=this.document.createElement("p");n.className="sbid-powertoys-quadern__text",n.textContent=e[r],this.content.append(this.titol(a),n)}}titol(e){let t=this.document.createElement("h4");return t.className="sbid-powertoys-quadern__heading",t.textContent=e,t}mostraCamps(e,t){if(!Object.keys(t).length)return;let s=this.document.createElement("dl");s.className="sbid-powertoys-quadern__fields";for(let[o,i]of Object.entries(t)){let r=this.document.createElement("div");r.className="sbid-powertoys-quadern__field";let a=this.document.createElement("dt");a.className="sbid-powertoys-quadern__field-label",a.textContent=o;let n=this.document.createElement("dd");n.className="sbid-powertoys-quadern__field-value",n.textContent=i||"\u2014",r.append(a,n),s.append(r)}this.content.append(this.titol(e),s)}};var Z=["DL","DM","DC","DJ","DV","DS","DG"],ee=["Dilluns","Dimarts","Dimecres","Dijous","Divendres","Dissabte","Diumenge"],te={info:"dia marcat",tasques:"dia amb tasques",festa:"dia festiu",baixa:"abs\xE8ncia",marcat:"dia seleccionat",buit:"dia normal"},se=[["info","Dia marcat"],["tasques","Dia amb tasques"],["festa","Dia festiu"],["baixa","Abs\xE8ncia"],["marcat","Dia seleccionat"],["buit","Dia normal"],["avui","Avui"]],re=[["info","dia marcat","dies marcats"],["tasques","dia amb tasques","dies amb tasques"],["festa","dia festiu","dies festius"],["baixa","abs\xE8ncia","abs\xE8ncies"],["marcat","dia seleccionat","dies seleccionats"]],L=class{constructor({document:e,datasource:t,logger:s}={}){this.document=e,this.datasource=t,this.logger=s,this.root=null,this.consulta=0,this.generacio=0,this.cache=new Map,this.alumne_id=null,this.nom="",this.mes=null,this.pendent=null,this.badge=null}render(e,{alumne_id:t,nom:s=""}={}){return this.consulta+=1,this.generacio+=1,this.alumne_id=t,this.nom=s,this.mes=this.datasource.mesActual(),this.pendent=null,this.badge=null,this.cache=new Map,this.root=this.document.createElement("div"),this.root.className="sbid-powertoys-agenda",this.root.innerHTML=`
      <h4 class="sbid-powertoys-quadern__heading">Agenda</h4>
      <div class="sbid-powertoys-agenda__capcalera">
        <div class="sbid-powertoys-agenda__nav">
          <button class="sbid-powertoys-button sbid-powertoys-button--outline-secondary" type="button" data-action="anterior" aria-label="Mes anterior">\u2039</button>
          <span class="sbid-powertoys-agenda__mes" aria-live="polite"></span>
          <button class="sbid-powertoys-button sbid-powertoys-button--outline-secondary" type="button" data-action="seguent" aria-label="Mes seg\xFCent">\u203A</button>
        </div>
        <p class="sbid-powertoys-agenda__badge">\xDAltim dia marcat: \u2014</p>
      </div>
      <p class="sbid-powertoys-agenda__estat sbid-powertoys-status" role="status" aria-live="polite"></p>
      <p class="sbid-powertoys-agenda__error sbid-powertoys-error" role="alert" hidden></p>
      <button class="sbid-powertoys-button sbid-powertoys-button--primary" type="button" data-action="reintenta" hidden>Torna-ho a intentar</button>
      <div class="sbid-powertoys-agenda__taula sbid-powertoys-table-region" role="region" aria-label="Graella de l\u2019agenda" tabindex="0">
        <table class="sbid-powertoys-agenda__calendari"></table>
      </div>
      <p class="sbid-powertoys-agenda__resum sbid-powertoys-status"></p>
      <ul class="sbid-powertoys-agenda__llegenda"></ul>
    `,this.titolMes=this.root.querySelector(".sbid-powertoys-agenda__mes"),this.badgeElement=this.root.querySelector(".sbid-powertoys-agenda__badge"),this.missatge=this.root.querySelector('[role="status"]'),this.errorElement=this.root.querySelector('[role="alert"]'),this.reintenta=this.root.querySelector('[data-action="reintenta"]'),this.taula=this.root.querySelector(".sbid-powertoys-agenda__calendari"),this.regio=this.root.querySelector(".sbid-powertoys-agenda__taula"),this.resum=this.root.querySelector(".sbid-powertoys-agenda__resum"),this.llegenda=this.root.querySelector(".sbid-powertoys-agenda__llegenda"),this.botoAnterior=this.root.querySelector('[data-action="anterior"]'),this.botoSeguent=this.root.querySelector('[data-action="seguent"]'),this.botoAnterior.addEventListener("click",()=>{this.canviaMes(this.datasource.mesAnterior(this.mes))}),this.botoSeguent.addEventListener("click",()=>{this.canviaMes(this.datasource.mesSeguent(this.mes))}),this.reintenta.addEventListener("click",()=>this.carregaMes(this.pendent??this.mes)),this.pintaLlegenda(),e.replaceChildren(this.root),this.carregaBadge(),this.carregaMes(this.mes)}desmunta(){this.consulta+=1,this.generacio+=1}async canviaMes(e){!e||e===this.mes||await this.carregaMes(e)}async carregaMes(e){let t=++this.consulta;this.setCarregant(!0),this.mostraError(null);try{let s=await this.obteMes(e);if(t!==this.consulta)return;this.mes=e,this.pendent=null,this.pinta(s)}catch(s){if(t!==this.consulta)return;this.pendent=e,this.logger?.error("Error en consultar l\u2019agenda de l\u2019alumne",s),this.mostraError(s??new Error("Error desconegut"))}finally{t===this.consulta&&this.setCarregant(!1)}}obteMes(e){let t=`${this.alumne_id}:${e}`,s=this.cache.get(t);return s||(s=this.datasource.consultaMes(this.alumne_id,e),this.cache.set(t,s),s.catch(()=>this.cache.delete(t))),s}carregaBadge(){if(this.badge!==null)return;let e=this.generacio;this.datasource.ultimDiaMarcat(this.alumne_id).then(t=>{e===this.generacio&&(this.badge=t,this.badgeElement?.isConnected&&(this.badgeElement.textContent=t?`\xDAltim dia marcat: ${E(t)}`:`Cap dia marcat en els darrers ${this.datasource.limitMesos} mesos`))},t=>{e===this.generacio&&(this.badge=null,this.logger?.error("Error en consultar l\u2019\xFAltim dia marcat",t),this.badgeElement?.isConnected&&(this.badgeElement.textContent="\xDAltim dia marcat: no disponible"))})}setCarregant(e){this.regio.setAttribute("aria-busy",String(e)),this.regio.classList.toggle("sbid-powertoys-agenda__carregant",e),this.missatge.textContent=e?`Carregant l\u2019agenda${this.nom?` de ${this.nom}`:" de l\u2019alumne"}\u2026`:"";for(let t of this.root.querySelectorAll(".sbid-powertoys-agenda__nav button"))t.disabled=e}mostraError(e){let t=e?.message??String(e??"Error desconegut");this.errorElement.hidden=!e,this.reintenta.hidden=!e,this.errorElement.textContent=e?`No s\u2019ha pogut consultar l\u2019agenda${this.nom?` de ${this.nom}`:""}. Comprova la connexi\xF3 i la sessi\xF3 de sBid. (${t})`:""}pinta(e){let{any:t,nomMes:s}=this.nomMesDe(this.mes),o=Number(this.mes.slice(4,6)),r=(new Date(t,o-1,1).getDay()+6)%7,a=new Date(t,o,0).getDate();this.titolMes.textContent=`${s} ${t}`,this.taula.setAttribute("aria-label",`Agenda de ${this.nom||"l\u2019alumne"} \xB7 ${s} ${t}`),this.pintaNavegacio();let n=new Map(e.dies.map(h=>[h.dia,h])),d=A(),l=Math.ceil((r+a)/7)*7,p=this.document.createElement("thead"),c=p.insertRow();for(let[h,g]of Z.entries()){let b=this.document.createElement("th");b.scope="col",b.textContent=g,b.title=ee[h],c.append(b)}let u=this.document.createElement("tbody"),m=null;for(let h=0;h<l;h+=1){h%7===0&&(m=u.insertRow());let g=this.document.createElement("td");if(h<r||h>=r+a)g.className="sbid-powertoys-agenda__dia sbid-powertoys-agenda__dia--fora",g.setAttribute("aria-hidden","true");else{let b=h-r+1,q=n.get(b)?.estat??"buit",S=`${this.mes.slice(0,4)}-${this.mes.slice(4,6)}-${String(b).padStart(2,"0")}`,y=new Date(t,o-1,b),_=y.getDay()===0||y.getDay()===6;g.className=["sbid-powertoys-agenda__dia",`sbid-powertoys-agenda__dia--${q}`,_?"sbid-powertoys-agenda__dia--cap-setmana":"",S===d?"sbid-powertoys-agenda__dia--avui":""].filter(Boolean).join(" "),g.textContent=String(b),g.setAttribute("aria-label",`${b} de ${s.toLowerCase()} de ${t}, ${te[q]}${S===d?", avui":""}`)}m.append(g)}this.taula.replaceChildren(p,u),this.pintaResum(e.resum)}pintaNavegacio(){let e=this.nomMesDe(this.datasource.mesAnterior(this.mes)),t=this.nomMesDe(this.datasource.mesSeguent(this.mes));this.botoAnterior.setAttribute("aria-label",`Mes anterior: ${e.nomMes} ${e.any}`),this.botoSeguent.setAttribute("aria-label",`Mes seg\xFCent: ${t.nomMes} ${t.any}`)}pintaResum(e){let t=re.map(([i,r,a])=>[e[i]??0,r,a]).filter(([i])=>i>0).map(([i,r,a])=>`${i} ${i===1?r:a}`);if(t.length){this.resum.textContent=t.join(" \xB7 ");return}let{any:s,nomMes:o}=this.nomMesDe(this.mes);this.resum.textContent=`Cap dia marcat durant ${o.toLowerCase()} de ${s}.`}pintaLlegenda(){for(let[e,t]of se){let s=this.document.createElement("li"),o=this.document.createElement("span");o.className=`sbid-powertoys-agenda__mostra sbid-powertoys-agenda__mostra--${e}`,o.setAttribute("aria-hidden","true"),s.append(o,t),this.llegenda.append(s)}}nomMesDe(e){let t=Number(e.slice(0,4)),s=Number(e.slice(4,6)),o=new Date(t,s-1,1);return{any:t,nomMes:this.capitalitzat(new Intl.DateTimeFormat("ca",{month:"long"}).format(o))}}capitalitzat(e){return e.charAt(0).toUpperCase()+e.slice(1)}};var z=class{constructor({acordsDatasource:e,quadernsDatasource:t}={}){this.acordsDatasource=e,this.quadernsDatasource=t}async llistaQuaderns(e=()=>{}){let t=await this.acordsDatasource.acordsActualsIAdjacents(),s=new Map;for(let r of t){let a=String(r.quadern_id??"").trim();if(!/^\d+$/.test(a)||/^0+$/.test(a))continue;let n=String(r.programa??"").trim()||null;(!s.has(a)||!s.get(a)&&n)&&s.set(a,n)}let o=[],i=s.size;e({carregats:0,total:i});for(let[r,a]of s)o.push(await this.quadernsDatasource.consultaQuadern(r,a)),e({carregats:o.length,total:i});return o}};var Y={realitzat:["R","realitzat"],pendent:["P","pendent"]},P=class{constructor({document:e,avui:t=A}={}){this.document=e,this.avui=t,this.popup=null}mesCurt(e){let t=/^\d{2}(\d{2})(\d{2})$/.exec(String(e??""));return t?`${t[2]}/${t[1]}`:"\u2014"}endarrerits(e){let t=this.avui();return e.filter(s=>s?.estat!=="realitzat"&&/^\d{4}-\d{2}-\d{2}$/.test(s?.data??"")&&s.data<t)}descriu(e){let t=String(e?.estat??"").trim(),s=String(e?.text??"").trim(),[o,i]=Y[t]??["?","estat desconegut"],r=t==="pendent"&&/^\d{4}-\d{2}-\d{2}$/.test(e.data??"")&&e.data<this.avui(),a=r?"endarrerit":Y[t]?t:"desconegut",n=e?.data?E(e.data):"Sense data";return{variant:a,lletra:o,detall:`${n}: ${s||i}${r?" \xB7 data ja passada":""}`}}render(e){let t=this.document.createElement("ul");t.className="sbid-powertoys-informes",t.setAttribute("aria-label","Informes peri\xF2dics");for(let s of[...e].sort((o,i)=>String(o.data??"").localeCompare(String(i.data??"")))){let{variant:o,lletra:i,detall:r}=this.descriu(s),a=this.document.createElement("li");a.className=`sbid-powertoys-informes__informe sbid-powertoys-informes__informe--${o}`,a.tabIndex=0,a.setAttribute("aria-label",r);let n=this.document.createElement("span");n.className="sbid-powertoys-informes__mes",n.textContent=this.mesCurt(s.mes);let d=this.document.createElement("span");d.className="sbid-powertoys-informes__lletra",d.textContent=i,n.setAttribute("aria-hidden","true"),d.setAttribute("aria-hidden","true"),a.append(n,d);for(let l of["mouseenter","focus","click"])a.addEventListener(l,()=>this.mostraPopup(a,r));for(let l of["mouseleave","blur"])a.addEventListener(l,()=>this.amagaPopup());t.append(a)}return t}mostraPopup(e,t){this.popup||(this.popup=this.document.createElement("div"),this.popup.className="sbid-powertoys-informes__popup",this.popup.setAttribute("role","tooltip")),this.popup.textContent=t,e.parentElement.after(this.popup);let s=e.getBoundingClientRect();this.popup.style.left=`${s.left+s.width/2}px`,this.popup.style.top=`${s.bottom+6}px`,this.popup.hidden=!1}amagaPopup(){this.popup&&(this.popup.hidden=!0)}};var oe=[["alumne","Alumne"],[null,"Dates i incid\xE8ncies"],["progres","Progr\xE9s"],["noInformats","Dies no informats"]],Q=class{constructor({document:e,datasource:t,detallQuadern:s,agenda:o=null,informes:i=null,blocHores:r,informesMensuals:a,logger:n}={}){this.document=e,this.datasource=t,this.detallQuadern=s,this.agenda=o,this.informes=i,this.blocHores=r??new C({document:e}),this.informesMensuals=a??new P({document:e}),this.logger=n,this.ordreTaules=new Map,this.grups=[],this.botoDe=new Map,this.resumDies=new Map,this.root=null,this.container=null,this.carregant=!1,this.ordre=[],this.scrollLlista=0,this.peticionsResumDies=new Map,this.periodes=new Map,this.codisAcords=new Map}render(e){return this.detallQuadern.desmunta(),this.root||(this.root=this.document.createElement("section"),this.root.className="sbid-powertoys-dashboard",this.root.setAttribute("aria-label","Dashboard"),this.root.innerHTML=`
        <h3>Dashboard</h3>
        <p class="sbid-powertoys-dashboard__intro">Quaderns dels acords del curs actual i dels cursos adjacents. Clica l\u2019alumne per veure el quadern.</p>
        <button class="sbid-powertoys-button sbid-powertoys-button--primary" type="button">Actualitza els quaderns</button>
        <div class="sbid-powertoys-dashboard__carrega" hidden>
          <div class="sbid-powertoys-dashboard__progres-info">
            <span class="sbid-powertoys-dashboard__progres-label">Cercant els quaderns disponibles\u2026</span>
            <span class="sbid-powertoys-dashboard__progres-comptador" aria-hidden="true"></span>
          </div>
          <div class="sbid-powertoys-dashboard__progres sbid-powertoys-progress" role="progressbar" aria-label="Progr\xE9s de c\xE0rrega dels quaderns" aria-valuetext="Cercant els quaderns disponibles">
            <div class="sbid-powertoys-progress__bar sbid-powertoys-progress__bar--striped"></div>
          </div>
        </div>
        <p class="sbid-powertoys-status" role="status" aria-live="polite"></p>
        <p class="sbid-powertoys-dashboard__error sbid-powertoys-error" role="alert"></p>
        <div class="sbid-powertoys-dashboard__resultats"></div>
      `,this.refreshButton=this.root.querySelector("button"),this.loadingProgress=this.root.querySelector(".sbid-powertoys-dashboard__carrega"),this.progress=this.root.querySelector(".sbid-powertoys-dashboard__progres"),this.progressBar=this.progress.querySelector(".sbid-powertoys-progress__bar"),this.progressLabel=this.root.querySelector(".sbid-powertoys-dashboard__progres-label"),this.progressCount=this.root.querySelector(".sbid-powertoys-dashboard__progres-comptador"),this.status=this.root.querySelector('[role="status"]'),this.error=this.root.querySelector('[role="alert"]'),this.results=this.root.querySelector(".sbid-powertoys-dashboard__resultats"),this.refreshButton.addEventListener("click",()=>this.carrega())),this.container=e,e.replaceChildren(this.root),this.carrega()}async carrega(){if(!this.carregant){this.carregant=!0,this.refreshButton.disabled=!0,this.results.setAttribute("aria-busy","true"),this.results.replaceChildren(),this.error.textContent="",this.status.textContent="",this.iniciaProgres();try{let e=await this.datasource.llistaQuaderns(t=>this.actualitzaProgres(t));this.mostraQuaderns(e),this.status.textContent=e.length===0?"No s\u2019ha trobat cap quadern.":e.length===1?"1 quadern carregat.":`${e.length} quaderns carregats.`}catch(e){this.status.textContent="",this.error.textContent=`No s\u2019han pogut carregar els quaderns. ${e?.message||"Comprova la connexi\xF3 i la sessi\xF3 de sBid."} Pots tornar-ho a intentar amb \xABActualitza els quaderns\xBB.`,this.logger?.error("Error en carregar el Dashboard",e)}finally{this.loadingProgress.hidden=!0,this.carregant=!1,this.refreshButton.disabled=!1,this.results.setAttribute("aria-busy","false")}}}iniciaProgres(){this.loadingProgress.hidden=!1,this.progressLabel.textContent="Cercant els quaderns disponibles\u2026",this.progressCount.textContent="",this.progress.removeAttribute("aria-valuemin"),this.progress.removeAttribute("aria-valuemax"),this.progress.removeAttribute("aria-valuenow"),this.progress.setAttribute("aria-valuetext","Cercant els quaderns disponibles"),this.progressBar.classList.add("sbid-powertoys-progress__bar--striped"),this.progressBar.style.width="100%"}actualitzaProgres({carregats:e,total:t}={}){if(!Number.isInteger(t)||t<=0||!Number.isInteger(e))return;let s=Math.min(Math.max(e,0),t);this.progressLabel.textContent="Carregant els quaderns\u2026",this.progressCount.textContent=`${s} de ${t}`,this.progress.setAttribute("aria-valuemin","0"),this.progress.setAttribute("aria-valuemax",String(t)),this.progress.setAttribute("aria-valuenow",String(s)),this.progress.setAttribute("aria-valuetext",`${s} de ${t} quaderns carregats`),this.progressBar.style.width=`${100*s/t}%`}mostraQuaderns(e){this.ordre=[],this.grups=[],this.botoDe=new Map,this.resumDies=new Map,this.peticionsResumDies=new Map,this.periodes=this.periodesAlumnes(e),this.codisAcords=this.codisAcordsAlumnes(e),this.peticioInformes=null;let t=new Map,s=new Intl.Collator("ca",{sensitivity:"base",numeric:!0});for(let r of e){let a=r.dades["Estat Quadern"]||"Sense estat",n=r.dades.Estudi||"Sense estudi";t.has(n)||t.set(n,new Map);let d=t.get(n);d.has(a)||d.set(a,[]),d.get(a).push(r)}let o=oe.filter(([r])=>r!=="noInformats"||this.agenda),i=r=>r==="Pendent"?0:r==="Qualificat"?2:1;for(let[r,a]of[...t].sort(([n],[d])=>s.compare(n,d))){let n=this.document.createElement("section");n.className="sbid-powertoys-dashboard__study";let d=this.document.createElement("h4");d.className="sbid-powertoys-dashboard__study-title",d.textContent=r,n.append(d);for(let[l,p]of[...a].sort(([c],[u])=>i(c)-i(u)||s.compare(c,u))){let c=this.document.createElement("section");c.className="sbid-powertoys-dashboard__group";let u=this.document.createElement("h5");u.className="sbid-powertoys-dashboard__group-title",u.textContent=l;let m=this.document.createElement("div");m.className="sbid-powertoys-dashboard__taula sbid-powertoys-table-region",m.setAttribute("role","region"),m.setAttribute("aria-label",`Quaderns de ${r} \xB7 ${l}`),m.tabIndex=0;let h=this.document.createElement("table");h.className="sbid-powertoys-table",h.setAttribute("aria-label",`Quaderns de ${r} \xB7 ${l}`);let g=`${r}
${l}`;this.ordreTaules.has(g)||this.ordreTaules.set(g,{criteri:"alumne",descendent:!1});let b={body:null,files:[],capcaleres:[],ordre:this.ordreTaules.get(g)},x=h.createTHead().insertRow();for(let[y,_]of o){let w=this.document.createElement("th");if(w.scope="col",y){w.dataset.ordre=y;let v=this.document.createElement("button");v.type="button",v.className="sbid-powertoys-table__ordena",v.dataset.etiqueta=_,v.addEventListener("click",()=>this.ordenaPer(b,y)),w.append(v),b.capcaleres.push(w)}else w.textContent=_;x.append(w)}let q=h.createTBody();b.body=q;let{files:S}=b;for(let y of p){let _=this.document.createElement("tr"),w=this.document.createElement("button");w.type="button",w.className="sbid-powertoys-dashboard__alumne sbid-powertoys-button sbid-powertoys-button--link",w.textContent=y.dades["Alumne/a"]||"\u2014",w.setAttribute("aria-label",`${w.textContent}: veure el quadern ${y.quadern_id}`),w.addEventListener("click",()=>{this.scrollLlista=this.container.scrollTop,this.obreQuadern(y)}),this.botoDe.set(y,w);let v=_.insertCell();v.dataset.label="Alumne",v.append(w);let j=this.blocHores.render(y),F=_.insertCell();F.dataset.label="Dates i incid\xE8ncies",this.mostraDatesIncidencies(F,y,j);let V=_.insertCell();if(V.dataset.label="Progr\xE9s",V.append(j),this.agenda){let O=_.insertCell();O.dataset.label="Dies no informats",O.className="sbid-powertoys-dashboard__no-informats",this.mostraDiesNoInformats(O,y)}S.push({quadern:y,row:_})}this.grups.push(b),this.pintaCapcaleres(b),m.append(h),c.append(u,m),n.append(c)}this.results.append(n)}this.aplicaOrdre()}nomsAlumnes(){return[...new Set(this.ordre.map(t=>String(t.dades["Alumne/a"]??"").trim()).filter(Boolean))].sort(new Intl.Collator("ca",{sensitivity:"base"}).compare)}ordenaPer(e,t){let{ordre:s}=e;t===s.criteri?s.descendent=!s.descendent:(s.criteri=t,s.descendent=!1),this.pintaCapcaleres(e),this.aplicaOrdre()}pintaCapcaleres({capcaleres:e,ordre:t}){for(let s of e){let o=s.querySelector("button"),i=s.dataset.ordre===t.criteri;i?s.setAttribute("aria-sort",t.descendent?"descending":"ascending"):s.removeAttribute("aria-sort"),o.textContent=`${o.dataset.etiqueta} ${i?t.descendent?"\u2193":"\u2191":"\u2195"}`,o.title=i?"Inverteix l\u2019ordre":`Ordena per ${o.dataset.etiqueta.toLowerCase()}`}}valorOrdre(e,t){if(t==="progres")return this.blocHores.progres(e);if(t==="noInformats"){let s=this.resumDies.get(e.alumne_id);return!s||s.error?null:s.noInformats}return null}aplicaOrdre(){let e=new Intl.Collator("ca",{sensitivity:"base",numeric:!0}),t=(o,i)=>e.compare(o.dades["Alumne/a"],i.dades["Alumne/a"])||e.compare(o.quadern_id,i.quadern_id),s=this.document.activeElement;this.ordre=[];for(let{body:o,files:i,ordre:{criteri:r,descendent:a}}of this.grups){let n=a?-1:1;i.sort(({quadern:d},{quadern:l})=>{if(r==="alumne")return n*t(d,l);let[p,c]=[this.valorOrdre(d,r),this.valorOrdre(l,r)];return p===null||c===null?(p===null)-(c===null)||t(d,l):n*(p<c?-1:p>c?1:0)||t(d,l)}),o.append(...i.map(d=>d.row)),this.ordre.push(...i.map(d=>d.quadern))}s?.isConnected&&this.root?.contains(s)&&this.document.activeElement!==s&&s.focus({preventScroll:!0})}obreQuadern(e,t="torna"){let s=this.ordre.indexOf(e),o=a=>a.dades["Alumne/a"]||"\u2014",i=s>0?this.ordre[s-1]:null,r=s+1<this.ordre.length?this.ordre[s+1]:null;this.detallQuadern.render(this.container,e,()=>{this.detallQuadern.desmunta(),this.container.replaceChildren(this.root),this.botoDe.get(e)?.focus({preventScroll:!0}),this.container.scrollTop=this.scrollLlista},{textTorna:"\u2190 Torna a la llista de quaderns",navegacio:{anterior:i&&{etiqueta:o(i),onClick:()=>this.obreQuadern(i,"anterior")},seguent:r&&{etiqueta:o(r),onClick:()=>this.obreQuadern(r,"seguent")}},enfoca:t})}mostraDatesIncidencies(e,t,s){let o=t.acords??[];if(!o.length){e.textContent="\u2014";return}let i=[];for(let r of o){let a=String(r?.estat??"").trim(),n=this.document.createElement("div");n.className="sbid-powertoys-dashboard__acord",a==="En curs"&&n.classList.add("sbid-powertoys-dashboard__acord--en-curs");let d=this.document.createElement("span");if(d.className="sbid-powertoys-dashboard__dates",d.textContent=r?.dates||"\u2014",n.append(d),a&&a!=="En curs"){let p=this.document.createElement("span");p.className="sbid-powertoys-dashboard__estat-acord",p.textContent=a,n.append(" ",p)}let l=this.codiAcord(r);if(this.informes&&l){let p=this.document.createElement("div");p.className="sbid-powertoys-dashboard__informes",p.setAttribute("aria-busy","true"),n.append(p),i.push({codi:l,contenidor:p})}e.append(n)}i.length&&this.informesPeriodics().then(r=>{let a=0;for(let{codi:n,contenidor:d}of i){let l=(r??[]).filter(p=>p.codi_acord===n);l.length&&d.append(this.informesMensuals.render(l)),a+=this.informesMensuals.endarrerits(l).length,d.setAttribute("aria-busy","false")}a&&this.blocHores.marcaAlerta(s,a===1?"Hi ha 1 informe peri\xF2dic passat sense realitzar":`Hi ha ${a} informes peri\xF2dics passats sense realitzar`)})}informesPeriodics(){if(!this.peticioInformes){let e=this.status;this.peticioInformes=Promise.resolve().then(()=>this.informes.informesPeriodics()).catch(t=>(this.logger?.error("Error en consultar els informes peri\xF2dics",t),e.textContent=`${e.textContent} No s\u2019han pogut carregar els informes peri\xF2dics.`.trim(),null))}return this.peticioInformes}periodesAlumnes(e){let t=new Map;for(let s of e)if(s.alumne_id)for(let o of s.acords??[])for(let[,i,r,a]of String(o?.dates??"").matchAll(/\b(\d{2})\/(\d{2})\/(\d{4})\b/g)){let n=`${a}-${r}-${i}`,d=t.get(s.alumne_id)??{des:n,fins:n};n<d.des&&(d.des=n),n>d.fins&&(d.fins=n),t.set(s.alumne_id,d)}return t}codiAcord(e){return String(e?.document??"").split("/")[0].trim()}codisAcordsAlumnes(e){let t=new Map;for(let{alumne_id:s,acords:o}of e)if(s){t.has(s)||t.set(s,new Set);for(let i of o??[]){let r=this.codiAcord(i);r&&t.get(s).add(r)}}return t}mesosRealitzats(e,t){let s=new Map;for(let{codi_acord:o,mes:i,estat:r}of e??[])!i||!t?.has(o)||s.set(i,(s.get(i)??!0)&&r==="realitzat");return new Set([...s].filter(([,o])=>o).map(([o])=>o))}async consultaResumDies(e){let t=this.periodes.get(e),s=this.codisAcords.get(e),o=this.informes&&s?.size?await this.informesPeriodics():null;return this.agenda.resumDies(e,{...t,mesosOmesos:this.mesosRealitzats(o,s)})}mostraDiesNoInformats(e,t){let{alumne_id:s}=t;if(!s){e.textContent="\u2014";return}e.textContent="\u2026";let o=this.resumDies,i=this.peticionsResumDies.get(s);i||(i=this.consultaResumDies(s).then(r=>r,r=>(this.logger?.error("Error en consultar els dies no informats",r),{error:!0})).then(r=>(o.set(s,r),o===this.resumDies&&this.grups.some(a=>a.ordre.criteri==="noInformats")&&this.aplicaOrdre(),r)),this.peticionsResumDies.set(s,i)),i.then(r=>{if(r.error){e.textContent="\u2014";return}let a=this.document.createElement("span");a.className="sbid-powertoys-dashboard__no-informats-recompte",r.noInformats>0&&a.classList.add("sbid-powertoys-dashboard__no-informats-recompte--pendents"),a.textContent=String(r.noInformats);let n=this.document.createElement("div");if(n.append(a),!r.ultimDesconegut){let d=this.document.createElement("span");d.className="sbid-powertoys-dashboard__ultim-dia",d.textContent=r.ultim?`\xDAltim dia marcat: ${E(r.ultim)}`:"Cap dia marcat",n.append(d)}e.replaceChildren(n)}).catch(r=>{this.logger?.error("Error en mostrar els dies no informats",r),e.textContent="\u2014"})}};var R=class{constructor({logger:e,document:t,optionsBanner:s,acordsDatasource:o,quadernsDatasource:i,agendaDatasource:r,informesDatasource:a,agendaCalendari:n,detallQuadern:d,llistaAcordsTest:l,dashboard:p}={}){this.logger=e,this.document=t,this.acordsDatasource=o??new k({document:t}),this.quadernsDatasource=i??new M({document:t}),this.agendaDatasource=r??new T({document:t}),this.informesDatasource=a??new B({document:t}),this.agendaCalendari=n??new L({document:t,datasource:this.agendaDatasource,logger:e}),this.detallQuadern=d??new I({document:t,datasource:this.quadernsDatasource,agendaCalendari:this.agendaCalendari,logger:e}),this.llistaAcordsTest=l??new N({document:t,datasource:this.acordsDatasource,detallQuadern:this.detallQuadern,logger:e}),this.dashboard=p??new Q({document:t,datasource:new z({acordsDatasource:this.acordsDatasource,quadernsDatasource:this.quadernsDatasource}),detallQuadern:this.detallQuadern,agenda:this.agendaDatasource,informes:this.informesDatasource,logger:e}),this.optionsBanner=s??new D({document:t,onDashboard:c=>this.dashboard.render(c),onListAgreements:c=>this.llistaAcordsTest.render(c)})}nomsAlumnes(){return this.dashboard.nomsAlumnes()}initialize(){this.optionsBanner.render(),this.logger?.info("Userscript inicialitzat",{url:this.document?.location?.href})}};var H=class{constructor({window:e,document:t,logger:s,controller:o}={}){this.window=e,this.document=t??e?.document,this.logger=s,this.controller=o??new R({logger:s,document:this.document})}isTopLevelWindow(){try{return this.window?.top===this.window}catch{return!1}}initialize(){return this.isTopLevelWindow()?(this.controller.initialize(),this.window.sBidPowerToys=this.controller,this.window.nomsAlumnes=()=>this.controller.nomsAlumnes(),!0):(this.logger?.info("Inicialitzaci\xF3 omesa dins d\u2019un iframe"),!1)}};(function(){"use strict";let e=new $;new H({window,document,logger:e}).initialize()})();})();
