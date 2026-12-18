import { describe, expect, it } from 'vitest';
import { validarSorteo, type SorteoCrudo } from '../../src/dominio/sorteo.js';

function crudo(parcial: Partial<SorteoCrudo> = {}): SorteoCrudo {
  return {
    fecha: '2026-01-01',
    numeros: ['3', '14', '22', '31', '40', '47'],
    complementario: '9',
    reintegro: '5',
    ...parcial,
  };
}

function error(r: ReturnType<typeof validarSorteo>): string {
  if (r.ok) throw new Error('se esperaba un error de validación');
  return r.error.codigo;
}

describe('validarSorteo: caso válido', () => {
  it('[R2.1] produce un sorteo con los números ordenados de menor a mayor', () => {
    const r = validarSorteo(crudo({ numeros: ['47', '3', '40', '14', '31', '22'] }));
    expect(r).toEqual({
      ok: true,
      sorteo: { fecha: '2026-01-01', numeros: [3, 14, 22, 31, 40, 47], complementario: 9, reintegro: 5 },
    });
  });

  it('[R2.1] ignora los espacios al principio y al final de cada campo', () => {
    const r = validarSorteo({
      fecha: ' 2026-01-01 ',
      numeros: [' 3', '14 ', ' 22 ', '31', '40', '47'],
      complementario: ' 9 ',
      reintegro: ' 5 ',
    });
    expect(r.ok).toBe(true);
  });
});

describe('validarSorteo: fecha', () => {
  it.each(['01-01-2026', '2026/01/01', '2026-1-1', '', 'hoy'])(
    '[R2.3] rechaza el formato de fecha %j',
    (fecha) => {
      expect(error(validarSorteo(crudo({ fecha })))).toBe('FECHA_INVALIDA');
    },
  );

  it.each(['2026-02-30', '2026-13-01', '2026-00-10', '2026-04-31', '2025-02-29'])(
    '[R2.3] rechaza la fecha inexistente %s',
    (fecha) => {
      expect(error(validarSorteo(crudo({ fecha })))).toBe('FECHA_INVALIDA');
    },
  );

  it('[R2.3] acepta el 29 de febrero de un año bisiesto', () => {
    expect(validarSorteo(crudo({ fecha: '2028-02-29' })).ok).toBe(true);
  });
});

describe('validarSorteo: reintegro', () => {
  it.each(['0', '9'])('[R2.7] acepta el reintegro %s (límites del rango)', (reintegro) => {
    expect(validarSorteo(crudo({ reintegro })).ok).toBe(true);
  });

  it.each(['10', '-1', 'x', '', '5.0', '+5'])('[R2.7] rechaza el reintegro %j', (reintegro) => {
    expect(error(validarSorteo(crudo({ reintegro })))).toBe('REINTEGRO_INVALIDO');
  });
});

describe('validarSorteo: números principales', () => {
  it.each(['1', '49', '07'])('[R2.4] acepta el número %s (límites y ceros a la izquierda)', (n) => {
    expect(validarSorteo(crudo({ numeros: [n, '14', '22', '31', '40', '48'] })).ok).toBe(true);
  });

  it.each(['0', '50', '7.5', 'abc', '', '-3', '+3', '3e1'])('[R2.4] rechaza el número principal %j', (n) => {
    expect(error(validarSorteo(crudo({ numeros: [n, '14', '22', '31', '40', '47'] })))).toBe('NUMERO_INVALIDO');
  });

  it('[R2.5] rechaza números principales repetidos', () => {
    expect(error(validarSorteo(crudo({ numeros: ['3', '14', '14', '31', '40', '47'] })))).toBe('NUMERO_REPETIDO');
  });

  it('[R2.5] trata "07" y "7" como el mismo número repetido', () => {
    expect(error(validarSorteo(crudo({ numeros: ['07', '7', '22', '31', '40', '47'] })))).toBe('NUMERO_REPETIDO');
  });
});

describe('validarSorteo: complementario', () => {
  it.each(['1', '49'])('[R2.6] acepta el complementario %s (límites del rango)', (complementario) => {
    expect(validarSorteo(crudo({ complementario })).ok).toBe(true);
  });

  it.each(['0', '50', 'x', '', '9.5'])('[R2.6] rechaza el complementario %j fuera de rango o mal formado', (complementario) => {
    expect(error(validarSorteo(crudo({ complementario })))).toBe('COMPLEMENTARIO_INVALIDO');
  });

  it('[R2.6] rechaza un complementario igual a uno de los números principales', () => {
    expect(error(validarSorteo(crudo({ complementario: '22' })))).toBe('COMPLEMENTARIO_INVALIDO');
  });
});
