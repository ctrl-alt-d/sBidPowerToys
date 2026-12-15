/**
 * Dades inventades per al playground. Cap nom, ID ni data correspon a sBid:
 * només reprodueixen la forma dels contractes dels datasources
 * (`Quadern`, `Acord` i la resposta `dia-classe` de l'agenda).
 */

const PROGRAMA = '547';
const ESTUDIS = {
  DAM: 'CFPS ICB0 - Desenvolupament d’aplicacions multiplataforma',
  SMX: 'CFPM IC10 - Sistemes microinformàtics i xarxes',
};

/** Any d'inici del curs escolar que conté la data indicada. */
function anyInici(avui) {
  return avui.getMonth() >= 8 ? avui.getFullYear() : avui.getFullYear() - 1;
}

const curs = any => `${any}/${any + 1}`;

/**
 * Casos pensats per provar la interfície: progrés baix, mitjà i complet,
 * hores amb minuts, més de 40 h pendents de validar, comptadors absents,
 * incidències als acords, un alumne amb dos quaderns i agendes diferents.
 * `diesSenseMarcar`: dies des de l'últim dia marcat (null = mai n'ha marcat cap).
 */
const CASOS = [
  { alumne: 'Albà Ferrer, Jana', estudi: 'DAM', estat: 'Obert', curriculars: 515, exempcio: 0, informades: 316, validades: 272, diesSenseMarcar: 1 },
  { alumne: 'Bosch Vila, Pol', estudi: 'DAM', estat: 'Obert', curriculars: 515, exempcio: 0, informades: 89.25, validades: 40, diesSenseMarcar: 4, incidencia: 'baixa' },
  { alumne: 'Casals Roure, Ona', estudi: 'DAM', estat: 'Obert', curriculars: 515, exempcio: 25, informades: 380, validades: 380, diesSenseMarcar: 0 },
  { alumne: 'Domènech Prat, Biel', estudi: 'DAM', estat: 'Obert', curriculars: 515, exempcio: 0, informades: 24, validades: 0, diesSenseMarcar: 23 },
  { alumne: 'Esteve Camps, Laia', estudi: 'DAM', estat: 'Obert', curriculars: 515, exempcio: 50, informades: 257.5, validades: 250, diesSenseMarcar: 2, acordAnterior: true },
  { alumne: 'Font Serra, Arnau', estudi: 'DAM', estat: 'Pendent', curriculars: 515, exempcio: 0, informades: 0, validades: 0, diesSenseMarcar: null, senseAcordEnCurs: true },
  { alumne: 'Grau Molins, Martina', estudi: 'DAM', estat: 'Qualificat', curriculars: 515, exempcio: 0, senseComptadors: true, diesSenseMarcar: 190, qualificat: true },
  { alumne: 'Homs Piqué, Nil', estudi: 'DAM', estat: 'Qualificat', curriculars: 515, exempcio: 0, senseComptadors: true, diesSenseMarcar: 200, qualificat: true },
  { alumne: 'Iglesias Mas, Aina', estudi: 'SMX', estat: 'Obert', curriculars: 383, exempcio: 0, informades: 120, validades: 64, diesSenseMarcar: 3 },
  { alumne: 'Jové Batlle, Marc', estudi: 'SMX', estat: 'Obert', curriculars: 383, exempcio: 0, informades: 383, validades: 340, diesSenseMarcar: 6, incidencia: 'finalitzacio' },
  { alumne: 'Llopis Sala, Queralt', estudi: 'SMX', estat: 'Obert', curriculars: 383, exempcio: 0, informades: 201.5, validades: 201.5, diesSenseMarcar: 1 },
  { alumne: 'Mir Ventura, Jan', estudi: 'SMX', estat: 'Obert', curriculars: 383, exempcio: 0, informades: 56, validades: 8, diesSenseMarcar: 11, incidencia: 'anullat' },
  { alumne: 'Mir Ventura, Jan', estudi: 'DAM', estat: 'Pendent', curriculars: 515, exempcio: 0, informades: 0, validades: 0, diesSenseMarcar: 11, senseAcordEnCurs: true, mateixAlumne: true },
  { alumne: 'Nadal Coll, Emma', estudi: 'SMX', estat: 'Pendent', curriculars: 383, exempcio: 0, informades: 0, validades: 0, diesSenseMarcar: null, senseAcordEnCurs: true },
  { alumne: 'Oliva Riba, Pau', estudi: 'SMX', estat: 'Qualificat', curriculars: 383, exempcio: 0, senseComptadors: true, diesSenseMarcar: 185, qualificat: true },
];

