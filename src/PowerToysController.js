import { OptionsBanner } from './OptionsBanner.js';
import { Acords } from './datasources/acords.js';
import { LlistaAcordsTest } from './componentsUI/LlistaAcordsTest.js';
import { Quaderns } from './datasources/quaderns.js';
import { Agenda } from './datasources/agenda.js';
import { InformesPeriodics } from './datasources/informesPeriodics.js';
import { DetallQuadern } from './componentsUI/DetallQuadern.js';
import { AgendaCalendari } from './componentsUI/AgendaCalendari.js';
import { LlistaQuaderns } from './datasources/llistaQuaderns.js';
import { Dashboard } from './componentsUI/Dashboard.js';
import { MemoriaCau, clauQuadern } from './datasources/MemoriaCau.js';
import { EstatNavegacio } from './EstatNavegacio.js';

/**
 * Connecta els datasources, els components i la navegació de les eines.
 */
export class PowerToysController {
  constructor({
    logger, document, optionsBanner, acordsDatasource, quadernsDatasource,
    agendaDatasource, informesDatasource, agendaCalendari, detallQuadern,
    llistaAcordsTest, dashboard, memoriaCau, estatNavegacio,
    emmagatzematge, ara, usuari,
  } = {}) {
    this.logger = logger;
    this.document = document;
    this.vistaBase = 'dashboard';
    this.memoriaCau = memoriaCau ?? new MemoriaCau({ emmagatzematge, usuari, ara });
    this.estatNavegacio = estatNavegacio ?? new EstatNavegacio({ emmagatzematge, usuari, ara });
    this.acordsDatasource = acordsDatasource ?? new Acords({ document });
    this.quadernsDatasource = quadernsDatasource ?? new Quaderns({ document });
    this.agendaDatasource = agendaDatasource ?? new Agenda({ document });
    this.informesDatasource = informesDatasource ?? new InformesPeriodics({ document });
    this.agendaCalendari = agendaCalendari ?? new AgendaCalendari({
      document, datasource: this.agendaDatasource, logger,
    });
    this.detallQuadern = detallQuadern ?? new DetallQuadern({
      document,
      datasource: this.quadernsDatasource,
      agendaCalendari: this.agendaCalendari,
      memoriaCau: this.memoriaCau,
      logger,
    });
    this.llistaAcordsTest = llistaAcordsTest ?? new LlistaAcordsTest({
      document,
      datasource: this.acordsDatasource,
      detallQuadern: this.detallQuadern,
      memoriaCau: this.memoriaCau,
      onCanviaVista: () => this.desaNavegacio(),
      logger,
    });
    this.dashboard = dashboard ?? new Dashboard({
      document,
      datasource: new LlistaQuaderns({
        acordsDatasource: this.acordsDatasource,
        quadernsDatasource: this.quadernsDatasource,
        memoriaCau: this.memoriaCau,
      }),
      detallQuadern: this.detallQuadern,
      agenda: this.agendaDatasource,
      informes: this.informesDatasource,
      memoriaCau: this.memoriaCau,
      onCanviaVista: () => this.desaNavegacio(),
      logger,
    });
    this.optionsBanner = optionsBanner ?? new OptionsBanner({
      document,
      memoriaCau: this.memoriaCau,
      estatNavegacio: this.estatNavegacio,
      onDashboard: (container, opcions) => {
        this.vistaBase = 'dashboard';
        return this.dashboard.render(container, opcions);
      },
      onListAgreements: (container, opcions) => {
        this.vistaBase = 'acords';
        return this.llistaAcordsTest.render(container, opcions);
      },
      onRestaurar: (estat, container) => this.restauraNavegacio(estat, container),
      onRecarregaTot: () => this.recarregaTot(),
      onDesaNavegacio: () => this.desaNavegacio(),
    });
  }

  /** Noms dels alumnes carregats al Dashboard; pensat per cridar-lo des de la consola. */
  nomsAlumnes() {
    return this.dashboard.nomsAlumnes();
  }

