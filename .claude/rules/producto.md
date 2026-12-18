# Producto

## Visión
Primitiva AI Lab es un laboratorio para **entender** los sorteos de La Primitiva con datos:
importar históricos, calcular estadísticas y simular sorteos. Y es, sobre todo, un
proyecto para aprender a trabajar con agentes de IA mediante SDD.

## Honestidad estadística (obligatoria)
- Los sorteos son independientes y aleatorios. **Nunca** se predice ni se sugieren "números con más opciones".
- Toda estadística se presenta **junto a su valor esperado por azar** (p. ej. frecuencia observada vs. esperada).
- Las diferencias pequeñas se describen como ruido aleatorio salvo que haya una medida de significación explícita.
- Prohibido en código, textos y mensajes de la CLI: "números calientes/fríos" sin contexto, "recomendados", "más probables", "predicción".
- Los resultados de simulaciones se rotulan como simulación.

## Hoja de ruta
1. **Spec 001** — importar sorteos desde CSV (hecha).
2. **Spec 002** — estadísticas de frecuencia con valor esperado (ejercicio del usuario).
3. Spec 003 — simulador de sorteos con semilla reproducible.
4. Spec 004 — comprobador de boletos (categorías de premio).
5. Spec 005 — informe en texto/Markdown.
