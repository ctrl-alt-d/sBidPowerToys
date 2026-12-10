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

(()=>{var _=class{constructor({debug:t=!1}={}){this.debug=t}info(t,e){this.debug&&console.info("[sBid PowerToys]",t,e??"")}error(t,e){console.error("[sBid PowerToys]",t,e??"")}};var v=class{constructor({document:t,onDashboard:e=()=>{},onListAgreements:s=()=>{}}={}){this.document=t,this.onDashboard=e,this.onListAgreements=s,this.content=null,this.root=null,this.overlay=null,this.openButton=null,this.dashboardButton=null,this.agreementsButton=null,this.closeButton=null}render(){!this.document?.body||this.root||(this.root=this.document.createElement("div"),this.root.className="sbid-powertoys-options",this.root.innerHTML=`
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
    `,this.document.body.append(this.root,this.overlay),this.openButton=this.root.querySelector(".sbid-powertoys-options__button"),this.dashboardButton=this.overlay.querySelector('[data-action="dashboard"]'),this.agreementsButton=this.overlay.querySelector('[data-action="acords"]'),this.closeButton=this.overlay.querySelector(".sbid-powertoys-options__close"),this.content=this.overlay.querySelector(".sbid-powertoys-options__content"),this.updateButtonAvailability(),this.openButton.addEventListener("click",()=>this.openOverlay()),this.dashboardButton.addEventListener("click",()=>this.showDashboard()),this.agreementsButton.addEventListener("click",()=>this.showAgreements()),this.closeButton.addEventListener("click",()=>this.closeOverlay()),this.overlay.addEventListener("click",t=>{t.target===this.overlay&&this.closeOverlay()}),this.document.addEventListener("keydown",t=>{t.key==="Escape"?this.closeOverlay():t.key==="Tab"&&!this.overlay.hidden&&this.keepFocusInOverlay(t)}))}openOverlay(){this.updateButtonAvailability(),!(!this.overlay||this.openButton.disabled)&&(this.overlay.hidden=!1,this.openButton.setAttribute("aria-expanded","true"),this.showDashboard(),this.dashboardButton.focus())}showDashboard(){return this.updateNavigation("dashboard"),this.onDashboard(this.content)}showAgreements(){return this.updateNavigation("acords"),this.onListAgreements(this.content)}updateNavigation(t){let e=t==="dashboard";this.dashboardButton?.classList.toggle("sbid-powertoys-button--primary",e),this.dashboardButton?.classList.toggle("sbid-powertoys-button--outline-primary",!e),this.dashboardButton?.setAttribute("aria-pressed",String(e)),this.agreementsButton?.classList.toggle("sbid-powertoys-button--secondary",!e),this.agreementsButton?.classList.toggle("sbid-powertoys-button--outline-secondary",e),this.agreementsButton?.setAttribute("aria-pressed",String(!e))}closeOverlay(){this.overlay&&!this.overlay.hidden&&(this.overlay.hidden=!0,this.openButton.setAttribute("aria-expanded","false"),this.openButton.focus())}updateButtonAvailability(){if(!this.openButton)return;let t=!!this.document.getElementById("loginForm");this.openButton.disabled=t,t?this.openButton.title="Inicia sessi\xF3 per activar sBidPowerToys":this.openButton.removeAttribute("title")}keepFocusInOverlay(t){let e=[...this.overlay.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])')].filter(a=>a.getAttribute("aria-hidden")!=="true");if(e.length===0){t.preventDefault();return}let s=e[0],r=e.at(-1),i=this.document.activeElement;(!this.overlay.contains(i)||t.shiftKey&&i===s||!t.shiftKey&&i===r)&&(t.preventDefault(),(t.shiftKey?r:s).focus())}};var Q="https://www.empresaiformacio.org/sBid/modules/GestioFuncioConveni",L=`${Q}?moduleaction=show&clearBackStack=true`,x=class{constructor({document:t,timeoutMs:e=3e4}={}){this.document=t,this.timeoutMs=e,this.consultaEnCurs=null}acordsActualsIAdjacents(){return this.consultaEnCurs||(this.consultaEnCurs=this.consulta().finally(()=>{this.consultaEnCurs=null})),this.consultaEnCurs}async consulta(){if(!this.document?.body)throw new Error("Cal un document de sBid carregat per consultar acords.");let t=this.document.createElement("iframe");t.hidden=!0,t.title="Consulta interna d\u2019acords";try{await this.navega(t,()=>{t.src=L,this.document.body.append(t)});let e=this.cursosAConsultar(t.contentDocument),s=[];for(let[r,i]of e.entries()){r>0&&await this.navega(t,()=>{t.src=L}),await this.enviaCerca(t,1,i);let a=this.nombrePagines(t.contentDocument);s.push(...this.extreuAcords(t.contentDocument,i));for(let o=2;o<=a;o+=1)await this.enviaCerca(t,o),s.push(...this.extreuAcords(t.contentDocument,i))}return s}finally{t.remove()}}navega(t,e){return new Promise((s,r)=>{let i=this.document.defaultView,a=l=>{i.clearTimeout(d),t.removeEventListener("load",o),t.removeEventListener("error",n),l?r(l):s()},o=()=>{try{this.formulari(t.contentDocument),a()}catch(l){a(l)}},n=()=>a(new Error("No s\u2019ha pogut carregar la p\xE0gina d\u2019acords.")),d=i.setTimeout(()=>{a(new Error("sBid no ha respost a la cerca d\u2019acords."))},this.timeoutMs);t.addEventListener("load",o),t.addEventListener("error",n);try{e()}catch(l){a(l)}})}formulari(t){let e=t?.querySelector("form#workingForm");if(!e)throw new Error("No s\u2019ha trobat el formulari d\u2019acords. Comprova la sessi\xF3 de sBid.");return e}selectorCurs(t){let e=this.formulari(t).querySelector('select[name="curs"]');if(!e)throw new Error("No s\u2019ha trobat el selector de curs.");return e}cursosAConsultar(t){let e=this.selectorCurs(t),s=e.value;if(!/^\d+$/.test(s)||!Number.isSafeInteger(Number(s)))throw new Error("No s\u2019ha pogut determinar el curs actual dels acords.");let r=Array.from(e.options);return[Number(s),Number(s)-1,Number(s)+1].map(i=>r.find(a=>a.value===String(i))).filter(Boolean).map(i=>i.text.trim())}enviaCerca(t,e,s=null){return this.navega(t,()=>{let r=this.formulari(t.contentDocument),i=r.querySelector('[name="moduleaction"]'),a=r.querySelector("#query_page");if(!i||!a)throw new Error("El formulari d\u2019acords no cont\xE9 els camps de cerca i paginaci\xF3.");if(r.action=Q,r.method="post",r.target="_self",i.value="consultaConveni",a.value=e===1?"":String(e),s!==null){let o=this.selectorCurs(t.contentDocument),n=Array.from(o.options).find(d=>d.text.trim()===s);if(!n?.value)throw new Error(`No s\u2019ha trobat el curs ${s} al formulari d\u2019acords.`);o.value=n.value,typeof t.contentWindow.canviarCurs=="function"&&t.contentWindow.canviarCurs()}t.contentWindow.HTMLFormElement.prototype.submit.call(r)})}nombrePagines(t){let e=Array.from(t.querySelectorAll("[onclick], [href]")).flatMap(i=>[i.getAttribute("onclick"),i.getAttribute("href")]),s=[t.documentElement.outerHTML,...e].join(" "),r=Array.from(s.matchAll(/novaPag\(\s*(\d+)\s*\)/g),i=>Number(i[1]));return Math.max(1,...r)}extreuAcords(t,e=""){let s=t.querySelector("tbody")?.rows??[];return Array.from(s).filter(r=>r.cells.length>=9).map(r=>{let i=Array.from(r.cells),a=i.map(l=>l.textContent.replace(/\s+/g," ").trim()),o=Array.from(i[8].querySelectorAll("*")).flatMap(l=>Array.from(l.attributes,u=>u.value)).join(" "),n=o.match(/doVeureConveni\(\s*['"]([^'"]*)['"]\s*,\s*['"]([^'"]*)['"]\s*,\s*['"]([^'"]*)['"]\s*\)/),d=o.match(/doVeureQuadern(?:VET)?\(\s*['"]([^'"]*)['"]/);return{codi:a[0],curs:e,estudi:a[1],tipus:a[2],estat:a[3],data_inici:a[4],data_fi:a[5],alumne:a[6],responsabilitat_ss:a[7],codi_provisional:n?n[2].trim():null,programa:n?n[3].trim():null,quadern_id:d?d[1].trim():null}})}};var A=class{constructor({document:t,datasource:e,detallQuadern:s,logger:r}={}){this.document=t,this.datasource=e,this.detallQuadern=s,this.logger=r,this.root=null,this.carregant=!1,this.columnes=[["codi","Codi"],["curs","Curs"],["estudi","Estudi"],["tipus","Tipus"],["estat","Estat"],["data_inici","Data d\u2019inici"],["data_fi","Data de fi"],["alumne","Alumne"],["responsabilitat_ss","Responsabilitat SS"],["codi_provisional","Codi provisional"],["programa","Programa"],["quadern_id","ID del quadern"]]}render(t){return this.detallQuadern?.desmunta(),this.root||(this.root=this.document.createElement("section"),this.root.className="sbid-powertoys-acords",this.root.setAttribute("aria-label","Llista d\u2019acords"),this.root.innerHTML=`
        <h3>Acords</h3>
        <p class="sbid-powertoys-acords__intro">Clica l\u2019ID del quadern per consultar-ne les dades.</p>
        <button class="sbid-powertoys-button sbid-powertoys-button--primary" type="button">Actualitza els acords</button>
        <p class="sbid-powertoys-status" role="status" aria-live="polite"></p>
        <p class="sbid-powertoys-acords__error sbid-powertoys-error" role="alert"></p>
        <div class="sbid-powertoys-acords__resultats sbid-powertoys-table-region" role="region" aria-label="Resultats dels acords"></div>
      `,this.refreshButton=this.root.querySelector("button"),this.status=this.root.querySelector('[role="status"]'),this.error=this.root.querySelector('[role="alert"]'),this.results=this.root.querySelector(".sbid-powertoys-acords__resultats"),this.refreshButton.addEventListener("click",()=>this.carrega())),this.root.parentElement!==t&&t.replaceChildren(this.root),this.carrega()}async carrega(){if(!this.carregant){this.carregant=!0,this.refreshButton.disabled=!0,this.results.setAttribute("aria-busy","true"),this.results.removeAttribute("tabindex"),this.results.replaceChildren(),this.error.textContent="",this.status.textContent="Carregant els acords del curs actual i dels cursos adjacents\u2026";try{let t=await this.datasource.acordsActualsIAdjacents();t.length===0?this.status.textContent="No s\u2019ha trobat cap acord.":(this.mostraAcords(t),this.status.textContent=t.length===1?"1 acord carregat.":`${t.length} acords carregats.`)}catch(t){this.status.textContent="",this.error.textContent=`No s\u2019han pogut carregar els acords. ${t?.message||"Comprova la connexi\xF3 i la sessi\xF3 de sBid."} Pots tornar-ho a intentar amb \xABActualitza els acords\xBB.`,this.logger?.error("Error en carregar la llista d\u2019acords",t)}finally{this.carregant=!1,this.refreshButton.disabled=!1,this.results.setAttribute("aria-busy","false")}}}mostraAcords(t){let e=this.document.createElement("table");e.className="sbid-powertoys-table";let s=e.createCaption();s.className="sbid-powertoys-table__caption",s.textContent="Acords del curs actual i dels cursos adjacents disponibles";let r=e.createTHead().insertRow();for(let[,a]of this.columnes){let o=this.document.createElement("th");o.scope="col",o.textContent=a,r.append(o)}let i=e.createTBody();for(let a of t){let o=i.insertRow();for(let[n]of this.columnes){let d=o.insertCell();if(d.textContent=a[n]??"\u2014",n==="quadern_id"&&this.detallQuadern){let l=String(a.quadern_id??"").trim();if(/^\d+$/.test(l)&&!/^0+$/.test(l)){let u=this.document.createElement("button");u.type="button",u.className="sbid-powertoys-acords__quadern sbid-powertoys-button sbid-powertoys-button--link",u.textContent=l,u.setAttribute("aria-label",`Veure el quadern ${l}`),u.addEventListener("click",()=>{let c=this.root.parentElement;this.detallQuadern.render(c,a,()=>{this.detallQuadern.desmunta(),c.replaceChildren(this.root),u.focus()})}),d.replaceChildren(u)}else d.title="Aquest acord no t\xE9 cap quadern disponible."}}}this.results.replaceChildren(e),this.results.tabIndex=0}};var I="https://www.empresaiformacio.org/sBid/modules/QuadernManagement",q=class{constructor({document:t,fetch:e=t?.defaultView?.fetch?.bind(t.defaultView),timeoutMs:s=3e4}={}){this.document=t,this.fetch=e,this.timeoutMs=s}async consultaQuadern(t,e=null){t=this.identificador(t,"quadern_id"),e=e===null?this.programaDelQuadern(t):this.identificador(e,"programa");let s=this.document?.defaultView;if(!s||typeof this.fetch!="function")throw new Error("Cal un document de sBid carregat i fetch per consultar un quadern.");let r=new URL(I);r.searchParams.set("moduleaction","showQuadern"),r.searchParams.set("quadernId",t),e!==null&&r.searchParams.set("newSystem",e);let i=new s.AbortController,a=s.setTimeout(()=>i.abort(),this.timeoutMs);try{let o=await this.fetch(r.href,{credentials:"same-origin",signal:i.signal});if(!o.ok)throw new Error(`sBid ha retornat HTTP ${o.status} en consultar el quadern.`);let n=await o.text(),d=new s.DOMParser().parseFromString(n,"text/html");try{return this.extreuQuadern(d,t,e)}catch(l){throw e!==null?l:new Error(`${l.message} Si cal el programa, indica'l com a segon argument (newSystem, no el curs).`,{cause:l})}}catch(o){throw i.signal.aborted?new Error(`sBid no ha respost a la consulta del quadern ${t}.`,{cause:o}):new Error(`No s'ha pogut consultar quadernId=${t}: ${o.message}`,{cause:o})}finally{s.clearTimeout(a)}}identificador(t,e){if(typeof t=="number"&&!Number.isSafeInteger(t))throw new Error(`${e} ha de ser un enter positiu segur o una cadena de d\xEDgits.`);let s=String(t).trim();if(!/^\d+$/.test(s)||/^0+$/.test(s))throw new Error(`${e} ha de ser un enter positiu.`);return s}programaDelQuadern(t){let e=this.document?.querySelectorAll("[onclick], [href], script")??[];for(let s of e){let r=[s.getAttribute("onclick"),s.getAttribute("href")];s.tagName==="SCRIPT"&&r.push(s.textContent);for(let i of r)for(let a of(i??"").matchAll(/\bdoVeureQuadern\(\s*['"](\d+)['"]\s*,\s*['"](\d+)['"]/g))if(a[1]===t)return this.identificador(a[2],"programa")}return null}text(t){return t?t.nodeType===3?t.textContent.replace(/\s+/g," ").trim():[1,9,11].includes(t.nodeType)?Array.from(t.childNodes,e=>this.text(e)).join(" ").replace(/\s+/g," ").trim():"":""}camps(t){let e=[];for(let s of t?.querySelectorAll("label")??[]){let r=s.nextElementSibling,a=(r?.matches(".form-control-static, .form-control-plaintext")?r:r?.querySelector(".form-control-static, .form-control-plaintext"))??r;a&&e.push([this.text(s).replace(/:+$/,""),this.text(a)])}return Object.fromEntries(e)}hores(t){let e=/^([+-]?\d+(?:[.,]\d+)?)\s*(?:h\s*(\d+)\s*min)?\s*h?$/i.exec((t??"").trim());if(!e)return null;let s=Number(e[1].replace(",","."));return Number.isFinite(s)?s+(e[2]===void 0?0:Number(e[2])/60):null}comptadorsHores(t){let e=new Map(Array.from(t?.querySelectorAll("label")??[],s=>[this.text(s).replace(/:+$/,"").trim(),this.text(s.nextElementSibling)]));return Object.fromEntries([["hores_informades","Hores informades"],["hores_validades","Hores validades"],["hores_restants_per_informar","Hores restants per informar"],["hores_restants_per_validar","Hores restants per validar"]].map(([s,r])=>[s,this.hores(e.get(r))]))}extreuQuadern(t,e,s=null){e=this.identificador(e,"quadern_id");let r=Array.from(t.querySelectorAll("script")).flatMap(c=>Array.from(c.textContent.matchAll(/\bvar\s+quadern\s*=\s*(\d+)\s*;/g),h=>h[1])),i=t.cloneNode(!0);i.querySelectorAll("script, style, noscript, .modal").forEach(c=>c.remove());let a=i.querySelector('form#workingForm[action*="QuadernManagement"]');if(!a){let c=[...new Set(Array.from(i.querySelectorAll(".alert-danger"),p=>this.text(p)).filter(Boolean))],h=c.length?`sBid ha retornat: ${c.join("; ")}`:"No s'ha rebut la fitxa del quadern.";throw new Error(`${h} S'ha consultat quadernId=${e}. Cal l'ID intern del quadern (columna QUADERN de llista acords), no el codi de l'acord (columna CODI). Comprova tamb\xE9 la sessi\xF3 de sBid.`)}if(r.some(c=>c!==e))throw new Error("La resposta correspon a un altre quadern.");let o=i.querySelector('input[name="cod_alumne_pk"]')?.getAttribute("value")??null,n=new Map(Array.from(i.querySelectorAll(".tab-pane"),c=>[c.id,c]));a.querySelectorAll(".tab-pane").forEach(c=>c.remove());let d=this.camps(a);if(!["Estat Quadern","Alumne/a","Estudi"].every(c=>d[c]))throw new Error("La resposta no cont\xE9 les dades principals del quadern.");let l=[],u="";for(let c of n.get("conveniTab")?.querySelectorAll(".label-info, tr")??[]){if(c.matches(".label-info")&&/^\d{4}\/\d{4}$/.test(this.text(c))&&(u=this.text(c)),c.tagName!=="TR")continue;let h=Object.fromEntries(Array.from(c.cells).filter(y=>y.tagName==="TD").map(y=>[y.getAttribute("data-title"),y]));if(!["DOCUMENT","DATES","ESTAT","REALS/ESTIMADES"].every(y=>h[y]))continue;let p=this.text(h["REALS/ESTIMADES"]).split("/");l.push({curs:u,document:this.text(h.DOCUMENT.querySelector("a")??h.DOCUMENT),dates:this.text(h.DATES),estat:this.text(h.ESTAT),dades_reals:p.length<=2?this.hores(p[0]):null,dades_estimades:p.length===2?this.hores(p[1]):null,accions:Array.from(h.ACCIONS?.querySelectorAll("button, a")??[],y=>this.text(y)).filter(Boolean)})}return{quadern_id:e,programa:s,alumne_id:o,dades:d,acords:l,...this.comptadorsHores(n.get("conveniTab")),qualificacio:this.camps(n.get("qualificacioTab")),resolucions:this.text(n.get("resolucioTab")),reconeixements:this.text(n.get("reconocimientoTab"))}}};var C=class{constructor({document:t,datasource:e,logger:s}={}){this.document=t,this.datasource=e,this.logger=s,this.root=null,this.consulta=0}render(t,e,s,{textTorna:r="\u2190 Torna a la llista d\u2019acords",navegacio:i=null,enfoca:a="torna"}={}){this.desmunta(),this.acord=e,this.root=this.document.createElement("section"),this.root.className="sbid-powertoys-quadern",this.root.setAttribute("aria-label","Detall del quadern"),this.root.innerHTML=`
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
    `,this.root.querySelector("h3").textContent=`Quadern ${e.quadern_id}${e.codi?` \xB7 Acord ${e.codi}`:""}`,this.status=this.root.querySelector('[role="status"]'),this.error=this.root.querySelector('[role="alert"]'),this.content=this.root.querySelector(".sbid-powertoys-quadern__contingut"),this.retry=this.root.querySelector('[data-action="reintenta"]'),this.retry.addEventListener("click",()=>this.carrega());let o=this.root.querySelector('[data-action="torna"]');o.textContent=r,o.addEventListener("click",s);let n=this.root.querySelector(".sbid-powertoys-quadern__navegacio");for(let[l,u,c]of[["anterior","\u2190 ",""],["seguent",""," \u2192"]]){let h=i?.[l];if(!h)continue;let p=n.querySelector(`[data-action="${l}"]`);p.hidden=!1,p.textContent=`${u}${h.etiqueta}${c}`,p.setAttribute("aria-label",`${l==="anterior"?"Alumne anterior":"Alumne seg\xFCent"}: ${p.textContent}`),p.addEventListener("click",h.onClick),n.hidden=!1}return t.replaceChildren(this.root),(this.root.querySelector(`[data-action="${a}"]:not([hidden])`)??o).focus(),this.carrega()}desmunta(){this.consulta+=1,this.carregant=!1,this.root?.remove(),this.root=null}async carrega(){if(!this.root||this.carregant)return;let t=++this.consulta;this.carregant=!0,this.content.replaceChildren(),this.content.setAttribute("aria-busy","true"),this.error.textContent="",this.document.activeElement===this.retry&&this.root.querySelector('[data-action="torna"]').focus(),this.retry.hidden=!0,this.retry.disabled=!0,this.status.textContent="Carregant les dades del quadern\u2026";try{let e=String(this.acord.programa??"").trim()||null,s=await this.datasource.consultaQuadern(this.acord.quadern_id,e);if(t!==this.consulta)return;this.mostraQuadern(s),this.status.textContent="Quadern carregat."}catch(e){if(t!==this.consulta)return;this.status.textContent="",this.error.textContent=`No s\u2019han pogut carregar les dades del quadern. ${e?.message||"Comprova la connexi\xF3 i la sessi\xF3 de sBid."}`,this.retry.hidden=!1,this.retry.disabled=!1,this.logger?.error("Error en carregar el quadern",e)}finally{t===this.consulta&&(this.carregant=!1,this.content.setAttribute("aria-busy","false"))}}mostraQuadern(t){this.mostraCamps("Dades del quadern",t.dades),this.mostraProgres(t);let e=this.document.createElement("h4");if(e.className="sbid-powertoys-quadern__heading",e.textContent="Acords del quadern",this.content.append(e),t.acords.length){let s=this.document.createElement("div");s.className="sbid-powertoys-quadern__taula sbid-powertoys-table-region",s.setAttribute("role","region"),s.setAttribute("aria-label","Acords de tots els cursos del quadern"),s.tabIndex=0;let r=this.document.createElement("table");r.className="sbid-powertoys-table";let i=r.createCaption();i.className="sbid-powertoys-table__caption",i.textContent=`${t.acords.length} acords \xB7 Tots els cursos disponibles`;let a=[["curs","Curs"],["document","Document"],["dates","Dates i incid\xE8ncies"],["estat","Estat"],["dades_reals","Hores reals"],["dades_estimades","Hores estimades"],["accions","Accions disponibles a sBid"]],o=r.createTHead().insertRow();for(let[,d]of a){let l=this.document.createElement("th");l.scope="col",l.textContent=d,o.append(l)}let n=r.createTBody();for(let d of t.acords){let l=n.insertRow(),u=String(d?.estat??"").trim();u==="En curs"&&l.classList.add("sbid-powertoys-quadern__acord--en-curs"),u==="Anul\xB7lat"&&l.classList.add("sbid-powertoys-quadern__acord--anullat");for(let[c]of a){if(c==="dades_reals"||c==="dades_estimades"){l.insertCell().textContent=Number.isFinite(d[c])?`${new Intl.NumberFormat("ca",{maximumFractionDigits:2}).format(d[c])} h`:"\u2014";continue}l.insertCell().textContent=(c==="accions"?d.accions.join(" \xB7 "):d[c])||"\u2014"}}s.append(r),this.content.append(s)}else{let s=this.document.createElement("p");s.textContent="Aquest quadern no cont\xE9 cap acord.",this.content.append(s)}this.mostraCamps("Qualificaci\xF3",t.qualificacio);for(let[s,r]of[["resolucions","Resolucions"],["reconeixements","Reconeixements"]]){if(!t[s])continue;let i=this.document.createElement("h4");i.className="sbid-powertoys-quadern__heading",i.textContent=r;let a=this.document.createElement("p");a.className="sbid-powertoys-quadern__text",a.textContent=t[s],this.content.append(i,a)}}formatHores(t){return Number.isFinite(t)?`${new Intl.NumberFormat("ca",{maximumFractionDigits:2}).format(t)} h`:"\u2014"}totalHores(t){let{hores_informades:e,hores_restants_per_informar:s}=t;if(!Number.isFinite(e)||!Number.isFinite(s))return null;let r=e+s;return Number.isFinite(r)?r:null}mostraProgres(t){let e=this.document.createElement("section");e.className="sbid-powertoys-quadern__progres";let s=this.document.createElement("h4");s.className="sbid-powertoys-quadern__heading",s.textContent="Hores informades";let{hores_informades:r,hores_restants_per_informar:i}=t,a=new Intl.NumberFormat("ca",{maximumFractionDigits:2});for(let[o,n]of[[r,"informades"],[i,"pendents d\u2019informar"]]){let d=this.document.createElement("span");d.className="sbid-powertoys-quadern__hores",d.textContent=`${this.formatHores(o)} ${n}`,e.append(d)}if(Number.isFinite(r)&&Number.isFinite(i)&&r>=0&&i>=0){let o=this.totalHores(t);if(Number.isFinite(o)&&o>0){let n=this.document.createElement("div");n.className="sbid-powertoys-progress",n.setAttribute("role","progressbar"),n.setAttribute("aria-valuemin","0"),n.setAttribute("aria-valuemax",String(o)),n.setAttribute("aria-valuenow",String(r)),n.setAttribute("aria-label",`Hores informades \xB7 ${t.dades["Alumne/a"]} \xB7 Quadern ${t.quadern_id}`),n.setAttribute("aria-valuetext",`${a.format(r)} de ${a.format(o)} h informades; ${a.format(i)} h pendents`);let d=this.document.createElement("div");d.className="sbid-powertoys-progress__bar",d.style.width=`${100*r/o}%`;let l=this.document.createElement("small");l.className="sbid-powertoys-quadern__hores",l.textContent=`${a.format(100*r/o)}%`,n.append(d),e.append(n,l)}}e.prepend(s),this.content.append(e)}mostraCamps(t,e){if(!Object.keys(e).length)return;let s=this.document.createElement("h4");s.className="sbid-powertoys-quadern__heading",s.textContent=t;let r=this.document.createElement("dl");r.className="sbid-powertoys-quadern__fields";for(let[i,a]of Object.entries(e)){let o=this.document.createElement("div");o.className="sbid-powertoys-quadern__field";let n=this.document.createElement("dt");n.className="sbid-powertoys-quadern__field-label",n.textContent=i;let d=this.document.createElement("dd");d.className="sbid-powertoys-quadern__field-value",d.textContent=a||"\u2014",o.append(n,d),r.append(o)}this.content.append(s,r)}};var E=class{constructor({acordsDatasource:t,quadernsDatasource:e}={}){this.acordsDatasource=t,this.quadernsDatasource=e}async llistaQuaderns(t=()=>{}){let e=await this.acordsDatasource.acordsActualsIAdjacents(),s=new Map;for(let a of e){let o=String(a.quadern_id??"").trim();if(!/^\d+$/.test(o)||/^0+$/.test(o))continue;let n=String(a.programa??"").trim()||null;(!s.has(o)||!s.get(o)&&n)&&s.set(o,n)}let r=[],i=s.size;t({carregats:0,total:i});for(let[a,o]of s)r.push(await this.quadernsDatasource.consultaQuadern(a,o)),t({carregats:r.length,total:i});return r}};var S=class{constructor({document:t,datasource:e,detallQuadern:s,logger:r}={}){this.document=t,this.datasource=e,this.detallQuadern=s,this.logger=r,this.root=null,this.container=null,this.carregant=!1,this.ordre=[],this.botons=[],this.scrollLlista=0}render(t){return this.detallQuadern.desmunta(),this.root||(this.root=this.document.createElement("section"),this.root.className="sbid-powertoys-dashboard",this.root.setAttribute("aria-label","Dashboard"),this.root.innerHTML=`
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
      `,this.refreshButton=this.root.querySelector("button"),this.loadingProgress=this.root.querySelector(".sbid-powertoys-dashboard__carrega"),this.progress=this.root.querySelector(".sbid-powertoys-dashboard__progres"),this.progressBar=this.progress.querySelector(".sbid-powertoys-progress__bar"),this.progressLabel=this.root.querySelector(".sbid-powertoys-dashboard__progres-label"),this.progressCount=this.root.querySelector(".sbid-powertoys-dashboard__progres-comptador"),this.status=this.root.querySelector('[role="status"]'),this.error=this.root.querySelector('[role="alert"]'),this.results=this.root.querySelector(".sbid-powertoys-dashboard__resultats"),this.refreshButton.addEventListener("click",()=>this.carrega())),this.container=t,t.replaceChildren(this.root),this.carrega()}async carrega(){if(!this.carregant){this.carregant=!0,this.refreshButton.disabled=!0,this.results.setAttribute("aria-busy","true"),this.results.replaceChildren(),this.error.textContent="",this.status.textContent="",this.iniciaProgres();try{let t=await this.datasource.llistaQuaderns(e=>this.actualitzaProgres(e));this.mostraQuaderns(t),this.status.textContent=t.length===0?"No s\u2019ha trobat cap quadern.":t.length===1?"1 quadern carregat.":`${t.length} quaderns carregats.`}catch(t){this.status.textContent="",this.error.textContent=`No s\u2019han pogut carregar els quaderns. ${t?.message||"Comprova la connexi\xF3 i la sessi\xF3 de sBid."} Pots tornar-ho a intentar amb \xABActualitza els quaderns\xBB.`,this.logger?.error("Error en carregar el Dashboard",t)}finally{this.loadingProgress.hidden=!0,this.carregant=!1,this.refreshButton.disabled=!1,this.results.setAttribute("aria-busy","false")}}}iniciaProgres(){this.loadingProgress.hidden=!1,this.progressLabel.textContent="Cercant els quaderns disponibles\u2026",this.progressCount.textContent="",this.progress.removeAttribute("aria-valuemin"),this.progress.removeAttribute("aria-valuemax"),this.progress.removeAttribute("aria-valuenow"),this.progress.setAttribute("aria-valuetext","Cercant els quaderns disponibles"),this.progressBar.classList.add("sbid-powertoys-progress__bar--striped"),this.progressBar.style.width="100%"}actualitzaProgres({carregats:t,total:e}={}){if(!Number.isInteger(e)||e<=0||!Number.isInteger(t))return;let s=Math.min(Math.max(t,0),e);this.progressLabel.textContent="Carregant els quaderns\u2026",this.progressCount.textContent=`${s} de ${e}`,this.progress.setAttribute("aria-valuemin","0"),this.progress.setAttribute("aria-valuemax",String(e)),this.progress.setAttribute("aria-valuenow",String(s)),this.progress.setAttribute("aria-valuetext",`${s} de ${e} quaderns carregats`),this.progressBar.style.width=`${100*s/e}%`}mostraQuaderns(t){this.ordre=[],this.botons=[];let e=new Map,s=new Intl.Collator("ca",{sensitivity:"base",numeric:!0});for(let i of t){let a=i.dades["Estat Quadern"]||"Sense estat",o=i.dades.Estudi||"Sense estudi";e.has(o)||e.set(o,new Map);let n=e.get(o);n.has(a)||n.set(a,[]),n.get(a).push(i)}let r=i=>i==="Pendent"?0:i==="Qualificat"?2:1;for(let[i,a]of[...e].sort(([o],[n])=>s.compare(o,n))){let o=this.document.createElement("section");o.className="sbid-powertoys-dashboard__study";let n=this.document.createElement("h4");n.className="sbid-powertoys-dashboard__study-title",n.textContent=i,o.append(n);for(let[d,l]of[...a].sort(([u],[c])=>r(u)-r(c)||s.compare(u,c))){let u=this.document.createElement("section");u.className="sbid-powertoys-dashboard__group";let c=this.document.createElement("h5");c.className="sbid-powertoys-dashboard__group-title",c.textContent=d;let h=this.document.createElement("div");h.className="sbid-powertoys-dashboard__taula sbid-powertoys-table-region",h.setAttribute("role","region"),h.setAttribute("aria-label",`Quaderns de ${i} \xB7 ${d}`),h.tabIndex=0;let p=this.document.createElement("table");p.className="sbid-powertoys-table",p.setAttribute("aria-label",`Quaderns de ${i} \xB7 ${d}`);let y=p.createTHead().insertRow();for(let b of["Alumne","Dates i incid\xE8ncies","Hores","Hores informades"]){let f=this.document.createElement("th");f.scope="col",f.textContent=b,y.append(f)}let H=p.createTBody();l.sort((b,f)=>s.compare(b.dades["Alumne/a"],f.dades["Alumne/a"])||s.compare(b.quadern_id,f.quadern_id));for(let b of l){let f=this.ordre.push(b)-1,w=H.insertRow(),g=this.document.createElement("button");g.type="button",g.className="sbid-powertoys-dashboard__alumne sbid-powertoys-button sbid-powertoys-button--link",g.textContent=b.dades["Alumne/a"]||"\u2014",g.setAttribute("aria-label",`${g.textContent}: veure el quadern ${b.quadern_id}`),g.addEventListener("click",()=>{this.scrollLlista=this.container.scrollTop,this.obreQuadern(f)}),this.botons.push(g);let $=w.insertCell();$.dataset.label="Alumne",$.append(g);let k=w.insertCell();k.dataset.label="Dates i incid\xE8ncies",this.mostraDatesIncidencies(k,b);let T=w.insertCell();T.dataset.label="Hores",this.mostraHores(T,b);let D=w.insertCell();D.dataset.label="Hores informades",this.mostraProgres(D,b)}h.append(p),u.append(c,h),o.append(u)}this.results.append(o)}}obreQuadern(t,e="torna"){let s=this.ordre[t],r=o=>o.dades["Alumne/a"]||"\u2014",i=t>0?this.ordre[t-1]:null,a=t+1<this.ordre.length?this.ordre[t+1]:null;this.detallQuadern.render(this.container,s,()=>{this.detallQuadern.desmunta(),this.container.replaceChildren(this.root),this.botons[t]?.focus({preventScroll:!0}),this.container.scrollTop=this.scrollLlista},{textTorna:"\u2190 Torna a la llista de quaderns",navegacio:{anterior:i&&{etiqueta:r(i),onClick:()=>this.obreQuadern(t-1,"anterior")},seguent:a&&{etiqueta:r(a),onClick:()=>this.obreQuadern(t+1,"seguent")}},enfoca:e})}formatHores(t){return Number.isFinite(t)?`${new Intl.NumberFormat("ca",{maximumFractionDigits:2}).format(t)} h`:"\u2014"}mostraDatesIncidencies(t,e){let s=(e.acords??[]).filter(r=>String(r?.estat??"").trim()==="En curs").map(r=>r.dates||"\u2014");t.textContent=s.length?s.join(" \xB7 "):"\u2014"}totalHores(t){let{hores_informades:e,hores_restants_per_informar:s}=t;if(!Number.isFinite(e)||!Number.isFinite(s))return null;let r=e+s;return Number.isFinite(r)?r:null}mostraHores(t,e){let s=this.document.createElement("dl");s.className="sbid-powertoys-dashboard__hours-list";for(let[r,i]of[["Hores curriculars",e.dades["Hores curriculars de l'estada a l'empresa"]],["Exempci\xF3",e.dades.Exempci\u00F3],["Total a realitzar",this.formatHores(this.totalHores(e))],["Hores pendents de validar",this.formatHores(e.hores_restants_per_validar)]]){let a=this.document.createElement("dt");a.textContent=r;let o=this.document.createElement("dd");if(o.textContent=i??"\u2014",o.textContent.trim()===""&&(o.textContent="\u2014"),r==="Hores pendents de validar"&&Number.isFinite(e.hores_restants_per_validar)&&e.hores_restants_per_validar>40){let n=this.document.createElement("span");n.setAttribute("role","img"),n.setAttribute("aria-label","M\xE9s de 40 h pendents de validar"),n.textContent="\u26A0\uFE0F",o.append(" ",n)}s.append(a,o)}t.append(s)}mostraProgres(t,e){let{hores_informades:s,hores_restants_per_informar:r}=e,i=new Intl.NumberFormat("ca",{maximumFractionDigits:2});for(let[l,u]of[[s,"informades"],[r,"pendents d\u2019informar"]]){let c=this.document.createElement("span");c.className="sbid-powertoys-dashboard__hores",c.textContent=`${this.formatHores(l)} ${u}`,t.append(c)}if(!Number.isFinite(s)||!Number.isFinite(r)||s<0||r<0)return;let a=this.totalHores(e);if(!Number.isFinite(a)||a<=0)return;let o=this.document.createElement("div");o.className="sbid-powertoys-progress",o.setAttribute("role","progressbar"),o.setAttribute("aria-valuemin","0"),o.setAttribute("aria-valuemax",String(a)),o.setAttribute("aria-valuenow",String(s)),o.setAttribute("aria-label",`Hores informades \xB7 ${e.dades["Alumne/a"]} \xB7 Quadern ${e.quadern_id}`),o.setAttribute("aria-valuetext",`${i.format(s)} de ${i.format(a)} h informades; ${i.format(r)} h pendents`);let n=this.document.createElement("div");n.className="sbid-powertoys-progress__bar",n.style.width=`${100*s/a}%`;let d=this.document.createElement("small");d.className="sbid-powertoys-dashboard__hores",d.textContent=`${i.format(100*s/a)}%`,o.append(n),t.append(o,d)}};var N=class{constructor({logger:t,document:e,optionsBanner:s,acordsDatasource:r,quadernsDatasource:i,detallQuadern:a,llistaAcordsTest:o,dashboard:n}={}){this.logger=t,this.document=e,this.acordsDatasource=r??new x({document:e}),this.quadernsDatasource=i??new q({document:e}),this.detallQuadern=a??new C({document:e,datasource:this.quadernsDatasource,logger:t}),this.llistaAcordsTest=o??new A({document:e,datasource:this.acordsDatasource,detallQuadern:this.detallQuadern,logger:t}),this.dashboard=n??new S({document:e,datasource:new E({acordsDatasource:this.acordsDatasource,quadernsDatasource:this.quadernsDatasource}),detallQuadern:this.detallQuadern,logger:t}),this.optionsBanner=s??new v({document:e,onDashboard:d=>this.dashboard.render(d),onListAgreements:d=>this.llistaAcordsTest.render(d)})}initialize(){this.optionsBanner.render(),this.logger?.info("Userscript inicialitzat",{url:this.document?.location?.href})}};var B=class{constructor({window:t,document:e,logger:s,controller:r}={}){this.window=t,this.document=e??t?.document,this.logger=s,this.controller=r??new N({logger:s,document:this.document})}isTopLevelWindow(){try{return this.window?.top===this.window}catch{return!1}}initialize(){return this.isTopLevelWindow()?(this.controller.initialize(),this.window.sBidPowerToys=this.controller,!0):(this.logger?.info("Inicialitzaci\xF3 omesa dins d\u2019un iframe"),!1)}};(function(){"use strict";let t=new _;new B({window,document,logger:t}).initialize()})();})();
