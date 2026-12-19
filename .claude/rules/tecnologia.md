# Tecnología

## Base
- **Python 3.12+** con anotaciones de tipos en todo el código (`src/` y `tests/`), comprobadas con `mypy` en **modo estricto**. Prohibido `Any` implícito.
- Tests con **pytest**. Entorno virtual en `.venv/` (no se versiona). Paquete en layout `src/`: imports absolutos `primitiva_ai_lab...`.
- **Presupuesto: 0 €.** Todo servicio externo debe tener un plan gratuito suficiente y estable; se anotan sus límites en el diseño de la spec que lo adopta.
- Criterios de elección: **amigable** (poca fricción para el propietario), **mantenible** (pocas piezas, estándar, bien documentado) y **potente** (que no limite lo que viene después).

## Dependencias
- Se permiten dependencias de producción, pero **solo las justificadas por escrito** en el `diseno.md` de la spec que las introduce:
  qué problema resuelven, por qué no basta la biblioteca estándar, licencia y mantenimiento. Nada «por si acaso».
- Las de desarrollo (`pytest`, `mypy`…) van en el extra `dev` de `pyproject.toml`; las de producción, en `dependencies`.
- Primero la biblioteca estándar (`sqlite3`, `statistics`, `random.Random(semilla)`, `datetime`); bibliotecas de análisis solo si el volumen o la complejidad lo exigen.

## Stack objetivo (propuesta; se valida en la primera spec de diseño)
Dos piezas independientes que comparten los datos:
1. **Trabajo programado en la nube** (corre aunque el PC esté apagado): tras cada sorteo descarga, **valida** y guarda los resultados.
   Candidato: *GitHub Actions* con `cron`. Hay que comprobar: la cuota gratuita en repositorios privados, que los trabajos programados pueden retrasarse,
   y que en repositorios públicos se desactivan tras 60 días sin actividad.
2. **Aplicación web** en Python que lee esos datos. Candidato: *Streamlit Community Cloud* (gratuito; la app «duerme» tras ~12 h sin visitas, lo que no afecta
   a la actualización de datos porque esta vive en la pieza 1).

Almacenamiento: el volumen es pequeño (unos miles de sorteos). Candidatos: **SQLite** (cero coste, un fichero; puede versionarse en el repositorio y dejar así
un historial auditable de cada cambio de datos) o un **Postgres gratuito gestionado** si se necesita acceso concurrente. Se decide con datos en la spec de diseño.

## Estilo de código
- Errores esperados como valores (dataclasses `Valido`/`Invalido`, listas de errores), no excepciones, en la lógica de dominio.
- Datos inmutables: `@dataclass(frozen=True)` y tuplas para colecciones fijas.
- **Funciones puras** en dominio, validación y análisis. La E/S (ficheros, red, base de datos, pantalla) vive solo en los bordes: `cli.py`, ingesta, persistencia e interfaz.
- **Red solo en la capa de ingesta.** El análisis y el generador nunca acceden a red.
- **Aleatoriedad siempre con semilla** (`random.Random(semilla)`, nunca el generador global), y la semilla se registra.
- **Secretos fuera del repositorio:** variables de entorno o secretos del proveedor; nunca en código, datos ni logs.
- Trampas de Python al validar texto: usar `[0-9]` y `re.fullmatch` (no `\d` ni `$`: `\d` casa dígitos Unicode y `$` casa antes de un `\n` final);
  partir líneas con `re.split(r"\r?\n", ...)` (no `str.splitlines()`, que parte por más separadores).