const hores = valor => `${String(valor).replace('.', ',')}h`;

function acordsDe(cas, index, any) {
  const base = 880000 + index * 37;
  const acords = [];
  if (cas.acordAnterior || cas.qualificat) {
    acords.push({
      curs: curs(any - 1), document: `${base - 1} / FP${base - 1}`,
      dates: `de 15/09/${any - 1} a 29/05/${any}`,
      estat: cas.qualificat ? 'Finalitzat' : 'Tancat',
      dades_reals: cas.qualificat ? cas.curriculars : 180, dades_estimades: cas.qualificat ? cas.curriculars : 180,
      accions: ['Acord', 'Seguiment'],
    });
  }
  if (cas.qualificat) return acords;
  if (cas.incidencia === 'anullat') {
    acords.push({
      curs: curs(any), document: `${base} / FP${base}`,
      dates: `de 14/09/${any} a 01/01/1900 Data d'anul·lació: 21/09/${any}`,
      estat: 'Anul·lat', dades_reals: 0, dades_estimades: 383, accions: ['Acord'],
    });
  }
  const estimades = Math.round(cas.curriculars * (1 - cas.exempcio / 100));
  const dates = {
    baixa: `de 14/09/${any} a 28/05/${any + 1} Baixa: del 02/11/${any} al 13/11/${any}`,
    finalitzacio: `de 14/09/${any} a 28/05/${any + 1} Finalització ant.: 04/12/${any}`,
  }[cas.incidencia] ?? `de 14/09/${any} a 28/05/${any + 1}`;
  acords.push({
    curs: curs(any), document: `${base + 1} / FP${base + 1}`, dates,
    estat: cas.senseAcordEnCurs ? 'Esborrany' : 'En curs',
    dades_reals: cas.informades ?? null, dades_estimades: estimades,
    accions: cas.senseAcordEnCurs ? ['Acord'] : ['Acord', 'Seguiment', 'Valoració'],
  });
  return acords;
}

/** @returns {import('../src/datasources/quaderns.js').Quadern[]} */
export function quadernsFalsos(avui = new Date()) {
  const any = anyInici(avui);
  const alumnes = new Map();
  return CASOS.map((cas, index) => {
    if (!alumnes.has(cas.alumne)) alumnes.set(cas.alumne, String(2400000 + index * 113));
    const total = Math.round(cas.curriculars * (1 - cas.exempcio / 100));
    const comptadors = cas.senseComptadors
      ? { hores_informades: null, hores_validades: null, hores_restants_per_informar: null, hores_restants_per_validar: null }
      : {
        hores_informades: cas.informades,
        hores_validades: cas.validades,
        hores_restants_per_informar: Math.max(total - cas.informades, 0),
        hores_restants_per_validar: cas.informades - cas.validades,
      };
    return {
      quadern_id: String(2090000 + index * 211),
      programa: PROGRAMA,
      alumne_id: alumnes.get(cas.alumne),
      dades: {
        'Estat Quadern': cas.estat,
        'Alumne/a': cas.alumne,
        Estudi: ESTUDIS[cas.estudi],
        'Data primera matricula': curs(any - 1),
        "Hores curriculars de l'estada a l'empresa": hores(cas.curriculars),
        Exempció: `${cas.exempcio}%`,
      },
      ...comptadors,
      acords: acordsDe(cas, index, any),
      qualificacio: cas.qualificat
        ? { "Superació de l'estada": 'SUPERAT', Observacions: '' }
        : {},
      resolucions: cas.exempcio ? `Exempció del ${cas.exempcio}% resolta favorablement.` : '',
      reconeixements: '',
      // Només per al playground: governa l'agenda falsa.
      diesSenseMarcar: cas.diesSenseMarcar,
    };
  });
}

