# Arquitectura

Este documento tiene tres partes: la arquitectura del **código** (la CLI), la del **ecosistema SDD** (cómo se trabaja con agentes)
y el **árbol de ramas de trabajo**. Para un mapa corto de carpetas, ver `.claude/rules/estructura.md`.

## 1. Código

> **Estado inicial y provisional.** Hoy es una CLI en Python 3.12+ sin dependencias de producción. La arquitectura objetivo (ingesta programada, base de datos,
> interfaz web y nube; ver `.claude/rules/producto.md` y `tecnologia.md`) se diseñará con las nuevas specs.

Capas puras con una única capa de E/S:

```
   (rutas relativas a src/primitiva_ai_lab/)

            ┌──────────────────────────── cli.py ────────────────────────────────┐
 argv, E/S ►│  único punto de E/S: lee ficheros, imprime, fija el código de salida │
            └──────────────────────────────┬──────────────────────────────────────┘
                                           ▼
                         importador/comando.py     ejecutar_importar(args, leer_fichero)
                              │                                   → SalidaComando(stdout, stderr, codigo)
               ┌──────────────┴───────────────┐
               ▼                              ▼
   importador/csv_sorteos.py       importador/resumen.py
   importar_csv(texto)             formatear_resumen(resultado)
   cabecera, líneas, duplicados,   resumen + valor esperado por azar
   orden, errores por línea
               │
               ▼
   dominio/sorteo.py               validar_sorteo(crudo) → Valido | Invalido
   reglas de La Primitiva          (6 números 1-49, complementario, reintegro 0-9, fecha real)
```

Principios:
- **Dependencias hacia abajo**: `cli → comando → csv/resumen → dominio`. El dominio no importa nada del resto.
- **Funciones puras**: la lectura de ficheros se inyecta (`leer_fichero`), así se testea sin disco.
- **Errores como valores** (`Valido`/`Invalido`, listas de errores), no excepciones; una importación parcial es el caso normal.
- **Honestidad estadística**: cualquier cifra que se muestre va con su valor esperado por azar.

Códigos de salida de la CLI: `0` correcto · `1` uso incorrecto o fichero ilegible · `2` hay filas rechazadas.

## 2. Ecosistema SDD

```
 STEERING (siempre cargado)            CLAUDE.md · .claude/rules/*.md
        │
 FLUJO  ▼
 /spec-nueva ──► requisitos.md (borrador) ──► revisor-specs ──► HUMANO aprueba
 /spec-diseno ─► diseno.md + tareas.md (borrador) ───────────► HUMANO aprueba
 /spec-implementar ─► tarea a tarea (TDD) ─► última tarea ─► informe.md (borrador)
 revisor-codigo ─► verifica requisito → test → código ───────► HUMANO aprueba el informe y fusiona
```

| Pieza | Carpeta | Papel |
|---|---|---|
| Steering | `CLAUDE.md`, `.claude/rules/` | Reglas permanentes (`tests.md` solo con `tests/**/*.py`). |
| Skills | `.claude/skills/` | Las tres fases del flujo, lanzadas por el humano con `/`. |
| Subagentes | `.claude/agents/` | Revisión independiente con permisos mínimos. |
| Hooks | `.claude/hooks/` + `settings.json` | Garantías deterministas (ver tabla siguiente). |
| Harness | `harness/` | Scripts que ejecutan Claude desde fuera (`claude -p`, solo lectura). |
| Specs | `specs/NNN-nombre/` | `requisitos.md`, `diseno.md`, `tareas.md`, `informe.md`. |

### Documentos de una spec y quién decide su estado

| Documento | Lo escribe | Nace como | Lo aprueba |
|---|---|---|---|
| `requisitos.md` | `/spec-nueva` + humano | borrador | **humano** |
| `diseno.md` | `/spec-diseno` | borrador | **humano** |
| `tareas.md` | `/spec-diseno` | borrador | **humano** |
| `informe.md` | `/spec-implementar` (al acabar) | **borrador, siempre** | **humano** |

Regla común: **Claude nunca escribe `Estado: aprobado`**. Cada spec devuelve un informe y ese informe es un borrador hasta que el humano lo diga.

### Hooks

| Evento | Script | Efecto |
|---|---|---|
| `SessionStart` | `estado_specs.py` | Muestra rama, estado de cada spec (requisitos/diseño/tareas/informe) y avisa si estás en `main`. |
| `PreToolUse` `Edit\|Write` | `proteger_specs.py` | Bloquea (exit 2) editar `requisitos.md`/`informe.md` aprobados, y escribir `Estado: aprobado` en un `informe.md`. |
| `PostToolUse` `Edit\|Write` | `comprobar_tipos.py` | Ejecuta `mypy` (estricto) tras editar un `.py` y devuelve los errores (exit 2). Usa el `.venv` del proyecto; si no existe, no hace nada. |

Límite conocido: los hooks solo ven `Edit` y `Write`; un `sed` desde `Bash` no pasa por ellos.

## 3. Ramas: una spec, una rama, un solo repositorio

Cada spec se trabaja en su propia rama `spec/NNN-nombre`, **en la misma carpeta del proyecto**: no hay copias del repositorio ni carpetas duplicadas.
El trabajo en curso no toca `main` hasta que el humano lo aprueba y lo fusiona.

### Árbol de trabajo actual
Este diagrama es el mapa vivo de las ramas. **Se actualiza en el mismo commit que crea, fusiona o borra una rama**
(lo hace quien provoca el cambio, sea Claude o el humano). Muestra hitos, no todos los commits.

```mermaid
gitGraph
    commit id: "Ecosistema SDD inicial"
    commit id: "Worktree por spec y arquitectura"
    commit id: "Migracion a Python"
    commit id: "Agentes Torres y Griezmann"
    commit id: "producto.md reescrito"
    commit id: "C3 - 10 combinaciones por semana"
    branch arquitectura-arbol-ramas
    checkout arquitectura-arbol-ramas
    commit id: "Ramas en lugar de worktrees"
    commit id: "Secretos en .env y .mcp.json"
    checkout main
    merge arquitectura-arbol-ramas
```

Ramas vivas (no fusionadas) · última actualización: 2026-12-19

| Rama | Propósito | Estado |
|---|---|---|
| _(ninguna)_ | `arquitectura-arbol-ramas` ya está fusionada en `main` | — |

### Ciclo de vida de una spec
1. `git switch -c spec/NNN-nombre` desde `main`. Se añade la rama al diagrama.
2. `/spec-nueva`, `/spec-diseno` y `/spec-implementar` trabajan en esa rama (las skills se niegan a escribir si la rama es `main`).
3. El humano revisa y aprueba `informe.md`, y fusiona: `git merge spec/NNN-nombre` desde `main`. La rama pasa del bloque «vivas» a ser parte de `main` en el diagrama.
4. Se borra la rama ya fusionada: `git branch -d spec/NNN-nombre`.

Notas:
- Varias specs en paralelo = varias ramas; se cambia de una a otra con `git switch` (confirmando antes el trabajo en curso).
- Las ramas que no son de una spec (ajustes de producto, arquitectura, migraciones) usan un nombre descriptivo sin prefijo y también aparecen en el diagrama.
- Las specs 001 y 002 son anteriores a esta convención y provisionales; se rehacen desde cero.
