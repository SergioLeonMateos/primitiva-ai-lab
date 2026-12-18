"""Hook PreToolUse (Edit|Write): protege los documentos de spec cuyo estado decide el humano.

  1. requisitos.md e informe.md con "Estado: aprobado" no se editan (exit 2).
  2. Claude nunca escribe "Estado: aprobado" en un informe.md: el informe nace y se queda en borrador
     hasta que el humano lo cambie a mano (exit 2).

Entrada: JSON por stdin con tool_name, cwd y tool_input. El stderr con exit 2 se devuelve a Claude.
"""

import json
import re
import sys
from pathlib import Path

sys.stdin.reconfigure(encoding="utf-8")  # type: ignore[union-attr]
sys.stderr.reconfigure(encoding="utf-8")  # type: ignore[union-attr]

ES_APROBADO = re.compile(r"^Estado:\s*aprobado\s*$", re.IGNORECASE | re.MULTILINE)
DOCUMENTO_DE_SPEC = re.compile(r"(^|[\\/])specs[\\/][^\\/]+[\\/](requisitos|informe)\.md$", re.IGNORECASE)


def main() -> int:
    try:
        entrada = json.load(sys.stdin)
    except ValueError:
        return 0  # sin JSON válido no podemos decidir; no bloqueamos

    ti = entrada.get("tool_input") or {}
    ruta = ti.get("file_path")
    if not isinstance(ruta, str):
        return 0

    m = DOCUMENTO_DE_SPEC.search(ruta)
    if m is None:
        return 0
    documento = m[2].lower()

    # Regla 2: Claude no aprueba informes. Se mira el texto que se va a escribir.
    if documento == "informe":
        edits = ti.get("edits") if isinstance(ti.get("edits"), list) else []
        textos = [ti.get("content"), ti.get("new_string"), *(e.get("new_string") for e in edits if isinstance(e, dict))]
        if any(isinstance(t, str) and ES_APROBADO.search(t) for t in textos):
            print(
                f'BLOQUEADO: no puedes escribir "Estado: aprobado" en {ruta}. '
                "El informe de implementación siempre es borrador hasta que el humano lo apruebe él mismo. "
                'Déjalo en "Estado: borrador" y pídele al usuario que lo revise.',
                file=sys.stderr,
            )
            return 2

    # Regla 1: un documento ya aprobado no se edita.
    abs_ = (Path(entrada.get("cwd") or Path.cwd()) / ruta).resolve()
    if not abs_.exists():
        return 0  # archivo nuevo: se permite

    if ES_APROBADO.search(abs_.read_text(encoding="utf-8")):
        print(
            f'BLOQUEADO: {ruta} tiene "Estado: aprobado" y los documentos aprobados no se editan.\n'
            'Si hay que cambiarlo, el humano debe volver a poner "Estado: borrador" él mismo. '
            "Mientras tanto, reporta el problema al usuario en vez de editar.",
            file=sys.stderr,
        )
        return 2
    return 0


sys.exit(main())
