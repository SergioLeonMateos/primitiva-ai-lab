# Arquitectura

Este documento tiene tres partes: la arquitectura del **código** (la CLI), la del **ecosistema SDD** (cómo se trabaja con agentes)
y la del **trabajo en paralelo con worktrees**. Para un mapa corto de carpetas, ver `.claude/rules/estructura.md`.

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
| Harness | `harness/` | Scripts que ejecutan Claude (`claude -p`, solo lectura) o gestionan worktrees. |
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

## 3. Worktrees: una spec, una rama, una carpeta

Un **worktree** es una segunda carpeta de trabajo del mismo repositorio, con su propia rama. Se usa uno por spec para que el trabajo
en curso no toque `main` hasta que el humano lo apruebe.

```
Workshop/
├── ProyectoSDD-IA-Primitiva-LAb/                  ← main (solo specs ya aprobadas y fusionadas)
└── ProyectoSDD-IA-Primitiva-LAb.worktrees/        ← FUERA del repo (pytest/mypy no ven sus tests)
    ├── 002-estadisticas-frecuencia/               ← rama spec/002-estadisticas-frecuencia
    └── 003-simulador/                             ← rama spec/003-simulador
```

Ciclo de vida:

1. `python harness/worktree_spec.py crear NNN-nombre` — crea la rama `spec/NNN-nombre` desde `main` y su carpeta, con su propio `.venv` e `pip install -e ".[dev]"`.
2. Se abre Claude Code **en esa carpeta**; `/spec-nueva`, `/spec-diseno` y `/spec-implementar` trabajan ahí
   (las skills se niegan a escribir si la rama es `main`).
3. El humano revisa y aprueba `informe.md`, y fusiona: `git merge spec/NNN-nombre` desde `main`.
4. `python harness/worktree_spec.py quitar NNN-nombre` — elimina la carpeta. La rama se conserva hasta que el humano la borre.

Notas:
- Cada worktree tiene su propio `.venv` (por eso se instala al crear) y sus propios hooks, porque `.claude/` está versionado.
- Varias specs en paralelo = varios worktrees, sin pisarse.
- La spec 001 es anterior a esta convención y vive directamente en `main`.
- `python harness/worktree_spec.py listar` muestra todos los worktrees (equivale a `git worktree list`).
