# Aprendizaje: SDD con agentes de IA

Este repositorio es un laboratorio para **aprender a trabajar con agentes de IA** sin perder el control del resultado.
La idea central: la especificación (spec) manda, el código es una consecuencia, y cada pieza del ecosistema existe para que eso se cumpla.

## Mapa de conceptos

| Concepto | Qué es | Dónde está aquí | Qué problema resuelve |
|---|---|---|---|
| **SDD** (Spec-Driven Development) | Desarrollo guiado por especificación: primero qué, luego cómo, luego código. | `specs/` | El agente "inventa" requisitos si no se le dan. |
| **Steering** | Contexto permanente del proyecto que el agente lee siempre. | `CLAUDE.md`, `.claude/rules/` | Repetir las mismas reglas en cada prompt. |
| **Skill** | Procedimiento reutilizable (`/nombre`) que se carga solo cuando se usa. | `.claude/skills/` | Hacer el flujo repetible sin llenar el contexto. |
| **Subagente** | Otro Claude con contexto limpio y herramientas limitadas. | `.claude/agents/` | Revisión independiente; permisos mínimos. |
| **Hook** | Comando que el *harness* ejecuta en un evento (inicio, antes/después de una herramienta). | `.claude/hooks/`, `.claude/settings.json` | Garantías **deterministas**: el hook siempre se ejecuta; una instrucción en `CLAUDE.md`, no. |
| **Harness** | El programa que ejecuta al modelo y le da herramientas y permisos; también, un script que lo lanza desde fuera. | `harness/` (`claude -p`) | Usar al agente como una herramienta de línea de comandos, con límites. |
| **Permisos** | Lista de qué herramientas/comandos puede usar el agente sin preguntar. | `.claude/settings.json` → `permissions` | Menos interrupciones sin dar carta blanca. |
| **EARS** | Plantillas de frase para requisitos (Cuando… / Si… entonces… / Mientras…). | `specs/README.md` | Requisitos no ambiguos y comprobables. |
| **TDD** | Rojo (test falla) → verde (mínimo código) → refactor. | `.claude/skills/spec-implementar` | Que el código haga solo lo que pide un test. |
| **Rama por spec** | Cada spec se trabaja en su propia rama `spec/NNN-nombre` del mismo repo; el árbol de ramas se dibuja en un Mermaid. | `docs/arquitectura.md` §3 | Trabajar una spec sin tocar `main`, y ver de un vistazo qué hay en curso. |
| **Informe** | Documento que devuelve cada spec al terminar; siempre borrador hasta que el humano lo aprueba. | `specs/NNN/informe.md` | Que la decisión final no la tome el agente que escribió el código. |
| **Trazabilidad** | Cadena requisito → test → código verificable. | `def test_r2_3_…()` en `tests/` | Saber qué requisito cubre cada test y cuáles faltan. |

## Cómo encajan

```
idea ─► /spec-nueva ─► requisitos (borrador) ─► revisor-specs ─► HUMANO aprueba
        ─► /spec-diseno ─► diseño + tareas ─► HUMANO aprueba
        ─► /spec-implementar (TDD, una tarea) ─► revisor-codigo ─► siguiente tarea
        ─► última tarea: informe.md (SIEMPRE borrador) ─► HUMANO lo aprueba y fusiona la rama
   cada spec vive en su rama (spec/NNN-nombre), reflejada en el Mermaid de arquitectura
   hooks vigilan: estado al iniciar · requisitos/informe aprobados intocables · Claude no aprueba informes · mypy tras cada .py
```

La pieza humana no es burocracia: **aprobar es la decisión que no se delega**.

## Cosas que conviene saber

- Los hooks solo ven las herramientas indicadas en el `matcher` (`Edit|Write`). Un `sed -i` desde `Bash` **no** pasa por `proteger-specs`:
  un hook es un cinturón de seguridad frente a errores, no una barrera contra alguien que lo esquiva.
- `comprobar_tipos` se dispara también en la fase **roja** de TDD (un test que importa un módulo inexistente da error de tipos en `mypy`).
  Es esperado: ese aviso es parte del rojo.
- Un test pasa o falla; un requisito solo está "cubierto" si existe un test con su ID **y** ese test comprueba de verdad el comportamiento.

