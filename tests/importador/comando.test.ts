import { describe, expect, it } from 'vitest';
import { ejecutarImportar } from '../../src/importador/comando.js';

const CABECERA = 'fecha,n1,n2,n3,n4,n5,n6,complementario,reintegro';
const FILA = '2026-01-01,3,14,22,31,40,47,9,5';

function lector(contenido: string) {
  return (_ruta: string): string => contenido;
}

describe('ejecutarImportar', () => {
  it('[R5.6] sin ruta escribe un mensaje de uso en stderr y termina con código 1', () => {
    const r = ejecutarImportar([], lector(''));
    expect(r.codigo).toBe(1);
    expect(r.stderr).toContain('Uso: importar <ruta>');
    expect(r.stdout).toBe('');
  });

  it('[R5.6] si el fichero no se puede leer escribe el error en stderr y termina con código 1', () => {
    const r = ejecutarImportar(['no-existe.csv'], () => {
      throw new Error('ENOENT');
    });
    expect(r.codigo).toBe(1);
    expect(r.stderr).toContain('no-existe.csv');
    expect(r.stdout).toBe('');
  });

  it('[R5.7] sin filas rechazadas termina con código 0 y muestra el resumen', () => {
    const r = ejecutarImportar(['datos.csv'], lector(`${CABECERA}\n${FILA}\n`));
    expect(r.codigo).toBe(0);
    expect(r.stdout).toContain('Sorteos importados: 1');
    expect(r.stderr).toBe('');
  });

  it('[R5.7] con al menos una fila rechazada termina con código 2 y la lista en el resumen', () => {
    const r = ejecutarImportar(['datos.csv'], lector(`${CABECERA}\n${FILA}\nmala\n`));
    expect(r.codigo).toBe(2);
    expect(r.stdout).toContain('Filas rechazadas: 1');
    expect(r.stdout).toContain('Línea 3: [COLUMNAS_INCORRECTAS]');
  });

  it('[R5.7] una cabecera incorrecta cuenta como fila rechazada (código 2)', () => {
    const r = ejecutarImportar(['datos.csv'], lector('hola\n'));
    expect(r.codigo).toBe(2);
    expect(r.stdout).toContain('[CABECERA_INVALIDA]');
  });

  it('[R5.6] pasa la ruta indicada al lector de ficheros', () => {
    const rutas: string[] = [];
    ejecutarImportar(['mi/ruta.csv'], (ruta) => {
      rutas.push(ruta);
      return `${CABECERA}\n`;
    });
    expect(rutas).toEqual(['mi/ruta.csv']);
  });
});
