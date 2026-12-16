/**
 * Utilitats de cerca d'alumnes: normalització sense majúscules ni accents i
 * coincidència de totes les paraules en qualsevol ordre.
 */

/** Text normalitzat per comparar: sense accents, majúscules ni espais sobrers. */
export function normalitzaCerca(valor) {
  return String(valor ?? '')
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLocaleLowerCase('ca')
    .trim()
    .replace(/\s+/g, ' ');
}

/** Paraules de la cerca; buit si el text no en conté cap. */
export function termesCerca(valor) {
  const text = normalitzaCerca(valor);
  return text ? text.split(' ') : [];
}

/** Cert si totes les paraules de la cerca apareixen al nom normalitzat. */
export function coincideixAlumne(nomNormalitzat, termes) {
  return termes.every(terme => nomNormalitzat.includes(terme));
}
