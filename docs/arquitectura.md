# Arquitectura

Este documento tiene tres partes: la arquitectura del **código** (la CLI), la del **ecosistema SDD** (cómo se trabaja con agentes)
y la del **trabajo en paralelo con worktrees**. Para un mapa corto de carpetas, ver `.claude/rules/estructura.md`.

## 1. Código

CLI en TypeScript + Node, sin dependencias de producción. Capas puras con una única capa de E/S:

```
            ┌──────────────────────────── src/cli.ts ────────────────────────────┐
 argv, fs ─►│  único punto de E/S: lee ficheros, imprime, fija el código de salida │
            └──────────────────────────────┬──────────────────────────────────────┘
                                           ▼
                         src/importador/comando.ts     ejecutarImportar(args, leerFichero)
                              │                                   → { stdout, stderr, codigo }
               ┌──────────────┴───────────────┐
               ▼                              ▼
   src/importador/csv.ts           src/importador/resumen.ts
   importarCsv(texto)              formatearResumen(resultado)
   cabecera, líneas, duplicados,   resumen + valor esperado por azar
   orden, errores por línea
               │
               ▼
   src/dominio/sorteo.ts           validarSorteo(crudo) → Sorteo | error
   reglas de La Primitiva          (6 números 1-49, complementario, reintegro 0-9, fecha real)
```

Principios:
- **Dependencias hacia abajo**: `cli → comando → csv/resumen → dominio`. El dominio no importa nada del resto.
- **Funciones puras**: la lectura de ficheros se inyecta (`leerFichero`), así se testea sin disco.
- **Errores como valores** (`ok`/`errores`), no excepciones; una importación parcial es el caso normal.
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
| Steering | `CLAUDE.md`, `.claude/rules/` | Reglas permanentes (`tests.md` solo con `tests/**/*.ts`). |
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
| `SessionStart` | `estado-specs.mjs` | Muestra rama, estado de cada spec (requisitos/diseño/tareas/informe) y avisa si estás en `main`. |
| `PreToolUse` `Edit\|Write` | `proteger-specs.mjs` | Bloquea (exit 2) editar `requisitos.md`/`informe.md` aprobados, y escribir `Estado: aprobado` en un `informe.md`. |
| `PostToolUse` `Edit\|Write` | `comprobar-tipos.mjs` | Ejecuta `tsc` tras editar un `.ts` y devuelve los errores (exit 2). |

Límite conocido: los hooks solo ven `Edit` y `Write`; un `sed` desde `Bash` no pasa por ellos.

## 3. Worktrees: una spec, una rama, una carpeta

Un **worktree** es una segunda carpeta de trabajo del mismo repositorio, con su propia rama. Se usa uno por spec para que el trabajo
en curso no toque `main` hasta que el humano lo apruebe.

```
Workshop/
├── ProyectoSDD-IA-Primitiva-LAb/                  ← main (solo specs ya aprobadas y fusionadas)
└── ProyectoSDD-IA-Primitiva-LAb.worktrees/        ← FUERA del repo (Vitest/tsc no ven sus tests)
    ├── 002-estadisticas-frecuencia/               ← rama spec/002-estadisticas-frecuencia
    └── 003-simulador/                             ← rama spec/003-simulador
```

Ciclo de vida:

1. `node harness/worktree-spec.mjs crear NNN-nombre` — crea la rama `spec/NNN-nombre` desde `main` y su carpeta, e instala dependencias.
2. Se abre Claude Code **en esa carpeta**; `/spec-nueva`, `/spec-diseno` y `/spec-implementar` trabajan ahí
   (las skills se niegan a escribir si la rama es `main`).
3. El humano revisa y aprueba `informe.md`, y fusiona: `git merge spec/NNN-nombre` desde `main`.
4. `node harness/worktree-spec.mjs quitar NNN-nombre` — elimina la carpeta. La rama se conserva hasta que el humano la borre.

Notas:
- Cada worktree tiene su propio `node_modules` (por eso `npm ci` al crear) y sus propios hooks, porque `.claude/` está versionado.
- Varias specs en paralelo = varios worktrees, sin pisarse.
- La spec 001 es anterior a esta convención y vive directamente en `main`.
- `node harness/worktree-spec.mjs listar` muestra todos los worktrees (equivale a `git worktree list`).
