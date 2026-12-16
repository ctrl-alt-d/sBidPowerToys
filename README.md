<div align="center">

# 🧰 sBid PowerToys

**El seguiment de l'estada a l'empresa de tot el teu alumnat, en una sola pantalla.**

[![Instal·la](https://img.shields.io/badge/Instal·la-sBid_PowerToys-0d6efd?style=for-the-badge&logo=tampermonkey&logoColor=white)](https://raw.githubusercontent.com/ctrl-alt-d/sBidPowerToys/main/dist/script.user.js)

[Què fa](#-què-fa) · [Instal·lació](#-installació) · [Com es fa servir](#-com-es-fa-servir) · [Privacitat](#-privacitat) · [Crèdits](#-crèdits)

</div>

![Dashboard amb els quaderns agrupats per estudi i estat, amb el progrés i els dies no informats de cada alumne](doc/imatges/dashboard.png)

sBid PowerToys afegeix un botó a [sBid](https://www.empresaiformacio.org/sBid)
que reuneix la informació que normalment has d'anar a buscar quadern per
quadern: qui va al dia, qui s'ha encallat i què tens pendent de validar.

## ✨ Què fa

- 📊 **Tots els quaderns d'un cop d'ull**, agrupats per estudi i estat, amb els
  pendents al principi.
- ⏱️ **Progrés de les hores**: informades, que falten per informar i pendents de
  validar.
- 📅 **Dies no informats**: quants dies té cada alumne per omplir i quin és
  l'últim que va marcar.
- 📝 **Informes mensuals**: un xip per mes, verd si està realitzat, gris si està
  pendent i vermell si ja ha passat la data.
- ⚠️ **Avisos** quan hi ha informes mensuals endarrerits.
- 🔀 **Ordenació** per alumne, progrés o dies no informats.
- 🔍 **Cerca d'alumnes**: filtra el Dashboard i la llista d'acords pel nom, sense
  distingir majúscules ni accents.
- ⚡ **Cache de 10 minuts** al navegador: en reobrir es restaura l'última vista
  (fins i tot la fitxa d'un alumne) i es mostra l'antiguitat de les dades
  («fa 4 min»). El botó **Recarrega tot** descarta la cau i torna a consultar
  totes les dades.

## ✨ Què no fa

- No està adaptat per a modalitat intensiva, cap developer del projecte, per ara, té alumne en intensiva, sabem que no funciona però no sabem per què 🤦‍♀️.

### La fitxa de cada alumne

Clica un nom per veure'n les hores, tots els acords i l'agenda mensual, i passa
d'un alumne a l'altre sense tornar a la llista.

![Fitxa d'un alumne amb les hores, els acords i el calendari de l'agenda](doc/imatges/fitxa.png)

<sub>Les dades de les captures són inventades.</sub>

## 🚀 Instal·lació

1. Instal·la l'extensió [Tampermonkey](https://www.tampermonkey.net/) al
   navegador.
2. A Chrome, Edge o Brave, obre els detalls de l'extensió Tampermonkey i activa
   **«Permet els scripts d'usuari»** (en versions més antigues, el **mode de
   desenvolupador** de la pàgina d'extensions).
3. Obre **[l'script de sBid PowerToys](https://raw.githubusercontent.com/ctrl-alt-d/sBidPowerToys/main/dist/script.user.js)**
   i, a la pàgina de Tampermonkey que apareix, prem **Instal·la**.
4. Entra a [sBid](https://www.empresaiformacio.org/sBid) o recarrega la pàgina si
   ja la tenies oberta.

Per actualitzar-lo, torna a obrir l'enllaç del pas 3. Tampermonkey també pot
buscar les versions noves automàticament.

## 👆 Com es fa servir

1. Inicia sessió a sBid com sempre.
2. Prem el botó **sBidPowerToys** de la part superior de la pàgina.
3. Espera que es carreguin els quaderns: si en tens molts, pot trigar una mica.
   Les dades es guarden 10 minuts al navegador; si has d'obtenir-les de nou
   abans, prem **Recarrega tot** a la capçalera. En tancar sessió o detectar la
   pàgina d'inici de sessió, la cau es neteja.

**El botó està desactivat?** Cal que iniciïs sessió a sBid.
**No apareix?** Comprova que Tampermonkey i l'script estiguin activats i repassa
el pas 2 de la instal·lació.

## 🔒 Privacitat

L'script funciona dins del teu navegador, amb la teva sessió de sBid. Només
consulta dades de sBid: no modifica cap quadern ni envia res a tercers. L'únic
efecte que pots notar és que les cerques canviïn els filtres que tenies posats a
sBid.

## 💛 Crèdits

Fet per **[Anna Moncusi](https://github.com/annaMoncusiJ)** i **[Dani Herrera](https://github.com/ctrl-alt-d)**

Projecte independent, sense vinculació oficial amb sBid. Llicència MIT.

---

Has trobat un error o tens una idea?
[Obre una incidència](https://github.com/ctrl-alt-d/sBidPowerToys/issues), sense
incloure-hi dades reals d'alumnes.
Vols col·laborar-hi? Llegeix la [guia per a desenvolupadors](README.developers.md).
