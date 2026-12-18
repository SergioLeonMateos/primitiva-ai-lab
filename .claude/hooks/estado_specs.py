"""Hook SessionStart: imprime la rama y el estado de cada spec. Lo que sale por stdout entra en el contexto de Claude."""

import os
import re
import subprocess
import sys
from pathlib import Path

sys.stdout.reconfigure(encoding="utf-8")  # type: ignore[union-attr]

raiz = Path(os.environ.get("CLAUDE_PROJECT_DIR") or Path.cwd())
dir_specs = raiz / "specs"


def leer_estado(ruta: Path) -> str | None:
    if not ruta.exists():
        return None
    m = re.search(r"^Estado:\s*(\w+)", ruta.read_text(encoding="utf-8"), re.IGNORECASE | re.MULTILINE)
    return m[1].lower() if m else "sin estado"


def contar_tareas(ruta: Path) -> tuple[int, int] | None:
    if not ruta.exists():
        return None
    texto = ruta.read_text(encoding="utf-8")
    hechas = len(re.findall(r"^\s*- \[x\]", texto, re.IGNORECASE | re.MULTILINE))
    pendientes = len(re.findall(r"^\s*- \[ \]", texto, re.MULTILINE))
    return hechas, hechas + pendientes


def rama_actual() -> str:
    try:
        r = subprocess.run(
            ["git", "branch", "--show-current"], cwd=raiz, capture_output=True, text=True, encoding="utf-8"
        )
    except OSError:
        return ""
    return r.stdout.strip() if r.returncode == 0 else ""


def main() -> None:
    if not dir_specs.exists():
        print("Estado de las specs: no existe la carpeta specs/.")
        return

    specs = sorted(d.name for d in dir_specs.iterdir() if d.is_dir() and not d.name.startswith("_"))

    rama = rama_actual()
    lineas: list[str] = []
    if rama:
        lineas.append(f"Rama actual: {rama}")
    if rama in ("main", "master"):
        lineas.append(
            "AVISO: estás en la rama principal. Las specs nuevas se trabajan en un worktree propio: "
            "python harness/worktree_spec.py crear NNN-nombre (ver docs/arquitectura.md)."
        )
    lineas.append("Estado de las specs (specs/):")
    for nombre in specs:
        base = dir_specs / nombre
        req = leer_estado(base / "requisitos.md") or "sin requisitos"
        dis = leer_estado(base / "diseno.md")
        tar = contar_tareas(base / "tareas.md")
        inf = leer_estado(base / "informe.md")
        partes = [f"requisitos {req}"]
        partes.append(f"diseño {dis}" if dis else "sin diseño")
        partes.append(f"{tar[0]}/{tar[1]} tareas hechas" if tar else "sin tareas")
        partes.append(f"informe {inf}" if inf else "sin informe")
        lineas.append(f"- {nombre}: {', '.join(partes)}")
    if not specs:
        lineas.append("- (no hay specs todavía)")
    lineas.append("Recuerda: no hay código sin spec aprobada.")
    print("\n".join(lineas))


main()
