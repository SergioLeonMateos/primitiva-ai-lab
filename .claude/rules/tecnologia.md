# Tecnología

- TypeScript en **modo estricto** (`strict`, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`). Prohibido `any`.
- Node 20+ con ESM (`"type": "module"`). Imports relativos con extensión `.js` (resolución NodeNext).
- **Cero dependencias de producción**: solo la librería estándar de Node. Todo lo demás va en `devDependencies`
  (`typescript`, `vitest`, `tsx`, `@types/node`).
- Tests con Vitest; ejecución en desarrollo con tsx.
- Errores esperados como valores (resultado con `ok`/`errores`), no excepciones, en la lógica de dominio.
- Funciones puras y sin efectos para dominio e importación; la E/S (leer ficheros, imprimir) vive solo en `src/cli.ts`.
- Nada de red ni aleatoriedad sin semilla en los módulos de análisis.
