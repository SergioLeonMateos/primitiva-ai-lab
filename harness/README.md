# harness/

Scripts que ejecutan Claude **desde fuera** (sin sesión interactiva) con permisos mínimos.

## revisar_spec.py

```
python harness/revisar_spec.py 001
```

Lanza `claude -p` con `--tools "Read,Glob,Grep"`: el modelo solo puede leer, no puede editar ni ejecutar comandos.
Devuelve por stdout el informe de revisión (mismos criterios que el subagente `revisor-specs`).
Código de salida distinto de 0 si la spec no existe o `claude` falla.

Sirve para ver cómo un agente se puede usar como una "herramienta de línea de comandos" más: en CI, en un hook de git, etc.

## worktree_spec.py

```
python harness/worktree_spec.py crear  003-simulador [--sin-instalar]
python harness/worktree_spec.py quitar 003-simulador
python harness/worktree_spec.py listar
```

Crea (o quita) el worktree de una spec: rama `spec/NNN-nombre` desde `main` en `../<repo>.worktrees/NNN-nombre`, con su propio `.venv` e `pip install -e ".[dev]"`.
`quitar` conserva la rama; fusionarla en `main` es decisión del humano. Detalle en `docs/arquitectura.md`.
