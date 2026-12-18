# Tecnología

- **Python 3.12+** con anotaciones de tipos en todo el código (`src/` y `tests/`). Se comprueba con `mypy` en **modo estricto** (`strict = true`). Prohibido `Any` implícito.
- **Cero dependencias de producción**: solo la biblioteca estándar. Todo lo demás va en el extra `dev` de `pyproject.toml` (`pytest`, `mypy`).
- Entorno virtual en `.venv/` (no se versiona). Paquete en layout `src/`: importar siempre `primitiva_ai_lab...` con imports absolutos.
- Tests con pytest; la CLI se ejecuta con `python -m primitiva_ai_lab`.
- Errores esperados como valores (dataclasses `Valido`/`Invalido`, listas de errores), no excepciones, en la lógica de dominio.
- Datos inmutables: `@dataclass(frozen=True)` y tuplas para colecciones fijas (p. ej. los 6 números de un sorteo).
- Funciones puras y sin efectos para dominio e importación; la E/S (leer ficheros, imprimir) vive solo en `src/primitiva_ai_lab/cli.py`.
- Nada de red ni aleatoriedad sin semilla en los módulos de análisis (`random.Random(semilla)`, nunca el generador global).
- Trampas de Python al validar texto: usar `[0-9]` y `re.fullmatch` (no `\d` ni `$`: `\d` casa dígitos Unicode y `$` casa antes de un `\n` final);
  partir líneas con `re.split(r"\r?\n", ...)` (no `str.splitlines()`, que parte por más separadores).
