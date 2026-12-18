---
name: spec-implementar
description: Fase 3 de SDD. Implementa UNA tarea de tareas.md con TDD rojo-verde-refactor, solo si requisitos, diseño y tareas están aprobados. Al terminar la última tarea genera el informe.md (siempre en borrador).
argument-hint: "<NNN> [Tn]"
disable-model-invocation: true
allowed-tools: Read Glob Grep Write Edit Bash(python -m pytest*) Bash(python -m mypy*) Bash(.venv/Scripts/python.exe -m pytest*) Bash(.venv/Scripts/python.exe -m mypy*) Bash(.venv/bin/python -m pytest*) Bash(.venv/bin/python -m mypy*) Bash(git branch --show-current)
---

# Spec implementar (una tarea cada vez, TDD)

Spec / tarea: $ARGUMENTS

## Puertas de entrada
1. Comprueba que `requisitos.md`, `diseno.md` y `tareas.md` de la spec tienen `Estado: aprobado`. Si no, detente y avisa.
2. Ejecuta `git branch --show-current`. Si es `main` o `master`, detente y di que la spec se implementa en su worktree
   (`python harness/worktree_spec.py crear NNN-nombre`). Excepción: specs anteriores a la convención (la 001), si el usuario lo confirma.

## Ciclo (una sola tarea)

1. Elige la tarea indicada o la primera `- [ ]` de `tareas.md`. Léela junto con los requisitos que cita.
2. **Rojo**: escribe el test en `tests/…` con el ID al principio del nombre: `def test_r2_3_…()`. Ejecuta `python -m pytest` y **comprueba que falla por la razón correcta** (no por un error de sintaxis o import). Enseña la salida.
3. **Verde**: escribe el **mínimo** código en `src/…` para que pase. Ejecuta `python -m pytest`.
4. **Refactor**: limpia sin cambiar comportamiento. Ejecuta `python -m pytest` y `python -m mypy`; ambos deben estar en verde.
5. **Solo después de ver los dos en verde**, marca la tarea `- [x]` en `tareas.md`.
6. **Para.** Resume qué requisitos quedan cubiertos y sugiere pasar a la siguiente tarea.

## Informe (solo cuando acabas la ÚLTIMA tarea)

Si tras marcar la tarea no queda ninguna `- [ ]`, crea `specs/NNN-nombre/informe.md` a partir de `specs/_plantillas/informe.md`:
- **`Estado: borrador`, siempre.** Nunca escribas `Estado: aprobado` (el hook lo bloquea); la aprobación es solo del humano.
- Rellena la trazabilidad con datos reales (`grep -rn "test_r2_3_" tests/`, con el ID del requisito), las decisiones/desviaciones, el resultado literal de `python -m pytest` y `python -m mypy`, y las dudas que el humano debe revisar. No omitas los problemas que encontraste.
- Termina diciendo: "He dejado `informe.md` en borrador. Revísalo, apruébalo tú y fusiona la rama `spec/NNN-nombre` en `main`."

## Reglas
- Nunca más de una tarea por invocación.
- No modifiques `requisitos.md`. Si encuentras un requisito incorrecto o ambiguo, para y repórtalo.
- No cambies un test para que pase; arregla el código.
- No añadas comportamiento que no esté en un requisito.
