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

(()=>{var u=class{constructor({debug:t=!1}={}){this.debug=t}info(t,o){this.debug&&console.info("[sBid PowerToys]",t,o??"")}error(t,o){console.error("[sBid PowerToys]",t,o??"")}};var p=class{constructor({document:t,onListAgreements:o=()=>{}}={}){this.document=t,this.onListAgreements=o,this.content=null,this.root=null,this.overlay=null,this.openButton=null,this.agreementsButton=null,this.closeButton=null}render(){!this.document?.body||this.root||(this.root=this.document.createElement("div"),this.root.className="sbid-powertoys-options",this.root.innerHTML=`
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
          justify-content: space-between;
          gap: 8px;
        }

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
    `,this.overlay=this.document.createElement("div"),this.overlay.id="sbid-powertoys-options-overlay",this.overlay.className="sbid-powertoys-options__overlay",this.overlay.hidden=!0,this.overlay.innerHTML=`
      <main class="sbid-powertoys-options__dialog" role="dialog" aria-modal="true" aria-labelledby="sbid-powertoys-options-title">
        <header class="sbid-powertoys-options__header">
          <h2 class="sbid-powertoys-options__title" id="sbid-powertoys-options-title">sBidPowerToys</h2>
          <nav class="sbid-powertoys-options__menu" aria-label="Opcions de sBidPowerToys">
            <button class="sbid-powertoys-options__menu-button" type="button">Llista acords (test)</button>
            <button class="sbid-powertoys-options__close" type="button" aria-label="Tancar sBidPowerToys"><span aria-hidden="true">\xD7</span></button>
          </nav>
        </header>
        <div class="sbid-powertoys-options__content"></div>
      </main>
    `,this.document.body.append(this.root,this.overlay),this.openButton=this.root.querySelector(".sbid-powertoys-options__button"),this.agreementsButton=this.overlay.querySelector(".sbid-powertoys-options__menu-button"),this.closeButton=this.overlay.querySelector(".sbid-powertoys-options__close"),this.content=this.overlay.querySelector(".sbid-powertoys-options__content"),this.updateButtonAvailability(),this.openButton.addEventListener("click",()=>this.openOverlay()),this.agreementsButton.addEventListener("click",()=>this.onListAgreements(this.content)),this.closeButton.addEventListener("click",()=>this.closeOverlay()),this.overlay.addEventListener("click",t=>{t.target===this.overlay&&this.closeOverlay()}),this.document.addEventListener("keydown",t=>{t.key==="Escape"?this.closeOverlay():t.key==="Tab"&&!this.overlay.hidden&&this.keepFocusInOverlay(t)}))}openOverlay(){this.updateButtonAvailability(),!(!this.overlay||this.openButton.disabled)&&(this.overlay.hidden=!1,this.openButton.setAttribute("aria-expanded","true"),this.agreementsButton.focus())}closeOverlay(){this.overlay&&!this.overlay.hidden&&(this.overlay.hidden=!0,this.openButton.setAttribute("aria-expanded","false"),this.openButton.focus())}updateButtonAvailability(){if(!this.openButton)return;let t=!!this.document.getElementById("loginForm");this.openButton.disabled=t,t?this.openButton.title="Inicia sessi\xF3 per activar sBidPowerToys":this.openButton.removeAttribute("title")}keepFocusInOverlay(t){let o=[...this.overlay.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])')].filter(r=>r.getAttribute("aria-hidden")!=="true");if(o.length===0){t.preventDefault();return}let e=o[0],i=o.at(-1),s=this.document.activeElement;(!this.overlay.contains(s)||t.shiftKey&&s===e||!t.shiftKey&&s===i)&&(t.preventDefault(),(t.shiftKey?i:e).focus())}};var w="https://www.empresaiformacio.org/sBid/modules/GestioFuncioConveni",m=`${w}?moduleaction=show&clearBackStack=true`,h=class{constructor({document:t,timeoutMs:o=3e4}={}){this.document=t,this.timeoutMs=o,this.consultaEnCurs=null}acordsActualsIAdjacents(){return this.consultaEnCurs||(this.consultaEnCurs=this.consulta().finally(()=>{this.consultaEnCurs=null})),this.consultaEnCurs}async consulta(){if(!this.document?.body)throw new Error("Cal un document de sBid carregat per consultar acords.");let t=this.document.createElement("iframe");t.hidden=!0,t.title="Consulta interna d\u2019acords";try{await this.navega(t,()=>{t.src=m,this.document.body.append(t)});let o=this.cursosAConsultar(t.contentDocument),e=[];for(let[i,s]of o.entries()){i>0&&await this.navega(t,()=>{t.src=m}),await this.enviaCerca(t,1,s);let r=this.nombrePagines(t.contentDocument);e.push(...this.extreuAcords(t.contentDocument,s));for(let n=2;n<=r;n+=1)await this.enviaCerca(t,n),e.push(...this.extreuAcords(t.contentDocument,s))}return e}finally{t.remove()}}navega(t,o){return new Promise((e,i)=>{let s=this.document.defaultView,r=l=>{s.clearTimeout(d),t.removeEventListener("load",n),t.removeEventListener("error",a),l?i(l):e()},n=()=>{try{this.formulari(t.contentDocument),r()}catch(l){r(l)}},a=()=>r(new Error("No s\u2019ha pogut carregar la p\xE0gina d\u2019acords.")),d=s.setTimeout(()=>{r(new Error("sBid no ha respost a la cerca d\u2019acords."))},this.timeoutMs);t.addEventListener("load",n),t.addEventListener("error",a);try{o()}catch(l){r(l)}})}formulari(t){let o=t?.querySelector("form#workingForm");if(!o)throw new Error("No s\u2019ha trobat el formulari d\u2019acords. Comprova la sessi\xF3 de sBid.");return o}selectorCurs(t){let o=this.formulari(t).querySelector('select[name="curs"]');if(!o)throw new Error("No s\u2019ha trobat el selector de curs.");return o}cursosAConsultar(t){let o=this.selectorCurs(t),e=o.value;if(!/^\d+$/.test(e)||!Number.isSafeInteger(Number(e)))throw new Error("No s\u2019ha pogut determinar el curs actual dels acords.");let i=Array.from(o.options);return[Number(e),Number(e)-1,Number(e)+1].map(s=>i.find(r=>r.value===String(s))).filter(Boolean).map(s=>s.text.trim())}enviaCerca(t,o,e=null){return this.navega(t,()=>{let i=this.formulari(t.contentDocument),s=i.querySelector('[name="moduleaction"]'),r=i.querySelector("#query_page");if(!s||!r)throw new Error("El formulari d\u2019acords no cont\xE9 els camps de cerca i paginaci\xF3.");if(i.action=w,i.method="post",i.target="_self",s.value="consultaConveni",r.value=o===1?"":String(o),e!==null){let n=this.selectorCurs(t.contentDocument),a=Array.from(n.options).find(d=>d.text.trim()===e);if(!a?.value)throw new Error(`No s\u2019ha trobat el curs ${e} al formulari d\u2019acords.`);n.value=a.value,typeof t.contentWindow.canviarCurs=="function"&&t.contentWindow.canviarCurs()}t.contentWindow.HTMLFormElement.prototype.submit.call(i)})}nombrePagines(t){let o=Array.from(t.querySelectorAll("[onclick], [href]")).flatMap(s=>[s.getAttribute("onclick"),s.getAttribute("href")]),e=[t.documentElement.outerHTML,...o].join(" "),i=Array.from(e.matchAll(/novaPag\(\s*(\d+)\s*\)/g),s=>Number(s[1]));return Math.max(1,...i)}extreuAcords(t,o=""){let e=t.querySelector("tbody")?.rows??[];return Array.from(e).filter(i=>i.cells.length>=9).map(i=>{let s=Array.from(i.cells),r=s.map(l=>l.textContent.replace(/\s+/g," ").trim()),n=Array.from(s[8].querySelectorAll("*")).flatMap(l=>Array.from(l.attributes,g=>g.value)).join(" "),a=n.match(/doVeureConveni\(\s*['"]([^'"]*)['"]\s*,\s*['"]([^'"]*)['"]\s*,\s*['"]([^'"]*)['"]\s*\)/),d=n.match(/doVeureQuadern(?:VET)?\(\s*['"]([^'"]*)['"]/);return{codi:r[0],curs:o,estudi:r[1],tipus:r[2],estat:r[3],data_inici:r[4],data_fi:r[5],alumne:r[6],responsabilitat_ss:r[7],codi_provisional:a?a[2].trim():null,programa:a?a[3].trim():null,quadern_id:d?d[1].trim():null}})}};var b=class{constructor({document:t,datasource:o,logger:e}={}){this.document=t,this.datasource=o,this.logger=e,this.root=null,this.carregant=!1,this.columnes=[["codi","Codi"],["curs","Curs"],["estudi","Estudi"],["tipus","Tipus"],["estat","Estat"],["data_inici","Data d\u2019inici"],["data_fi","Data de fi"],["alumne","Alumne"],["responsabilitat_ss","Responsabilitat SS"],["codi_provisional","Codi provisional"],["programa","Programa"],["quadern_id","ID del quadern"]]}render(t){return this.root||(this.root=this.document.createElement("section"),this.root.className="sbid-powertoys-acords",this.root.setAttribute("aria-label","Llista acords (test)"),this.root.innerHTML=`
        <style>
          .sbid-powertoys-acords { color: #dcfce7; font: inherit; }
          .sbid-powertoys-acords h3 { margin: 0 0 12px; color: #f0fdf4; }
          .sbid-powertoys-acords button {
            padding: 6px 12px;
            border: 1px solid #4ade80;
            border-radius: 4px;
            background: #111827;
            color: #bbf7d0;
            font: inherit;
            cursor: pointer;
          }
          .sbid-powertoys-acords button:disabled { opacity: 0.6; cursor: wait; }
          .sbid-powertoys-acords button:focus-visible,
          .sbid-powertoys-acords__resultats:focus-visible {
            outline: 2px solid #f0fdf4;
            outline-offset: 2px;
          }
          .sbid-powertoys-acords__error { color: #fca5a5; }
          .sbid-powertoys-acords__resultats { overflow: auto; max-height: 65vh; }
          .sbid-powertoys-acords table {
            width: 100%; border-collapse: collapse; font: inherit; color: inherit;
          }
          .sbid-powertoys-acords caption { text-align: left; padding: 8px 0; }
          .sbid-powertoys-acords th, .sbid-powertoys-acords td {
            border: 1px solid #334155;
            padding: 8px 12px;
            text-align: left;
            vertical-align: top;
            min-width: 100px;
          }
          .sbid-powertoys-acords th {
            position: sticky; top: 0; background: #172033; color: #f0fdf4;
          }
        </style>
        <h3>Llista acords (test)</h3>
        <button type="button">Actualitza els acords</button>
        <p role="status" aria-live="polite"></p>
        <p class="sbid-powertoys-acords__error" role="alert"></p>
        <div class="sbid-powertoys-acords__resultats" role="region" aria-label="Resultats dels acords"></div>
      `,this.refreshButton=this.root.querySelector("button"),this.status=this.root.querySelector('[role="status"]'),this.error=this.root.querySelector('[role="alert"]'),this.results=this.root.querySelector(".sbid-powertoys-acords__resultats"),this.refreshButton.addEventListener("click",()=>this.carrega())),this.root.parentElement!==t&&t.replaceChildren(this.root),this.carrega()}async carrega(){if(!this.carregant){this.carregant=!0,this.refreshButton.disabled=!0,this.results.setAttribute("aria-busy","true"),this.results.removeAttribute("tabindex"),this.results.replaceChildren(),this.error.textContent="",this.status.textContent="Carregant els acords del curs actual i dels cursos adjacents\u2026";try{let t=await this.datasource.acordsActualsIAdjacents();t.length===0?this.status.textContent="No s\u2019ha trobat cap acord.":(this.mostraAcords(t),this.status.textContent=t.length===1?"1 acord carregat.":`${t.length} acords carregats.`)}catch(t){this.status.textContent="",this.error.textContent=`No s\u2019han pogut carregar els acords. ${t?.message||"Comprova la connexi\xF3 i la sessi\xF3 de sBid."} Pots tornar-ho a intentar amb \xABActualitza els acords\xBB.`,this.logger?.error("Error en carregar la llista d\u2019acords",t)}finally{this.carregant=!1,this.refreshButton.disabled=!1,this.results.setAttribute("aria-busy","false")}}}mostraAcords(t){let o=this.document.createElement("table");o.createCaption().textContent="Acords del curs actual i dels cursos adjacents disponibles";let e=o.createTHead().insertRow();for(let[,s]of this.columnes){let r=this.document.createElement("th");r.scope="col",r.textContent=s,e.append(r)}let i=o.createTBody();for(let s of t){let r=i.insertRow();for(let[n]of this.columnes)r.insertCell().textContent=s[n]??"\u2014"}this.results.replaceChildren(o),this.results.tabIndex=0}};var y=class{constructor({logger:t,document:o,optionsBanner:e,acordsDatasource:i,llistaAcordsTest:s}={}){this.logger=t,this.document=o,this.acordsDatasource=i??new h({document:o}),this.llistaAcordsTest=s??new b({document:o,datasource:this.acordsDatasource,logger:t}),this.optionsBanner=e??new p({document:o,onListAgreements:r=>this.llistaAcordsTest.render(r)})}initialize(){this.optionsBanner.render(),this.logger?.info("Userscript inicialitzat",{url:this.document?.location?.href})}};var f=class{constructor({window:t,document:o,logger:e,controller:i}={}){this.window=t,this.document=o??t?.document,this.logger=e,this.controller=i??new y({logger:e,document:this.document})}isTopLevelWindow(){try{return this.window?.top===this.window}catch{return!1}}initialize(){return this.isTopLevelWindow()?(this.controller.initialize(),this.window.sBidPowerToys=this.controller,!0):(this.logger?.info("Inicialitzaci\xF3 omesa dins d\u2019un iframe"),!1)}};(function(){"use strict";let t=new u;new f({window,document,logger:t}).initialize()})();})();
