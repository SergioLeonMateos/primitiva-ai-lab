---
paths: ["tests/**/*.ts"]
---

# Reglas de tests

- Vitest. Un archivo `tests/<ruta>/<modulo>.test.ts` por cada `src/<ruta>/<modulo>.ts`.
- **Cada test lleva el ID del requisito en el nombre**: `it('[R2.3] rechaza fechas duplicadas', ...)`.
  Un test sin ID de requisito no cuenta como cobertura de spec.
- TDD: primero se escribe el test y se ve **fallar por la razón correcta** (rojo), después el mínimo código (verde), después refactor.
- Estructura Arrange / Act / Assert. Un comportamiento por test.
- Datos de prueba siempre sintéticos y mínimos; los ficheros de ejemplo viven en `data/`.
- Sin dependencias de red, reloj ni aleatoriedad sin semilla.
- No se modifica un test para que pase: si el test es correcto, se arregla el código; si el requisito cambia, se cambia la spec primero.
