# Requisitos: Importar sorteos desde CSV

Estado: aprobado

## Contexto
El laboratorio necesita un histórico de sorteos de La Primitiva como entrada de todo análisis o simulación posterior.
Esta spec define cómo se leen y validan sorteos desde un fichero CSV y qué resumen se muestra por consola.
Recuerda: los sorteos son aleatorios; el laboratorio analiza y simula, nunca predice.

## Formato de entrada
Texto CSV (UTF-8, separador coma) con esta cabecera exacta y una fila por sorteo:

```
fecha,n1,n2,n3,n4,n5,n6,complementario,reintegro
2026-01-01,3,14,22,31,40,47,9,5
```

## Fuera de alcance
- Campos entrecomillados, otros separadores (`;`) u otras codificaciones.
- Importar de URLs o APIs; escribir ficheros; importes de premios.
- Cualquier cálculo estadístico más allá del resumen de la importación (ver spec 002).

## Requisitos

### R1. Cabecera y formato del texto
- **R1.1** Cuando se importa un texto CSV cuya primera línea no vacía es exactamente `fecha,n1,n2,n3,n4,n5,n6,complementario,reintegro`, el sistema deberá procesar las líneas siguientes como sorteos.
- **R1.2** Si el texto no contiene ninguna línea no vacía o su primera línea no vacía no coincide con la cabecera esperada, entonces el sistema deberá devolver cero sorteos y un único error `CABECERA_INVALIDA` en la línea de esa cabecera (línea 1 si el texto está vacío).
- **R1.3** El sistema deberá ignorar las líneas en blanco y aceptar saltos de línea `\n` y `\r\n`.
- **R1.4** Si el texto empieza con la marca BOM de UTF-8 (`\uFEFF`), entonces el sistema deberá ignorarla antes de leer la cabecera.

### R2. Validación de cada fila
- **R2.1** Cuando una fila tiene 9 campos válidos, el sistema deberá producir un sorteo con la fecha, los 6 números principales ordenados de menor a mayor, el complementario y el reintegro, ignorando los espacios al principio y al final de cada campo.
- **R2.2** Si una fila no tiene exactamente 9 campos, entonces el sistema deberá rechazarla con el error `COLUMNAS_INCORRECTAS`.
- **R2.3** Si la fecha no tiene el formato `AAAA-MM-DD` o no es una fecha real del calendario (p. ej. `2026-02-30`), entonces el sistema deberá rechazar la fila con el error `FECHA_INVALIDA`.
- **R2.4** Si alguno de los 6 números principales no es un entero decimal (solo dígitos) entre 1 y 49, entonces el sistema deberá rechazar la fila con el error `NUMERO_INVALIDO`.
- **R2.5** Si entre los 6 números principales hay valores repetidos, entonces el sistema deberá rechazar la fila con el error `NUMERO_REPETIDO`.
- **R2.6** Si el complementario no es un entero decimal entre 1 y 49 o coincide con alguno de los 6 números principales, entonces el sistema deberá rechazar la fila con el error `COMPLEMENTARIO_INVALIDO`.
- **R2.7** Si el reintegro no es un entero decimal entre 0 y 9, entonces el sistema deberá rechazar la fila con el error `REINTEGRO_INVALIDO`.

### R3. Duplicados
- **R3.1** Si una fila válida tiene la misma fecha que una fila válida anterior, entonces el sistema deberá rechazar la segunda con el error `FECHA_DUPLICADA` y conservar la primera.

### R4. Resultado
- **R4.1** El sistema deberá devolver los sorteos válidos ordenados por fecha ascendente, con independencia del orden de las filas en el texto.
- **R4.2** El sistema deberá devolver, por cada fila rechazada, un error con su número de línea (empezando en 1 y contando las líneas en blanco), su código y un mensaje en español.
- **R4.3** Si una fila es inválida, entonces el sistema deberá seguir procesando el resto de filas y devolver todos los errores encontrados.

### R5. Comando `importar` de la CLI
- **R5.1** Cuando se ejecuta `importar <ruta>`, el sistema deberá mostrar las líneas `Sorteos importados: N`, `Rango de fechas: AAAA-MM-DD a AAAA-MM-DD` (primera y última fecha) y `Filas rechazadas: M`.
- **R5.2** Cuando N es mayor que 0, el sistema deberá mostrar la línea `Apariciones esperadas por azar de cada número (N x 6/49): X,XX`, donde X,XX es N × 6 / 49 con dos decimales y coma decimal.
- **R5.3** El sistema deberá mostrar siempre la nota `Nota: los sorteos son aleatorios; este laboratorio analiza y simula, no predice.`
- **R5.4** Cuando N es 0, el sistema deberá omitir las líneas de rango de fechas y de apariciones esperadas.
- **R5.5** Por cada fila rechazada, el sistema deberá mostrar una línea `Línea L: [CODIGO] mensaje`.
- **R5.6** Si no se indica la ruta o el fichero no se puede leer, entonces el sistema deberá escribir un mensaje de error y terminar con código de salida 1.
- **R5.7** Cuando la importación termina, el sistema deberá usar el código de salida 0 si no hay filas rechazadas y 2 si hay al menos una.

## Preguntas abiertas
- [x] ¿Se admiten ceros a la izquierda (`07`)? Sí: solo se exige que sean dígitos (R2.4).
- [x] ¿Qué pasa con fechas duplicadas? Se rechaza la segunda (R3.1).
