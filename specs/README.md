# Specs

Cada funcionalidad vive en `specs/NNN-nombre/` con tres documentos:

| Documento | Responde a | Lo escribe |
|---|---|---|
| `requisitos.md` | **Qué** debe hacer y cómo se comprueba | `/spec-nueva` + humano |
| `diseno.md` | **Cómo** se construye (módulos, tipos, decisiones) | `/spec-diseno` |
| `tareas.md` | **En qué orden** se implementa (tareas pequeñas con TDD) | `/spec-diseno` |

## Estados

Cada documento tiene una línea `Estado: borrador` o `Estado: aprobado` bajo el título.

- `borrador`: se puede editar libremente.
- `aprobado`: lo cambia **solo el humano**, tras revisarlo. Un hook bloquea editar un `requisitos.md` aprobado.
  Para cambiar un requisito aprobado, el humano vuelve a poner `Estado: borrador`, se edita y se reaprueba.

## Proceso

1. `/spec-nueva <idea>` → crea `requisitos.md` en borrador (EARS + preguntas abiertas).
2. Se invoca al subagente `revisor-specs` para detectar ambigüedades y criterios no comprobables.
3. El humano resuelve las preguntas abiertas y cambia a `Estado: aprobado`.
4. `/spec-diseno NNN` → `diseno.md` y `tareas.md` (se niega si los requisitos no están aprobados).
5. El humano aprueba diseño y tareas.
6. `/spec-implementar NNN` → una tarea cada vez, TDD rojo-verde-refactor, marcando `[x]` en `tareas.md`.
7. El subagente `revisor-codigo` verifica la trazabilidad requisito → test → código.

## Formato de requisitos (EARS)

Cada requisito tiene un ID `R<n>.<m>` (n = agrupación, m = orden) y usa un patrón EARS:

| Patrón | Plantilla |
|---|---|
| Ubicuo | El sistema deberá `<respuesta>` |
| Por evento | Cuando `<evento>`, el sistema deberá `<respuesta>` |
| Por estado | Mientras `<estado>`, el sistema deberá `<respuesta>` |
| No deseado | Si `<condición no deseada>`, entonces el sistema deberá `<respuesta>` |
| Opcional | Donde `<característica>`, el sistema deberá `<respuesta>` |

Un buen requisito es **atómico** (una sola cosa), **comprobable** (se puede escribir un test con entrada y salida concretas)
y **sin palabras vagas** ("rápido", "adecuado", "etc.").

## Trazabilidad

Cada test lleva el ID del requisito: `it('[R2.3] ...')`. Se puede comprobar con:
`grep -rn "\[R2.3\]" tests/`
