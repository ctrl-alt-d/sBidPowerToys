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

(()=>{var x=class{constructor({debug:t=!1}={}){this.debug=t}info(t,e){this.debug&&console.info("[sBid PowerToys]",t,e??"")}error(t,e){console.error("[sBid PowerToys]",t,e??"")}};var _=class{constructor({document:t,onDashboard:e=()=>{},onListAgreements:o=()=>{}}={}){this.document=t,this.onDashboard=e,this.onListAgreements=o,this.content=null,this.root=null,this.overlay=null,this.openButton=null,this.dashboardButton=null,this.agreementsButton=null,this.closeButton=null}render(){!this.document?.body||this.root||(this.root=this.document.createElement("div"),this.root.className="sbid-powertoys-options",this.root.innerHTML=`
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
          justify-content: flex-start;
          gap: 8px;
        }

        .sbid-powertoys-options__close { margin-left: auto; }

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
            <button class="sbid-powertoys-options__menu-button" data-action="dashboard" type="button">Dashboard</button>
            <button class="sbid-powertoys-options__menu-button" data-action="acords" type="button">Llista acords (test)</button>
            <button class="sbid-powertoys-options__close" type="button" aria-label="Tancar sBidPowerToys"><span aria-hidden="true">\xD7</span></button>
          </nav>
        </header>
        <div class="sbid-powertoys-options__content"></div>
      </main>
    `,this.document.body.append(this.root,this.overlay),this.openButton=this.root.querySelector(".sbid-powertoys-options__button"),this.dashboardButton=this.overlay.querySelector('[data-action="dashboard"]'),this.agreementsButton=this.overlay.querySelector('[data-action="acords"]'),this.closeButton=this.overlay.querySelector(".sbid-powertoys-options__close"),this.content=this.overlay.querySelector(".sbid-powertoys-options__content"),this.updateButtonAvailability(),this.openButton.addEventListener("click",()=>this.openOverlay()),this.dashboardButton.addEventListener("click",()=>this.onDashboard(this.content)),this.agreementsButton.addEventListener("click",()=>this.onListAgreements(this.content)),this.closeButton.addEventListener("click",()=>this.closeOverlay()),this.overlay.addEventListener("click",t=>{t.target===this.overlay&&this.closeOverlay()}),this.document.addEventListener("keydown",t=>{t.key==="Escape"?this.closeOverlay():t.key==="Tab"&&!this.overlay.hidden&&this.keepFocusInOverlay(t)}))}openOverlay(){this.updateButtonAvailability(),!(!this.overlay||this.openButton.disabled)&&(this.overlay.hidden=!1,this.openButton.setAttribute("aria-expanded","true"),this.dashboardButton.focus())}closeOverlay(){this.overlay&&!this.overlay.hidden&&(this.overlay.hidden=!0,this.openButton.setAttribute("aria-expanded","false"),this.openButton.focus())}updateButtonAvailability(){if(!this.openButton)return;let t=!!this.document.getElementById("loginForm");this.openButton.disabled=t,t?this.openButton.title="Inicia sessi\xF3 per activar sBidPowerToys":this.openButton.removeAttribute("title")}keepFocusInOverlay(t){let e=[...this.overlay.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])')].filter(a=>a.getAttribute("aria-hidden")!=="true");if(e.length===0){t.preventDefault();return}let o=e[0],s=e.at(-1),r=this.document.activeElement;(!this.overlay.contains(r)||t.shiftKey&&r===o||!t.shiftKey&&r===s)&&(t.preventDefault(),(t.shiftKey?s:o).focus())}};var $="https://www.empresaiformacio.org/sBid/modules/GestioFuncioConveni",B=`${$}?moduleaction=show&clearBackStack=true`,v=class{constructor({document:t,timeoutMs:e=3e4}={}){this.document=t,this.timeoutMs=e,this.consultaEnCurs=null}acordsActualsIAdjacents(){return this.consultaEnCurs||(this.consultaEnCurs=this.consulta().finally(()=>{this.consultaEnCurs=null})),this.consultaEnCurs}async consulta(){if(!this.document?.body)throw new Error("Cal un document de sBid carregat per consultar acords.");let t=this.document.createElement("iframe");t.hidden=!0,t.title="Consulta interna d\u2019acords";try{await this.navega(t,()=>{t.src=B,this.document.body.append(t)});let e=this.cursosAConsultar(t.contentDocument),o=[];for(let[s,r]of e.entries()){s>0&&await this.navega(t,()=>{t.src=B}),await this.enviaCerca(t,1,r);let a=this.nombrePagines(t.contentDocument);o.push(...this.extreuAcords(t.contentDocument,r));for(let n=2;n<=a;n+=1)await this.enviaCerca(t,n),o.push(...this.extreuAcords(t.contentDocument,r))}return o}finally{t.remove()}}navega(t,e){return new Promise((o,s)=>{let r=this.document.defaultView,a=l=>{r.clearTimeout(d),t.removeEventListener("load",n),t.removeEventListener("error",i),l?s(l):o()},n=()=>{try{this.formulari(t.contentDocument),a()}catch(l){a(l)}},i=()=>a(new Error("No s\u2019ha pogut carregar la p\xE0gina d\u2019acords.")),d=r.setTimeout(()=>{a(new Error("sBid no ha respost a la cerca d\u2019acords."))},this.timeoutMs);t.addEventListener("load",n),t.addEventListener("error",i);try{e()}catch(l){a(l)}})}formulari(t){let e=t?.querySelector("form#workingForm");if(!e)throw new Error("No s\u2019ha trobat el formulari d\u2019acords. Comprova la sessi\xF3 de sBid.");return e}selectorCurs(t){let e=this.formulari(t).querySelector('select[name="curs"]');if(!e)throw new Error("No s\u2019ha trobat el selector de curs.");return e}cursosAConsultar(t){let e=this.selectorCurs(t),o=e.value;if(!/^\d+$/.test(o)||!Number.isSafeInteger(Number(o)))throw new Error("No s\u2019ha pogut determinar el curs actual dels acords.");let s=Array.from(e.options);return[Number(o),Number(o)-1,Number(o)+1].map(r=>s.find(a=>a.value===String(r))).filter(Boolean).map(r=>r.text.trim())}enviaCerca(t,e,o=null){return this.navega(t,()=>{let s=this.formulari(t.contentDocument),r=s.querySelector('[name="moduleaction"]'),a=s.querySelector("#query_page");if(!r||!a)throw new Error("El formulari d\u2019acords no cont\xE9 els camps de cerca i paginaci\xF3.");if(s.action=$,s.method="post",s.target="_self",r.value="consultaConveni",a.value=e===1?"":String(e),o!==null){let n=this.selectorCurs(t.contentDocument),i=Array.from(n.options).find(d=>d.text.trim()===o);if(!i?.value)throw new Error(`No s\u2019ha trobat el curs ${o} al formulari d\u2019acords.`);n.value=i.value,typeof t.contentWindow.canviarCurs=="function"&&t.contentWindow.canviarCurs()}t.contentWindow.HTMLFormElement.prototype.submit.call(s)})}nombrePagines(t){let e=Array.from(t.querySelectorAll("[onclick], [href]")).flatMap(r=>[r.getAttribute("onclick"),r.getAttribute("href")]),o=[t.documentElement.outerHTML,...e].join(" "),s=Array.from(o.matchAll(/novaPag\(\s*(\d+)\s*\)/g),r=>Number(r[1]));return Math.max(1,...s)}extreuAcords(t,e=""){let o=t.querySelector("tbody")?.rows??[];return Array.from(o).filter(s=>s.cells.length>=9).map(s=>{let r=Array.from(s.cells),a=r.map(l=>l.textContent.replace(/\s+/g," ").trim()),n=Array.from(r[8].querySelectorAll("*")).flatMap(l=>Array.from(l.attributes,u=>u.value)).join(" "),i=n.match(/doVeureConveni\(\s*['"]([^'"]*)['"]\s*,\s*['"]([^'"]*)['"]\s*,\s*['"]([^'"]*)['"]\s*\)/),d=n.match(/doVeureQuadern(?:VET)?\(\s*['"]([^'"]*)['"]/);return{codi:a[0],curs:e,estudi:a[1],tipus:a[2],estat:a[3],data_inici:a[4],data_fi:a[5],alumne:a[6],responsabilitat_ss:a[7],codi_provisional:i?i[2].trim():null,programa:i?i[3].trim():null,quadern_id:d?d[1].trim():null}})}};var C=class{constructor({document:t,datasource:e,detallQuadern:o,logger:s}={}){this.document=t,this.datasource=e,this.detallQuadern=o,this.logger=s,this.root=null,this.carregant=!1,this.columnes=[["codi","Codi"],["curs","Curs"],["estudi","Estudi"],["tipus","Tipus"],["estat","Estat"],["data_inici","Data d\u2019inici"],["data_fi","Data de fi"],["alumne","Alumne"],["responsabilitat_ss","Responsabilitat SS"],["codi_provisional","Codi provisional"],["programa","Programa"],["quadern_id","ID del quadern"]]}render(t){return this.detallQuadern?.desmunta(),this.root||(this.root=this.document.createElement("section"),this.root.className="sbid-powertoys-acords",this.root.setAttribute("aria-label","Llista acords (test)"),this.root.innerHTML=`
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
          .sbid-powertoys-acords button.sbid-powertoys-acords__quadern {
            padding: 0; border: 0; background: transparent; text-decoration: underline;
          }
          .sbid-powertoys-acords__quadern:hover { color: #f0fdf4; }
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
        <p>Clica l\u2019ID del quadern per consultar-ne les dades.</p>
        <button type="button">Actualitza els acords</button>
        <p role="status" aria-live="polite"></p>
        <p class="sbid-powertoys-acords__error" role="alert"></p>
        <div class="sbid-powertoys-acords__resultats" role="region" aria-label="Resultats dels acords"></div>
      `,this.refreshButton=this.root.querySelector("button"),this.status=this.root.querySelector('[role="status"]'),this.error=this.root.querySelector('[role="alert"]'),this.results=this.root.querySelector(".sbid-powertoys-acords__resultats"),this.refreshButton.addEventListener("click",()=>this.carrega())),this.root.parentElement!==t&&t.replaceChildren(this.root),this.carrega()}async carrega(){if(!this.carregant){this.carregant=!0,this.refreshButton.disabled=!0,this.results.setAttribute("aria-busy","true"),this.results.removeAttribute("tabindex"),this.results.replaceChildren(),this.error.textContent="",this.status.textContent="Carregant els acords del curs actual i dels cursos adjacents\u2026";try{let t=await this.datasource.acordsActualsIAdjacents();t.length===0?this.status.textContent="No s\u2019ha trobat cap acord.":(this.mostraAcords(t),this.status.textContent=t.length===1?"1 acord carregat.":`${t.length} acords carregats.`)}catch(t){this.status.textContent="",this.error.textContent=`No s\u2019han pogut carregar els acords. ${t?.message||"Comprova la connexi\xF3 i la sessi\xF3 de sBid."} Pots tornar-ho a intentar amb \xABActualitza els acords\xBB.`,this.logger?.error("Error en carregar la llista d\u2019acords",t)}finally{this.carregant=!1,this.refreshButton.disabled=!1,this.results.setAttribute("aria-busy","false")}}}mostraAcords(t){let e=this.document.createElement("table");e.createCaption().textContent="Acords del curs actual i dels cursos adjacents disponibles";let o=e.createTHead().insertRow();for(let[,r]of this.columnes){let a=this.document.createElement("th");a.scope="col",a.textContent=r,o.append(a)}let s=e.createTBody();for(let r of t){let a=s.insertRow();for(let[n]of this.columnes){let i=a.insertCell();if(i.textContent=r[n]??"\u2014",n==="quadern_id"&&this.detallQuadern){let d=String(r.quadern_id??"").trim();if(/^\d+$/.test(d)&&!/^0+$/.test(d)){let l=this.document.createElement("button");l.type="button",l.className="sbid-powertoys-acords__quadern",l.textContent=d,l.setAttribute("aria-label",`Veure el quadern ${d}`),l.addEventListener("click",()=>{let u=this.root.parentElement;this.detallQuadern.render(u,r,()=>{this.detallQuadern.desmunta(),u.replaceChildren(this.root),l.focus()})}),i.replaceChildren(l)}else i.title="Aquest acord no t\xE9 cap quadern disponible."}}}this.results.replaceChildren(e),this.results.tabIndex=0}};var k="https://www.empresaiformacio.org/sBid/modules/QuadernManagement",E=class{constructor({document:t,fetch:e=t?.defaultView?.fetch?.bind(t.defaultView),timeoutMs:o=3e4}={}){this.document=t,this.fetch=e,this.timeoutMs=o}async consultaQuadern(t,e=null){t=this.identificador(t,"quadern_id"),e=e===null?this.programaDelQuadern(t):this.identificador(e,"programa");let o=this.document?.defaultView;if(!o||typeof this.fetch!="function")throw new Error("Cal un document de sBid carregat i fetch per consultar un quadern.");let s=new URL(k);s.searchParams.set("moduleaction","showQuadern"),s.searchParams.set("quadernId",t),e!==null&&s.searchParams.set("newSystem",e);let r=new o.AbortController,a=o.setTimeout(()=>r.abort(),this.timeoutMs);try{let n=await this.fetch(s.href,{credentials:"same-origin",signal:r.signal});if(!n.ok)throw new Error(`sBid ha retornat HTTP ${n.status} en consultar el quadern.`);let i=await n.text(),d=new o.DOMParser().parseFromString(i,"text/html");try{return this.extreuQuadern(d,t,e)}catch(l){throw e!==null?l:new Error(`${l.message} Si cal el programa, indica'l com a segon argument (newSystem, no el curs).`,{cause:l})}}catch(n){throw r.signal.aborted?new Error(`sBid no ha respost a la consulta del quadern ${t}.`,{cause:n}):new Error(`No s'ha pogut consultar quadernId=${t}: ${n.message}`,{cause:n})}finally{o.clearTimeout(a)}}identificador(t,e){if(typeof t=="number"&&!Number.isSafeInteger(t))throw new Error(`${e} ha de ser un enter positiu segur o una cadena de d\xEDgits.`);let o=String(t).trim();if(!/^\d+$/.test(o)||/^0+$/.test(o))throw new Error(`${e} ha de ser un enter positiu.`);return o}programaDelQuadern(t){let e=this.document?.querySelectorAll("[onclick], [href], script")??[];for(let o of e){let s=[o.getAttribute("onclick"),o.getAttribute("href")];o.tagName==="SCRIPT"&&s.push(o.textContent);for(let r of s)for(let a of(r??"").matchAll(/\bdoVeureQuadern\(\s*['"](\d+)['"]\s*,\s*['"](\d+)['"]/g))if(a[1]===t)return this.identificador(a[2],"programa")}return null}text(t){return t?t.nodeType===3?t.textContent.replace(/\s+/g," ").trim():[1,9,11].includes(t.nodeType)?Array.from(t.childNodes,e=>this.text(e)).join(" ").replace(/\s+/g," ").trim():"":""}camps(t){let e=[];for(let o of t?.querySelectorAll("label")??[]){let s=o.nextElementSibling,a=(s?.matches(".form-control-static, .form-control-plaintext")?s:s?.querySelector(".form-control-static, .form-control-plaintext"))??s;a&&e.push([this.text(o).replace(/:+$/,""),this.text(a)])}return Object.fromEntries(e)}hores(t){let e=/^([+-]?\d+(?:[.,]\d+)?)\s*(?:h\s*(\d+)\s*min)?\s*h?$/i.exec((t??"").trim());if(!e)return null;let o=Number(e[1].replace(",","."));return Number.isFinite(o)?o+(e[2]===void 0?0:Number(e[2])/60):null}comptadorsHores(t){let e=new Map(Array.from(t?.querySelectorAll("label")??[],o=>[this.text(o).replace(/:+$/,"").trim(),this.text(o.nextElementSibling)]));return Object.fromEntries([["hores_informades","Hores informades"],["hores_validades","Hores validades"],["hores_restants_per_informar","Hores restants per informar"],["hores_restants_per_validar","Hores restants per validar"]].map(([o,s])=>[o,this.hores(e.get(s))]))}extreuQuadern(t,e,o=null){e=this.identificador(e,"quadern_id");let s=Array.from(t.querySelectorAll("script")).flatMap(c=>Array.from(c.textContent.matchAll(/\bvar\s+quadern\s*=\s*(\d+)\s*;/g),h=>h[1])),r=t.cloneNode(!0);r.querySelectorAll("script, style, noscript, .modal").forEach(c=>c.remove());let a=r.querySelector('form#workingForm[action*="QuadernManagement"]');if(!a){let c=[...new Set(Array.from(r.querySelectorAll(".alert-danger"),p=>this.text(p)).filter(Boolean))],h=c.length?`sBid ha retornat: ${c.join("; ")}`:"No s'ha rebut la fitxa del quadern.";throw new Error(`${h} S'ha consultat quadernId=${e}. Cal l'ID intern del quadern (columna QUADERN de llista acords), no el codi de l'acord (columna CODI). Comprova tamb\xE9 la sessi\xF3 de sBid.`)}if(s.some(c=>c!==e))throw new Error("La resposta correspon a un altre quadern.");let n=r.querySelector('input[name="cod_alumne_pk"]')?.getAttribute("value")??null,i=new Map(Array.from(r.querySelectorAll(".tab-pane"),c=>[c.id,c]));a.querySelectorAll(".tab-pane").forEach(c=>c.remove());let d=this.camps(a);if(!["Estat Quadern","Alumne/a","Estudi"].every(c=>d[c]))throw new Error("La resposta no cont\xE9 les dades principals del quadern.");let l=[],u="";for(let c of i.get("conveniTab")?.querySelectorAll(".label-info, tr")??[]){if(c.matches(".label-info")&&/^\d{4}\/\d{4}$/.test(this.text(c))&&(u=this.text(c)),c.tagName!=="TR")continue;let h=Object.fromEntries(Array.from(c.cells).filter(f=>f.tagName==="TD").map(f=>[f.getAttribute("data-title"),f]));if(!["DOCUMENT","DATES","ESTAT","REALS/ESTIMADES"].every(f=>h[f]))continue;let p=this.text(h["REALS/ESTIMADES"]).split("/");l.push({curs:u,document:this.text(h.DOCUMENT.querySelector("a")??h.DOCUMENT),dates:this.text(h.DATES),estat:this.text(h.ESTAT),dades_reals:p.length<=2?this.hores(p[0]):null,dades_estimades:p.length===2?this.hores(p[1]):null,accions:Array.from(h.ACCIONS?.querySelectorAll("button, a")??[],f=>this.text(f)).filter(Boolean)})}return{quadern_id:e,programa:o,alumne_id:n,dades:d,acords:l,...this.comptadorsHores(i.get("conveniTab")),qualificacio:this.camps(i.get("qualificacioTab")),resolucions:this.text(i.get("resolucioTab")),reconeixements:this.text(i.get("reconocimientoTab"))}}};var q=class{constructor({document:t,datasource:e,logger:o}={}){this.document=t,this.datasource=e,this.logger=o,this.root=null,this.consulta=0}render(t,e,o,{textTorna:s="\u2190 Torna a la llista d\u2019acords",navegacio:r=null,enfoca:a="torna"}={}){this.desmunta(),this.acord=e,this.root=this.document.createElement("section"),this.root.className="sbid-powertoys-quadern",this.root.setAttribute("aria-label","Detall del quadern"),this.root.innerHTML=`
      <style>
        .sbid-powertoys-quadern { color: #dcfce7; font: inherit; }
        .sbid-powertoys-quadern h3, .sbid-powertoys-quadern h4 { color: #f0fdf4; margin: 20px 0 12px; }
        .sbid-powertoys-quadern button {
          padding: 6px 12px; border: 1px solid #4ade80; border-radius: 4px;
          background: #111827; color: #bbf7d0; font: inherit; cursor: pointer;
        }
        .sbid-powertoys-quadern button:hover { background: #166534; }
        .sbid-powertoys-quadern button:focus-visible,
        .sbid-powertoys-quadern [tabindex]:focus-visible { outline: 2px solid #f0fdf4; outline-offset: 2px; }
        .sbid-powertoys-quadern [hidden] { display: none; }
        .sbid-powertoys-quadern__navegacio { display: flex; flex-wrap: wrap; gap: 12px; margin-top: 12px; }
        .sbid-powertoys-quadern__error { color: #fca5a5; }
        .sbid-powertoys-quadern dl {
          display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 260px), 1fr));
          gap: 16px; padding: 16px; background: #172033; border: 1px solid #334155;
        }
        .sbid-powertoys-quadern dt { color: #bbf7d0; font-weight: bold; }
        .sbid-powertoys-quadern dd { margin: 4px 0 0; overflow-wrap: anywhere; }
        .sbid-powertoys-quadern__taula { overflow: auto; max-height: 55vh; }
        .sbid-powertoys-quadern table { width: 100%; border-collapse: collapse; color: inherit; font: inherit; }
        .sbid-powertoys-quadern caption { text-align: left; padding: 8px 0; color: inherit; }
        .sbid-powertoys-quadern th, .sbid-powertoys-quadern td {
          border: 1px solid #334155; padding: 8px 12px; text-align: left; vertical-align: top; min-width: 100px;
        }
        .sbid-powertoys-quadern th { position: sticky; top: 0; background: #172033; color: #f0fdf4; }
        .sbid-powertoys-quadern p { overflow-wrap: anywhere; }
        .sbid-powertoys-quadern progress {
          display: block; width: 100%; min-width: 220px; margin-top: 6px; accent-color: #4ade80;
        }
        .sbid-powertoys-quadern__hores { display: block; margin-top: 4px; }
        .sbid-powertoys-quadern__acord--en-curs td { font-weight: bold; background: #14532d; }
        .sbid-powertoys-quadern__acord--anullat td { text-decoration: line-through; }
      </style>
      <button type="button" data-action="torna">\u2190 Torna a la llista d\u2019acords</button>
      <div class="sbid-powertoys-quadern__navegacio" hidden>
        <button type="button" data-action="anterior" hidden></button>
        <button type="button" data-action="seguent" hidden></button>
      </div>
      <h3></h3>
      <p role="status" aria-live="polite"></p>
      <p class="sbid-powertoys-quadern__error" role="alert"></p>
      <button type="button" data-action="reintenta" hidden disabled>Torna-ho a intentar</button>
      <div class="sbid-powertoys-quadern__contingut" aria-busy="true"></div>
    `,this.root.querySelector("h3").textContent=`Quadern ${e.quadern_id}${e.codi?` \xB7 Acord ${e.codi}`:""}`,this.status=this.root.querySelector('[role="status"]'),this.error=this.root.querySelector('[role="alert"]'),this.content=this.root.querySelector(".sbid-powertoys-quadern__contingut"),this.retry=this.root.querySelector('[data-action="reintenta"]'),this.retry.addEventListener("click",()=>this.carrega());let n=this.root.querySelector('[data-action="torna"]');n.textContent=s,n.addEventListener("click",o);let i=this.root.querySelector(".sbid-powertoys-quadern__navegacio");for(let[l,u,c]of[["anterior","\u2190 ",""],["seguent",""," \u2192"]]){let h=r?.[l];if(!h)continue;let p=i.querySelector(`[data-action="${l}"]`);p.hidden=!1,p.textContent=`${u}${h.etiqueta}${c}`,p.setAttribute("aria-label",`${l==="anterior"?"Alumne anterior":"Alumne seg\xFCent"}: ${p.textContent}`),p.addEventListener("click",h.onClick),i.hidden=!1}return t.replaceChildren(this.root),(this.root.querySelector(`[data-action="${a}"]:not([hidden])`)??n).focus(),this.carrega()}desmunta(){this.consulta+=1,this.carregant=!1,this.root?.remove(),this.root=null}async carrega(){if(!this.root||this.carregant)return;let t=++this.consulta;this.carregant=!0,this.content.replaceChildren(),this.content.setAttribute("aria-busy","true"),this.error.textContent="",this.document.activeElement===this.retry&&this.root.querySelector('[data-action="torna"]').focus(),this.retry.hidden=!0,this.retry.disabled=!0,this.status.textContent="Carregant les dades del quadern\u2026";try{let e=String(this.acord.programa??"").trim()||null,o=await this.datasource.consultaQuadern(this.acord.quadern_id,e);if(t!==this.consulta)return;this.mostraQuadern(o),this.status.textContent="Quadern carregat."}catch(e){if(t!==this.consulta)return;this.status.textContent="",this.error.textContent=`No s\u2019han pogut carregar les dades del quadern. ${e?.message||"Comprova la connexi\xF3 i la sessi\xF3 de sBid."}`,this.retry.hidden=!1,this.retry.disabled=!1,this.logger?.error("Error en carregar el quadern",e)}finally{t===this.consulta&&(this.carregant=!1,this.content.setAttribute("aria-busy","false"))}}mostraQuadern(t){this.mostraCamps("Dades del quadern",t.dades),this.mostraProgres(t);let e=this.document.createElement("h4");if(e.textContent="Acords del quadern",this.content.append(e),t.acords.length){let o=this.document.createElement("div");o.className="sbid-powertoys-quadern__taula",o.setAttribute("role","region"),o.setAttribute("aria-label","Acords de tots els cursos del quadern"),o.tabIndex=0;let s=this.document.createElement("table");s.createCaption().textContent=`${t.acords.length} acords \xB7 Tots els cursos disponibles`;let r=[["curs","Curs"],["document","Document"],["dates","Dates i incid\xE8ncies"],["estat","Estat"],["dades_reals","Hores reals"],["dades_estimades","Hores estimades"],["accions","Accions disponibles a sBid"]],a=s.createTHead().insertRow();for(let[,i]of r){let d=this.document.createElement("th");d.scope="col",d.textContent=i,a.append(d)}let n=s.createTBody();for(let i of t.acords){let d=n.insertRow(),l=String(i?.estat??"").trim();l==="En curs"&&d.classList.add("sbid-powertoys-quadern__acord--en-curs"),l==="Anul\xB7lat"&&d.classList.add("sbid-powertoys-quadern__acord--anullat");for(let[u]of r){if(u==="dades_reals"||u==="dades_estimades"){d.insertCell().textContent=Number.isFinite(i[u])?`${new Intl.NumberFormat("ca",{maximumFractionDigits:2}).format(i[u])} h`:"\u2014";continue}d.insertCell().textContent=(u==="accions"?i.accions.join(" \xB7 "):i[u])||"\u2014"}}o.append(s),this.content.append(o)}else{let o=this.document.createElement("p");o.textContent="Aquest quadern no cont\xE9 cap acord.",this.content.append(o)}this.mostraCamps("Qualificaci\xF3",t.qualificacio);for(let[o,s]of[["resolucions","Resolucions"],["reconeixements","Reconeixements"]]){if(!t[o])continue;let r=this.document.createElement("h4");r.textContent=s;let a=this.document.createElement("p");a.textContent=t[o],this.content.append(r,a)}}formatHores(t){return Number.isFinite(t)?`${new Intl.NumberFormat("ca",{maximumFractionDigits:2}).format(t)} h`:"\u2014"}totalHores(t){let{hores_informades:e,hores_restants_per_informar:o}=t;if(!Number.isFinite(e)||!Number.isFinite(o))return null;let s=e+o;return Number.isFinite(s)?s:null}mostraProgres(t){let e=this.document.createElement("section");e.className="sbid-powertoys-quadern__progres";let o=this.document.createElement("h4");o.textContent="Hores informades";let{hores_informades:s,hores_restants_per_informar:r}=t,a=new Intl.NumberFormat("ca",{maximumFractionDigits:2});for(let[n,i]of[[s,"informades"],[r,"pendents d\u2019informar"]]){let d=this.document.createElement("span");d.className="sbid-powertoys-quadern__hores",d.textContent=`${this.formatHores(n)} ${i}`,e.append(d)}if(Number.isFinite(s)&&Number.isFinite(r)&&s>=0&&r>=0){let n=this.totalHores(t);if(Number.isFinite(n)&&n>0){let i=this.document.createElement("progress");i.max=n,i.value=s,i.setAttribute("aria-label",`Hores informades \xB7 ${t.dades["Alumne/a"]} \xB7 Quadern ${t.quadern_id}`),i.setAttribute("aria-valuetext",`${a.format(s)} de ${a.format(n)} h informades; ${a.format(r)} h pendents`);let d=this.document.createElement("small");d.className="sbid-powertoys-quadern__hores",d.textContent=`${a.format(100*s/n)}%`,i.textContent=d.textContent,e.append(i,d)}}e.prepend(o),this.content.append(e)}mostraCamps(t,e){if(!Object.keys(e).length)return;let o=this.document.createElement("h4");o.textContent=t;let s=this.document.createElement("dl");for(let[r,a]of Object.entries(e)){let n=this.document.createElement("div"),i=this.document.createElement("dt");i.textContent=r;let d=this.document.createElement("dd");d.textContent=a||"\u2014",n.append(i,d),s.append(n)}this.content.append(o,s)}};var A=class{constructor({acordsDatasource:t,quadernsDatasource:e}={}){this.acordsDatasource=t,this.quadernsDatasource=e}async llistaQuaderns(){let t=await this.acordsDatasource.acordsActualsIAdjacents(),e=new Map;for(let s of t){let r=String(s.quadern_id??"").trim();if(!/^\d+$/.test(r)||/^0+$/.test(r))continue;let a=String(s.programa??"").trim()||null;(!e.has(r)||!e.get(r)&&a)&&e.set(r,a)}let o=[];for(let[s,r]of e)o.push(await this.quadernsDatasource.consultaQuadern(s,r));return o}};var S=class{constructor({document:t,datasource:e,detallQuadern:o,logger:s}={}){this.document=t,this.datasource=e,this.detallQuadern=o,this.logger=s,this.root=null,this.container=null,this.carregant=!1,this.ordre=[],this.botons=[],this.scrollLlista=0}render(t){return this.detallQuadern.desmunta(),this.root||(this.root=this.document.createElement("section"),this.root.className="sbid-powertoys-dashboard",this.root.setAttribute("aria-label","Dashboard"),this.root.innerHTML=`
        <style>
          .sbid-powertoys-dashboard { color: #dcfce7; font: inherit; }
          .sbid-powertoys-dashboard h3, .sbid-powertoys-dashboard h4, .sbid-powertoys-dashboard h5 { color: #f0fdf4; margin: 0 0 12px; }
          .sbid-powertoys-dashboard section { margin-top: 24px; }
          .sbid-powertoys-dashboard section section { margin-top: 16px; }
          .sbid-powertoys-dashboard h5 { font-size: 1.1em; }
          .sbid-powertoys-dashboard button {
            padding: 6px 12px; border: 1px solid #4ade80; border-radius: 4px;
            background: #111827; color: #bbf7d0; font: inherit; cursor: pointer;
          }
          .sbid-powertoys-dashboard button:disabled { opacity: 0.6; cursor: wait; }
          .sbid-powertoys-dashboard button:hover { background: #166534; }
          .sbid-powertoys-dashboard button:focus-visible,
          .sbid-powertoys-dashboard [tabindex]:focus-visible { outline: 2px solid #f0fdf4; outline-offset: 2px; }
          .sbid-powertoys-dashboard button.sbid-powertoys-dashboard__alumne {
            padding: 0; border: 0; background: transparent; text-decoration: underline; text-align: left;
          }
          .sbid-powertoys-dashboard__alumne:hover { color: #f0fdf4; }
          .sbid-powertoys-dashboard__error { color: #fca5a5; }
          .sbid-powertoys-dashboard__taula { overflow: auto; }
          .sbid-powertoys-dashboard table { width: 100%; border-collapse: collapse; font: inherit; color: inherit; }
          .sbid-powertoys-dashboard th, .sbid-powertoys-dashboard td {
            border: 1px solid #334155; padding: 8px 12px; text-align: left; overflow-wrap: anywhere;
          }
          .sbid-powertoys-dashboard th { background: #172033; color: #f0fdf4; }
          .sbid-powertoys-dashboard progress { display: block; width: 100%; min-width: 160px; margin-top: 6px; accent-color: #4ade80; }
          .sbid-powertoys-dashboard__hores { display: block; margin-top: 4px; }
          .sbid-powertoys-dashboard dl { display: grid; grid-template-columns: max-content 1fr; gap: 6px 12px; margin: 0; }
          .sbid-powertoys-dashboard dt { grid-column: 1; font-weight: normal; }
          .sbid-powertoys-dashboard dd { grid-column: 2; margin: 0; font-weight: bold; }
        </style>
        <h3>Dashboard</h3>
        <p>Quaderns dels acords del curs actual i dels cursos adjacents. Clica l\u2019alumne per veure el quadern.</p>
        <button type="button">Actualitza els quaderns</button>
        <p role="status" aria-live="polite"></p>
        <p class="sbid-powertoys-dashboard__error" role="alert"></p>
        <div class="sbid-powertoys-dashboard__resultats"></div>
      `,this.refreshButton=this.root.querySelector("button"),this.status=this.root.querySelector('[role="status"]'),this.error=this.root.querySelector('[role="alert"]'),this.results=this.root.querySelector(".sbid-powertoys-dashboard__resultats"),this.refreshButton.addEventListener("click",()=>this.carrega())),this.container=t,t.replaceChildren(this.root),this.carrega()}async carrega(){if(!this.carregant){this.carregant=!0,this.refreshButton.disabled=!0,this.results.setAttribute("aria-busy","true"),this.results.replaceChildren(),this.error.textContent="",this.status.textContent="Carregant els quaderns\u2026";try{let t=await this.datasource.llistaQuaderns();this.mostraQuaderns(t),this.status.textContent=t.length===0?"No s\u2019ha trobat cap quadern.":t.length===1?"1 quadern carregat.":`${t.length} quaderns carregats.`}catch(t){this.status.textContent="",this.error.textContent=`No s\u2019han pogut carregar els quaderns. ${t?.message||"Comprova la connexi\xF3 i la sessi\xF3 de sBid."} Pots tornar-ho a intentar amb \xABActualitza els quaderns\xBB.`,this.logger?.error("Error en carregar el Dashboard",t)}finally{this.carregant=!1,this.refreshButton.disabled=!1,this.results.setAttribute("aria-busy","false")}}}mostraQuaderns(t){this.ordre=[],this.botons=[];let e=new Map,o=new Intl.Collator("ca",{sensitivity:"base",numeric:!0});for(let r of t){let a=r.dades["Estat Quadern"]||"Sense estat",n=r.dades.Estudi||"Sense estudi";e.has(n)||e.set(n,new Map);let i=e.get(n);i.has(a)||i.set(a,[]),i.get(a).push(r)}let s=r=>r==="Pendent"?0:r==="Qualificat"?2:1;for(let[r,a]of[...e].sort(([n],[i])=>o.compare(n,i))){let n=this.document.createElement("section"),i=this.document.createElement("h4");i.textContent=r,n.append(i);for(let[d,l]of[...a].sort(([u],[c])=>s(u)-s(c)||o.compare(u,c))){let u=this.document.createElement("section"),c=this.document.createElement("h5");c.textContent=d;let h=this.document.createElement("div");h.className="sbid-powertoys-dashboard__taula",h.setAttribute("role","region"),h.setAttribute("aria-label",`Quaderns de ${r} \xB7 ${d}`),h.tabIndex=0;let p=this.document.createElement("table");p.setAttribute("aria-label",`Quaderns de ${r} \xB7 ${d}`);let f=p.createTHead().insertRow();for(let m of["Alumne","Dates i incid\xE8ncies","Hores","Hores informades"]){let y=this.document.createElement("th");y.scope="col",y.textContent=m,f.append(y)}let D=p.createTBody();l.sort((m,y)=>o.compare(m.dades["Alumne/a"],y.dades["Alumne/a"])||o.compare(m.quadern_id,y.quadern_id));for(let m of l){let y=this.ordre.push(m)-1,w=D.insertRow(),g=this.document.createElement("button");g.type="button",g.className="sbid-powertoys-dashboard__alumne",g.textContent=m.dades["Alumne/a"]||"\u2014",g.setAttribute("aria-label",`${g.textContent}: veure el quadern ${m.quadern_id}`),g.addEventListener("click",()=>{this.scrollLlista=this.container.scrollTop,this.obreQuadern(y)}),this.botons.push(g),w.insertCell().append(g),this.mostraDatesIncidencies(w.insertCell(),m),this.mostraHores(w.insertCell(),m),this.mostraProgres(w.insertCell(),m)}h.append(p),u.append(c,h),n.append(u)}this.results.append(n)}}obreQuadern(t,e="torna"){let o=this.ordre[t],s=n=>n.dades["Alumne/a"]||"\u2014",r=t>0?this.ordre[t-1]:null,a=t+1<this.ordre.length?this.ordre[t+1]:null;this.detallQuadern.render(this.container,o,()=>{this.detallQuadern.desmunta(),this.container.replaceChildren(this.root),this.botons[t]?.focus({preventScroll:!0}),this.container.scrollTop=this.scrollLlista},{textTorna:"\u2190 Torna a la llista de quaderns",navegacio:{anterior:r&&{etiqueta:s(r),onClick:()=>this.obreQuadern(t-1,"anterior")},seguent:a&&{etiqueta:s(a),onClick:()=>this.obreQuadern(t+1,"seguent")}},enfoca:e})}formatHores(t){return Number.isFinite(t)?`${new Intl.NumberFormat("ca",{maximumFractionDigits:2}).format(t)} h`:"\u2014"}mostraDatesIncidencies(t,e){let o=(e.acords??[]).filter(s=>String(s?.estat??"").trim()==="En curs").map(s=>s.dates||"\u2014");t.textContent=o.length?o.join(" \xB7 "):"\u2014"}totalHores(t){let{hores_informades:e,hores_restants_per_informar:o}=t;if(!Number.isFinite(e)||!Number.isFinite(o))return null;let s=e+o;return Number.isFinite(s)?s:null}mostraHores(t,e){let o=this.document.createElement("dl");for(let[s,r]of[["Hores curriculars",e.dades["Hores curriculars de l'estada a l'empresa"]],["Exempci\xF3",e.dades.Exempci\u00F3],["Total a realitzar",this.formatHores(this.totalHores(e))],["Hores pendents de validar",this.formatHores(e.hores_restants_per_validar)]]){let a=this.document.createElement("dt");a.textContent=s;let n=this.document.createElement("dd");if(n.textContent=r??"\u2014",n.textContent.trim()===""&&(n.textContent="\u2014"),s==="Hores pendents de validar"&&Number.isFinite(e.hores_restants_per_validar)&&e.hores_restants_per_validar>40){let i=this.document.createElement("span");i.setAttribute("role","img"),i.setAttribute("aria-label","M\xE9s de 40 h pendents de validar"),i.textContent="\u26A0\uFE0F",n.append(" ",i)}o.append(a,n)}t.append(o)}mostraProgres(t,e){let{hores_informades:o,hores_restants_per_informar:s}=e,r=new Intl.NumberFormat("ca",{maximumFractionDigits:2});for(let[d,l]of[[o,"informades"],[s,"pendents d\u2019informar"]]){let u=this.document.createElement("span");u.className="sbid-powertoys-dashboard__hores",u.textContent=`${this.formatHores(d)} ${l}`,t.append(u)}if(!Number.isFinite(o)||!Number.isFinite(s)||o<0||s<0)return;let a=this.totalHores(e);if(!Number.isFinite(a)||a<=0)return;let n=this.document.createElement("progress");n.max=a,n.value=o,n.setAttribute("aria-label",`Hores informades \xB7 ${e.dades["Alumne/a"]} \xB7 Quadern ${e.quadern_id}`),n.setAttribute("aria-valuetext",`${r.format(o)} de ${r.format(a)} h informades; ${r.format(s)} h pendents`);let i=this.document.createElement("small");i.className="sbid-powertoys-dashboard__hores",i.textContent=`${r.format(100*o/a)}%`,n.textContent=i.textContent,t.append(n,i)}};var N=class{constructor({logger:t,document:e,optionsBanner:o,acordsDatasource:s,quadernsDatasource:r,detallQuadern:a,llistaAcordsTest:n,dashboard:i}={}){this.logger=t,this.document=e,this.acordsDatasource=s??new v({document:e}),this.quadernsDatasource=r??new E({document:e}),this.detallQuadern=a??new q({document:e,datasource:this.quadernsDatasource,logger:t}),this.llistaAcordsTest=n??new C({document:e,datasource:this.acordsDatasource,detallQuadern:this.detallQuadern,logger:t}),this.dashboard=i??new S({document:e,datasource:new A({acordsDatasource:this.acordsDatasource,quadernsDatasource:this.quadernsDatasource}),detallQuadern:this.detallQuadern,logger:t}),this.optionsBanner=o??new _({document:e,onDashboard:d=>this.dashboard.render(d),onListAgreements:d=>this.llistaAcordsTest.render(d)})}initialize(){this.optionsBanner.render(),this.logger?.info("Userscript inicialitzat",{url:this.document?.location?.href})}};var T=class{constructor({window:t,document:e,logger:o,controller:s}={}){this.window=t,this.document=e??t?.document,this.logger=o,this.controller=s??new N({logger:o,document:this.document})}isTopLevelWindow(){try{return this.window?.top===this.window}catch{return!1}}initialize(){return this.isTopLevelWindow()?(this.controller.initialize(),this.window.sBidPowerToys=this.controller,!0):(this.logger?.info("Inicialitzaci\xF3 omesa dins d\u2019un iframe"),!1)}};(function(){"use strict";let t=new x;new T({window,document,logger:t}).initialize()})();})();
