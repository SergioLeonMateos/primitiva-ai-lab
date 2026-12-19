# Estructura del repositorio

```
CLAUDE.md                 steering principal
.claude/rules|skills|agents|hooks, settings.json
.env / .env.example       secretos locales (.env NO se versiona; .env.example es la plantilla)
.mcp.json                servidores MCP del proyecto (leen secretos de variables de entorno)
pyproject.toml            paquete, dependencias de desarrollo y configuración de pytest/mypy
specs/                    una carpeta por spec: NNN-nombre/{requisitos,diseno,tareas,informe}.md
  _plantillas/            plantillas (requisitos, diseno, tareas, informe)
harness/                  scripts: revisar_spec (claude -p), claude.ps1 (carga .env y lanza claude)
data/                     datos sintéticos de ejemplo
docs/arquitectura.md      arquitectura del código, del ecosistema SDD y árbol de ramas (Mermaid)
docs/APRENDIZAJE.md       mapa de conceptos y ejercicios
src/primitiva_ai_lab/dominio/      tipos y reglas puras del dominio
src/primitiva_ai_lab/importador/   parseo y validación de CSV
src/primitiva_ai_lab/cli.py        único punto de E/S
tests/                    refleja la estructura del paquete (mismo nombre con prefijo test_)
```

- Una spec = una carpeta numerada con cuatro documentos: requisitos, diseño, tareas e **informe** (el informe siempre nace en borrador).
  Los tests de una spec llevan el ID del requisito.
- Una spec = una rama `spec/NNN-nombre` en el mismo repositorio (sin carpetas duplicadas). El árbol de ramas se mantiene en `docs/arquitectura.md` §3.
- Nada de lógica en `cli.py`: solo parsea argumentos, llama a funciones del paquete e imprime.
- **Convención de agentes:** todo agente (subagente) lleva el nombre de un futbolista emblema del Atlético de Madrid. El nombre es la *persona* (se declara en el cuerpo y en la `description`); el fichero y el `name:` del frontmatter siguen siendo técnicos y descriptivos (`revisor-codigo.md`) porque otros ficheros los referencian. Hoy: **Griezmann** → `revisor-specs`, **Torres** → `revisor-codigo`.
- La estructura de `src/` es **provisional**: se ampliará con las nuevas specs (ingesta, persistencia, interfaz).
- El módulo del importador se llama `csv_sorteos.py` (no `csv.py`) para no sombrear la biblioteca estándar `csv`.
