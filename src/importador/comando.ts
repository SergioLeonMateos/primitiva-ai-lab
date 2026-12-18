import { importarCsv } from './csv.js';
import { formatearResumen } from './resumen.js';

export interface SalidaComando {
  stdout: string;
  stderr: string;
  codigo: number;
}

/**
 * Lógica del comando `importar <ruta>`. Pura: la lectura del fichero se inyecta,
 * y la salida se devuelve en vez de imprimirse (la E/S vive solo en `src/cli.ts`).
 * Códigos de salida: 0 = sin filas rechazadas, 1 = uso incorrecto o fichero ilegible, 2 = hay filas rechazadas.
 */
export function ejecutarImportar(args: string[], leerFichero: (ruta: string) => string): SalidaComando {
  const ruta = args[0];
  if (ruta === undefined || ruta === '') {
    return { stdout: '', stderr: 'Uso: importar <ruta>\n', codigo: 1 };
  }

  let texto: string;
  try {
    texto = leerFichero(ruta);
  } catch {
    return { stdout: '', stderr: `No se puede leer el fichero "${ruta}".\n`, codigo: 1 };
  }

  const resultado = importarCsv(texto);
  return {
    stdout: `${formatearResumen(resultado)}\n`,
    stderr: '',
    codigo: resultado.errores.length === 0 ? 0 : 2,
  };
}
