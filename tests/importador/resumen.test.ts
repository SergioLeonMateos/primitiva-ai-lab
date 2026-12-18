import { describe, expect, it } from 'vitest';
import type { Sorteo } from '../../src/dominio/sorteo.js';
import type { ResultadoImportacion } from '../../src/importador/csv.js';
import { formatearResumen } from '../../src/importador/resumen.js';

function sorteo(fecha: string): Sorteo {
  return { fecha, numeros: [1, 2, 3, 4, 5, 6], complementario: 7, reintegro: 0 };
}

const NOTA = 'Nota: los sorteos son aleatorios; este laboratorio analiza y simula, no predice.';

const conTres: ResultadoImportacion = {
  sorteos: [sorteo('2026-01-01'), sorteo('2026-01-03'), sorteo('2026-02-05')],
  errores: [],
};

function lineas(r: ResultadoImportacion): string[] {
  return formatearResumen(r).split('\n');
}

describe('formatearResumen', () => {
  it('[R5.1] muestra el número de sorteos importados', () => {
    expect(lineas(conTres)).toContain('Sorteos importados: 3');
  });

  it('[R5.1] muestra el rango de fechas con la primera y la última fecha', () => {
    expect(lineas(conTres)).toContain('Rango de fechas: 2026-01-01 a 2026-02-05');
  });

  it('[R5.1] muestra el número de filas rechazadas', () => {
    const r: ResultadoImportacion = {
      ...conTres,
      errores: [
        { linea: 4, codigo: 'FECHA_INVALIDA', mensaje: 'x' },
        { linea: 7, codigo: 'NUMERO_INVALIDO', mensaje: 'y' },
      ],
    };
    expect(lineas(r)).toContain('Filas rechazadas: 2');
  });

  it('[R5.2] muestra las apariciones esperadas por azar N x 6/49 con dos decimales y coma decimal', () => {
    // 3 * 6 / 49 = 0,3673...
    expect(lineas(conTres)).toContain('Apariciones esperadas por azar de cada número (N x 6/49): 0,37');
  });

  it('[R5.2] el valor esperado crece con N (100 sorteos → 12,24)', () => {
    const cien: ResultadoImportacion = {
      sorteos: Array.from({ length: 100 }, (_, i) => sorteo(`2026-01-01`)),
      errores: [],
    };
    expect(lineas(cien)).toContain('Apariciones esperadas por azar de cada número (N x 6/49): 12,24');
  });

  it('[R5.3] muestra siempre la nota de que no se predice', () => {
    expect(lineas(conTres)).toContain(NOTA);
    expect(lineas({ sorteos: [], errores: [] })).toContain(NOTA);
  });

  it('[R5.4] sin sorteos omite el rango de fechas y las apariciones esperadas', () => {
    const texto = formatearResumen({ sorteos: [], errores: [] });
    expect(texto).toContain('Sorteos importados: 0');
    expect(texto).toContain('Filas rechazadas: 0');
    expect(texto).not.toContain('Rango de fechas');
    expect(texto).not.toContain('Apariciones esperadas');
  });

  it('[R5.5] lista cada fila rechazada como "Línea L: [CODIGO] mensaje"', () => {
    const r: ResultadoImportacion = {
      sorteos: [],
      errores: [
        { linea: 4, codigo: 'FECHA_INVALIDA', mensaje: 'La fecha no es válida.' },
        { linea: 9, codigo: 'NUMERO_REPETIDO', mensaje: 'Hay números repetidos.' },
      ],
    };
    const l = lineas(r);
    expect(l).toContain('Línea 4: [FECHA_INVALIDA] La fecha no es válida.');
    expect(l).toContain('Línea 9: [NUMERO_REPETIDO] Hay números repetidos.');
  });
});
