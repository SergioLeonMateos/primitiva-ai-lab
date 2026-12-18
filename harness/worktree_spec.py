"""Gestiona el worktree de una spec: una carpeta y una rama propias por spec.

Uso:
  python harness/worktree_spec.py crear  NNN-nombre [--sin-instalar]
  python harness/worktree_spec.py quitar NNN-nombre
  python harness/worktree_spec.py listar

Convención:
  rama      spec/NNN-nombre                    (se crea desde main)
  carpeta   ../<repo>.worktrees/NNN-nombre     (FUERA del repo: así pytest y mypy no ven sus tests)
`quitar` borra la carpeta pero NO la rama: fusionarla en main es decisión del humano.
"""

import re
import subprocess
import sys
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
NOMBRE_VALIDO = re.compile(r"[0-9]{3}-[a-z0-9]+(-[a-z0-9]+)*")
USO = (
    "Uso:\n  python harness/worktree_spec.py crear  NNN-nombre [--sin-instalar]\n"
    "  python harness/worktree_spec.py quitar NNN-nombre\n  python harness/worktree_spec.py listar"
)


def ejecutar(*cmd: str, cwd: Path = RAIZ) -> tuple[bool, str]:
    r = subprocess.run(cmd, cwd=cwd, capture_output=True, text=True, encoding="utf-8")
    return r.returncode == 0, f"{r.stdout}{r.stderr}".strip()


def instalar(carpeta: Path) -> tuple[bool, str]:
    """Crea el `.venv` del worktree e instala el proyecto con sus dependencias de desarrollo."""
    ok, salida = ejecutar(sys.executable, "-m", "venv", ".venv", cwd=carpeta)
    if not ok:
        return False, salida
    python = carpeta / ".venv" / ("Scripts/python.exe" if sys.platform == "win32" else "bin/python")
    return ejecutar(str(python), "-m", "pip", "install", "--quiet", "--disable-pip-version-check", "-e", ".[dev]", cwd=carpeta)


def main(argv: list[str]) -> int:
    orden = argv[0] if argv else None
    nombre = argv[1] if len(argv) > 1 else None
    flags = argv[2:]

    if orden == "listar":
        print(ejecutar("git", "worktree", "list")[1])
        return 0

    if orden not in ("crear", "quitar") or not nombre:
        print(USO, file=sys.stderr)
        return 1
    if not NOMBRE_VALIDO.fullmatch(nombre):
        print(f'Nombre no válido: "{nombre}". Formato: NNN-nombre-en-minusculas (p. ej. 003-simulador).', file=sys.stderr)
        return 1

    rama = f"spec/{nombre}"
    carpeta = RAIZ.parent / f"{RAIZ.name}.worktrees" / nombre

    if orden == "quitar":
        if not carpeta.exists():
            print(f"No existe el worktree {carpeta}", file=sys.stderr)
            return 1
        ok, salida = ejecutar("git", "worktree", "remove", str(carpeta))  # falla si hay cambios sin commit: es lo deseado
        print(f"Worktree quitado. La rama {rama} se conserva (fusiónala tú en main)." if ok else salida)
        return 0 if ok else 1

    # crear
    if not ejecutar("git", "rev-parse", "--verify", "main")[0]:
        print("No existe la rama main: el worktree se crea a partir de ella.", file=sys.stderr)
        return 1
    if carpeta.exists():
        print(f"Ya existe {carpeta}", file=sys.stderr)
        return 1
    rama_existe = ejecutar("git", "rev-parse", "--verify", rama)[0]
    args = ["worktree", "add", str(carpeta), rama] if rama_existe else ["worktree", "add", "-b", rama, str(carpeta), "main"]
    ok, salida = ejecutar("git", *args)
    if not ok:
        print(salida, file=sys.stderr)
        return 1
    print(f"Worktree creado:\n  rama    {rama}{' (ya existía)' if rama_existe else ' (nueva, desde main)'}\n  carpeta {carpeta}")

    if "--sin-instalar" not in flags:
        print('Creando .venv e instalando dependencias (pip install -e ".[dev]")...')
        ok, salida = instalar(carpeta)
        if not ok:
            print(salida, file=sys.stderr)
            return 1
    print("\nSiguiente paso: abre Claude Code en esa carpeta y ejecuta /spec-nueva (o la fase que toque).")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
