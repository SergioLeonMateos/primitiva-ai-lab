# Producto: Primitiva AI Lab

## Propósito
Primitiva AI Lab persigue dos objetivos, por este orden:

1. **Aprender a trabajar con Claude y con el ecosistema SDD**: steering, specs, skills, subagentes, hooks y harness.
   Cada decisión de proceso importa tanto como el producto que sale de ella.
2. **Construir una aplicación real de análisis y generación de apuestas para La Primitiva**, mantenida de forma automática y accesible desde la nube.

## Visión del producto
Una aplicación con interfaz web y base de datos que mantiene al día, sin intervención manual, el histórico completo de sorteos de La Primitiva
(con y sin Joker), identifica **números calientes** según distintas casuísticas y genera cada semana las combinaciones que el usuario debe jugar.

**Usuario:** uso personal, un único usuario (el propietario del proyecto). No hay cuentas ni multiusuario.

## Capacidades

### C1. Histórico completo y siempre actualizado
- Todos los sorteos desde que existen registros, **con y sin Joker**.
- Descarga inicial del histórico y **actualización automática** tras cada sorteo, sin que el usuario haga nada.
- Persistencia en base de datos. La importación manual desde CSV (spec 001) se conserva como vía de carga y de pruebas.

### C2. Análisis de números calientes
**Número caliente** = número con mayor frecuencia de aparición dentro de una ventana de análisis. Es una medida descriptiva del pasado.
Casuísticas iniciales (lista abierta, cada una se concreta en su spec):
- Por **ventana temporal**: últimos 30 días, último año, histórico completo u otra ventana indicada.
- Por **pares** (y, en su caso, tríos) de números que salen juntos.
- Por posición de la combinación, reintegro y complementario.
- Por día de la semana del sorteo.

### C3. Generador semanal de apuestas
- Cada semana genera **10 combinaciones** para **cada día de sorteo**, y las presenta como las que se deben jugar.
- Cada combinación tiene 6 o 7 números (apuesta simple o múltiple) más reintegro; el complementario lo determina el sorteo, no el jugador (a confirmar).
- Los criterios de selección usan el análisis de C2 y son configurables.
- Cada generación queda registrada con su fecha, parámetros y semilla, para poder reproducirla y comprobarla después.

### C4. Interfaz de usuario
Interfaz web para consultar el histórico, explorar los análisis, ver y archivar las combinaciones semanales y revisar el estado de las actualizaciones.

### C5. Operación en la nube, automatizada
Despliegue y actualización de datos totalmente automatizados: sin pasos manuales para publicar una versión ni para mantener los datos al día.

## Principios de producto
1. **Transparencia estadística.** Toda cifra muestra su base: ventana de análisis, número de sorteos y valor esperado por azar.
   «Caliente» significa *más frecuente en esa ventana*, nunca «más probable».
2. **Sin promesas de ventaja.** Los sorteos son independientes y aleatorios. La aplicación no afirma ni insinúa que sus combinaciones aumenten la probabilidad de ganar.
   Prohibido en código, textos y mensajes: «predicción», «más probable», «garantizado», «mejores opciones».
3. **Salidas rotuladas.** Todo resultado indica su naturaleza: *histórico*, *análisis*, *simulación* o *generado*.
4. **Reproducible.** El generador usa semilla registrada: misma entrada y misma semilla, mismas combinaciones.
5. **Juego responsable.** Antes de jugar se muestra el coste semanal total de las combinaciones generadas.

## Fuera de alcance (v1)
- Comprar o pagar boletos automáticamente: la aplicación indica qué jugar y el usuario juega.
- Otros juegos (Bonoloto, Euromillones, El Gordo…) y otros países.
- Multiusuario, cuentas, notificaciones a terceros.
- Importes de premios y gestión de bote.

## Hoja de ruta (orientativa; cada punto nace como spec)
1. **Spec 001** — importar sorteos desde CSV (hecha).
2. **Spec 002** — estadísticas de frecuencia con valor esperado (borrador).
3. Spec 003 — base de datos y modelo del histórico, con y sin Joker.
4. Spec 004 — descarga automática del histórico y actualización programada.
5. Spec 005 — números calientes por casuísticas (ventanas, pares).
6. Spec 006 — generador semanal de apuestas.
7. Spec 007 — interfaz web.
8. Spec 008 — despliegue en la nube y automatización de extremo a extremo.

## Decisiones pendientes
- **Fuente oficial de datos** y condiciones de uso para descargarla automáticamente.
- **Papel de la IA** en el análisis y en el generador (estadística clásica, modelos, LLM…).
- **Stack** de interfaz, base de datos y nube. Hoy `tecnologia.md` fija una CLI sin dependencias de producción: habrá que revisarlo en la spec correspondiente.
- **Modelo de apuesta:** nº de números por combinación, reintegro elegido y tratamiento del Joker.
