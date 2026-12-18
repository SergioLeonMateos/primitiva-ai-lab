# Estructura del repositorio

```
CLAUDE.md                 steering principal
.claude/rules|skills|agents|hooks, settings.json
specs/                    una carpeta por spec: NNN-nombre/{requisitos,diseno,tareas,informe}.md
  _plantillas/            plantillas (requisitos, diseno, tareas, informe)
harness/                  scripts: revisar-spec (claude -p), worktree-spec (worktrees)
data/                     datos sintéticos de ejemplo
docs/arquitectura.md      arquitectura del código, del ecosistema SDD y de los worktrees
docs/APRENDIZAJE.md       mapa de conceptos y ejercicios
src/dominio/              tipos y reglas puras del dominio
src/importador/           parseo y validación de CSV
src/cli.ts                único punto de E/S
tests/                    refleja la estructura de src/ (mismo nombre + .test.ts)
```

- Una spec = una carpeta numerada con cuatro documentos: requisitos, diseño, tareas e **informe** (el informe siempre nace en borrador).
  Los tests de una spec llevan el ID del requisito.
- Una spec = una rama `spec/NNN-nombre` = un worktree en `../<repo>.worktrees/NNN-nombre`. Detalle en `docs/arquitectura.md`.
- Nada de lógica en `cli.ts`: solo parsea argumentos, llama a funciones de `src/` e imprime.
