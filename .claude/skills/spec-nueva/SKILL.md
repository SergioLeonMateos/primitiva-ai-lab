---
name: spec-nueva
description: Fase 1 de SDD. Crea una spec nueva (specs/NNN-nombre/requisitos.md) en borrador con requisitos EARS y preguntas abiertas. Úsala cuando el usuario quiera añadir una funcionalidad.
argument-hint: "<idea de la funcionalidad>"
disable-model-invocation: true
allowed-tools: Read Glob Grep Write
---

# Spec nueva (fase de requisitos)

Idea del usuario: $ARGUMENTS

## Pasos

1. Lee `specs/README.md`, `specs/_plantillas/requisitos.md`, `.claude/rules/producto.md` y `.claude/rules/dominio.md`.
2. Lista `specs/` y elige el siguiente número libre (`NNN`, tres dígitos) y un nombre en kebab-case.
3. Crea `specs/NNN-nombre/requisitos.md` a partir de la plantilla, con **`Estado: borrador`**.
4. Redacta los requisitos en EARS con IDs `R<n>.<m>`:
   - atómicos (uno por frase), comprobables (entrada y salida concretas), sin palabras vagas;
   - si la funcionalidad muestra estadísticas, incluye un requisito que exija mostrar el valor esperado por azar;
   - nunca incluyas requisitos que predigan resultados.
5. Anota en "Fuera de alcance" lo que deliberadamente no se hace.
6. Todo lo que no puedas decidir tú va a **Preguntas abiertas**; no inventes respuestas.
7. Termina diciendo al usuario: "Revisa los requisitos (puedes pasar el subagente `revisor-specs`). Cuando estén bien, cambia tú la línea a `Estado: aprobado`."

## Prohibido
- Escribir código, `diseno.md` o `tareas.md` en esta fase.
- Poner `Estado: aprobado`. La aprobación es solo del humano.
