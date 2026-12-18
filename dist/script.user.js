// ==UserScript==
// @name         sBid PowerToys
// @namespace    https://github.com/ctrl-alt-d/sBidPowerToys
// @version      0.3.4
// @description  Millores d'interfície per a la plataforma sBid
// @author       ctrl-alt-d
// @license      MIT
// @match        https://www.empresaiformacio.org/sBid*
// @grant        none
// @run-at       document-idle
// @noframes
// ==/UserScript==

(()=>{var k=class{constructor({debug:e=!1}={}){this.debug=e}info(e,t){this.debug&&console.info("[sBid PowerToys]",e,t??"")}error(e,t){console.error("[sBid PowerToys]",e,t??"")}};var I=class{constructor({document:e,onDashboard:t=()=>{},onListAgreements:s=()=>{},onRestaurar:r=null,onRecarregaTot:o=()=>{},onDesaNavegacio:a=()=>{},estatNavegacio:i=null,memoriaCau:n=null}={}){this.document=e,this.onDashboard=t,this.onListAgreements=s,this.onRestaurar=r,this.onRecarregaTot=o,this.onDesaNavegacio=a,this.estatNavegacio=i,this.memoriaCau=n,this.content=null,this.root=null,this.overlay=null,this.openButton=null,this.dashboardButton=null,this.agreementsButton=null,this.closeButton=null,this.reloadButton=null,this.recarregant=!1}render(){!this.document?.body||this.root||(this.root=this.document.createElement("div"),this.root.className="sbid-powertoys-options",this.root.innerHTML=`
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

        /* Fila d'accions del Dashboard i dels acords: bot\xF3 i cerca en una l\xEDnia. */
        .sbid-powertoys-dashboard__accions,
        .sbid-powertoys-acords__accions {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          gap: 0.5rem 0.75rem;
          margin: 0 0 1rem;
        }

        /* Camp de cerca compacte al costat del bot\xF3 d'actualitzar. */
        .sbid-powertoys-cerca {
          display: flex;
          flex: 1 1 14rem;
          flex-direction: column;
          gap: 0.35rem;
          min-width: 0;
          max-width: 26rem;
          margin: 0;
        }

        /* Etiqueta visible nom\xE9s per a lectors de pantalla. */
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
    `,this.overlay=this.document.createElement("div"),this.overlay.id="sbid-powertoys-options-overlay",this.overlay.className="sbid-powertoys-options__overlay",this.overlay.hidden=!0,this.overlay.innerHTML=`
      <main class="sbid-powertoys-options__dialog" role="dialog" aria-modal="true" aria-labelledby="sbid-powertoys-options-title">
        <div class="sbid-powertoys-options__panel">
          <header class="sbid-powertoys-options__header">
            <h2 class="sbid-powertoys-options__title" id="sbid-powertoys-options-title">sBidPowerToys</h2>
            <nav class="sbid-powertoys-options__menu" aria-label="Opcions de sBidPowerToys">
              <button class="sbid-powertoys-options__menu-button sbid-powertoys-button sbid-powertoys-button--primary" data-action="dashboard" type="button" aria-pressed="true">Dashboard</button>
              <button class="sbid-powertoys-options__menu-button sbid-powertoys-button sbid-powertoys-button--outline-secondary" data-action="acords" type="button" aria-pressed="false">Veure acords</button>
            </nav>
            <div class="sbid-powertoys-options__accions">
              <button class="sbid-powertoys-options__reload" data-action="recarrega-tot" type="button" aria-label="Recarrega tot" title="Torna a consultar totes les dades i descarta tot el que hi ha desat al navegador"><span aria-hidden="true">\u27F3</span><span class="sbid-powertoys-options__reload-text">Recarrega tot</span></button>
              <button class="sbid-powertoys-options__close" type="button" aria-label="Tancar sBidPowerToys"><span aria-hidden="true">\xD7</span></button>
            </div>
          </header>
          <div class="sbid-powertoys-options__content"></div>
        </div>
      </main>
    `,this.document.body.append(this.root,this.overlay),this.openButton=this.root.querySelector(".sbid-powertoys-options__button"),this.dashboardButton=this.overlay.querySelector('[data-action="dashboard"]'),this.agreementsButton=this.overlay.querySelector('[data-action="acords"]'),this.closeButton=this.overlay.querySelector(".sbid-powertoys-options__close"),this.reloadButton=this.overlay.querySelector('[data-action="recarrega-tot"]'),this.content=this.overlay.querySelector(".sbid-powertoys-options__content"),this.updateButtonAvailability(),this.openButton.addEventListener("click",()=>this.openOverlay()),this.dashboardButton.addEventListener("click",()=>{this.showDashboard(),this.desaNavegacio()}),this.agreementsButton.addEventListener("click",()=>{this.showAgreements(),this.desaNavegacio()}),this.reloadButton.addEventListener("click",()=>this.recarregaTot()),this.closeButton.addEventListener("click",()=>this.closeOverlay()),this.overlay.addEventListener("click",e=>{e.target===this.overlay&&this.closeOverlay()}),this.document.addEventListener("keydown",e=>{e.key==="Escape"?this.closeOverlay():e.key==="Tab"&&!this.overlay.hidden&&this.keepFocusInOverlay(e)}),this.document.defaultView?.addEventListener("beforeunload",()=>this.desaNavegacio()))}openOverlay(){if(this.updateButtonAvailability(),!this.overlay||this.openButton.disabled)return;this.overlay.hidden=!1,this.openButton.setAttribute("aria-expanded","true");let e=null;try{e=this.estatNavegacio?.recupera?.()??null}catch{e=null}e&&this.restauraVista(e)||(e&&this.estatNavegacio?.esborra?.(),this.showDashboard()),this.dashboardButton.focus()}restauraVista(e){if(typeof this.onRestaurar=="function"){let t=!1;try{t=this.onRestaurar(e,this.content)}catch{t=!1}return t?(this.updateNavigation(this.vistaDeNavegacio(e)),!0):!1}return e.vista==="dashboard"?(this.updateNavigation("dashboard"),this.onDashboard(this.content,{restauracio:e}),!0):e.vista==="acords"?(this.updateNavigation("acords"),this.onListAgreements(this.content,{restauracio:e}),!0):!1}vistaDeNavegacio(e){return e.vista==="acords"||e.vista==="quadern"&&e.vistesOrigen?.[0]==="acords"?"acords":"dashboard"}desaNavegacio(){this.onDesaNavegacio?.()}async recarregaTot(){if(!(this.recarregant||!this.reloadButton)){this.recarregant=!0,this.reloadButton.disabled=!0;try{await this.onRecarregaTot(),this.updateNavigation("dashboard"),await this.showDashboard({forca:!0})}finally{this.recarregant=!1,this.reloadButton&&(this.reloadButton.disabled=!1)}}}showDashboard(e=null){return this.updateNavigation("dashboard"),e?this.onDashboard(this.content,e):this.onDashboard(this.content)}showAgreements(e=null){return this.updateNavigation("acords"),e?this.onListAgreements(this.content,e):this.onListAgreements(this.content)}updateNavigation(e){let t=e==="dashboard";this.dashboardButton?.classList.toggle("sbid-powertoys-button--primary",t),this.dashboardButton?.classList.toggle("sbid-powertoys-button--outline-primary",!t),this.dashboardButton?.setAttribute("aria-pressed",String(t)),this.agreementsButton?.classList.toggle("sbid-powertoys-button--secondary",!t),this.agreementsButton?.classList.toggle("sbid-powertoys-button--outline-secondary",t),this.agreementsButton?.setAttribute("aria-pressed",String(!t))}closeOverlay(){this.overlay&&!this.overlay.hidden&&(this.onDesaNavegacio?.(),this.overlay.hidden=!0,this.openButton.setAttribute("aria-expanded","false"),this.openButton.focus())}updateButtonAvailability(){if(!this.openButton)return;let e=!!this.document.getElementById("loginForm");this.openButton.disabled=e,e?(this.openButton.title="Inicia sessi\xF3 per activar sBidPowerToys",this.memoriaCau?.esborraTot?.(),this.estatNavegacio?.esborra?.()):this.openButton.removeAttribute("title")}keepFocusInOverlay(e){let t=[...this.overlay.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])')].filter(a=>!a.hidden&&!a.closest("[hidden]")&&a.getAttribute("aria-hidden")!=="true");if(t.length===0){e.preventDefault();return}let s=t[0],r=t.at(-1),o=this.document.activeElement;(!this.overlay.contains(o)||e.shiftKey&&o===s||!e.shiftKey&&o===r)&&(e.preventDefault(),(e.shiftKey?r:s).focus())}};var re="https://www.empresaiformacio.org/sBid/modules/GestioFuncioConveni",se=`${re}?moduleaction=show&clearBackStack=true`,M=class{constructor({document:e,timeoutMs:t=3e4}={}){this.document=e,this.timeoutMs=t,this.consultaEnCurs=null}acordsActualsIAdjacents(){return this.consultaEnCurs||(this.consultaEnCurs=this.consulta().finally(()=>{this.consultaEnCurs=null})),this.consultaEnCurs}async consulta(){if(!this.document?.body)throw new Error("Cal un document de sBid carregat per consultar acords.");let e=this.document.createElement("iframe");e.hidden=!0,e.title="Consulta interna d\u2019acords";try{await this.navega(e,()=>{e.src=se,this.document.body.append(e)});let t=this.cursosAConsultar(e.contentDocument),s=[];for(let[r,o]of t.entries()){r>0&&await this.navega(e,()=>{e.src=se}),await this.enviaCerca(e,1,o);let a=this.nombrePagines(e.contentDocument);s.push(...this.extreuAcords(e.contentDocument,o));for(let i=2;i<=a;i+=1)await this.enviaCerca(e,i),s.push(...this.extreuAcords(e.contentDocument,o))}return s}finally{e.remove()}}navega(e,t){return new Promise((s,r)=>{let o=this.document.defaultView,a=l=>{o.clearTimeout(d),e.removeEventListener("load",i),e.removeEventListener("error",n),l?r(l):s()},i=()=>{try{this.formulari(e.contentDocument),a()}catch(l){a(l)}},n=()=>a(new Error("No s\u2019ha pogut carregar la p\xE0gina d\u2019acords.")),d=o.setTimeout(()=>{a(new Error("sBid no ha respost a la cerca d\u2019acords."))},this.timeoutMs);e.addEventListener("load",i),e.addEventListener("error",n);try{t()}catch(l){a(l)}})}formulari(e){let t=e?.querySelector("form#workingForm");if(!t)throw new Error("No s\u2019ha trobat el formulari d\u2019acords. Comprova la sessi\xF3 de sBid.");return t}selectorCurs(e){let t=this.formulari(e).querySelector('select[name="curs"]');if(!t)throw new Error("No s\u2019ha trobat el selector de curs.");return t}cursosAConsultar(e){let t=this.selectorCurs(e),s=t.value;if(!/^\d+$/.test(s)||!Number.isSafeInteger(Number(s)))throw new Error("No s\u2019ha pogut determinar el curs actual dels acords.");let r=Array.from(t.options);return[Number(s),Number(s)-1,Number(s)+1].map(o=>r.find(a=>a.value===String(o))).filter(Boolean).map(o=>o.text.trim())}enviaCerca(e,t,s=null){return this.navega(e,()=>{let r=this.formulari(e.contentDocument),o=r.querySelector('[name="moduleaction"]'),a=r.querySelector("#query_page");if(!o||!a)throw new Error("El formulari d\u2019acords no cont\xE9 els camps de cerca i paginaci\xF3.");if(r.action=re,r.method="post",r.target="_self",o.value="consultaConveni",a.value=t===1?"":String(t),s!==null){let i=this.selectorCurs(e.contentDocument),n=Array.from(i.options).find(d=>d.text.trim()===s);if(!n?.value)throw new Error(`No s\u2019ha trobat el curs ${s} al formulari d\u2019acords.`);i.value=n.value,typeof e.contentWindow.canviarCurs=="function"&&e.contentWindow.canviarCurs()}e.contentWindow.HTMLFormElement.prototype.submit.call(r)})}nombrePagines(e){let t=Array.from(e.querySelectorAll("[onclick], [href]")).flatMap(o=>[o.getAttribute("onclick"),o.getAttribute("href")]),s=[e.documentElement.outerHTML,...t].join(" "),r=Array.from(s.matchAll(/novaPag\(\s*(\d+)\s*\)/g),o=>Number(o[1]));return Math.max(1,...r)}atributsCella(e){return[e,...e.querySelectorAll("*")].flatMap(t=>Array.from(t.attributes,s=>s.value)).join(" ")}extreuAcords(e,t=""){let s=e.querySelector("tbody")?.rows??[],r=/doVeure(?:Conveni|Quadern(?:VET)?)\s*\(/,o=[];for(let a of Array.from(s)){let i=Array.from(a.cells),n=i.findIndex(m=>r.test(this.atributsCella(m)));if(n===-1){if(i.length<9)continue;n=8}if(i.length<7||n<7)continue;let d=i.map(m=>m.textContent.replace(/\s+/g," ").trim()),l=this.atributsCella(i[n]),c=l.match(/doVeureConveni\(\s*['"]([^'"]*)['"]\s*,\s*['"]([^'"]*)['"]\s*,\s*['"]([^'"]*)['"]\s*\)/),h=l.match(/doVeureQuadern(?:VET)?\(\s*['"]([^'"]*)['"]/),u=d.slice(7,n);o.push({codi:d[0],curs:t,estudi:d[1],tipus:d[2],estat:d[3],data_inici:d[4],data_fi:d[5],alumne:d[6],responsabilitat_ss:u.length?u.join(" "):null,codi_provisional:c?c[2].trim():null,programa:c?c[3].trim():null,quadern_id:h?h[1].trim():null})}return o}};var B="sbid-powertoys:v1:";var X="dashboard",q="acords",C=b=>`quadern:${b}`,L=class{constructor({emmagatzematge:e,usuari:t="anonim",ara:s=()=>Date.now(),ttlMs:r=6e5}={}){this.emmagatzematge=e,this.usuari=String(t||"anonim"),this.ara=s,this.ttlMs=r,this.generacio=0,this.emmagatzematgeResolt=void 0}clauCompleta(e){return`${B}${this.usuari}:${e}`}async obte(e,t,{forca:s=!1}={}){if(!s){let a=this.llegeix(e);if(a)return{dades:a.dades,deCau:!0,minuts:a.minuts}}let r=this.generacio,o=await t();return r===this.generacio&&this.desa(e,o),{dades:o,deCau:!1,minuts:0}}llegeix(e){let t=this.emmagatzematgeSegur();if(!t)return null;let s=this.clauCompleta(e),r;try{r=t.getItem(s)}catch{return null}if(r==null)return null;let o;try{o=JSON.parse(r)}catch{return this.esborraClau(s),null}if(!o||typeof o!="object"||Array.isArray(o)||typeof o.desat!="number"||!Number.isFinite(o.desat)||!Object.prototype.hasOwnProperty.call(o,"dades"))return this.esborraClau(s),null;let i=this.ara()-o.desat;return i<0||i>=this.ttlMs?(this.esborraClau(s),null):{dades:o.dades,minuts:Math.floor(i/6e4)}}desa(e,t){let s=this.emmagatzematgeSegur();if(!s)return!1;try{return s.setItem(this.clauCompleta(e),JSON.stringify({desat:this.ara(),dades:t})),!0}catch{return!1}}esborraTot(){this.generacio+=1;let e=this.emmagatzematgeSegur();if(!e)return;let t=[];try{for(let s=0;s<e.length;s+=1){let r=e.key(s);typeof r=="string"&&r.startsWith(B)&&t.push(r)}}catch{return}for(let s of t)this.esborraClau(s)}esborraClau(e){let t=this.emmagatzematgeSegur();if(t)try{t.removeItem(e)}catch{}}emmagatzematgeSegur(){if(this.emmagatzematge!==void 0)return this.validaEmmagatzematge(this.emmagatzematge);if(this.emmagatzematgeResolt===void 0)try{this.emmagatzematgeResolt=globalThis.localStorage??null}catch{this.emmagatzematgeResolt=null}return this.validaEmmagatzematge(this.emmagatzematgeResolt)}validaEmmagatzematge(e){return!e||typeof e.getItem!="function"||typeof e.setItem!="function"||typeof e.removeItem!="function"?null:e}};function N(b){return String(b??"").normalize("NFD").replace(/\p{Diacritic}/gu,"").toLocaleLowerCase("ca").trim().replace(/\s+/g," ")}function z(b){let e=N(b);return e?e.split(" "):[]}function R(b,e){return e.every(t=>b.includes(t))}var ae="Les dades es reconsultaran passats 10 min o abans amb \xABActualitza\xBB o \xABRecarrega tot\xBB.",O=class{constructor({document:e,datasource:t,detallQuadern:s,logger:r,memoriaCau:o=null,onCanviaVista:a=()=>{}}={}){this.document=e,this.datasource=t,this.detallQuadern=s,this.logger=r,this.memoriaCau=o,this.onCanviaVista=a,this.root=null,this.carregant=!1,this.consulta=0,this.acords=[],this.filesAcords=[],this.taulaAcords=null,this.searchInput=null,this.searchClear=null,this.searchSummary=null,this.searchTimer=null,this.scrollLlista=0,this.botoDe=new Map,this.columnes=[["codi","Codi"],["curs","Curs"],["estudi","Estudi"],["tipus","Tipus"],["estat","Estat"],["data_inici","Data d\u2019inici"],["data_fi","Data de fi"],["alumne","Alumne"],["responsabilitat_ss","Responsabilitat SS"],["codi_provisional","Codi provisional"],["programa","Programa"],["quadern_id","ID del quadern"]]}asseguraRoot(){this.root||(this.root=this.document.createElement("section"),this.root.className="sbid-powertoys-acords",this.root.setAttribute("aria-label","Llista d\u2019acords"),this.root.innerHTML=`
      <h3>Acords</h3>
      <p class="sbid-powertoys-acords__intro">Clica l\u2019ID del quadern per consultar-ne les dades.</p>
      <div class="sbid-powertoys-acords__accions">
        <button class="sbid-powertoys-button sbid-powertoys-button--primary" type="button">Actualitza els acords</button>
        <div class="sbid-powertoys-cerca" role="search" aria-labelledby="sbid-powertoys-acords-cerca-etiqueta">
          <label class="sbid-powertoys-cerca__label" id="sbid-powertoys-acords-cerca-etiqueta" for="sbid-powertoys-acords-cerca-input">Cerca un alumne</label>
          <div class="sbid-powertoys-cerca__controls">
            <input class="sbid-powertoys-cerca__input" id="sbid-powertoys-acords-cerca-input" type="search" placeholder="Nom o cognoms de l\u2019alumne" title="Escriu una part del nom o dels cognoms. La cerca no distingeix maj\xFAscules ni accents." maxlength="200" autocomplete="off" autocapitalize="none" spellcheck="false" enterkeyhint="search" aria-controls="sbid-powertoys-acords-resultats">
            <button class="sbid-powertoys-button sbid-powertoys-button--outline-secondary sbid-powertoys-cerca__neteja" type="button" aria-label="Neteja la cerca" title="Neteja la cerca i mostra tots els resultats" hidden>Neteja</button>
          </div>
        </div>
      </div>
      <p class="sbid-powertoys-status" role="status" aria-live="polite"></p>
      <p class="sbid-powertoys-acords__error sbid-powertoys-error" role="alert"></p>
      <p class="sbid-powertoys-cerca__resum" role="status" aria-live="polite" aria-atomic="true"></p>
      <div class="sbid-powertoys-acords__resultats sbid-powertoys-table-region" id="sbid-powertoys-acords-resultats" role="region" aria-label="Resultats dels acords"></div>
    `,this.refreshButton=this.root.querySelector("button"),this.status=this.root.querySelector('[role="status"]'),this.error=this.root.querySelector('[role="alert"]'),this.results=this.root.querySelector(".sbid-powertoys-acords__resultats"),this.searchBox=this.root.querySelector(".sbid-powertoys-cerca"),this.searchInput=this.root.querySelector(".sbid-powertoys-cerca__input"),this.searchClear=this.root.querySelector(".sbid-powertoys-cerca__neteja"),this.searchSummary=this.root.querySelector(".sbid-powertoys-cerca__resum"),this.refreshButton.addEventListener("click",()=>this.carrega({forca:!0})),this.searchInput.addEventListener("input",()=>this.enCanviaCerca()),this.searchInput.addEventListener("search",()=>this.enCanviaCerca({immediat:!0})),this.searchInput.addEventListener("keydown",e=>{e.key==="Enter"&&(e.preventDefault(),this.enCanviaCerca({immediat:!0}))}),this.searchClear.addEventListener("click",()=>this.netejaCerca({enfocar:!0})),this.searchBox.addEventListener("keydown",e=>{e.key==="Escape"&&this.searchInput.value!==""&&(e.preventDefault(),e.stopPropagation(),this.netejaCerca({enfocar:!0}))}))}render(e,{forca:t=!1}={}){return this.detallQuadern?.desmunta(),this.asseguraRoot(),this.root.parentElement!==e&&e.replaceChildren(this.root),this.carrega({forca:t})}restaura(e,t={}){let s=this.memoriaCau?.llegeix?.(q);if(!s||!Array.isArray(s.dades))return!1;this.consulta+=1,this.detallQuadern?.desmunta(),this.asseguraRoot(),this.root.parentElement!==e&&e.replaceChildren(this.root),this.carregant=!1,this.refreshButton.disabled=!1,this.results.setAttribute("aria-busy","false"),this.error.textContent="",this.searchInput.value=typeof t.cerca=="string"?t.cerca.slice(0,200):"",this.searchClear.hidden=this.searchInput.value==="",this.acords=s.dades,s.dades.length?this.mostraAcords(s.dades):(this.results.replaceChildren(),this.results.removeAttribute("tabindex"),this.botoDe=new Map,this.filesAcords=[],this.taulaAcords=null,this.aplicaCerca()),this.status.textContent=this.textEstat(s.dades,s.minuts),this.status.title=ae;let r=Number.isFinite(t.scroll)?t.scroll:0;return this.scrollLlista=r,e.scrollTop=r,!0}textEstat(e,t=0){let s=Number.isFinite(t)&&t>0?` fa ${t} min`:"";if(e.length===0)return s?`No s\u2019ha trobat cap acord (${s.trim()}).`:"No s\u2019ha trobat cap acord.";let r=e.length===1?"1 acord carregat":`${e.length} acords carregats`;return s?`${r}${s}`:`${r}.`}async carrega({forca:e=!1}={}){if(this.carregant&&!e)return;let t=++this.consulta;this.carregant=!0,this.refreshButton.disabled=!0,this.results.setAttribute("aria-busy","true"),this.results.removeAttribute("tabindex"),this.results.replaceChildren(),this.error.textContent="",this.netejaResumCerca({pendent:!0}),this.status.textContent="Carregant els acords del curs actual i dels cursos adjacents\u2026";try{let s,r;if(this.memoriaCau){let o=await this.memoriaCau.obte(q,()=>this.datasource.acordsActualsIAdjacents(),{forca:e});s=o.dades,r=o.minuts}else s=await this.datasource.acordsActualsIAdjacents(),r=0;if(t!==this.consulta)return;this.acords=s,s.length===0?(this.botoDe=new Map,this.filesAcords=[],this.taulaAcords=null,this.aplicaCerca(),this.status.textContent=this.textEstat(s,r)):(this.mostraAcords(s),this.status.textContent=this.textEstat(s,r)),this.status.title=ae}catch(s){if(t!==this.consulta)return;this.status.textContent="",this.netejaResumCerca(),this.error.textContent=`No s\u2019han pogut carregar els acords. ${s?.message||"Comprova la connexi\xF3 i la sessi\xF3 de sBid."} Pots tornar-ho a intentar amb \xABActualitza els acords\xBB.`,this.logger?.error("Error en carregar la llista d\u2019acords",s)}finally{t===this.consulta&&(this.carregant=!1,this.refreshButton.disabled=!1,this.results.setAttribute("aria-busy","false"))}}acordPerQuadern(e){return this.acords.find(t=>String(t?.quadern_id??"").trim()===String(e))??null}obreQuadern(e,t=this.botoDe.get(e)){if(!this.root||!this.detallQuadern)return;let s=this.root.parentElement;s&&(this.scrollLlista=s.scrollTop,this.detallQuadern.render(s,e,()=>{this.detallQuadern.desmunta(),s.replaceChildren(this.root),(t??this.botoDe.get(e))?.focus(),s.scrollTop=this.scrollLlista,this.onCanviaVista?.()}),this.onCanviaVista?.())}mostraAcords(e){this.botoDe=new Map,this.filesAcords=[];let t=this.document.createElement("table");t.className="sbid-powertoys-table";let s=t.createCaption();s.className="sbid-powertoys-table__caption",s.textContent="Acords del curs actual i dels cursos adjacents disponibles";let r=t.createTHead().insertRow();for(let[,a]of this.columnes){let i=this.document.createElement("th");i.scope="col",i.textContent=a,r.append(i)}let o=t.createTBody();for(let a of e){let i=o.insertRow();this.filesAcords.push({acord:a,row:i,nomNormalitzat:N(a?.alumne)});for(let[n]of this.columnes){let d=i.insertCell();if(d.textContent=a[n]??"\u2014",n==="quadern_id"&&this.detallQuadern){let l=String(a.quadern_id??"").trim();if(/^\d+$/.test(l)&&!/^0+$/.test(l)){let c=this.document.createElement("button");c.type="button",c.className="sbid-powertoys-acords__quadern sbid-powertoys-button sbid-powertoys-button--link",c.textContent=l,c.setAttribute("aria-label",`Veure el quadern ${l}`),c.addEventListener("click",()=>this.obreQuadern(a,c)),d.replaceChildren(c),this.botoDe.set(a,c)}else d.title="Aquest acord no t\xE9 cap quadern disponible."}}}this.taulaAcords=t,this.results.replaceChildren(t),this.results.tabIndex=0,this.aplicaCerca()}netejaResumCerca({pendent:e=!1}={}){if(!this.searchSummary)return;this.searchSummary.classList.remove("sbid-powertoys-cerca__resum--buit");let t=this.searchInput?.value.trim()??"";this.searchSummary.textContent=e&&t?"La cerca s\u2019aplicar\xE0 quan acabi la c\xE0rrega.":""}actualitzaResumCerca(e,t){if(this.searchSummary){if(this.searchSummary.classList.remove("sbid-powertoys-cerca__resum--buit"),e.length===0||this.filesAcords.length===0){this.searchSummary.textContent="";return}if(t===0){this.searchSummary.classList.add("sbid-powertoys-cerca__resum--buit");let s=String(this.searchInput?.value??"").trim();this.searchSummary.textContent=`No s\u2019ha trobat cap alumne que coincideixi amb \xAB${s}\xBB. Prova amb un altre nom o neteja la cerca.`;return}this.searchSummary.textContent=t===1?"1 acord coincideix amb la cerca.":`${t} acords coincideixen amb la cerca.`}}aplicaCerca({interaccio:e=!1}={}){if(!this.root)return;let t=z(this.searchInput?.value),s=0;for(let{row:r,nomNormalitzat:o}of this.filesAcords){let a=t.length>0&&!R(o,t);r.hidden=a,a||(s+=1)}if(this.taulaAcords&&this.results.contains(this.taulaAcords)){let r=t.length>0&&s===0;this.taulaAcords.hidden=r,r?this.results.removeAttribute("tabindex"):this.results.tabIndex=0}this.actualitzaResumCerca(t,s),e&&this.onCanviaVista?.()}netejaCerca({enfocar:e=!1,desa:t=!0}={}){this.searchInput&&(this.searchTimer&&(clearTimeout(this.searchTimer),this.searchTimer=null),this.searchInput.value="",this.searchClear.hidden=!0,this.aplicaCerca(),this.searchSummary&&(this.searchSummary.textContent="Es mostren tots els acords."),e&&this.searchInput.focus({preventScroll:!0}),t&&this.onCanviaVista?.())}enCanviaCerca({immediat:e=!1}={}){if(this.searchClear.hidden=this.searchInput.value==="",this.searchTimer&&(clearTimeout(this.searchTimer),this.searchTimer=null),e){this.aplicaCerca({interaccio:!0});return}this.searchTimer=setTimeout(()=>{this.searchTimer=null,this.aplicaCerca({interaccio:!0})},150)}};var ne="https://www.empresaiformacio.org/sBid/modules/QuadernManagement",P=class{constructor({document:e,fetch:t=e?.defaultView?.fetch?.bind(e.defaultView),timeoutMs:s=3e4}={}){this.document=e,this.fetch=t,this.timeoutMs=s}async consultaQuadern(e,t=null){e=this.identificador(e,"quadern_id"),t=t===null?this.programaDelQuadern(e):this.identificador(t,"programa");let s=this.document?.defaultView;if(!s||typeof this.fetch!="function")throw new Error("Cal un document de sBid carregat i fetch per consultar un quadern.");let r=new URL(ne);r.searchParams.set("moduleaction","showQuadern"),r.searchParams.set("quadernId",e),t!==null&&r.searchParams.set("newSystem",t);let o=new s.AbortController,a=s.setTimeout(()=>o.abort(),this.timeoutMs);try{let i=await this.fetch(r.href,{credentials:"same-origin",signal:o.signal});if(!i.ok)throw new Error(`sBid ha retornat HTTP ${i.status} en consultar el quadern.`);let n=await i.text(),d=new s.DOMParser().parseFromString(n,"text/html");try{return this.extreuQuadern(d,e,t)}catch(l){if(t!==null)throw l;let c=l?.message??String(l);throw new Error(`${c} Si cal el programa, indica'l com a segon argument (newSystem, no el curs).`,{cause:l})}}catch(i){if(o.signal.aborted)throw new Error(`sBid no ha respost a la consulta del quadern ${e}.`,{cause:i});let n=i?.message??String(i);throw new Error(`No s'ha pogut consultar quadernId=${e}: ${n}`,{cause:i})}finally{s.clearTimeout(a)}}identificador(e,t){if(typeof e=="number"&&!Number.isSafeInteger(e))throw new Error(`${t} ha de ser un enter positiu segur o una cadena de d\xEDgits.`);let s=String(e).trim();if(!/^\d+$/.test(s)||/^0+$/.test(s))throw new Error(`${t} ha de ser un enter positiu.`);return s}programaDelQuadern(e){let t=this.document?.querySelectorAll("[onclick], [href], script")??[];for(let s of t){let r=[s.getAttribute("onclick"),s.getAttribute("href")];s.tagName==="SCRIPT"&&r.push(s.textContent);for(let o of r)for(let a of(o??"").matchAll(/\bdoVeureQuadern\(\s*['"](\d+)['"]\s*,\s*['"](\d+)['"]/g))if(a[1]===e)return this.identificador(a[2],"programa")}return null}text(e){return e?e.nodeType===3?e.textContent.replace(/\s+/g," ").trim():[1,9,11].includes(e.nodeType)?Array.from(e.childNodes,t=>this.text(t)).join(" ").replace(/\s+/g," ").trim():"":""}camps(e){let t=[];for(let s of e?.querySelectorAll("label")??[]){let r=s.nextElementSibling,a=(r?.matches(".form-control-static, .form-control-plaintext")?r:r?.querySelector(".form-control-static, .form-control-plaintext"))??r;a&&t.push([this.text(s).replace(/:+$/,""),this.text(a)])}return Object.fromEntries(t)}hores(e){let t=/^([+-]?\d+(?:[.,]\d+)?)\s*(?:h\s*(\d+)\s*min)?\s*h?$/i.exec((e??"").trim());if(!t)return null;let s=Number(t[1].replace(",","."));return Number.isFinite(s)?s+(t[2]===void 0?0:Number(t[2])/60):null}comptadorsHores(e){let t=new Map(Array.from(e?.querySelectorAll("label")??[],s=>[this.text(s).replace(/:+$/,"").trim(),this.text(s.nextElementSibling)]));return Object.fromEntries([["hores_informades","Hores informades"],["hores_validades","Hores validades"],["hores_restants_per_informar","Hores restants per informar"],["hores_restants_per_validar","Hores restants per validar"]].map(([s,r])=>[s,this.hores(t.get(r))]))}extreuQuadern(e,t,s=null){t=this.identificador(t,"quadern_id");let r=Array.from(e.querySelectorAll("script")).flatMap(h=>Array.from(h.textContent.matchAll(/\bvar\s+quadern\s*=\s*(\d+)\s*;/g),u=>u[1])),o=e.cloneNode(!0);o.querySelectorAll("script, style, noscript, .modal").forEach(h=>h.remove());let a=o.querySelector('form#workingForm[action*="QuadernManagement"]');if(!a){let h=[...new Set(Array.from(o.querySelectorAll(".alert-danger"),m=>this.text(m)).filter(Boolean))],u=h.length?`sBid ha retornat: ${h.join("; ")}`:"No s'ha rebut la fitxa del quadern.";throw new Error(`${u} S'ha consultat quadernId=${t}. Cal l'ID intern del quadern (columna QUADERN de llista acords), no el codi de l'acord (columna CODI). Comprova tamb\xE9 la sessi\xF3 de sBid.`)}if(r.some(h=>h!==t))throw new Error("La resposta correspon a un altre quadern.");let i=o.querySelector('input[name="cod_alumne_pk"]')?.getAttribute("value")??null,n=new Map(Array.from(o.querySelectorAll(".tab-pane"),h=>[h.id,h]));a.querySelectorAll(".tab-pane").forEach(h=>h.remove());let d=this.camps(a);if(!["Estat Quadern","Alumne/a","Estudi"].every(h=>d[h]))throw new Error("La resposta no cont\xE9 les dades principals del quadern.");let l=[],c="";for(let h of n.get("conveniTab")?.querySelectorAll(".label-info, tr")??[]){if(h.matches(".label-info")&&/^\d{4}\/\d{4}$/.test(this.text(h))&&(c=this.text(h)),h.tagName!=="TR")continue;let u=Object.fromEntries(Array.from(h.cells).filter(p=>p.tagName==="TD").map(p=>[p.getAttribute("data-title"),p]));if(!["DOCUMENT","DATES","ESTAT","REALS/ESTIMADES"].every(p=>u[p]))continue;let m=this.text(u["REALS/ESTIMADES"]).split("/");l.push({curs:c,document:this.text(u.DOCUMENT.querySelector("a")??u.DOCUMENT),dates:this.text(u.DATES),estat:this.text(u.ESTAT),dades_reals:m.length<=2?this.hores(m[0]):null,dades_estimades:m.length===2?this.hores(m[1]):null,accions:Array.from(u.ACCIONS?.querySelectorAll("button, a")??[],p=>this.text(p)).filter(Boolean)})}return{quadern_id:t,programa:s,alumne_id:i,dades:d,acords:l,...this.comptadorsHores(n.get("conveniTab")),qualificacio:this.camps(n.get("qualificacioTab")),resolucions:this.text(n.get("resolucioTab")),reconeixements:this.text(n.get("reconocimientoTab"))}}};function A(){let b=new Date,e=String(b.getMonth()+1).padStart(2,"0"),t=String(b.getDate()).padStart(2,"0");return`${b.getFullYear()}-${e}-${t}`}function E(b){let e=/^(\d{4})-(\d{2})-(\d{2})$/.exec(String(b??""));if(!e)return String(b??"\u2014");let[,t,s,r]=e;return`${r}/${s}/${t}`}var de="https://www.empresaiformacio.org/sBid/modules/Agenda",Q=class{constructor({document:e,fetch:t=e?.defaultView?.fetch?.bind(e.defaultView),timeoutMs:s=3e4,limitMesos:r=12}={}){this.document=e,this.fetch=t,this.timeoutMs=s,this.limitMesos=r}async ultimDiaMarcat(e){return this.recorreMesosEndarrere(e,this.mesActual())}async resumDies(e,{des:t=null,fins:s=null,mesosOmesos:r=new Set}={}){let o=A(),a=m=>/^\d{4}-\d{2}-\d{2}$/.test(m??"")?m.slice(0,7).replace("-",""):null,i=a(t),n=a(s),d=this.mesActual();n&&n<d&&(d=n);let l=null,c=0,h=!1,u=0;for(;e&&u<this.limitMesos&&(!i||d>=i);){if(r.has(d))l||(h=!0);else{let{dies:m}=await this.consultaMes(e,d);if(h||(l??=this.maximInfo(m)),c+=m.filter(p=>p.estat==="tasques"&&p.data<o).length,!i&&!m.some(p=>p.estat==="tasques"||p.estat==="info"))break}u+=1,d=this.mesAnterior(d)}return{ultim:l,ultimDesconegut:h,noInformats:c}}async recorreMesosEndarrere(e,t){let s=t,r=0;for(;e&&r<this.limitMesos;){let o=await this.consultaMes(e,s);r+=1;let a=this.maximInfo(o.dies);if(a)return a;s=this.mesAnterior(s)}return null}async consultaMes(e,t){e=this.entitat(e),t=this.mesValid(t);let s=this.document?.defaultView;if(!s||typeof this.fetch!="function")throw new Error("Cal un document de sBid carregat i fetch per consultar l\u2019agenda.");let r=`${t}01000000`,o=new s.AbortController,a=s.setTimeout(()=>o.abort(),this.timeoutMs);try{let i=await this.fetch(de,{method:"POST",credentials:"same-origin",headers:{"Content-Type":"application/x-www-form-urlencoded"},body:`moduleaction=diesMarcatsMesAjaxAlumne&entityAlumne=${e}&dia=${r}`,signal:o.signal});if(!i.ok)throw new Error(`sBid ha retornat HTTP ${i.status} en consultar el mes ${t}.`);let n=await i.text();if(/<head/i.test(n))throw new Error("La sessi\xF3 de sBid ha caducat.");let d=this.diesDeResposta(n,t);if(!d.length&&n.replace(/\s/g,""))throw new Error(`Resposta inesperada en consultar el mes ${t}: ${n.trim().slice(0,120)}`);return d.sort((l,c)=>l.dia-c.dia),{mes:t,dies:d,resum:this.comptaResum(d)}}catch(i){if(o.signal.aborted)throw new Error(`sBid no ha respost a la consulta del mes ${t}.`,{cause:i});let n=i?.message??String(i);throw new Error(`No s\u2019ha pogut consultar el mes ${t}: ${n}`,{cause:i})}finally{s.clearTimeout(a)}}entitat(e){let t=String(e??"").trim();if(!/^\d+$/.test(t)||/^0+$/.test(t))throw new Error("entity_alumne ha de ser una cadena de d\xEDgits.");return t}mesValid(e){let t=String(e??"").trim(),s=Number(t.slice(4,6));if(!/^\d{6}$/.test(t)||s<1||s>12)throw new Error("mes ha de tenir el format YYYYMM amb un mes entre 01 i 12.");return t}mesAnterior(e){e=this.mesValid(e);let t=Number(e.slice(0,4)),s=Number(e.slice(4,6));return s===1?`${t-1}12`:`${t}${String(s-1).padStart(2,"0")}`}mesSeguent(e){e=this.mesValid(e);let t=Number(e.slice(0,4)),s=Number(e.slice(4,6));return s===12?`${t+1}01`:`${t}${String(s+1).padStart(2,"0")}`}mesActual(){let e=new Date;return`${e.getFullYear()}${String(e.getMonth()+1).padStart(2,"0")}`}diesDeResposta(e,t){let s=new Map,r=new Date(Number(t.slice(0,4)),Number(t.slice(4,6)),0).getDate();for(let o of String(e).replace(/\s/g,"").split(",").filter(Boolean)){let a=/^(\d+)-(AgCell\w+)$/.exec(o);if(!a)continue;let i=Number(a[1]);if(!Number.isInteger(i)||i<1||i>r)continue;let n=a[2];(!s.get(i)||n==="AgCellSelected")&&s.set(i,this.diaDeClasse(i,n,t))}return[...s.values()]}diaDeClasse(e,t,s){return{data:this.dataIso(s,e),dia:e,estat:this.estatCel(t),classe:t}}comptaResum(e){let t={marcat:0,tasques:0,festa:0,info:0,baixa:0,buit:0};for(let s of e)t[s.estat]+=1;return t}dataIso(e,t){return/^\d{6}$/.test(e??"")?`${e.slice(0,4)}-${e.slice(4,6)}-${String(t).padStart(2,"0")}`:null}estatCel(e){return e.includes("AgCellSelected")?"marcat":e.includes("AgCellData")?"tasques":e.includes("AgCellFesta")?"festa":e.includes("AgCellInfo")?"info":e.includes("AgCellBaixa")?"baixa":"buit"}maximInfo(e){let t=e.filter(s=>s.estat==="info");return t.length?t[t.length-1].data:null}};var le="https://www.empresaiformacio.org/sBid/modules/Tasques";var j=class{constructor({document:e,fetch:t=e?.defaultView?.fetch?.bind(e.defaultView),timeoutMs:s=3e4}={}){this.document=e,this.fetch=t,this.timeoutMs=s,this.consultaEnCurs=null}informesPeriodics(){return this.consultaEnCurs||(this.consultaEnCurs=this.consulta().finally(()=>{this.consultaEnCurs=null})),this.consultaEnCurs}async consulta(){if(!this.document?.defaultView||typeof this.fetch!="function")throw new Error("Cal un document de sBid carregat i fetch per consultar els informes peri\xF2dics.");await this.envia({moduleaction:"show",avuiAnyMes:"",diaMarcat:"",notificacioTascaPk:"",cod_centre_treball_pk:"",tipusTasques:"",data_desde:"",data_fins:"",estat:"P",professor:""},"el m\xF2dul de tasques");let e=await this.envia({moduleaction:"search",qid:"",tipusTasques:"1",data_desde:"",data_fins:"",estat:"",professor:""},"la p\xE0gina 1"),t=this.extreuInformes(e),s=this.nombrePagines(e);for(let r=2;r<=s;r+=1){let o=this.campsPaginacio(e);e=await this.envia({...o,moduleaction:"search",page:String(r)},`la p\xE0gina ${r}`),t.push(...this.extreuInformes(e))}return t}async envia(e,t){let s=this.document.defaultView,r=new s.AbortController,o=s.setTimeout(()=>r.abort(),this.timeoutMs);try{let a=await this.fetch(le,{method:"POST",credentials:"same-origin",headers:{"Content-Type":"application/x-www-form-urlencoded"},body:new s.URLSearchParams(e).toString(),signal:r.signal});if(!a.ok)throw new Error(`sBid ha retornat HTTP ${a.status}.`);let i=new s.DOMParser().parseFromString(await a.text(),"text/html");return this.comprova(i),i}catch(a){if(r.signal.aborted)throw new Error(`sBid no ha respost en consultar ${t} dels informes peri\xF2dics.`,{cause:a});let i=a?.message??String(a);throw new Error(`No s'ha pogut consultar ${t} dels informes peri\xF2dics: ${i}`,{cause:a})}finally{s.clearTimeout(o)}}comprova(e){if(e.querySelector("#loginForm"))throw new Error("La sessi\xF3 de sBid ha caducat.");if(!e.querySelector('form#workingForm[action*="Tasques"]')){let t=[...new Set(Array.from(e.querySelectorAll(".alert-danger"),s=>this.text(s)).filter(Boolean))];throw new Error(t.length?`sBid ha retornat: ${t.join("; ")}`:"No s'ha rebut la p\xE0gina de tasques.")}}text(e){return(e?.textContent??"").replace(/\s+/g," ").trim()}campsPaginacio(e){let t={};for(let s of e.querySelectorAll('form#workingForm input[type="hidden"][name]'))t[s.getAttribute("name")]=s.getAttribute("value")??"";return t}nombrePagines(e){let t=1;for(let s of e.querySelectorAll(".pagination a[href]")){let r=/novaPag\((\d+)\)/.exec(s.getAttribute("href"));r&&(t=Math.max(t,Number(r[1])))}return t}dataIso(e){let t=/^(\d{2})\/(\d{2})\/(\d{4})$/.exec(e);if(!t)return null;let[,s,r,o]=t,a=new Date(Number(o),Number(r)-1,Number(s));return a.getMonth()===Number(r)-1&&a.getDate()===Number(s)?`${o}-${r}-${s}`:null}estat(e){return/^realitzad/i.test(e)?"realitzat":/^pendent/i.test(e)?"pendent":"desconegut"}extreuInformes(e){let t=[];for(let s of e.querySelectorAll("tr")){let r=Object.fromEntries(Array.from(s.cells).filter(d=>d.tagName==="TD").map(d=>[d.getAttribute("data-title"),d]));if(!r.DATA||!r.ESTAT)continue;let o=Array.from(r.ACCIONS?.querySelectorAll("*")??[]).flatMap(d=>Array.from(d.attributes,l=>l.value)).join(" "),a=this.dataIso(this.text(r.DATA)),i=Object.entries(r).find(([d])=>/^DESCRIP/i.test(d??""))?.[1],n=this.text(r.ESTAT);t.push({data:a,mes:a?a.slice(0,7).replace("-",""):null,descripcio:this.text(i),estat:this.estat(n),text:n,codi_acord:/[?&]codi_conveni=(\d+)/.exec(o)?.[1]??null,valoracio_id:/[?&]conveni_valoracio_pk=(\d+)/.exec(o)?.[1]??null})}return t}};var S=class{constructor({document:e}={}){this.document=e,this.format=new Intl.NumberFormat("ca",{maximumFractionDigits:2})}formatHores(e){return Number.isFinite(e)?`${this.format.format(e)} h`:"\u2014"}totalHores(e){let{hores_informades:t,hores_restants_per_informar:s}=e;return!Number.isFinite(t)||!Number.isFinite(s)?null:t+s}progres(e){let{hores_informades:t,hores_restants_per_informar:s}=e,r=this.totalHores(e);return r===null||t<0||s<0||r<=0?null:t/r}marcaAlerta(e,t){let s=e.querySelector('[data-xifra="validar"]');if(!s)return;s.classList.add("sbid-powertoys-hores__xifra--alerta");let r=s.querySelector('[role="img"]');r||(r=this.document.createElement("span"),r.setAttribute("role","img"),r.textContent="\u26A0\uFE0F",s.querySelector("dd").append(" ",r)),r.setAttribute("aria-label",t),r.title=t}render(e,{ambValidades:t=!1}={}){let s=this.document.createElement("div");s.className="sbid-powertoys-hores";let{hores_informades:r,hores_restants_per_informar:o}=e,a=this.totalHores(e),i=this.progres(e),n=this.document.createElement("p");n.className="sbid-powertoys-hores__cap";let d=this.document.createElement("strong");d.className="sbid-powertoys-hores__informades",d.textContent=this.formatHores(r);let l=this.document.createElement("span");if(l.className="sbid-powertoys-hores__total",l.textContent=`de ${this.formatHores(a)} informades`,n.append(d," ",l),i!==null){let u=this.document.createElement("span");u.className="sbid-powertoys-hores__percentatge",u.textContent=`${this.format.format(100*i)}%`,n.append(u)}if(s.append(n),i!==null){let u=this.document.createElement("div");u.className="sbid-powertoys-progress",u.setAttribute("role","progressbar"),u.setAttribute("aria-valuemin","0"),u.setAttribute("aria-valuemax",String(a)),u.setAttribute("aria-valuenow",String(r)),u.setAttribute("aria-label",`Hores informades \xB7 ${e.dades["Alumne/a"]} \xB7 Quadern ${e.quadern_id}`),u.setAttribute("aria-valuetext",`${this.format.format(r)} de ${this.format.format(a)} h informades; ${this.format.format(o)} h pendents`);let m=this.document.createElement("div");m.className="sbid-powertoys-progress__bar",m.style.width=`${100*i}%`,u.append(m),s.append(u)}let c=this.document.createElement("dl");c.className="sbid-powertoys-hores__xifres";for(let[u,m,p]of[["informar","Falten per informar",o],["validar","Pendents de validar",e.hores_restants_per_validar],...t?[["validades","Validades",e.hores_validades]]:[]]){let f=this.document.createElement("div");f.className="sbid-powertoys-hores__xifra",f.dataset.xifra=u;let g=this.document.createElement("dt");g.textContent=m;let y=this.document.createElement("dd");y.textContent=this.formatHores(p),f.append(g,y),c.append(f)}s.append(c);let h=this.document.createElement("dl");h.className="sbid-powertoys-hores__detall";for(let[u,m,p]of[["curriculars","Curriculars",e.dades["Hores curriculars de l'estada a l'empresa"]],["exempcio","Exempci\xF3",e.dades.Exempci\u00F3]]){let f=this.document.createElement("div");f.dataset.detall=u;let g=this.document.createElement("dt");g.textContent=m;let y=this.document.createElement("dd");y.textContent=String(p??"").trim()||"\u2014",f.append(g,y),h.append(f)}return s.append(h),s}};var ce=new Set(["Alumne/a","Estudi","Estat Quadern","Hores curriculars de l'estada a l'empresa","Exempci\xF3"]),ue="Les dades es reconsultaran passats 10 min o abans amb \xABActualitza\xBB o \xABRecarrega tot\xBB.",H=class{constructor({document:e,datasource:t,agendaCalendari:s=null,blocHores:r,logger:o,memoriaCau:a=null}={}){this.document=e,this.datasource=t,this.agendaCalendari=s,this.blocHores=r??new S({document:e}),this.logger=o,this.memoriaCau=a,this.root=null,this.consulta=0}render(e,t,s,{textTorna:r="\u2190 Torna a la llista d\u2019acords",navegacio:o=null,enfoca:a="torna"}={}){this.desmunta(),this.acord=t,this.root=this.document.createElement("section"),this.root.className="sbid-powertoys-quadern",this.root.setAttribute("aria-label","Detall del quadern"),this.root.innerHTML=`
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
    `;let i=`Quadern ${t.quadern_id}${t.codi?` \xB7 Acord ${t.codi}`:""}`;this.root.querySelector(".sbid-powertoys-quadern__ref").textContent=i,this.mostraCapcalera({"Alumne/a":t.dades?.["Alumne/a"]??t.alumne,Estudi:t.dades?.Estudi??t.estudi,"Estat Quadern":t.dades?.["Estat Quadern"]}),this.status=this.root.querySelector('[role="status"]'),this.error=this.root.querySelector('[role="alert"]'),this.content=this.root.querySelector(".sbid-powertoys-quadern__contingut"),this.retry=this.root.querySelector('[data-action="reintenta"]'),this.retry.addEventListener("click",()=>this.carrega());let n=this.root.querySelector('[data-action="torna"]');n.textContent=r,n.addEventListener("click",s);let d=this.root.querySelector(".sbid-powertoys-quadern__navegacio");for(let[c,h,u]of[["anterior","\u2190 ",""],["seguent",""," \u2192"]]){let m=o?.[c];if(!m)continue;let p=d.querySelector(`[data-action="${c}"]`);p.hidden=!1,p.textContent=`${h}${m.etiqueta}${u}`,p.setAttribute("aria-label",`${c==="anterior"?"Alumne anterior":"Alumne seg\xFCent"}: ${p.textContent}`),p.addEventListener("click",m.onClick),d.hidden=!1}return e.replaceChildren(this.root),(this.root.querySelector(`[data-action="${a}"]:not([hidden])`)??n).focus(),this.carrega()}desmunta(){this.consulta+=1,this.agendaCalendari?.desmunta(),this.carregant=!1,this.root?.remove(),this.root=null}async carrega(){if(!this.root||this.carregant)return;let e=++this.consulta;this.carregant=!0,this.content.replaceChildren(),this.content.setAttribute("aria-busy","true"),this.error.textContent="",this.document.activeElement===this.retry&&this.root.querySelector('[data-action="torna"]').focus(),this.retry.hidden=!0,this.retry.disabled=!0,this.status.textContent="Carregant les dades del quadern\u2026";try{let t=String(this.acord.programa??"").trim()||null,s;if(this.memoriaCau?s=await this.memoriaCau.obte(C(this.acord.quadern_id),()=>this.datasource.consultaQuadern(this.acord.quadern_id,t)):s={dades:await this.datasource.consultaQuadern(this.acord.quadern_id,t),minuts:0},e!==this.consulta)return;this.mostraQuadern(s.dades),this.status.textContent=s.minuts>0?`Carregat fa ${s.minuts} min`:"Quadern carregat.",this.status.title=ue}catch(t){if(e!==this.consulta)return;this.status.textContent="",this.error.textContent=`No s\u2019han pogut carregar les dades del quadern. ${t?.message||"Comprova la connexi\xF3 i la sessi\xF3 de sBid."}`,this.retry.hidden=!1,this.retry.disabled=!1,this.logger?.error("Error en carregar el quadern",t)}finally{e===this.consulta&&(this.carregant=!1,this.content.setAttribute("aria-busy","false"))}}mostraCapcalera(e){let t=r=>String(r??"").trim();this.root.querySelector("h3").textContent=t(e["Alumne/a"])||`Quadern ${this.acord.quadern_id}`,this.root.querySelector(".sbid-powertoys-quadern__estudi").textContent=t(e.Estudi);let s=this.root.querySelector(".sbid-powertoys-quadern__estat");s.textContent=t(e["Estat Quadern"]),s.hidden=!s.textContent,s.classList.toggle("sbid-powertoys-quadern__estat--pendent",s.textContent==="Pendent"),s.classList.toggle("sbid-powertoys-quadern__estat--qualificat",s.textContent==="Qualificat")}mostraQuadern(e){this.mostraCapcalera(e.dades);let t=this.document.createElement("div");t.className="sbid-powertoys-quadern__cos";let s=this.document.createElement("div");s.className="sbid-powertoys-quadern__principal",t.append(s),this.content.append(t);let r=this.document.createElement("section");r.className="sbid-powertoys-quadern__progres",r.append(this.titol("Hores"),this.blocHores.render(e,{ambValidades:!0})),s.append(r);let o=this.document.createElement("section");if(o.className="sbid-powertoys-quadern__acords",o.append(this.titol("Acords del quadern")),s.append(o),e.acords.length){let a=this.document.createElement("div");a.className="sbid-powertoys-quadern__taula sbid-powertoys-table-region",a.setAttribute("role","region"),a.setAttribute("aria-label","Acords de tots els cursos del quadern"),a.tabIndex=0;let i=this.document.createElement("table");i.className="sbid-powertoys-table";let n=i.createCaption();n.className="sbid-powertoys-table__caption",n.textContent=`${e.acords.length} acords \xB7 Tots els cursos disponibles`;let d=[["curs","Curs"],["document","Document"],["dates","Dates i incid\xE8ncies"],["estat","Estat"],["dades_reals","Hores reals"],["dades_estimades","Hores estimades"],["accions","Accions disponibles a sBid"]],l=i.createTHead().insertRow();for(let[,h]of d){let u=this.document.createElement("th");u.scope="col",u.textContent=h,l.append(u)}let c=i.createTBody();for(let h of e.acords){let u=c.insertRow(),m=String(h?.estat??"").trim();m==="En curs"&&u.classList.add("sbid-powertoys-quadern__acord--en-curs"),m==="Anul\xB7lat"&&u.classList.add("sbid-powertoys-quadern__acord--anullat");for(let[p]of d){if(p==="dades_reals"||p==="dades_estimades"){u.insertCell().textContent=this.blocHores.formatHores(h[p]);continue}u.insertCell().textContent=(p==="accions"?h.accions.join(" \xB7 "):h[p])||"\u2014"}}a.append(i),o.append(a)}else{let a=this.document.createElement("p");a.textContent="Aquest quadern no cont\xE9 cap acord.",o.append(a)}if(this.agendaCalendari&&e.alumne_id){let a=this.document.createElement("div");a.className="sbid-powertoys-quadern__lateral",t.append(a),this.agendaCalendari.render(a,{alumne_id:e.alumne_id,nom:e.dades["Alumne/a"]})}this.mostraCamps("Altres dades del quadern",Object.fromEntries(Object.entries(e.dades).filter(([a])=>!ce.has(a)))),this.mostraCamps("Qualificaci\xF3",e.qualificacio);for(let[a,i]of[["resolucions","Resolucions"],["reconeixements","Reconeixements"]]){if(!e[a])continue;let n=this.document.createElement("p");n.className="sbid-powertoys-quadern__text",n.textContent=e[a],this.content.append(this.titol(i),n)}}titol(e){let t=this.document.createElement("h4");return t.className="sbid-powertoys-quadern__heading",t.textContent=e,t}mostraCamps(e,t){if(!Object.keys(t).length)return;let s=this.document.createElement("dl");s.className="sbid-powertoys-quadern__fields";for(let[r,o]of Object.entries(t)){let a=this.document.createElement("div");a.className="sbid-powertoys-quadern__field";let i=this.document.createElement("dt");i.className="sbid-powertoys-quadern__field-label",i.textContent=r;let n=this.document.createElement("dd");n.className="sbid-powertoys-quadern__field-value",n.textContent=o||"\u2014",a.append(i,n),s.append(a)}this.content.append(this.titol(e),s)}};var he=["DL","DM","DC","DJ","DV","DS","DG"],pe=["Dilluns","Dimarts","Dimecres","Dijous","Divendres","Dissabte","Diumenge"],me={info:"dia marcat",tasques:"dia amb tasques",festa:"dia festiu",baixa:"abs\xE8ncia",marcat:"dia seleccionat",buit:"dia normal"},be=[["info","Dia marcat"],["tasques","Dia amb tasques"],["festa","Dia festiu"],["baixa","Abs\xE8ncia"],["marcat","Dia seleccionat"],["buit","Dia normal"],["avui","Avui"]],fe=[["info","dia marcat","dies marcats"],["tasques","dia amb tasques","dies amb tasques"],["festa","dia festiu","dies festius"],["baixa","abs\xE8ncia","abs\xE8ncies"],["marcat","dia seleccionat","dies seleccionats"]],V=class{constructor({document:e,datasource:t,logger:s}={}){this.document=e,this.datasource=t,this.logger=s,this.root=null,this.consulta=0,this.generacio=0,this.cache=new Map,this.alumne_id=null,this.nom="",this.mes=null,this.pendent=null,this.badge=null}render(e,{alumne_id:t,nom:s=""}={}){return this.consulta+=1,this.generacio+=1,this.alumne_id=t,this.nom=s,this.mes=this.datasource.mesActual(),this.pendent=null,this.badge=null,this.cache=new Map,this.root=this.document.createElement("div"),this.root.className="sbid-powertoys-agenda",this.root.innerHTML=`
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
    `,this.titolMes=this.root.querySelector(".sbid-powertoys-agenda__mes"),this.badgeElement=this.root.querySelector(".sbid-powertoys-agenda__badge"),this.missatge=this.root.querySelector('[role="status"]'),this.errorElement=this.root.querySelector('[role="alert"]'),this.reintenta=this.root.querySelector('[data-action="reintenta"]'),this.taula=this.root.querySelector(".sbid-powertoys-agenda__calendari"),this.regio=this.root.querySelector(".sbid-powertoys-agenda__taula"),this.resum=this.root.querySelector(".sbid-powertoys-agenda__resum"),this.llegenda=this.root.querySelector(".sbid-powertoys-agenda__llegenda"),this.botoAnterior=this.root.querySelector('[data-action="anterior"]'),this.botoSeguent=this.root.querySelector('[data-action="seguent"]'),this.botoAnterior.addEventListener("click",()=>{this.canviaMes(this.datasource.mesAnterior(this.mes))}),this.botoSeguent.addEventListener("click",()=>{this.canviaMes(this.datasource.mesSeguent(this.mes))}),this.reintenta.addEventListener("click",()=>this.carregaMes(this.pendent??this.mes)),this.pintaLlegenda(),e.replaceChildren(this.root),this.carregaBadge(),this.carregaMes(this.mes)}desmunta(){this.consulta+=1,this.generacio+=1}async canviaMes(e){!e||e===this.mes||await this.carregaMes(e)}async carregaMes(e){let t=++this.consulta;this.setCarregant(!0),this.mostraError(null);try{let s=await this.obteMes(e);if(t!==this.consulta)return;this.mes=e,this.pendent=null,this.pinta(s)}catch(s){if(t!==this.consulta)return;this.pendent=e,this.logger?.error("Error en consultar l\u2019agenda de l\u2019alumne",s),this.mostraError(s??new Error("Error desconegut"))}finally{t===this.consulta&&this.setCarregant(!1)}}obteMes(e){let t=`${this.alumne_id}:${e}`,s=this.cache.get(t);return s||(s=this.datasource.consultaMes(this.alumne_id,e),this.cache.set(t,s),s.catch(()=>this.cache.delete(t))),s}carregaBadge(){if(this.badge!==null)return;let e=this.generacio;this.datasource.ultimDiaMarcat(this.alumne_id).then(t=>{e===this.generacio&&(this.badge=t,this.badgeElement?.isConnected&&(this.badgeElement.textContent=t?`\xDAltim dia marcat: ${E(t)}`:`Cap dia marcat en els darrers ${this.datasource.limitMesos} mesos`))},t=>{e===this.generacio&&(this.badge=null,this.logger?.error("Error en consultar l\u2019\xFAltim dia marcat",t),this.badgeElement?.isConnected&&(this.badgeElement.textContent="\xDAltim dia marcat: no disponible"))})}setCarregant(e){this.regio.setAttribute("aria-busy",String(e)),this.regio.classList.toggle("sbid-powertoys-agenda__carregant",e),this.missatge.textContent=e?`Carregant l\u2019agenda${this.nom?` de ${this.nom}`:" de l\u2019alumne"}\u2026`:"";for(let t of this.root.querySelectorAll(".sbid-powertoys-agenda__nav button"))t.disabled=e}mostraError(e){let t=e?.message??String(e??"Error desconegut");this.errorElement.hidden=!e,this.reintenta.hidden=!e,this.errorElement.textContent=e?`No s\u2019ha pogut consultar l\u2019agenda${this.nom?` de ${this.nom}`:""}. Comprova la connexi\xF3 i la sessi\xF3 de sBid. (${t})`:""}pinta(e){let{any:t,nomMes:s}=this.nomMesDe(this.mes),r=Number(this.mes.slice(4,6)),a=(new Date(t,r-1,1).getDay()+6)%7,i=new Date(t,r,0).getDate();this.titolMes.textContent=`${s} ${t}`,this.taula.setAttribute("aria-label",`Agenda de ${this.nom||"l\u2019alumne"} \xB7 ${s} ${t}`),this.pintaNavegacio();let n=new Map(e.dies.map(p=>[p.dia,p])),d=A(),l=Math.ceil((a+i)/7)*7,c=this.document.createElement("thead"),h=c.insertRow();for(let[p,f]of he.entries()){let g=this.document.createElement("th");g.scope="col",g.textContent=f,g.title=pe[p],h.append(g)}let u=this.document.createElement("tbody"),m=null;for(let p=0;p<l;p+=1){p%7===0&&(m=u.insertRow());let f=this.document.createElement("td");if(p<a||p>=a+i)f.className="sbid-powertoys-agenda__dia sbid-powertoys-agenda__dia--fora",f.setAttribute("aria-hidden","true");else{let g=p-a+1,D=n.get(g)?.estat??"buit",T=`${this.mes.slice(0,4)}-${this.mes.slice(4,6)}-${String(g).padStart(2,"0")}`,$=new Date(t,r-1,g),w=$.getDay()===0||$.getDay()===6;f.className=["sbid-powertoys-agenda__dia",`sbid-powertoys-agenda__dia--${D}`,w?"sbid-powertoys-agenda__dia--cap-setmana":"",T===d?"sbid-powertoys-agenda__dia--avui":""].filter(Boolean).join(" "),f.textContent=String(g),f.setAttribute("aria-label",`${g} de ${s.toLowerCase()} de ${t}, ${me[D]}${T===d?", avui":""}`)}m.append(f)}this.taula.replaceChildren(c,u),this.pintaResum(e.resum)}pintaNavegacio(){let e=this.nomMesDe(this.datasource.mesAnterior(this.mes)),t=this.nomMesDe(this.datasource.mesSeguent(this.mes));this.botoAnterior.setAttribute("aria-label",`Mes anterior: ${e.nomMes} ${e.any}`),this.botoSeguent.setAttribute("aria-label",`Mes seg\xFCent: ${t.nomMes} ${t.any}`)}pintaResum(e){let t=fe.map(([o,a,i])=>[e[o]??0,a,i]).filter(([o])=>o>0).map(([o,a,i])=>`${o} ${o===1?a:i}`);if(t.length){this.resum.textContent=t.join(" \xB7 ");return}let{any:s,nomMes:r}=this.nomMesDe(this.mes);this.resum.textContent=`Cap dia marcat durant ${r.toLowerCase()} de ${s}.`}pintaLlegenda(){for(let[e,t]of be){let s=this.document.createElement("li"),r=this.document.createElement("span");r.className=`sbid-powertoys-agenda__mostra sbid-powertoys-agenda__mostra--${e}`,r.setAttribute("aria-hidden","true"),s.append(r,t),this.llegenda.append(s)}}nomMesDe(e){let t=Number(e.slice(0,4)),s=Number(e.slice(4,6)),r=new Date(t,s-1,1);return{any:t,nomMes:this.capitalitzat(new Intl.DateTimeFormat("ca",{month:"long"}).format(r))}}capitalitzat(e){return e.charAt(0).toUpperCase()+e.slice(1)}};var F=class{constructor({acordsDatasource:e,quadernsDatasource:t,memoriaCau:s=null}={}){this.acordsDatasource=e,this.quadernsDatasource=t,this.memoriaCau=s}async llistaQuaderns(e=()=>{},{forca:t=!1}={}){let s=this.memoriaCau?.generacio,r=await this.obteAmbCau(q,()=>this.acordsDatasource.acordsActualsIAdjacents(),t);if(this.cauEsborrada(s))return[];let o=new Map;for(let n of r){let d=String(n.quadern_id??"").trim();if(!/^\d+$/.test(d)||/^0+$/.test(d))continue;let l=String(n.programa??"").trim()||null;(!o.has(d)||!o.get(d)&&l)&&o.set(d,l)}let a=[],i=o.size;e({carregats:0,total:i});for(let[n,d]of o){if(this.cauEsborrada(s))return a;let l=await this.obteAmbCau(C(n),()=>this.quadernsDatasource.consultaQuadern(n,d),t);if(this.cauEsborrada(s))return a;a.push(l),e({carregats:a.length,total:i})}return a}cauEsborrada(e){return!!this.memoriaCau&&this.memoriaCau.generacio!==e}obteAmbCau(e,t,s){return this.memoriaCau?this.memoriaCau.obte(e,t,{forca:s}).then(r=>r.dades):t()}};var oe={realitzat:["R","realitzat"],pendent:["P","pendent"]},U=class{constructor({document:e,avui:t=A}={}){this.document=e,this.avui=t,this.popup=null}mesCurt(e){let t=/^\d{2}(\d{2})(\d{2})$/.exec(String(e??""));return t?`${t[2]}/${t[1]}`:"\u2014"}endarrerits(e){let t=this.avui();return e.filter(s=>s?.estat!=="realitzat"&&/^\d{4}-\d{2}-\d{2}$/.test(s?.data??"")&&s.data<t)}descriu(e){let t=String(e?.estat??"").trim(),s=String(e?.text??"").trim(),[r,o]=oe[t]??["?","estat desconegut"],a=t==="pendent"&&/^\d{4}-\d{2}-\d{2}$/.test(e.data??"")&&e.data<this.avui(),i=a?"endarrerit":oe[t]?t:"desconegut",n=e?.data?E(e.data):"Sense data";return{variant:i,lletra:r,detall:`${n}: ${s||o}${a?" \xB7 data ja passada":""}`}}render(e){let t=this.document.createElement("ul");t.className="sbid-powertoys-informes",t.setAttribute("aria-label","Informes peri\xF2dics");for(let s of[...e].sort((r,o)=>String(r.data??"").localeCompare(String(o.data??"")))){let{variant:r,lletra:o,detall:a}=this.descriu(s),i=this.document.createElement("li");i.className=`sbid-powertoys-informes__informe sbid-powertoys-informes__informe--${r}`,i.tabIndex=0,i.setAttribute("aria-label",a);let n=this.document.createElement("span");n.className="sbid-powertoys-informes__mes",n.textContent=this.mesCurt(s.mes);let d=this.document.createElement("span");d.className="sbid-powertoys-informes__lletra",d.textContent=o,n.setAttribute("aria-hidden","true"),d.setAttribute("aria-hidden","true"),i.append(n,d);for(let l of["mouseenter","focus","click"])i.addEventListener(l,()=>this.mostraPopup(i,a));for(let l of["mouseleave","blur"])i.addEventListener(l,()=>this.amagaPopup());t.append(i)}return t}mostraPopup(e,t){this.popup||(this.popup=this.document.createElement("div"),this.popup.className="sbid-powertoys-informes__popup",this.popup.setAttribute("role","tooltip")),this.popup.textContent=t,e.parentElement.after(this.popup);let s=e.getBoundingClientRect();this.popup.style.left=`${s.left+s.width/2}px`,this.popup.style.top=`${s.bottom+6}px`,this.popup.hidden=!1}amagaPopup(){this.popup&&(this.popup.hidden=!0)}};var ge=[["alumne","Alumne"],[null,"Dates i incid\xE8ncies"],["progres","Progr\xE9s"],["noInformats","Dies no informats"]],ie="Les dades es reconsultaran passats 10 min o abans amb \xABActualitza\xBB o \xABRecarrega tot\xBB.",G=class{constructor({document:e,datasource:t,detallQuadern:s,agenda:r=null,informes:o=null,blocHores:a,informesMensuals:i,logger:n,memoriaCau:d=null,onCanviaVista:l=()=>{}}={}){this.document=e,this.datasource=t,this.detallQuadern=s,this.agenda=r,this.informes=o,this.blocHores=a??new S({document:e}),this.informesMensuals=i??new U({document:e}),this.logger=n,this.memoriaCau=d,this.onCanviaVista=l,this.ordreTaules=new Map,this.grups=[],this.botoDe=new Map,this.resumDies=new Map,this.root=null,this.container=null,this.carregant=!1,this.consulta=0,this.ordre=[],this.ordreNavegable=[],this.seccionsEstudi=[],this.searchInput=null,this.searchClear=null,this.searchSummary=null,this.searchTimer=null,this.scrollLlista=0,this.peticionsResumDies=new Map,this.periodes=new Map,this.codisAcords=new Map}asseguraRoot(){this.root||(this.root=this.document.createElement("section"),this.root.className="sbid-powertoys-dashboard",this.root.setAttribute("aria-label","Dashboard"),this.root.innerHTML=`
      <h3>Dashboard</h3>
      <p class="sbid-powertoys-dashboard__intro">Quaderns dels acords del curs actual i dels cursos adjacents. Clica l\u2019alumne per veure el quadern.</p>
      <div class="sbid-powertoys-dashboard__accions">
        <button class="sbid-powertoys-button sbid-powertoys-button--primary" type="button">Actualitza els quaderns</button>
        <div class="sbid-powertoys-cerca" role="search" aria-labelledby="sbid-powertoys-dashboard-cerca-etiqueta">
          <label class="sbid-powertoys-cerca__label" id="sbid-powertoys-dashboard-cerca-etiqueta" for="sbid-powertoys-dashboard-cerca-input">Cerca un alumne</label>
          <div class="sbid-powertoys-cerca__controls">
            <input class="sbid-powertoys-cerca__input" id="sbid-powertoys-dashboard-cerca-input" type="search" placeholder="Nom o cognoms de l\u2019alumne" title="Escriu una part del nom o dels cognoms. La cerca no distingeix maj\xFAscules ni accents." maxlength="200" autocomplete="off" autocapitalize="none" spellcheck="false" enterkeyhint="search" aria-controls="sbid-powertoys-dashboard-resultats">
            <button class="sbid-powertoys-button sbid-powertoys-button--outline-secondary sbid-powertoys-cerca__neteja" type="button" aria-label="Neteja la cerca" title="Neteja la cerca i mostra tots els resultats" hidden>Neteja</button>
          </div>
        </div>
      </div>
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
      <p class="sbid-powertoys-cerca__resum" role="status" aria-live="polite" aria-atomic="true"></p>
      <div class="sbid-powertoys-dashboard__resultats" id="sbid-powertoys-dashboard-resultats"></div>
    `,this.refreshButton=this.root.querySelector("button"),this.loadingProgress=this.root.querySelector(".sbid-powertoys-dashboard__carrega"),this.progress=this.root.querySelector(".sbid-powertoys-dashboard__progres"),this.progressBar=this.progress.querySelector(".sbid-powertoys-progress__bar"),this.progressLabel=this.root.querySelector(".sbid-powertoys-dashboard__progres-label"),this.progressCount=this.root.querySelector(".sbid-powertoys-dashboard__progres-comptador"),this.status=this.root.querySelector('[role="status"]'),this.error=this.root.querySelector('[role="alert"]'),this.results=this.root.querySelector(".sbid-powertoys-dashboard__resultats"),this.searchBox=this.root.querySelector(".sbid-powertoys-cerca"),this.searchInput=this.root.querySelector(".sbid-powertoys-cerca__input"),this.searchClear=this.root.querySelector(".sbid-powertoys-cerca__neteja"),this.searchSummary=this.root.querySelector(".sbid-powertoys-cerca__resum"),this.refreshButton.addEventListener("click",()=>this.carrega({forca:!0})),this.searchInput.addEventListener("input",()=>this.enCanviaCerca()),this.searchInput.addEventListener("search",()=>this.enCanviaCerca({immediat:!0})),this.searchInput.addEventListener("keydown",e=>{e.key==="Enter"&&(e.preventDefault(),this.enCanviaCerca({immediat:!0}))}),this.searchClear.addEventListener("click",()=>this.netejaCerca({enfocar:!0})),this.searchBox.addEventListener("keydown",e=>{e.key==="Escape"&&this.searchInput.value!==""&&(e.preventDefault(),e.stopPropagation(),this.netejaCerca({enfocar:!0}))}))}render(e,{forca:t=!1}={}){return this.detallQuadern.desmunta(),this.asseguraRoot(),this.container=e,e.replaceChildren(this.root),this.carrega({forca:t})}restaura(e,t={}){let s=this.memoriaCau?.llegeix?.(X);if(!s||!Array.isArray(s.dades))return!1;this.consulta+=1,this.detallQuadern.desmunta(),this.asseguraRoot(),this.container=e,e.replaceChildren(this.root),this.carregant=!1,this.refreshButton.disabled=!1,this.loadingProgress.hidden=!0,this.results.setAttribute("aria-busy","false"),this.results.replaceChildren(),this.error.textContent="",this.searchInput.value=typeof t.cerca=="string"?t.cerca.slice(0,200):"",this.searchClear.hidden=this.searchInput.value==="",this.recuperaOrdre(t.ordre),this.mostraQuaderns(s.dades),this.status.textContent=this.textEstat(s.dades,s.minuts),this.status.title=ie;let r=Number.isFinite(t.scroll)?t.scroll:0;return this.scrollLlista=r,e.scrollTop=r,!0}recuperaOrdre(e){if(this.ordreTaules=new Map,!(!e||typeof e!="object"||Array.isArray(e)))for(let[t,s]of Object.entries(e))!s||typeof s!="object"||["alumne","progres","noInformats"].includes(s.criteri)&&this.ordreTaules.set(t,{criteri:s.criteri,descendent:!!s.descendent})}ordreDesat(){return Object.fromEntries([...this.ordreTaules].map(([e,t])=>[e,{criteri:t.criteri,descendent:!!t.descendent}]))}textEstat(e,t=0){let s=Number.isFinite(t)&&t>0?` fa ${t} min`:"";if(e.length===0)return s?`No s\u2019ha trobat cap quadern (${s.trim()}).`:"No s\u2019ha trobat cap quadern.";let r=e.length===1?"1 quadern carregat":`${e.length} quaderns carregats`;return s?`${r}${s}`:`${r}.`}async obteQuaderns(e,t){if(!this.memoriaCau)return{quaderns:await this.datasource.llistaQuaderns(t),minuts:0};let{dades:s,minuts:r}=await this.memoriaCau.obte(X,()=>this.datasource.llistaQuaderns(t,{forca:e}),{forca:e});return{quaderns:s,minuts:r}}async carrega({forca:e=!1}={}){if(this.carregant&&!e)return;let t=++this.consulta;this.carregant=!0,this.refreshButton.disabled=!0,this.results.setAttribute("aria-busy","true"),this.results.replaceChildren(),this.error.textContent="",this.status.textContent="",this.netejaResumCerca({pendent:!0}),this.iniciaProgres();try{let{quaderns:s,minuts:r}=await this.obteQuaderns(e,o=>{t===this.consulta&&this.actualitzaProgres(o)});if(t!==this.consulta)return;this.mostraQuaderns(s),this.status.textContent=this.textEstat(s,r),this.status.title=ie}catch(s){if(t!==this.consulta)return;this.status.textContent="",this.netejaResumCerca(),this.error.textContent=`No s\u2019han pogut carregar els quaderns. ${s?.message||"Comprova la connexi\xF3 i la sessi\xF3 de sBid."} Pots tornar-ho a intentar amb \xABActualitza els quaderns\xBB.`,this.logger?.error("Error en carregar el Dashboard",s)}finally{t===this.consulta&&(this.loadingProgress.hidden=!0,this.carregant=!1,this.refreshButton.disabled=!1,this.results.setAttribute("aria-busy","false"))}}iniciaProgres(){this.loadingProgress.hidden=!1,this.progressLabel.textContent="Cercant els quaderns disponibles\u2026",this.progressCount.textContent="",this.progress.removeAttribute("aria-valuemin"),this.progress.removeAttribute("aria-valuemax"),this.progress.removeAttribute("aria-valuenow"),this.progress.setAttribute("aria-valuetext","Cercant els quaderns disponibles"),this.progressBar.classList.add("sbid-powertoys-progress__bar--striped"),this.progressBar.style.width="100%"}actualitzaProgres({carregats:e,total:t}={}){if(!Number.isInteger(t)||t<=0||!Number.isInteger(e))return;let s=Math.min(Math.max(e,0),t);this.progressLabel.textContent="Carregant els quaderns\u2026",this.progressCount.textContent=`${s} de ${t}`,this.progress.setAttribute("aria-valuemin","0"),this.progress.setAttribute("aria-valuemax",String(t)),this.progress.setAttribute("aria-valuenow",String(s)),this.progress.setAttribute("aria-valuetext",`${s} de ${t} quaderns carregats`),this.progressBar.style.width=`${100*s/t}%`}mostraQuaderns(e){this.ordre=[],this.grups=[],this.seccionsEstudi=[],this.botoDe=new Map,this.resumDies=new Map,this.peticionsResumDies=new Map,this.periodes=this.periodesAlumnes(e),this.codisAcords=this.codisAcordsAlumnes(e),this.peticioInformes=null;let t=new Map,s=new Intl.Collator("ca",{sensitivity:"base",numeric:!0});for(let a of e){let i=a.dades["Estat Quadern"]||"Sense estat",n=a.dades.Estudi||"Sense estudi";t.has(n)||t.set(n,new Map);let d=t.get(n);d.has(i)||d.set(i,[]),d.get(i).push(a)}let r=ge.filter(([a])=>a!=="noInformats"||this.agenda),o=a=>a==="Pendent"?0:a==="Qualificat"?2:1;for(let[a,i]of[...t].sort(([n],[d])=>s.compare(n,d))){let n=this.document.createElement("section");n.className="sbid-powertoys-dashboard__study";let d=this.document.createElement("h4");d.className="sbid-powertoys-dashboard__study-title",d.textContent=a,n.append(d);let l=[];for(let[c,h]of[...i].sort(([u],[m])=>o(u)-o(m)||s.compare(u,m))){let u=this.document.createElement("section");u.className="sbid-powertoys-dashboard__group";let m=this.document.createElement("h5");m.className="sbid-powertoys-dashboard__group-title",m.textContent=c;let p=this.document.createElement("div");p.className="sbid-powertoys-dashboard__taula sbid-powertoys-table-region",p.setAttribute("role","region"),p.setAttribute("aria-label",`Quaderns de ${a} \xB7 ${c}`),p.tabIndex=0;let f=this.document.createElement("table");f.className="sbid-powertoys-table",f.setAttribute("aria-label",`Quaderns de ${a} \xB7 ${c}`);let g=`${a}
${c}`;this.ordreTaules.has(g)||this.ordreTaules.set(g,{criteri:"alumne",descendent:!1});let y={body:null,files:[],capcaleres:[],ordre:this.ordreTaules.get(g),section:u},D=f.createTHead().insertRow();for(let[w,v]of r){let _=this.document.createElement("th");if(_.scope="col",w){_.dataset.ordre=w;let x=this.document.createElement("button");x.type="button",x.className="sbid-powertoys-table__ordena",x.dataset.etiqueta=v,x.addEventListener("click",()=>this.ordenaPer(y,w)),_.append(x),y.capcaleres.push(_)}else _.textContent=v;D.append(_)}let T=f.createTBody();y.body=T;let{files:$}=y;for(let w of h){let v=this.document.createElement("tr"),_=this.document.createElement("button");_.type="button",_.className="sbid-powertoys-dashboard__alumne sbid-powertoys-button sbid-powertoys-button--link",_.textContent=w.dades["Alumne/a"]||"\u2014",_.setAttribute("aria-label",`${_.textContent}: veure el quadern ${w.quadern_id}`),_.addEventListener("click",()=>{this.scrollLlista=this.container.scrollTop,this.obreQuadern(w)}),this.botoDe.set(w,_);let x=v.insertCell();x.dataset.label="Alumne",x.append(_);let Z=this.blocHores.render(w),ee=v.insertCell();ee.dataset.label="Dates i incid\xE8ncies",this.mostraDatesIncidencies(ee,w,Z);let te=v.insertCell();if(te.dataset.label="Progr\xE9s",te.append(Z),this.agenda){let K=v.insertCell();K.dataset.label="Dies no informats",K.className="sbid-powertoys-dashboard__no-informats",this.mostraDiesNoInformats(K,w)}$.push({quadern:w,row:v,nomNormalitzat:N(w.dades["Alumne/a"])})}this.grups.push(y),l.push(y),this.pintaCapcaleres(y),p.append(f),u.append(m,p),n.append(u)}this.seccionsEstudi.push({section:n,grups:l}),this.results.append(n)}this.aplicaOrdre(),this.aplicaCerca()}nomsAlumnes(){return[...new Set(this.ordre.map(t=>String(t.dades["Alumne/a"]??"").trim()).filter(Boolean))].sort(new Intl.Collator("ca",{sensitivity:"base"}).compare)}netejaResumCerca({pendent:e=!1}={}){if(!this.searchSummary)return;this.searchSummary.classList.remove("sbid-powertoys-cerca__resum--buit");let t=this.searchInput?.value.trim()??"";this.searchSummary.textContent=e&&t?"La cerca s\u2019aplicar\xE0 quan acabi la c\xE0rrega.":""}actualitzaResumCerca(e,t){if(this.searchSummary){if(this.searchSummary.classList.remove("sbid-powertoys-cerca__resum--buit"),e.length===0||this.ordre.length===0){this.searchSummary.textContent="";return}if(t===0){this.searchSummary.classList.add("sbid-powertoys-cerca__resum--buit");let s=String(this.searchInput?.value??"").trim();this.searchSummary.textContent=`No s\u2019ha trobat cap alumne que coincideixi amb \xAB${s}\xBB. Prova amb un altre nom o neteja la cerca.`;return}this.searchSummary.textContent=t===1?"1 quadern coincideix amb la cerca.":`${t} quaderns coincideixen amb la cerca.`}}aplicaCerca({interaccio:e=!1}={}){if(!this.root)return;let t=z(this.searchInput?.value),s=0;for(let{files:r,section:o}of this.grups){let a=0;for(let i of r){let n=t.length>0&&!R(i.nomNormalitzat,t);i.row.hidden=n,n||(a+=1)}o.hidden=a===0,s+=a}for(let{section:r,grups:o}of this.seccionsEstudi)r.hidden=o.every(a=>a.section.hidden);this.actualitzaOrdreNavegable(),this.actualitzaResumCerca(t,s),e&&this.onCanviaVista?.()}actualitzaOrdreNavegable(){this.ordreNavegable=this.grups.flatMap(({files:e})=>e.filter(({row:t})=>!t.hidden).map(({quadern:t})=>t))}netejaCerca({enfocar:e=!1,desa:t=!0}={}){this.searchInput&&(this.searchTimer&&(clearTimeout(this.searchTimer),this.searchTimer=null),this.searchInput.value="",this.searchClear.hidden=!0,this.aplicaCerca(),this.searchSummary&&(this.searchSummary.textContent="Es mostren tots els quaderns."),e&&this.searchInput.focus({preventScroll:!0}),t&&this.onCanviaVista?.())}enCanviaCerca({immediat:e=!1}={}){if(this.searchClear.hidden=this.searchInput.value==="",this.searchTimer&&(clearTimeout(this.searchTimer),this.searchTimer=null),e){this.aplicaCerca({interaccio:!0});return}this.searchTimer=setTimeout(()=>{this.searchTimer=null,this.aplicaCerca({interaccio:!0})},150)}ordenaPer(e,t){let{ordre:s}=e;t===s.criteri?s.descendent=!s.descendent:(s.criteri=t,s.descendent=!1),this.pintaCapcaleres(e),this.aplicaOrdre()}pintaCapcaleres({capcaleres:e,ordre:t}){for(let s of e){let r=s.querySelector("button"),o=s.dataset.ordre===t.criteri;o?s.setAttribute("aria-sort",t.descendent?"descending":"ascending"):s.removeAttribute("aria-sort"),r.textContent=`${r.dataset.etiqueta} ${o?t.descendent?"\u2193":"\u2191":"\u2195"}`,r.title=o?"Inverteix l\u2019ordre":`Ordena per ${r.dataset.etiqueta.toLowerCase()}`}}valorOrdre(e,t){if(t==="progres")return this.blocHores.progres(e);if(t==="noInformats"){let s=this.resumDies.get(e.alumne_id);return!s||s.error?null:s.noInformats}return null}aplicaOrdre(){let e=new Intl.Collator("ca",{sensitivity:"base",numeric:!0}),t=(r,o)=>e.compare(r.dades["Alumne/a"],o.dades["Alumne/a"])||e.compare(r.quadern_id,o.quadern_id),s=this.document.activeElement;this.ordre=[];for(let{body:r,files:o,ordre:{criteri:a,descendent:i}}of this.grups){let n=i?-1:1;o.sort(({quadern:d},{quadern:l})=>{if(a==="alumne")return n*t(d,l);let[c,h]=[this.valorOrdre(d,a),this.valorOrdre(l,a)];return c===null||h===null?(c===null)-(h===null)||t(d,l):n*(c<h?-1:c>h?1:0)||t(d,l)}),r.append(...o.map(d=>d.row)),this.ordre.push(...o.map(d=>d.quadern))}s?.isConnected&&this.root?.contains(s)&&this.document.activeElement!==s&&s.focus({preventScroll:!0}),this.actualitzaOrdreNavegable()}quadernPerId(e){return this.ordre.find(t=>String(t.quadern_id)===String(e))??null}obreQuadern(e,t="torna"){let s=this.ordreNavegable,r=s.indexOf(e);r===-1&&(s=[e],r=0);let o=n=>n.dades["Alumne/a"]||"\u2014",a=r>0?s[r-1]:null,i=r+1<s.length?s[r+1]:null;this.detallQuadern.render(this.container,e,()=>{this.detallQuadern.desmunta(),this.container.replaceChildren(this.root),this.botoDe.get(e)?.focus({preventScroll:!0}),this.container.scrollTop=this.scrollLlista,this.onCanviaVista?.()},{textTorna:"\u2190 Torna a la llista de quaderns",navegacio:{anterior:a&&{etiqueta:o(a),onClick:()=>this.obreQuadern(a,"anterior")},seguent:i&&{etiqueta:o(i),onClick:()=>this.obreQuadern(i,"seguent")}},enfoca:t}),this.onCanviaVista?.()}mostraDatesIncidencies(e,t,s){let r=t.acords??[];if(!r.length){e.textContent="\u2014";return}let o=[];for(let a of r){let i=String(a?.estat??"").trim(),n=this.document.createElement("div");n.className="sbid-powertoys-dashboard__acord",i==="En curs"&&n.classList.add("sbid-powertoys-dashboard__acord--en-curs");let d=this.document.createElement("span");if(d.className="sbid-powertoys-dashboard__dates",d.textContent=a?.dates||"\u2014",n.append(d),i&&i!=="En curs"){let c=this.document.createElement("span");c.className="sbid-powertoys-dashboard__estat-acord",c.textContent=i,n.append(" ",c)}let l=this.codiAcord(a);if(this.informes&&l){let c=this.document.createElement("div");c.className="sbid-powertoys-dashboard__informes",c.setAttribute("aria-busy","true"),n.append(c),o.push({codi:l,contenidor:c})}e.append(n)}o.length&&this.informesPeriodics().then(a=>{let i=0;for(let{codi:n,contenidor:d}of o){let l=(a??[]).filter(c=>c.codi_acord===n);l.length&&d.append(this.informesMensuals.render(l)),i+=this.informesMensuals.endarrerits(l).length,d.setAttribute("aria-busy","false")}i&&this.blocHores.marcaAlerta(s,i===1?"Hi ha 1 informe peri\xF2dic passat sense realitzar":`Hi ha ${i} informes peri\xF2dics passats sense realitzar`)})}informesPeriodics(){if(!this.peticioInformes){let e=this.status;this.peticioInformes=Promise.resolve().then(()=>this.informes.informesPeriodics()).catch(t=>(this.logger?.error("Error en consultar els informes peri\xF2dics",t),e.textContent=`${e.textContent} No s\u2019han pogut carregar els informes peri\xF2dics.`.trim(),null))}return this.peticioInformes}periodesAlumnes(e){let t=new Map;for(let s of e)if(s.alumne_id)for(let r of s.acords??[])for(let[,o,a,i]of String(r?.dates??"").matchAll(/\b(\d{2})\/(\d{2})\/(\d{4})\b/g)){let n=`${i}-${a}-${o}`,d=t.get(s.alumne_id)??{des:n,fins:n};n<d.des&&(d.des=n),n>d.fins&&(d.fins=n),t.set(s.alumne_id,d)}return t}codiAcord(e){return String(e?.document??"").split("/")[0].trim()}codisAcordsAlumnes(e){let t=new Map;for(let{alumne_id:s,acords:r}of e)if(s){t.has(s)||t.set(s,new Set);for(let o of r??[]){let a=this.codiAcord(o);a&&t.get(s).add(a)}}return t}mesosRealitzats(e,t){let s=new Map;for(let{codi_acord:r,mes:o,estat:a}of e??[])!o||!t?.has(r)||s.set(o,(s.get(o)??!0)&&a==="realitzat");return new Set([...s].filter(([,r])=>r).map(([r])=>r))}async consultaResumDies(e){let t=this.periodes.get(e),s=this.codisAcords.get(e),r=this.informes&&s?.size?await this.informesPeriodics():null;return this.agenda.resumDies(e,{...t,mesosOmesos:this.mesosRealitzats(r,s)})}mostraDiesNoInformats(e,t){let{alumne_id:s}=t;if(!s){e.textContent="\u2014";return}e.textContent="\u2026";let r=this.resumDies,o=this.peticionsResumDies.get(s);o||(o=this.consultaResumDies(s).then(a=>a,a=>(this.logger?.error("Error en consultar els dies no informats",a),{error:!0})).then(a=>(r.set(s,a),r===this.resumDies&&this.grups.some(i=>i.ordre.criteri==="noInformats")&&this.aplicaOrdre(),a)),this.peticionsResumDies.set(s,o)),o.then(a=>{if(a.error){e.textContent="\u2014";return}let i=this.document.createElement("span");i.className="sbid-powertoys-dashboard__no-informats-recompte",a.noInformats>0&&i.classList.add("sbid-powertoys-dashboard__no-informats-recompte--pendents"),i.textContent=String(a.noInformats);let n=this.document.createElement("div");if(n.append(i),!a.ultimDesconegut){let d=this.document.createElement("span");d.className="sbid-powertoys-dashboard__ultim-dia",d.textContent=a.ultim?`\xDAltim dia marcat: ${E(a.ultim)}`:"Cap dia marcat",n.append(d)}e.replaceChildren(n)}).catch(a=>{this.logger?.error("Error en mostrar els dies no informats",a),e.textContent="\u2014"})}};var we=new Set(["dashboard","acords","quadern"]),_e=new Set(["dashboard","acords"]),J=class{constructor({emmagatzematge:e,usuari:t="anonim",ara:s=()=>Date.now(),ttlMs:r=6e5}={}){this.emmagatzematge=e,this.usuari=String(t||"anonim"),this.ara=s,this.ttlMs=r,this.clau=`${B}navegacio:${this.usuari}`,this.emmagatzematgeResolt=void 0}desa(e){let t=this.emmagatzematgeSegur();if(!t)return!1;try{return t.setItem(this.clau,JSON.stringify({desat:this.ara(),estat:e})),!0}catch{return!1}}recupera(){let e=this.emmagatzematgeSegur();if(!e)return null;let t;try{t=e.getItem(this.clau)}catch{return null}if(t==null)return null;let s;try{s=JSON.parse(t)}catch{return this.esborra(),null}if(!s||typeof s!="object"||Array.isArray(s)||typeof s.desat!="number"||!Number.isFinite(s.desat))return this.esborra(),null;let o=this.ara()-s.desat;return o<0||o>=this.ttlMs?(this.esborra(),null):this.estatValid(s.estat)?s.estat:(this.esborra(),null)}estatValid(e){return!(!e||typeof e!="object"||Array.isArray(e)||!we.has(e.vista)||e.vista==="quadern"&&(typeof e.quadernId!="string"||!e.quadernId.trim()||!Array.isArray(e.vistesOrigen)||e.vistesOrigen.length===0||!e.vistesOrigen.every(t=>_e.has(t))))}esborra(){let e=this.emmagatzematgeSegur();if(e)try{e.removeItem(this.clau)}catch{}}emmagatzematgeSegur(){if(this.emmagatzematge!==void 0)return this.validaEmmagatzematge(this.emmagatzematge);if(this.emmagatzematgeResolt===void 0)try{this.emmagatzematgeResolt=globalThis.localStorage??null}catch{this.emmagatzematgeResolt=null}return this.validaEmmagatzematge(this.emmagatzematgeResolt)}validaEmmagatzematge(e){return!e||typeof e.getItem!="function"||typeof e.setItem!="function"||typeof e.removeItem!="function"?null:e}};var W=class{constructor({logger:e,document:t,optionsBanner:s,acordsDatasource:r,quadernsDatasource:o,agendaDatasource:a,informesDatasource:i,agendaCalendari:n,detallQuadern:d,llistaAcordsTest:l,dashboard:c,memoriaCau:h,estatNavegacio:u,emmagatzematge:m,ara:p,usuari:f}={}){this.logger=e,this.document=t,this.vistaBase="dashboard",this.memoriaCau=h??new L({emmagatzematge:m,usuari:f,ara:p}),this.estatNavegacio=u??new J({emmagatzematge:m,usuari:f,ara:p}),this.acordsDatasource=r??new M({document:t}),this.quadernsDatasource=o??new P({document:t}),this.agendaDatasource=a??new Q({document:t}),this.informesDatasource=i??new j({document:t}),this.agendaCalendari=n??new V({document:t,datasource:this.agendaDatasource,logger:e}),this.detallQuadern=d??new H({document:t,datasource:this.quadernsDatasource,agendaCalendari:this.agendaCalendari,memoriaCau:this.memoriaCau,logger:e}),this.llistaAcordsTest=l??new O({document:t,datasource:this.acordsDatasource,detallQuadern:this.detallQuadern,memoriaCau:this.memoriaCau,onCanviaVista:()=>this.desaNavegacio(),logger:e}),this.dashboard=c??new G({document:t,datasource:new F({acordsDatasource:this.acordsDatasource,quadernsDatasource:this.quadernsDatasource,memoriaCau:this.memoriaCau}),detallQuadern:this.detallQuadern,agenda:this.agendaDatasource,informes:this.informesDatasource,memoriaCau:this.memoriaCau,onCanviaVista:()=>this.desaNavegacio(),logger:e}),this.optionsBanner=s??new I({document:t,memoriaCau:this.memoriaCau,estatNavegacio:this.estatNavegacio,onDashboard:(g,y)=>(this.vistaBase="dashboard",this.dashboard.render(g,y)),onListAgreements:(g,y)=>(this.vistaBase="acords",this.llistaAcordsTest.render(g,y)),onRestaurar:(g,y)=>this.restauraNavegacio(g,y),onRecarregaTot:()=>this.recarregaTot(),onDesaNavegacio:()=>this.desaNavegacio()})}nomsAlumnes(){return this.dashboard.nomsAlumnes()}estatActual(){let e=this.optionsBanner?.content??null,t=e?.scrollTop??0;if(!!(this.detallQuadern?.root&&e?.contains?.(this.detallQuadern.root))){let r=String(this.detallQuadern.acord?.quadern_id??"");if(r){let o=this.vistaBase==="acords"?"acords":"dashboard";return{vista:"quadern",quadernId:r,vistesOrigen:[o],scroll:t,scrollOrigen:o==="acords"?this.llistaAcordsTest?.scrollLlista??0:this.dashboard?.scrollLlista??0,ordre:o==="dashboard"?this.dashboard?.ordreDesat?.()??{}:{},cerca:o==="acords"?this.llistaAcordsTest?.searchInput?.value??"":this.dashboard?.searchInput?.value??""}}}return this.vistaBase==="acords"?{vista:"acords",quadernId:null,vistesOrigen:[],scroll:t,ordre:{},cerca:this.llistaAcordsTest?.searchInput?.value??""}:{vista:"dashboard",quadernId:null,vistesOrigen:[],scroll:t,ordre:this.dashboard?.ordreDesat?.()??{},cerca:this.dashboard?.searchInput?.value??""}}desaNavegacio(){this.estatNavegacio?.desa(this.estatActual())}restauraNavegacio(e,t){if(!e||!t)return!1;if(e.vista==="dashboard")return this.vistaBase="dashboard",this.dashboard.restaura(t,e)===!0;if(e.vista==="acords")return this.vistaBase="acords",this.llistaAcordsTest.restaura(t,e)===!0;if(e.vista==="quadern"){let s=String(e.quadernId??"");if(!s||!this.memoriaCau?.llegeix?.(C(s)))return!1;let o=e.vistesOrigen?.[0]==="acords"?"acords":"dashboard",a=Number.isFinite(e.scroll)?e.scroll:0,i=Number.isFinite(e.scrollOrigen)?e.scrollOrigen:0;if(o==="acords"){if(!this.llistaAcordsTest.restaura(t,{...e,scroll:i}))return!1;let d=this.llistaAcordsTest.acordPerQuadern?.(s);if(!d)return!1;this.vistaBase="acords",this.llistaAcordsTest.obreQuadern(d)}else{if(!this.dashboard.restaura(t,{...e,scroll:i}))return!1;let d=this.dashboard.quadernPerId?.(s);if(!d)return!1;this.vistaBase="dashboard",this.dashboard.obreQuadern(d)}let n=this.optionsBanner?.content??t;return n&&(n.scrollTop=a),!0}return!1}recarregaTot(){this.memoriaCau?.esborraTot?.(),this.estatNavegacio?.esborra?.(),this.dashboard?.netejaCerca?.({desa:!1}),this.llistaAcordsTest?.netejaCerca?.({desa:!1}),this.vistaBase="dashboard"}initialize(){this.optionsBanner.render(),this.logger?.info("Userscript inicialitzat",{url:this.document?.location?.href})}};var Y=class{constructor({window:e,document:t,logger:s,controller:r}={}){this.window=e,this.document=t??e?.document,this.logger=s,this.controller=r??new W({logger:s,document:this.document})}isTopLevelWindow(){try{return this.window?.top===this.window}catch{return!1}}initialize(){return this.isTopLevelWindow()?(this.controller.initialize(),this.window.sBidPowerToys=this.controller,this.window.nomsAlumnes=()=>this.controller.nomsAlumnes(),!0):(this.logger?.info("Inicialitzaci\xF3 omesa dins d\u2019un iframe"),!1)}};(function(){"use strict";let e=new k;new Y({window,document,logger:e}).initialize()})();})();
