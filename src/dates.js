/** Dates i formats compartits pels components del userscript. */

/** Data ISO (YYYY-MM-DD) d'avui segons el rellotge del client. */
export function dataAvui() {
  const ara = new Date();
  const mes = String(ara.getMonth() + 1).padStart(2, '0');
  const dia = String(ara.getDate()).padStart(2, '0');
  return `${ara.getFullYear()}-${mes}-${dia}`;
}

/**
 * Data ISO (YYYY-MM-DD) en format curt DD/MM/YYYY. Si no té aquest format,
 * retorna el valor en text (`'—'` si és null).
 */
export function dataCurta(data) {
  const coincidencia = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(data ?? ''));
  if (!coincidencia) return String(data ?? '—');
  const [, any, mes, dia] = coincidencia;
  return `${dia}/${mes}/${any}`;
}
