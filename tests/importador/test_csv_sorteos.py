import pytest

from primitiva_ai_lab.importador.csv_sorteos import ResultadoImportacion, importar_csv

CABECERA = "fecha,n1,n2,n3,n4,n5,n6,complementario,reintegro"
FILA = "2026-01-01,3,14,22,31,40,47,9,5"


def unico_error(r: ResultadoImportacion, linea: int, codigo: str) -> None:
    assert len(r.errores) == 1
    assert (r.errores[0].linea, r.errores[0].codigo) == (linea, codigo)


# --- cabecera ----------------------------------------------------------------


def test_r1_1_procesa_como_sorteos_las_lineas_posteriores_a_la_cabecera_correcta() -> None:
    r = importar_csv(f"{CABECERA}\n{FILA}\n")
    assert r.errores == []
    assert [(s.fecha, s.numeros, s.complementario, s.reintegro) for s in r.sorteos] == [
        ("2026-01-01", (3, 14, 22, 31, 40, 47), 9, 5)
    ]


def test_r1_1_una_cabecera_sin_filas_da_cero_sorteos_y_cero_errores() -> None:
    assert importar_csv(CABECERA) == ResultadoImportacion(sorteos=[], errores=[])


def test_r1_2_una_cabecera_incorrecta_da_cero_sorteos_y_un_unico_error_en_su_linea() -> None:
    r = importar_csv(f"fecha,a,b\n{FILA}\n")
    assert r.sorteos == []
    unico_error(r, 1, "CABECERA_INVALIDA")


@pytest.mark.parametrize("texto", ["", "\n\n", "   \n"])
def test_r1_2_el_texto_sin_lineas_no_vacias_da_cabecera_invalida_en_la_linea_1(texto: str) -> None:
    r = importar_csv(texto)
    assert r.sorteos == []
    unico_error(r, 1, "CABECERA_INVALIDA")


def test_r1_2_informa_de_la_linea_real_de_la_cabecera_tras_lineas_en_blanco() -> None:
    unico_error(importar_csv(f"\n\nnada\n{FILA}"), 3, "CABECERA_INVALIDA")


# --- formato del texto -------------------------------------------------------


def test_r1_3_ignora_las_lineas_en_blanco_tambien_antes_de_la_cabecera() -> None:
    r = importar_csv(f"\n{CABECERA}\n\n{FILA}\n\n")
    assert r.errores == []
    assert len(r.sorteos) == 1


def test_r1_3_acepta_saltos_de_linea_crlf() -> None:
    r = importar_csv(f"{CABECERA}\r\n{FILA}\r\n")
    assert r.errores == []
    assert len(r.sorteos) == 1


def test_r1_3_acepta_una_ultima_linea_sin_salto_de_linea() -> None:
    assert len(importar_csv(f"{CABECERA}\n{FILA}").sorteos) == 1


def test_r1_3_otros_separadores_de_linea_unicode_no_parten_la_fila() -> None:
    # `str.splitlines()` partiría por \x0b, \x0c, \u2028...; la spec solo reconoce \n y \r\n.
    r = importar_csv(f"{CABECERA}\n{FILA}\u20282026-01-02")  # una sola fila, con reintegro "5\u20282026-01-02"
    assert len(r.sorteos) == 0
    unico_error(r, 2, "REINTEGRO_INVALIDO")


def test_r1_4_ignora_la_marca_bom_de_utf8_al_principio_del_texto() -> None:
    r = importar_csv(f"\ufeff{CABECERA}\n{FILA}")
    assert r.errores == []
    assert len(r.sorteos) == 1


# --- filas -------------------------------------------------------------------


@pytest.mark.parametrize(
    "fila",
    [
        "2026-01-01,3,14,22,31,40,47,9",  # faltan campos
        "2026-01-01,3,14,22,31,40,47,9,5,1",  # sobran campos
        "2026-01-01",  # una sola columna
    ],
)
def test_r2_2_rechaza_con_columnas_incorrectas_la_fila_con_distinto_numero_de_campos(fila: str) -> None:
    r = importar_csv(f"{CABECERA}\n{fila}")
    assert r.sorteos == []
    unico_error(r, 2, "COLUMNAS_INCORRECTAS")


def test_r2_1_ordena_los_numeros_principales_de_cada_fila() -> None:
    r = importar_csv(f"{CABECERA}\n2026-01-01,47,3,40,14,31,22,9,5")
    assert r.sorteos[0].numeros == (3, 14, 22, 31, 40, 47)


# --- duplicados --------------------------------------------------------------


def test_r3_1_rechaza_la_segunda_fila_con_la_misma_fecha_y_conserva_la_primera() -> None:
    segunda = "2026-01-01,1,2,3,4,5,6,7,8"
    r = importar_csv(f"{CABECERA}\n{FILA}\n{segunda}")
    assert len(r.sorteos) == 1
    assert r.sorteos[0].numeros == (3, 14, 22, 31, 40, 47)
    unico_error(r, 3, "FECHA_DUPLICADA")


def test_r3_1_una_fila_invalida_con_fecha_repetida_se_informa_por_su_propio_error() -> None:
    r = importar_csv(f"{CABECERA}\n{FILA}\n2026-01-01,0,2,3,4,5,6,7,8")
    unico_error(r, 3, "NUMERO_INVALIDO")


# --- resultado ---------------------------------------------------------------


def test_r4_1_devuelve_los_sorteos_ordenados_por_fecha_ascendente() -> None:
    texto = "\n".join(
        [
            CABECERA,
            "2026-03-05,1,2,3,4,5,6,7,0",
            "2026-01-01,1,2,3,4,5,6,7,0",
            "2026-02-02,1,2,3,4,5,6,7,0",
        ]
    )
    assert [s.fecha for s in importar_csv(texto).sorteos] == ["2026-01-01", "2026-02-02", "2026-03-05"]


def test_r4_2_numera_las_lineas_desde_1_contando_blancos_y_da_un_mensaje_en_espanol() -> None:
    r = importar_csv(f"{CABECERA}\n\n{FILA}\n\n2026-02-30,1,2,3,4,5,6,7,0")
    unico_error(r, 5, "FECHA_INVALIDA")
    assert "2026-02-30" in r.errores[0].mensaje


def test_r4_3_sigue_procesando_tras_una_fila_invalida_y_devuelve_todos_los_errores() -> None:
    texto = "\n".join(
        [CABECERA, "mala", FILA, "2026-01-03,1,2,3,4,5,6,7,99", "2026-01-04,1,2,3,4,5,6,7,0"]
    )
    r = importar_csv(texto)
    assert [s.fecha for s in r.sorteos] == ["2026-01-01", "2026-01-04"]
    assert [(e.linea, e.codigo) for e in r.errores] == [
        (2, "COLUMNAS_INCORRECTAS"),
        (4, "REINTEGRO_INVALIDO"),
    ]
