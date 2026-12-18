"""Resumen de una importación en texto. Puro."""

from primitiva_ai_lab.importador.csv_sorteos import ResultadoImportacion

NOTA = "Nota: los sorteos son aleatorios; este laboratorio analiza y simula, no predice."


def _a_espanol_2(valor: float) -> str:
    """Número con dos decimales y coma decimal, sin depender del locale."""
    return f"{valor:.2f}".replace(".", ",")


def formatear_resumen(resultado: ResultadoImportacion) -> str:
    """Resumen de una importación.

    Espera los sorteos ordenados por fecha (lo garantiza `importar_csv`, R4.1).
    Toda estadística va junto a su valor esperado por azar.
    """
    sorteos, errores = resultado.sorteos, resultado.errores
    n = len(sorteos)
    lineas = [f"Sorteos importados: {n}"]

    if n > 0:
        lineas.append(f"Rango de fechas: {sorteos[0].fecha} a {sorteos[-1].fecha}")
    lineas.append(f"Filas rechazadas: {len(errores)}")
    if n > 0:
        lineas.append(f"Apariciones esperadas por azar de cada número (N x 6/49): {_a_espanol_2(n * 6 / 49)}")
    lineas.append(NOTA)
    lineas.extend(f"Línea {e.linea}: [{e.codigo}] {e.mensaje}" for e in errores)
    return "\n".join(lineas)
