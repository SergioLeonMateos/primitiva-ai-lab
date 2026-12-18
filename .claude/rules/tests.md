---
paths: ["tests/**/*.py"]
---

# Reglas de tests

- pytest. Un archivo `tests/<ruta>/test_<modulo>.py` por cada `src/primitiva_ai_lab/<ruta>/<modulo>.py`.
- **Cada test lleva el ID del requisito al principio del nombre**: `def test_r2_3_rechaza_fechas_duplicadas()` (R2.3 → `r2_3`).
  Un test sin ID de requisito no cuenta como cobertura de spec. Con `parametrize`, el ID va en el nombre de la función.
- TDD: primero se escribe el test y se ve **fallar por la razón correcta** (rojo), después el mínimo código (verde), después refactor.
- Estructura Arrange / Act / Assert. Un comportamiento por test.
- Datos de prueba siempre sintéticos y mínimos; los ficheros de ejemplo viven en `data/`.
- Sin dependencias de red, reloj ni aleatoriedad sin semilla.
- Los tests también pasan `mypy --strict`: anotar parámetros y retorno (`-> None`).
- No se modifica un test para que pase: si el test es correcto, se arregla el código; si el requisito cambia, se cambia la spec primero.
