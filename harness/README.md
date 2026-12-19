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
