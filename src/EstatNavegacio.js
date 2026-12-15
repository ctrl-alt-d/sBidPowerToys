import { PREFIX, TTL_MS } from './datasources/MemoriaCau.js';

/** Vistes que es poden restaurar en obrir l'overlay. */
const VISTES = new Set(['dashboard', 'acords', 'quadern']);
const VISTES_ORIGEN = new Set(['dashboard', 'acords']);

/**
 * Desa l'estat de navegació de l'overlay (vista activa, quadern obert, scroll i
 * ordre de les taules) amb la mateixa caducitat de 10 minuts que la memòria cau.
 *
 * No desa estats de càrrega o error, el mes de l'agenda ni si l'overlay era
 * obert: només la posició de la vista.
 */
export class EstatNavegacio {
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
    this.clau = `${PREFIX}navegacio:${this.usuari}`;
    this.emmagatzematgeResolt = undefined;
  }

  /** Desa l'estat de navegació; els errors d'emmagatzematge s'ignoren. */
  desa(estat) {
    const emmagatzematge = this.emmagatzematgeSegur();
    if (!emmagatzematge) return false;
    try {
      emmagatzematge.setItem(
        this.clau,
        JSON.stringify({ desat: this.ara(), estat }),
      );
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Recupera l'estat de navegació si és vàlid i no ha caducat. Si està
   * malmès, caducat o té una forma invàlida, l'esborra i retorna `null`.
   */
  recupera() {
    const emmagatzematge = this.emmagatzematgeSegur();
    if (!emmagatzematge) return null;
    let text;
    try {
      text = emmagatzematge.getItem(this.clau);
    } catch {
      return null;
    }
    if (text === null || text === undefined) return null;

    let entrada;
    try {
      entrada = JSON.parse(text);
    } catch {
      this.esborra();
      return null;
    }
    if (
      !entrada
      || typeof entrada !== 'object'
      || Array.isArray(entrada)
      || typeof entrada.desat !== 'number'
      || !Number.isFinite(entrada.desat)
    ) {
      this.esborra();
      return null;
    }

    const ara = this.ara();
    const edat = ara - entrada.desat;
    if (edat < 0 || edat >= this.ttlMs) {
      this.esborra();
      return null;
    }
    if (!this.estatValid(entrada.estat)) {
      this.esborra();
      return null;
    }
    return entrada.estat;
  }

  /** Valida la forma mínima de l'estat desat. */
  estatValid(estat) {
    if (!estat || typeof estat !== 'object' || Array.isArray(estat)) return false;
    if (!VISTES.has(estat.vista)) return false;
    if (estat.vista === 'quadern') {
      if (typeof estat.quadernId !== 'string' || !estat.quadernId.trim()) return false;
      if (
        !Array.isArray(estat.vistesOrigen)
        || estat.vistesOrigen.length === 0
        || !estat.vistesOrigen.every(vista => VISTES_ORIGEN.has(vista))
      ) {
        return false;
      }
    }
    return true;
  }

  /** Esborra l'estat de navegació desat. */
  esborra() {
    const emmagatzematge = this.emmagatzematgeSegur();
    if (!emmagatzematge) return;
    try {
      emmagatzematge.removeItem(this.clau);
    } catch {
      // Un error d'emmagatzematge no ha d'aturar l'script.
    }
  }

  /** Retorna el `localStorage` injectat o el del navegador, si és vàlid. */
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
