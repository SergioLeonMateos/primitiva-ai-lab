"""Lógica del comando `importar <ruta>`. Pura: la lectura del fichero se inyecta."""

from collections.abc import Callable, Sequence
from dataclasses import dataclass

from primitiva_ai_lab.importador.csv_sorteos import importar_csv
from primitiva_ai_lab.importador.resumen import formatear_resumen


@dataclass(frozen=True)
class SalidaComando:
    stdout: str
    stderr: str
    codigo: int


def ejecutar_importar(args: Sequence[str], leer_fichero: Callable[[str], str]) -> SalidaComando:
    """Ejecuta `importar <ruta>`; devuelve la salida en vez de imprimirla (la E/S vive solo en `cli.py`).

    Códigos de salida: 0 = sin filas rechazadas, 1 = uso incorrecto o fichero ilegible, 2 = hay filas rechazadas.
    """
    ruta = args[0] if args else ""
    if ruta == "":
        return SalidaComando(stdout="", stderr="Uso: importar <ruta>\n", codigo=1)

    try:
        texto = leer_fichero(ruta)
    except (OSError, UnicodeDecodeError):
        return SalidaComando(stdout="", stderr=f'No se puede leer el fichero "{ruta}".\n', codigo=1)

    resultado = importar_csv(texto)
    return SalidaComando(
        stdout=f"{formatear_resumen(resultado)}\n",
        stderr="",
        codigo=0 if not resultado.errores else 2,
    )
