import type { ResultadoImportacion } from './csv.js';

const NOTA = 'Nota: los sorteos son aleatorios; este laboratorio analiza y simula, no predice.';

/** Número con dos decimales y coma decimal, sin depender del locale. */
function aEspanol2(valor: number): string {
  return valor.toFixed(2).replace('.', ',');
}

/**
 * Resumen de una importación. Espera los sorteos ordenados por fecha (lo garantiza `importarCsv`, R4.1).
 * Toda estadística va junto a su valor esperado por azar.
 */
export function formatearResumen(resultado: ResultadoImportacion): string {
  const { sorteos, errores } = resultado;
  const n = sorteos.length;
  const lineas: string[] = [`Sorteos importados: ${n}`];

  const primero = sorteos[0];
  const ultimo = sorteos[n - 1];
  if (primero && ultimo) {
    lineas.push(`Rango de fechas: ${primero.fecha} a ${ultimo.fecha}`);
  }
  lineas.push(`Filas rechazadas: ${errores.length}`);
  if (n > 0) {
    lineas.push(`Apariciones esperadas por azar de cada número (N x 6/49): ${aEspanol2((n * 6) / 49)}`);
  }
  lineas.push(NOTA);
  for (const e of errores) {
    lineas.push(`Línea ${e.linea}: [${e.codigo}] ${e.mensaje}`);
  }
  return lineas.join('\n');
}
