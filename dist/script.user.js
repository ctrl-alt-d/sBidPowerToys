// ==UserScript==
// @name         sBid PowerToys
// @namespace    https://github.com/ctrl-alt-d/sBidPowerToys
// @version      0.1.0
// @description  Millores d'interfície per a la plataforma sBid
// @author       ctrl-alt-d
// @license      MIT
// @match        https://www.empresaiformacio.org/sBid*
// @grant        none
// @run-at       document-idle
// @noframes
// ==/UserScript==

(()=>{var C=class{constructor({debug:t=!1}={}){this.debug=t}info(t,e){this.debug&&console.info("[sBid PowerToys]",t,e??"")}error(t,e){console.error("[sBid PowerToys]",t,e??"")}};var E=class{constructor({document:t,onDashboard:e=()=>{},onListAgreements:s=()=>{}}={}){this.document=t,this.onDashboard=e,this.onListAgreements=s,this.content=null,this.root=null,this.overlay=null,this.openButton=null,this.dashboardButton=null,this.agreementsButton=null,this.closeButton=null}render(){!this.document?.body||this.root||(this.root=this.document.createElement("div"),this.root.className="sbid-powertoys-options",this.root.innerHTML=`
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
        .sbid-powertoys-acords > h3,
        .sbid-powertoys-quadern > h3 {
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

        .sbid-powertoys-dashboard__hours-list {
          display: grid;
          grid-template-columns: minmax(8rem, 7fr) minmax(5rem, 5fr);
          gap: 0.25rem 0.5rem;
          margin: 0;
        }

        .sbid-powertoys-dashboard__hours-list dt {
          font-weight: 400;
        }

        .sbid-powertoys-dashboard__hours-list dd {
          margin: 0;
          font-weight: 700;
        }

        .sbid-powertoys-dashboard__hores,
        .sbid-powertoys-quadern__hores {
          display: block;
          margin-top: 0.25rem;
        }

        .sbid-powertoys-quadern > h3,
        .sbid-powertoys-quadern__contingut h4 {
          margin-top: 1.5rem;
        }

        .sbid-powertoys-quadern__fields {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 1rem;
          margin: 0;
        }

        .sbid-powertoys-quadern__field {
          min-width: 0;
        }

        .sbid-powertoys-quadern__field-label,
        .sbid-powertoys-quadern__field-value {
          margin: 0;
          overflow-wrap: anywhere;
          border: 1px solid #dee2e6;
          padding: 0.75rem 1rem;
        }

        .sbid-powertoys-quadern__field-label {
          border-radius: 0.375rem 0.375rem 0 0;
          background: #f8f9fa;
        }

        .sbid-powertoys-quadern__field-value {
          border-top: 0;
          border-radius: 0 0 0.375rem 0.375rem;
        }

        .sbid-powertoys-quadern__text {
          overflow-wrap: anywhere;
        }

        .sbid-powertoys-quadern__navegacio {
          display: flex;
          flex-wrap: wrap;
          gap: 12px;
          margin-top: 12px;
        }

        .sbid-powertoys-quadern__taula {
          max-height: 55vh;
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
          padding: 0.25rem 0.6rem;
        }

        .sbid-powertoys-agenda__mes {
          font-size: 1.1rem;
          font-weight: 700;
          color: #212529;
        }

        .sbid-powertoys-agenda__badge {
          margin: 0;
          font-weight: 700;
        }

        .sbid-powertoys-agenda__error {
          margin: 12px 0 0;
        }

        .sbid-powertoys-agenda__taula {
          margin-top: 12px;
        }

        .sbid-powertoys-agenda__taula.sbid-powertoys-agenda__carregant {
          opacity: 0.5;
        }

        .sbid-powertoys-agenda__calendari {
          margin: 0 auto;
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
          color: #0d6efd;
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

        @media (max-width: 767.98px) {
          .sbid-powertoys-agenda__dia {
            width: 36px;
            height: 36px;
            min-width: 36px;
            font-size: 0.875rem;
          }
        }

        @media (max-width: 767.98px) {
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

          .sbid-powertoys-dashboard__taula thead {
            position: absolute;
            width: 1px;
            height: 1px;
            padding: 0;
            margin: -1px;
            overflow: hidden;
            clip: rect(0, 0, 0, 0);
            white-space: nowrap;
            border: 0;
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

          .sbid-powertoys-quadern__fields {
            grid-template-columns: 1fr;
          }
        }

        @media (max-width: 419.98px) {
          .sbid-powertoys-dashboard__taula td {
            grid-template-columns: minmax(0, 1fr);
            gap: 0.25rem;
          }
        }

        @media (min-width: 768px) and (max-width: 1199.98px) {
          .sbid-powertoys-quadern__fields {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .sbid-powertoys-progress__bar {
            transition: none;
          }

          .sbid-powertoys-progress__bar--striped {
            animation: none;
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
    `,this.document.body.append(this.root,this.overlay),this.openButton=this.root.querySelector(".sbid-powertoys-options__button"),this.dashboardButton=this.overlay.querySelector('[data-action="dashboard"]'),this.agreementsButton=this.overlay.querySelector('[data-action="acords"]'),this.closeButton=this.overlay.querySelector(".sbid-powertoys-options__close"),this.content=this.overlay.querySelector(".sbid-powertoys-options__content"),this.updateButtonAvailability(),this.openButton.addEventListener("click",()=>this.openOverlay()),this.dashboardButton.addEventListener("click",()=>this.showDashboard()),this.agreementsButton.addEventListener("click",()=>this.showAgreements()),this.closeButton.addEventListener("click",()=>this.closeOverlay()),this.overlay.addEventListener("click",t=>{t.target===this.overlay&&this.closeOverlay()}),this.document.addEventListener("keydown",t=>{t.key==="Escape"?this.closeOverlay():t.key==="Tab"&&!this.overlay.hidden&&this.keepFocusInOverlay(t)}))}openOverlay(){this.updateButtonAvailability(),!(!this.overlay||this.openButton.disabled)&&(this.overlay.hidden=!1,this.openButton.setAttribute("aria-expanded","true"),this.showDashboard(),this.dashboardButton.focus())}showDashboard(){return this.updateNavigation("dashboard"),this.onDashboard(this.content)}showAgreements(){return this.updateNavigation("acords"),this.onListAgreements(this.content)}updateNavigation(t){let e=t==="dashboard";this.dashboardButton?.classList.toggle("sbid-powertoys-button--primary",e),this.dashboardButton?.classList.toggle("sbid-powertoys-button--outline-primary",!e),this.dashboardButton?.setAttribute("aria-pressed",String(e)),this.agreementsButton?.classList.toggle("sbid-powertoys-button--secondary",!e),this.agreementsButton?.classList.toggle("sbid-powertoys-button--outline-secondary",e),this.agreementsButton?.setAttribute("aria-pressed",String(!e))}closeOverlay(){this.overlay&&!this.overlay.hidden&&(this.overlay.hidden=!0,this.openButton.setAttribute("aria-expanded","false"),this.openButton.focus())}updateButtonAvailability(){if(!this.openButton)return;let t=!!this.document.getElementById("loginForm");this.openButton.disabled=t,t?this.openButton.title="Inicia sessi\xF3 per activar sBidPowerToys":this.openButton.removeAttribute("title")}keepFocusInOverlay(t){let e=[...this.overlay.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])')].filter(i=>i.getAttribute("aria-hidden")!=="true");if(e.length===0){t.preventDefault();return}let s=e[0],r=e.at(-1),o=this.document.activeElement;(!this.overlay.contains(o)||t.shiftKey&&o===s||!t.shiftKey&&o===r)&&(t.preventDefault(),(t.shiftKey?r:s).focus())}};var I="https://www.empresaiformacio.org/sBid/modules/GestioFuncioConveni",Q=`${I}?moduleaction=show&clearBackStack=true`,q=class{constructor({document:t,timeoutMs:e=3e4}={}){this.document=t,this.timeoutMs=e,this.consultaEnCurs=null}acordsActualsIAdjacents(){return this.consultaEnCurs||(this.consultaEnCurs=this.consulta().finally(()=>{this.consultaEnCurs=null})),this.consultaEnCurs}async consulta(){if(!this.document?.body)throw new Error("Cal un document de sBid carregat per consultar acords.");let t=this.document.createElement("iframe");t.hidden=!0,t.title="Consulta interna d\u2019acords";try{await this.navega(t,()=>{t.src=Q,this.document.body.append(t)});let e=this.cursosAConsultar(t.contentDocument),s=[];for(let[r,o]of e.entries()){r>0&&await this.navega(t,()=>{t.src=Q}),await this.enviaCerca(t,1,o);let i=this.nombrePagines(t.contentDocument);s.push(...this.extreuAcords(t.contentDocument,o));for(let a=2;a<=i;a+=1)await this.enviaCerca(t,a),s.push(...this.extreuAcords(t.contentDocument,o))}return s}finally{t.remove()}}navega(t,e){return new Promise((s,r)=>{let o=this.document.defaultView,i=d=>{o.clearTimeout(l),t.removeEventListener("load",a),t.removeEventListener("error",n),d?r(d):s()},a=()=>{try{this.formulari(t.contentDocument),i()}catch(d){i(d)}},n=()=>i(new Error("No s\u2019ha pogut carregar la p\xE0gina d\u2019acords.")),l=o.setTimeout(()=>{i(new Error("sBid no ha respost a la cerca d\u2019acords."))},this.timeoutMs);t.addEventListener("load",a),t.addEventListener("error",n);try{e()}catch(d){i(d)}})}formulari(t){let e=t?.querySelector("form#workingForm");if(!e)throw new Error("No s\u2019ha trobat el formulari d\u2019acords. Comprova la sessi\xF3 de sBid.");return e}selectorCurs(t){let e=this.formulari(t).querySelector('select[name="curs"]');if(!e)throw new Error("No s\u2019ha trobat el selector de curs.");return e}cursosAConsultar(t){let e=this.selectorCurs(t),s=e.value;if(!/^\d+$/.test(s)||!Number.isSafeInteger(Number(s)))throw new Error("No s\u2019ha pogut determinar el curs actual dels acords.");let r=Array.from(e.options);return[Number(s),Number(s)-1,Number(s)+1].map(o=>r.find(i=>i.value===String(o))).filter(Boolean).map(o=>o.text.trim())}enviaCerca(t,e,s=null){return this.navega(t,()=>{let r=this.formulari(t.contentDocument),o=r.querySelector('[name="moduleaction"]'),i=r.querySelector("#query_page");if(!o||!i)throw new Error("El formulari d\u2019acords no cont\xE9 els camps de cerca i paginaci\xF3.");if(r.action=I,r.method="post",r.target="_self",o.value="consultaConveni",i.value=e===1?"":String(e),s!==null){let a=this.selectorCurs(t.contentDocument),n=Array.from(a.options).find(l=>l.text.trim()===s);if(!n?.value)throw new Error(`No s\u2019ha trobat el curs ${s} al formulari d\u2019acords.`);a.value=n.value,typeof t.contentWindow.canviarCurs=="function"&&t.contentWindow.canviarCurs()}t.contentWindow.HTMLFormElement.prototype.submit.call(r)})}nombrePagines(t){let e=Array.from(t.querySelectorAll("[onclick], [href]")).flatMap(o=>[o.getAttribute("onclick"),o.getAttribute("href")]),s=[t.documentElement.outerHTML,...e].join(" "),r=Array.from(s.matchAll(/novaPag\(\s*(\d+)\s*\)/g),o=>Number(o[1]));return Math.max(1,...r)}extreuAcords(t,e=""){let s=t.querySelector("tbody")?.rows??[];return Array.from(s).filter(r=>r.cells.length>=9).map(r=>{let o=Array.from(r.cells),i=o.map(d=>d.textContent.replace(/\s+/g," ").trim()),a=Array.from(o[8].querySelectorAll("*")).flatMap(d=>Array.from(d.attributes,u=>u.value)).join(" "),n=a.match(/doVeureConveni\(\s*['"]([^'"]*)['"]\s*,\s*['"]([^'"]*)['"]\s*,\s*['"]([^'"]*)['"]\s*\)/),l=a.match(/doVeureQuadern(?:VET)?\(\s*['"]([^'"]*)['"]/);return{codi:i[0],curs:e,estudi:i[1],tipus:i[2],estat:i[3],data_inici:i[4],data_fi:i[5],alumne:i[6],responsabilitat_ss:i[7],codi_provisional:n?n[2].trim():null,programa:n?n[3].trim():null,quadern_id:l?l[1].trim():null}})}};var S=class{constructor({document:t,datasource:e,detallQuadern:s,logger:r}={}){this.document=t,this.datasource=e,this.detallQuadern=s,this.logger=r,this.root=null,this.carregant=!1,this.columnes=[["codi","Codi"],["curs","Curs"],["estudi","Estudi"],["tipus","Tipus"],["estat","Estat"],["data_inici","Data d\u2019inici"],["data_fi","Data de fi"],["alumne","Alumne"],["responsabilitat_ss","Responsabilitat SS"],["codi_provisional","Codi provisional"],["programa","Programa"],["quadern_id","ID del quadern"]]}render(t){return this.detallQuadern?.desmunta(),this.root||(this.root=this.document.createElement("section"),this.root.className="sbid-powertoys-acords",this.root.setAttribute("aria-label","Llista d\u2019acords"),this.root.innerHTML=`
        <h3>Acords</h3>
        <p class="sbid-powertoys-acords__intro">Clica l\u2019ID del quadern per consultar-ne les dades.</p>
        <button class="sbid-powertoys-button sbid-powertoys-button--primary" type="button">Actualitza els acords</button>
        <p class="sbid-powertoys-status" role="status" aria-live="polite"></p>
        <p class="sbid-powertoys-acords__error sbid-powertoys-error" role="alert"></p>
        <div class="sbid-powertoys-acords__resultats sbid-powertoys-table-region" role="region" aria-label="Resultats dels acords"></div>
      `,this.refreshButton=this.root.querySelector("button"),this.status=this.root.querySelector('[role="status"]'),this.error=this.root.querySelector('[role="alert"]'),this.results=this.root.querySelector(".sbid-powertoys-acords__resultats"),this.refreshButton.addEventListener("click",()=>this.carrega())),this.root.parentElement!==t&&t.replaceChildren(this.root),this.carrega()}async carrega(){if(!this.carregant){this.carregant=!0,this.refreshButton.disabled=!0,this.results.setAttribute("aria-busy","true"),this.results.removeAttribute("tabindex"),this.results.replaceChildren(),this.error.textContent="",this.status.textContent="Carregant els acords del curs actual i dels cursos adjacents\u2026";try{let t=await this.datasource.acordsActualsIAdjacents();t.length===0?this.status.textContent="No s\u2019ha trobat cap acord.":(this.mostraAcords(t),this.status.textContent=t.length===1?"1 acord carregat.":`${t.length} acords carregats.`)}catch(t){this.status.textContent="",this.error.textContent=`No s\u2019han pogut carregar els acords. ${t?.message||"Comprova la connexi\xF3 i la sessi\xF3 de sBid."} Pots tornar-ho a intentar amb \xABActualitza els acords\xBB.`,this.logger?.error("Error en carregar la llista d\u2019acords",t)}finally{this.carregant=!1,this.refreshButton.disabled=!1,this.results.setAttribute("aria-busy","false")}}}mostraAcords(t){let e=this.document.createElement("table");e.className="sbid-powertoys-table";let s=e.createCaption();s.className="sbid-powertoys-table__caption",s.textContent="Acords del curs actual i dels cursos adjacents disponibles";let r=e.createTHead().insertRow();for(let[,i]of this.columnes){let a=this.document.createElement("th");a.scope="col",a.textContent=i,r.append(a)}let o=e.createTBody();for(let i of t){let a=o.insertRow();for(let[n]of this.columnes){let l=a.insertCell();if(l.textContent=i[n]??"\u2014",n==="quadern_id"&&this.detallQuadern){let d=String(i.quadern_id??"").trim();if(/^\d+$/.test(d)&&!/^0+$/.test(d)){let u=this.document.createElement("button");u.type="button",u.className="sbid-powertoys-acords__quadern sbid-powertoys-button sbid-powertoys-button--link",u.textContent=d,u.setAttribute("aria-label",`Veure el quadern ${d}`),u.addEventListener("click",()=>{let c=this.root.parentElement;this.detallQuadern.render(c,i,()=>{this.detallQuadern.desmunta(),c.replaceChildren(this.root),u.focus()})}),l.replaceChildren(u)}else l.title="Aquest acord no t\xE9 cap quadern disponible."}}}this.results.replaceChildren(e),this.results.tabIndex=0}};var P="https://www.empresaiformacio.org/sBid/modules/QuadernManagement",$=class{constructor({document:t,fetch:e=t?.defaultView?.fetch?.bind(t.defaultView),timeoutMs:s=3e4}={}){this.document=t,this.fetch=e,this.timeoutMs=s}async consultaQuadern(t,e=null){t=this.identificador(t,"quadern_id"),e=e===null?this.programaDelQuadern(t):this.identificador(e,"programa");let s=this.document?.defaultView;if(!s||typeof this.fetch!="function")throw new Error("Cal un document de sBid carregat i fetch per consultar un quadern.");let r=new URL(P);r.searchParams.set("moduleaction","showQuadern"),r.searchParams.set("quadernId",t),e!==null&&r.searchParams.set("newSystem",e);let o=new s.AbortController,i=s.setTimeout(()=>o.abort(),this.timeoutMs);try{let a=await this.fetch(r.href,{credentials:"same-origin",signal:o.signal});if(!a.ok)throw new Error(`sBid ha retornat HTTP ${a.status} en consultar el quadern.`);let n=await a.text(),l=new s.DOMParser().parseFromString(n,"text/html");try{return this.extreuQuadern(l,t,e)}catch(d){throw e!==null?d:new Error(`${d.message} Si cal el programa, indica'l com a segon argument (newSystem, no el curs).`,{cause:d})}}catch(a){throw o.signal.aborted?new Error(`sBid no ha respost a la consulta del quadern ${t}.`,{cause:a}):new Error(`No s'ha pogut consultar quadernId=${t}: ${a.message}`,{cause:a})}finally{s.clearTimeout(i)}}identificador(t,e){if(typeof t=="number"&&!Number.isSafeInteger(t))throw new Error(`${e} ha de ser un enter positiu segur o una cadena de d\xEDgits.`);let s=String(t).trim();if(!/^\d+$/.test(s)||/^0+$/.test(s))throw new Error(`${e} ha de ser un enter positiu.`);return s}programaDelQuadern(t){let e=this.document?.querySelectorAll("[onclick], [href], script")??[];for(let s of e){let r=[s.getAttribute("onclick"),s.getAttribute("href")];s.tagName==="SCRIPT"&&r.push(s.textContent);for(let o of r)for(let i of(o??"").matchAll(/\bdoVeureQuadern\(\s*['"](\d+)['"]\s*,\s*['"](\d+)['"]/g))if(i[1]===t)return this.identificador(i[2],"programa")}return null}text(t){return t?t.nodeType===3?t.textContent.replace(/\s+/g," ").trim():[1,9,11].includes(t.nodeType)?Array.from(t.childNodes,e=>this.text(e)).join(" ").replace(/\s+/g," ").trim():"":""}camps(t){let e=[];for(let s of t?.querySelectorAll("label")??[]){let r=s.nextElementSibling,i=(r?.matches(".form-control-static, .form-control-plaintext")?r:r?.querySelector(".form-control-static, .form-control-plaintext"))??r;i&&e.push([this.text(s).replace(/:+$/,""),this.text(i)])}return Object.fromEntries(e)}hores(t){let e=/^([+-]?\d+(?:[.,]\d+)?)\s*(?:h\s*(\d+)\s*min)?\s*h?$/i.exec((t??"").trim());if(!e)return null;let s=Number(e[1].replace(",","."));return Number.isFinite(s)?s+(e[2]===void 0?0:Number(e[2])/60):null}comptadorsHores(t){let e=new Map(Array.from(t?.querySelectorAll("label")??[],s=>[this.text(s).replace(/:+$/,"").trim(),this.text(s.nextElementSibling)]));return Object.fromEntries([["hores_informades","Hores informades"],["hores_validades","Hores validades"],["hores_restants_per_informar","Hores restants per informar"],["hores_restants_per_validar","Hores restants per validar"]].map(([s,r])=>[s,this.hores(e.get(r))]))}codisAcord(t,e){let s=Array.from(t.querySelectorAll("*")).flatMap(n=>Array.from(n.attributes,l=>l.value)).join(" "),r=/codi_conveni=(\d+)[^"'<>\s]*codi_conveni_provisional=([^\s&"'#]+)/.exec(s),o=/doVeureConveni\(\s*['"](\d+)['"]\s*,\s*['"]([^'"]+)['"]/.exec(s),i=/^(\d+)\s*\/\s*(\S+)$/.exec(e),a=r??o??i;return{codi_conveni:a?.[1]??null,codi_provisional:a?.[2]??null}}extreuQuadern(t,e,s=null){e=this.identificador(e,"quadern_id");let r=Array.from(t.querySelectorAll("script")).flatMap(c=>Array.from(c.textContent.matchAll(/\bvar\s+quadern\s*=\s*(\d+)\s*;/g),h=>h[1])),o=t.cloneNode(!0);o.querySelectorAll("script, style, noscript, .modal").forEach(c=>c.remove());let i=o.querySelector('form#workingForm[action*="QuadernManagement"]');if(!i){let c=[...new Set(Array.from(o.querySelectorAll(".alert-danger"),m=>this.text(m)).filter(Boolean))],h=c.length?`sBid ha retornat: ${c.join("; ")}`:"No s'ha rebut la fitxa del quadern.";throw new Error(`${h} S'ha consultat quadernId=${e}. Cal l'ID intern del quadern (columna QUADERN de llista acords), no el codi de l'acord (columna CODI). Comprova tamb\xE9 la sessi\xF3 de sBid.`)}if(r.some(c=>c!==e))throw new Error("La resposta correspon a un altre quadern.");let a=o.querySelector('input[name="cod_alumne_pk"]')?.getAttribute("value")??null,n=new Map(Array.from(o.querySelectorAll(".tab-pane"),c=>[c.id,c]));i.querySelectorAll(".tab-pane").forEach(c=>c.remove());let l=this.camps(i);if(!["Estat Quadern","Alumne/a","Estudi"].every(c=>l[c]))throw new Error("La resposta no cont\xE9 les dades principals del quadern.");let d=[],u="";for(let c of n.get("conveniTab")?.querySelectorAll(".label-info, tr")??[]){if(c.matches(".label-info")&&/^\d{4}\/\d{4}$/.test(this.text(c))&&(u=this.text(c)),c.tagName!=="TR")continue;let h=Object.fromEntries(Array.from(c.cells).filter(b=>b.tagName==="TD").map(b=>[b.getAttribute("data-title"),b]));if(!["DOCUMENT","DATES","ESTAT","REALS/ESTIMADES"].every(b=>h[b]))continue;let m=this.text(h["REALS/ESTIMADES"]).split("/"),g=this.text(h.DOCUMENT.querySelector("a")??h.DOCUMENT);d.push({curs:u,document:g,dates:this.text(h.DATES),estat:this.text(h.ESTAT),dades_reals:m.length<=2?this.hores(m[0]):null,dades_estimades:m.length===2?this.hores(m[1]):null,...this.codisAcord(c,g),accions:Array.from(h.ACCIONS?.querySelectorAll("button, a")??[],b=>this.text(b)).filter(Boolean)})}return{quadern_id:e,programa:s,alumne_id:a,dades:l,acords:d,...this.comptadorsHores(n.get("conveniTab")),qualificacio:this.camps(n.get("qualificacioTab")),resolucions:this.text(n.get("resolucioTab")),reconeixements:this.text(n.get("reconocimientoTab"))}}};var F="https://www.empresaiformacio.org/sBid/modules/Fct",R="https://www.empresaiformacio.org/sBid/modules/Agenda",D=class{constructor({document:t,fetch:e=t?.defaultView?.fetch?.bind(t.defaultView),timeoutMs:s=3e4,limitMesos:r=12}={}){this.document=t,this.fetch=e,this.timeoutMs=s,this.limitMesos=r}async consultaAgenda(t,e){t=this.codiConveni(t),e=this.codiProvisional(e);let s=this.document?.defaultView;if(!s||typeof this.fetch!="function")throw new Error("Cal un document de sBid carregat i fetch per consultar l\u2019agenda.");let r=new URL(F);r.searchParams.set("moduleaction","showActivitat"),r.searchParams.set("codi_conveni",t),r.searchParams.set("codi_conveni_provisional",e);let o,i=new s.AbortController,a=s.setTimeout(()=>i.abort(),this.timeoutMs);try{let d=await this.fetch(r.href,{credentials:"same-origin",signal:i.signal});if(!d.ok)throw new Error(`sBid ha retornat HTTP ${d.status} en consultar l\u2019agenda.`);let u=await d.text(),c=new s.DOMParser().parseFromString(u,"text/html");try{o=this.extreuAgenda(c,{codi_conveni:t,codi_provisional:e})}catch(h){throw console.log(`[sBid PowerToys] Resposta de l\u2019agenda ${t} (${u.length} car\xE0cters):`,u),h}}catch(d){throw i.signal.aborted?new Error(`sBid no ha respost a la consulta de l\u2019agenda ${t}.`,{cause:d}):new Error(`No s\u2019ha pogut consultar l\u2019agenda codi_conveni=${t}: ${d.message}`,{cause:d})}finally{s.clearTimeout(a)}let{mesConsultat:n,ultim:l}=await this.recorreMesosEndarrere(o.entity_alumne,o.mes,o.dies);return o.mes_anterior=n,o.ultim_dia_marcat=l,o}async recorreMesosEndarrere(t,e,s){let r=e,o=null,i=this.maximInfo(s),a=0;for(!i&&!s.length&&t&&(o=await this.consultaMes(t,r),a+=1,i=this.maximInfo(o.dies));!i&&t&&a<this.limitMesos;){r=this.mesAnterior(r);let n=await this.consultaMes(t,r);a+=1,o??=n,i=this.maximInfo(n.dies)}return{mesConsultat:o,ultim:i}}async ultimDiaMarcat(t){let{ultim:e}=await this.recorreMesosEndarrere(String(t??"").trim(),this.mesActual(),[]);return e}maximInfo(t){let e=t.filter(s=>s.estat==="info");return e.length?e[e.length-1].data:null}async consultaMes(t,e){let s=`${e}01000000`,r=this.document?.defaultView,o=new r.AbortController,i=r.setTimeout(()=>o.abort(),this.timeoutMs);try{let a=await this.fetch(R,{method:"POST",credentials:"same-origin",headers:{"Content-Type":"application/x-www-form-urlencoded"},body:`moduleaction=diesMarcatsMesAjaxAlumne&entityAlumne=${t}&dia=${s}`,signal:o.signal});if(!a.ok)throw new Error(`sBid ha retornat HTTP ${a.status} en consultar el mes ${e}.`);let n=await a.text();if(/<head/i.test(n))throw new Error("La sessi\xF3 de sBid ha caducat.");let l=this.diesDeResposta(n,e);if(!l.length&&n.replace(/\s/g,""))throw new Error(`Resposta inesperada en consultar el mes ${e}: ${n.trim().slice(0,120)}`);return l.sort((d,u)=>d.dia-u.dia),{mes:e,dies:l,resum:this.comptaResum(l)}}catch(a){throw o.signal.aborted?new Error(`sBid no ha respost a la consulta del mes ${e}.`,{cause:a}):new Error(`No s\u2019ha pogut consultar el mes ${e}: ${a.message}`,{cause:a})}finally{r.clearTimeout(i)}}mesAnterior(t){let e=Number(t.slice(0,4)),s=Number(t.slice(4,6));return s===1?`${e-1}12`:`${e}${String(s-1).padStart(2,"0")}`}mesSeguent(t){let e=Number(t.slice(0,4)),s=Number(t.slice(4,6));return s===12?`${e+1}01`:`${e}${String(s+1).padStart(2,"0")}`}mesActual(){let t=new Date;return`${t.getFullYear()}${String(t.getMonth()+1).padStart(2,"0")}`}diesDeResposta(t,e){let s=new Map;for(let r of String(t).replace(/\s/g,"").split(",").filter(Boolean)){let o=/^(\d+)-(AgCell\w+)$/.exec(r);if(!o)continue;let i=Number(o[1]),a=o[2];(!s.get(i)||a==="AgCellSelected")&&s.set(i,this.diaDeClasse(i,a,e))}return[...s.values()]}diaDeClasse(t,e,s){return{data:this.dataIso(s,t),dia:t,estat:this.estatCel(e),classe:e}}comptaResum(t){let e={marcat:0,tasques:0,festa:0,info:0,baixa:0,buit:0};for(let s of t)e[s.estat]+=1;return e}codiConveni(t){let e=String(t??"").trim();if(!/^\d+$/.test(e)||/^0+$/.test(e))throw new Error("codi_conveni ha de ser una cadena de d\xEDgits.");return e}codiProvisional(t){let e=String(t??"").trim();if(!e)throw new Error("codi_provisional no pot ser buit.");return e}diagnostics(t){let e=t.documentElement.outerHTML,s=t.querySelector("title")?.textContent?.trim(),r=[...new Set(Array.from(t.querySelectorAll(".alert, .alert-danger"),n=>this.text(n)).filter(Boolean))],o=t.querySelectorAll("iframe, frame, frameset").length,i=["monthView","daysMonth","cellDay","moveAgenda","entityAlumne"].filter(n=>e.includes(n)),a=[];return s&&a.push(`t\xEDtol \xAB${s}\xBB`),r.length&&a.push(`avisos de sBid: ${r.join("; ")}`),o&&a.push(`${o} marcs (iframe/frame)`),i.length&&a.push(`elements: ${i.join(", ")}`),a.length?` Detalls: ${a.join(" \xB7 ")}.`:""}text(t){return t?t.nodeType===3?t.textContent.replace(/\s+/g," ").trim():[1,9,11].includes(t.nodeType)?Array.from(t.childNodes,e=>this.text(e)).join(" ").replace(/\s+/g," ").trim():"":""}extreuAgenda(t,{codi_conveni:e,codi_provisional:s}){let r=t.documentElement.outerHTML,o=/entityAlumne=(\d+)/.exec(r)?.[1]??null,a=t.querySelector('#avuiAnyMes, [name="avuiAnyMes"]')?.value?.trim(),n=/^\d{6}$/.test(a??"")?a:this.mesActual(),d=t.querySelector('#diaMarcat, [name="diaMarcat"]')?.value?.trim()||null,u=this.diesCalendari(t,n);if(!u.length){let h=t.querySelector('form#login, input[name="j_username"]')?"La sessi\xF3 de sBid ha caducat.":`No s\u2019ha rebut l\u2019agenda de l\u2019acord codi_conveni=${e}.`;throw new Error(`${h} Comprova la sessi\xF3 i que l\u2019acord tingui agenda.${this.diagnostics(t)}`)}return u.sort((c,h)=>c.dia-h.dia),{codi_conveni:e,codi_provisional:s,entity_alumne:o,mes:n,dia_seleccionat:d,dies:u,resum:this.comptaResum(u)}}diesCalendari(t,e){let s=Array.from(t.querySelectorAll('td[id^="cellDay"]'));return s.length?s.map(r=>this.diaDeCela(r,e)).filter(Boolean):this.diesDelScript(t,e)}diaDeCela(t,e){let s=/cellDay(\d+)/.exec(t.id)?.[1];if(!s)return null;let r=Number(s),o=/moveAgenda\(\s*['"]?(\d{4})['"]?\s*,\s*['"]?(\d{1,2})['"]?\s*,\s*['"]?(\d{1,2})['"]?/.exec(t.getAttribute("onclick")??"");return{data:o?`${o[1]}-${o[2].padStart(2,"0")}-${String(r).padStart(2,"0")}`:this.dataIso(e,r),dia:r,estat:this.estatCel(t.className),classe:t.className}}diesDelScript(t,e){let s=new Map;for(let r of t.querySelectorAll("script")){let o=r.textContent??"";for(let i of o.matchAll(/daysMonth\s*\[[^\]]*\]\s*=\s*['"](\d+)\s*-\s*(AgCell\w+)['"]/g)){let a=Number(i[1]),n=i[2];(!s.get(a)||n==="AgCellSelected")&&s.set(a,this.diaDeClasse(a,n,e))}}return[...s.values()]}dataIso(t,e){return/^\d{6}$/.test(t??"")?`${t.slice(0,4)}-${t.slice(4,6)}-${String(e).padStart(2,"0")}`:null}estatCel(t){return t.includes("AgCellSelected")?"marcat":t.includes("AgCellData")?"tasques":t.includes("AgCellFesta")?"festa":t.includes("AgCellInfo")?"info":t.includes("AgCellBaixa")?"baixa":"buit"}};var N=class{constructor({document:t,datasource:e,agendaCalendari:s=null,logger:r}={}){this.document=t,this.datasource=e,this.agendaCalendari=s,this.logger=r,this.root=null,this.consulta=0}render(t,e,s,{textTorna:r="\u2190 Torna a la llista d\u2019acords",navegacio:o=null,enfoca:i="torna"}={}){this.desmunta(),this.acord=e,this.root=this.document.createElement("section"),this.root.className="sbid-powertoys-quadern",this.root.setAttribute("aria-label","Detall del quadern"),this.root.innerHTML=`
      <button class="sbid-powertoys-button sbid-powertoys-button--outline-secondary" type="button" data-action="torna">\u2190 Torna a la llista d\u2019acords</button>
      <div class="sbid-powertoys-quadern__navegacio" hidden>
        <button class="sbid-powertoys-button sbid-powertoys-button--outline-secondary" type="button" data-action="anterior" hidden></button>
        <button class="sbid-powertoys-button sbid-powertoys-button--outline-secondary" type="button" data-action="seguent" hidden></button>
      </div>
      <h3></h3>
      <p class="sbid-powertoys-status" role="status" aria-live="polite"></p>
      <p class="sbid-powertoys-quadern__error sbid-powertoys-error" role="alert"></p>
      <button class="sbid-powertoys-button sbid-powertoys-button--primary" type="button" data-action="reintenta" hidden disabled>Torna-ho a intentar</button>
      <div class="sbid-powertoys-quadern__contingut" aria-busy="true"></div>
    `,this.root.querySelector("h3").textContent=`Quadern ${e.quadern_id}${e.codi?` \xB7 Acord ${e.codi}`:""}`,this.status=this.root.querySelector('[role="status"]'),this.error=this.root.querySelector('[role="alert"]'),this.content=this.root.querySelector(".sbid-powertoys-quadern__contingut"),this.retry=this.root.querySelector('[data-action="reintenta"]'),this.retry.addEventListener("click",()=>this.carrega());let a=this.root.querySelector('[data-action="torna"]');a.textContent=r,a.addEventListener("click",s);let n=this.root.querySelector(".sbid-powertoys-quadern__navegacio");for(let[d,u,c]of[["anterior","\u2190 ",""],["seguent",""," \u2192"]]){let h=o?.[d];if(!h)continue;let m=n.querySelector(`[data-action="${d}"]`);m.hidden=!1,m.textContent=`${u}${h.etiqueta}${c}`,m.setAttribute("aria-label",`${d==="anterior"?"Alumne anterior":"Alumne seg\xFCent"}: ${m.textContent}`),m.addEventListener("click",h.onClick),n.hidden=!1}return t.replaceChildren(this.root),(this.root.querySelector(`[data-action="${i}"]:not([hidden])`)??a).focus(),this.carrega()}desmunta(){this.consulta+=1,this.agendaCalendari?.desmunta(),this.carregant=!1,this.root?.remove(),this.root=null}async carrega(){if(!this.root||this.carregant)return;let t=++this.consulta;this.carregant=!0,this.content.replaceChildren(),this.content.setAttribute("aria-busy","true"),this.error.textContent="",this.document.activeElement===this.retry&&this.root.querySelector('[data-action="torna"]').focus(),this.retry.hidden=!0,this.retry.disabled=!0,this.status.textContent="Carregant les dades del quadern\u2026";try{let e=String(this.acord.programa??"").trim()||null,s=await this.datasource.consultaQuadern(this.acord.quadern_id,e);if(t!==this.consulta)return;this.mostraQuadern(s),this.status.textContent="Quadern carregat."}catch(e){if(t!==this.consulta)return;this.status.textContent="",this.error.textContent=`No s\u2019han pogut carregar les dades del quadern. ${e?.message||"Comprova la connexi\xF3 i la sessi\xF3 de sBid."}`,this.retry.hidden=!1,this.retry.disabled=!1,this.logger?.error("Error en carregar el quadern",e)}finally{t===this.consulta&&(this.carregant=!1,this.content.setAttribute("aria-busy","false"))}}mostraQuadern(t){this.mostraCamps("Dades del quadern",t.dades),this.mostraProgres(t);let e=this.document.createElement("h4");if(e.className="sbid-powertoys-quadern__heading",e.textContent="Acords del quadern",this.content.append(e),t.acords.length){let s=this.document.createElement("div");s.className="sbid-powertoys-quadern__taula sbid-powertoys-table-region",s.setAttribute("role","region"),s.setAttribute("aria-label","Acords de tots els cursos del quadern"),s.tabIndex=0;let r=this.document.createElement("table");r.className="sbid-powertoys-table";let o=r.createCaption();o.className="sbid-powertoys-table__caption",o.textContent=`${t.acords.length} acords \xB7 Tots els cursos disponibles`;let i=[["curs","Curs"],["document","Document"],["dates","Dates i incid\xE8ncies"],["estat","Estat"],["dades_reals","Hores reals"],["dades_estimades","Hores estimades"],["accions","Accions disponibles a sBid"]],a=r.createTHead().insertRow();for(let[,l]of i){let d=this.document.createElement("th");d.scope="col",d.textContent=l,a.append(d)}let n=r.createTBody();for(let l of t.acords){let d=n.insertRow(),u=String(l?.estat??"").trim();u==="En curs"&&d.classList.add("sbid-powertoys-quadern__acord--en-curs"),u==="Anul\xB7lat"&&d.classList.add("sbid-powertoys-quadern__acord--anullat");for(let[c]of i){if(c==="dades_reals"||c==="dades_estimades"){d.insertCell().textContent=Number.isFinite(l[c])?`${new Intl.NumberFormat("ca",{maximumFractionDigits:2}).format(l[c])} h`:"\u2014";continue}d.insertCell().textContent=(c==="accions"?l.accions.join(" \xB7 "):l[c])||"\u2014"}}s.append(r),this.content.append(s)}else{let s=this.document.createElement("p");s.textContent="Aquest quadern no cont\xE9 cap acord.",this.content.append(s)}if(this.agendaCalendari&&t.alumne_id){let s=this.document.createElement("div");this.content.append(s),this.agendaCalendari.render(s,{alumne_id:t.alumne_id,nom:t.dades["Alumne/a"]})}this.mostraCamps("Qualificaci\xF3",t.qualificacio);for(let[s,r]of[["resolucions","Resolucions"],["reconeixements","Reconeixements"]]){if(!t[s])continue;let o=this.document.createElement("h4");o.className="sbid-powertoys-quadern__heading",o.textContent=r;let i=this.document.createElement("p");i.className="sbid-powertoys-quadern__text",i.textContent=t[s],this.content.append(o,i)}}formatHores(t){return Number.isFinite(t)?`${new Intl.NumberFormat("ca",{maximumFractionDigits:2}).format(t)} h`:"\u2014"}totalHores(t){let{hores_informades:e,hores_restants_per_informar:s}=t;if(!Number.isFinite(e)||!Number.isFinite(s))return null;let r=e+s;return Number.isFinite(r)?r:null}mostraProgres(t){let e=this.document.createElement("section");e.className="sbid-powertoys-quadern__progres";let s=this.document.createElement("h4");s.className="sbid-powertoys-quadern__heading",s.textContent="Hores informades";let{hores_informades:r,hores_restants_per_informar:o}=t,i=new Intl.NumberFormat("ca",{maximumFractionDigits:2});for(let[a,n]of[[r,"informades"],[o,"pendents d\u2019informar"]]){let l=this.document.createElement("span");l.className="sbid-powertoys-quadern__hores",l.textContent=`${this.formatHores(a)} ${n}`,e.append(l)}if(Number.isFinite(r)&&Number.isFinite(o)&&r>=0&&o>=0){let a=this.totalHores(t);if(Number.isFinite(a)&&a>0){let n=this.document.createElement("div");n.className="sbid-powertoys-progress",n.setAttribute("role","progressbar"),n.setAttribute("aria-valuemin","0"),n.setAttribute("aria-valuemax",String(a)),n.setAttribute("aria-valuenow",String(r)),n.setAttribute("aria-label",`Hores informades \xB7 ${t.dades["Alumne/a"]} \xB7 Quadern ${t.quadern_id}`),n.setAttribute("aria-valuetext",`${i.format(r)} de ${i.format(a)} h informades; ${i.format(o)} h pendents`);let l=this.document.createElement("div");l.className="sbid-powertoys-progress__bar",l.style.width=`${100*r/a}%`;let d=this.document.createElement("small");d.className="sbid-powertoys-quadern__hores",d.textContent=`${i.format(100*r/a)}%`,n.append(l),e.append(n,d)}}e.prepend(s),this.content.append(e)}mostraCamps(t,e){if(!Object.keys(e).length)return;let s=this.document.createElement("h4");s.className="sbid-powertoys-quadern__heading",s.textContent=t;let r=this.document.createElement("dl");r.className="sbid-powertoys-quadern__fields";for(let[o,i]of Object.entries(e)){let a=this.document.createElement("div");a.className="sbid-powertoys-quadern__field";let n=this.document.createElement("dt");n.className="sbid-powertoys-quadern__field-label",n.textContent=o;let l=this.document.createElement("dd");l.className="sbid-powertoys-quadern__field-value",l.textContent=i||"\u2014",a.append(n,l),r.append(a)}this.content.append(s,r)}};var z=["DL","DM","DC","DJ","DV","DS","DG"],j=["Dilluns","Dimarts","Dimecres","Dijous","Divendres","Dissabte","Diumenge"],O={info:"dia marcat",tasques:"dia amb tasques",festa:"festiu",baixa:"abs\xE8ncia",marcat:"seleccionat",buit:""},U=[["info","Marcat"],["tasques","Amb tasques"],["festa","Festiu"],["baixa","Abs\xE8ncia"],["marcat","Seleccionat"],["buit","Dia normal"]],V=[["info","dia marcat","dies marcats"],["tasques","dia amb tasques","dies amb tasques"],["festa","festiu","festius"],["baixa","abs\xE8ncia","abs\xE8ncies"],["marcat","seleccionat","seleccionats"]],M=class{constructor({document:t,datasource:e,logger:s}={}){this.document=t,this.datasource=e,this.logger=s,this.root=null,this.consulta=0,this.cache=new Map,this.alumne_id=null,this.nom="",this.mes=null,this.pendent=null,this.badge=null}render(t,{alumne_id:e,nom:s=""}={}){return this.consulta+=1,this.alumne_id=e,this.nom=s,this.mes=this.datasource.mesActual(),this.pendent=null,this.badge=null,this.cache=new Map,this.root=this.document.createElement("div"),this.root.className="sbid-powertoys-agenda",this.root.innerHTML=`
      <h4>Agenda</h4>
      <div class="sbid-powertoys-agenda__capcalera">
        <div class="sbid-powertoys-agenda__nav">
          <button class="sbid-powertoys-button sbid-powertoys-button--outline-secondary" type="button" data-action="anterior" aria-label="Mes anterior">\u2039</button>
          <span class="sbid-powertoys-agenda__mes" aria-live="polite"></span>
          <button class="sbid-powertoys-button sbid-powertoys-button--outline-secondary" type="button" data-action="seguent" aria-label="Mes seg\xFCent">\u203A</button>
        </div>
        <p class="sbid-powertoys-agenda__badge sbid-powertoys-status">\xDAltim dia marcat: \u2014</p>
      </div>
      <p class="sbid-powertoys-status" role="status" aria-live="polite"></p>
      <p class="sbid-powertoys-agenda__error sbid-powertoys-error" role="alert" hidden></p>
      <button class="sbid-powertoys-button sbid-powertoys-button--outline-secondary" type="button" data-action="reintenta" hidden>Torna-ho a intentar</button>
      <div class="sbid-powertoys-agenda__taula sbid-powertoys-table-region">
        <table class="sbid-powertoys-agenda__calendari"></table>
      </div>
      <p class="sbid-powertoys-agenda__resum sbid-powertoys-status"></p>
      <ul class="sbid-powertoys-agenda__llegenda"></ul>
    `,this.titolMes=this.root.querySelector(".sbid-powertoys-agenda__mes"),this.badgeElement=this.root.querySelector(".sbid-powertoys-agenda__badge"),this.missatge=this.root.querySelector('[role="status"]'),this.errorElement=this.root.querySelector('[role="alert"]'),this.reintenta=this.root.querySelector('[data-action="reintenta"]'),this.taula=this.root.querySelector(".sbid-powertoys-agenda__calendari"),this.regio=this.root.querySelector(".sbid-powertoys-agenda__taula"),this.resum=this.root.querySelector(".sbid-powertoys-agenda__resum"),this.llegenda=this.root.querySelector(".sbid-powertoys-agenda__llegenda"),this.root.querySelector('[data-action="anterior"]').addEventListener("click",()=>{this.canviaMes(this.datasource.mesAnterior(this.mes))}),this.root.querySelector('[data-action="seguent"]').addEventListener("click",()=>{this.canviaMes(this.datasource.mesSeguent(this.mes))}),this.reintenta.addEventListener("click",()=>this.carregaMes(this.pendent??this.mes)),this.pintaLlegenda(),t.replaceChildren(this.root),this.carregaBadge(),this.carregaMes(this.mes)}desmunta(){this.consulta+=1}async canviaMes(t){!t||t===this.mes||await this.carregaMes(t)}async carregaMes(t){let e=++this.consulta;this.setCarregant(!0),this.mostraError(null);try{let s=await this.obteMes(t);if(e!==this.consulta)return;this.mes=t,this.pendent=null,this.pinta(s)}catch(s){if(e!==this.consulta)return;this.pendent=t,this.logger?.error("Error en consultar l\u2019agenda de l\u2019alumne",s),this.mostraError(s)}finally{e===this.consulta&&this.setCarregant(!1)}}obteMes(t){let e=`${this.alumne_id}:${t}`,s=this.cache.get(e);return s||(s=this.datasource.consultaMes(this.alumne_id,t),this.cache.set(e,s),s.catch(()=>this.cache.delete(e))),s}carregaBadge(){this.badge===null&&this.datasource.ultimDiaMarcat(this.alumne_id).then(t=>{this.badge=t,this.badgeElement?.isConnected&&(this.badgeElement.textContent=`\xDAltim dia marcat: ${t?this.dataCurta(t):"cap"}`)},t=>{this.badge=null,this.logger?.error("Error en consultar l\u2019\xFAltim dia marcat",t),this.badgeElement?.isConnected&&(this.badgeElement.textContent="\xDAltim dia marcat: \u2014")})}setCarregant(t){this.regio.setAttribute("aria-busy",String(t)),this.regio.classList.toggle("sbid-powertoys-agenda__carregant",t),this.missatge.textContent=t?"Carregant l\u2019agenda de l\u2019alumne\u2026":"";for(let e of this.root.querySelectorAll(".sbid-powertoys-agenda__nav button"))e.disabled=t}mostraError(t){this.errorElement.hidden=!t,this.reintenta.hidden=!t,this.errorElement.textContent=t?`No s\u2019ha pogut consultar l\u2019agenda de ${this.nom||"l\u2019alumne"}. ${t.message} Comprova la connexi\xF3 i la sessi\xF3 de sBid.`:""}pinta(t){let[e,s]=[Number(this.mes.slice(0,4)),Number(this.mes.slice(4,6))],r=new Date(e,s-1,1),o=(r.getDay()+6)%7,i=new Date(e,s,0).getDate(),a=this.capitalitzat(new Intl.DateTimeFormat("ca",{month:"long"}).format(r));this.titolMes.textContent=`${a} ${e}`,this.taula.setAttribute("aria-label",`Agenda de ${this.nom||"l\u2019alumne"} \xB7 ${a} ${e}`);let n=new Map(t.dies.map(g=>[g.dia,g])),l=this.dataAvui(),d=Math.ceil((o+i)/7)*7,u=this.document.createElement("thead"),c=u.insertRow();for(let[g,b]of z.entries()){let p=this.document.createElement("th");p.scope="col",p.abbr=j[g],p.textContent=b,c.append(p)}let h=this.document.createElement("tbody"),m=null;for(let g=0;g<d;g+=1){g%7===0&&(m=h.insertRow());let b=this.document.createElement("td");if(g<o||g>=o+i)b.className="sbid-powertoys-agenda__dia sbid-powertoys-agenda__dia--fora",b.setAttribute("aria-hidden","true");else{let p=g-o+1,_=n.get(p)?.estat??"buit",y=`${this.mes.slice(0,4)}-${this.mes.slice(4,6)}-${String(p).padStart(2,"0")}`,x=new Date(e,s-1,p),A=x.getDay()===0||x.getDay()===6;b.className=["sbid-powertoys-agenda__dia",`sbid-powertoys-agenda__dia--${_}`,A?"sbid-powertoys-agenda__dia--cap-setmana":"",y===l?"sbid-powertoys-agenda__dia--avui":""].filter(Boolean).join(" "),b.textContent=String(p);let v=O[_];b.setAttribute("aria-label",`${p} de ${a.toLowerCase()} de ${e}${v?`, ${v}`:""}`)}m.append(b)}this.taula.replaceChildren(u,h),this.pintaResum(t.resum)}pintaResum(t){let e=V.map(([s,r,o])=>[t[s]??0,r,o]).filter(([s])=>s>0).map(([s,r,o])=>`${s} ${s===1?r:o}`);this.resum.textContent=e.length?e.join(" \xB7 "):"Cap dia marcat aquest mes."}pintaLlegenda(){for(let[t,e]of U){let s=this.document.createElement("li"),r=this.document.createElement("span");r.className=`sbid-powertoys-agenda__mostra sbid-powertoys-agenda__mostra--${t}`,r.setAttribute("aria-hidden","true"),s.append(r,e),this.llegenda.append(s)}}dataAvui(){let t=new Date,e=String(t.getMonth()+1).padStart(2,"0"),s=String(t.getDate()).padStart(2,"0");return`${t.getFullYear()}-${e}-${s}`}dataCurta(t){let[e,s,r]=t.split("-");return`${r}/${s}/${e}`}capitalitzat(t){return t.charAt(0).toUpperCase()+t.slice(1)}};var B=class{constructor({acordsDatasource:t,quadernsDatasource:e}={}){this.acordsDatasource=t,this.quadernsDatasource=e}async llistaQuaderns(t=()=>{}){let e=await this.acordsDatasource.acordsActualsIAdjacents(),s=new Map;for(let i of e){let a=String(i.quadern_id??"").trim();if(!/^\d+$/.test(a)||/^0+$/.test(a))continue;let n=String(i.programa??"").trim()||null;(!s.has(a)||!s.get(a)&&n)&&s.set(a,n)}let r=[],o=s.size;t({carregats:0,total:o});for(let[i,a]of s)r.push(await this.quadernsDatasource.consultaQuadern(i,a)),t({carregats:r.length,total:o});return r}};var T=class{constructor({document:t,datasource:e,detallQuadern:s,agenda:r=null,logger:o}={}){this.document=t,this.datasource=e,this.detallQuadern=s,this.agenda=r,this.logger=o,this.root=null,this.container=null,this.carregant=!1,this.ordre=[],this.botons=[],this.scrollLlista=0,this.peticionsDiaMarcats=new Map}render(t){return this.detallQuadern.desmunta(),this.root||(this.root=this.document.createElement("section"),this.root.className="sbid-powertoys-dashboard",this.root.setAttribute("aria-label","Dashboard"),this.root.innerHTML=`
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
      `,this.refreshButton=this.root.querySelector("button"),this.loadingProgress=this.root.querySelector(".sbid-powertoys-dashboard__carrega"),this.progress=this.root.querySelector(".sbid-powertoys-dashboard__progres"),this.progressBar=this.progress.querySelector(".sbid-powertoys-progress__bar"),this.progressLabel=this.root.querySelector(".sbid-powertoys-dashboard__progres-label"),this.progressCount=this.root.querySelector(".sbid-powertoys-dashboard__progres-comptador"),this.status=this.root.querySelector('[role="status"]'),this.error=this.root.querySelector('[role="alert"]'),this.results=this.root.querySelector(".sbid-powertoys-dashboard__resultats"),this.refreshButton.addEventListener("click",()=>this.carrega())),this.container=t,t.replaceChildren(this.root),this.carrega()}async carrega(){if(!this.carregant){this.carregant=!0,this.refreshButton.disabled=!0,this.results.setAttribute("aria-busy","true"),this.results.replaceChildren(),this.error.textContent="",this.status.textContent="",this.iniciaProgres();try{let t=await this.datasource.llistaQuaderns(e=>this.actualitzaProgres(e));this.mostraQuaderns(t),this.status.textContent=t.length===0?"No s\u2019ha trobat cap quadern.":t.length===1?"1 quadern carregat.":`${t.length} quaderns carregats.`}catch(t){this.status.textContent="",this.error.textContent=`No s\u2019han pogut carregar els quaderns. ${t?.message||"Comprova la connexi\xF3 i la sessi\xF3 de sBid."} Pots tornar-ho a intentar amb \xABActualitza els quaderns\xBB.`,this.logger?.error("Error en carregar el Dashboard",t)}finally{this.loadingProgress.hidden=!0,this.carregant=!1,this.refreshButton.disabled=!1,this.results.setAttribute("aria-busy","false")}}}iniciaProgres(){this.loadingProgress.hidden=!1,this.progressLabel.textContent="Cercant els quaderns disponibles\u2026",this.progressCount.textContent="",this.progress.removeAttribute("aria-valuemin"),this.progress.removeAttribute("aria-valuemax"),this.progress.removeAttribute("aria-valuenow"),this.progress.setAttribute("aria-valuetext","Cercant els quaderns disponibles"),this.progressBar.classList.add("sbid-powertoys-progress__bar--striped"),this.progressBar.style.width="100%"}actualitzaProgres({carregats:t,total:e}={}){if(!Number.isInteger(e)||e<=0||!Number.isInteger(t))return;let s=Math.min(Math.max(t,0),e);this.progressLabel.textContent="Carregant els quaderns\u2026",this.progressCount.textContent=`${s} de ${e}`,this.progress.setAttribute("aria-valuemin","0"),this.progress.setAttribute("aria-valuemax",String(e)),this.progress.setAttribute("aria-valuenow",String(s)),this.progress.setAttribute("aria-valuetext",`${s} de ${e} quaderns carregats`),this.progressBar.style.width=`${100*s/e}%`}mostraQuaderns(t){this.ordre=[],this.botons=[],this.peticionsDiaMarcats=new Map;let e=new Map,s=new Intl.Collator("ca",{sensitivity:"base",numeric:!0});for(let o of t){let i=o.dades["Estat Quadern"]||"Sense estat",a=o.dades.Estudi||"Sense estudi";e.has(a)||e.set(a,new Map);let n=e.get(a);n.has(i)||n.set(i,[]),n.get(i).push(o)}let r=o=>o==="Pendent"?0:o==="Qualificat"?2:1;for(let[o,i]of[...e].sort(([a],[n])=>s.compare(a,n))){let a=this.document.createElement("section");a.className="sbid-powertoys-dashboard__study";let n=this.document.createElement("h4");n.className="sbid-powertoys-dashboard__study-title",n.textContent=o,a.append(n);for(let[l,d]of[...i].sort(([u],[c])=>r(u)-r(c)||s.compare(u,c))){let u=this.document.createElement("section");u.className="sbid-powertoys-dashboard__group";let c=this.document.createElement("h5");c.className="sbid-powertoys-dashboard__group-title",c.textContent=l;let h=this.document.createElement("div");h.className="sbid-powertoys-dashboard__taula sbid-powertoys-table-region",h.setAttribute("role","region"),h.setAttribute("aria-label",`Quaderns de ${o} \xB7 ${l}`),h.tabIndex=0;let m=this.document.createElement("table");m.className="sbid-powertoys-table",m.setAttribute("aria-label",`Quaderns de ${o} \xB7 ${l}`);let g=m.createTHead().insertRow();for(let p of["Alumne","Dates i incid\xE8ncies","Hores","Hores informades"]){let w=this.document.createElement("th");w.scope="col",w.textContent=p,g.append(w)}let b=m.createTBody();d.sort((p,w)=>s.compare(p.dades["Alumne/a"],w.dades["Alumne/a"])||s.compare(p.quadern_id,w.quadern_id));for(let p of d){let w=this.ordre.push(p)-1,_=b.insertRow(),y=this.document.createElement("button");y.type="button",y.className="sbid-powertoys-dashboard__alumne sbid-powertoys-button sbid-powertoys-button--link",y.textContent=p.dades["Alumne/a"]||"\u2014",y.setAttribute("aria-label",`${y.textContent}: veure el quadern ${p.quadern_id}`),y.addEventListener("click",()=>{this.scrollLlista=this.container.scrollTop,this.obreQuadern(w)}),this.botons.push(y);let x=_.insertCell();x.dataset.label="Alumne",x.append(y);let A=_.insertCell();A.dataset.label="Dates i incid\xE8ncies",this.mostraDatesIncidencies(A,p);let v=_.insertCell();v.dataset.label="Hores",this.mostraHores(v,p);let H=_.insertCell();H.dataset.label="Hores informades",this.mostraProgres(H,p)}h.append(m),u.append(c,h),a.append(u)}this.results.append(a)}}obreQuadern(t,e="torna"){let s=this.ordre[t],r=a=>a.dades["Alumne/a"]||"\u2014",o=t>0?this.ordre[t-1]:null,i=t+1<this.ordre.length?this.ordre[t+1]:null;this.detallQuadern.render(this.container,s,()=>{this.detallQuadern.desmunta(),this.container.replaceChildren(this.root),this.botons[t]?.focus({preventScroll:!0}),this.container.scrollTop=this.scrollLlista},{textTorna:"\u2190 Torna a la llista de quaderns",navegacio:{anterior:o&&{etiqueta:r(o),onClick:()=>this.obreQuadern(t-1,"anterior")},seguent:i&&{etiqueta:r(i),onClick:()=>this.obreQuadern(t+1,"seguent")}},enfoca:e})}formatHores(t){return Number.isFinite(t)?`${new Intl.NumberFormat("ca",{maximumFractionDigits:2}).format(t)} h`:"\u2014"}mostraDatesIncidencies(t,e){let s=(e.acords??[]).filter(r=>String(r?.estat??"").trim()==="En curs").map(r=>r.dates||"\u2014");t.textContent=s.length?s.join(" \xB7 "):"\u2014"}totalHores(t){let{hores_informades:e,hores_restants_per_informar:s}=t;if(!Number.isFinite(e)||!Number.isFinite(s))return null;let r=e+s;return Number.isFinite(r)?r:null}mostraHores(t,e){let s=this.document.createElement("dl");s.className="sbid-powertoys-dashboard__hours-list";for(let[r,o]of[["Hores curriculars",e.dades["Hores curriculars de l'estada a l'empresa"]],["Exempci\xF3",e.dades.Exempci\u00F3],["Total a realitzar",this.formatHores(this.totalHores(e))],["Hores pendents de validar",this.formatHores(e.hores_restants_per_validar)]]){let i=this.document.createElement("dt");i.textContent=r;let a=this.document.createElement("dd");if(a.textContent=o??"\u2014",a.textContent.trim()===""&&(a.textContent="\u2014"),r==="Hores pendents de validar"&&Number.isFinite(e.hores_restants_per_validar)&&e.hores_restants_per_validar>40){let n=this.document.createElement("span");n.setAttribute("role","img"),n.setAttribute("aria-label","M\xE9s de 40 h pendents de validar"),n.textContent="\u26A0\uFE0F",a.append(" ",n)}s.append(i,a)}if(this.agenda&&e.alumne_id){let r=this.document.createElement("dt");r.textContent="\xDAltim dia marcat";let o=this.document.createElement("dd");o.textContent="\u2026",s.append(r,o),this.carregaUltimDiaMarcat(e.alumne_id,o)}t.append(s)}carregaUltimDiaMarcat(t,e){let s=this.peticionsDiaMarcats.get(t);s||(s=this.agenda.ultimDiaMarcat(t).then(r=>({data:r}),r=>(this.logger?.error("Error en consultar l\u2019\xFAltim dia marcat",r),{error:!0})),this.peticionsDiaMarcats.set(t,s)),s.then(r=>{e.textContent=r.error?"\u2014":r.data?this.dataCurta(r.data):"cap"})}dataCurta(t){let[e,s,r]=t.split("-");return`${r}/${s}/${e}`}mostraProgres(t,e){let{hores_informades:s,hores_restants_per_informar:r}=e,o=new Intl.NumberFormat("ca",{maximumFractionDigits:2});for(let[d,u]of[[s,"informades"],[r,"pendents d\u2019informar"]]){let c=this.document.createElement("span");c.className="sbid-powertoys-dashboard__hores",c.textContent=`${this.formatHores(d)} ${u}`,t.append(c)}if(!Number.isFinite(s)||!Number.isFinite(r)||s<0||r<0)return;let i=this.totalHores(e);if(!Number.isFinite(i)||i<=0)return;let a=this.document.createElement("div");a.className="sbid-powertoys-progress",a.setAttribute("role","progressbar"),a.setAttribute("aria-valuemin","0"),a.setAttribute("aria-valuemax",String(i)),a.setAttribute("aria-valuenow",String(s)),a.setAttribute("aria-label",`Hores informades \xB7 ${e.dades["Alumne/a"]} \xB7 Quadern ${e.quadern_id}`),a.setAttribute("aria-valuetext",`${o.format(s)} de ${o.format(i)} h informades; ${o.format(r)} h pendents`);let n=this.document.createElement("div");n.className="sbid-powertoys-progress__bar",n.style.width=`${100*s/i}%`;let l=this.document.createElement("small");l.className="sbid-powertoys-dashboard__hores",l.textContent=`${o.format(100*s/i)}%`,a.append(n),t.append(a,l)}};var k=class{constructor({logger:t,document:e,optionsBanner:s,acordsDatasource:r,quadernsDatasource:o,agendaDatasource:i,agendaCalendari:a,detallQuadern:n,llistaAcordsTest:l,dashboard:d}={}){this.logger=t,this.document=e,this.acordsDatasource=r??new q({document:e}),this.quadernsDatasource=o??new $({document:e}),this.agendaDatasource=i??new D({document:e}),this.agendaCalendari=a??new M({document:e,datasource:this.agendaDatasource,logger:t}),this.detallQuadern=n??new N({document:e,datasource:this.quadernsDatasource,agendaCalendari:this.agendaCalendari,logger:t}),this.llistaAcordsTest=l??new S({document:e,datasource:this.acordsDatasource,detallQuadern:this.detallQuadern,logger:t}),this.dashboard=d??new T({document:e,datasource:new B({acordsDatasource:this.acordsDatasource,quadernsDatasource:this.quadernsDatasource}),detallQuadern:this.detallQuadern,agenda:this.agendaDatasource,logger:t}),this.optionsBanner=s??new E({document:e,onDashboard:u=>this.dashboard.render(u),onListAgreements:u=>this.llistaAcordsTest.render(u)})}initialize(){this.optionsBanner.render(),this.logger?.info("Userscript inicialitzat",{url:this.document?.location?.href})}};var L=class{constructor({window:t,document:e,logger:s,controller:r}={}){this.window=t,this.document=e??t?.document,this.logger=s,this.controller=r??new k({logger:s,document:this.document})}isTopLevelWindow(){try{return this.window?.top===this.window}catch{return!1}}initialize(){return this.isTopLevelWindow()?(this.controller.initialize(),this.window.sBidPowerToys=this.controller,!0):(this.logger?.info("Inicialitzaci\xF3 omesa dins d\u2019un iframe"),!1)}};(function(){"use strict";let t=new C;new L({window,document,logger:t}).initialize()})();})();
