# Primitiva AI Lab

Laboratorio en Python para **analizar estadísticamente el histórico de La Primitiva** y, más adelante, generar apuestas semanales con criterios declarados.
Es también un proyecto para **aprender Spec-Driven Development (SDD) con Claude Code**: cada decisión de proceso importa tanto como el producto.

> **Honestidad estadística.** Los sorteos son aleatorios e independientes. Este proyecto describe el pasado y simula; **no predice ni mejora la probabilidad de ganar**.
> Toda cifra se acompaña de su base (ventana, nº de sorteos) y de su valor esperado por azar.

## Estado

Proyecto en fase inicial. Hoy existe una CLI que importa y valida un CSV de sorteos (spec `001`). La spec `002` (estadísticas de frecuencia) está en borrador.
Hoja de ruta completa: [`.claude/rules/producto.md`](.claude/rules/producto.md).

| Capacidad | Estado |
|---|---|
| Importación y validación de sorteos desde CSV | Implementada (spec 001) |
| Histórico completo con actualización automática en la nube | Planificada |
| Estadísticas de frecuencia («números calientes») | Spec en borrador |
| Generador semanal de 10 combinaciones (con semilla reproducible) | Planificada |
| Interfaz web | Planificada |

## Cómo está construido: SDD

**No hay código sin spec aprobada.** Cada spec vive en `specs/NNN-nombre/` y recorre un flujo con revisión humana:

1. **Requisitos** en notación EARS, aprobados por el humano.
2. **Diseño y tareas.**
3. **Implementación** una tarea cada vez con TDD (rojo-verde-refactor).
4. **Informe**, siempre en borrador hasta que lo aprueba el humano.

Dos subagentes de revisión independientes (solo lectura) revisan antes de aprobar la spec y después de implementarla. Un conjunto de *hooks* impide
editar documentos ya aprobados y ejecuta `mypy` tras cada cambio en un `.py`.

Más detalle: [`specs/README.md`](specs/README.md) · [`docs/arquitectura.md`](docs/arquitectura.md) · [`docs/APRENDIZAJE.md`](docs/APRENDIZAJE.md).

## Uso

Requiere Python 3.12 o superior y **no tiene dependencias de producción** (solo biblioteca estándar).

```bash
python -m venv .venv
.venv/Scripts/python -m pip install -e ".[dev]"    # Linux/macOS: .venv/bin/python

python -m pytest                                    # tests
python -m mypy                                      # tipos, modo estricto
python -m primitiva_ai_lab --help                   # CLI
```

## Estructura

```
src/primitiva_ai_lab/dominio/     tipos y reglas puras del dominio
src/primitiva_ai_lab/importador/  parseo y validación de CSV
src/primitiva_ai_lab/cli.py       único punto de E/S
tests/                            refleja la estructura del paquete
specs/                            requisitos, diseño, tareas e informe de cada spec
.claude/                          steering, reglas, skills, subagentes y hooks
```

## Datos

Los datos de `data/` son **sintéticos**, solo de ejemplo. La fuente de verdad prevista para el histórico real son los resultados oficiales de
Loterías y Apuestas del Estado.

## Licencia

[MIT](LICENSE).
