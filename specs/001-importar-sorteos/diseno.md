# Diseño: Importar sorteos desde CSV

Estado: aprobado

Requisitos: `requisitos.md` (aprobado)

## Resumen
Tres capas puras y una fina de E/S:
1. `dominio/sorteo.ts` valida los campos de **un** sorteo (texto crudo → `Sorteo` o error).
2. `importador/csv.ts` trocea el texto en líneas, valida la cabecera, delega cada fila y agrega resultados.
3. `importador/resumen.ts` y `importador/comando.ts` construyen la salida de la CLI (puras; la lectura del fichero se inyecta).
4. `cli.ts` es el único sitio que toca `fs`, `process.argv` y `console`.

## Módulos y archivos
| Archivo | Responsabilidad | Requisitos |
|---|---|---|
| `src/dominio/sorteo.ts` | Tipos `Sorteo`, `CodigoError`, `validarSorteo` | R2.1, R2.3–R2.7 |
| `src/importador/csv.ts` | `importarCsv(texto)`: cabecera, líneas, columnas, duplicados, orden | R1.1–R1.4, R2.2, R3.1, R4.1–R4.3 |
| `src/importador/resumen.ts` | `formatearResumen(resultado)` | R5.1–R5.5 |
| `src/importador/comando.ts` | `ejecutarImportar(args, leerFichero)` → `{stdout, stderr, codigo}` | R5.6, R5.7 |
| `src/cli.ts` | Cableado a `fs`/`process` | (E/S) |

## Tipos y firmas
```ts
// src/dominio/sorteo.ts
export type CodigoError =
  | 'CABECERA_INVALIDA' | 'COLUMNAS_INCORRECTAS' | 'FECHA_INVALIDA' | 'NUMERO_INVALIDO'
  | 'NUMERO_REPETIDO' | 'COMPLEMENTARIO_INVALIDO' | 'REINTEGRO_INVALIDO' | 'FECHA_DUPLICADA';

export interface Sorteo {
  readonly fecha: string;                 // AAAA-MM-DD
  readonly numeros: readonly number[];    // 6, ordenados ascendentemente
  readonly complementario: number;
  readonly reintegro: number;
}
export interface SorteoCrudo {
  fecha: string; numeros: string[]; complementario: string; reintegro: string;
}
export interface ErrorValidacion { codigo: CodigoError; mensaje: string }
export type ResultadoValidacion =
  | { ok: true; sorteo: Sorteo }
  | { ok: false; error: ErrorValidacion };
export function validarSorteo(crudo: SorteoCrudo): ResultadoValidacion;

// src/importador/csv.ts
export interface ErrorImportacion { linea: number; codigo: CodigoError; mensaje: string }
export interface ResultadoImportacion { sorteos: Sorteo[]; errores: ErrorImportacion[] }
export function importarCsv(texto: string): ResultadoImportacion;

// src/importador/resumen.ts
export function formatearResumen(r: ResultadoImportacion): string;

// src/importador/comando.ts
export interface SalidaComando { stdout: string; stderr: string; codigo: number }
export function ejecutarImportar(args: string[], leerFichero: (ruta: string) => string): SalidaComando;
```

## Decisiones
- **D1** Errores como valores (`ok`/`errores`), no excepciones — la importación parcial es el caso normal (R4.3).
- **D2** `validarSorteo` recibe **texto crudo**: así la distinción "no es un entero" / "fuera de rango" vive en un solo sitio (R2.4, R2.6, R2.7).
- **D3** Orden de comprobación de una fila: columnas → fecha → números (formato/rango) → repetidos → complementario → reintegro. Solo se informa del **primer** error de cada fila.
- **D4** Fecha real: `AAAA-MM-DD` con regex y comprobación de ida y vuelta con `Date.UTC` (rechaza `2026-02-30`).
- **D5** Duplicados: se detectan tras validar la fila; se conserva la primera aparición en el texto (R3.1).
- **D6** Resumen con números formateados a mano (`toFixed(2)` y `.`→`,`) para no depender del locale.
- **D7** `ejecutarImportar` recibe el lector de ficheros inyectado — se testea sin disco (R5.6).

## Casos límite
- Texto vacío o solo blancos → `CABECERA_INVALIDA` en línea 1 (R1.2).
- Cabecera correcta y ninguna fila → 0 sorteos, 0 errores.
- Línea final sin salto, o con `\r\n` → igual resultado (R1.3).
- Fila con comas de más/menos → `COLUMNAS_INCORRECTAS` (R2.2).
- `07` es válido y equivale a 7 (R2.4); `+7`, `7.0`, `-1`, vacío → `NUMERO_INVALIDO`.

## Riesgos
- Que la importación sea tomada como "dato real". Mitigación: los datos de `data/` son sintéticos y está documentado.
