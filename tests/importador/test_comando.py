from collections.abc import Callable

from primitiva_ai_lab.importador.comando import ejecutar_importar

CABECERA = "fecha,n1,n2,n3,n4,n5,n6,complementario,reintegro"
FILA = "2026-01-01,3,14,22,31,40,47,9,5"


def lector(contenido: str) -> Callable[[str], str]:
    return lambda _ruta: contenido


def test_r5_6_sin_ruta_escribe_un_mensaje_de_uso_en_stderr_y_termina_con_codigo_1() -> None:
    r = ejecutar_importar([], lector(""))
    assert r.codigo == 1
    assert "Uso: importar <ruta>" in r.stderr
    assert r.stdout == ""


def test_r5_6_si_el_fichero_no_se_puede_leer_escribe_el_error_en_stderr_y_codigo_1() -> None:
    def ilegible(_ruta: str) -> str:
        raise FileNotFoundError("no-existe.csv")

    r = ejecutar_importar(["no-existe.csv"], ilegible)
    assert r.codigo == 1
    assert "no-existe.csv" in r.stderr
    assert r.stdout == ""


def test_r5_6_un_fichero_que_no_es_utf8_cuenta_como_ilegible() -> None:
    def no_utf8(_ruta: str) -> str:
        return b"\xff\xfe".decode("utf-8")

    r = ejecutar_importar(["datos.csv"], no_utf8)
    assert r.codigo == 1
    assert "datos.csv" in r.stderr


def test_r5_7_sin_filas_rechazadas_termina_con_codigo_0_y_muestra_el_resumen() -> None:
    r = ejecutar_importar(["datos.csv"], lector(f"{CABECERA}\n{FILA}\n"))
    assert r.codigo == 0
    assert "Sorteos importados: 1" in r.stdout
    assert r.stderr == ""


def test_r5_7_con_al_menos_una_fila_rechazada_termina_con_codigo_2_y_la_lista() -> None:
    r = ejecutar_importar(["datos.csv"], lector(f"{CABECERA}\n{FILA}\nmala\n"))
    assert r.codigo == 2
    assert "Filas rechazadas: 1" in r.stdout
    assert "Línea 3: [COLUMNAS_INCORRECTAS]" in r.stdout


def test_r5_7_una_cabecera_incorrecta_cuenta_como_fila_rechazada_codigo_2() -> None:
    r = ejecutar_importar(["datos.csv"], lector("hola\n"))
    assert r.codigo == 2
    assert "[CABECERA_INVALIDA]" in r.stdout


def test_r5_6_pasa_la_ruta_indicada_al_lector_de_ficheros() -> None:
    rutas: list[str] = []

    def espia(ruta: str) -> str:
        rutas.append(ruta)
        return f"{CABECERA}\n"

    ejecutar_importar(["mi/ruta.csv"], espia)
    assert rutas == ["mi/ruta.csv"]