/** Acords de la llista (un per acord de cada quadern), amb la forma d'`Acord`. */
export function acordsFalsos(quaderns) {
  return quaderns.flatMap(quadern => quadern.acords.map(acord => {
    const [, inici = '', fi = ''] = /de (\S+) a (\S+)/.exec(acord.dates) ?? [];
    const codi = acord.document.split(' / ')[0];
    return {
      codi,
      curs: acord.curs,
      estudi: quadern.dades.Estudi,
      tipus: 'FCT',
      estat: acord.estat,
      data_inici: inici,
      data_fi: fi,
      alumne: quadern.dades['Alumne/a'],
      responsabilitat_ss: 'Centre',
      codi_provisional: `FP${codi}`,
      programa: quadern.programa,
      quadern_id: quadern.quadern_id,
    };
  }));
}

const FESTIUS = new Set(['01-01', '01-06', '05-01', '06-24', '09-11', '10-12', '11-01', '12-06', '12-08', '12-25', '12-26']);

/**
 * Resposta `dia-classe,...` d'un mes de l'agenda, igual que la de sBid.
 * Marca els dies feiners des de l'inici del curs fins a l'últim dia marcat,
 * amb alguna absència, i deixa com a «tasques» els dies posteriors fins avui.
 */
export function respostaAgendaFalsa(diesSenseMarcar, mes, avui = new Date()) {
  const any = Number(mes.slice(0, 4));
  const numero = Number(mes.slice(4, 6));
  const inici = new Date(anyInici(avui), 8, 14);
  const avuiNet = new Date(avui.getFullYear(), avui.getMonth(), avui.getDate());
  const ultim = diesSenseMarcar === null ? null
    : new Date(avuiNet.getFullYear(), avuiNet.getMonth(), avuiNet.getDate() - diesSenseMarcar);
  const parts = [];
  const diesMes = new Date(any, numero, 0).getDate();
  for (let dia = 1; dia <= diesMes; dia += 1) {
    const data = new Date(any, numero - 1, dia);
    const clau = `${String(numero).padStart(2, '0')}-${String(dia).padStart(2, '0')}`;
    if (FESTIUS.has(clau)) {
      parts.push(`${dia}-AgCellFesta`);
      continue;
    }
    const feiner = data.getDay() >= 1 && data.getDay() <= 5;
    if (!feiner || data < inici || data > avuiNet) continue;
    if (ultim && data <= ultim) {
      parts.push(`${dia}-${(dia * 7 + numero) % 19 === 0 ? 'AgCellBaixa' : 'AgCellInfo'}`);
    } else {
      parts.push(`${dia}-AgCellData`);
    }
  }
  return `\n  ${parts.join(',')}`;
}

/**
 * Informes mensuals inventats d'un quadern amb acord en curs: un per mes des
 * de l'inici del curs. Els antics estan signats, els recents omplerts i el
 * mes actual pendent; qui fa temps que no marca dies té mesos endarrerits.
 * @returns {import('../src/componentsUI/InformesMensuals.js').InformeMensual[]}
 */
export function informesFalsos(quadern, avui = new Date()) {
  if (!quadern?.acords.some(acord => acord.estat === 'En curs')) return [];
  const mesos = [];
  for (let data = new Date(anyInici(avui), 8, 1); data <= avui; data = new Date(data.getFullYear(), data.getMonth() + 1, 1)) {
    mesos.push(`${data.getFullYear()}${String(data.getMonth() + 1).padStart(2, '0')}`);
  }
  const endarrerits = quadern.diesSenseMarcar > 20 ? 2 : quadern.diesSenseMarcar > 5 ? 1 : 0;
  return mesos.map((mes, index) => {
    const desDelFinal = mesos.length - 1 - index;
    if (desDelFinal === 0) return { mes, estat: 'pendent', text: 'Pendent' };
    if (desDelFinal <= endarrerits) return { mes, estat: 'pendent', text: 'Pendent' };
    if (desDelFinal <= endarrerits + 1) return { mes, estat: 'omplert', text: "Omplert per l'alumne" };
    return { mes, estat: 'signat', text: 'Signat' };
  });
}
