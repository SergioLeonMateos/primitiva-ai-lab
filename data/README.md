# data/

**Todos los datos de esta carpeta son SINTÉTICOS**: no son resultados reales de La Primitiva.

- `sorteos-sinteticos.csv` — 40 sorteos (jueves y sábados desde 2026-01-01) generados con un PRNG con semilla fija
  (mulberry32, semilla 20260101). Todas las filas son válidas.
- `sorteos-con-errores.csv` — fichero pequeño con filas inválidas a propósito (duplicado, fecha inexistente,
  número repetido, complementario repetido, número fuera de rango, reintegro fuera de rango, columnas de menos)
  para ver cómo informa la importación.

Prueba: `python -m primitiva_ai_lab importar data/sorteos-sinteticos.csv`
