"""Hook PostToolUse (Edit|Write): tras editar un .py ejecuta `mypy` (modo estricto) y devuelve los errores (exit 2)."""

import json
import os
import subprocess
import sys
from pathlib import Path

sys.stdin.reconfigure(encoding="utf-8")  # type: ignore[union-attr]
sys.stderr.reconfigure(encoding="utf-8")  # type: ignore[union-attr]


def interprete(raiz: Path) -> Path | None:
    """Python del `.venv` del proyecto (donde se instala mypy); `None` si no existe."""
    for candidato in (raiz / ".venv" / "Scripts" / "python.exe", raiz / ".venv" / "bin" / "python"):
        if candidato.exists():
            return candidato
    return None


def main() -> int:
    try:
        entrada = json.load(sys.stdin)
    except ValueError:
        return 0

    ruta = (entrada.get("tool_input") or {}).get("file_path")
    if not isinstance(ruta, str) or not ruta.lower().endswith(".py"):
        return 0

    raiz = Path(os.environ.get("CLAUDE_PROJECT_DIR") or entrada.get("cwd") or Path.cwd())
    python = interprete(raiz)
    if python is None:
        return 0  # dependencias sin instalar (pip install -e ".[dev]"): no hay nada que ejecutar

    r = subprocess.run(
        [str(python), "-m", "mypy", "--no-pretty"], cwd=raiz, capture_output=True, text=True, encoding="utf-8"
    )
    salida = f"{r.stdout}{r.stderr}".strip()
    if r.returncode == 0 or "No module named mypy" in salida:
        return 0

    print(f"mypy encontró errores tras editar {ruta}:\n{salida}\nCorrígelos antes de continuar.", file=sys.stderr)
    return 2


sys.exit(main())
