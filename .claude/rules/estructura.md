# Estructura del repositorio

```
CLAUDE.md                 steering principal
.claude/rules|skills|agents|hooks, settings.json
specs/                    una carpeta por spec: NNN-nombre/{requisitos,diseno,tareas}.md
  _plantillas/            plantillas
harness/                  scripts que lanzan claude -p
data/                     datos sintéticos de ejemplo
docs/APRENDIZAJE.md       mapa de conceptos y ejercicios
src/dominio/              tipos y reglas puras del dominio
src/importador/           parseo y validación de CSV
src/cli.ts                único punto de E/S
tests/                    refleja la estructura de src/ (mismo nombre + .test.ts)
```

- Una spec = una carpeta numerada con tres documentos. Los tests de una spec llevan el ID del requisito.
- Nada de lógica en `cli.ts`: solo parsea argumentos, llama a funciones de `src/` e imprime.