  /** Estat de navegació actual: vista, quadern obert, scroll i ordre de taules. */
  estatActual() {
    const content = this.optionsBanner?.content ?? null;
    const scroll = content?.scrollTop ?? 0;
    const detallObert = Boolean(
      this.detallQuadern?.root
      && content?.contains?.(this.detallQuadern.root),
    );
    if (detallObert) {
      const quadernId = String(this.detallQuadern.acord?.quadern_id ?? '');
      if (quadernId) {
        const origen = this.vistaBase === 'acords' ? 'acords' : 'dashboard';
        return {
          vista: 'quadern',
          quadernId,
          vistesOrigen: [origen],
          scroll,
          scrollOrigen: origen === 'acords'
            ? (this.llistaAcordsTest?.scrollLlista ?? 0)
            : (this.dashboard?.scrollLlista ?? 0),
          ordre: origen === 'dashboard' ? (this.dashboard?.ordreDesat?.() ?? {}) : {},
          cerca: origen === 'acords'
            ? (this.llistaAcordsTest?.searchInput?.value ?? '')
            : (this.dashboard?.searchInput?.value ?? ''),
        };
      }
    }
    if (this.vistaBase === 'acords') {
      return {
        vista: 'acords',
        quadernId: null,
        vistesOrigen: [],
        scroll,
        ordre: {},
        cerca: this.llistaAcordsTest?.searchInput?.value ?? '',
      };
    }
    return {
      vista: 'dashboard',
      quadernId: null,
      vistesOrigen: [],
      scroll,
      ordre: this.dashboard?.ordreDesat?.() ?? {},
      cerca: this.dashboard?.searchInput?.value ?? '',
    };
  }

  /** Desa l'estat de navegació actual. */
  desaNavegacio() {
    this.estatNavegacio?.desa(this.estatActual());
  }

  /**
   * Restaura la vista desada des de la memòria cau. Si falta qualsevol dada,
   * retorna `false` perquè l'overlay torni al Dashboard i descarti l'estat.
   */
  restauraNavegacio(estat, container) {
    if (!estat || !container) return false;
    if (estat.vista === 'dashboard') {
      this.vistaBase = 'dashboard';
      return this.dashboard.restaura(container, estat) === true;
    }
    if (estat.vista === 'acords') {
      this.vistaBase = 'acords';
      return this.llistaAcordsTest.restaura(container, estat) === true;
    }
    if (estat.vista === 'quadern') {
      const id = String(estat.quadernId ?? '');
      if (!id) return false;
      const fitxa = this.memoriaCau?.llegeix?.(clauQuadern(id));
      if (!fitxa) return false;
      const origen = estat.vistesOrigen?.[0] === 'acords' ? 'acords' : 'dashboard';
      const scroll = Number.isFinite(estat.scroll) ? estat.scroll : 0;
      const scrollOrigen = Number.isFinite(estat.scrollOrigen) ? estat.scrollOrigen : 0;
      if (origen === 'acords') {
        if (!this.llistaAcordsTest.restaura(container, { ...estat, scroll: scrollOrigen })) return false;
        const acord = this.llistaAcordsTest.acordPerQuadern?.(id);
        if (!acord) return false;
        this.vistaBase = 'acords';
        this.llistaAcordsTest.obreQuadern(acord);
      } else {
        if (!this.dashboard.restaura(container, { ...estat, scroll: scrollOrigen })) return false;
        const quadern = this.dashboard.quadernPerId?.(id);
        if (!quadern) return false;
        this.vistaBase = 'dashboard';
        this.dashboard.obreQuadern(quadern);
      }
      const content = this.optionsBanner?.content ?? container;
      if (content) content.scrollTop = scroll;
      return true;
    }
    return false;
  }

  /** Esborra la cau i l'estat de navegació; el botó recarregarà el Dashboard. */
  recarregaTot() {
    this.memoriaCau?.esborraTot?.();
    this.estatNavegacio?.esborra?.();
    // La cerca es buida també, sense desar res a mig procés.
    this.dashboard?.netejaCerca?.({ desa: false });
    this.llistaAcordsTest?.netejaCerca?.({ desa: false });
    this.vistaBase = 'dashboard';
  }

  initialize() {
    this.optionsBanner.render();
    this.logger?.info('Userscript inicialitzat', {
      url: this.document?.location?.href,
    });
  }
}
