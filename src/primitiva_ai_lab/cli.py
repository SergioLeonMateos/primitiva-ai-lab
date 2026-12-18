"""Único punto de E/S: lee ficheros y argumentos, escribe en consola. Sin lógica propia."""

import sys
from collections.abc import Sequence

from primitiva_ai_lab.importador.comando import ejecutar_importar


def _leer_fichero(ruta: str) -> str:
    # newline="" conserva los saltos de línea tal cual: el importador decide qué es una línea (R1.3).
    with open(ruta, encoding="utf-8", newline="") as f:
        return f.read()


def main(argv: Sequence[str] | None = None) -> int:
    # Salida en UTF-8 aunque la consola (p. ej. Windows) use otra codificación: los mensajes llevan tildes.
    for flujo in (sys.stdout, sys.stderr):
        flujo.reconfigure(encoding="utf-8")  # type: ignore[union-attr]

    args = list(sys.argv[1:] if argv is None else argv)
    if args and args[0] == "importar":
        salida = ejecutar_importar(args[1:], _leer_fichero)
        sys.stdout.write(salida.stdout)
        sys.stderr.write(salida.stderr)
        return salida.codigo

    sys.stderr.write("Uso: primitiva-ai-lab importar <ruta>\n")
    return 1


if __name__ == "__main__":
    raise SystemExit(main())
