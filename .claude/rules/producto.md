# Producto: Primitiva AI Lab

## Propósito
Dos objetivos, por este orden:

1. **Aprender a trabajar con Claude y con el ecosistema SDD**: steering, specs, skills, subagentes, hooks y harness.
   Cada decisión de proceso importa tanto como el producto que sale de ella.
2. **Construir una aplicación real de análisis estadístico y generación de apuestas para La Primitiva**, que se mantiene sola y está siempre disponible.

## Visión
Una aplicación con interfaz web y base de datos que **mantiene al día, sin intervención manual y con el PC apagado**, el histórico completo de sorteos
de La Primitiva (con y sin Joker), analiza la frecuencia de los números bajo distintos criterios (**números calientes**) y
**genera cada semana las combinaciones que el usuario juega**.

Se trabaja con **probabilidad y estadística, no con adivinación**: la aplicación describe el pasado, calcula valores esperados y aplica criterios
declarados para proponer combinaciones, pero nunca afirma que vayan a acertar ni que mejoren la probabilidad de ganar.

**Usuario:** uso personal, un único usuario (el propietario). No hay cuentas ni multiusuario.

## Datos: veracidad como prioridad
La calidad de cualquier análisis depende de la fiabilidad de los sorteos. Por eso la veracidad prima sobre la comodidad:
- **Una fuente de verdad:** los resultados oficiales de Loterías y Apuestas del Estado. Todo dato guarda su origen y la fecha de descarga.
- **Carga inicial:** los dos CSV del histórico (con y sin Joker) que aporta el propietario; se validan igual que cualquier otra entrada.
- **Actualización automática:** un trabajo programado en la nube, ajeno al PC del usuario, incorpora cada sorteo tras celebrarse (lunes, jueves y sábado).
- **Validación estricta:** formato, rangos y reglas del juego (ver `dominio.md`), fechas únicas. Una fecha que no caiga en un día de sorteo habitual se marca para revisión, no se rechaza (el calendario ha cambiado con los años y hay festivos desplazados).
- **Sin sobrescrituras silenciosas:** si un dato nuevo contradice uno ya guardado, se conserva el original, se avisa y decide el humano.
- **Trazabilidad:** quedan registrados qué se cargó, cuándo, desde dónde y qué se rechazó.
- **Fallo visible:** si la actualización falla o la fuente cambia de formato, la aplicación lo indica en lugar de mostrar datos desfasados como si estuvieran al día.

## Capacidades

### C1. Histórico completo y siempre actualizado
Todos los sorteos desde que existen registros, con y sin Joker, almacenados en base de datos y actualizados automáticamente.
El Joker se guarda **solo como histórico**: no se generan apuestas de Joker.

### C2. Análisis estadístico de números calientes
**Número caliente** = número con mayor frecuencia de aparición dentro de una ventana de análisis. Es una medida descriptiva del pasado.
Casuísticas iniciales (lista abierta; cada una se concreta en su spec):
- **Ventana temporal:** últimos 30 días, último año, histórico completo u otra indicada.
- **Pares** (y, en su caso, tríos) de números que salen juntos.
- Reintegro y complementario; día de la semana del sorteo.
Toda cifra se acompaña de su base (ventana y nº de sorteos) y de su valor esperado por azar.

### C3. Generador semanal de apuestas
- Genera **10 combinaciones por semana**. Esas mismas 10 se juegan en **los tres sorteos de la semana** (lunes, jueves y sábado):
  10 combinaciones × 3 sorteos = 30 apuestas semanales. La semana va de lunes a domingo y las combinaciones están disponibles antes del sorteo del lunes.
- Cada combinación son **6 números del 1 al 49 y 1 reintegro del 0 al 9**. El complementario forma parte del resultado del sorteo, no de la apuesta.
- Los criterios de selección se basan en C2, son configurables y se muestran junto a cada combinación.
- Cada generación queda registrada con fecha, parámetros y semilla, para reproducirla y compararla después con **cada uno de los tres sorteos** de su semana.
- Antes de jugar se muestra el coste total de la semana: 10 combinaciones × 3 sorteos × precio de la apuesta (precio vigente en la web oficial).

### C4. Interfaz web
Consultar el histórico, explorar los análisis, ver y archivar las combinaciones semanales y revisar el estado de las actualizaciones.

### C5. Operación en la nube, automatizada
Coste **0 €**. Despliegue y actualización de datos sin pasos manuales. Se prioriza lo más **amigable, mantenible y potente** dentro de esa restricción.

## Principios de producto
1. **Probabilidad y estadística, no predicción.** Los sorteos son independientes y aleatorios. Prohibido en código, textos y mensajes afirmar o insinuar
   predicción o ventaja: «predicción», «más probable», «garantizado», «mejores opciones». «Caliente» significa *más frecuente en esa ventana*.
2. **Transparencia.** Toda cifra muestra su base, su ventana y su valor esperado por azar. Toda propuesta muestra el criterio que la generó.
3. **Salidas rotuladas.** Todo resultado indica su naturaleza: *histórico*, *análisis*, *simulación* o *generado*.
4. **Reproducible.** Generación con semilla registrada: misma entrada y misma semilla, mismas combinaciones.
5. **Juego responsable.** Coste semanal visible antes de jugar.

## Fuera de alcance (v1)
- Comprar o pagar boletos: la aplicación indica qué jugar y el usuario juega.
- Generar apuestas de Joker. Otros juegos (Bonoloto, Euromillones, El Gordo…) y otros países.
- Multiusuario, cuentas y notificaciones a terceros.
- Importes de premios y gestión del bote.

## Estado y hoja de ruta
Fase actual: **atar el ecosistema** (steering, agentes, skills, hooks y harness). Las specs `001` y `002` existentes son provisionales y **se redefinirán desde cero**
cuando el ecosistema esté cerrado; no se amplían mientras tanto. Después, cada capacidad nace como spec nueva, en este orden orientativo:
1. Modelo de datos y almacenamiento del histórico, con y sin Joker (C1).
2. Carga de los CSV y validación de veracidad (C1).
3. Descarga y actualización automáticas desde la fuente oficial (C1, C5).
4. Estadísticas de frecuencia y números calientes (C2).
5. Generador semanal de apuestas (C3).
6. Interfaz web (C4).
7. Despliegue y automatización de extremo a extremo (C5).

## Decisiones pendientes
- **Fuente de actualización automática:** no hay descarga oficial en CSV localizada; hay que decidir cómo y desde dónde obtener cada sorteo y revisar sus condiciones de uso.
- **Papel de la IA** dentro del producto (estadística clásica, simulación, informes redactados por un LLM…). Hoy Claude participa en *construir* el proyecto.
- **Stack gratuito** de ejecución programada, almacenamiento e interfaz: ver propuesta en `tecnologia.md`.
- **Reintegro:** si el generador lo propone o es el jugador quien lo elige en el boleto.
