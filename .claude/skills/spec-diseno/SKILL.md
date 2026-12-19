---
name: spec-diseno
description: Fase 2 de SDD. Genera diseno.md y tareas.md de una spec, SOLO si su requisitos.md tiene "Estado: aprobado".
argument-hint: "<NNN o carpeta de la spec>"
disable-model-invocation: true
allowed-tools: Read Glob Grep Write
---

# Spec diseño y tareas

Spec: $ARGUMENTS

## Puerta de entrada (obligatoria)

1. Localiza `specs/<spec>/requisitos.md` y lee la línea `Estado:`.
2. Si NO es exactamente `Estado: aprobado`, **detente**: explica que primero hay que aprobar los requisitos y no escribas nada.
3. Si quedan casillas `- [ ]` sin resolver en "Preguntas abiertas", detente y pídele al usuario que las resuelva.

## Pasos (si la puerta se supera)

1. Lee `requisitos.md`, `specs/_plantillas/diseno.md`, `specs/_plantillas/tareas.md` y las reglas de `.claude/rules/` (tecnologia, estructura, dominio).
2. Crea `diseno.md` con **`Estado: borrador`**: módulos, tipos, firmas, decisiones y casos límite. Cada módulo cita los requisitos que cubre. Toda dependencia de producción nueva se justifica por escrito (problema, por qué no basta la biblioteca estándar, licencia y mantenimiento) y respeta el presupuesto de 0 € (`tecnologia.md`).
3. Crea `tareas.md` con **`Estado: borrador`**: tareas pequeñas (≤ 1 módulo cada una), ordenadas, cada una con sus IDs de requisito, el test que se escribe primero y el código mínimo.
4. Comprueba que **todo requisito aparece en al menos una tarea**; si no, añade la tarea.
5. Dile al usuario que revise y apruebe diseño y tareas.

## Prohibido
- Escribir código en `src/` o `tests/`.
- Modificar `requisitos.md`: si el diseño revela un fallo en los requisitos, repórtalo y para.
