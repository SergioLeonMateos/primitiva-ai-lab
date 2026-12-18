import { describe, expect, it } from 'vitest';
import { importarCsv } from '../../src/importador/csv.js';

const CABECERA = 'fecha,n1,n2,n3,n4,n5,n6,complementario,reintegro';
const FILA = '2026-01-01,3,14,22,31,40,47,9,5';

describe('importarCsv: cabecera', () => {
  it('[R1.1] procesa como sorteos las líneas posteriores a la cabecera correcta', () => {
    const r = importarCsv(`${CABECERA}\n${FILA}\n`);
    expect(r.errores).toEqual([]);
    expect(r.sorteos).toEqual([
      { fecha: '2026-01-01', numeros: [3, 14, 22, 31, 40, 47], complementario: 9, reintegro: 5 },
    ]);
  });

  it('[R1.1] una cabecera sin filas da cero sorteos y cero errores', () => {
    expect(importarCsv(CABECERA)).toEqual({ sorteos: [], errores: [] });
  });

  it('[R1.2] una cabecera incorrecta da cero sorteos y un único error CABECERA_INVALIDA en su línea', () => {
    const r = importarCsv(`fecha,a,b\n${FILA}\n`);
    expect(r.sorteos).toEqual([]);
    expect(r.errores).toHaveLength(1);
    expect(r.errores[0]).toMatchObject({ linea: 1, codigo: 'CABECERA_INVALIDA' });
  });

  it.each(['', '\n\n', '   \n'])('[R1.2] el texto sin líneas no vacías (%j) da CABECERA_INVALIDA en la línea 1', (texto) => {
    const r = importarCsv(texto);
    expect(r.sorteos).toEqual([]);
    expect(r.errores).toHaveLength(1);
    expect(r.errores[0]).toMatchObject({ linea: 1, codigo: 'CABECERA_INVALIDA' });
  });

  it('[R1.2] informa de la línea real de la cabecera cuando va precedida de líneas en blanco', () => {
    const r = importarCsv(`\n\nnada\n${FILA}`);
    expect(r.errores).toHaveLength(1);
    expect(r.errores[0]).toMatchObject({ linea: 3, codigo: 'CABECERA_INVALIDA' });
  });
});

describe('importarCsv: formato del texto', () => {
  it('[R1.3] ignora las líneas en blanco, también antes de la cabecera', () => {
    const r = importarCsv(`\n${CABECERA}\n\n${FILA}\n\n`);
    expect(r.errores).toEqual([]);
    expect(r.sorteos).toHaveLength(1);
  });

  it('[R1.3] acepta saltos de línea CRLF', () => {
    const r = importarCsv(`${CABECERA}\r\n${FILA}\r\n`);
    expect(r.errores).toEqual([]);
    expect(r.sorteos).toHaveLength(1);
  });

  it('[R1.3] acepta una última línea sin salto de línea', () => {
    expect(importarCsv(`${CABECERA}\n${FILA}`).sorteos).toHaveLength(1);
  });

  it('[R1.4] ignora la marca BOM de UTF-8 al principio del texto', () => {
    const r = importarCsv(`\uFEFF${CABECERA}\n${FILA}`);
    expect(r.errores).toEqual([]);
    expect(r.sorteos).toHaveLength(1);
  });
});

describe('importarCsv: filas', () => {
  it.each([
    ['faltan campos', '2026-01-01,3,14,22,31,40,47,9'],
    ['sobran campos', '2026-01-01,3,14,22,31,40,47,9,5,1'],
    ['fila de una sola columna', '2026-01-01'],
  ])('[R2.2] rechaza con COLUMNAS_INCORRECTAS la fila donde %s', (_caso, fila) => {
    const r = importarCsv(`${CABECERA}\n${fila}`);
    expect(r.sorteos).toEqual([]);
    expect(r.errores).toHaveLength(1);
    expect(r.errores[0]).toMatchObject({ linea: 2, codigo: 'COLUMNAS_INCORRECTAS' });
  });

  it('[R2.1] ordena los números principales de cada fila', () => {
    const r = importarCsv(`${CABECERA}\n2026-01-01,47,3,40,14,31,22,9,5`);
    expect(r.sorteos[0]?.numeros).toEqual([3, 14, 22, 31, 40, 47]);
  });
});

describe('importarCsv: duplicados', () => {
  it('[R3.1] rechaza la segunda fila con la misma fecha y conserva la primera', () => {
    const segunda = '2026-01-01,1,2,3,4,5,6,7,8';
    const r = importarCsv(`${CABECERA}\n${FILA}\n${segunda}`);
    expect(r.sorteos).toHaveLength(1);
    expect(r.sorteos[0]?.numeros).toEqual([3, 14, 22, 31, 40, 47]);
    expect(r.errores).toHaveLength(1);
    expect(r.errores[0]).toMatchObject({ linea: 3, codigo: 'FECHA_DUPLICADA' });
  });

  it('[R3.1] una fila inválida con fecha repetida se informa por su propio error, no como duplicado', () => {
    const r = importarCsv(`${CABECERA}\n${FILA}\n2026-01-01,0,2,3,4,5,6,7,8`);
    expect(r.errores).toHaveLength(1);
    expect(r.errores[0]).toMatchObject({ linea: 3, codigo: 'NUMERO_INVALIDO' });
  });
});

describe('importarCsv: resultado', () => {
  it('[R4.1] devuelve los sorteos ordenados por fecha ascendente', () => {
    const r = importarCsv(
      [CABECERA, '2026-03-05,1,2,3,4,5,6,7,0', '2026-01-01,1,2,3,4,5,6,7,0', '2026-02-02,1,2,3,4,5,6,7,0'].join('\n'),
    );
    expect(r.sorteos.map((s) => s.fecha)).toEqual(['2026-01-01', '2026-02-02', '2026-03-05']);
  });

  it('[R4.2] numera las líneas desde 1 contando las líneas en blanco y da un mensaje en español', () => {
    const r = importarCsv(`${CABECERA}\n\n${FILA}\n\n2026-02-30,1,2,3,4,5,6,7,0`);
    expect(r.errores).toHaveLength(1);
    const e = r.errores[0];
    expect(e).toMatchObject({ linea: 5, codigo: 'FECHA_INVALIDA' });
    expect(e?.mensaje).toContain('2026-02-30');
  });

  it('[R4.3] sigue procesando tras una fila inválida y devuelve todos los errores', () => {
    const r = importarCsv(
      [CABECERA, 'mala', FILA, '2026-01-03,1,2,3,4,5,6,7,99', '2026-01-04,1,2,3,4,5,6,7,0'].join('\n'),
    );
    expect(r.sorteos.map((s) => s.fecha)).toEqual(['2026-01-01', '2026-01-04']);
    expect(r.errores.map((e) => [e.linea, e.codigo])).toEqual([
      [2, 'COLUMNAS_INCORRECTAS'],
      [4, 'REINTEGRO_INVALIDO'],
    ]);
  });
});
