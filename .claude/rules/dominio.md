# Dominio: La Primitiva

## Sorteo
- **Calendario:** lunes, jueves y sábado a las 21:40 (hora de Madrid), según la web oficial de Loterías y Apuestas del Estado (comprobado el 2026-12-19).
  El calendario ha cambiado a lo largo de la historia y los festivos pueden desplazar un sorteo: una fecha fuera de esos días es motivo de revisión, no de rechazo.
- **6 números principales**: enteros distintos entre 1 y 49 (sin repetir). Se guardan ordenados ascendentemente.
- **1 complementario**: entero entre 1 y 49, distinto de los 6 principales. **Se extrae en el sorteo; el jugador no lo elige.** Solo cuenta para la 2ª categoría.
- **1 reintegro**: entero entre 0 y 9 (puede repetirse con cualquier otro número).
- **Fecha** en formato ISO `YYYY-MM-DD`. Un sorteo por fecha en nuestros datos.

## Apuesta (lo que juega el usuario)
Una apuesta simple son **6 números distintos del 1 al 49** y un **reintegro del 0 al 9**. Precio y reglas vigentes: web oficial.
El generador del producto produce solo apuestas simples (ver `producto.md`).

## Joker
Juego opcional y aparte, asociado a un boleto de La Primitiva; se identifica con un número de 7 dígitos asignado al validar el boleto.
En este proyecto **solo se guarda como histórico**; no se generan apuestas de Joker.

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
- Cada sorteo es independiente de los anteriores: la frecuencia pasada no cambia la probabilidad del próximo.
