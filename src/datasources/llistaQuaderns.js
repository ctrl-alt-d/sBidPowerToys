import { CLAU_ACORDS, clauQuadern } from './MemoriaCau.js';

/** Reuneix les fitxes dels quaderns presents als acords consultats. */
export class LlistaQuaderns {
  constructor({ acordsDatasource, quadernsDatasource, memoriaCau = null } = {}) {
    this.acordsDatasource = acordsDatasource;
    this.quadernsDatasource = quadernsDatasource;
    this.memoriaCau = memoriaCau;
  }

  /**
   * Una fitxa per ID, sense filtrar per estat ni fusionar quaderns d'un alumne.
   * Consulta el curs actual i els adjacents, igual que la llista d'acords.
   * Les peticions són seqüencials i un error impedeix retornar una llista parcial.
   * Notifica el total i cada fitxa carregada mitjançant el callback opcional.
   *
   * Amb memòria cau, els acords i cada fitxa es desen per les seves claus. Amb
   * `forca` se'n salta la lectura per tornar-ho a consultar tot.
   */
  async llistaQuaderns(onProgress = () => {}, { forca = false } = {}) {
    const generacio = this.memoriaCau?.generacio;
    const acords = await this.obteAmbCau(
      CLAU_ACORDS,
      () => this.acordsDatasource.acordsActualsIAdjacents(),
      forca,
    );
    if (this.cauEsborrada(generacio)) return [];
    const identificadors = new Map();
    for (const acord of acords) {
      const id = String(acord.quadern_id ?? '').trim();
      if (!/^\d+$/.test(id) || /^0+$/.test(id)) continue;
      const programa = String(acord.programa ?? '').trim() || null;
      if (!identificadors.has(id) || (!identificadors.get(id) && programa)) {
        identificadors.set(id, programa);
      }
    }
    const quaderns = [];
    const total = identificadors.size;
    onProgress({ carregats: 0, total });
    for (const [id, programa] of identificadors) {
      if (this.cauEsborrada(generacio)) return quaderns;
      const quadern = await this.obteAmbCau(
        clauQuadern(id),
        () => this.quadernsDatasource.consultaQuadern(id, programa),
        forca,
      );
      if (this.cauEsborrada(generacio)) return quaderns;
      quaderns.push(quadern);
      onProgress({ carregats: quaderns.length, total });
    }
    return quaderns;
  }

  /** Cert si una esborrada de la cau ha invalidat una consulta en curs. */
  cauEsborrada(generacio) {
    return Boolean(this.memoriaCau) && this.memoriaCau.generacio !== generacio;
  }

  /** Consulta amb memòria cau si n'hi ha; si no, crida directament la consulta. */
  obteAmbCau(clau, consulta, forca) {
    if (!this.memoriaCau) return consulta();
    return this.memoriaCau.obte(clau, consulta, { forca }).then(resultat => resultat.dades);
  }
}
