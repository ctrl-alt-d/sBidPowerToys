// ==UserScript==
// @name         sBid PowerToys
// @namespace    https://github.com/ctrl-alt-d/sBidPowerToys
// @version      0.3.2
// @description  Millores d'interfície per a la plataforma sBid
// @author       ctrl-alt-d
// @license      MIT
// @match        https://www.empresaiformacio.org/sBid*
// @grant        none
// @run-at       document-idle
// @noframes
// ==/UserScript==

(()=>{var $=class{constructor({debug:t=!1}={}){this.debug=t}info(t,e){this.debug&&console.info("[sBid PowerToys]",t,e??"")}error(t,e){console.error("[sBid PowerToys]",t,e??"")}};var T=class{constructor({document:t,onDashboard:e=()=>{},onListAgreements:s=()=>{},onRestaurar:r=null,onRecarregaTot:a=()=>{},onDesaNavegacio:o=()=>{},estatNavegacio:i=null,memoriaCau:n=null}={}){this.document=t,this.onDashboard=e,this.onListAgreements=s,this.onRestaurar=r,this.onRecarregaTot=a,this.onDesaNavegacio=o,this.estatNavegacio=i,this.memoriaCau=n,this.content=null,this.root=null,this.overlay=null,this.openButton=null,this.dashboardButton=null,this.agreementsButton=null,this.closeButton=null,this.reloadButton=null,this.recarregant=!1}render(){!this.document?.body||this.root||(this.root=this.document.createElement("div"),this.root.className="sbid-powertoys-options",this.root.innerHTML=`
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
    `,this.document.body.append(this.root,this.overlay),this.openButton=this.root.querySelector(".sbid-powertoys-options__button"),this.dashboardButton=this.overlay.querySelector('[data-action="dashboard"]'),this.agreementsButton=this.overlay.querySelector('[data-action="acords"]'),this.closeButton=this.overlay.querySelector(".sbid-powertoys-options__close"),this.reloadButton=this.overlay.querySelector('[data-action="recarrega-tot"]'),this.content=this.overlay.querySelector(".sbid-powertoys-options__content"),this.updateButtonAvailability(),this.openButton.addEventListener("click",()=>this.openOverlay()),this.dashboardButton.addEventListener("click",()=>{this.showDashboard(),this.desaNavegacio()}),this.agreementsButton.addEventListener("click",()=>{this.showAgreements(),this.desaNavegacio()}),this.reloadButton.addEventListener("click",()=>this.recarregaTot()),this.closeButton.addEventListener("click",()=>this.closeOverlay()),this.overlay.addEventListener("click",t=>{t.target===this.overlay&&this.closeOverlay()}),this.document.addEventListener("keydown",t=>{t.key==="Escape"?this.closeOverlay():t.key==="Tab"&&!this.overlay.hidden&&this.keepFocusInOverlay(t)}),this.document.defaultView?.addEventListener("beforeunload",()=>this.desaNavegacio()))}openOverlay(){if(this.updateButtonAvailability(),!this.overlay||this.openButton.disabled)return;this.overlay.hidden=!1,this.openButton.setAttribute("aria-expanded","true");let t=null;try{t=this.estatNavegacio?.recupera?.()??null}catch{t=null}t&&this.restauraVista(t)||(t&&this.estatNavegacio?.esborra?.(),this.showDashboard()),this.dashboardButton.focus()}restauraVista(t){if(typeof this.onRestaurar=="function"){let e=!1;try{e=this.onRestaurar(t,this.content)}catch{e=!1}return e?(this.updateNavigation(this.vistaDeNavegacio(t)),!0):!1}return t.vista==="dashboard"?(this.updateNavigation("dashboard"),this.onDashboard(this.content,{restauracio:t}),!0):t.vista==="acords"?(this.updateNavigation("acords"),this.onListAgreements(this.content,{restauracio:t}),!0):!1}vistaDeNavegacio(t){return t.vista==="acords"||t.vista==="quadern"&&t.vistesOrigen?.[0]==="acords"?"acords":"dashboard"}desaNavegacio(){this.onDesaNavegacio?.()}async recarregaTot(){if(!(this.recarregant||!this.reloadButton)){this.recarregant=!0,this.reloadButton.disabled=!0;try{await this.onRecarregaTot(),this.updateNavigation("dashboard"),await this.showDashboard({forca:!0})}finally{this.recarregant=!1,this.reloadButton&&(this.reloadButton.disabled=!1)}}}showDashboard(t=null){return this.updateNavigation("dashboard"),t?this.onDashboard(this.content,t):this.onDashboard(this.content)}showAgreements(t=null){return this.updateNavigation("acords"),t?this.onListAgreements(this.content,t):this.onListAgreements(this.content)}updateNavigation(t){let e=t==="dashboard";this.dashboardButton?.classList.toggle("sbid-powertoys-button--primary",e),this.dashboardButton?.classList.toggle("sbid-powertoys-button--outline-primary",!e),this.dashboardButton?.setAttribute("aria-pressed",String(e)),this.agreementsButton?.classList.toggle("sbid-powertoys-button--secondary",!e),this.agreementsButton?.classList.toggle("sbid-powertoys-button--outline-secondary",e),this.agreementsButton?.setAttribute("aria-pressed",String(!e))}closeOverlay(){this.overlay&&!this.overlay.hidden&&(this.onDesaNavegacio?.(),this.overlay.hidden=!0,this.openButton.setAttribute("aria-expanded","false"),this.openButton.focus())}updateButtonAvailability(){if(!this.openButton)return;let t=!!this.document.getElementById("loginForm");this.openButton.disabled=t,t?(this.openButton.title="Inicia sessi\xF3 per activar sBidPowerToys",this.memoriaCau?.esborraTot?.(),this.estatNavegacio?.esborra?.()):this.openButton.removeAttribute("title")}keepFocusInOverlay(t){let e=[...this.overlay.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])')].filter(o=>o.getAttribute("aria-hidden")!=="true");if(e.length===0){t.preventDefault();return}let s=e[0],r=e.at(-1),a=this.document.activeElement;(!this.overlay.contains(a)||t.shiftKey&&a===s||!t.shiftKey&&a===r)&&(t.preventDefault(),(t.shiftKey?r:s).focus())}};var Z="https://www.empresaiformacio.org/sBid/modules/GestioFuncioConveni",K=`${Z}?moduleaction=show&clearBackStack=true`,k=class{constructor({document:t,timeoutMs:e=3e4}={}){this.document=t,this.timeoutMs=e,this.consultaEnCurs=null}acordsActualsIAdjacents(){return this.consultaEnCurs||(this.consultaEnCurs=this.consulta().finally(()=>{this.consultaEnCurs=null})),this.consultaEnCurs}async consulta(){if(!this.document?.body)throw new Error("Cal un document de sBid carregat per consultar acords.");let t=this.document.createElement("iframe");t.hidden=!0,t.title="Consulta interna d\u2019acords";try{await this.navega(t,()=>{t.src=K,this.document.body.append(t)});let e=this.cursosAConsultar(t.contentDocument),s=[];for(let[r,a]of e.entries()){r>0&&await this.navega(t,()=>{t.src=K}),await this.enviaCerca(t,1,a);let o=this.nombrePagines(t.contentDocument);s.push(...this.extreuAcords(t.contentDocument,a));for(let i=2;i<=o;i+=1)await this.enviaCerca(t,i),s.push(...this.extreuAcords(t.contentDocument,a))}return s}finally{t.remove()}}navega(t,e){return new Promise((s,r)=>{let a=this.document.defaultView,o=l=>{a.clearTimeout(d),t.removeEventListener("load",i),t.removeEventListener("error",n),l?r(l):s()},i=()=>{try{this.formulari(t.contentDocument),o()}catch(l){o(l)}},n=()=>o(new Error("No s\u2019ha pogut carregar la p\xE0gina d\u2019acords.")),d=a.setTimeout(()=>{o(new Error("sBid no ha respost a la cerca d\u2019acords."))},this.timeoutMs);t.addEventListener("load",i),t.addEventListener("error",n);try{e()}catch(l){o(l)}})}formulari(t){let e=t?.querySelector("form#workingForm");if(!e)throw new Error("No s\u2019ha trobat el formulari d\u2019acords. Comprova la sessi\xF3 de sBid.");return e}selectorCurs(t){let e=this.formulari(t).querySelector('select[name="curs"]');if(!e)throw new Error("No s\u2019ha trobat el selector de curs.");return e}cursosAConsultar(t){let e=this.selectorCurs(t),s=e.value;if(!/^\d+$/.test(s)||!Number.isSafeInteger(Number(s)))throw new Error("No s\u2019ha pogut determinar el curs actual dels acords.");let r=Array.from(e.options);return[Number(s),Number(s)-1,Number(s)+1].map(a=>r.find(o=>o.value===String(a))).filter(Boolean).map(a=>a.text.trim())}enviaCerca(t,e,s=null){return this.navega(t,()=>{let r=this.formulari(t.contentDocument),a=r.querySelector('[name="moduleaction"]'),o=r.querySelector("#query_page");if(!a||!o)throw new Error("El formulari d\u2019acords no cont\xE9 els camps de cerca i paginaci\xF3.");if(r.action=Z,r.method="post",r.target="_self",a.value="consultaConveni",o.value=e===1?"":String(e),s!==null){let i=this.selectorCurs(t.contentDocument),n=Array.from(i.options).find(d=>d.text.trim()===s);if(!n?.value)throw new Error(`No s\u2019ha trobat el curs ${s} al formulari d\u2019acords.`);i.value=n.value,typeof t.contentWindow.canviarCurs=="function"&&t.contentWindow.canviarCurs()}t.contentWindow.HTMLFormElement.prototype.submit.call(r)})}nombrePagines(t){let e=Array.from(t.querySelectorAll("[onclick], [href]")).flatMap(a=>[a.getAttribute("onclick"),a.getAttribute("href")]),s=[t.documentElement.outerHTML,...e].join(" "),r=Array.from(s.matchAll(/novaPag\(\s*(\d+)\s*\)/g),a=>Number(a[1]));return Math.max(1,...r)}extreuAcords(t,e=""){let s=t.querySelector("tbody")?.rows??[];return Array.from(s).filter(r=>r.cells.length>=9).map(r=>{let a=Array.from(r.cells),o=a.map(l=>l.textContent.replace(/\s+/g," ").trim()),i=Array.from(a[8].querySelectorAll("*")).flatMap(l=>Array.from(l.attributes,h=>h.value)).join(" "),n=i.match(/doVeureConveni\(\s*['"]([^'"]*)['"]\s*,\s*['"]([^'"]*)['"]\s*,\s*['"]([^'"]*)['"]\s*\)/),d=i.match(/doVeureQuadern(?:VET)?\(\s*['"]([^'"]*)['"]/);return{codi:o[0],curs:e,estudi:o[1],tipus:o[2],estat:o[3],data_inici:o[4],data_fi:o[5],alumne:o[6],responsabilitat_ss:o[7],codi_provisional:n?n[2].trim():null,programa:n?n[3].trim():null,quadern_id:d?d[1].trim():null}})}};var M="sbid-powertoys:v1:";var J="dashboard",q="acords",A=f=>`quadern:${f}`,B=class{constructor({emmagatzematge:t,usuari:e="anonim",ara:s=()=>Date.now(),ttlMs:r=6e5}={}){this.emmagatzematge=t,this.usuari=String(e||"anonim"),this.ara=s,this.ttlMs=r,this.generacio=0,this.emmagatzematgeResolt=void 0}clauCompleta(t){return`${M}${this.usuari}:${t}`}async obte(t,e,{forca:s=!1}={}){if(!s){let o=this.llegeix(t);if(o)return{dades:o.dades,deCau:!0,minuts:o.minuts}}let r=this.generacio,a=await e();return r===this.generacio&&this.desa(t,a),{dades:a,deCau:!1,minuts:0}}llegeix(t){let e=this.emmagatzematgeSegur();if(!e)return null;let s=this.clauCompleta(t),r;try{r=e.getItem(s)}catch{return null}if(r==null)return null;let a;try{a=JSON.parse(r)}catch{return this.esborraClau(s),null}if(!a||typeof a!="object"||Array.isArray(a)||typeof a.desat!="number"||!Number.isFinite(a.desat)||!Object.prototype.hasOwnProperty.call(a,"dades"))return this.esborraClau(s),null;let i=this.ara()-a.desat;return i<0||i>=this.ttlMs?(this.esborraClau(s),null):{dades:a.dades,minuts:Math.floor(i/6e4)}}desa(t,e){let s=this.emmagatzematgeSegur();if(!s)return!1;try{return s.setItem(this.clauCompleta(t),JSON.stringify({desat:this.ara(),dades:e})),!0}catch{return!1}}esborraTot(){this.generacio+=1;let t=this.emmagatzematgeSegur();if(!t)return;let e=[];try{for(let s=0;s<t.length;s+=1){let r=t.key(s);typeof r=="string"&&r.startsWith(M)&&e.push(r)}}catch{return}for(let s of e)this.esborraClau(s)}esborraClau(t){let e=this.emmagatzematgeSegur();if(e)try{e.removeItem(t)}catch{}}emmagatzematgeSegur(){if(this.emmagatzematge!==void 0)return this.validaEmmagatzematge(this.emmagatzematge);if(this.emmagatzematgeResolt===void 0)try{this.emmagatzematgeResolt=globalThis.localStorage??null}catch{this.emmagatzematgeResolt=null}return this.validaEmmagatzematge(this.emmagatzematgeResolt)}validaEmmagatzematge(t){return!t||typeof t.getItem!="function"||typeof t.setItem!="function"||typeof t.removeItem!="function"?null:t}};var tt="Les dades es reconsultaran passats 10 min o abans amb \xABActualitza\xBB o \xABRecarrega tot\xBB.",I=class{constructor({document:t,datasource:e,detallQuadern:s,logger:r,memoriaCau:a=null,onCanviaVista:o=()=>{}}={}){this.document=t,this.datasource=e,this.detallQuadern=s,this.logger=r,this.memoriaCau=a,this.onCanviaVista=o,this.root=null,this.carregant=!1,this.consulta=0,this.acords=[],this.scrollLlista=0,this.botoDe=new Map,this.columnes=[["codi","Codi"],["curs","Curs"],["estudi","Estudi"],["tipus","Tipus"],["estat","Estat"],["data_inici","Data d\u2019inici"],["data_fi","Data de fi"],["alumne","Alumne"],["responsabilitat_ss","Responsabilitat SS"],["codi_provisional","Codi provisional"],["programa","Programa"],["quadern_id","ID del quadern"]]}asseguraRoot(){this.root||(this.root=this.document.createElement("section"),this.root.className="sbid-powertoys-acords",this.root.setAttribute("aria-label","Llista d\u2019acords"),this.root.innerHTML=`
      <h3>Acords</h3>
      <p class="sbid-powertoys-acords__intro">Clica l\u2019ID del quadern per consultar-ne les dades.</p>
      <button class="sbid-powertoys-button sbid-powertoys-button--primary" type="button">Actualitza els acords</button>
      <p class="sbid-powertoys-status" role="status" aria-live="polite"></p>
      <p class="sbid-powertoys-acords__error sbid-powertoys-error" role="alert"></p>
      <div class="sbid-powertoys-acords__resultats sbid-powertoys-table-region" role="region" aria-label="Resultats dels acords"></div>
    `,this.refreshButton=this.root.querySelector("button"),this.status=this.root.querySelector('[role="status"]'),this.error=this.root.querySelector('[role="alert"]'),this.results=this.root.querySelector(".sbid-powertoys-acords__resultats"),this.refreshButton.addEventListener("click",()=>this.carrega({forca:!0})))}render(t,{forca:e=!1}={}){return this.detallQuadern?.desmunta(),this.asseguraRoot(),this.root.parentElement!==t&&t.replaceChildren(this.root),this.carrega({forca:e})}restaura(t,e={}){let s=this.memoriaCau?.llegeix?.(q);if(!s||!Array.isArray(s.dades))return!1;this.consulta+=1,this.detallQuadern?.desmunta(),this.asseguraRoot(),this.root.parentElement!==t&&t.replaceChildren(this.root),this.carregant=!1,this.refreshButton.disabled=!1,this.results.setAttribute("aria-busy","false"),this.error.textContent="",this.acords=s.dades,s.dades.length?this.mostraAcords(s.dades):(this.results.replaceChildren(),this.results.removeAttribute("tabindex"),this.botoDe=new Map),this.status.textContent=this.textEstat(s.dades,s.minuts),this.status.title=tt;let r=Number.isFinite(e.scroll)?e.scroll:0;return this.scrollLlista=r,t.scrollTop=r,!0}textEstat(t,e=0){let s=Number.isFinite(e)&&e>0?` fa ${e} min`:"";if(t.length===0)return s?`No s\u2019ha trobat cap acord (${s.trim()}).`:"No s\u2019ha trobat cap acord.";let r=t.length===1?"1 acord carregat":`${t.length} acords carregats`;return s?`${r}${s}`:`${r}.`}async carrega({forca:t=!1}={}){if(this.carregant&&!t)return;let e=++this.consulta;this.carregant=!0,this.refreshButton.disabled=!0,this.results.setAttribute("aria-busy","true"),this.results.removeAttribute("tabindex"),this.results.replaceChildren(),this.error.textContent="",this.status.textContent="Carregant els acords del curs actual i dels cursos adjacents\u2026";try{let s,r;if(this.memoriaCau){let a=await this.memoriaCau.obte(q,()=>this.datasource.acordsActualsIAdjacents(),{forca:t});s=a.dades,r=a.minuts}else s=await this.datasource.acordsActualsIAdjacents(),r=0;if(e!==this.consulta)return;this.acords=s,s.length===0?(this.botoDe=new Map,this.status.textContent=this.textEstat(s,r)):(this.mostraAcords(s),this.status.textContent=this.textEstat(s,r)),this.status.title=tt}catch(s){if(e!==this.consulta)return;this.status.textContent="",this.error.textContent=`No s\u2019han pogut carregar els acords. ${s?.message||"Comprova la connexi\xF3 i la sessi\xF3 de sBid."} Pots tornar-ho a intentar amb \xABActualitza els acords\xBB.`,this.logger?.error("Error en carregar la llista d\u2019acords",s)}finally{e===this.consulta&&(this.carregant=!1,this.refreshButton.disabled=!1,this.results.setAttribute("aria-busy","false"))}}acordPerQuadern(t){return this.acords.find(e=>String(e?.quadern_id??"").trim()===String(t))??null}obreQuadern(t,e=this.botoDe.get(t)){if(!this.root||!this.detallQuadern)return;let s=this.root.parentElement;s&&(this.scrollLlista=s.scrollTop,this.detallQuadern.render(s,t,()=>{this.detallQuadern.desmunta(),s.replaceChildren(this.root),(e??this.botoDe.get(t))?.focus(),s.scrollTop=this.scrollLlista,this.onCanviaVista?.()}),this.onCanviaVista?.())}mostraAcords(t){this.botoDe=new Map;let e=this.document.createElement("table");e.className="sbid-powertoys-table";let s=e.createCaption();s.className="sbid-powertoys-table__caption",s.textContent="Acords del curs actual i dels cursos adjacents disponibles";let r=e.createTHead().insertRow();for(let[,o]of this.columnes){let i=this.document.createElement("th");i.scope="col",i.textContent=o,r.append(i)}let a=e.createTBody();for(let o of t){let i=a.insertRow();for(let[n]of this.columnes){let d=i.insertCell();if(d.textContent=o[n]??"\u2014",n==="quadern_id"&&this.detallQuadern){let l=String(o.quadern_id??"").trim();if(/^\d+$/.test(l)&&!/^0+$/.test(l)){let h=this.document.createElement("button");h.type="button",h.className="sbid-powertoys-acords__quadern sbid-powertoys-button sbid-powertoys-button--link",h.textContent=l,h.setAttribute("aria-label",`Veure el quadern ${l}`),h.addEventListener("click",()=>this.obreQuadern(o,h)),d.replaceChildren(h),this.botoDe.set(o,h)}else d.title="Aquest acord no t\xE9 cap quadern disponible."}}}this.results.replaceChildren(e),this.results.tabIndex=0}};var rt="https://www.empresaiformacio.org/sBid/modules/QuadernManagement",L=class{constructor({document:t,fetch:e=t?.defaultView?.fetch?.bind(t.defaultView),timeoutMs:s=3e4}={}){this.document=t,this.fetch=e,this.timeoutMs=s}async consultaQuadern(t,e=null){t=this.identificador(t,"quadern_id"),e=e===null?this.programaDelQuadern(t):this.identificador(e,"programa");let s=this.document?.defaultView;if(!s||typeof this.fetch!="function")throw new Error("Cal un document de sBid carregat i fetch per consultar un quadern.");let r=new URL(rt);r.searchParams.set("moduleaction","showQuadern"),r.searchParams.set("quadernId",t),e!==null&&r.searchParams.set("newSystem",e);let a=new s.AbortController,o=s.setTimeout(()=>a.abort(),this.timeoutMs);try{let i=await this.fetch(r.href,{credentials:"same-origin",signal:a.signal});if(!i.ok)throw new Error(`sBid ha retornat HTTP ${i.status} en consultar el quadern.`);let n=await i.text(),d=new s.DOMParser().parseFromString(n,"text/html");try{return this.extreuQuadern(d,t,e)}catch(l){if(e!==null)throw l;let h=l?.message??String(l);throw new Error(`${h} Si cal el programa, indica'l com a segon argument (newSystem, no el curs).`,{cause:l})}}catch(i){if(a.signal.aborted)throw new Error(`sBid no ha respost a la consulta del quadern ${t}.`,{cause:i});let n=i?.message??String(i);throw new Error(`No s'ha pogut consultar quadernId=${t}: ${n}`,{cause:i})}finally{s.clearTimeout(o)}}identificador(t,e){if(typeof t=="number"&&!Number.isSafeInteger(t))throw new Error(`${e} ha de ser un enter positiu segur o una cadena de d\xEDgits.`);let s=String(t).trim();if(!/^\d+$/.test(s)||/^0+$/.test(s))throw new Error(`${e} ha de ser un enter positiu.`);return s}programaDelQuadern(t){let e=this.document?.querySelectorAll("[onclick], [href], script")??[];for(let s of e){let r=[s.getAttribute("onclick"),s.getAttribute("href")];s.tagName==="SCRIPT"&&r.push(s.textContent);for(let a of r)for(let o of(a??"").matchAll(/\bdoVeureQuadern\(\s*['"](\d+)['"]\s*,\s*['"](\d+)['"]/g))if(o[1]===t)return this.identificador(o[2],"programa")}return null}text(t){return t?t.nodeType===3?t.textContent.replace(/\s+/g," ").trim():[1,9,11].includes(t.nodeType)?Array.from(t.childNodes,e=>this.text(e)).join(" ").replace(/\s+/g," ").trim():"":""}camps(t){let e=[];for(let s of t?.querySelectorAll("label")??[]){let r=s.nextElementSibling,o=(r?.matches(".form-control-static, .form-control-plaintext")?r:r?.querySelector(".form-control-static, .form-control-plaintext"))??r;o&&e.push([this.text(s).replace(/:+$/,""),this.text(o)])}return Object.fromEntries(e)}hores(t){let e=/^([+-]?\d+(?:[.,]\d+)?)\s*(?:h\s*(\d+)\s*min)?\s*h?$/i.exec((t??"").trim());if(!e)return null;let s=Number(e[1].replace(",","."));return Number.isFinite(s)?s+(e[2]===void 0?0:Number(e[2])/60):null}comptadorsHores(t){let e=new Map(Array.from(t?.querySelectorAll("label")??[],s=>[this.text(s).replace(/:+$/,"").trim(),this.text(s.nextElementSibling)]));return Object.fromEntries([["hores_informades","Hores informades"],["hores_validades","Hores validades"],["hores_restants_per_informar","Hores restants per informar"],["hores_restants_per_validar","Hores restants per validar"]].map(([s,r])=>[s,this.hores(e.get(r))]))}extreuQuadern(t,e,s=null){e=this.identificador(e,"quadern_id");let r=Array.from(t.querySelectorAll("script")).flatMap(u=>Array.from(u.textContent.matchAll(/\bvar\s+quadern\s*=\s*(\d+)\s*;/g),c=>c[1])),a=t.cloneNode(!0);a.querySelectorAll("script, style, noscript, .modal").forEach(u=>u.remove());let o=a.querySelector('form#workingForm[action*="QuadernManagement"]');if(!o){let u=[...new Set(Array.from(a.querySelectorAll(".alert-danger"),m=>this.text(m)).filter(Boolean))],c=u.length?`sBid ha retornat: ${u.join("; ")}`:"No s'ha rebut la fitxa del quadern.";throw new Error(`${c} S'ha consultat quadernId=${e}. Cal l'ID intern del quadern (columna QUADERN de llista acords), no el codi de l'acord (columna CODI). Comprova tamb\xE9 la sessi\xF3 de sBid.`)}if(r.some(u=>u!==e))throw new Error("La resposta correspon a un altre quadern.");let i=a.querySelector('input[name="cod_alumne_pk"]')?.getAttribute("value")??null,n=new Map(Array.from(a.querySelectorAll(".tab-pane"),u=>[u.id,u]));o.querySelectorAll(".tab-pane").forEach(u=>u.remove());let d=this.camps(o);if(!["Estat Quadern","Alumne/a","Estudi"].every(u=>d[u]))throw new Error("La resposta no cont\xE9 les dades principals del quadern.");let l=[],h="";for(let u of n.get("conveniTab")?.querySelectorAll(".label-info, tr")??[]){if(u.matches(".label-info")&&/^\d{4}\/\d{4}$/.test(this.text(u))&&(h=this.text(u)),u.tagName!=="TR")continue;let c=Object.fromEntries(Array.from(u.cells).filter(p=>p.tagName==="TD").map(p=>[p.getAttribute("data-title"),p]));if(!["DOCUMENT","DATES","ESTAT","REALS/ESTIMADES"].every(p=>c[p]))continue;let m=this.text(c["REALS/ESTIMADES"]).split("/");l.push({curs:h,document:this.text(c.DOCUMENT.querySelector("a")??c.DOCUMENT),dates:this.text(c.DATES),estat:this.text(c.ESTAT),dades_reals:m.length<=2?this.hores(m[0]):null,dades_estimades:m.length===2?this.hores(m[1]):null,accions:Array.from(c.ACCIONS?.querySelectorAll("button, a")??[],p=>this.text(p)).filter(Boolean)})}return{quadern_id:e,programa:s,alumne_id:i,dades:d,acords:l,...this.comptadorsHores(n.get("conveniTab")),qualificacio:this.camps(n.get("qualificacioTab")),resolucions:this.text(n.get("resolucioTab")),reconeixements:this.text(n.get("reconocimientoTab"))}}};function C(){let f=new Date,t=String(f.getMonth()+1).padStart(2,"0"),e=String(f.getDate()).padStart(2,"0");return`${f.getFullYear()}-${t}-${e}`}function E(f){let t=/^(\d{4})-(\d{2})-(\d{2})$/.exec(String(f??""));if(!t)return String(f??"\u2014");let[,e,s,r]=t;return`${r}/${s}/${e}`}var ot="https://www.empresaiformacio.org/sBid/modules/Agenda",z=class{constructor({document:t,fetch:e=t?.defaultView?.fetch?.bind(t.defaultView),timeoutMs:s=3e4,limitMesos:r=12}={}){this.document=t,this.fetch=e,this.timeoutMs=s,this.limitMesos=r}async ultimDiaMarcat(t){return this.recorreMesosEndarrere(t,this.mesActual())}async resumDies(t,{des:e=null,fins:s=null,mesosOmesos:r=new Set}={}){let a=C(),o=m=>/^\d{4}-\d{2}-\d{2}$/.test(m??"")?m.slice(0,7).replace("-",""):null,i=o(e),n=o(s),d=this.mesActual();n&&n<d&&(d=n);let l=null,h=0,u=!1,c=0;for(;t&&c<this.limitMesos&&(!i||d>=i);){if(r.has(d))l||(u=!0);else{let{dies:m}=await this.consultaMes(t,d);if(u||(l??=this.maximInfo(m)),h+=m.filter(p=>p.estat==="tasques"&&p.data<a).length,!i&&!m.some(p=>p.estat==="tasques"||p.estat==="info"))break}c+=1,d=this.mesAnterior(d)}return{ultim:l,ultimDesconegut:u,noInformats:h}}async recorreMesosEndarrere(t,e){let s=e,r=0;for(;t&&r<this.limitMesos;){let a=await this.consultaMes(t,s);r+=1;let o=this.maximInfo(a.dies);if(o)return o;s=this.mesAnterior(s)}return null}async consultaMes(t,e){t=this.entitat(t),e=this.mesValid(e);let s=this.document?.defaultView;if(!s||typeof this.fetch!="function")throw new Error("Cal un document de sBid carregat i fetch per consultar l\u2019agenda.");let r=`${e}01000000`,a=new s.AbortController,o=s.setTimeout(()=>a.abort(),this.timeoutMs);try{let i=await this.fetch(ot,{method:"POST",credentials:"same-origin",headers:{"Content-Type":"application/x-www-form-urlencoded"},body:`moduleaction=diesMarcatsMesAjaxAlumne&entityAlumne=${t}&dia=${r}`,signal:a.signal});if(!i.ok)throw new Error(`sBid ha retornat HTTP ${i.status} en consultar el mes ${e}.`);let n=await i.text();if(/<head/i.test(n))throw new Error("La sessi\xF3 de sBid ha caducat.");let d=this.diesDeResposta(n,e);if(!d.length&&n.replace(/\s/g,""))throw new Error(`Resposta inesperada en consultar el mes ${e}: ${n.trim().slice(0,120)}`);return d.sort((l,h)=>l.dia-h.dia),{mes:e,dies:d,resum:this.comptaResum(d)}}catch(i){if(a.signal.aborted)throw new Error(`sBid no ha respost a la consulta del mes ${e}.`,{cause:i});let n=i?.message??String(i);throw new Error(`No s\u2019ha pogut consultar el mes ${e}: ${n}`,{cause:i})}finally{s.clearTimeout(o)}}entitat(t){let e=String(t??"").trim();if(!/^\d+$/.test(e)||/^0+$/.test(e))throw new Error("entity_alumne ha de ser una cadena de d\xEDgits.");return e}mesValid(t){let e=String(t??"").trim(),s=Number(e.slice(4,6));if(!/^\d{6}$/.test(e)||s<1||s>12)throw new Error("mes ha de tenir el format YYYYMM amb un mes entre 01 i 12.");return e}mesAnterior(t){t=this.mesValid(t);let e=Number(t.slice(0,4)),s=Number(t.slice(4,6));return s===1?`${e-1}12`:`${e}${String(s-1).padStart(2,"0")}`}mesSeguent(t){t=this.mesValid(t);let e=Number(t.slice(0,4)),s=Number(t.slice(4,6));return s===12?`${e+1}01`:`${e}${String(s+1).padStart(2,"0")}`}mesActual(){let t=new Date;return`${t.getFullYear()}${String(t.getMonth()+1).padStart(2,"0")}`}diesDeResposta(t,e){let s=new Map,r=new Date(Number(e.slice(0,4)),Number(e.slice(4,6)),0).getDate();for(let a of String(t).replace(/\s/g,"").split(",").filter(Boolean)){let o=/^(\d+)-(AgCell\w+)$/.exec(a);if(!o)continue;let i=Number(o[1]);if(!Number.isInteger(i)||i<1||i>r)continue;let n=o[2];(!s.get(i)||n==="AgCellSelected")&&s.set(i,this.diaDeClasse(i,n,e))}return[...s.values()]}diaDeClasse(t,e,s){return{data:this.dataIso(s,t),dia:t,estat:this.estatCel(e),classe:e}}comptaResum(t){let e={marcat:0,tasques:0,festa:0,info:0,baixa:0,buit:0};for(let s of t)e[s.estat]+=1;return e}dataIso(t,e){return/^\d{6}$/.test(t??"")?`${t.slice(0,4)}-${t.slice(4,6)}-${String(e).padStart(2,"0")}`:null}estatCel(t){return t.includes("AgCellSelected")?"marcat":t.includes("AgCellData")?"tasques":t.includes("AgCellFesta")?"festa":t.includes("AgCellInfo")?"info":t.includes("AgCellBaixa")?"baixa":"buit"}maximInfo(t){let e=t.filter(s=>s.estat==="info");return e.length?e[e.length-1].data:null}};var at="https://www.empresaiformacio.org/sBid/modules/Tasques";var R=class{constructor({document:t,fetch:e=t?.defaultView?.fetch?.bind(t.defaultView),timeoutMs:s=3e4}={}){this.document=t,this.fetch=e,this.timeoutMs=s,this.consultaEnCurs=null}informesPeriodics(){return this.consultaEnCurs||(this.consultaEnCurs=this.consulta().finally(()=>{this.consultaEnCurs=null})),this.consultaEnCurs}async consulta(){if(!this.document?.defaultView||typeof this.fetch!="function")throw new Error("Cal un document de sBid carregat i fetch per consultar els informes peri\xF2dics.");await this.envia({moduleaction:"show",avuiAnyMes:"",diaMarcat:"",notificacioTascaPk:"",cod_centre_treball_pk:"",tipusTasques:"",data_desde:"",data_fins:"",estat:"P",professor:""},"el m\xF2dul de tasques");let t=await this.envia({moduleaction:"search",qid:"",tipusTasques:"1",data_desde:"",data_fins:"",estat:"",professor:""},"la p\xE0gina 1"),e=this.extreuInformes(t),s=this.nombrePagines(t);for(let r=2;r<=s;r+=1){let a=this.campsPaginacio(t);t=await this.envia({...a,moduleaction:"search",page:String(r)},`la p\xE0gina ${r}`),e.push(...this.extreuInformes(t))}return e}async envia(t,e){let s=this.document.defaultView,r=new s.AbortController,a=s.setTimeout(()=>r.abort(),this.timeoutMs);try{let o=await this.fetch(at,{method:"POST",credentials:"same-origin",headers:{"Content-Type":"application/x-www-form-urlencoded"},body:new s.URLSearchParams(t).toString(),signal:r.signal});if(!o.ok)throw new Error(`sBid ha retornat HTTP ${o.status}.`);let i=new s.DOMParser().parseFromString(await o.text(),"text/html");return this.comprova(i),i}catch(o){if(r.signal.aborted)throw new Error(`sBid no ha respost en consultar ${e} dels informes peri\xF2dics.`,{cause:o});let i=o?.message??String(o);throw new Error(`No s'ha pogut consultar ${e} dels informes peri\xF2dics: ${i}`,{cause:o})}finally{s.clearTimeout(a)}}comprova(t){if(t.querySelector("#loginForm"))throw new Error("La sessi\xF3 de sBid ha caducat.");if(!t.querySelector('form#workingForm[action*="Tasques"]')){let e=[...new Set(Array.from(t.querySelectorAll(".alert-danger"),s=>this.text(s)).filter(Boolean))];throw new Error(e.length?`sBid ha retornat: ${e.join("; ")}`:"No s'ha rebut la p\xE0gina de tasques.")}}text(t){return(t?.textContent??"").replace(/\s+/g," ").trim()}campsPaginacio(t){let e={};for(let s of t.querySelectorAll('form#workingForm input[type="hidden"][name]'))e[s.getAttribute("name")]=s.getAttribute("value")??"";return e}nombrePagines(t){let e=1;for(let s of t.querySelectorAll(".pagination a[href]")){let r=/novaPag\((\d+)\)/.exec(s.getAttribute("href"));r&&(e=Math.max(e,Number(r[1])))}return e}dataIso(t){let e=/^(\d{2})\/(\d{2})\/(\d{4})$/.exec(t);if(!e)return null;let[,s,r,a]=e,o=new Date(Number(a),Number(r)-1,Number(s));return o.getMonth()===Number(r)-1&&o.getDate()===Number(s)?`${a}-${r}-${s}`:null}estat(t){return/^realitzad/i.test(t)?"realitzat":/^pendent/i.test(t)?"pendent":"desconegut"}extreuInformes(t){let e=[];for(let s of t.querySelectorAll("tr")){let r=Object.fromEntries(Array.from(s.cells).filter(d=>d.tagName==="TD").map(d=>[d.getAttribute("data-title"),d]));if(!r.DATA||!r.ESTAT)continue;let a=Array.from(r.ACCIONS?.querySelectorAll("*")??[]).flatMap(d=>Array.from(d.attributes,l=>l.value)).join(" "),o=this.dataIso(this.text(r.DATA)),i=Object.entries(r).find(([d])=>/^DESCRIP/i.test(d??""))?.[1],n=this.text(r.ESTAT);e.push({data:o,mes:o?o.slice(0,7).replace("-",""):null,descripcio:this.text(i),estat:this.estat(n),text:n,codi_acord:/[?&]codi_conveni=(\d+)/.exec(a)?.[1]??null,valoracio_id:/[?&]conveni_valoracio_pk=(\d+)/.exec(a)?.[1]??null})}return e}};var S=class{constructor({document:t}={}){this.document=t,this.format=new Intl.NumberFormat("ca",{maximumFractionDigits:2})}formatHores(t){return Number.isFinite(t)?`${this.format.format(t)} h`:"\u2014"}totalHores(t){let{hores_informades:e,hores_restants_per_informar:s}=t;return!Number.isFinite(e)||!Number.isFinite(s)?null:e+s}progres(t){let{hores_informades:e,hores_restants_per_informar:s}=t,r=this.totalHores(t);return r===null||e<0||s<0||r<=0?null:e/r}marcaAlerta(t,e){let s=t.querySelector('[data-xifra="validar"]');if(!s)return;s.classList.add("sbid-powertoys-hores__xifra--alerta");let r=s.querySelector('[role="img"]');r||(r=this.document.createElement("span"),r.setAttribute("role","img"),r.textContent="\u26A0\uFE0F",s.querySelector("dd").append(" ",r)),r.setAttribute("aria-label",e),r.title=e}render(t,{ambValidades:e=!1}={}){let s=this.document.createElement("div");s.className="sbid-powertoys-hores";let{hores_informades:r,hores_restants_per_informar:a}=t,o=this.totalHores(t),i=this.progres(t),n=this.document.createElement("p");n.className="sbid-powertoys-hores__cap";let d=this.document.createElement("strong");d.className="sbid-powertoys-hores__informades",d.textContent=this.formatHores(r);let l=this.document.createElement("span");if(l.className="sbid-powertoys-hores__total",l.textContent=`de ${this.formatHores(o)} informades`,n.append(d," ",l),i!==null){let c=this.document.createElement("span");c.className="sbid-powertoys-hores__percentatge",c.textContent=`${this.format.format(100*i)}%`,n.append(c)}if(s.append(n),i!==null){let c=this.document.createElement("div");c.className="sbid-powertoys-progress",c.setAttribute("role","progressbar"),c.setAttribute("aria-valuemin","0"),c.setAttribute("aria-valuemax",String(o)),c.setAttribute("aria-valuenow",String(r)),c.setAttribute("aria-label",`Hores informades \xB7 ${t.dades["Alumne/a"]} \xB7 Quadern ${t.quadern_id}`),c.setAttribute("aria-valuetext",`${this.format.format(r)} de ${this.format.format(o)} h informades; ${this.format.format(a)} h pendents`);let m=this.document.createElement("div");m.className="sbid-powertoys-progress__bar",m.style.width=`${100*i}%`,c.append(m),s.append(c)}let h=this.document.createElement("dl");h.className="sbid-powertoys-hores__xifres";for(let[c,m,p]of[["informar","Falten per informar",a],["validar","Pendents de validar",t.hores_restants_per_validar],...e?[["validades","Validades",t.hores_validades]]:[]]){let g=this.document.createElement("div");g.className="sbid-powertoys-hores__xifra",g.dataset.xifra=c;let b=this.document.createElement("dt");b.textContent=m;let _=this.document.createElement("dd");_.textContent=this.formatHores(p),g.append(b,_),h.append(g)}s.append(h);let u=this.document.createElement("dl");u.className="sbid-powertoys-hores__detall";for(let[c,m,p]of[["curriculars","Curriculars",t.dades["Hores curriculars de l'estada a l'empresa"]],["exempcio","Exempci\xF3",t.dades.Exempci\u00F3]]){let g=this.document.createElement("div");g.dataset.detall=c;let b=this.document.createElement("dt");b.textContent=m;let _=this.document.createElement("dd");_.textContent=String(p??"").trim()||"\u2014",g.append(b,_),u.append(g)}return s.append(u),s}};var it=new Set(["Alumne/a","Estudi","Estat Quadern","Hores curriculars de l'estada a l'empresa","Exempci\xF3"]),nt="Les dades es reconsultaran passats 10 min o abans amb \xABActualitza\xBB o \xABRecarrega tot\xBB.",O=class{constructor({document:t,datasource:e,agendaCalendari:s=null,blocHores:r,logger:a,memoriaCau:o=null}={}){this.document=t,this.datasource=e,this.agendaCalendari=s,this.blocHores=r??new S({document:t}),this.logger=a,this.memoriaCau=o,this.root=null,this.consulta=0}render(t,e,s,{textTorna:r="\u2190 Torna a la llista d\u2019acords",navegacio:a=null,enfoca:o="torna"}={}){this.desmunta(),this.acord=e,this.root=this.document.createElement("section"),this.root.className="sbid-powertoys-quadern",this.root.setAttribute("aria-label","Detall del quadern"),this.root.innerHTML=`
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
    `;let i=`Quadern ${e.quadern_id}${e.codi?` \xB7 Acord ${e.codi}`:""}`;this.root.querySelector(".sbid-powertoys-quadern__ref").textContent=i,this.mostraCapcalera({"Alumne/a":e.dades?.["Alumne/a"]??e.alumne,Estudi:e.dades?.Estudi??e.estudi,"Estat Quadern":e.dades?.["Estat Quadern"]}),this.status=this.root.querySelector('[role="status"]'),this.error=this.root.querySelector('[role="alert"]'),this.content=this.root.querySelector(".sbid-powertoys-quadern__contingut"),this.retry=this.root.querySelector('[data-action="reintenta"]'),this.retry.addEventListener("click",()=>this.carrega());let n=this.root.querySelector('[data-action="torna"]');n.textContent=r,n.addEventListener("click",s);let d=this.root.querySelector(".sbid-powertoys-quadern__navegacio");for(let[h,u,c]of[["anterior","\u2190 ",""],["seguent",""," \u2192"]]){let m=a?.[h];if(!m)continue;let p=d.querySelector(`[data-action="${h}"]`);p.hidden=!1,p.textContent=`${u}${m.etiqueta}${c}`,p.setAttribute("aria-label",`${h==="anterior"?"Alumne anterior":"Alumne seg\xFCent"}: ${p.textContent}`),p.addEventListener("click",m.onClick),d.hidden=!1}return t.replaceChildren(this.root),(this.root.querySelector(`[data-action="${o}"]:not([hidden])`)??n).focus(),this.carrega()}desmunta(){this.consulta+=1,this.agendaCalendari?.desmunta(),this.carregant=!1,this.root?.remove(),this.root=null}async carrega(){if(!this.root||this.carregant)return;let t=++this.consulta;this.carregant=!0,this.content.replaceChildren(),this.content.setAttribute("aria-busy","true"),this.error.textContent="",this.document.activeElement===this.retry&&this.root.querySelector('[data-action="torna"]').focus(),this.retry.hidden=!0,this.retry.disabled=!0,this.status.textContent="Carregant les dades del quadern\u2026";try{let e=String(this.acord.programa??"").trim()||null,s;if(this.memoriaCau?s=await this.memoriaCau.obte(A(this.acord.quadern_id),()=>this.datasource.consultaQuadern(this.acord.quadern_id,e)):s={dades:await this.datasource.consultaQuadern(this.acord.quadern_id,e),minuts:0},t!==this.consulta)return;this.mostraQuadern(s.dades),this.status.textContent=s.minuts>0?`Carregat fa ${s.minuts} min`:"Quadern carregat.",this.status.title=nt}catch(e){if(t!==this.consulta)return;this.status.textContent="",this.error.textContent=`No s\u2019han pogut carregar les dades del quadern. ${e?.message||"Comprova la connexi\xF3 i la sessi\xF3 de sBid."}`,this.retry.hidden=!1,this.retry.disabled=!1,this.logger?.error("Error en carregar el quadern",e)}finally{t===this.consulta&&(this.carregant=!1,this.content.setAttribute("aria-busy","false"))}}mostraCapcalera(t){let e=r=>String(r??"").trim();this.root.querySelector("h3").textContent=e(t["Alumne/a"])||`Quadern ${this.acord.quadern_id}`,this.root.querySelector(".sbid-powertoys-quadern__estudi").textContent=e(t.Estudi);let s=this.root.querySelector(".sbid-powertoys-quadern__estat");s.textContent=e(t["Estat Quadern"]),s.hidden=!s.textContent,s.classList.toggle("sbid-powertoys-quadern__estat--pendent",s.textContent==="Pendent"),s.classList.toggle("sbid-powertoys-quadern__estat--qualificat",s.textContent==="Qualificat")}mostraQuadern(t){this.mostraCapcalera(t.dades);let e=this.document.createElement("div");e.className="sbid-powertoys-quadern__cos";let s=this.document.createElement("div");s.className="sbid-powertoys-quadern__principal",e.append(s),this.content.append(e);let r=this.document.createElement("section");r.className="sbid-powertoys-quadern__progres",r.append(this.titol("Hores"),this.blocHores.render(t,{ambValidades:!0})),s.append(r);let a=this.document.createElement("section");if(a.className="sbid-powertoys-quadern__acords",a.append(this.titol("Acords del quadern")),s.append(a),t.acords.length){let o=this.document.createElement("div");o.className="sbid-powertoys-quadern__taula sbid-powertoys-table-region",o.setAttribute("role","region"),o.setAttribute("aria-label","Acords de tots els cursos del quadern"),o.tabIndex=0;let i=this.document.createElement("table");i.className="sbid-powertoys-table";let n=i.createCaption();n.className="sbid-powertoys-table__caption",n.textContent=`${t.acords.length} acords \xB7 Tots els cursos disponibles`;let d=[["curs","Curs"],["document","Document"],["dates","Dates i incid\xE8ncies"],["estat","Estat"],["dades_reals","Hores reals"],["dades_estimades","Hores estimades"],["accions","Accions disponibles a sBid"]],l=i.createTHead().insertRow();for(let[,u]of d){let c=this.document.createElement("th");c.scope="col",c.textContent=u,l.append(c)}let h=i.createTBody();for(let u of t.acords){let c=h.insertRow(),m=String(u?.estat??"").trim();m==="En curs"&&c.classList.add("sbid-powertoys-quadern__acord--en-curs"),m==="Anul\xB7lat"&&c.classList.add("sbid-powertoys-quadern__acord--anullat");for(let[p]of d){if(p==="dades_reals"||p==="dades_estimades"){c.insertCell().textContent=this.blocHores.formatHores(u[p]);continue}c.insertCell().textContent=(p==="accions"?u.accions.join(" \xB7 "):u[p])||"\u2014"}}o.append(i),a.append(o)}else{let o=this.document.createElement("p");o.textContent="Aquest quadern no cont\xE9 cap acord.",a.append(o)}if(this.agendaCalendari&&t.alumne_id){let o=this.document.createElement("div");o.className="sbid-powertoys-quadern__lateral",e.append(o),this.agendaCalendari.render(o,{alumne_id:t.alumne_id,nom:t.dades["Alumne/a"]})}this.mostraCamps("Altres dades del quadern",Object.fromEntries(Object.entries(t.dades).filter(([o])=>!it.has(o)))),this.mostraCamps("Qualificaci\xF3",t.qualificacio);for(let[o,i]of[["resolucions","Resolucions"],["reconeixements","Reconeixements"]]){if(!t[o])continue;let n=this.document.createElement("p");n.className="sbid-powertoys-quadern__text",n.textContent=t[o],this.content.append(this.titol(i),n)}}titol(t){let e=this.document.createElement("h4");return e.className="sbid-powertoys-quadern__heading",e.textContent=t,e}mostraCamps(t,e){if(!Object.keys(e).length)return;let s=this.document.createElement("dl");s.className="sbid-powertoys-quadern__fields";for(let[r,a]of Object.entries(e)){let o=this.document.createElement("div");o.className="sbid-powertoys-quadern__field";let i=this.document.createElement("dt");i.className="sbid-powertoys-quadern__field-label",i.textContent=r;let n=this.document.createElement("dd");n.className="sbid-powertoys-quadern__field-value",n.textContent=a||"\u2014",o.append(i,n),s.append(o)}this.content.append(this.titol(t),s)}};var dt=["DL","DM","DC","DJ","DV","DS","DG"],lt=["Dilluns","Dimarts","Dimecres","Dijous","Divendres","Dissabte","Diumenge"],ct={info:"dia marcat",tasques:"dia amb tasques",festa:"dia festiu",baixa:"abs\xE8ncia",marcat:"dia seleccionat",buit:"dia normal"},ut=[["info","Dia marcat"],["tasques","Dia amb tasques"],["festa","Dia festiu"],["baixa","Abs\xE8ncia"],["marcat","Dia seleccionat"],["buit","Dia normal"],["avui","Avui"]],ht=[["info","dia marcat","dies marcats"],["tasques","dia amb tasques","dies amb tasques"],["festa","dia festiu","dies festius"],["baixa","abs\xE8ncia","abs\xE8ncies"],["marcat","dia seleccionat","dies seleccionats"]],Q=class{constructor({document:t,datasource:e,logger:s}={}){this.document=t,this.datasource=e,this.logger=s,this.root=null,this.consulta=0,this.generacio=0,this.cache=new Map,this.alumne_id=null,this.nom="",this.mes=null,this.pendent=null,this.badge=null}render(t,{alumne_id:e,nom:s=""}={}){return this.consulta+=1,this.generacio+=1,this.alumne_id=e,this.nom=s,this.mes=this.datasource.mesActual(),this.pendent=null,this.badge=null,this.cache=new Map,this.root=this.document.createElement("div"),this.root.className="sbid-powertoys-agenda",this.root.innerHTML=`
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
    `,this.titolMes=this.root.querySelector(".sbid-powertoys-agenda__mes"),this.badgeElement=this.root.querySelector(".sbid-powertoys-agenda__badge"),this.missatge=this.root.querySelector('[role="status"]'),this.errorElement=this.root.querySelector('[role="alert"]'),this.reintenta=this.root.querySelector('[data-action="reintenta"]'),this.taula=this.root.querySelector(".sbid-powertoys-agenda__calendari"),this.regio=this.root.querySelector(".sbid-powertoys-agenda__taula"),this.resum=this.root.querySelector(".sbid-powertoys-agenda__resum"),this.llegenda=this.root.querySelector(".sbid-powertoys-agenda__llegenda"),this.botoAnterior=this.root.querySelector('[data-action="anterior"]'),this.botoSeguent=this.root.querySelector('[data-action="seguent"]'),this.botoAnterior.addEventListener("click",()=>{this.canviaMes(this.datasource.mesAnterior(this.mes))}),this.botoSeguent.addEventListener("click",()=>{this.canviaMes(this.datasource.mesSeguent(this.mes))}),this.reintenta.addEventListener("click",()=>this.carregaMes(this.pendent??this.mes)),this.pintaLlegenda(),t.replaceChildren(this.root),this.carregaBadge(),this.carregaMes(this.mes)}desmunta(){this.consulta+=1,this.generacio+=1}async canviaMes(t){!t||t===this.mes||await this.carregaMes(t)}async carregaMes(t){let e=++this.consulta;this.setCarregant(!0),this.mostraError(null);try{let s=await this.obteMes(t);if(e!==this.consulta)return;this.mes=t,this.pendent=null,this.pinta(s)}catch(s){if(e!==this.consulta)return;this.pendent=t,this.logger?.error("Error en consultar l\u2019agenda de l\u2019alumne",s),this.mostraError(s??new Error("Error desconegut"))}finally{e===this.consulta&&this.setCarregant(!1)}}obteMes(t){let e=`${this.alumne_id}:${t}`,s=this.cache.get(e);return s||(s=this.datasource.consultaMes(this.alumne_id,t),this.cache.set(e,s),s.catch(()=>this.cache.delete(e))),s}carregaBadge(){if(this.badge!==null)return;let t=this.generacio;this.datasource.ultimDiaMarcat(this.alumne_id).then(e=>{t===this.generacio&&(this.badge=e,this.badgeElement?.isConnected&&(this.badgeElement.textContent=e?`\xDAltim dia marcat: ${E(e)}`:`Cap dia marcat en els darrers ${this.datasource.limitMesos} mesos`))},e=>{t===this.generacio&&(this.badge=null,this.logger?.error("Error en consultar l\u2019\xFAltim dia marcat",e),this.badgeElement?.isConnected&&(this.badgeElement.textContent="\xDAltim dia marcat: no disponible"))})}setCarregant(t){this.regio.setAttribute("aria-busy",String(t)),this.regio.classList.toggle("sbid-powertoys-agenda__carregant",t),this.missatge.textContent=t?`Carregant l\u2019agenda${this.nom?` de ${this.nom}`:" de l\u2019alumne"}\u2026`:"";for(let e of this.root.querySelectorAll(".sbid-powertoys-agenda__nav button"))e.disabled=t}mostraError(t){let e=t?.message??String(t??"Error desconegut");this.errorElement.hidden=!t,this.reintenta.hidden=!t,this.errorElement.textContent=t?`No s\u2019ha pogut consultar l\u2019agenda${this.nom?` de ${this.nom}`:""}. Comprova la connexi\xF3 i la sessi\xF3 de sBid. (${e})`:""}pinta(t){let{any:e,nomMes:s}=this.nomMesDe(this.mes),r=Number(this.mes.slice(4,6)),o=(new Date(e,r-1,1).getDay()+6)%7,i=new Date(e,r,0).getDate();this.titolMes.textContent=`${s} ${e}`,this.taula.setAttribute("aria-label",`Agenda de ${this.nom||"l\u2019alumne"} \xB7 ${s} ${e}`),this.pintaNavegacio();let n=new Map(t.dies.map(p=>[p.dia,p])),d=C(),l=Math.ceil((o+i)/7)*7,h=this.document.createElement("thead"),u=h.insertRow();for(let[p,g]of dt.entries()){let b=this.document.createElement("th");b.scope="col",b.textContent=g,b.title=lt[p],u.append(b)}let c=this.document.createElement("tbody"),m=null;for(let p=0;p<l;p+=1){p%7===0&&(m=c.insertRow());let g=this.document.createElement("td");if(p<o||p>=o+i)g.className="sbid-powertoys-agenda__dia sbid-powertoys-agenda__dia--fora",g.setAttribute("aria-hidden","true");else{let b=p-o+1,D=n.get(b)?.estat??"buit",N=`${this.mes.slice(0,4)}-${this.mes.slice(4,6)}-${String(b).padStart(2,"0")}`,y=new Date(e,r-1,b),v=y.getDay()===0||y.getDay()===6;g.className=["sbid-powertoys-agenda__dia",`sbid-powertoys-agenda__dia--${D}`,v?"sbid-powertoys-agenda__dia--cap-setmana":"",N===d?"sbid-powertoys-agenda__dia--avui":""].filter(Boolean).join(" "),g.textContent=String(b),g.setAttribute("aria-label",`${b} de ${s.toLowerCase()} de ${e}, ${ct[D]}${N===d?", avui":""}`)}m.append(g)}this.taula.replaceChildren(h,c),this.pintaResum(t.resum)}pintaNavegacio(){let t=this.nomMesDe(this.datasource.mesAnterior(this.mes)),e=this.nomMesDe(this.datasource.mesSeguent(this.mes));this.botoAnterior.setAttribute("aria-label",`Mes anterior: ${t.nomMes} ${t.any}`),this.botoSeguent.setAttribute("aria-label",`Mes seg\xFCent: ${e.nomMes} ${e.any}`)}pintaResum(t){let e=ht.map(([a,o,i])=>[t[a]??0,o,i]).filter(([a])=>a>0).map(([a,o,i])=>`${a} ${a===1?o:i}`);if(e.length){this.resum.textContent=e.join(" \xB7 ");return}let{any:s,nomMes:r}=this.nomMesDe(this.mes);this.resum.textContent=`Cap dia marcat durant ${r.toLowerCase()} de ${s}.`}pintaLlegenda(){for(let[t,e]of ut){let s=this.document.createElement("li"),r=this.document.createElement("span");r.className=`sbid-powertoys-agenda__mostra sbid-powertoys-agenda__mostra--${t}`,r.setAttribute("aria-hidden","true"),s.append(r,e),this.llegenda.append(s)}}nomMesDe(t){let e=Number(t.slice(0,4)),s=Number(t.slice(4,6)),r=new Date(e,s-1,1);return{any:e,nomMes:this.capitalitzat(new Intl.DateTimeFormat("ca",{month:"long"}).format(r))}}capitalitzat(t){return t.charAt(0).toUpperCase()+t.slice(1)}};var P=class{constructor({acordsDatasource:t,quadernsDatasource:e,memoriaCau:s=null}={}){this.acordsDatasource=t,this.quadernsDatasource=e,this.memoriaCau=s}async llistaQuaderns(t=()=>{},{forca:e=!1}={}){let s=this.memoriaCau?.generacio,r=await this.obteAmbCau(q,()=>this.acordsDatasource.acordsActualsIAdjacents(),e);if(this.cauEsborrada(s))return[];let a=new Map;for(let n of r){let d=String(n.quadern_id??"").trim();if(!/^\d+$/.test(d)||/^0+$/.test(d))continue;let l=String(n.programa??"").trim()||null;(!a.has(d)||!a.get(d)&&l)&&a.set(d,l)}let o=[],i=a.size;t({carregats:0,total:i});for(let[n,d]of a){if(this.cauEsborrada(s))return o;let l=await this.obteAmbCau(A(n),()=>this.quadernsDatasource.consultaQuadern(n,d),e);if(this.cauEsborrada(s))return o;o.push(l),t({carregats:o.length,total:i})}return o}cauEsborrada(t){return!!this.memoriaCau&&this.memoriaCau.generacio!==t}obteAmbCau(t,e,s){return this.memoriaCau?this.memoriaCau.obte(t,e,{forca:s}).then(r=>r.dades):e()}};var et={realitzat:["R","realitzat"],pendent:["P","pendent"]},H=class{constructor({document:t,avui:e=C}={}){this.document=t,this.avui=e,this.popup=null}mesCurt(t){let e=/^\d{2}(\d{2})(\d{2})$/.exec(String(t??""));return e?`${e[2]}/${e[1]}`:"\u2014"}endarrerits(t){let e=this.avui();return t.filter(s=>s?.estat!=="realitzat"&&/^\d{4}-\d{2}-\d{2}$/.test(s?.data??"")&&s.data<e)}descriu(t){let e=String(t?.estat??"").trim(),s=String(t?.text??"").trim(),[r,a]=et[e]??["?","estat desconegut"],o=e==="pendent"&&/^\d{4}-\d{2}-\d{2}$/.test(t.data??"")&&t.data<this.avui(),i=o?"endarrerit":et[e]?e:"desconegut",n=t?.data?E(t.data):"Sense data";return{variant:i,lletra:r,detall:`${n}: ${s||a}${o?" \xB7 data ja passada":""}`}}render(t){let e=this.document.createElement("ul");e.className="sbid-powertoys-informes",e.setAttribute("aria-label","Informes peri\xF2dics");for(let s of[...t].sort((r,a)=>String(r.data??"").localeCompare(String(a.data??"")))){let{variant:r,lletra:a,detall:o}=this.descriu(s),i=this.document.createElement("li");i.className=`sbid-powertoys-informes__informe sbid-powertoys-informes__informe--${r}`,i.tabIndex=0,i.setAttribute("aria-label",o);let n=this.document.createElement("span");n.className="sbid-powertoys-informes__mes",n.textContent=this.mesCurt(s.mes);let d=this.document.createElement("span");d.className="sbid-powertoys-informes__lletra",d.textContent=a,n.setAttribute("aria-hidden","true"),d.setAttribute("aria-hidden","true"),i.append(n,d);for(let l of["mouseenter","focus","click"])i.addEventListener(l,()=>this.mostraPopup(i,o));for(let l of["mouseleave","blur"])i.addEventListener(l,()=>this.amagaPopup());e.append(i)}return e}mostraPopup(t,e){this.popup||(this.popup=this.document.createElement("div"),this.popup.className="sbid-powertoys-informes__popup",this.popup.setAttribute("role","tooltip")),this.popup.textContent=e,t.parentElement.after(this.popup);let s=t.getBoundingClientRect();this.popup.style.left=`${s.left+s.width/2}px`,this.popup.style.top=`${s.bottom+6}px`,this.popup.hidden=!1}amagaPopup(){this.popup&&(this.popup.hidden=!0)}};var pt=[["alumne","Alumne"],[null,"Dates i incid\xE8ncies"],["progres","Progr\xE9s"],["noInformats","Dies no informats"]],st="Les dades es reconsultaran passats 10 min o abans amb \xABActualitza\xBB o \xABRecarrega tot\xBB.",j=class{constructor({document:t,datasource:e,detallQuadern:s,agenda:r=null,informes:a=null,blocHores:o,informesMensuals:i,logger:n,memoriaCau:d=null,onCanviaVista:l=()=>{}}={}){this.document=t,this.datasource=e,this.detallQuadern=s,this.agenda=r,this.informes=a,this.blocHores=o??new S({document:t}),this.informesMensuals=i??new H({document:t}),this.logger=n,this.memoriaCau=d,this.onCanviaVista=l,this.ordreTaules=new Map,this.grups=[],this.botoDe=new Map,this.resumDies=new Map,this.root=null,this.container=null,this.carregant=!1,this.consulta=0,this.ordre=[],this.scrollLlista=0,this.peticionsResumDies=new Map,this.periodes=new Map,this.codisAcords=new Map}asseguraRoot(){this.root||(this.root=this.document.createElement("section"),this.root.className="sbid-powertoys-dashboard",this.root.setAttribute("aria-label","Dashboard"),this.root.innerHTML=`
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
    `,this.refreshButton=this.root.querySelector("button"),this.loadingProgress=this.root.querySelector(".sbid-powertoys-dashboard__carrega"),this.progress=this.root.querySelector(".sbid-powertoys-dashboard__progres"),this.progressBar=this.progress.querySelector(".sbid-powertoys-progress__bar"),this.progressLabel=this.root.querySelector(".sbid-powertoys-dashboard__progres-label"),this.progressCount=this.root.querySelector(".sbid-powertoys-dashboard__progres-comptador"),this.status=this.root.querySelector('[role="status"]'),this.error=this.root.querySelector('[role="alert"]'),this.results=this.root.querySelector(".sbid-powertoys-dashboard__resultats"),this.refreshButton.addEventListener("click",()=>this.carrega({forca:!0})))}render(t,{forca:e=!1}={}){return this.detallQuadern.desmunta(),this.asseguraRoot(),this.container=t,t.replaceChildren(this.root),this.carrega({forca:e})}restaura(t,e={}){let s=this.memoriaCau?.llegeix?.(J);if(!s||!Array.isArray(s.dades))return!1;this.consulta+=1,this.detallQuadern.desmunta(),this.asseguraRoot(),this.container=t,t.replaceChildren(this.root),this.carregant=!1,this.refreshButton.disabled=!1,this.loadingProgress.hidden=!0,this.results.setAttribute("aria-busy","false"),this.results.replaceChildren(),this.error.textContent="",this.recuperaOrdre(e.ordre),this.mostraQuaderns(s.dades),this.status.textContent=this.textEstat(s.dades,s.minuts),this.status.title=st;let r=Number.isFinite(e.scroll)?e.scroll:0;return this.scrollLlista=r,t.scrollTop=r,!0}recuperaOrdre(t){if(this.ordreTaules=new Map,!(!t||typeof t!="object"||Array.isArray(t)))for(let[e,s]of Object.entries(t))!s||typeof s!="object"||["alumne","progres","noInformats"].includes(s.criteri)&&this.ordreTaules.set(e,{criteri:s.criteri,descendent:!!s.descendent})}ordreDesat(){return Object.fromEntries([...this.ordreTaules].map(([t,e])=>[t,{criteri:e.criteri,descendent:!!e.descendent}]))}textEstat(t,e=0){let s=Number.isFinite(e)&&e>0?` fa ${e} min`:"";if(t.length===0)return s?`No s\u2019ha trobat cap quadern (${s.trim()}).`:"No s\u2019ha trobat cap quadern.";let r=t.length===1?"1 quadern carregat":`${t.length} quaderns carregats`;return s?`${r}${s}`:`${r}.`}async obteQuaderns(t,e){if(!this.memoriaCau)return{quaderns:await this.datasource.llistaQuaderns(e),minuts:0};let{dades:s,minuts:r}=await this.memoriaCau.obte(J,()=>this.datasource.llistaQuaderns(e,{forca:t}),{forca:t});return{quaderns:s,minuts:r}}async carrega({forca:t=!1}={}){if(this.carregant&&!t)return;let e=++this.consulta;this.carregant=!0,this.refreshButton.disabled=!0,this.results.setAttribute("aria-busy","true"),this.results.replaceChildren(),this.error.textContent="",this.status.textContent="",this.iniciaProgres();try{let{quaderns:s,minuts:r}=await this.obteQuaderns(t,a=>{e===this.consulta&&this.actualitzaProgres(a)});if(e!==this.consulta)return;this.mostraQuaderns(s),this.status.textContent=this.textEstat(s,r),this.status.title=st}catch(s){if(e!==this.consulta)return;this.status.textContent="",this.error.textContent=`No s\u2019han pogut carregar els quaderns. ${s?.message||"Comprova la connexi\xF3 i la sessi\xF3 de sBid."} Pots tornar-ho a intentar amb \xABActualitza els quaderns\xBB.`,this.logger?.error("Error en carregar el Dashboard",s)}finally{e===this.consulta&&(this.loadingProgress.hidden=!0,this.carregant=!1,this.refreshButton.disabled=!1,this.results.setAttribute("aria-busy","false"))}}iniciaProgres(){this.loadingProgress.hidden=!1,this.progressLabel.textContent="Cercant els quaderns disponibles\u2026",this.progressCount.textContent="",this.progress.removeAttribute("aria-valuemin"),this.progress.removeAttribute("aria-valuemax"),this.progress.removeAttribute("aria-valuenow"),this.progress.setAttribute("aria-valuetext","Cercant els quaderns disponibles"),this.progressBar.classList.add("sbid-powertoys-progress__bar--striped"),this.progressBar.style.width="100%"}actualitzaProgres({carregats:t,total:e}={}){if(!Number.isInteger(e)||e<=0||!Number.isInteger(t))return;let s=Math.min(Math.max(t,0),e);this.progressLabel.textContent="Carregant els quaderns\u2026",this.progressCount.textContent=`${s} de ${e}`,this.progress.setAttribute("aria-valuemin","0"),this.progress.setAttribute("aria-valuemax",String(e)),this.progress.setAttribute("aria-valuenow",String(s)),this.progress.setAttribute("aria-valuetext",`${s} de ${e} quaderns carregats`),this.progressBar.style.width=`${100*s/e}%`}mostraQuaderns(t){this.ordre=[],this.grups=[],this.botoDe=new Map,this.resumDies=new Map,this.peticionsResumDies=new Map,this.periodes=this.periodesAlumnes(t),this.codisAcords=this.codisAcordsAlumnes(t),this.peticioInformes=null;let e=new Map,s=new Intl.Collator("ca",{sensitivity:"base",numeric:!0});for(let o of t){let i=o.dades["Estat Quadern"]||"Sense estat",n=o.dades.Estudi||"Sense estudi";e.has(n)||e.set(n,new Map);let d=e.get(n);d.has(i)||d.set(i,[]),d.get(i).push(o)}let r=pt.filter(([o])=>o!=="noInformats"||this.agenda),a=o=>o==="Pendent"?0:o==="Qualificat"?2:1;for(let[o,i]of[...e].sort(([n],[d])=>s.compare(n,d))){let n=this.document.createElement("section");n.className="sbid-powertoys-dashboard__study";let d=this.document.createElement("h4");d.className="sbid-powertoys-dashboard__study-title",d.textContent=o,n.append(d);for(let[l,h]of[...i].sort(([u],[c])=>a(u)-a(c)||s.compare(u,c))){let u=this.document.createElement("section");u.className="sbid-powertoys-dashboard__group";let c=this.document.createElement("h5");c.className="sbid-powertoys-dashboard__group-title",c.textContent=l;let m=this.document.createElement("div");m.className="sbid-powertoys-dashboard__taula sbid-powertoys-table-region",m.setAttribute("role","region"),m.setAttribute("aria-label",`Quaderns de ${o} \xB7 ${l}`),m.tabIndex=0;let p=this.document.createElement("table");p.className="sbid-powertoys-table",p.setAttribute("aria-label",`Quaderns de ${o} \xB7 ${l}`);let g=`${o}
${l}`;this.ordreTaules.has(g)||this.ordreTaules.set(g,{criteri:"alumne",descendent:!1});let b={body:null,files:[],capcaleres:[],ordre:this.ordreTaules.get(g)},_=p.createTHead().insertRow();for(let[y,v]of r){let w=this.document.createElement("th");if(w.scope="col",y){w.dataset.ordre=y;let x=this.document.createElement("button");x.type="button",x.className="sbid-powertoys-table__ordena",x.dataset.etiqueta=v,x.addEventListener("click",()=>this.ordenaPer(b,y)),w.append(x),b.capcaleres.push(w)}else w.textContent=v;_.append(w)}let D=p.createTBody();b.body=D;let{files:N}=b;for(let y of h){let v=this.document.createElement("tr"),w=this.document.createElement("button");w.type="button",w.className="sbid-powertoys-dashboard__alumne sbid-powertoys-button sbid-powertoys-button--link",w.textContent=y.dades["Alumne/a"]||"\u2014",w.setAttribute("aria-label",`${w.textContent}: veure el quadern ${y.quadern_id}`),w.addEventListener("click",()=>{this.scrollLlista=this.container.scrollTop,this.obreQuadern(y)}),this.botoDe.set(y,w);let x=v.insertCell();x.dataset.label="Alumne",x.append(w);let W=this.blocHores.render(y),Y=v.insertCell();Y.dataset.label="Dates i incid\xE8ncies",this.mostraDatesIncidencies(Y,y,W);let X=v.insertCell();if(X.dataset.label="Progr\xE9s",X.append(W),this.agenda){let G=v.insertCell();G.dataset.label="Dies no informats",G.className="sbid-powertoys-dashboard__no-informats",this.mostraDiesNoInformats(G,y)}N.push({quadern:y,row:v})}this.grups.push(b),this.pintaCapcaleres(b),m.append(p),u.append(c,m),n.append(u)}this.results.append(n)}this.aplicaOrdre()}nomsAlumnes(){return[...new Set(this.ordre.map(e=>String(e.dades["Alumne/a"]??"").trim()).filter(Boolean))].sort(new Intl.Collator("ca",{sensitivity:"base"}).compare)}ordenaPer(t,e){let{ordre:s}=t;e===s.criteri?s.descendent=!s.descendent:(s.criteri=e,s.descendent=!1),this.pintaCapcaleres(t),this.aplicaOrdre()}pintaCapcaleres({capcaleres:t,ordre:e}){for(let s of t){let r=s.querySelector("button"),a=s.dataset.ordre===e.criteri;a?s.setAttribute("aria-sort",e.descendent?"descending":"ascending"):s.removeAttribute("aria-sort"),r.textContent=`${r.dataset.etiqueta} ${a?e.descendent?"\u2193":"\u2191":"\u2195"}`,r.title=a?"Inverteix l\u2019ordre":`Ordena per ${r.dataset.etiqueta.toLowerCase()}`}}valorOrdre(t,e){if(e==="progres")return this.blocHores.progres(t);if(e==="noInformats"){let s=this.resumDies.get(t.alumne_id);return!s||s.error?null:s.noInformats}return null}aplicaOrdre(){let t=new Intl.Collator("ca",{sensitivity:"base",numeric:!0}),e=(r,a)=>t.compare(r.dades["Alumne/a"],a.dades["Alumne/a"])||t.compare(r.quadern_id,a.quadern_id),s=this.document.activeElement;this.ordre=[];for(let{body:r,files:a,ordre:{criteri:o,descendent:i}}of this.grups){let n=i?-1:1;a.sort(({quadern:d},{quadern:l})=>{if(o==="alumne")return n*e(d,l);let[h,u]=[this.valorOrdre(d,o),this.valorOrdre(l,o)];return h===null||u===null?(h===null)-(u===null)||e(d,l):n*(h<u?-1:h>u?1:0)||e(d,l)}),r.append(...a.map(d=>d.row)),this.ordre.push(...a.map(d=>d.quadern))}s?.isConnected&&this.root?.contains(s)&&this.document.activeElement!==s&&s.focus({preventScroll:!0})}quadernPerId(t){return this.ordre.find(e=>String(e.quadern_id)===String(t))??null}obreQuadern(t,e="torna"){let s=this.ordre.indexOf(t),r=i=>i.dades["Alumne/a"]||"\u2014",a=s>0?this.ordre[s-1]:null,o=s+1<this.ordre.length?this.ordre[s+1]:null;this.detallQuadern.render(this.container,t,()=>{this.detallQuadern.desmunta(),this.container.replaceChildren(this.root),this.botoDe.get(t)?.focus({preventScroll:!0}),this.container.scrollTop=this.scrollLlista,this.onCanviaVista?.()},{textTorna:"\u2190 Torna a la llista de quaderns",navegacio:{anterior:a&&{etiqueta:r(a),onClick:()=>this.obreQuadern(a,"anterior")},seguent:o&&{etiqueta:r(o),onClick:()=>this.obreQuadern(o,"seguent")}},enfoca:e}),this.onCanviaVista?.()}mostraDatesIncidencies(t,e,s){let r=e.acords??[];if(!r.length){t.textContent="\u2014";return}let a=[];for(let o of r){let i=String(o?.estat??"").trim(),n=this.document.createElement("div");n.className="sbid-powertoys-dashboard__acord",i==="En curs"&&n.classList.add("sbid-powertoys-dashboard__acord--en-curs");let d=this.document.createElement("span");if(d.className="sbid-powertoys-dashboard__dates",d.textContent=o?.dates||"\u2014",n.append(d),i&&i!=="En curs"){let h=this.document.createElement("span");h.className="sbid-powertoys-dashboard__estat-acord",h.textContent=i,n.append(" ",h)}let l=this.codiAcord(o);if(this.informes&&l){let h=this.document.createElement("div");h.className="sbid-powertoys-dashboard__informes",h.setAttribute("aria-busy","true"),n.append(h),a.push({codi:l,contenidor:h})}t.append(n)}a.length&&this.informesPeriodics().then(o=>{let i=0;for(let{codi:n,contenidor:d}of a){let l=(o??[]).filter(h=>h.codi_acord===n);l.length&&d.append(this.informesMensuals.render(l)),i+=this.informesMensuals.endarrerits(l).length,d.setAttribute("aria-busy","false")}i&&this.blocHores.marcaAlerta(s,i===1?"Hi ha 1 informe peri\xF2dic passat sense realitzar":`Hi ha ${i} informes peri\xF2dics passats sense realitzar`)})}informesPeriodics(){if(!this.peticioInformes){let t=this.status;this.peticioInformes=Promise.resolve().then(()=>this.informes.informesPeriodics()).catch(e=>(this.logger?.error("Error en consultar els informes peri\xF2dics",e),t.textContent=`${t.textContent} No s\u2019han pogut carregar els informes peri\xF2dics.`.trim(),null))}return this.peticioInformes}periodesAlumnes(t){let e=new Map;for(let s of t)if(s.alumne_id)for(let r of s.acords??[])for(let[,a,o,i]of String(r?.dates??"").matchAll(/\b(\d{2})\/(\d{2})\/(\d{4})\b/g)){let n=`${i}-${o}-${a}`,d=e.get(s.alumne_id)??{des:n,fins:n};n<d.des&&(d.des=n),n>d.fins&&(d.fins=n),e.set(s.alumne_id,d)}return e}codiAcord(t){return String(t?.document??"").split("/")[0].trim()}codisAcordsAlumnes(t){let e=new Map;for(let{alumne_id:s,acords:r}of t)if(s){e.has(s)||e.set(s,new Set);for(let a of r??[]){let o=this.codiAcord(a);o&&e.get(s).add(o)}}return e}mesosRealitzats(t,e){let s=new Map;for(let{codi_acord:r,mes:a,estat:o}of t??[])!a||!e?.has(r)||s.set(a,(s.get(a)??!0)&&o==="realitzat");return new Set([...s].filter(([,r])=>r).map(([r])=>r))}async consultaResumDies(t){let e=this.periodes.get(t),s=this.codisAcords.get(t),r=this.informes&&s?.size?await this.informesPeriodics():null;return this.agenda.resumDies(t,{...e,mesosOmesos:this.mesosRealitzats(r,s)})}mostraDiesNoInformats(t,e){let{alumne_id:s}=e;if(!s){t.textContent="\u2014";return}t.textContent="\u2026";let r=this.resumDies,a=this.peticionsResumDies.get(s);a||(a=this.consultaResumDies(s).then(o=>o,o=>(this.logger?.error("Error en consultar els dies no informats",o),{error:!0})).then(o=>(r.set(s,o),r===this.resumDies&&this.grups.some(i=>i.ordre.criteri==="noInformats")&&this.aplicaOrdre(),o)),this.peticionsResumDies.set(s,a)),a.then(o=>{if(o.error){t.textContent="\u2014";return}let i=this.document.createElement("span");i.className="sbid-powertoys-dashboard__no-informats-recompte",o.noInformats>0&&i.classList.add("sbid-powertoys-dashboard__no-informats-recompte--pendents"),i.textContent=String(o.noInformats);let n=this.document.createElement("div");if(n.append(i),!o.ultimDesconegut){let d=this.document.createElement("span");d.className="sbid-powertoys-dashboard__ultim-dia",d.textContent=o.ultim?`\xDAltim dia marcat: ${E(o.ultim)}`:"Cap dia marcat",n.append(d)}t.replaceChildren(n)}).catch(o=>{this.logger?.error("Error en mostrar els dies no informats",o),t.textContent="\u2014"})}};var bt=new Set(["dashboard","acords","quadern"]),ft=new Set(["dashboard","acords"]),V=class{constructor({emmagatzematge:t,usuari:e="anonim",ara:s=()=>Date.now(),ttlMs:r=6e5}={}){this.emmagatzematge=t,this.usuari=String(e||"anonim"),this.ara=s,this.ttlMs=r,this.clau=`${M}navegacio:${this.usuari}`,this.emmagatzematgeResolt=void 0}desa(t){let e=this.emmagatzematgeSegur();if(!e)return!1;try{return e.setItem(this.clau,JSON.stringify({desat:this.ara(),estat:t})),!0}catch{return!1}}recupera(){let t=this.emmagatzematgeSegur();if(!t)return null;let e;try{e=t.getItem(this.clau)}catch{return null}if(e==null)return null;let s;try{s=JSON.parse(e)}catch{return this.esborra(),null}if(!s||typeof s!="object"||Array.isArray(s)||typeof s.desat!="number"||!Number.isFinite(s.desat))return this.esborra(),null;let a=this.ara()-s.desat;return a<0||a>=this.ttlMs?(this.esborra(),null):this.estatValid(s.estat)?s.estat:(this.esborra(),null)}estatValid(t){return!(!t||typeof t!="object"||Array.isArray(t)||!bt.has(t.vista)||t.vista==="quadern"&&(typeof t.quadernId!="string"||!t.quadernId.trim()||!Array.isArray(t.vistesOrigen)||t.vistesOrigen.length===0||!t.vistesOrigen.every(e=>ft.has(e))))}esborra(){let t=this.emmagatzematgeSegur();if(t)try{t.removeItem(this.clau)}catch{}}emmagatzematgeSegur(){if(this.emmagatzematge!==void 0)return this.validaEmmagatzematge(this.emmagatzematge);if(this.emmagatzematgeResolt===void 0)try{this.emmagatzematgeResolt=globalThis.localStorage??null}catch{this.emmagatzematgeResolt=null}return this.validaEmmagatzematge(this.emmagatzematgeResolt)}validaEmmagatzematge(t){return!t||typeof t.getItem!="function"||typeof t.setItem!="function"||typeof t.removeItem!="function"?null:t}};var F=class{constructor({logger:t,document:e,optionsBanner:s,acordsDatasource:r,quadernsDatasource:a,agendaDatasource:o,informesDatasource:i,agendaCalendari:n,detallQuadern:d,llistaAcordsTest:l,dashboard:h,memoriaCau:u,estatNavegacio:c,emmagatzematge:m,ara:p,usuari:g}={}){this.logger=t,this.document=e,this.vistaBase="dashboard",this.memoriaCau=u??new B({emmagatzematge:m,usuari:g,ara:p}),this.estatNavegacio=c??new V({emmagatzematge:m,usuari:g,ara:p}),this.acordsDatasource=r??new k({document:e}),this.quadernsDatasource=a??new L({document:e}),this.agendaDatasource=o??new z({document:e}),this.informesDatasource=i??new R({document:e}),this.agendaCalendari=n??new Q({document:e,datasource:this.agendaDatasource,logger:t}),this.detallQuadern=d??new O({document:e,datasource:this.quadernsDatasource,agendaCalendari:this.agendaCalendari,memoriaCau:this.memoriaCau,logger:t}),this.llistaAcordsTest=l??new I({document:e,datasource:this.acordsDatasource,detallQuadern:this.detallQuadern,memoriaCau:this.memoriaCau,onCanviaVista:()=>this.desaNavegacio(),logger:t}),this.dashboard=h??new j({document:e,datasource:new P({acordsDatasource:this.acordsDatasource,quadernsDatasource:this.quadernsDatasource,memoriaCau:this.memoriaCau}),detallQuadern:this.detallQuadern,agenda:this.agendaDatasource,informes:this.informesDatasource,memoriaCau:this.memoriaCau,onCanviaVista:()=>this.desaNavegacio(),logger:t}),this.optionsBanner=s??new T({document:e,memoriaCau:this.memoriaCau,estatNavegacio:this.estatNavegacio,onDashboard:(b,_)=>(this.vistaBase="dashboard",this.dashboard.render(b,_)),onListAgreements:(b,_)=>(this.vistaBase="acords",this.llistaAcordsTest.render(b,_)),onRestaurar:(b,_)=>this.restauraNavegacio(b,_),onRecarregaTot:()=>this.recarregaTot(),onDesaNavegacio:()=>this.desaNavegacio()})}nomsAlumnes(){return this.dashboard.nomsAlumnes()}estatActual(){let t=this.optionsBanner?.content??null,e=t?.scrollTop??0;if(!!(this.detallQuadern?.root&&t?.contains?.(this.detallQuadern.root))){let r=String(this.detallQuadern.acord?.quadern_id??"");if(r){let a=this.vistaBase==="acords"?"acords":"dashboard";return{vista:"quadern",quadernId:r,vistesOrigen:[a],scroll:e,scrollOrigen:a==="acords"?this.llistaAcordsTest?.scrollLlista??0:this.dashboard?.scrollLlista??0,ordre:a==="dashboard"?this.dashboard?.ordreDesat?.()??{}:{}}}}return this.vistaBase==="acords"?{vista:"acords",quadernId:null,vistesOrigen:[],scroll:e,ordre:{}}:{vista:"dashboard",quadernId:null,vistesOrigen:[],scroll:e,ordre:this.dashboard?.ordreDesat?.()??{}}}desaNavegacio(){this.estatNavegacio?.desa(this.estatActual())}restauraNavegacio(t,e){if(!t||!e)return!1;if(t.vista==="dashboard")return this.vistaBase="dashboard",this.dashboard.restaura(e,t)===!0;if(t.vista==="acords")return this.vistaBase="acords",this.llistaAcordsTest.restaura(e,t)===!0;if(t.vista==="quadern"){let s=String(t.quadernId??"");if(!s||!this.memoriaCau?.llegeix?.(A(s)))return!1;let a=t.vistesOrigen?.[0]==="acords"?"acords":"dashboard",o=Number.isFinite(t.scroll)?t.scroll:0,i=Number.isFinite(t.scrollOrigen)?t.scrollOrigen:0;if(a==="acords"){if(!this.llistaAcordsTest.restaura(e,{...t,scroll:i}))return!1;let d=this.llistaAcordsTest.acordPerQuadern?.(s);if(!d)return!1;this.vistaBase="acords",this.llistaAcordsTest.obreQuadern(d)}else{if(!this.dashboard.restaura(e,{...t,scroll:i}))return!1;let d=this.dashboard.quadernPerId?.(s);if(!d)return!1;this.vistaBase="dashboard",this.dashboard.obreQuadern(d)}let n=this.optionsBanner?.content??e;return n&&(n.scrollTop=o),!0}return!1}recarregaTot(){this.memoriaCau?.esborraTot?.(),this.estatNavegacio?.esborra?.(),this.vistaBase="dashboard"}initialize(){this.optionsBanner.render(),this.logger?.info("Userscript inicialitzat",{url:this.document?.location?.href})}};var U=class{constructor({window:t,document:e,logger:s,controller:r}={}){this.window=t,this.document=e??t?.document,this.logger=s,this.controller=r??new F({logger:s,document:this.document})}isTopLevelWindow(){try{return this.window?.top===this.window}catch{return!1}}initialize(){return this.isTopLevelWindow()?(this.controller.initialize(),this.window.sBidPowerToys=this.controller,this.window.nomsAlumnes=()=>this.controller.nomsAlumnes(),!0):(this.logger?.info("Inicialitzaci\xF3 omesa dins d\u2019un iframe"),!1)}};(function(){"use strict";let t=new $;new U({window,document,logger:t}).initialize()})();})();
