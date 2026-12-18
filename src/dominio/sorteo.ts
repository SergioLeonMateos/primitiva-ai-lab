export type CodigoError =
  | 'CABECERA_INVALIDA'
  | 'COLUMNAS_INCORRECTAS'
  | 'FECHA_INVALIDA'
  | 'NUMERO_INVALIDO'
  | 'NUMERO_REPETIDO'
  | 'COMPLEMENTARIO_INVALIDO'
  | 'REINTEGRO_INVALIDO'
  | 'FECHA_DUPLICADA';

export interface Sorteo {
  /** Fecha ISO `AAAA-MM-DD`. */
  readonly fecha: string;
  /** Los 6 números principales, ordenados de menor a mayor. */
  readonly numeros: readonly number[];
  readonly complementario: number;
  readonly reintegro: number;
}

/** Datos de un sorteo tal como vienen del texto, sin interpretar. */
export interface SorteoCrudo {
  fecha: string;
  numeros: string[];
  complementario: string;
  reintegro: string;
}

export interface ErrorValidacion {
  codigo: CodigoError;
  mensaje: string;
}

export type ResultadoValidacion =
  | { ok: true; sorteo: Sorteo }
  | { ok: false; error: ErrorValidacion };

function fallo(codigo: CodigoError, mensaje: string): ResultadoValidacion {
  return { ok: false, error: { codigo, mensaje } };
}

/** Entero decimal sin signo ni decimales, o `undefined` si el texto no lo es. */
function parsearEntero(texto: string): number | undefined {
  return /^\d+$/.test(texto) ? Number(texto) : undefined;
}

/** Comprueba `AAAA-MM-DD` y que sea una fecha real (ida y vuelta con Date.UTC). */
function esFechaReal(fecha: string): boolean {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(fecha);
  if (!m) return false;
  const [anio, mes, dia] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const d = new Date(Date.UTC(anio, mes - 1, dia));
  return d.getUTCFullYear() === anio && d.getUTCMonth() === mes - 1 && d.getUTCDate() === dia;
}

export function validarSorteo(crudo: SorteoCrudo): ResultadoValidacion {
  const fecha = crudo.fecha.trim();
  if (!esFechaReal(fecha)) {
    return fallo('FECHA_INVALIDA', `La fecha "${fecha}" no es una fecha válida (formato AAAA-MM-DD).`);
  }

  const numeros: number[] = [];
  for (const campo of crudo.numeros) {
    const n = parsearEntero(campo.trim());
    if (n === undefined || n < 1 || n > 49) {
      return fallo('NUMERO_INVALIDO', `El número "${campo.trim()}" debe ser un entero entre 1 y 49.`);
    }
    numeros.push(n);
  }
  if (new Set(numeros).size !== numeros.length) {
    return fallo('NUMERO_REPETIDO', 'Los 6 números principales no pueden repetirse.');
  }
  numeros.sort((a, b) => a - b);

  const complementario = parsearEntero(crudo.complementario.trim());
  if (complementario === undefined || complementario < 1 || complementario > 49) {
    return fallo(
      'COMPLEMENTARIO_INVALIDO',
      `El complementario "${crudo.complementario.trim()}" debe ser un entero entre 1 y 49.`,
    );
  }
  if (numeros.includes(complementario)) {
    return fallo('COMPLEMENTARIO_INVALIDO', `El complementario ${complementario} coincide con un número principal.`);
  }

  const reintegro = parsearEntero(crudo.reintegro.trim());
  if (reintegro === undefined || reintegro > 9) {
    return fallo('REINTEGRO_INVALIDO', `El reintegro "${crudo.reintegro.trim()}" debe ser un entero entre 0 y 9.`);
  }

  return { ok: true, sorteo: { fecha, numeros, complementario, reintegro } };
}
