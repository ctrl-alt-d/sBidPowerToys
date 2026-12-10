/** Reuneix les fitxes dels quaderns presents als acords consultats. */
export class LlistaQuaderns {
  constructor({ acordsDatasource, quadernsDatasource } = {}) {
    this.acordsDatasource = acordsDatasource;
    this.quadernsDatasource = quadernsDatasource;
  }

  /**
   * Una fitxa per ID, sense filtrar per estat ni fusionar quaderns d'un alumne.
   * Consulta el curs actual i els adjacents, igual que la llista d'acords.
   * Les peticions són seqüencials i un error impedeix retornar una llista parcial.
   * Notifica el total i cada fitxa carregada mitjançant el callback opcional.
   */
  async llistaQuaderns(onProgress = () => {}) {
    const acords = await this.acordsDatasource.acordsActualsIAdjacents();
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
      quaderns.push(await this.quadernsDatasource.consultaQuadern(id, programa));
      onProgress({ carregats: quaderns.length, total });
    }
    return quaderns;
  }
}
