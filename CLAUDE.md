# Primitiva AI Lab

CLI en TypeScript + Node para **analizar y simular** sorteos de La Primitiva.
Proyecto de aprendizaje de Spec-Driven Development (SDD) con agentes de IA.

## Regla de oro

**No hay código sin spec aprobada.** Si una tarea no tiene `specs/NNN-*/requisitos.md` con
`Estado: aprobado`, no se escribe código de producción: se propone o se completa la spec primero.
Solo el humano aprueba una spec (cambiando la línea `Estado:`); Claude nunca la aprueba por su cuenta.

## Principio de honestidad estadística

Los sorteos son aleatorios. El laboratorio **analiza y simula, nunca predice**.
Toda estadística se muestra junto a su valor esperado por azar. Detalle en `.claude/rules/producto.md`.

## Flujo SDD

0. Cada spec nueva se trabaja en su **worktree** (rama `spec/NNN-nombre`): `node harness/worktree-spec.mjs crear NNN-nombre`.
1. `/spec-nueva` → requisitos en EARS (borrador). El humano revisa y los aprueba.
2. `/spec-diseno` → diseño y tareas (solo si los requisitos están aprobados).
3. `/spec-implementar` → una tarea cada vez con TDD rojo-verde-refactor. Al acabar devuelve `informe.md`, **siempre en borrador**
   hasta que el humano lo apruebe (Claude nunca escribe `Estado: aprobado`).
4. Subagentes `revisor-specs` (antes de aprobar) y `revisor-codigo` (después de implementar).

Proceso y formato EARS: `specs/README.md`. Arquitectura y worktrees: `docs/arquitectura.md`.

## Comandos

- `npm test` — Vitest (una pasada)
- `npm run typecheck` — `tsc --noEmit`
- `npm run cli -- <args>` — ejecuta la CLI con tsx
- `node harness/revisar-spec.mjs <carpeta-spec>` — revisión de una spec con `claude -p` (solo lectura)
- `node harness/worktree-spec.mjs crear|quitar|listar [NNN-nombre]` — worktree de una spec

## Reglas por tema (`.claude/rules/`)

producto · dominio · tecnologia · estructura · tests (solo se carga con `tests/**/*.ts`)

## Automatización (hooks, `.claude/hooks/`)

- Al iniciar sesión se muestra el estado de las specs.
- Se bloquea editar `requisitos.md` o `informe.md` con `Estado: aprobado`, y que Claude escriba `Estado: aprobado` en un informe.
- Tras editar un `.ts` se ejecuta `tsc`; si hay errores, hay que corregirlos antes de seguir.
