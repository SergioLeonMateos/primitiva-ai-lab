from primitiva_ai_lab.dominio.sorteo import CodigoError, Sorteo
from primitiva_ai_lab.importador.csv_sorteos import ErrorImportacion, ResultadoImportacion
from primitiva_ai_lab.importador.resumen import formatear_resumen

NOTA = "Nota: los sorteos son aleatorios; este laboratorio analiza y simula, no predice."


def sorteo(fecha: str) -> Sorteo:
    return Sorteo(fecha=fecha, numeros=(1, 2, 3, 4, 5, 6), complementario=7, reintegro=0)


def error(linea: int, codigo: CodigoError, mensaje: str) -> ErrorImportacion:
    return ErrorImportacion(linea=linea, codigo=codigo, mensaje=mensaje)


CON_TRES = ResultadoImportacion(
    sorteos=[sorteo("2026-01-01"), sorteo("2026-01-03"), sorteo("2026-02-05")],
    errores=[],
)


def lineas(r: ResultadoImportacion) -> list[str]:
    return formatear_resumen(r).split("\n")


def test_r5_1_muestra_el_numero_de_sorteos_importados() -> None:
    assert "Sorteos importados: 3" in lineas(CON_TRES)


def test_r5_1_muestra_el_rango_de_fechas_con_la_primera_y_la_ultima_fecha() -> None:
    assert "Rango de fechas: 2026-01-01 a 2026-02-05" in lineas(CON_TRES)


def test_r5_1_muestra_el_numero_de_filas_rechazadas() -> None:
    r = ResultadoImportacion(
        sorteos=CON_TRES.sorteos,
        errores=[error(4, "FECHA_INVALIDA", "x"), error(7, "NUMERO_INVALIDO", "y")],
    )
    assert "Filas rechazadas: 2" in lineas(r)


def test_r5_2_muestra_las_apariciones_esperadas_con_dos_decimales_y_coma_decimal() -> None:
    # 3 * 6 / 49 = 0,3673...
    assert "Apariciones esperadas por azar de cada número (N x 6/49): 0,37" in lineas(CON_TRES)


def test_r5_2_el_valor_esperado_crece_con_n_100_sorteos_dan_12_24() -> None:
    cien = ResultadoImportacion(sorteos=[sorteo("2026-01-01")] * 100, errores=[])
    assert "Apariciones esperadas por azar de cada número (N x 6/49): 12,24" in lineas(cien)


def test_r5_3_muestra_siempre_la_nota_de_que_no_se_predice() -> None:
    assert NOTA in lineas(CON_TRES)
    assert NOTA in lineas(ResultadoImportacion(sorteos=[], errores=[]))


def test_r5_4_sin_sorteos_omite_el_rango_de_fechas_y_las_apariciones_esperadas() -> None:
    texto = formatear_resumen(ResultadoImportacion(sorteos=[], errores=[]))
    assert "Sorteos importados: 0" in texto
    assert "Filas rechazadas: 0" in texto
    assert "Rango de fechas" not in texto
    assert "Apariciones esperadas" not in texto


def test_r5_5_lista_cada_fila_rechazada_como_linea_codigo_mensaje() -> None:
    r = ResultadoImportacion(
        sorteos=[],
        errores=[
            error(4, "FECHA_INVALIDA", "La fecha no es válida."),
            error(9, "NUMERO_REPETIDO", "Hay números repetidos."),
        ],
    )
    salida = lineas(r)
    assert "Línea 4: [FECHA_INVALIDA] La fecha no es válida." in salida
    assert "Línea 9: [NUMERO_REPETIDO] Hay números repetidos." in salida
