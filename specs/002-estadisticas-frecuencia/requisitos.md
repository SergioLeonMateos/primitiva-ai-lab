# Requisitos: Estadísticas de frecuencia

Estado: borrador

## Contexto
Una vez importado el histórico (spec 001), se quiere saber **con qué frecuencia ha salido cada número** y compararlo con lo que cabría esperar por puro azar.
El objetivo es descriptivo y educativo: ver cuánto se parece un histórico real a uno aleatorio. **No** se predice nada ni se destacan números "mejores".

> Esta spec es un **ejercicio**: está incompleta a propósito. Resuelve las preguntas abiertas, revísala con el subagente `revisor-specs` y apruébala tú (ver `docs/APRENDIZAJE.md`, ejercicio 3).

## Fuera de alcance
- Predicción, recomendaciones o ranking de "mejores números".
- Gráficos; exportación a ficheros.
- Contrastes de hipótesis (chi-cuadrado) — posible spec futura.

## Requisitos

### R1. Frecuencia de los números principales
- **R1.1** Cuando se calculan las estadísticas de un conjunto de N sorteos, el sistema deberá devolver, para cada número del 1 al 49, cuántas veces aparece entre los 6 números principales.
- **R1.2** El sistema deberá devolver junto a cada frecuencia observada su frecuencia esperada por azar, N × 6 / 49.
- **R1.3** El sistema deberá devolver la desviación de cada número, definida como frecuencia observada menos frecuencia esperada.
- **R1.4** Si el conjunto de sorteos está vacío, entonces el sistema deberá devolver un error `SIN_SORTEOS` en lugar de estadísticas.

### R2. Complementario y reintegro
- **R2.1** El sistema deberá devolver la frecuencia observada de cada valor del reintegro (0–9) junto a su frecuencia esperada por azar, N / 10.
- **R2.2** El sistema deberá devolver la frecuencia observada del complementario junto a su esperada por azar.

### R3. Presentación en la CLI
- **R3.1** Cuando se ejecuta `frecuencias <ruta>`, el sistema deberá mostrar una tabla con número, observada, esperada y desviación.
- **R3.2** El sistema deberá mostrar siempre, junto a la tabla, la nota de que las diferencias entre números son compatibles con el azar y no sirven para predecir.
- **R3.3** Donde se indique la opción `--ordenar`, el sistema deberá ordenar la tabla por el criterio indicado.

## Preguntas abiertas
- [ ] ¿Cuál es el valor esperado del **complementario**? (R2.2) Hay que decidir y justificar la fórmula: ¿N/49? ¿sobre qué universo, dado que no puede coincidir con los 6 principales?
- [ ] ¿Qué criterios admite `--ordenar` (número, observada, desviación)? ¿Cuál es el valor por defecto? ¿Ordenar por desviación contradice el principio de honestidad estadística? (R3.3)
- [ ] ¿Se muestran porcentajes además de recuentos?
- [ ] ¿Cuántos decimales y qué formato (coma decimal) en la tabla? (R3.1)
- [ ] ¿Se admite filtrar por rango de fechas (`--desde`, `--hasta`)? Si sí, ¿cómo se comporta con rangos vacíos?
- [ ] ¿Con pocos sorteos (p. ej. N < 30) se debe avisar de que la muestra es pequeña? ¿Con qué umbral y texto exacto?
- [ ] ¿Cómo se presenta la desviación en términos relativos a lo esperable por azar (desviación típica de una binomial)? ¿Entra en esta spec?
- [ ] ¿Qué códigos de salida usa `frecuencias` (coherentes con la spec 001)?
