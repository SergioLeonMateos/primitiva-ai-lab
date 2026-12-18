import { validarSorteo, type CodigoError, type Sorteo } from '../dominio/sorteo.js';

export const CABECERA_ESPERADA = 'fecha,n1,n2,n3,n4,n5,n6,complementario,reintegro';
const COLUMNAS = CABECERA_ESPERADA.split(',').length;

export interface ErrorImportacion {
  /** Número de línea (desde 1) en el texto original, contando las líneas en blanco. */
  linea: number;
  codigo: CodigoError;
  mensaje: string;
}

export interface ResultadoImportacion {
  sorteos: Sorteo[];
  errores: ErrorImportacion[];
}

export function importarCsv(texto: string): ResultadoImportacion {
  const sinBom = texto.startsWith('\uFEFF') ? texto.slice(1) : texto;
  const lineas = sinBom.split(/\r?\n/);

  const indiceCabecera = lineas.findIndex((l) => l.trim() !== '');
  if (indiceCabecera === -1 || lineas[indiceCabecera]?.trim() !== CABECERA_ESPERADA) {
    return {
      sorteos: [],
      errores: [
        {
          linea: indiceCabecera === -1 ? 1 : indiceCabecera + 1,
          codigo: 'CABECERA_INVALIDA',
          mensaje: `La cabecera debe ser exactamente: ${CABECERA_ESPERADA}`,
        },
      ],
    };
  }

  const sorteos: Sorteo[] = [];
  const errores: ErrorImportacion[] = [];
  const lineaPorFecha = new Map<string, number>();

  for (let i = indiceCabecera + 1; i < lineas.length; i++) {
    const linea = lineas[i] ?? '';
    if (linea.trim() === '') continue;

    const campos = linea.split(',');
    if (campos.length !== COLUMNAS) {
      errores.push({
        linea: i + 1,
        codigo: 'COLUMNAS_INCORRECTAS',
        mensaje: `La fila tiene ${campos.length} campos y debe tener exactamente ${COLUMNAS}.`,
      });
      continue;
    }

    const r = validarSorteo({
      fecha: campos[0] ?? '',
      numeros: campos.slice(1, 7),
      complementario: campos[7] ?? '',
      reintegro: campos[8] ?? '',
    });
    if (!r.ok) {
      errores.push({ linea: i + 1, ...r.error });
      continue;
    }

    const primera = lineaPorFecha.get(r.sorteo.fecha);
    if (primera !== undefined) {
      errores.push({
        linea: i + 1,
        codigo: 'FECHA_DUPLICADA',
        mensaje: `La fecha ${r.sorteo.fecha} ya aparece en la línea ${primera}; se conserva la primera.`,
      });
      continue;
    }
    lineaPorFecha.set(r.sorteo.fecha, i + 1);
    sorteos.push(r.sorteo);
  }

  sorteos.sort((a, b) => (a.fecha < b.fecha ? -1 : a.fecha > b.fecha ? 1 : 0));
  return { sorteos, errores };
}
