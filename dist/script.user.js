// ==UserScript==
// @name         sBid PowerToys
// @namespace    https://github.com/ctrl-alt-d/sBidPowerToys
// @version      0.2.0
// @description  Millores d'interfície per a la plataforma sBid
// @author       ctrl-alt-d
// @license      MIT
// @match        https://www.empresaiformacio.org/sBid*
// @grant        none
// @run-at       document-idle
// @noframes
// ==/UserScript==

(()=>{var q=class{constructor({debug:t=!1}={}){this.debug=t}info(t,e){this.debug&&console.info("[sBid PowerToys]",t,e??"")}error(t,e){console.error("[sBid PowerToys]",t,e??"")}};var S=class{constructor({document:t,onDashboard:e=()=>{},onListAgreements:s=()=>{}}={}){this.document=t,this.onDashboard=e,this.onListAgreements=s,this.content=null,this.root=null,this.overlay=null,this.openButton=null,this.dashboardButton=null,this.agreementsButton=null,this.closeButton=null}render(){!this.document?.body||this.root||(this.root=this.document.createElement("div"),this.root.className="sbid-powertoys-options",this.root.innerHTML=`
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

        .sbid-powertoys-dashboard__dates {
          display: block;
          color: #495057;
          font-size: 0.875rem;
        }

        .sbid-powertoys-dashboard__informes:not(:empty) {
          margin-top: 0.5rem;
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

        .sbid-powertoys-informes__informe--signat { border-color: #198754; }
        .sbid-powertoys-informes__informe--signat .sbid-powertoys-informes__lletra { background: #198754; color: #fff; }
        .sbid-powertoys-informes__informe--omplert { border-color: #ffc107; }
        .sbid-powertoys-informes__informe--omplert .sbid-powertoys-informes__lletra { background: #ffc107; }
        .sbid-powertoys-informes__informe--endarrerit { border-color: #dc3545; }
        .sbid-powertoys-informes__informe--endarrerit .sbid-powertoys-informes__lletra { background: #dc3545; color: #fff; }
        .sbid-powertoys-informes__informe--pendent,
        .sbid-powertoys-informes__informe--desconegut { border-style: dashed; }
        .sbid-powertoys-informes__informe--pendent .sbid-powertoys-informes__lletra,
        .sbid-powertoys-informes__informe--desconegut .sbid-powertoys-informes__lletra { background: #e9ecef; }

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

        .sbid-powertoys-dashboard__ultim-dia {
          font-weight: 600;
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
    `,this.document.body.append(this.root,this.overlay),this.openButton=this.root.querySelector(".sbid-powertoys-options__button"),this.dashboardButton=this.overlay.querySelector('[data-action="dashboard"]'),this.agreementsButton=this.overlay.querySelector('[data-action="acords"]'),this.closeButton=this.overlay.querySelector(".sbid-powertoys-options__close"),this.content=this.overlay.querySelector(".sbid-powertoys-options__content"),this.updateButtonAvailability(),this.openButton.addEventListener("click",()=>this.openOverlay()),this.dashboardButton.addEventListener("click",()=>this.showDashboard()),this.agreementsButton.addEventListener("click",()=>this.showAgreements()),this.closeButton.addEventListener("click",()=>this.closeOverlay()),this.overlay.addEventListener("click",t=>{t.target===this.overlay&&this.closeOverlay()}),this.document.addEventListener("keydown",t=>{t.key==="Escape"?this.closeOverlay():t.key==="Tab"&&!this.overlay.hidden&&this.keepFocusInOverlay(t)}))}openOverlay(){this.updateButtonAvailability(),!(!this.overlay||this.openButton.disabled)&&(this.overlay.hidden=!1,this.openButton.setAttribute("aria-expanded","true"),this.showDashboard(),this.dashboardButton.focus())}showDashboard(){return this.updateNavigation("dashboard"),this.onDashboard(this.content)}showAgreements(){return this.updateNavigation("acords"),this.onListAgreements(this.content)}updateNavigation(t){let e=t==="dashboard";this.dashboardButton?.classList.toggle("sbid-powertoys-button--primary",e),this.dashboardButton?.classList.toggle("sbid-powertoys-button--outline-primary",!e),this.dashboardButton?.setAttribute("aria-pressed",String(e)),this.agreementsButton?.classList.toggle("sbid-powertoys-button--secondary",!e),this.agreementsButton?.classList.toggle("sbid-powertoys-button--outline-secondary",e),this.agreementsButton?.setAttribute("aria-pressed",String(!e))}closeOverlay(){this.overlay&&!this.overlay.hidden&&(this.overlay.hidden=!0,this.openButton.setAttribute("aria-expanded","false"),this.openButton.focus())}updateButtonAvailability(){if(!this.openButton)return;let t=!!this.document.getElementById("loginForm");this.openButton.disabled=t,t?this.openButton.title="Inicia sessi\xF3 per activar sBidPowerToys":this.openButton.removeAttribute("title")}keepFocusInOverlay(t){let e=[...this.overlay.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])')].filter(r=>r.getAttribute("aria-hidden")!=="true");if(e.length===0){t.preventDefault();return}let s=e[0],o=e.at(-1),a=this.document.activeElement;(!this.overlay.contains(a)||t.shiftKey&&a===s||!t.shiftKey&&a===o)&&(t.preventDefault(),(t.shiftKey?o:s).focus())}};var F="https://www.empresaiformacio.org/sBid/modules/GestioFuncioConveni",V=`${F}?moduleaction=show&clearBackStack=true`,$=class{constructor({document:t,timeoutMs:e=3e4}={}){this.document=t,this.timeoutMs=e,this.consultaEnCurs=null}acordsActualsIAdjacents(){return this.consultaEnCurs||(this.consultaEnCurs=this.consulta().finally(()=>{this.consultaEnCurs=null})),this.consultaEnCurs}async consulta(){if(!this.document?.body)throw new Error("Cal un document de sBid carregat per consultar acords.");let t=this.document.createElement("iframe");t.hidden=!0,t.title="Consulta interna d\u2019acords";try{await this.navega(t,()=>{t.src=V,this.document.body.append(t)});let e=this.cursosAConsultar(t.contentDocument),s=[];for(let[o,a]of e.entries()){o>0&&await this.navega(t,()=>{t.src=V}),await this.enviaCerca(t,1,a);let r=this.nombrePagines(t.contentDocument);s.push(...this.extreuAcords(t.contentDocument,a));for(let i=2;i<=r;i+=1)await this.enviaCerca(t,i),s.push(...this.extreuAcords(t.contentDocument,a))}return s}finally{t.remove()}}navega(t,e){return new Promise((s,o)=>{let a=this.document.defaultView,r=c=>{a.clearTimeout(d),t.removeEventListener("load",i),t.removeEventListener("error",n),c?o(c):s()},i=()=>{try{this.formulari(t.contentDocument),r()}catch(c){r(c)}},n=()=>r(new Error("No s\u2019ha pogut carregar la p\xE0gina d\u2019acords.")),d=a.setTimeout(()=>{r(new Error("sBid no ha respost a la cerca d\u2019acords."))},this.timeoutMs);t.addEventListener("load",i),t.addEventListener("error",n);try{e()}catch(c){r(c)}})}formulari(t){let e=t?.querySelector("form#workingForm");if(!e)throw new Error("No s\u2019ha trobat el formulari d\u2019acords. Comprova la sessi\xF3 de sBid.");return e}selectorCurs(t){let e=this.formulari(t).querySelector('select[name="curs"]');if(!e)throw new Error("No s\u2019ha trobat el selector de curs.");return e}cursosAConsultar(t){let e=this.selectorCurs(t),s=e.value;if(!/^\d+$/.test(s)||!Number.isSafeInteger(Number(s)))throw new Error("No s\u2019ha pogut determinar el curs actual dels acords.");let o=Array.from(e.options);return[Number(s),Number(s)-1,Number(s)+1].map(a=>o.find(r=>r.value===String(a))).filter(Boolean).map(a=>a.text.trim())}enviaCerca(t,e,s=null){return this.navega(t,()=>{let o=this.formulari(t.contentDocument),a=o.querySelector('[name="moduleaction"]'),r=o.querySelector("#query_page");if(!a||!r)throw new Error("El formulari d\u2019acords no cont\xE9 els camps de cerca i paginaci\xF3.");if(o.action=F,o.method="post",o.target="_self",a.value="consultaConveni",r.value=e===1?"":String(e),s!==null){let i=this.selectorCurs(t.contentDocument),n=Array.from(i.options).find(d=>d.text.trim()===s);if(!n?.value)throw new Error(`No s\u2019ha trobat el curs ${s} al formulari d\u2019acords.`);i.value=n.value,typeof t.contentWindow.canviarCurs=="function"&&t.contentWindow.canviarCurs()}t.contentWindow.HTMLFormElement.prototype.submit.call(o)})}nombrePagines(t){let e=Array.from(t.querySelectorAll("[onclick], [href]")).flatMap(a=>[a.getAttribute("onclick"),a.getAttribute("href")]),s=[t.documentElement.outerHTML,...e].join(" "),o=Array.from(s.matchAll(/novaPag\(\s*(\d+)\s*\)/g),a=>Number(a[1]));return Math.max(1,...o)}extreuAcords(t,e=""){let s=t.querySelector("tbody")?.rows??[];return Array.from(s).filter(o=>o.cells.length>=9).map(o=>{let a=Array.from(o.cells),r=a.map(c=>c.textContent.replace(/\s+/g," ").trim()),i=Array.from(a[8].querySelectorAll("*")).flatMap(c=>Array.from(c.attributes,h=>h.value)).join(" "),n=i.match(/doVeureConveni\(\s*['"]([^'"]*)['"]\s*,\s*['"]([^'"]*)['"]\s*,\s*['"]([^'"]*)['"]\s*\)/),d=i.match(/doVeureQuadern(?:VET)?\(\s*['"]([^'"]*)['"]/);return{codi:r[0],curs:e,estudi:r[1],tipus:r[2],estat:r[3],data_inici:r[4],data_fi:r[5],alumne:r[6],responsabilitat_ss:r[7],codi_provisional:n?n[2].trim():null,programa:n?n[3].trim():null,quadern_id:d?d[1].trim():null}})}};var D=class{constructor({document:t,datasource:e,detallQuadern:s,logger:o}={}){this.document=t,this.datasource=e,this.detallQuadern=s,this.logger=o,this.root=null,this.carregant=!1,this.columnes=[["codi","Codi"],["curs","Curs"],["estudi","Estudi"],["tipus","Tipus"],["estat","Estat"],["data_inici","Data d\u2019inici"],["data_fi","Data de fi"],["alumne","Alumne"],["responsabilitat_ss","Responsabilitat SS"],["codi_provisional","Codi provisional"],["programa","Programa"],["quadern_id","ID del quadern"]]}render(t){return this.detallQuadern?.desmunta(),this.root||(this.root=this.document.createElement("section"),this.root.className="sbid-powertoys-acords",this.root.setAttribute("aria-label","Llista d\u2019acords"),this.root.innerHTML=`
        <h3>Acords</h3>
        <p class="sbid-powertoys-acords__intro">Clica l\u2019ID del quadern per consultar-ne les dades.</p>
        <button class="sbid-powertoys-button sbid-powertoys-button--primary" type="button">Actualitza els acords</button>
        <p class="sbid-powertoys-status" role="status" aria-live="polite"></p>
        <p class="sbid-powertoys-acords__error sbid-powertoys-error" role="alert"></p>
        <div class="sbid-powertoys-acords__resultats sbid-powertoys-table-region" role="region" aria-label="Resultats dels acords"></div>
      `,this.refreshButton=this.root.querySelector("button"),this.status=this.root.querySelector('[role="status"]'),this.error=this.root.querySelector('[role="alert"]'),this.results=this.root.querySelector(".sbid-powertoys-acords__resultats"),this.refreshButton.addEventListener("click",()=>this.carrega())),this.root.parentElement!==t&&t.replaceChildren(this.root),this.carrega()}async carrega(){if(!this.carregant){this.carregant=!0,this.refreshButton.disabled=!0,this.results.setAttribute("aria-busy","true"),this.results.removeAttribute("tabindex"),this.results.replaceChildren(),this.error.textContent="",this.status.textContent="Carregant els acords del curs actual i dels cursos adjacents\u2026";try{let t=await this.datasource.acordsActualsIAdjacents();t.length===0?this.status.textContent="No s\u2019ha trobat cap acord.":(this.mostraAcords(t),this.status.textContent=t.length===1?"1 acord carregat.":`${t.length} acords carregats.`)}catch(t){this.status.textContent="",this.error.textContent=`No s\u2019han pogut carregar els acords. ${t?.message||"Comprova la connexi\xF3 i la sessi\xF3 de sBid."} Pots tornar-ho a intentar amb \xABActualitza els acords\xBB.`,this.logger?.error("Error en carregar la llista d\u2019acords",t)}finally{this.carregant=!1,this.refreshButton.disabled=!1,this.results.setAttribute("aria-busy","false")}}}mostraAcords(t){let e=this.document.createElement("table");e.className="sbid-powertoys-table";let s=e.createCaption();s.className="sbid-powertoys-table__caption",s.textContent="Acords del curs actual i dels cursos adjacents disponibles";let o=e.createTHead().insertRow();for(let[,r]of this.columnes){let i=this.document.createElement("th");i.scope="col",i.textContent=r,o.append(i)}let a=e.createTBody();for(let r of t){let i=a.insertRow();for(let[n]of this.columnes){let d=i.insertCell();if(d.textContent=r[n]??"\u2014",n==="quadern_id"&&this.detallQuadern){let c=String(r.quadern_id??"").trim();if(/^\d+$/.test(c)&&!/^0+$/.test(c)){let h=this.document.createElement("button");h.type="button",h.className="sbid-powertoys-acords__quadern sbid-powertoys-button sbid-powertoys-button--link",h.textContent=c,h.setAttribute("aria-label",`Veure el quadern ${c}`),h.addEventListener("click",()=>{let l=this.root.parentElement;this.detallQuadern.render(l,r,()=>{this.detallQuadern.desmunta(),l.replaceChildren(this.root),h.focus()})}),d.replaceChildren(h)}else d.title="Aquest acord no t\xE9 cap quadern disponible."}}}this.results.replaceChildren(e),this.results.tabIndex=0}};var Y="https://www.empresaiformacio.org/sBid/modules/QuadernManagement",N=class{constructor({document:t,fetch:e=t?.defaultView?.fetch?.bind(t.defaultView),timeoutMs:s=3e4}={}){this.document=t,this.fetch=e,this.timeoutMs=s}async consultaQuadern(t,e=null){t=this.identificador(t,"quadern_id"),e=e===null?this.programaDelQuadern(t):this.identificador(e,"programa");let s=this.document?.defaultView;if(!s||typeof this.fetch!="function")throw new Error("Cal un document de sBid carregat i fetch per consultar un quadern.");let o=new URL(Y);o.searchParams.set("moduleaction","showQuadern"),o.searchParams.set("quadernId",t),e!==null&&o.searchParams.set("newSystem",e);let a=new s.AbortController,r=s.setTimeout(()=>a.abort(),this.timeoutMs);try{let i=await this.fetch(o.href,{credentials:"same-origin",signal:a.signal});if(!i.ok)throw new Error(`sBid ha retornat HTTP ${i.status} en consultar el quadern.`);let n=await i.text(),d=new s.DOMParser().parseFromString(n,"text/html");try{return this.extreuQuadern(d,t,e)}catch(c){if(e!==null)throw c;let h=c?.message??String(c);throw new Error(`${h} Si cal el programa, indica'l com a segon argument (newSystem, no el curs).`,{cause:c})}}catch(i){if(a.signal.aborted)throw new Error(`sBid no ha respost a la consulta del quadern ${t}.`,{cause:i});let n=i?.message??String(i);throw new Error(`No s'ha pogut consultar quadernId=${t}: ${n}`,{cause:i})}finally{s.clearTimeout(r)}}identificador(t,e){if(typeof t=="number"&&!Number.isSafeInteger(t))throw new Error(`${e} ha de ser un enter positiu segur o una cadena de d\xEDgits.`);let s=String(t).trim();if(!/^\d+$/.test(s)||/^0+$/.test(s))throw new Error(`${e} ha de ser un enter positiu.`);return s}programaDelQuadern(t){let e=this.document?.querySelectorAll("[onclick], [href], script")??[];for(let s of e){let o=[s.getAttribute("onclick"),s.getAttribute("href")];s.tagName==="SCRIPT"&&o.push(s.textContent);for(let a of o)for(let r of(a??"").matchAll(/\bdoVeureQuadern\(\s*['"](\d+)['"]\s*,\s*['"](\d+)['"]/g))if(r[1]===t)return this.identificador(r[2],"programa")}return null}text(t){return t?t.nodeType===3?t.textContent.replace(/\s+/g," ").trim():[1,9,11].includes(t.nodeType)?Array.from(t.childNodes,e=>this.text(e)).join(" ").replace(/\s+/g," ").trim():"":""}camps(t){let e=[];for(let s of t?.querySelectorAll("label")??[]){let o=s.nextElementSibling,r=(o?.matches(".form-control-static, .form-control-plaintext")?o:o?.querySelector(".form-control-static, .form-control-plaintext"))??o;r&&e.push([this.text(s).replace(/:+$/,""),this.text(r)])}return Object.fromEntries(e)}hores(t){let e=/^([+-]?\d+(?:[.,]\d+)?)\s*(?:h\s*(\d+)\s*min)?\s*h?$/i.exec((t??"").trim());if(!e)return null;let s=Number(e[1].replace(",","."));return Number.isFinite(s)?s+(e[2]===void 0?0:Number(e[2])/60):null}comptadorsHores(t){let e=new Map(Array.from(t?.querySelectorAll("label")??[],s=>[this.text(s).replace(/:+$/,"").trim(),this.text(s.nextElementSibling)]));return Object.fromEntries([["hores_informades","Hores informades"],["hores_validades","Hores validades"],["hores_restants_per_informar","Hores restants per informar"],["hores_restants_per_validar","Hores restants per validar"]].map(([s,o])=>[s,this.hores(e.get(o))]))}extreuQuadern(t,e,s=null){e=this.identificador(e,"quadern_id");let o=Array.from(t.querySelectorAll("script")).flatMap(l=>Array.from(l.textContent.matchAll(/\bvar\s+quadern\s*=\s*(\d+)\s*;/g),m=>m[1])),a=t.cloneNode(!0);a.querySelectorAll("script, style, noscript, .modal").forEach(l=>l.remove());let r=a.querySelector('form#workingForm[action*="QuadernManagement"]');if(!r){let l=[...new Set(Array.from(a.querySelectorAll(".alert-danger"),p=>this.text(p)).filter(Boolean))],m=l.length?`sBid ha retornat: ${l.join("; ")}`:"No s'ha rebut la fitxa del quadern.";throw new Error(`${m} S'ha consultat quadernId=${e}. Cal l'ID intern del quadern (columna QUADERN de llista acords), no el codi de l'acord (columna CODI). Comprova tamb\xE9 la sessi\xF3 de sBid.`)}if(o.some(l=>l!==e))throw new Error("La resposta correspon a un altre quadern.");let i=a.querySelector('input[name="cod_alumne_pk"]')?.getAttribute("value")??null,n=new Map(Array.from(a.querySelectorAll(".tab-pane"),l=>[l.id,l]));r.querySelectorAll(".tab-pane").forEach(l=>l.remove());let d=this.camps(r);if(!["Estat Quadern","Alumne/a","Estudi"].every(l=>d[l]))throw new Error("La resposta no cont\xE9 les dades principals del quadern.");let c=[],h="";for(let l of n.get("conveniTab")?.querySelectorAll(".label-info, tr")??[]){if(l.matches(".label-info")&&/^\d{4}\/\d{4}$/.test(this.text(l))&&(h=this.text(l)),l.tagName!=="TR")continue;let m=Object.fromEntries(Array.from(l.cells).filter(u=>u.tagName==="TD").map(u=>[u.getAttribute("data-title"),u]));if(!["DOCUMENT","DATES","ESTAT","REALS/ESTIMADES"].every(u=>m[u]))continue;let p=this.text(m["REALS/ESTIMADES"]).split("/");c.push({curs:h,document:this.text(m.DOCUMENT.querySelector("a")??m.DOCUMENT),dates:this.text(m.DATES),estat:this.text(m.ESTAT),dades_reals:p.length<=2?this.hores(p[0]):null,dades_estimades:p.length===2?this.hores(p[1]):null,accions:Array.from(m.ACCIONS?.querySelectorAll("button, a")??[],u=>this.text(u)).filter(Boolean)})}return{quadern_id:e,programa:s,alumne_id:i,dades:d,acords:c,...this.comptadorsHores(n.get("conveniTab")),qualificacio:this.camps(n.get("qualificacioTab")),resolucions:this.text(n.get("resolucioTab")),reconeixements:this.text(n.get("reconocimientoTab"))}}};var G="https://www.empresaiformacio.org/sBid/modules/Agenda",M=class{constructor({document:t,fetch:e=t?.defaultView?.fetch?.bind(t.defaultView),timeoutMs:s=3e4,limitMesos:o=12}={}){this.document=t,this.fetch=e,this.timeoutMs=s,this.limitMesos=o}async ultimDiaMarcat(t){return this.recorreMesosEndarrere(t,this.mesActual())}async recorreMesosEndarrere(t,e){let s=e,o=0;for(;t&&o<this.limitMesos;){let a=await this.consultaMes(t,s);o+=1;let r=this.maximInfo(a.dies);if(r)return r;s=this.mesAnterior(s)}return null}async consultaMes(t,e){t=this.entitat(t),e=this.mesValid(e);let s=this.document?.defaultView;if(!s||typeof this.fetch!="function")throw new Error("Cal un document de sBid carregat i fetch per consultar l\u2019agenda.");let o=`${e}01000000`,a=new s.AbortController,r=s.setTimeout(()=>a.abort(),this.timeoutMs);try{let i=await this.fetch(G,{method:"POST",credentials:"same-origin",headers:{"Content-Type":"application/x-www-form-urlencoded"},body:`moduleaction=diesMarcatsMesAjaxAlumne&entityAlumne=${t}&dia=${o}`,signal:a.signal});if(!i.ok)throw new Error(`sBid ha retornat HTTP ${i.status} en consultar el mes ${e}.`);let n=await i.text();if(/<head/i.test(n))throw new Error("La sessi\xF3 de sBid ha caducat.");let d=this.diesDeResposta(n,e);if(!d.length&&n.replace(/\s/g,""))throw new Error(`Resposta inesperada en consultar el mes ${e}: ${n.trim().slice(0,120)}`);return d.sort((c,h)=>c.dia-h.dia),{mes:e,dies:d,resum:this.comptaResum(d)}}catch(i){if(a.signal.aborted)throw new Error(`sBid no ha respost a la consulta del mes ${e}.`,{cause:i});let n=i?.message??String(i);throw new Error(`No s\u2019ha pogut consultar el mes ${e}: ${n}`,{cause:i})}finally{s.clearTimeout(r)}}entitat(t){let e=String(t??"").trim();if(!/^\d+$/.test(e)||/^0+$/.test(e))throw new Error("entity_alumne ha de ser una cadena de d\xEDgits.");return e}mesValid(t){let e=String(t??"").trim(),s=Number(e.slice(4,6));if(!/^\d{6}$/.test(e)||s<1||s>12)throw new Error("mes ha de tenir el format YYYYMM amb un mes entre 01 i 12.");return e}mesAnterior(t){t=this.mesValid(t);let e=Number(t.slice(0,4)),s=Number(t.slice(4,6));return s===1?`${e-1}12`:`${e}${String(s-1).padStart(2,"0")}`}mesSeguent(t){t=this.mesValid(t);let e=Number(t.slice(0,4)),s=Number(t.slice(4,6));return s===12?`${e+1}01`:`${e}${String(s+1).padStart(2,"0")}`}mesActual(){let t=new Date;return`${t.getFullYear()}${String(t.getMonth()+1).padStart(2,"0")}`}diesDeResposta(t,e){let s=new Map,o=new Date(Number(e.slice(0,4)),Number(e.slice(4,6)),0).getDate();for(let a of String(t).replace(/\s/g,"").split(",").filter(Boolean)){let r=/^(\d+)-(AgCell\w+)$/.exec(a);if(!r)continue;let i=Number(r[1]);if(!Number.isInteger(i)||i<1||i>o)continue;let n=r[2];(!s.get(i)||n==="AgCellSelected")&&s.set(i,this.diaDeClasse(i,n,e))}return[...s.values()]}diaDeClasse(t,e,s){return{data:this.dataIso(s,t),dia:t,estat:this.estatCel(e),classe:e}}comptaResum(t){let e={marcat:0,tasques:0,festa:0,info:0,baixa:0,buit:0};for(let s of t)e[s.estat]+=1;return e}dataIso(t,e){return/^\d{6}$/.test(t??"")?`${t.slice(0,4)}-${t.slice(4,6)}-${String(e).padStart(2,"0")}`:null}estatCel(t){return t.includes("AgCellSelected")?"marcat":t.includes("AgCellData")?"tasques":t.includes("AgCellFesta")?"festa":t.includes("AgCellInfo")?"info":t.includes("AgCellBaixa")?"baixa":"buit"}maximInfo(t){let e=t.filter(s=>s.estat==="info");return e.length?e[e.length-1].data:null}};var A=class{constructor({document:t}={}){this.document=t,this.format=new Intl.NumberFormat("ca",{maximumFractionDigits:2})}formatHores(t){return Number.isFinite(t)?`${this.format.format(t)} h`:"\u2014"}totalHores(t){let{hores_informades:e,hores_restants_per_informar:s}=t;return!Number.isFinite(e)||!Number.isFinite(s)?null:e+s}progres(t){let{hores_informades:e,hores_restants_per_informar:s}=t,o=this.totalHores(t);return o===null||e<0||s<0||o<=0?null:e/o}superaLimitValidar(t){return Number.isFinite(t.hores_restants_per_validar)&&t.hores_restants_per_validar>40}render(t,{ambValidades:e=!1}={}){let s=this.document.createElement("div");s.className="sbid-powertoys-hores";let{hores_informades:o,hores_restants_per_informar:a}=t,r=this.totalHores(t),i=this.progres(t),n=this.document.createElement("p");n.className="sbid-powertoys-hores__cap";let d=this.document.createElement("strong");d.className="sbid-powertoys-hores__informades",d.textContent=this.formatHores(o);let c=this.document.createElement("span");if(c.className="sbid-powertoys-hores__total",c.textContent=`de ${this.formatHores(r)} informades`,n.append(d," ",c),i!==null){let p=this.document.createElement("span");p.className="sbid-powertoys-hores__percentatge",p.textContent=`${this.format.format(100*i)}%`,n.append(p)}if(s.append(n),i!==null){let p=this.document.createElement("div");p.className="sbid-powertoys-progress",p.setAttribute("role","progressbar"),p.setAttribute("aria-valuemin","0"),p.setAttribute("aria-valuemax",String(r)),p.setAttribute("aria-valuenow",String(o)),p.setAttribute("aria-label",`Hores informades \xB7 ${t.dades["Alumne/a"]} \xB7 Quadern ${t.quadern_id}`),p.setAttribute("aria-valuetext",`${this.format.format(o)} de ${this.format.format(r)} h informades; ${this.format.format(a)} h pendents`);let u=this.document.createElement("div");u.className="sbid-powertoys-progress__bar",u.style.width=`${100*i}%`,p.append(u),s.append(p)}let h=this.document.createElement("dl");h.className="sbid-powertoys-hores__xifres";let l=this.superaLimitValidar(t);for(let[p,u,f]of[["informar","Falten per informar",a],["validar","Pendents de validar",t.hores_restants_per_validar],...e?[["validades","Validades",t.hores_validades]]:[]]){let b=this.document.createElement("div");b.className="sbid-powertoys-hores__xifra",b.dataset.xifra=p;let E=this.document.createElement("dt");E.textContent=u;let _=this.document.createElement("dd");if(_.textContent=this.formatHores(f),p==="validar"&&l){b.classList.add("sbid-powertoys-hores__xifra--alerta");let v=this.document.createElement("span");v.setAttribute("role","img"),v.setAttribute("aria-label","M\xE9s de 40 h pendents de validar"),v.textContent="\u26A0\uFE0F",_.append(" ",v)}b.append(E,_),h.append(b)}s.append(h);let m=this.document.createElement("dl");m.className="sbid-powertoys-hores__detall";for(let[p,u,f]of[["curriculars","Curriculars",t.dades["Hores curriculars de l'estada a l'empresa"]],["exempcio","Exempci\xF3",t.dades.Exempci\u00F3]]){let b=this.document.createElement("div");b.dataset.detall=p;let E=this.document.createElement("dt");E.textContent=u;let _=this.document.createElement("dd");_.textContent=String(f??"").trim()||"\u2014",b.append(E,_),m.append(b)}return s.append(m),s}};var W=new Set(["Alumne/a","Estudi","Estat Quadern","Hores curriculars de l'estada a l'empresa","Exempci\xF3"]),k=class{constructor({document:t,datasource:e,agendaCalendari:s=null,blocHores:o,logger:a}={}){this.document=t,this.datasource=e,this.agendaCalendari=s,this.blocHores=o??new A({document:t}),this.logger=a,this.root=null,this.consulta=0}render(t,e,s,{textTorna:o="\u2190 Torna a la llista d\u2019acords",navegacio:a=null,enfoca:r="torna"}={}){this.desmunta(),this.acord=e,this.root=this.document.createElement("section"),this.root.className="sbid-powertoys-quadern",this.root.setAttribute("aria-label","Detall del quadern"),this.root.innerHTML=`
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
    `;let i=`Quadern ${e.quadern_id}${e.codi?` \xB7 Acord ${e.codi}`:""}`;this.root.querySelector(".sbid-powertoys-quadern__ref").textContent=i,this.mostraCapcalera({"Alumne/a":e.dades?.["Alumne/a"]??e.alumne,Estudi:e.dades?.Estudi??e.estudi,"Estat Quadern":e.dades?.["Estat Quadern"]}),this.status=this.root.querySelector('[role="status"]'),this.error=this.root.querySelector('[role="alert"]'),this.content=this.root.querySelector(".sbid-powertoys-quadern__contingut"),this.retry=this.root.querySelector('[data-action="reintenta"]'),this.retry.addEventListener("click",()=>this.carrega());let n=this.root.querySelector('[data-action="torna"]');n.textContent=o,n.addEventListener("click",s);let d=this.root.querySelector(".sbid-powertoys-quadern__navegacio");for(let[h,l,m]of[["anterior","\u2190 ",""],["seguent",""," \u2192"]]){let p=a?.[h];if(!p)continue;let u=d.querySelector(`[data-action="${h}"]`);u.hidden=!1,u.textContent=`${l}${p.etiqueta}${m}`,u.setAttribute("aria-label",`${h==="anterior"?"Alumne anterior":"Alumne seg\xFCent"}: ${u.textContent}`),u.addEventListener("click",p.onClick),d.hidden=!1}return t.replaceChildren(this.root),(this.root.querySelector(`[data-action="${r}"]:not([hidden])`)??n).focus(),this.carrega()}desmunta(){this.consulta+=1,this.agendaCalendari?.desmunta(),this.carregant=!1,this.root?.remove(),this.root=null}async carrega(){if(!this.root||this.carregant)return;let t=++this.consulta;this.carregant=!0,this.content.replaceChildren(),this.content.setAttribute("aria-busy","true"),this.error.textContent="",this.document.activeElement===this.retry&&this.root.querySelector('[data-action="torna"]').focus(),this.retry.hidden=!0,this.retry.disabled=!0,this.status.textContent="Carregant les dades del quadern\u2026";try{let e=String(this.acord.programa??"").trim()||null,s=await this.datasource.consultaQuadern(this.acord.quadern_id,e);if(t!==this.consulta)return;this.mostraQuadern(s),this.status.textContent="Quadern carregat."}catch(e){if(t!==this.consulta)return;this.status.textContent="",this.error.textContent=`No s\u2019han pogut carregar les dades del quadern. ${e?.message||"Comprova la connexi\xF3 i la sessi\xF3 de sBid."}`,this.retry.hidden=!1,this.retry.disabled=!1,this.logger?.error("Error en carregar el quadern",e)}finally{t===this.consulta&&(this.carregant=!1,this.content.setAttribute("aria-busy","false"))}}mostraCapcalera(t){let e=o=>String(o??"").trim();this.root.querySelector("h3").textContent=e(t["Alumne/a"])||`Quadern ${this.acord.quadern_id}`,this.root.querySelector(".sbid-powertoys-quadern__estudi").textContent=e(t.Estudi);let s=this.root.querySelector(".sbid-powertoys-quadern__estat");s.textContent=e(t["Estat Quadern"]),s.hidden=!s.textContent,s.classList.toggle("sbid-powertoys-quadern__estat--pendent",s.textContent==="Pendent"),s.classList.toggle("sbid-powertoys-quadern__estat--qualificat",s.textContent==="Qualificat")}mostraQuadern(t){this.mostraCapcalera(t.dades);let e=this.document.createElement("div");e.className="sbid-powertoys-quadern__cos";let s=this.document.createElement("div");s.className="sbid-powertoys-quadern__principal",e.append(s),this.content.append(e);let o=this.document.createElement("section");o.className="sbid-powertoys-quadern__progres",o.append(this.titol("Hores"),this.blocHores.render(t,{ambValidades:!0})),s.append(o);let a=this.document.createElement("section");if(a.className="sbid-powertoys-quadern__acords",a.append(this.titol("Acords del quadern")),s.append(a),t.acords.length){let r=this.document.createElement("div");r.className="sbid-powertoys-quadern__taula sbid-powertoys-table-region",r.setAttribute("role","region"),r.setAttribute("aria-label","Acords de tots els cursos del quadern"),r.tabIndex=0;let i=this.document.createElement("table");i.className="sbid-powertoys-table";let n=i.createCaption();n.className="sbid-powertoys-table__caption",n.textContent=`${t.acords.length} acords \xB7 Tots els cursos disponibles`;let d=[["curs","Curs"],["document","Document"],["dates","Dates i incid\xE8ncies"],["estat","Estat"],["dades_reals","Hores reals"],["dades_estimades","Hores estimades"],["accions","Accions disponibles a sBid"]],c=i.createTHead().insertRow();for(let[,l]of d){let m=this.document.createElement("th");m.scope="col",m.textContent=l,c.append(m)}let h=i.createTBody();for(let l of t.acords){let m=h.insertRow(),p=String(l?.estat??"").trim();p==="En curs"&&m.classList.add("sbid-powertoys-quadern__acord--en-curs"),p==="Anul\xB7lat"&&m.classList.add("sbid-powertoys-quadern__acord--anullat");for(let[u]of d){if(u==="dades_reals"||u==="dades_estimades"){m.insertCell().textContent=this.blocHores.formatHores(l[u]);continue}m.insertCell().textContent=(u==="accions"?l.accions.join(" \xB7 "):l[u])||"\u2014"}}r.append(i),a.append(r)}else{let r=this.document.createElement("p");r.textContent="Aquest quadern no cont\xE9 cap acord.",a.append(r)}if(this.agendaCalendari&&t.alumne_id){let r=this.document.createElement("div");r.className="sbid-powertoys-quadern__lateral",e.append(r),this.agendaCalendari.render(r,{alumne_id:t.alumne_id,nom:t.dades["Alumne/a"]})}this.mostraCamps("Altres dades del quadern",Object.fromEntries(Object.entries(t.dades).filter(([r])=>!W.has(r)))),this.mostraCamps("Qualificaci\xF3",t.qualificacio);for(let[r,i]of[["resolucions","Resolucions"],["reconeixements","Reconeixements"]]){if(!t[r])continue;let n=this.document.createElement("p");n.className="sbid-powertoys-quadern__text",n.textContent=t[r],this.content.append(this.titol(i),n)}}titol(t){let e=this.document.createElement("h4");return e.className="sbid-powertoys-quadern__heading",e.textContent=t,e}mostraCamps(t,e){if(!Object.keys(e).length)return;let s=this.document.createElement("dl");s.className="sbid-powertoys-quadern__fields";for(let[o,a]of Object.entries(e)){let r=this.document.createElement("div");r.className="sbid-powertoys-quadern__field";let i=this.document.createElement("dt");i.className="sbid-powertoys-quadern__field-label",i.textContent=o;let n=this.document.createElement("dd");n.className="sbid-powertoys-quadern__field-value",n.textContent=a||"\u2014",r.append(i,n),s.append(r)}this.content.append(this.titol(t),s)}};function U(){let g=new Date,t=String(g.getMonth()+1).padStart(2,"0"),e=String(g.getDate()).padStart(2,"0");return`${g.getFullYear()}-${t}-${e}`}function T(g){let t=/^(\d{4})-(\d{2})-(\d{2})$/.exec(String(g??""));if(!t)return String(g??"\u2014");let[,e,s,o]=t;return`${o}/${s}/${e}`}var K=["DL","DM","DC","DJ","DV","DS","DG"],J=["Dilluns","Dimarts","Dimecres","Dijous","Divendres","Dissabte","Diumenge"],X={info:"dia marcat",tasques:"dia amb tasques",festa:"dia festiu",baixa:"abs\xE8ncia",marcat:"dia seleccionat",buit:"dia normal"},Z=[["info","Dia marcat"],["tasques","Dia amb tasques"],["festa","Dia festiu"],["baixa","Abs\xE8ncia"],["marcat","Dia seleccionat"],["buit","Dia normal"],["avui","Avui"]],tt=[["info","dia marcat","dies marcats"],["tasques","dia amb tasques","dies amb tasques"],["festa","dia festiu","dies festius"],["baixa","abs\xE8ncia","abs\xE8ncies"],["marcat","dia seleccionat","dies seleccionats"]],B=class{constructor({document:t,datasource:e,logger:s}={}){this.document=t,this.datasource=e,this.logger=s,this.root=null,this.consulta=0,this.generacio=0,this.cache=new Map,this.alumne_id=null,this.nom="",this.mes=null,this.pendent=null,this.badge=null}render(t,{alumne_id:e,nom:s=""}={}){return this.consulta+=1,this.generacio+=1,this.alumne_id=e,this.nom=s,this.mes=this.datasource.mesActual(),this.pendent=null,this.badge=null,this.cache=new Map,this.root=this.document.createElement("div"),this.root.className="sbid-powertoys-agenda",this.root.innerHTML=`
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
    `,this.titolMes=this.root.querySelector(".sbid-powertoys-agenda__mes"),this.badgeElement=this.root.querySelector(".sbid-powertoys-agenda__badge"),this.missatge=this.root.querySelector('[role="status"]'),this.errorElement=this.root.querySelector('[role="alert"]'),this.reintenta=this.root.querySelector('[data-action="reintenta"]'),this.taula=this.root.querySelector(".sbid-powertoys-agenda__calendari"),this.regio=this.root.querySelector(".sbid-powertoys-agenda__taula"),this.resum=this.root.querySelector(".sbid-powertoys-agenda__resum"),this.llegenda=this.root.querySelector(".sbid-powertoys-agenda__llegenda"),this.botoAnterior=this.root.querySelector('[data-action="anterior"]'),this.botoSeguent=this.root.querySelector('[data-action="seguent"]'),this.botoAnterior.addEventListener("click",()=>{this.canviaMes(this.datasource.mesAnterior(this.mes))}),this.botoSeguent.addEventListener("click",()=>{this.canviaMes(this.datasource.mesSeguent(this.mes))}),this.reintenta.addEventListener("click",()=>this.carregaMes(this.pendent??this.mes)),this.pintaLlegenda(),t.replaceChildren(this.root),this.carregaBadge(),this.carregaMes(this.mes)}desmunta(){this.consulta+=1,this.generacio+=1}async canviaMes(t){!t||t===this.mes||await this.carregaMes(t)}async carregaMes(t){let e=++this.consulta;this.setCarregant(!0),this.mostraError(null);try{let s=await this.obteMes(t);if(e!==this.consulta)return;this.mes=t,this.pendent=null,this.pinta(s)}catch(s){if(e!==this.consulta)return;this.pendent=t,this.logger?.error("Error en consultar l\u2019agenda de l\u2019alumne",s),this.mostraError(s??new Error("Error desconegut"))}finally{e===this.consulta&&this.setCarregant(!1)}}obteMes(t){let e=`${this.alumne_id}:${t}`,s=this.cache.get(e);return s||(s=this.datasource.consultaMes(this.alumne_id,t),this.cache.set(e,s),s.catch(()=>this.cache.delete(e))),s}carregaBadge(){if(this.badge!==null)return;let t=this.generacio;this.datasource.ultimDiaMarcat(this.alumne_id).then(e=>{t===this.generacio&&(this.badge=e,this.badgeElement?.isConnected&&(this.badgeElement.textContent=e?`\xDAltim dia marcat: ${T(e)}`:`Cap dia marcat en els darrers ${this.datasource.limitMesos} mesos`))},e=>{t===this.generacio&&(this.badge=null,this.logger?.error("Error en consultar l\u2019\xFAltim dia marcat",e),this.badgeElement?.isConnected&&(this.badgeElement.textContent="\xDAltim dia marcat: no disponible"))})}setCarregant(t){this.regio.setAttribute("aria-busy",String(t)),this.regio.classList.toggle("sbid-powertoys-agenda__carregant",t),this.missatge.textContent=t?`Carregant l\u2019agenda${this.nom?` de ${this.nom}`:" de l\u2019alumne"}\u2026`:"";for(let e of this.root.querySelectorAll(".sbid-powertoys-agenda__nav button"))e.disabled=t}mostraError(t){let e=t?.message??String(t??"Error desconegut");this.errorElement.hidden=!t,this.reintenta.hidden=!t,this.errorElement.textContent=t?`No s\u2019ha pogut consultar l\u2019agenda${this.nom?` de ${this.nom}`:""}. Comprova la connexi\xF3 i la sessi\xF3 de sBid. (${e})`:""}pinta(t){let{any:e,nomMes:s}=this.nomMesDe(this.mes),o=Number(this.mes.slice(4,6)),r=(new Date(e,o-1,1).getDay()+6)%7,i=new Date(e,o,0).getDate();this.titolMes.textContent=`${s} ${e}`,this.taula.setAttribute("aria-label",`Agenda de ${this.nom||"l\u2019alumne"} \xB7 ${s} ${e}`),this.pintaNavegacio();let n=new Map(t.dies.map(u=>[u.dia,u])),d=U(),c=Math.ceil((r+i)/7)*7,h=this.document.createElement("thead"),l=h.insertRow();for(let[u,f]of K.entries()){let b=this.document.createElement("th");b.scope="col",b.textContent=f,b.title=J[u],l.append(b)}let m=this.document.createElement("tbody"),p=null;for(let u=0;u<c;u+=1){u%7===0&&(p=m.insertRow());let f=this.document.createElement("td");if(u<r||u>=r+i)f.className="sbid-powertoys-agenda__dia sbid-powertoys-agenda__dia--fora",f.setAttribute("aria-hidden","true");else{let b=u-r+1,_=n.get(b)?.estat??"buit",v=`${this.mes.slice(0,4)}-${this.mes.slice(4,6)}-${String(b).padStart(2,"0")}`,y=new Date(e,o-1,b),x=y.getDay()===0||y.getDay()===6;f.className=["sbid-powertoys-agenda__dia",`sbid-powertoys-agenda__dia--${_}`,x?"sbid-powertoys-agenda__dia--cap-setmana":"",v===d?"sbid-powertoys-agenda__dia--avui":""].filter(Boolean).join(" "),f.textContent=String(b),f.setAttribute("aria-label",`${b} de ${s.toLowerCase()} de ${e}, ${X[_]}${v===d?", avui":""}`)}p.append(f)}this.taula.replaceChildren(h,m),this.pintaResum(t.resum)}pintaNavegacio(){let t=this.nomMesDe(this.datasource.mesAnterior(this.mes)),e=this.nomMesDe(this.datasource.mesSeguent(this.mes));this.botoAnterior.setAttribute("aria-label",`Mes anterior: ${t.nomMes} ${t.any}`),this.botoSeguent.setAttribute("aria-label",`Mes seg\xFCent: ${e.nomMes} ${e.any}`)}pintaResum(t){let e=tt.map(([a,r,i])=>[t[a]??0,r,i]).filter(([a])=>a>0).map(([a,r,i])=>`${a} ${a===1?r:i}`);if(e.length){this.resum.textContent=e.join(" \xB7 ");return}let{any:s,nomMes:o}=this.nomMesDe(this.mes);this.resum.textContent=`Cap dia marcat durant ${o.toLowerCase()} de ${s}.`}pintaLlegenda(){for(let[t,e]of Z){let s=this.document.createElement("li"),o=this.document.createElement("span");o.className=`sbid-powertoys-agenda__mostra sbid-powertoys-agenda__mostra--${t}`,o.setAttribute("aria-hidden","true"),s.append(o,e),this.llegenda.append(s)}}nomMesDe(t){let e=Number(t.slice(0,4)),s=Number(t.slice(4,6)),o=new Date(e,s-1,1);return{any:e,nomMes:this.capitalitzat(new Intl.DateTimeFormat("ca",{month:"long"}).format(o))}}capitalitzat(t){return t.charAt(0).toUpperCase()+t.slice(1)}};var L=class{constructor({acordsDatasource:t,quadernsDatasource:e}={}){this.acordsDatasource=t,this.quadernsDatasource=e}async llistaQuaderns(t=()=>{}){let e=await this.acordsDatasource.acordsActualsIAdjacents(),s=new Map;for(let r of e){let i=String(r.quadern_id??"").trim();if(!/^\d+$/.test(i)||/^0+$/.test(i))continue;let n=String(r.programa??"").trim()||null;(!s.has(i)||!s.get(i)&&n)&&s.set(i,n)}let o=[],a=s.size;t({carregats:0,total:a});for(let[r,i]of s)o.push(await this.quadernsDatasource.consultaQuadern(r,i)),t({carregats:o.length,total:a});return o}};var R={pendent:["P","pendent d\u2019omplir"],omplert:["O","omplert per l\u2019alumne, pendent de signar"],signat:["S","signat"]},I=class{constructor({document:t,avui:e=()=>new Date}={}){this.document=t,this.avui=e,this.popup=null}mesActual(){let t=this.avui();return`${t.getFullYear()}${String(t.getMonth()+1).padStart(2,"0")}`}mesCurt(t){let e=/^\d{2}(\d{2})(\d{2})$/.exec(String(t??""));return e?`${e[2]}/${e[1]}`:String(t??"\u2014")}nomMes(t){if(!/^\d{6}$/.test(String(t??"")))return String(t??"\u2014");let e=new Date(Number(t.slice(0,4)),Number(t.slice(4,6))-1,1);return new Intl.DateTimeFormat("ca",{month:"long",year:"numeric"}).format(e)}descriu(t){let e=String(t?.estat??"").trim(),[s,o]=R[e]??["?",t?.text||e||"estat desconegut"],a=e==="pendent"&&/^\d{6}$/.test(t.mes)&&t.mes<this.mesActual(),r=a?"endarrerit":R[e]?e:"desconegut",i=t?.text&&R[e]?` (${t.text})`:"";return{variant:r,lletra:s,detall:`${this.nomMes(t?.mes)}: ${a?"pendent d\u2019omplir, mes ja acabat":o}${i}`}}render(t){let e=this.document.createElement("ul");e.className="sbid-powertoys-informes",e.setAttribute("aria-label","Informes mensuals");for(let s of[...t].sort((o,a)=>String(o.mes).localeCompare(String(a.mes)))){let{variant:o,lletra:a,detall:r}=this.descriu(s),i=this.document.createElement("li");i.className=`sbid-powertoys-informes__informe sbid-powertoys-informes__informe--${o}`,i.tabIndex=0,i.setAttribute("aria-label",r);let n=this.document.createElement("span");n.className="sbid-powertoys-informes__mes",n.textContent=this.mesCurt(s.mes);let d=this.document.createElement("span");d.className="sbid-powertoys-informes__lletra",d.textContent=a,n.setAttribute("aria-hidden","true"),d.setAttribute("aria-hidden","true"),i.append(n,d);for(let c of["mouseenter","focus","click"])i.addEventListener(c,()=>this.mostraPopup(i,r));for(let c of["mouseleave","blur"])i.addEventListener(c,()=>this.amagaPopup());e.append(i)}return e}mostraPopup(t,e){this.popup||(this.popup=this.document.createElement("div"),this.popup.className="sbid-powertoys-informes__popup",this.popup.setAttribute("role","tooltip")),this.popup.textContent=e,t.parentElement.after(this.popup);let s=t.getBoundingClientRect();this.popup.style.left=`${s.left+s.width/2}px`,this.popup.style.top=`${s.bottom+6}px`,this.popup.hidden=!1}amagaPopup(){this.popup&&(this.popup.hidden=!0)}};var et=[["alumne","Alumne"],[null,"Dates i incid\xE8ncies"],["progres","Progr\xE9s"],["ultim","\xDAltim dia marcat"]],Q=class{constructor({document:t,datasource:e,detallQuadern:s,agenda:o=null,informes:a=null,blocHores:r,informesMensuals:i,logger:n}={}){this.document=t,this.datasource=e,this.detallQuadern=s,this.agenda=o,this.informes=a,this.blocHores=r??new A({document:t}),this.informesMensuals=i??new I({document:t}),this.logger=n,this.ordreTaules=new Map,this.grups=[],this.botoDe=new Map,this.ultimDia=new Map,this.root=null,this.container=null,this.carregant=!1,this.ordre=[],this.scrollLlista=0,this.peticionsDiaMarcats=new Map}render(t){return this.detallQuadern.desmunta(),this.root||(this.root=this.document.createElement("section"),this.root.className="sbid-powertoys-dashboard",this.root.setAttribute("aria-label","Dashboard"),this.root.innerHTML=`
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
      `,this.refreshButton=this.root.querySelector("button"),this.loadingProgress=this.root.querySelector(".sbid-powertoys-dashboard__carrega"),this.progress=this.root.querySelector(".sbid-powertoys-dashboard__progres"),this.progressBar=this.progress.querySelector(".sbid-powertoys-progress__bar"),this.progressLabel=this.root.querySelector(".sbid-powertoys-dashboard__progres-label"),this.progressCount=this.root.querySelector(".sbid-powertoys-dashboard__progres-comptador"),this.status=this.root.querySelector('[role="status"]'),this.error=this.root.querySelector('[role="alert"]'),this.results=this.root.querySelector(".sbid-powertoys-dashboard__resultats"),this.refreshButton.addEventListener("click",()=>this.carrega())),this.container=t,t.replaceChildren(this.root),this.carrega()}async carrega(){if(!this.carregant){this.carregant=!0,this.refreshButton.disabled=!0,this.results.setAttribute("aria-busy","true"),this.results.replaceChildren(),this.error.textContent="",this.status.textContent="",this.iniciaProgres();try{let t=await this.datasource.llistaQuaderns(e=>this.actualitzaProgres(e));this.mostraQuaderns(t),this.status.textContent=t.length===0?"No s\u2019ha trobat cap quadern.":t.length===1?"1 quadern carregat.":`${t.length} quaderns carregats.`}catch(t){this.status.textContent="",this.error.textContent=`No s\u2019han pogut carregar els quaderns. ${t?.message||"Comprova la connexi\xF3 i la sessi\xF3 de sBid."} Pots tornar-ho a intentar amb \xABActualitza els quaderns\xBB.`,this.logger?.error("Error en carregar el Dashboard",t)}finally{this.loadingProgress.hidden=!0,this.carregant=!1,this.refreshButton.disabled=!1,this.results.setAttribute("aria-busy","false")}}}iniciaProgres(){this.loadingProgress.hidden=!1,this.progressLabel.textContent="Cercant els quaderns disponibles\u2026",this.progressCount.textContent="",this.progress.removeAttribute("aria-valuemin"),this.progress.removeAttribute("aria-valuemax"),this.progress.removeAttribute("aria-valuenow"),this.progress.setAttribute("aria-valuetext","Cercant els quaderns disponibles"),this.progressBar.classList.add("sbid-powertoys-progress__bar--striped"),this.progressBar.style.width="100%"}actualitzaProgres({carregats:t,total:e}={}){if(!Number.isInteger(e)||e<=0||!Number.isInteger(t))return;let s=Math.min(Math.max(t,0),e);this.progressLabel.textContent="Carregant els quaderns\u2026",this.progressCount.textContent=`${s} de ${e}`,this.progress.setAttribute("aria-valuemin","0"),this.progress.setAttribute("aria-valuemax",String(e)),this.progress.setAttribute("aria-valuenow",String(s)),this.progress.setAttribute("aria-valuetext",`${s} de ${e} quaderns carregats`),this.progressBar.style.width=`${100*s/e}%`}mostraQuaderns(t){this.ordre=[],this.grups=[],this.botoDe=new Map,this.ultimDia=new Map,this.peticionsDiaMarcats=new Map;let e=new Map,s=new Intl.Collator("ca",{sensitivity:"base",numeric:!0});for(let r of t){let i=r.dades["Estat Quadern"]||"Sense estat",n=r.dades.Estudi||"Sense estudi";e.has(n)||e.set(n,new Map);let d=e.get(n);d.has(i)||d.set(i,[]),d.get(i).push(r)}let o=et.filter(([r])=>r!=="ultim"||this.agenda),a=r=>r==="Pendent"?0:r==="Qualificat"?2:1;for(let[r,i]of[...e].sort(([n],[d])=>s.compare(n,d))){let n=this.document.createElement("section");n.className="sbid-powertoys-dashboard__study";let d=this.document.createElement("h4");d.className="sbid-powertoys-dashboard__study-title",d.textContent=r,n.append(d);for(let[c,h]of[...i].sort(([l],[m])=>a(l)-a(m)||s.compare(l,m))){let l=this.document.createElement("section");l.className="sbid-powertoys-dashboard__group";let m=this.document.createElement("h5");m.className="sbid-powertoys-dashboard__group-title",m.textContent=c;let p=this.document.createElement("div");p.className="sbid-powertoys-dashboard__taula sbid-powertoys-table-region",p.setAttribute("role","region"),p.setAttribute("aria-label",`Quaderns de ${r} \xB7 ${c}`),p.tabIndex=0;let u=this.document.createElement("table");u.className="sbid-powertoys-table",u.setAttribute("aria-label",`Quaderns de ${r} \xB7 ${c}`);let f=`${r}
${c}`;this.ordreTaules.has(f)||this.ordreTaules.set(f,{criteri:"alumne",descendent:!1});let b={body:null,files:[],capcaleres:[],ordre:this.ordreTaules.get(f)},E=u.createTHead().insertRow();for(let[y,x]of o){let w=this.document.createElement("th");if(w.scope="col",y){w.dataset.ordre=y;let C=this.document.createElement("button");C.type="button",C.className="sbid-powertoys-table__ordena",C.dataset.etiqueta=x,C.addEventListener("click",()=>this.ordenaPer(b,y)),w.append(C),b.capcaleres.push(w)}else w.textContent=x;E.append(w)}let _=u.createTBody();b.body=_;let{files:v}=b;for(let y of h){let x=this.document.createElement("tr"),w=this.document.createElement("button");w.type="button",w.className="sbid-powertoys-dashboard__alumne sbid-powertoys-button sbid-powertoys-button--link",w.textContent=y.dades["Alumne/a"]||"\u2014",w.setAttribute("aria-label",`${w.textContent}: veure el quadern ${y.quadern_id}`),w.addEventListener("click",()=>{this.scrollLlista=this.container.scrollTop,this.obreQuadern(y)}),this.botoDe.set(y,w);let C=x.insertCell();C.dataset.label="Alumne",C.append(w);let O=x.insertCell();O.dataset.label="Dates i incid\xE8ncies",this.mostraDatesIncidencies(O,y);let j=x.insertCell();if(j.dataset.label="Progr\xE9s",j.append(this.blocHores.render(y)),this.agenda){let H=x.insertCell();H.dataset.label="\xDAltim dia marcat",H.className="sbid-powertoys-dashboard__ultim-dia",this.mostraUltimDiaMarcat(H,y)}v.push({quadern:y,row:x})}this.grups.push(b),this.pintaCapcaleres(b),p.append(u),l.append(m,p),n.append(l)}this.results.append(n)}this.aplicaOrdre()}ordenaPer(t,e){let{ordre:s}=t;e===s.criteri?s.descendent=!s.descendent:(s.criteri=e,s.descendent=!1),this.pintaCapcaleres(t),this.aplicaOrdre()}pintaCapcaleres({capcaleres:t,ordre:e}){for(let s of t){let o=s.querySelector("button"),a=s.dataset.ordre===e.criteri;a?s.setAttribute("aria-sort",e.descendent?"descending":"ascending"):s.removeAttribute("aria-sort"),o.textContent=`${o.dataset.etiqueta} ${a?e.descendent?"\u2193":"\u2191":"\u2195"}`,o.title=a?"Inverteix l\u2019ordre":`Ordena per ${o.dataset.etiqueta.toLowerCase()}`}}valorOrdre(t,e){if(e==="progres")return this.blocHores.progres(t);if(e==="ultim"){let s=this.ultimDia.get(t.alumne_id);return!s||s.error?null:s.data??""}return null}aplicaOrdre(){let t=new Intl.Collator("ca",{sensitivity:"base",numeric:!0}),e=(o,a)=>t.compare(o.dades["Alumne/a"],a.dades["Alumne/a"])||t.compare(o.quadern_id,a.quadern_id),s=this.document.activeElement;this.ordre=[];for(let{body:o,files:a,ordre:{criteri:r,descendent:i}}of this.grups){let n=i?-1:1;a.sort(({quadern:d},{quadern:c})=>{if(r==="alumne")return n*e(d,c);let[h,l]=[this.valorOrdre(d,r),this.valorOrdre(c,r)];return h===null||l===null?(h===null)-(l===null)||e(d,c):n*(h<l?-1:h>l?1:0)||e(d,c)}),o.append(...a.map(d=>d.row)),this.ordre.push(...a.map(d=>d.quadern))}s?.isConnected&&this.root?.contains(s)&&this.document.activeElement!==s&&s.focus({preventScroll:!0})}obreQuadern(t,e="torna"){let s=this.ordre.indexOf(t),o=i=>i.dades["Alumne/a"]||"\u2014",a=s>0?this.ordre[s-1]:null,r=s+1<this.ordre.length?this.ordre[s+1]:null;this.detallQuadern.render(this.container,t,()=>{this.detallQuadern.desmunta(),this.container.replaceChildren(this.root),this.botoDe.get(t)?.focus({preventScroll:!0}),this.container.scrollTop=this.scrollLlista},{textTorna:"\u2190 Torna a la llista de quaderns",navegacio:{anterior:a&&{etiqueta:o(a),onClick:()=>this.obreQuadern(a,"anterior")},seguent:r&&{etiqueta:o(r),onClick:()=>this.obreQuadern(r,"seguent")}},enfoca:e})}mostraDatesIncidencies(t,e){let s=(e.acords??[]).filter(r=>String(r?.estat??"").trim()==="En curs").map(r=>r.dates||"\u2014"),o=this.document.createElement("span");if(o.className="sbid-powertoys-dashboard__dates",o.textContent=s.length?s.join(" \xB7 "):"\u2014",t.append(o),!this.informes)return;let a=this.document.createElement("div");a.className="sbid-powertoys-dashboard__informes",a.setAttribute("aria-busy","true"),t.append(a),Promise.resolve().then(()=>this.informes.informesDelQuadern(e)).then(r=>{r?.length&&a.append(this.informesMensuals.render(r))},r=>this.logger?.error("Error en consultar els informes mensuals",r)).finally(()=>a.setAttribute("aria-busy","false"))}mostraUltimDiaMarcat(t,e){let{alumne_id:s}=e;if(!s){t.textContent="\u2014";return}t.textContent="\u2026";let o=this.ultimDia,a=this.peticionsDiaMarcats.get(s);a||(a=this.agenda.ultimDiaMarcat(s).then(r=>({data:r}),r=>(this.logger?.error("Error en consultar l\u2019\xFAltim dia marcat",r),{error:!0})).then(r=>(o.set(s,r),o===this.ultimDia&&this.grups.some(i=>i.ordre.criteri==="ultim")&&this.aplicaOrdre(),r)),this.peticionsDiaMarcats.set(s,a)),a.then(r=>{t.textContent=r.error?"\u2014":r.data?T(r.data):`Cap dia marcat en els darrers ${this.agenda.limitMesos} mesos`}).catch(r=>{this.logger?.error("Error en mostrar l\u2019\xFAltim dia marcat",r),t.textContent="\u2014"})}};var z=class{constructor({logger:t,document:e,optionsBanner:s,acordsDatasource:o,quadernsDatasource:a,agendaDatasource:r,informesDatasource:i=null,agendaCalendari:n,detallQuadern:d,llistaAcordsTest:c,dashboard:h}={}){this.logger=t,this.document=e,this.acordsDatasource=o??new $({document:e}),this.quadernsDatasource=a??new N({document:e}),this.agendaDatasource=r??new M({document:e}),this.agendaCalendari=n??new B({document:e,datasource:this.agendaDatasource,logger:t}),this.detallQuadern=d??new k({document:e,datasource:this.quadernsDatasource,agendaCalendari:this.agendaCalendari,logger:t}),this.llistaAcordsTest=c??new D({document:e,datasource:this.acordsDatasource,detallQuadern:this.detallQuadern,logger:t}),this.dashboard=h??new Q({document:e,datasource:new L({acordsDatasource:this.acordsDatasource,quadernsDatasource:this.quadernsDatasource}),detallQuadern:this.detallQuadern,agenda:this.agendaDatasource,informes:i,logger:t}),this.optionsBanner=s??new S({document:e,onDashboard:l=>this.dashboard.render(l),onListAgreements:l=>this.llistaAcordsTest.render(l)})}initialize(){this.optionsBanner.render(),this.logger?.info("Userscript inicialitzat",{url:this.document?.location?.href})}};var P=class{constructor({window:t,document:e,logger:s,controller:o}={}){this.window=t,this.document=e??t?.document,this.logger=s,this.controller=o??new z({logger:s,document:this.document})}isTopLevelWindow(){try{return this.window?.top===this.window}catch{return!1}}initialize(){return this.isTopLevelWindow()?(this.controller.initialize(),this.window.sBidPowerToys=this.controller,!0):(this.logger?.info("Inicialitzaci\xF3 omesa dins d\u2019un iframe"),!1)}};(function(){"use strict";let t=new q;new P({window,document,logger:t}).initialize()})();})();
