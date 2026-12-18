"""Importación de sorteos desde texto CSV. Puro: el texto llega ya leído."""

import re
from dataclasses import dataclass

from primitiva_ai_lab.dominio.sorteo import CodigoError, Invalido, Sorteo, SorteoCrudo, validar_sorteo

CABECERA_ESPERADA = "fecha,n1,n2,n3,n4,n5,n6,complementario,reintegro"
_COLUMNAS = len(CABECERA_ESPERADA.split(","))
# Solo `\n` y `\r\n` separan líneas (R1.3); `str.splitlines()` partiría también por \x0b, \u2028, etc.
_SALTO_DE_LINEA = re.compile(r"\r?\n")


@dataclass(frozen=True)
class ErrorImportacion:
    linea: int
    """Número de línea (desde 1) en el texto original, contando las líneas en blanco."""
    codigo: CodigoError
    mensaje: str


@dataclass(frozen=True)
class ResultadoImportacion:
    sorteos: list[Sorteo]
    errores: list[ErrorImportacion]


def importar_csv(texto: str) -> ResultadoImportacion:
    sin_bom = texto.removeprefix("\ufeff")
    lineas = _SALTO_DE_LINEA.split(sin_bom)

    indice_cabecera = next((i for i, linea in enumerate(lineas) if linea.strip() != ""), None)
    if indice_cabecera is None or lineas[indice_cabecera].strip() != CABECERA_ESPERADA:
        return ResultadoImportacion(
            sorteos=[],
            errores=[
                ErrorImportacion(
                    linea=1 if indice_cabecera is None else indice_cabecera + 1,
                    codigo="CABECERA_INVALIDA",
                    mensaje=f"La cabecera debe ser exactamente: {CABECERA_ESPERADA}",
                )
            ],
        )

    sorteos: list[Sorteo] = []
    errores: list[ErrorImportacion] = []
    linea_por_fecha: dict[str, int] = {}

    for i in range(indice_cabecera + 1, len(lineas)):
        linea = lineas[i]
        if linea.strip() == "":
            continue
        numero_linea = i + 1

        campos = linea.split(",")
        if len(campos) != _COLUMNAS:
            errores.append(
                ErrorImportacion(
                    numero_linea,
                    "COLUMNAS_INCORRECTAS",
                    f"La fila tiene {len(campos)} campos y debe tener exactamente {_COLUMNAS}.",
                )
            )
            continue

        r = validar_sorteo(
            SorteoCrudo(
                fecha=campos[0],
                numeros=campos[1:7],
                complementario=campos[7],
                reintegro=campos[8],
            )
        )
        if isinstance(r, Invalido):
            errores.append(ErrorImportacion(numero_linea, r.error.codigo, r.error.mensaje))
            continue

        sorteo = r.sorteo
        primera = linea_por_fecha.get(sorteo.fecha)
        if primera is not None:
            errores.append(
                ErrorImportacion(
                    numero_linea,
                    "FECHA_DUPLICADA",
                    f"La fecha {sorteo.fecha} ya aparece en la línea {primera}; se conserva la primera.",
                )
            )
            continue
        linea_por_fecha[sorteo.fecha] = numero_linea
        sorteos.append(sorteo)

    sorteos.sort(key=lambda s: s.fecha)
    return ResultadoImportacion(sorteos=sorteos, errores=errores)
