from dataclasses import replace

import pytest

from primitiva_ai_lab.dominio.sorteo import (
    CodigoError,
    Invalido,
    ResultadoValidacion,
    Sorteo,
    SorteoCrudo,
    Valido,
    validar_sorteo,
)


def crudo(**cambios: object) -> SorteoCrudo:
    base = SorteoCrudo(
        fecha="2026-01-01",
        numeros=["3", "14", "22", "31", "40", "47"],
        complementario="9",
        reintegro="5",
    )
    return replace(base, **cambios)  # type: ignore[arg-type]


def codigo(r: ResultadoValidacion) -> CodigoError:
    assert isinstance(r, Invalido), "se esperaba un error de validación"
    return r.error.codigo


def es_valido(r: ResultadoValidacion) -> bool:
    return isinstance(r, Valido)


# --- caso válido -------------------------------------------------------------


def test_r2_1_produce_un_sorteo_con_los_numeros_ordenados_de_menor_a_mayor() -> None:
    r = validar_sorteo(crudo(numeros=["47", "3", "40", "14", "31", "22"]))
    assert r == Valido(
        Sorteo(fecha="2026-01-01", numeros=(3, 14, 22, 31, 40, 47), complementario=9, reintegro=5)
    )


def test_r2_1_ignora_los_espacios_al_principio_y_al_final_de_cada_campo() -> None:
    r = validar_sorteo(
        SorteoCrudo(
            fecha=" 2026-01-01 ",
            numeros=[" 3", "14 ", " 22 ", "31", "40", "47"],
            complementario=" 9 ",
            reintegro=" 5 ",
        )
    )
    assert es_valido(r)


# --- fecha -------------------------------------------------------------------


@pytest.mark.parametrize("fecha", ["01-01-2026", "2026/01/01", "2026-1-1", "", "hoy"])
def test_r2_3_rechaza_el_formato_de_fecha(fecha: str) -> None:
    assert codigo(validar_sorteo(crudo(fecha=fecha))) == "FECHA_INVALIDA"


@pytest.mark.parametrize(
    "fecha", ["2026-02-30", "2026-13-01", "2026-00-10", "2026-04-31", "2025-02-29"]
)
def test_r2_3_rechaza_la_fecha_inexistente(fecha: str) -> None:
    assert codigo(validar_sorteo(crudo(fecha=fecha))) == "FECHA_INVALIDA"


def test_r2_3_acepta_el_29_de_febrero_de_un_anio_bisiesto() -> None:
    assert es_valido(validar_sorteo(crudo(fecha="2028-02-29")))


@pytest.mark.parametrize("fecha", ["٢٠٢٦-٠١-٠١", "２０２６-０１-０１"])
def test_r2_3_rechaza_digitos_no_ascii(fecha: str) -> None:
    # En Python `\d` y `int()` aceptan dígitos Unicode; la spec exige AAAA-MM-DD con dígitos ASCII.
    assert codigo(validar_sorteo(crudo(fecha=fecha))) == "FECHA_INVALIDA"


# --- reintegro ---------------------------------------------------------------


@pytest.mark.parametrize("reintegro", ["0", "9"])
def test_r2_7_acepta_el_reintegro_en_los_limites_del_rango(reintegro: str) -> None:
    assert es_valido(validar_sorteo(crudo(reintegro=reintegro)))


@pytest.mark.parametrize("reintegro", ["10", "-1", "x", "", "5.0", "+5"])
def test_r2_7_rechaza_el_reintegro(reintegro: str) -> None:
    assert codigo(validar_sorteo(crudo(reintegro=reintegro))) == "REINTEGRO_INVALIDO"


# --- números principales -----------------------------------------------------


@pytest.mark.parametrize("n", ["1", "49", "07"])
def test_r2_4_acepta_el_numero_en_limites_y_con_ceros_a_la_izquierda(n: str) -> None:
    assert es_valido(validar_sorteo(crudo(numeros=[n, "14", "22", "31", "40", "48"])))


@pytest.mark.parametrize("n", ["0", "50", "7.5", "abc", "", "-3", "+3", "3e1", "٣", "３", "3\nx"])
def test_r2_4_rechaza_el_numero_principal(n: str) -> None:
    r = validar_sorteo(crudo(numeros=[n, "14", "22", "31", "40", "47"]))
    assert codigo(r) == "NUMERO_INVALIDO"


def test_r2_5_rechaza_numeros_principales_repetidos() -> None:
    r = validar_sorteo(crudo(numeros=["3", "14", "14", "31", "40", "47"]))
    assert codigo(r) == "NUMERO_REPETIDO"


def test_r2_5_trata_07_y_7_como_el_mismo_numero_repetido() -> None:
    r = validar_sorteo(crudo(numeros=["07", "7", "22", "31", "40", "47"]))
    assert codigo(r) == "NUMERO_REPETIDO"


# --- complementario ----------------------------------------------------------


@pytest.mark.parametrize("complementario", ["1", "49"])
def test_r2_6_acepta_el_complementario_en_los_limites_del_rango(complementario: str) -> None:
    assert es_valido(validar_sorteo(crudo(complementario=complementario)))


@pytest.mark.parametrize("complementario", ["0", "50", "x", "", "9.5"])
def test_r2_6_rechaza_el_complementario_fuera_de_rango_o_mal_formado(complementario: str) -> None:
    r = validar_sorteo(crudo(complementario=complementario))
    assert codigo(r) == "COMPLEMENTARIO_INVALIDO"


def test_r2_6_rechaza_un_complementario_igual_a_uno_de_los_numeros_principales() -> None:
    assert codigo(validar_sorteo(crudo(complementario="22"))) == "COMPLEMENTARIO_INVALIDO"
