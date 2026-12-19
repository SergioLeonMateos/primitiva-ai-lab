# Primitiva AI Lab

Aplicación en Python (3.12+) para **analizar estadísticamente el histórico de La Primitiva y generar apuestas semanales**, con interfaz web,
base de datos y actualización automática en la nube (hoy: una CLI inicial). Es, sobre todo, un proyecto para **aprender Spec-Driven Development (SDD) con Claude**.
Visión, capacidades y hoja de ruta: `.claude/rules/producto.md`.

> **Fase actual:** atar el ecosistema (steering, agentes, skills, hooks). Las specs 001 y 002 son provisionales y se rehacen después; no se amplían.

## Regla de oro

**No hay código sin spec aprobada.** Si una tarea no tiene `specs/NNN-*/requisitos.md` con
`Estado: aprobado`, no se escribe código de producción: se propone o se completa la spec primero.
Solo el humano aprueba una spec (cambiando la línea `Estado:`); Claude nunca la aprueba por su cuenta.

## Principio de honestidad estadística

Los sorteos son aleatorios e independientes. El proyecto trabaja con **probabilidad y estadística, no con adivinación**: describe el pasado, simula y propone
combinaciones con criterios declarados, pero **nunca afirma predecir ni mejorar la probabilidad de ganar**.
Toda cifra va con su base (ventana, nº de sorteos) y su valor esperado por azar. Detalle en `.claude/rules/producto.md`.

## Flujo SDD

0. Cada spec nueva se trabaja en su **rama** `spec/NNN-nombre` del mismo repositorio (`git switch -c spec/NNN-nombre`). El árbol de ramas vive como diagrama Mermaid en
   `docs/arquitectura.md` §3 y **se actualiza en el mismo commit que crea, fusiona o borra una rama**.
1. `/spec-nueva` → requisitos en EARS (borrador). El humano revisa y los aprueba.
2. `/spec-diseno` → diseño y tareas (solo si los requisitos están aprobados).
3. `/spec-implementar` → una tarea cada vez con TDD rojo-verde-refactor. Al acabar devuelve `informe.md`, **siempre en borrador**
   hasta que el humano lo apruebe (Claude nunca escribe `Estado: aprobado`).
4. Subagentes **Griezmann** (`revisor-specs`, antes de aprobar) y **Torres** (`revisor-codigo`, después de implementar).

Proceso y formato EARS: `specs/README.md`. Arquitectura y árbol de ramas: `docs/arquitectura.md`.

## Comandos

Preparación (una vez): `python -m venv .venv` y `.venv/Scripts/python -m pip install -e ".[dev]"` (en Linux/macOS: `.venv/bin/python`).
Los comandos siguientes se ejecutan con el Python del `.venv`:

- `python -m pytest` — tests (una pasada)
- `python -m mypy` — comprobación de tipos en modo estricto
- `python -m primitiva_ai_lab <args>` — ejecuta la CLI (también `primitiva-ai-lab <args>` tras instalar)
- `python harness/revisar_spec.py <carpeta-spec>` — revisión de una spec con `claude -p` (solo lectura)

## Reglas por tema (`.claude/rules/`)

producto · dominio · tecnologia · estructura · tests (solo se carga con `tests/**/*.py`)

## Automatización (hooks, `.claude/hooks/`)

- Al iniciar sesión se muestra el estado de las specs.
- Se bloquea editar `requisitos.md` o `informe.md` con `Estado: aprobado`, y que Claude escriba `Estado: aprobado` en un informe.
- Tras editar un `.py` se ejecuta `mypy`; si hay errores, hay que corregirlos antes de seguir.
