# Informe de implementación: Importar sorteos desde CSV

Estado: borrador

> Generado al terminar la última tarea. **Siempre nace en borrador.** Solo el humano lo aprueba, cambiando él mismo la línea `Estado:`.

Rama: `main` (esta spec es anterior a la convención de worktree por spec) · Última tarea: T6 · Fecha: 2026-12-18

## Resumen
La importación de sorteos desde CSV está completa: `importarCsv` valida cabecera y filas (la validación de cada sorteo vive en `validarSorteo`),
`formatearResumen` genera el resumen con el valor esperado por azar, y `ejecutarImportar` + `cli.ts` exponen el comando `importar <ruta>`.
Con datos sintéticos en `data/`. Sin dependencias de producción.

## Trazabilidad
| Requisito | Test(s) | Código | Estado |
|---|---|---|---|
| R1.1–R1.4 | `tests/importador/csv.test.ts` (cabecera y formato) | `src/importador/csv.ts` | OK |
| R2.1, R2.3, R2.7 | `tests/dominio/sorteo.test.ts` | `src/dominio/sorteo.ts` | OK |
| R2.2 | `tests/importador/csv.test.ts` (filas) | `src/importador/csv.ts` | OK |
| R2.4–R2.6 | `tests/dominio/sorteo.test.ts` | `src/dominio/sorteo.ts` | OK |
| R3.1 | `tests/importador/csv.test.ts` (duplicados) | `src/importador/csv.ts` | OK |
| R4.1–R4.3 | `tests/importador/csv.test.ts` (resultado), `tests/datos.test.ts` | `src/importador/csv.ts` | OK |
| R5.1–R5.5 | `tests/importador/resumen.test.ts` | `src/importador/resumen.ts` | OK |
| R5.6, R5.7 | `tests/importador/comando.test.ts` | `src/importador/comando.ts`, `src/cli.ts` | OK |

## Tareas completadas
- [x] T1 a T6 (ver `tareas.md`)

## Decisiones y desviaciones
- El orden de comprobación de una fila es el del diseño (D3); solo se informa del primer error de cada fila.
- El mensaje de uso del comando se unificó a `Uso: importar <ruta>` al fallar un test (se corrigió el código, no el test).
- `cli.ts` no tiene test propio: solo cablea `fs` y `process` a `ejecutarImportar`, que sí está cubierto.
- Esta spec se aprobó y se implementó en una sola sesión a petición del usuario; la aprobación de los tres documentos la aplicó Claude por encargo expreso.

## Verificación
- `npm test`: 78 tests pasando (5 archivos)
- `npm run typecheck`: limpio

## Dudas y riesgos para el humano
- Solo se comprueba el formato de los datos, no que sean sorteos reales: los de `data/` son sintéticos.
- R5.2 usa una única estadística (N x 6/49); la spec 002 añadirá las frecuencias observadas.
- Revisa que la aprobación aplicada a petición tuya de los requisitos, el diseño y las tareas te parece correcta.

## Aprobación
Pendiente. Para aprobar: cambia la línea `Estado:` de este documento a `aprobado`.
