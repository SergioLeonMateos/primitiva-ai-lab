"""Reglas de dominio de un sorteo de La Primitiva. Puro: sin E/S ni efectos."""

import re
from dataclasses import dataclass
from datetime import date
from typing import Literal

CodigoError = Literal[
    "CABECERA_INVALIDA",
    "COLUMNAS_INCORRECTAS",
    "FECHA_INVALIDA",
    "NUMERO_INVALIDO",
    "NUMERO_REPETIDO",
    "COMPLEMENTARIO_INVALIDO",
    "REINTEGRO_INVALIDO",
    "FECHA_DUPLICADA",
]

# `[0-9]` y `fullmatch` (no `\d` ni `$`): `\d` casa dígitos Unicode y `$` casa antes de un `\n` final.
_ENTERO = re.compile(r"[0-9]+")
_FECHA = re.compile(r"([0-9]{4})-([0-9]{2})-([0-9]{2})")


@dataclass(frozen=True)
class Sorteo:
    fecha: str
    """Fecha ISO `AAAA-MM-DD`."""
    numeros: tuple[int, ...]
    """Los 6 números principales, ordenados de menor a mayor."""
    complementario: int
    reintegro: int


@dataclass(frozen=True)
class SorteoCrudo:
    """Datos de un sorteo tal como vienen del texto, sin interpretar."""

    fecha: str
    numeros: list[str]
    complementario: str
    reintegro: str


@dataclass(frozen=True)
class ErrorValidacion:
    codigo: CodigoError
    mensaje: str


@dataclass(frozen=True)
class Valido:
    sorteo: Sorteo


@dataclass(frozen=True)
class Invalido:
    error: ErrorValidacion


ResultadoValidacion = Valido | Invalido


def _fallo(codigo: CodigoError, mensaje: str) -> Invalido:
    return Invalido(ErrorValidacion(codigo, mensaje))


def _parsear_entero(texto: str) -> int | None:
    """Entero decimal sin signo ni decimales, o `None` si el texto no lo es."""
    return int(texto) if _ENTERO.fullmatch(texto) else None


def _es_fecha_real(fecha: str) -> bool:
    """Comprueba `AAAA-MM-DD` y que sea una fecha real del calendario."""
    m = _FECHA.fullmatch(fecha)
    if m is None:
        return False
    try:
        date(int(m[1]), int(m[2]), int(m[3]))
    except ValueError:
        return False
    return True


def validar_sorteo(crudo: SorteoCrudo) -> ResultadoValidacion:
    """Valida los campos de un sorteo. Solo informa del primer error (orden: fecha, números, complementario, reintegro)."""
    fecha = crudo.fecha.strip()
    if not _es_fecha_real(fecha):
        return _fallo("FECHA_INVALIDA", f'La fecha "{fecha}" no es una fecha válida (formato AAAA-MM-DD).')

    numeros: list[int] = []
    for campo in crudo.numeros:
        texto = campo.strip()
        n = _parsear_entero(texto)
        if n is None or not 1 <= n <= 49:
            return _fallo("NUMERO_INVALIDO", f'El número "{texto}" debe ser un entero entre 1 y 49.')
        numeros.append(n)
    if len(set(numeros)) != len(numeros):
        return _fallo("NUMERO_REPETIDO", "Los 6 números principales no pueden repetirse.")
    numeros.sort()

    texto_comp = crudo.complementario.strip()
    complementario = _parsear_entero(texto_comp)
    if complementario is None or not 1 <= complementario <= 49:
        return _fallo(
            "COMPLEMENTARIO_INVALIDO",
            f'El complementario "{texto_comp}" debe ser un entero entre 1 y 49.',
        )
    if complementario in numeros:
        return _fallo(
            "COMPLEMENTARIO_INVALIDO",
            f"El complementario {complementario} coincide con un número principal.",
        )

    texto_reint = crudo.reintegro.strip()
    reintegro = _parsear_entero(texto_reint)
    if reintegro is None or reintegro > 9:
        return _fallo("REINTEGRO_INVALIDO", f'El reintegro "{texto_reint}" debe ser un entero entre 0 y 9.')

    return Valido(Sorteo(fecha, tuple(numeros), complementario, reintegro))
