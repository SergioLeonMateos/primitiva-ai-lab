# Dominio: La Primitiva

## Sorteo
- **6 números principales**: enteros distintos entre 1 y 49 (sin repetir). Se guardan ordenados ascendentemente.
- **1 complementario**: entero entre 1 y 49, distinto de los 6 principales.
- **1 reintegro**: entero entre 0 y 9 (puede repetirse con cualquier otro número).
- **Fecha** en formato ISO `YYYY-MM-DD`. Un sorteo por fecha en nuestros datos.

## Categorías de premio (apuestas simples)
| Categoría | Aciertos |
|---|---|
| Especial | 6 + reintegro |
| 1ª | 6 |
| 2ª | 5 + complementario |
| 3ª | 5 |
| 4ª | 4 |
| 5ª | 3 |
| Reintegro | reintegro acertado (sin otro premio) |

El complementario solo cuenta para la 2ª categoría. Los importes de premio no se modelan (dependen del bote).

## Valores esperados útiles
- Cada número principal aparece en un sorteo con probabilidad 6/49.
- Frecuencia esperada de un número en N sorteos: `N * 6 / 49`.
- Cada reintegro: probabilidad 1/10.
- Combinaciones posibles de 6 entre 49: C(49,6) = 13.983.816.
