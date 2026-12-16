/** Prefix comú de totes les claus que sBid PowerToys desa al navegador. */
export const PREFIX = 'sbid-powertoys:v1:';

/** Temps de vida per defecte de les dades desades: 10 minuts. */
export const TTL_MS = 600_000;

/** Claus de les vistes i de les fitxes dins de la memòria cau. */
export const CLAU_DASHBOARD = 'dashboard';
export const CLAU_ACORDS = 'acords';

/** Clau d'una fitxa de quadern pel seu ID intern. */
export const clauQuadern = quadernId => `quadern:${quadernId}`;

/**
 * Memòria cau de dades a `localStorage` amb caducitat.
 *
 * Cada entrada es desa com a JSON `{ desat, dades }` i es llegeix fent una
 * còpia nova. Només es desen resultats correctes de la consulta; els errors es
 * propaguen sense deixar res desat. Una llista buida és un resultat vàlid i es
 * desa igualment.
 */
export class MemoriaCau {
  constructor({
    emmagatzematge,
    usuari = 'anonim',
    ara = () => Date.now(),
    ttlMs = TTL_MS,
  } = {}) {
    this.emmagatzematge = emmagatzematge;
    this.usuari = String(usuari || 'anonim');
    this.ara = ara;
    this.ttlMs = ttlMs;
    this.generacio = 0;
    this.emmagatzematgeResolt = undefined;
  }

  /** Clau completa al `localStorage` per a una clau lògica. */
  clauCompleta(clau) {
    return `${PREFIX}${this.usuari}:${clau}`;
  }

  /**
   * Retorna el resultat de `consulta` aprofitant la cau si n'hi ha una entrada
   * vàlida i no es força. Retorna `{ dades, deCau, minuts }`, on `minuts` és
   * l'antiguitat arrodonida cap avall (0 si les dades són fresques).
   */
  async obte(clau, consulta, { forca = false } = {}) {
    if (!forca) {
      const entrada = this.llegeix(clau);
      if (entrada) {
        return { dades: entrada.dades, deCau: true, minuts: entrada.minuts };
      }
    }
    const generacio = this.generacio;
    const dades = await consulta();
    if (generacio === this.generacio) {
      this.desa(clau, dades);
    }
    return { dades, deCau: false, minuts: 0 };
  }

  /**
   * Llegeix una entrada vàlida sense consultar res. Retorna `{ dades, minuts }`
   * o `null` si no existeix, ha caducat o està malmesa. Les entrades invàlides
   * s'esborren.
   */
  llegeix(clau) {
    const emmagatzematge = this.emmagatzematgeSegur();
    if (!emmagatzematge) return null;
    const clauCompleta = this.clauCompleta(clau);
    let text;
    try {
      text = emmagatzematge.getItem(clauCompleta);
    } catch {
      return null;
    }
    if (text === null || text === undefined) return null;

    let entrada;
    try {
      entrada = JSON.parse(text);
    } catch {
      this.esborraClau(clauCompleta);
      return null;
    }
    if (
      !entrada
      || typeof entrada !== 'object'
      || Array.isArray(entrada)
      || typeof entrada.desat !== 'number'
      || !Number.isFinite(entrada.desat)
      || !Object.prototype.hasOwnProperty.call(entrada, 'dades')
    ) {
      this.esborraClau(clauCompleta);
      return null;
    }

    const ara = this.ara();
    const edat = ara - entrada.desat;
    if (edat < 0 || edat >= this.ttlMs) {
      this.esborraClau(clauCompleta);
      return null;
    }
    return {
      dades: entrada.dades,
      minuts: Math.floor(edat / 60_000),
    };
  }

  /** Desa un resultat; qualsevol error d'emmagatzematge s'ignora. */
  desa(clau, dades) {
    const emmagatzematge = this.emmagatzematgeSegur();
    if (!emmagatzematge) return false;
    try {
      emmagatzematge.setItem(
        this.clauCompleta(clau),
        JSON.stringify({ desat: this.ara(), dades }),
      );
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Esborra totes les claus amb el prefix de sBid PowerToys, també les de
   * l'estat de navegació, i deixa intactes les claus de sBid. Incrementa la
   * generació perquè cap consulta iniciada abans no es desi després.
   */
  esborraTot() {
    this.generacio += 1;
    const emmagatzematge = this.emmagatzematgeSegur();
    if (!emmagatzematge) return;
    const claus = [];
    try {
      for (let index = 0; index < emmagatzematge.length; index += 1) {
        const clau = emmagatzematge.key(index);
        if (typeof clau === 'string' && clau.startsWith(PREFIX)) claus.push(clau);
      }
    } catch {
      return;
    }
    for (const clau of claus) {
      this.esborraClau(clau);
    }
  }

  /** Esborra una clau completa concret sense fer caure l'script. */
  esborraClau(clauCompleta) {
    const emmagatzematge = this.emmagatzematgeSegur();
    if (!emmagatzematge) return;
    try {
      emmagatzematge.removeItem(clauCompleta);
    } catch {
      // Un error d'emmagatzematge no ha d'aturar l'script.
    }
  }

  /**
   * Retorna el `localStorage` injectat o el del navegador. Si és inaccessible o
   * s'ha desactivat explícitament (`null`), retorna `null`.
   */
  emmagatzematgeSegur() {
    if (this.emmagatzematge !== undefined) {
      return this.validaEmmagatzematge(this.emmagatzematge);
    }
    if (this.emmagatzematgeResolt === undefined) {
      try {
        this.emmagatzematgeResolt = globalThis.localStorage ?? null;
      } catch {
        this.emmagatzematgeResolt = null;
      }
    }
    return this.validaEmmagatzematge(this.emmagatzematgeResolt);
  }

  validaEmmagatzematge(emmagatzematge) {
    if (
      !emmagatzematge
      || typeof emmagatzematge.getItem !== 'function'
      || typeof emmagatzematge.setItem !== 'function'
      || typeof emmagatzematge.removeItem !== 'function'
    ) {
      return null;
    }
    return emmagatzematge;
  }
}
