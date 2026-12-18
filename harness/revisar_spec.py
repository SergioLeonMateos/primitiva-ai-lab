"""Harness: revisa una spec ejecutando `claude -p` (modo no interactivo) con SOLO herramientas de lectura.

Uso: python harness/revisar_spec.py <NNN | carpeta-de-la-spec>

Garantías de seguridad:
  --tools "Read,Glob,Grep"  -> el modelo solo dispone de esas herramientas (no hay Bash, Edit ni Write).
  --allowedTools ...        -> las aprueba sin preguntar (no hay nadie para contestar en modo -p).
  --no-session-persistence  -> no deja sesión guardada en disco.
"""

import subprocess
import sys
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent


def main() -> int:
    if len(sys.argv) < 2:
        print("Uso: python harness/revisar_spec.py <NNN | carpeta-de-la-spec>", file=sys.stderr)
        return 1
    arg = sys.argv[1]

    dir_specs = RAIZ / "specs"
    nombres = sorted(d.name for d in dir_specs.iterdir() if d.is_dir() and not d.name.startswith("_"))
    carpeta = next((n for n in nombres if n == arg or n.startswith(arg)), None)
    if carpeta is None or not (dir_specs / carpeta / "requisitos.md").exists():
        print(f'No encuentro la spec "{arg}" en specs/ (¿tiene requisitos.md?).', file=sys.stderr)
        return 1

    prompt = (
        "Actúa como el subagente revisor-specs definido en .claude/agents/revisor-specs.md.\n"
        "Lee ese archivo para conocer los criterios y el formato de salida, y también "
        ".claude/rules/producto.md y .claude/rules/dominio.md.\n"
        f"Después revisa TODOS los documentos de specs/{carpeta}/ (requisitos.md y, si existen, diseno.md y tareas.md).\n"
        "No modifiques nada; responde solo con el informe de revisión."
    )

    try:
        r = subprocess.run(
            [
                "claude",
                "-p",
                "--tools", "Read,Glob,Grep",
                "--allowedTools", "Read,Glob,Grep",
                "--no-session-persistence",
                "--output-format", "text",
            ],
            cwd=RAIZ,
            input=prompt,
            capture_output=True,
            text=True,
            encoding="utf-8",
            shell=sys.platform == "win32",  # en Windows `claude` suele ser un .cmd
        )
    except OSError as e:
        print(f"No se pudo ejecutar claude: {e}", file=sys.stderr)
        return 1

    sys.stdout.reconfigure(encoding="utf-8")  # type: ignore[union-attr]
    sys.stdout.write(r.stdout)
    if r.stderr:
        sys.stderr.write(r.stderr)
    return r.returncode


if __name__ == "__main__":
    sys.exit(main())
