from pathlib import Path

from primitiva_ai_lab.importador.csv_sorteos import importar_csv

DATOS = Path(__file__).resolve().parent.parent / "data"


def leer(nombre: str) -> str:
    return (DATOS / nombre).read_text(encoding="utf-8")


def test_r1_1_sorteos_sinteticos_se_importa_completo_y_sin_errores() -> None:
    r = importar_csv(leer("sorteos-sinteticos.csv"))
    assert r.errores == []
    assert len(r.sorteos) == 40


def test_r4_3_sorteos_con_errores_conserva_las_validas_e_informa_de_cada_invalida() -> None:
    r = importar_csv(leer("sorteos-con-errores.csv"))
    assert [s.fecha for s in r.sorteos] == ["2026-01-01", "2026-01-03", "2026-01-08"]
    assert [e.codigo for e in r.errores] == [
        "FECHA_DUPLICADA",
        "FECHA_INVALIDA",
        "NUMERO_REPETIDO",
        "COMPLEMENTARIO_INVALIDO",
        "NUMERO_INVALIDO",
        "REINTEGRO_INVALIDO",
        "COLUMNAS_INCORRECTAS",
    ]
