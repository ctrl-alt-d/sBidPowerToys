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

(()=>{var A=class{constructor({debug:t=!1}={}){this.debug=t}info(t,e){this.debug&&console.info("[sBid PowerToys]",t,e??"")}error(t,e){console.error("[sBid PowerToys]",t,e??"")}};var C=class{constructor({document:t,onDashboard:e=()=>{},onListAgreements:s=()=>{}}={}){this.document=t,this.onDashboard=e,this.onListAgreements=s,this.content=null,this.root=null,this.overlay=null,this.openButton=null,this.dashboardButton=null,this.agreementsButton=null,this.closeButton=null}render(){!this.document?.body||this.root||(this.root=this.document.createElement("div"),this.root.className="sbid-powertoys-options",this.root.innerHTML=`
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
    `,this.document.body.append(this.root,this.overlay),this.openButton=this.root.querySelector(".sbid-powertoys-options__button"),this.dashboardButton=this.overlay.querySelector('[data-action="dashboard"]'),this.agreementsButton=this.overlay.querySelector('[data-action="acords"]'),this.closeButton=this.overlay.querySelector(".sbid-powertoys-options__close"),this.content=this.overlay.querySelector(".sbid-powertoys-options__content"),this.updateButtonAvailability(),this.openButton.addEventListener("click",()=>this.openOverlay()),this.dashboardButton.addEventListener("click",()=>this.showDashboard()),this.agreementsButton.addEventListener("click",()=>this.showAgreements()),this.closeButton.addEventListener("click",()=>this.closeOverlay()),this.overlay.addEventListener("click",t=>{t.target===this.overlay&&this.closeOverlay()}),this.document.addEventListener("keydown",t=>{t.key==="Escape"?this.closeOverlay():t.key==="Tab"&&!this.overlay.hidden&&this.keepFocusInOverlay(t)}))}openOverlay(){this.updateButtonAvailability(),!(!this.overlay||this.openButton.disabled)&&(this.overlay.hidden=!1,this.openButton.setAttribute("aria-expanded","true"),this.showDashboard(),this.dashboardButton.focus())}showDashboard(){return this.updateNavigation("dashboard"),this.onDashboard(this.content)}showAgreements(){return this.updateNavigation("acords"),this.onListAgreements(this.content)}updateNavigation(t){let e=t==="dashboard";this.dashboardButton?.classList.toggle("sbid-powertoys-button--primary",e),this.dashboardButton?.classList.toggle("sbid-powertoys-button--outline-primary",!e),this.dashboardButton?.setAttribute("aria-pressed",String(e)),this.agreementsButton?.classList.toggle("sbid-powertoys-button--secondary",!e),this.agreementsButton?.classList.toggle("sbid-powertoys-button--outline-secondary",e),this.agreementsButton?.setAttribute("aria-pressed",String(!e))}closeOverlay(){this.overlay&&!this.overlay.hidden&&(this.overlay.hidden=!0,this.openButton.setAttribute("aria-expanded","false"),this.openButton.focus())}updateButtonAvailability(){if(!this.openButton)return;let t=!!this.document.getElementById("loginForm");this.openButton.disabled=t,t?this.openButton.title="Inicia sessi\xF3 per activar sBidPowerToys":this.openButton.removeAttribute("title")}keepFocusInOverlay(t){let e=[...this.overlay.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])')].filter(i=>i.getAttribute("aria-hidden")!=="true");if(e.length===0){t.preventDefault();return}let s=e[0],r=e.at(-1),a=this.document.activeElement;(!this.overlay.contains(a)||t.shiftKey&&a===s||!t.shiftKey&&a===r)&&(t.preventDefault(),(t.shiftKey?r:s).focus())}};var F="https://www.empresaiformacio.org/sBid/modules/GestioFuncioConveni",H=`${F}?moduleaction=show&clearBackStack=true`,E=class{constructor({document:t,timeoutMs:e=3e4}={}){this.document=t,this.timeoutMs=e,this.consultaEnCurs=null}acordsActualsIAdjacents(){return this.consultaEnCurs||(this.consultaEnCurs=this.consulta().finally(()=>{this.consultaEnCurs=null})),this.consultaEnCurs}async consulta(){if(!this.document?.body)throw new Error("Cal un document de sBid carregat per consultar acords.");let t=this.document.createElement("iframe");t.hidden=!0,t.title="Consulta interna d\u2019acords";try{await this.navega(t,()=>{t.src=H,this.document.body.append(t)});let e=this.cursosAConsultar(t.contentDocument),s=[];for(let[r,a]of e.entries()){r>0&&await this.navega(t,()=>{t.src=H}),await this.enviaCerca(t,1,a);let i=this.nombrePagines(t.contentDocument);s.push(...this.extreuAcords(t.contentDocument,a));for(let o=2;o<=i;o+=1)await this.enviaCerca(t,o),s.push(...this.extreuAcords(t.contentDocument,a))}return s}finally{t.remove()}}navega(t,e){return new Promise((s,r)=>{let a=this.document.defaultView,i=l=>{a.clearTimeout(d),t.removeEventListener("load",o),t.removeEventListener("error",n),l?r(l):s()},o=()=>{try{this.formulari(t.contentDocument),i()}catch(l){i(l)}},n=()=>i(new Error("No s\u2019ha pogut carregar la p\xE0gina d\u2019acords.")),d=a.setTimeout(()=>{i(new Error("sBid no ha respost a la cerca d\u2019acords."))},this.timeoutMs);t.addEventListener("load",o),t.addEventListener("error",n);try{e()}catch(l){i(l)}})}formulari(t){let e=t?.querySelector("form#workingForm");if(!e)throw new Error("No s\u2019ha trobat el formulari d\u2019acords. Comprova la sessi\xF3 de sBid.");return e}selectorCurs(t){let e=this.formulari(t).querySelector('select[name="curs"]');if(!e)throw new Error("No s\u2019ha trobat el selector de curs.");return e}cursosAConsultar(t){let e=this.selectorCurs(t),s=e.value;if(!/^\d+$/.test(s)||!Number.isSafeInteger(Number(s)))throw new Error("No s\u2019ha pogut determinar el curs actual dels acords.");let r=Array.from(e.options);return[Number(s),Number(s)-1,Number(s)+1].map(a=>r.find(i=>i.value===String(a))).filter(Boolean).map(a=>a.text.trim())}enviaCerca(t,e,s=null){return this.navega(t,()=>{let r=this.formulari(t.contentDocument),a=r.querySelector('[name="moduleaction"]'),i=r.querySelector("#query_page");if(!a||!i)throw new Error("El formulari d\u2019acords no cont\xE9 els camps de cerca i paginaci\xF3.");if(r.action=F,r.method="post",r.target="_self",a.value="consultaConveni",i.value=e===1?"":String(e),s!==null){let o=this.selectorCurs(t.contentDocument),n=Array.from(o.options).find(d=>d.text.trim()===s);if(!n?.value)throw new Error(`No s\u2019ha trobat el curs ${s} al formulari d\u2019acords.`);o.value=n.value,typeof t.contentWindow.canviarCurs=="function"&&t.contentWindow.canviarCurs()}t.contentWindow.HTMLFormElement.prototype.submit.call(r)})}nombrePagines(t){let e=Array.from(t.querySelectorAll("[onclick], [href]")).flatMap(a=>[a.getAttribute("onclick"),a.getAttribute("href")]),s=[t.documentElement.outerHTML,...e].join(" "),r=Array.from(s.matchAll(/novaPag\(\s*(\d+)\s*\)/g),a=>Number(a[1]));return Math.max(1,...r)}extreuAcords(t,e=""){let s=t.querySelector("tbody")?.rows??[];return Array.from(s).filter(r=>r.cells.length>=9).map(r=>{let a=Array.from(r.cells),i=a.map(l=>l.textContent.replace(/\s+/g," ").trim()),o=Array.from(a[8].querySelectorAll("*")).flatMap(l=>Array.from(l.attributes,u=>u.value)).join(" "),n=o.match(/doVeureConveni\(\s*['"]([^'"]*)['"]\s*,\s*['"]([^'"]*)['"]\s*,\s*['"]([^'"]*)['"]\s*\)/),d=o.match(/doVeureQuadern(?:VET)?\(\s*['"]([^'"]*)['"]/);return{codi:i[0],curs:e,estudi:i[1],tipus:i[2],estat:i[3],data_inici:i[4],data_fi:i[5],alumne:i[6],responsabilitat_ss:i[7],codi_provisional:n?n[2].trim():null,programa:n?n[3].trim():null,quadern_id:d?d[1].trim():null}})}};var q=class{constructor({document:t,datasource:e,detallQuadern:s,logger:r}={}){this.document=t,this.datasource=e,this.detallQuadern=s,this.logger=r,this.root=null,this.carregant=!1,this.columnes=[["codi","Codi"],["curs","Curs"],["estudi","Estudi"],["tipus","Tipus"],["estat","Estat"],["data_inici","Data d\u2019inici"],["data_fi","Data de fi"],["alumne","Alumne"],["responsabilitat_ss","Responsabilitat SS"],["codi_provisional","Codi provisional"],["programa","Programa"],["quadern_id","ID del quadern"]]}render(t){return this.detallQuadern?.desmunta(),this.root||(this.root=this.document.createElement("section"),this.root.className="sbid-powertoys-acords",this.root.setAttribute("aria-label","Llista d\u2019acords"),this.root.innerHTML=`
        <h3>Acords</h3>
        <p class="sbid-powertoys-acords__intro">Clica l\u2019ID del quadern per consultar-ne les dades.</p>
        <button class="sbid-powertoys-button sbid-powertoys-button--primary" type="button">Actualitza els acords</button>
        <p class="sbid-powertoys-status" role="status" aria-live="polite"></p>
        <p class="sbid-powertoys-acords__error sbid-powertoys-error" role="alert"></p>
        <div class="sbid-powertoys-acords__resultats sbid-powertoys-table-region" role="region" aria-label="Resultats dels acords"></div>
      `,this.refreshButton=this.root.querySelector("button"),this.status=this.root.querySelector('[role="status"]'),this.error=this.root.querySelector('[role="alert"]'),this.results=this.root.querySelector(".sbid-powertoys-acords__resultats"),this.refreshButton.addEventListener("click",()=>this.carrega())),this.root.parentElement!==t&&t.replaceChildren(this.root),this.carrega()}async carrega(){if(!this.carregant){this.carregant=!0,this.refreshButton.disabled=!0,this.results.setAttribute("aria-busy","true"),this.results.removeAttribute("tabindex"),this.results.replaceChildren(),this.error.textContent="",this.status.textContent="Carregant els acords del curs actual i dels cursos adjacents\u2026";try{let t=await this.datasource.acordsActualsIAdjacents();t.length===0?this.status.textContent="No s\u2019ha trobat cap acord.":(this.mostraAcords(t),this.status.textContent=t.length===1?"1 acord carregat.":`${t.length} acords carregats.`)}catch(t){this.status.textContent="",this.error.textContent=`No s\u2019han pogut carregar els acords. ${t?.message||"Comprova la connexi\xF3 i la sessi\xF3 de sBid."} Pots tornar-ho a intentar amb \xABActualitza els acords\xBB.`,this.logger?.error("Error en carregar la llista d\u2019acords",t)}finally{this.carregant=!1,this.refreshButton.disabled=!1,this.results.setAttribute("aria-busy","false")}}}mostraAcords(t){let e=this.document.createElement("table");e.className="sbid-powertoys-table";let s=e.createCaption();s.className="sbid-powertoys-table__caption",s.textContent="Acords del curs actual i dels cursos adjacents disponibles";let r=e.createTHead().insertRow();for(let[,i]of this.columnes){let o=this.document.createElement("th");o.scope="col",o.textContent=i,r.append(o)}let a=e.createTBody();for(let i of t){let o=a.insertRow();for(let[n]of this.columnes){let d=o.insertCell();if(d.textContent=i[n]??"\u2014",n==="quadern_id"&&this.detallQuadern){let l=String(i.quadern_id??"").trim();if(/^\d+$/.test(l)&&!/^0+$/.test(l)){let u=this.document.createElement("button");u.type="button",u.className="sbid-powertoys-acords__quadern sbid-powertoys-button sbid-powertoys-button--link",u.textContent=l,u.setAttribute("aria-label",`Veure el quadern ${l}`),u.addEventListener("click",()=>{let c=this.root.parentElement;this.detallQuadern.render(c,i,()=>{this.detallQuadern.desmunta(),c.replaceChildren(this.root),u.focus()})}),d.replaceChildren(u)}else d.title="Aquest acord no t\xE9 cap quadern disponible."}}}this.results.replaceChildren(e),this.results.tabIndex=0}};var R="https://www.empresaiformacio.org/sBid/modules/QuadernManagement",S=class{constructor({document:t,fetch:e=t?.defaultView?.fetch?.bind(t.defaultView),timeoutMs:s=3e4}={}){this.document=t,this.fetch=e,this.timeoutMs=s}async consultaQuadern(t,e=null){t=this.identificador(t,"quadern_id"),e=e===null?this.programaDelQuadern(t):this.identificador(e,"programa");let s=this.document?.defaultView;if(!s||typeof this.fetch!="function")throw new Error("Cal un document de sBid carregat i fetch per consultar un quadern.");let r=new URL(R);r.searchParams.set("moduleaction","showQuadern"),r.searchParams.set("quadernId",t),e!==null&&r.searchParams.set("newSystem",e);let a=new s.AbortController,i=s.setTimeout(()=>a.abort(),this.timeoutMs);try{let o=await this.fetch(r.href,{credentials:"same-origin",signal:a.signal});if(!o.ok)throw new Error(`sBid ha retornat HTTP ${o.status} en consultar el quadern.`);let n=await o.text(),d=new s.DOMParser().parseFromString(n,"text/html");try{return this.extreuQuadern(d,t,e)}catch(l){if(e!==null)throw l;let u=l?.message??String(l);throw new Error(`${u} Si cal el programa, indica'l com a segon argument (newSystem, no el curs).`,{cause:l})}}catch(o){if(a.signal.aborted)throw new Error(`sBid no ha respost a la consulta del quadern ${t}.`,{cause:o});let n=o?.message??String(o);throw new Error(`No s'ha pogut consultar quadernId=${t}: ${n}`,{cause:o})}finally{s.clearTimeout(i)}}identificador(t,e){if(typeof t=="number"&&!Number.isSafeInteger(t))throw new Error(`${e} ha de ser un enter positiu segur o una cadena de d\xEDgits.`);let s=String(t).trim();if(!/^\d+$/.test(s)||/^0+$/.test(s))throw new Error(`${e} ha de ser un enter positiu.`);return s}programaDelQuadern(t){let e=this.document?.querySelectorAll("[onclick], [href], script")??[];for(let s of e){let r=[s.getAttribute("onclick"),s.getAttribute("href")];s.tagName==="SCRIPT"&&r.push(s.textContent);for(let a of r)for(let i of(a??"").matchAll(/\bdoVeureQuadern\(\s*['"](\d+)['"]\s*,\s*['"](\d+)['"]/g))if(i[1]===t)return this.identificador(i[2],"programa")}return null}text(t){return t?t.nodeType===3?t.textContent.replace(/\s+/g," ").trim():[1,9,11].includes(t.nodeType)?Array.from(t.childNodes,e=>this.text(e)).join(" ").replace(/\s+/g," ").trim():"":""}camps(t){let e=[];for(let s of t?.querySelectorAll("label")??[]){let r=s.nextElementSibling,i=(r?.matches(".form-control-static, .form-control-plaintext")?r:r?.querySelector(".form-control-static, .form-control-plaintext"))??r;i&&e.push([this.text(s).replace(/:+$/,""),this.text(i)])}return Object.fromEntries(e)}hores(t){let e=/^([+-]?\d+(?:[.,]\d+)?)\s*(?:h\s*(\d+)\s*min)?\s*h?$/i.exec((t??"").trim());if(!e)return null;let s=Number(e[1].replace(",","."));return Number.isFinite(s)?s+(e[2]===void 0?0:Number(e[2])/60):null}comptadorsHores(t){let e=new Map(Array.from(t?.querySelectorAll("label")??[],s=>[this.text(s).replace(/:+$/,"").trim(),this.text(s.nextElementSibling)]));return Object.fromEntries([["hores_informades","Hores informades"],["hores_validades","Hores validades"],["hores_restants_per_informar","Hores restants per informar"],["hores_restants_per_validar","Hores restants per validar"]].map(([s,r])=>[s,this.hores(e.get(r))]))}extreuQuadern(t,e,s=null){e=this.identificador(e,"quadern_id");let r=Array.from(t.querySelectorAll("script")).flatMap(c=>Array.from(c.textContent.matchAll(/\bvar\s+quadern\s*=\s*(\d+)\s*;/g),h=>h[1])),a=t.cloneNode(!0);a.querySelectorAll("script, style, noscript, .modal").forEach(c=>c.remove());let i=a.querySelector('form#workingForm[action*="QuadernManagement"]');if(!i){let c=[...new Set(Array.from(a.querySelectorAll(".alert-danger"),m=>this.text(m)).filter(Boolean))],h=c.length?`sBid ha retornat: ${c.join("; ")}`:"No s'ha rebut la fitxa del quadern.";throw new Error(`${h} S'ha consultat quadernId=${e}. Cal l'ID intern del quadern (columna QUADERN de llista acords), no el codi de l'acord (columna CODI). Comprova tamb\xE9 la sessi\xF3 de sBid.`)}if(r.some(c=>c!==e))throw new Error("La resposta correspon a un altre quadern.");let o=a.querySelector('input[name="cod_alumne_pk"]')?.getAttribute("value")??null,n=new Map(Array.from(a.querySelectorAll(".tab-pane"),c=>[c.id,c]));i.querySelectorAll(".tab-pane").forEach(c=>c.remove());let d=this.camps(i);if(!["Estat Quadern","Alumne/a","Estudi"].every(c=>d[c]))throw new Error("La resposta no cont\xE9 les dades principals del quadern.");let l=[],u="";for(let c of n.get("conveniTab")?.querySelectorAll(".label-info, tr")??[]){if(c.matches(".label-info")&&/^\d{4}\/\d{4}$/.test(this.text(c))&&(u=this.text(c)),c.tagName!=="TR")continue;let h=Object.fromEntries(Array.from(c.cells).filter(p=>p.tagName==="TD").map(p=>[p.getAttribute("data-title"),p]));if(!["DOCUMENT","DATES","ESTAT","REALS/ESTIMADES"].every(p=>h[p]))continue;let m=this.text(h["REALS/ESTIMADES"]).split("/");l.push({curs:u,document:this.text(h.DOCUMENT.querySelector("a")??h.DOCUMENT),dates:this.text(h.DATES),estat:this.text(h.ESTAT),dades_reals:m.length<=2?this.hores(m[0]):null,dades_estimades:m.length===2?this.hores(m[1]):null,accions:Array.from(h.ACCIONS?.querySelectorAll("button, a")??[],p=>this.text(p)).filter(Boolean)})}return{quadern_id:e,programa:s,alumne_id:o,dades:d,acords:l,...this.comptadorsHores(n.get("conveniTab")),qualificacio:this.camps(n.get("qualificacioTab")),resolucions:this.text(n.get("resolucioTab")),reconeixements:this.text(n.get("reconocimientoTab"))}}};var z="https://www.empresaiformacio.org/sBid/modules/Agenda",$=class{constructor({document:t,fetch:e=t?.defaultView?.fetch?.bind(t.defaultView),timeoutMs:s=3e4,limitMesos:r=12}={}){this.document=t,this.fetch=e,this.timeoutMs=s,this.limitMesos=r}async ultimDiaMarcat(t){return this.recorreMesosEndarrere(t,this.mesActual())}async recorreMesosEndarrere(t,e){let s=e,r=0;for(;t&&r<this.limitMesos;){let a=await this.consultaMes(t,s);r+=1;let i=this.maximInfo(a.dies);if(i)return i;s=this.mesAnterior(s)}return null}async consultaMes(t,e){t=this.entitat(t),e=this.mesValid(e);let s=this.document?.defaultView;if(!s||typeof this.fetch!="function")throw new Error("Cal un document de sBid carregat i fetch per consultar l\u2019agenda.");let r=`${e}01000000`,a=new s.AbortController,i=s.setTimeout(()=>a.abort(),this.timeoutMs);try{let o=await this.fetch(z,{method:"POST",credentials:"same-origin",headers:{"Content-Type":"application/x-www-form-urlencoded"},body:`moduleaction=diesMarcatsMesAjaxAlumne&entityAlumne=${t}&dia=${r}`,signal:a.signal});if(!o.ok)throw new Error(`sBid ha retornat HTTP ${o.status} en consultar el mes ${e}.`);let n=await o.text();if(/<head/i.test(n))throw new Error("La sessi\xF3 de sBid ha caducat.");let d=this.diesDeResposta(n,e);if(!d.length&&n.replace(/\s/g,""))throw new Error(`Resposta inesperada en consultar el mes ${e}: ${n.trim().slice(0,120)}`);return d.sort((l,u)=>l.dia-u.dia),{mes:e,dies:d,resum:this.comptaResum(d)}}catch(o){if(a.signal.aborted)throw new Error(`sBid no ha respost a la consulta del mes ${e}.`,{cause:o});let n=o?.message??String(o);throw new Error(`No s\u2019ha pogut consultar el mes ${e}: ${n}`,{cause:o})}finally{s.clearTimeout(i)}}entitat(t){let e=String(t??"").trim();if(!/^\d+$/.test(e)||/^0+$/.test(e))throw new Error("entity_alumne ha de ser una cadena de d\xEDgits.");return e}mesValid(t){let e=String(t??"").trim(),s=Number(e.slice(4,6));if(!/^\d{6}$/.test(e)||s<1||s>12)throw new Error("mes ha de tenir el format YYYYMM amb un mes entre 01 i 12.");return e}mesAnterior(t){t=this.mesValid(t);let e=Number(t.slice(0,4)),s=Number(t.slice(4,6));return s===1?`${e-1}12`:`${e}${String(s-1).padStart(2,"0")}`}mesSeguent(t){t=this.mesValid(t);let e=Number(t.slice(0,4)),s=Number(t.slice(4,6));return s===12?`${e+1}01`:`${e}${String(s+1).padStart(2,"0")}`}mesActual(){let t=new Date;return`${t.getFullYear()}${String(t.getMonth()+1).padStart(2,"0")}`}diesDeResposta(t,e){let s=new Map,r=new Date(Number(e.slice(0,4)),Number(e.slice(4,6)),0).getDate();for(let a of String(t).replace(/\s/g,"").split(",").filter(Boolean)){let i=/^(\d+)-(AgCell\w+)$/.exec(a);if(!i)continue;let o=Number(i[1]);if(!Number.isInteger(o)||o<1||o>r)continue;let n=i[2];(!s.get(o)||n==="AgCellSelected")&&s.set(o,this.diaDeClasse(o,n,e))}return[...s.values()]}diaDeClasse(t,e,s){return{data:this.dataIso(s,t),dia:t,estat:this.estatCel(e),classe:e}}comptaResum(t){let e={marcat:0,tasques:0,festa:0,info:0,baixa:0,buit:0};for(let s of t)e[s.estat]+=1;return e}dataIso(t,e){return/^\d{6}$/.test(t??"")?`${t.slice(0,4)}-${t.slice(4,6)}-${String(e).padStart(2,"0")}`:null}estatCel(t){return t.includes("AgCellSelected")?"marcat":t.includes("AgCellData")?"tasques":t.includes("AgCellFesta")?"festa":t.includes("AgCellInfo")?"info":t.includes("AgCellBaixa")?"baixa":"buit"}maximInfo(t){let e=t.filter(s=>s.estat==="info");return e.length?e[e.length-1].data:null}};var D=class{constructor({document:t,datasource:e,agendaCalendari:s=null,logger:r}={}){this.document=t,this.datasource=e,this.agendaCalendari=s,this.logger=r,this.root=null,this.consulta=0}render(t,e,s,{textTorna:r="\u2190 Torna a la llista d\u2019acords",navegacio:a=null,enfoca:i="torna"}={}){this.desmunta(),this.acord=e,this.root=this.document.createElement("section"),this.root.className="sbid-powertoys-quadern",this.root.setAttribute("aria-label","Detall del quadern"),this.root.innerHTML=`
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
    `,this.root.querySelector("h3").textContent=`Quadern ${e.quadern_id}${e.codi?` \xB7 Acord ${e.codi}`:""}`,this.status=this.root.querySelector('[role="status"]'),this.error=this.root.querySelector('[role="alert"]'),this.content=this.root.querySelector(".sbid-powertoys-quadern__contingut"),this.retry=this.root.querySelector('[data-action="reintenta"]'),this.retry.addEventListener("click",()=>this.carrega());let o=this.root.querySelector('[data-action="torna"]');o.textContent=r,o.addEventListener("click",s);let n=this.root.querySelector(".sbid-powertoys-quadern__navegacio");for(let[l,u,c]of[["anterior","\u2190 ",""],["seguent",""," \u2192"]]){let h=a?.[l];if(!h)continue;let m=n.querySelector(`[data-action="${l}"]`);m.hidden=!1,m.textContent=`${u}${h.etiqueta}${c}`,m.setAttribute("aria-label",`${l==="anterior"?"Alumne anterior":"Alumne seg\xFCent"}: ${m.textContent}`),m.addEventListener("click",h.onClick),n.hidden=!1}return t.replaceChildren(this.root),(this.root.querySelector(`[data-action="${i}"]:not([hidden])`)??o).focus(),this.carrega()}desmunta(){this.consulta+=1,this.agendaCalendari?.desmunta(),this.carregant=!1,this.root?.remove(),this.root=null}async carrega(){if(!this.root||this.carregant)return;let t=++this.consulta;this.carregant=!0,this.content.replaceChildren(),this.content.setAttribute("aria-busy","true"),this.error.textContent="",this.document.activeElement===this.retry&&this.root.querySelector('[data-action="torna"]').focus(),this.retry.hidden=!0,this.retry.disabled=!0,this.status.textContent="Carregant les dades del quadern\u2026";try{let e=String(this.acord.programa??"").trim()||null,s=await this.datasource.consultaQuadern(this.acord.quadern_id,e);if(t!==this.consulta)return;this.mostraQuadern(s),this.status.textContent="Quadern carregat."}catch(e){if(t!==this.consulta)return;this.status.textContent="",this.error.textContent=`No s\u2019han pogut carregar les dades del quadern. ${e?.message||"Comprova la connexi\xF3 i la sessi\xF3 de sBid."}`,this.retry.hidden=!1,this.retry.disabled=!1,this.logger?.error("Error en carregar el quadern",e)}finally{t===this.consulta&&(this.carregant=!1,this.content.setAttribute("aria-busy","false"))}}mostraQuadern(t){this.mostraCamps("Dades del quadern",t.dades),this.mostraProgres(t);let e=this.document.createElement("h4");if(e.className="sbid-powertoys-quadern__heading",e.textContent="Acords del quadern",this.content.append(e),t.acords.length){let s=this.document.createElement("div");s.className="sbid-powertoys-quadern__taula sbid-powertoys-table-region",s.setAttribute("role","region"),s.setAttribute("aria-label","Acords de tots els cursos del quadern"),s.tabIndex=0;let r=this.document.createElement("table");r.className="sbid-powertoys-table";let a=r.createCaption();a.className="sbid-powertoys-table__caption",a.textContent=`${t.acords.length} acords \xB7 Tots els cursos disponibles`;let i=[["curs","Curs"],["document","Document"],["dates","Dates i incid\xE8ncies"],["estat","Estat"],["dades_reals","Hores reals"],["dades_estimades","Hores estimades"],["accions","Accions disponibles a sBid"]],o=r.createTHead().insertRow();for(let[,d]of i){let l=this.document.createElement("th");l.scope="col",l.textContent=d,o.append(l)}let n=r.createTBody();for(let d of t.acords){let l=n.insertRow(),u=String(d?.estat??"").trim();u==="En curs"&&l.classList.add("sbid-powertoys-quadern__acord--en-curs"),u==="Anul\xB7lat"&&l.classList.add("sbid-powertoys-quadern__acord--anullat");for(let[c]of i){if(c==="dades_reals"||c==="dades_estimades"){l.insertCell().textContent=Number.isFinite(d[c])?`${new Intl.NumberFormat("ca",{maximumFractionDigits:2}).format(d[c])} h`:"\u2014";continue}l.insertCell().textContent=(c==="accions"?d.accions.join(" \xB7 "):d[c])||"\u2014"}}s.append(r),this.content.append(s)}else{let s=this.document.createElement("p");s.textContent="Aquest quadern no cont\xE9 cap acord.",this.content.append(s)}if(this.agendaCalendari&&t.alumne_id){let s=this.document.createElement("div");this.content.append(s),this.agendaCalendari.render(s,{alumne_id:t.alumne_id,nom:t.dades["Alumne/a"]})}this.mostraCamps("Qualificaci\xF3",t.qualificacio);for(let[s,r]of[["resolucions","Resolucions"],["reconeixements","Reconeixements"]]){if(!t[s])continue;let a=this.document.createElement("h4");a.className="sbid-powertoys-quadern__heading",a.textContent=r;let i=this.document.createElement("p");i.className="sbid-powertoys-quadern__text",i.textContent=t[s],this.content.append(a,i)}}formatHores(t){return Number.isFinite(t)?`${new Intl.NumberFormat("ca",{maximumFractionDigits:2}).format(t)} h`:"\u2014"}totalHores(t){let{hores_informades:e,hores_restants_per_informar:s}=t;if(!Number.isFinite(e)||!Number.isFinite(s))return null;let r=e+s;return Number.isFinite(r)?r:null}mostraProgres(t){let e=this.document.createElement("section");e.className="sbid-powertoys-quadern__progres";let s=this.document.createElement("h4");s.className="sbid-powertoys-quadern__heading",s.textContent="Hores informades";let{hores_informades:r,hores_restants_per_informar:a}=t,i=new Intl.NumberFormat("ca",{maximumFractionDigits:2});for(let[o,n]of[[r,"informades"],[a,"pendents d\u2019informar"]]){let d=this.document.createElement("span");d.className="sbid-powertoys-quadern__hores",d.textContent=`${this.formatHores(o)} ${n}`,e.append(d)}if(Number.isFinite(r)&&Number.isFinite(a)&&r>=0&&a>=0){let o=this.totalHores(t);if(Number.isFinite(o)&&o>0){let n=this.document.createElement("div");n.className="sbid-powertoys-progress",n.setAttribute("role","progressbar"),n.setAttribute("aria-valuemin","0"),n.setAttribute("aria-valuemax",String(o)),n.setAttribute("aria-valuenow",String(r)),n.setAttribute("aria-label",`Hores informades \xB7 ${t.dades["Alumne/a"]} \xB7 Quadern ${t.quadern_id}`),n.setAttribute("aria-valuetext",`${i.format(r)} de ${i.format(o)} h informades; ${i.format(a)} h pendents`);let d=this.document.createElement("div");d.className="sbid-powertoys-progress__bar",d.style.width=`${100*r/o}%`;let l=this.document.createElement("small");l.className="sbid-powertoys-quadern__hores",l.textContent=`${i.format(100*r/o)}%`,n.append(d),e.append(n,l)}}e.prepend(s),this.content.append(e)}mostraCamps(t,e){if(!Object.keys(e).length)return;let s=this.document.createElement("h4");s.className="sbid-powertoys-quadern__heading",s.textContent=t;let r=this.document.createElement("dl");r.className="sbid-powertoys-quadern__fields";for(let[a,i]of Object.entries(e)){let o=this.document.createElement("div");o.className="sbid-powertoys-quadern__field";let n=this.document.createElement("dt");n.className="sbid-powertoys-quadern__field-label",n.textContent=a;let d=this.document.createElement("dd");d.className="sbid-powertoys-quadern__field-value",d.textContent=i||"\u2014",o.append(n,d),r.append(o)}this.content.append(s,r)}};function P(){let g=new Date,t=String(g.getMonth()+1).padStart(2,"0"),e=String(g.getDate()).padStart(2,"0");return`${g.getFullYear()}-${t}-${e}`}function N(g){let t=/^(\d{4})-(\d{2})-(\d{2})$/.exec(String(g??""));if(!t)return String(g??"\u2014");let[,e,s,r]=t;return`${r}/${s}/${e}`}var j=["DL","DM","DC","DJ","DV","DS","DG"],O=["Dilluns","Dimarts","Dimecres","Dijous","Divendres","Dissabte","Diumenge"],U={info:"dia marcat",tasques:"dia amb tasques",festa:"dia festiu",baixa:"abs\xE8ncia",marcat:"dia seleccionat",buit:"dia normal"},V=[["info","Dia marcat"],["tasques","Dia amb tasques"],["festa","Dia festiu"],["baixa","Abs\xE8ncia"],["marcat","Dia seleccionat"],["buit","Dia normal"],["avui","Avui"]],G=[["info","dia marcat","dies marcats"],["tasques","dia amb tasques","dies amb tasques"],["festa","dia festiu","dies festius"],["baixa","abs\xE8ncia","abs\xE8ncies"],["marcat","dia seleccionat","dies seleccionats"]],M=class{constructor({document:t,datasource:e,logger:s}={}){this.document=t,this.datasource=e,this.logger=s,this.root=null,this.consulta=0,this.generacio=0,this.cache=new Map,this.alumne_id=null,this.nom="",this.mes=null,this.pendent=null,this.badge=null}render(t,{alumne_id:e,nom:s=""}={}){return this.consulta+=1,this.generacio+=1,this.alumne_id=e,this.nom=s,this.mes=this.datasource.mesActual(),this.pendent=null,this.badge=null,this.cache=new Map,this.root=this.document.createElement("div"),this.root.className="sbid-powertoys-agenda",this.root.innerHTML=`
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
    `,this.titolMes=this.root.querySelector(".sbid-powertoys-agenda__mes"),this.badgeElement=this.root.querySelector(".sbid-powertoys-agenda__badge"),this.missatge=this.root.querySelector('[role="status"]'),this.errorElement=this.root.querySelector('[role="alert"]'),this.reintenta=this.root.querySelector('[data-action="reintenta"]'),this.taula=this.root.querySelector(".sbid-powertoys-agenda__calendari"),this.regio=this.root.querySelector(".sbid-powertoys-agenda__taula"),this.resum=this.root.querySelector(".sbid-powertoys-agenda__resum"),this.llegenda=this.root.querySelector(".sbid-powertoys-agenda__llegenda"),this.botoAnterior=this.root.querySelector('[data-action="anterior"]'),this.botoSeguent=this.root.querySelector('[data-action="seguent"]'),this.botoAnterior.addEventListener("click",()=>{this.canviaMes(this.datasource.mesAnterior(this.mes))}),this.botoSeguent.addEventListener("click",()=>{this.canviaMes(this.datasource.mesSeguent(this.mes))}),this.reintenta.addEventListener("click",()=>this.carregaMes(this.pendent??this.mes)),this.pintaLlegenda(),t.replaceChildren(this.root),this.carregaBadge(),this.carregaMes(this.mes)}desmunta(){this.consulta+=1,this.generacio+=1}async canviaMes(t){!t||t===this.mes||await this.carregaMes(t)}async carregaMes(t){let e=++this.consulta;this.setCarregant(!0),this.mostraError(null);try{let s=await this.obteMes(t);if(e!==this.consulta)return;this.mes=t,this.pendent=null,this.pinta(s)}catch(s){if(e!==this.consulta)return;this.pendent=t,this.logger?.error("Error en consultar l\u2019agenda de l\u2019alumne",s),this.mostraError(s??new Error("Error desconegut"))}finally{e===this.consulta&&this.setCarregant(!1)}}obteMes(t){let e=`${this.alumne_id}:${t}`,s=this.cache.get(e);return s||(s=this.datasource.consultaMes(this.alumne_id,t),this.cache.set(e,s),s.catch(()=>this.cache.delete(e))),s}carregaBadge(){if(this.badge!==null)return;let t=this.generacio;this.datasource.ultimDiaMarcat(this.alumne_id).then(e=>{t===this.generacio&&(this.badge=e,this.badgeElement?.isConnected&&(this.badgeElement.textContent=e?`\xDAltim dia marcat: ${N(e)}`:`Cap dia marcat en els darrers ${this.datasource.limitMesos} mesos`))},e=>{t===this.generacio&&(this.badge=null,this.logger?.error("Error en consultar l\u2019\xFAltim dia marcat",e),this.badgeElement?.isConnected&&(this.badgeElement.textContent="\xDAltim dia marcat: no disponible"))})}setCarregant(t){this.regio.setAttribute("aria-busy",String(t)),this.regio.classList.toggle("sbid-powertoys-agenda__carregant",t),this.missatge.textContent=t?`Carregant l\u2019agenda${this.nom?` de ${this.nom}`:" de l\u2019alumne"}\u2026`:"";for(let e of this.root.querySelectorAll(".sbid-powertoys-agenda__nav button"))e.disabled=t}mostraError(t){let e=t?.message??String(t??"Error desconegut");this.errorElement.hidden=!t,this.reintenta.hidden=!t,this.errorElement.textContent=t?`No s\u2019ha pogut consultar l\u2019agenda${this.nom?` de ${this.nom}`:""}. Comprova la connexi\xF3 i la sessi\xF3 de sBid. (${e})`:""}pinta(t){let{any:e,nomMes:s}=this.nomMesDe(this.mes),r=Number(this.mes.slice(4,6)),i=(new Date(e,r-1,1).getDay()+6)%7,o=new Date(e,r,0).getDate();this.titolMes.textContent=`${s} ${e}`,this.taula.setAttribute("aria-label",`Agenda de ${this.nom||"l\u2019alumne"} \xB7 ${s} ${e}`),this.pintaNavegacio();let n=new Map(t.dies.map(p=>[p.dia,p])),d=P(),l=Math.ceil((i+o)/7)*7,u=this.document.createElement("thead"),c=u.insertRow();for(let[p,y]of j.entries()){let b=this.document.createElement("th");b.scope="col",b.textContent=y,b.title=O[p],c.append(b)}let h=this.document.createElement("tbody"),m=null;for(let p=0;p<l;p+=1){p%7===0&&(m=h.insertRow());let y=this.document.createElement("td");if(p<i||p>=i+o)y.className="sbid-powertoys-agenda__dia sbid-powertoys-agenda__dia--fora",y.setAttribute("aria-hidden","true");else{let b=p-i+1,_=n.get(b)?.estat??"buit",f=`${this.mes.slice(0,4)}-${this.mes.slice(4,6)}-${String(b).padStart(2,"0")}`,x=new Date(e,r-1,b),v=x.getDay()===0||x.getDay()===6;y.className=["sbid-powertoys-agenda__dia",`sbid-powertoys-agenda__dia--${_}`,v?"sbid-powertoys-agenda__dia--cap-setmana":"",f===d?"sbid-powertoys-agenda__dia--avui":""].filter(Boolean).join(" "),y.textContent=String(b),y.setAttribute("aria-label",`${b} de ${s.toLowerCase()} de ${e}, ${U[_]}${f===d?", avui":""}`)}m.append(y)}this.taula.replaceChildren(u,h),this.pintaResum(t.resum)}pintaNavegacio(){let t=this.nomMesDe(this.datasource.mesAnterior(this.mes)),e=this.nomMesDe(this.datasource.mesSeguent(this.mes));this.botoAnterior.setAttribute("aria-label",`Mes anterior: ${t.nomMes} ${t.any}`),this.botoSeguent.setAttribute("aria-label",`Mes seg\xFCent: ${e.nomMes} ${e.any}`)}pintaResum(t){let e=G.map(([a,i,o])=>[t[a]??0,i,o]).filter(([a])=>a>0).map(([a,i,o])=>`${a} ${a===1?i:o}`);if(e.length){this.resum.textContent=e.join(" \xB7 ");return}let{any:s,nomMes:r}=this.nomMesDe(this.mes);this.resum.textContent=`Cap dia marcat durant ${r.toLowerCase()} de ${s}.`}pintaLlegenda(){for(let[t,e]of V){let s=this.document.createElement("li"),r=this.document.createElement("span");r.className=`sbid-powertoys-agenda__mostra sbid-powertoys-agenda__mostra--${t}`,r.setAttribute("aria-hidden","true"),s.append(r,e),this.llegenda.append(s)}}nomMesDe(t){let e=Number(t.slice(0,4)),s=Number(t.slice(4,6)),r=new Date(e,s-1,1);return{any:e,nomMes:this.capitalitzat(new Intl.DateTimeFormat("ca",{month:"long"}).format(r))}}capitalitzat(t){return t.charAt(0).toUpperCase()+t.slice(1)}};var k=class{constructor({acordsDatasource:t,quadernsDatasource:e}={}){this.acordsDatasource=t,this.quadernsDatasource=e}async llistaQuaderns(t=()=>{}){let e=await this.acordsDatasource.acordsActualsIAdjacents(),s=new Map;for(let i of e){let o=String(i.quadern_id??"").trim();if(!/^\d+$/.test(o)||/^0+$/.test(o))continue;let n=String(i.programa??"").trim()||null;(!s.has(o)||!s.get(o)&&n)&&s.set(o,n)}let r=[],a=s.size;t({carregats:0,total:a});for(let[i,o]of s)r.push(await this.quadernsDatasource.consultaQuadern(i,o)),t({carregats:r.length,total:a});return r}};var B=class{constructor({document:t,datasource:e,detallQuadern:s,agenda:r=null,logger:a}={}){this.document=t,this.datasource=e,this.detallQuadern=s,this.agenda=r,this.logger=a,this.root=null,this.container=null,this.carregant=!1,this.ordre=[],this.botons=[],this.scrollLlista=0,this.peticionsDiaMarcats=new Map}render(t){return this.detallQuadern.desmunta(),this.root||(this.root=this.document.createElement("section"),this.root.className="sbid-powertoys-dashboard",this.root.setAttribute("aria-label","Dashboard"),this.root.innerHTML=`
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
      `,this.refreshButton=this.root.querySelector("button"),this.loadingProgress=this.root.querySelector(".sbid-powertoys-dashboard__carrega"),this.progress=this.root.querySelector(".sbid-powertoys-dashboard__progres"),this.progressBar=this.progress.querySelector(".sbid-powertoys-progress__bar"),this.progressLabel=this.root.querySelector(".sbid-powertoys-dashboard__progres-label"),this.progressCount=this.root.querySelector(".sbid-powertoys-dashboard__progres-comptador"),this.status=this.root.querySelector('[role="status"]'),this.error=this.root.querySelector('[role="alert"]'),this.results=this.root.querySelector(".sbid-powertoys-dashboard__resultats"),this.refreshButton.addEventListener("click",()=>this.carrega())),this.container=t,t.replaceChildren(this.root),this.carrega()}async carrega(){if(!this.carregant){this.carregant=!0,this.refreshButton.disabled=!0,this.results.setAttribute("aria-busy","true"),this.results.replaceChildren(),this.error.textContent="",this.status.textContent="",this.iniciaProgres();try{let t=await this.datasource.llistaQuaderns(e=>this.actualitzaProgres(e));this.mostraQuaderns(t),this.status.textContent=t.length===0?"No s\u2019ha trobat cap quadern.":t.length===1?"1 quadern carregat.":`${t.length} quaderns carregats.`}catch(t){this.status.textContent="",this.error.textContent=`No s\u2019han pogut carregar els quaderns. ${t?.message||"Comprova la connexi\xF3 i la sessi\xF3 de sBid."} Pots tornar-ho a intentar amb \xABActualitza els quaderns\xBB.`,this.logger?.error("Error en carregar el Dashboard",t)}finally{this.loadingProgress.hidden=!0,this.carregant=!1,this.refreshButton.disabled=!1,this.results.setAttribute("aria-busy","false")}}}iniciaProgres(){this.loadingProgress.hidden=!1,this.progressLabel.textContent="Cercant els quaderns disponibles\u2026",this.progressCount.textContent="",this.progress.removeAttribute("aria-valuemin"),this.progress.removeAttribute("aria-valuemax"),this.progress.removeAttribute("aria-valuenow"),this.progress.setAttribute("aria-valuetext","Cercant els quaderns disponibles"),this.progressBar.classList.add("sbid-powertoys-progress__bar--striped"),this.progressBar.style.width="100%"}actualitzaProgres({carregats:t,total:e}={}){if(!Number.isInteger(e)||e<=0||!Number.isInteger(t))return;let s=Math.min(Math.max(t,0),e);this.progressLabel.textContent="Carregant els quaderns\u2026",this.progressCount.textContent=`${s} de ${e}`,this.progress.setAttribute("aria-valuemin","0"),this.progress.setAttribute("aria-valuemax",String(e)),this.progress.setAttribute("aria-valuenow",String(s)),this.progress.setAttribute("aria-valuetext",`${s} de ${e} quaderns carregats`),this.progressBar.style.width=`${100*s/e}%`}mostraQuaderns(t){this.ordre=[],this.botons=[],this.peticionsDiaMarcats=new Map;let e=new Map,s=new Intl.Collator("ca",{sensitivity:"base",numeric:!0});for(let a of t){let i=a.dades["Estat Quadern"]||"Sense estat",o=a.dades.Estudi||"Sense estudi";e.has(o)||e.set(o,new Map);let n=e.get(o);n.has(i)||n.set(i,[]),n.get(i).push(a)}let r=a=>a==="Pendent"?0:a==="Qualificat"?2:1;for(let[a,i]of[...e].sort(([o],[n])=>s.compare(o,n))){let o=this.document.createElement("section");o.className="sbid-powertoys-dashboard__study";let n=this.document.createElement("h4");n.className="sbid-powertoys-dashboard__study-title",n.textContent=a,o.append(n);for(let[d,l]of[...i].sort(([u],[c])=>r(u)-r(c)||s.compare(u,c))){let u=this.document.createElement("section");u.className="sbid-powertoys-dashboard__group";let c=this.document.createElement("h5");c.className="sbid-powertoys-dashboard__group-title",c.textContent=d;let h=this.document.createElement("div");h.className="sbid-powertoys-dashboard__taula sbid-powertoys-table-region",h.setAttribute("role","region"),h.setAttribute("aria-label",`Quaderns de ${a} \xB7 ${d}`),h.tabIndex=0;let m=this.document.createElement("table");m.className="sbid-powertoys-table",m.setAttribute("aria-label",`Quaderns de ${a} \xB7 ${d}`);let p=m.createTHead().insertRow();for(let b of["Alumne","Dates i incid\xE8ncies","Hores","Hores informades"]){let w=this.document.createElement("th");w.scope="col",w.textContent=b,p.append(w)}let y=m.createTBody();l.sort((b,w)=>s.compare(b.dades["Alumne/a"],w.dades["Alumne/a"])||s.compare(b.quadern_id,w.quadern_id));for(let b of l){let w=this.ordre.push(b)-1,_=y.insertRow(),f=this.document.createElement("button");f.type="button",f.className="sbid-powertoys-dashboard__alumne sbid-powertoys-button sbid-powertoys-button--link",f.textContent=b.dades["Alumne/a"]||"\u2014",f.setAttribute("aria-label",`${f.textContent}: veure el quadern ${b.quadern_id}`),f.addEventListener("click",()=>{this.scrollLlista=this.container.scrollTop,this.obreQuadern(w)}),this.botons.push(f);let x=_.insertCell();x.dataset.label="Alumne",x.append(f);let v=_.insertCell();v.dataset.label="Dates i incid\xE8ncies",this.mostraDatesIncidencies(v,b);let Q=_.insertCell();Q.dataset.label="Hores",this.mostraHores(Q,b);let I=_.insertCell();I.dataset.label="Hores informades",this.mostraProgres(I,b)}h.append(m),u.append(c,h),o.append(u)}this.results.append(o)}}obreQuadern(t,e="torna"){let s=this.ordre[t],r=o=>o.dades["Alumne/a"]||"\u2014",a=t>0?this.ordre[t-1]:null,i=t+1<this.ordre.length?this.ordre[t+1]:null;this.detallQuadern.render(this.container,s,()=>{this.detallQuadern.desmunta(),this.container.replaceChildren(this.root),this.botons[t]?.focus({preventScroll:!0}),this.container.scrollTop=this.scrollLlista},{textTorna:"\u2190 Torna a la llista de quaderns",navegacio:{anterior:a&&{etiqueta:r(a),onClick:()=>this.obreQuadern(t-1,"anterior")},seguent:i&&{etiqueta:r(i),onClick:()=>this.obreQuadern(t+1,"seguent")}},enfoca:e})}formatHores(t){return Number.isFinite(t)?`${new Intl.NumberFormat("ca",{maximumFractionDigits:2}).format(t)} h`:"\u2014"}mostraDatesIncidencies(t,e){let s=(e.acords??[]).filter(r=>String(r?.estat??"").trim()==="En curs").map(r=>r.dates||"\u2014");t.textContent=s.length?s.join(" \xB7 "):"\u2014"}totalHores(t){let{hores_informades:e,hores_restants_per_informar:s}=t;if(!Number.isFinite(e)||!Number.isFinite(s))return null;let r=e+s;return Number.isFinite(r)?r:null}mostraHores(t,e){let s=this.document.createElement("dl");s.className="sbid-powertoys-dashboard__hours-list";for(let[r,a]of[["Hores curriculars",e.dades["Hores curriculars de l'estada a l'empresa"]],["Exempci\xF3",e.dades.Exempci\u00F3],["Total a realitzar",this.formatHores(this.totalHores(e))],["Hores pendents de validar",this.formatHores(e.hores_restants_per_validar)]]){let i=this.document.createElement("dt");i.textContent=r;let o=this.document.createElement("dd");if(o.textContent=a??"\u2014",o.textContent.trim()===""&&(o.textContent="\u2014"),r==="Hores pendents de validar"&&Number.isFinite(e.hores_restants_per_validar)&&e.hores_restants_per_validar>40){let n=this.document.createElement("span");n.setAttribute("role","img"),n.setAttribute("aria-label","M\xE9s de 40 h pendents de validar"),n.textContent="\u26A0\uFE0F",o.append(" ",n)}s.append(i,o)}if(this.agenda&&e.alumne_id){let r=this.document.createElement("dt");r.textContent="\xDAltim dia marcat";let a=this.document.createElement("dd");a.textContent="\u2026",s.append(r,a),this.carregaUltimDiaMarcat(e.alumne_id,a)}t.append(s)}carregaUltimDiaMarcat(t,e){let s=this.peticionsDiaMarcats.get(t);s||(s=this.agenda.ultimDiaMarcat(t).then(r=>({data:r}),r=>(this.logger?.error("Error en consultar l\u2019\xFAltim dia marcat",r),{error:!0})),this.peticionsDiaMarcats.set(t,s)),s.then(r=>{e.textContent=r?.error?"\u2014":r?.data?N(r.data):`Cap dia marcat en els darrers ${this.agenda.limitMesos} mesos`}).catch(r=>{this.logger?.error("Error en mostrar l\u2019\xFAltim dia marcat",r),e.textContent="\u2014"})}mostraProgres(t,e){let{hores_informades:s,hores_restants_per_informar:r}=e,a=new Intl.NumberFormat("ca",{maximumFractionDigits:2});for(let[l,u]of[[s,"informades"],[r,"pendents d\u2019informar"]]){let c=this.document.createElement("span");c.className="sbid-powertoys-dashboard__hores",c.textContent=`${this.formatHores(l)} ${u}`,t.append(c)}if(!Number.isFinite(s)||!Number.isFinite(r)||s<0||r<0)return;let i=this.totalHores(e);if(!Number.isFinite(i)||i<=0)return;let o=this.document.createElement("div");o.className="sbid-powertoys-progress",o.setAttribute("role","progressbar"),o.setAttribute("aria-valuemin","0"),o.setAttribute("aria-valuemax",String(i)),o.setAttribute("aria-valuenow",String(s)),o.setAttribute("aria-label",`Hores informades \xB7 ${e.dades["Alumne/a"]} \xB7 Quadern ${e.quadern_id}`),o.setAttribute("aria-valuetext",`${a.format(s)} de ${a.format(i)} h informades; ${a.format(r)} h pendents`);let n=this.document.createElement("div");n.className="sbid-powertoys-progress__bar",n.style.width=`${100*s/i}%`;let d=this.document.createElement("small");d.className="sbid-powertoys-dashboard__hores",d.textContent=`${a.format(100*s/i)}%`,o.append(n),t.append(o,d)}};var T=class{constructor({logger:t,document:e,optionsBanner:s,acordsDatasource:r,quadernsDatasource:a,agendaDatasource:i,agendaCalendari:o,detallQuadern:n,llistaAcordsTest:d,dashboard:l}={}){this.logger=t,this.document=e,this.acordsDatasource=r??new E({document:e}),this.quadernsDatasource=a??new S({document:e}),this.agendaDatasource=i??new $({document:e}),this.agendaCalendari=o??new M({document:e,datasource:this.agendaDatasource,logger:t}),this.detallQuadern=n??new D({document:e,datasource:this.quadernsDatasource,agendaCalendari:this.agendaCalendari,logger:t}),this.llistaAcordsTest=d??new q({document:e,datasource:this.acordsDatasource,detallQuadern:this.detallQuadern,logger:t}),this.dashboard=l??new B({document:e,datasource:new k({acordsDatasource:this.acordsDatasource,quadernsDatasource:this.quadernsDatasource}),detallQuadern:this.detallQuadern,agenda:this.agendaDatasource,logger:t}),this.optionsBanner=s??new C({document:e,onDashboard:u=>this.dashboard.render(u),onListAgreements:u=>this.llistaAcordsTest.render(u)})}initialize(){this.optionsBanner.render(),this.logger?.info("Userscript inicialitzat",{url:this.document?.location?.href})}};var L=class{constructor({window:t,document:e,logger:s,controller:r}={}){this.window=t,this.document=e??t?.document,this.logger=s,this.controller=r??new T({logger:s,document:this.document})}isTopLevelWindow(){try{return this.window?.top===this.window}catch{return!1}}initialize(){return this.isTopLevelWindow()?(this.controller.initialize(),this.window.sBidPowerToys=this.controller,!0):(this.logger?.info("Inicialitzaci\xF3 omesa dins d\u2019un iframe"),!1)}};(function(){"use strict";let t=new A;new L({window,document,logger:t}).initialize()})();})();
