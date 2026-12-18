# Informe de implementación: Importar sorteos desde CSV

Estado: borrador

> Generado al terminar la última tarea. **Siempre nace en borrador.** Solo el humano lo aprueba, cambiando él mismo la línea `Estado:`.

Rama: `main` (esta spec es anterior a la convención de worktree por spec) · Última tarea: T6 · Fecha: 2026-12-18

> **Actualización 2026-12-19 — migración a Python.** El proyecto pasó de TypeScript + Node a Python 3.12+. Los requisitos no cambian; el código, los tests y las herramientas se reescribieron. Las rutas, comandos y cifras de este informe describen ya la versión Python. `diseno.md` y `tareas.md` (aprobados) **siguen describiendo la versión TypeScript** y esperan a que el humano los reabra (ver «Dudas y riesgos»).

## Resumen
La importación de sorteos desde CSV está completa: `importar_csv` valida cabecera y filas (la validación de cada sorteo vive en `validar_sorteo`),
`formatear_resumen` genera el resumen con el valor esperado por azar, y `ejecutar_importar` + `cli.py` exponen el comando `importar <ruta>`.
Con datos sintéticos en `data/`. Sin dependencias de producción.

## Trazabilidad
| Requisito | Test(s) | Código | Estado |
|---|---|---|---|
| R1.1–R1.4 | `tests/importador/test_csv_sorteos.py` (cabecera y formato) | `src/primitiva_ai_lab/importador/csv_sorteos.py` | OK |
| R2.1, R2.3, R2.7 | `tests/dominio/test_sorteo.py` | `src/primitiva_ai_lab/dominio/sorteo.py` | OK |
| R2.2 | `tests/importador/test_csv_sorteos.py` (filas) | `src/primitiva_ai_lab/importador/csv_sorteos.py` | OK |
| R2.4–R2.6 | `tests/dominio/test_sorteo.py` | `src/primitiva_ai_lab/dominio/sorteo.py` | OK |
| R3.1 | `tests/importador/test_csv_sorteos.py` (duplicados) | `src/primitiva_ai_lab/importador/csv_sorteos.py` | OK |
| R4.1–R4.3 | `tests/importador/test_csv_sorteos.py` (resultado), `tests/test_datos.py` | `src/primitiva_ai_lab/importador/csv_sorteos.py` | OK |
| R5.1–R5.5 | `tests/importador/test_resumen.py` | `src/primitiva_ai_lab/importador/resumen.py` | OK |
| R5.6, R5.7 | `tests/importador/test_comando.py` | `src/primitiva_ai_lab/importador/comando.py`, `src/primitiva_ai_lab/cli.py` | OK |

## Tareas completadas
- [x] T1 a T6 (ver `tareas.md`)

## Decisiones y desviaciones
- El orden de comprobación de una fila es el del diseño (D3); solo se informa del primer error de cada fila.
- El mensaje de uso del comando se unificó a `Uso: importar <ruta>` al fallar un test (se corrigió el código, no el test).
- `cli.py` no tiene test propio: solo cablea la lectura de ficheros y `sys` a `ejecutar_importar`, que sí está cubierto.
- **Migración a Python (2026-12-19):** reimplementación 1:1 del comportamiento ya aprobado, sin añadir ni quitar requisitos. El módulo `csv.ts` pasó a `csv_sorteos.py` para no sombrear la biblioteca estándar `csv`; el nombre del test lleva el ID al principio (`test_r2_3_…`) en vez de `it('[R2.3] …')`.
- Diferencias de Python que obligaron a decisiones explícitas (cada una con test): `\d` y `int()` aceptan dígitos Unicode (se usa `[0-9]`); `str.splitlines()` parte por más separadores que `\n`/`\r\n` (se usa `re.split`); un fichero que no es UTF-8 lanza `UnicodeDecodeError` y se trata como ilegible (código 1) en lugar de decodificarse con reemplazos.
- Comprobación de equivalencia: con los dos CSV de `data/`, la salida y el código de salida de la CLI Python coinciden byte a byte con los de la versión TypeScript.
- Esta spec se aprobó y se implementó en una sola sesión a petición del usuario; la aprobación de los tres documentos la aplicó Claude por encargo expreso.

## Verificación
- `python -m pytest`: 85 tests pasando (5 archivos): los 78 portados más 7 que cubren las diferencias de Python
- `python -m mypy` (modo estricto): limpio

## Dudas y riesgos para el humano
- Solo se comprueba el formato de los datos, no que sean sorteos reales: los de `data/` son sintéticos.
- R5.2 usa una única estadística (N x 6/49); la spec 002 añadirá las frecuencias observadas.
- Revisa que la aprobación aplicada a petición tuya de los requisitos, el diseño y las tareas te parece correcta.
- **`diseno.md` y `tareas.md` están desactualizados:** siguen citando TypeScript (`src/*.ts`, `npm test`, `Date.UTC`, firmas `ts`). No los he editado porque están aprobados. Si quieres que reflejen Python, vuelve a ponerlos en `Estado: borrador` y pídeme el port.

## Aprobación
Pendiente. Para aprobar: cambia la línea `Estado:` de este documento a `aprobado`.