## Ejercicios guiados

### 1. Recorre la spec 001 (30 min)
1. Lee `specs/001-importar-sorteos/requisitos.md`. Elige 3 requisitos y localiza su test: `grep -rn "test_r2_5_" tests/`.
2. Localiza el código que lo cumple (`src/primitiva_ai_lab/dominio/sorteo.py`). ¿Qué decisión de diseño (D1–D7) explica por qué está ahí?
3. Ejecuta `python -m primitiva_ai_lab importar data/sorteos-con-errores.csv` y asocia cada línea de error con un requisito.

**Pregunta:** ¿qué requisito habría que cambiar para admitir `;` como separador, y qué tests se romperían?

### 2. Rompe un requisito a propósito (15 min)
1. Cambia en `src/primitiva_ai_lab/dominio/sorteo.py` el límite `<= 49` por `<= 50` en los números principales.
2. Ejecuta `python -m pytest`. ¿Qué tests fallan? Fíjate en que los **IDs** te dicen qué requisito has roto, sin leer el código.
3. Revierte el cambio.

### 3. Termina la spec 002 (60 min) — spec-nueva
1. Abre `specs/002-estadisticas-frecuencia/requisitos.md` y responde cada **pregunta abierta** (tú decides, no el agente).
2. Actualiza los requisitos: añade el valor esperado del complementario, el comportamiento de `--ordenar`, el umbral de muestra pequeña…
3. Pasa el revisor: `python harness/revisar_spec.py 002` o pídele a Claude que use el subagente `revisor-specs`.
4. Corrige los hallazgos **BLOQUEANTES**. Cuando estés conforme, cambia **tú** `Estado: borrador` por `Estado: aprobado`.
5. Comprueba que el hook te protege: pídele a Claude que edite ese `requisitos.md` y observa el bloqueo.

### 4. Diseño e implementación de la spec 002 (2 h) — spec-diseno + spec-implementar
1. `/spec-diseno 002` (intenta antes con requisitos en borrador: debe negarse).
2. Revisa `diseno.md` y `tareas.md`; aprueba.
3. `/spec-implementar 002` repetidamente, una tarea cada vez. En cada una verifica que viste el test **rojo** antes del verde.
4. `revisor-codigo` al final: ¿hay requisitos sin test?

**Reto de honestidad:** ¿cómo se asegura un test de que la salida de `frecuencias` **siempre** muestra el valor esperado junto a la frecuencia observada?

### 5. Tu propio hook (30 min)
Escribe un hook `PreToolUse` sobre `Edit|Write` que bloquee (exit 2) cualquier archivo de `src/` cuyo contenido nuevo contenga las palabras "predicción", "garantizado" o "más probable" (principio de honestidad estadística).
Pruébalo enviándole a mano un JSON por stdin, como se hace en la prueba de los hooks de este repo.

### 6. Trazabilidad automática (45 min)
Escribe un script `harness/trazabilidad.py` que lea los IDs `R<n>.<m>` de un `requisitos.md` y liste los que no aparecen en ningún `def test_r<n>_<m>_…` de `tests/`.
¿Qué requisitos de la spec 002 salen sin cubrir? (Todos: aún no hay tests.)

### 7. Tu primera rama de spec (30 min)
1. `git switch -c spec/002-estadisticas-frecuencia` y abre ahí Claude Code.
2. Haz ahí el ejercicio 3. Comprueba con `git status` y `git branch` que `main` no se ha tocado.
3. Pídele a Claude que ponga `Estado: aprobado` en un `informe.md`: observa el bloqueo. Apruébalo tú a mano.
4. Fusiona (`git merge spec/002-estadisticas-frecuencia` desde `main`), borra la rama y **actualiza el Mermaid** de `docs/arquitectura.md` §3.

## Glosario rápido de comandos

| Quiero… | Comando |
|---|---|
| Ver el estado de las specs | `python .claude/hooks/estado_specs.py` |
| Ejecutar tests / tipos | `python -m pytest` · `python -m mypy` |
| Probar la CLI | `python -m primitiva_ai_lab importar data/sorteos-sinteticos.csv` |
| Revisar una spec sin tocarla | `python harness/revisar_spec.py 002` |
| Crear la rama de una spec | `git switch -c spec/NNN-nombre` |
