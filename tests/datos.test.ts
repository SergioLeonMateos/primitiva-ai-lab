import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { importarCsv } from '../src/importador/csv.js';

function leer(nombre: string): string {
  return readFileSync(new URL(`../data/${nombre}`, import.meta.url), 'utf8');
}

describe('datos de ejemplo (sintéticos)', () => {
  it('[R1.1] sorteos-sinteticos.csv se importa completo y sin errores', () => {
    const r = importarCsv(leer('sorteos-sinteticos.csv'));
    expect(r.errores).toEqual([]);
    expect(r.sorteos).toHaveLength(40);
  });

  it('[R4.3] sorteos-con-errores.csv conserva las filas válidas e informa de cada fila inválida', () => {
    const r = importarCsv(leer('sorteos-con-errores.csv'));
    expect(r.sorteos.map((s) => s.fecha)).toEqual(['2026-01-01', '2026-01-03', '2026-01-08']);
    expect(r.errores.map((e) => e.codigo)).toEqual([
      'FECHA_DUPLICADA',
      'FECHA_INVALIDA',
      'NUMERO_REPETIDO',
      'COMPLEMENTARIO_INVALIDO',
      'NUMERO_INVALIDO',
      'REINTEGRO_INVALIDO',
      'COLUMNAS_INCORRECTAS',
    ]);
  });
});
