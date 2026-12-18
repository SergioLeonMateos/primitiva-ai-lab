---
name: spec-implementar
description: Fase 3 de SDD. Implementa UNA tarea de tareas.md con TDD rojo-verde-refactor, solo si requisitos, diseño y tareas están aprobados.
argument-hint: "<NNN> [Tn]"
disable-model-invocation: true
allowed-tools: Read Glob Grep Write Edit Bash(npm test*) Bash(npm run typecheck*) Bash(npx vitest*) Bash(npx tsc*)
---

# Spec implementar (una tarea cada vez, TDD)

Spec / tarea: $ARGUMENTS

## Puerta de entrada
Comprueba que `requisitos.md`, `diseno.md` y `tareas.md` de la spec tienen `Estado: aprobado`. Si no, detente y avisa.

## Ciclo (una sola tarea)

1. Elige la tarea indicada o la primera `- [ ]` de `tareas.md`. Léela junto con los requisitos que cita.
2. **Rojo**: escribe el test en `tests/…` con el ID en el nombre: `it('[R2.3] …')`. Ejecuta `npm test` y **comprueba que falla por la razón correcta** (no por un error de sintaxis o import). Enseña la salida.
3. **Verde**: escribe el **mínimo** código en `src/…` para que pase. Ejecuta `npm test`.
4. **Refactor**: limpia sin cambiar comportamiento. Ejecuta `npm test` y `npm run typecheck`; ambos deben estar en verde.
5. Marca la tarea `- [x]` en `tareas.md`.
6. **Para.** Resume qué requisitos quedan cubiertos y sugiere pasar a la siguiente tarea o invocar `revisor-codigo`.

## Reglas
- Nunca más de una tarea por invocación.
- No modifiques `requisitos.md`. Si encuentras un requisito incorrecto o ambiguo, para y repórtalo.
- No cambies un test para que pase; arregla el código.
- No añadas comportamiento que no esté en un requisito.
