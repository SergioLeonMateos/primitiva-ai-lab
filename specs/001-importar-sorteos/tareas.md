# Tareas: Importar sorteos desde CSV

Estado: aprobado

Reglas: una tarea cada vez, TDD (rojo → verde → refactor), marcar `[x]` al terminar con `npm test` y `npm run typecheck` en verde.

- [x] **T1** `validarSorteo`: caso válido, fecha y reintegro — Requisitos: R2.1, R2.3, R2.7
  - Test (rojo): `tests/dominio/sorteo.test.ts` — sorteo válido con números desordenados y espacios; fecha mal formada y `2026-02-30`; reintegro 10 y `x`.
  - Código (verde): `src/dominio/sorteo.ts` con tipos y `validarSorteo` (fecha y reintegro).
- [x] **T2** `validarSorteo`: números y complementario — Requisitos: R2.4, R2.5, R2.6
  - Test (rojo): número 0, 50, `7.5`, `abc`; repetidos; complementario fuera de rango o igual a un principal.
  - Código (verde): ampliar `validarSorteo`.
- [x] **T3** `importarCsv`: cabecera y formato del texto — Requisitos: R1.1, R1.2, R1.3, R1.4
  - Test (rojo): `tests/importador/csv.test.ts` — cabecera correcta, errónea, texto vacío, líneas en blanco, CRLF, BOM.
  - Código (verde): `src/importador/csv.ts` (cabecera y troceado en líneas).
- [x] **T4** `importarCsv`: filas, duplicados, orden y errores — Requisitos: R2.2, R3.1, R4.1, R4.2, R4.3
  - Test (rojo): columnas incorrectas; duplicado; orden por fecha; líneas con errores numeradas contando blancos; continuar tras error.
  - Código (verde): ampliar `importarCsv` delegando en `validarSorteo`.
- [x] **T5** `formatearResumen` — Requisitos: R5.1, R5.2, R5.3, R5.4, R5.5
  - Test (rojo): `tests/importador/resumen.test.ts` — líneas de resumen, esperado N×6/49, nota, caso N=0, errores listados.
  - Código (verde): `src/importador/resumen.ts`.
- [x] **T6** `ejecutarImportar` y `cli.ts` — Requisitos: R5.6, R5.7
  - Test (rojo): `tests/importador/comando.test.ts` — sin ruta, fichero ilegible, éxito (0), con rechazos (2); `tests/datos.test.ts` — el CSV de ejemplo se importa sin errores.
  - Código (verde): `src/importador/comando.ts`, `src/cli.ts`, `data/sorteos-sinteticos.csv`.
