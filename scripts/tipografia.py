"""Construye Umbral a partir de sus píxeles. Solo se necesita al editar la letra.

uv run --with fonttools --with brotli python scripts/tipografia.py
"""
from pathlib import Path
from unicodedata import normalize

from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen


# Dibujos de GitVerse. Cada byte es una fila, de arriba abajo.
# Los dos renglones inferiores se reservan para las letras que bajan de la base.
FILAS = {
    "A": "0e11111f111111", "B": "1e11111e11111e", "C": "0f10101010100f",
    "D": "1e11111111111e", "E": "1f10101e10101f", "F": "1f10101e101010",
    "G": "0f10101711110f", "H": "1111111f111111", "I": "07020202020207",
    "J": "0701010101110e", "K": "11121418141211", "L": "1010101010101f",
    "M": "21332d2d212121", "N": "11191915131311", "O": "0e11111111110e",
    "P": "1e11111e101010", "Q": "0e11111115120d", "R": "1e11111e141211",
    "S": "0f10100e01011e", "T": "1f040404040404", "U": "1111111111110e",
    "V": "111111110a0a04", "W": "212121212d2d12", "X": "11110a040a1111",
    "Y": "11110a04040404", "Z": "1f01020408101f",
    "a": "00000e010f110f", "b": "10101e1111111e", "c": "00000708080807",
    "d": "01010f1111110f", "e": "00000e111f100f", "f": "0304040f040404",
    "g": "00000f1111110f010e", "h": "10101e11111111", "i": "01000101010101",
    "j": "010003010101010106", "k": "0808090a0c0a09", "l": "02020202020201",
    "m": "00003629292929", "n": "00001e11111111", "o": "00000e1111110e",
    "p": "00001e1111111e1010", "q": "00000f1111110f0101", "r": "00000b0c080808",
    "s": "0000070806010e", "t": "04040f04040403", "u": "0000111111110f",
    "v": "00001111110a04", "w": "00002121292d12", "x": "0000110a040a11",
    "y": "0000111111110f010e", "z": "00000f0106080f",
    "0": "0e11131519110e", "1": "02060202020207", "2": "1e01010e10101f",
    "3": "1e01010e01011e", "4": "02060a121f0202", "5": "1f10101e01011e",
    "6": "0e10101e11110e", "7": "1f010204080808", "8": "0e11110e11110e",
    "9": "0e11110f01010e",
    ".": "00000000000001", ",": "0000000000020204", "·": "00000001000000",
    ":": "00000100000100", ";": "0000020000020204", "…": "00000000000015",
    "!": "01010101010001", "¡": "01000101010101", "?": "0e110102040004",
    "¿": "0400040810110e", "-": "00000007000000", "—": "0000003f000000",
    "(": "01020404040201", ")": "04020101010204", "/": "01010204081010",
    "«": "00050a140a0500", "»": "00140a050a1400", "'": "01010000000000",
    "#": "0a0a1f0a1f0a0a", "+": "0004041f040400", "×": "00110a040a1100",
    "→": "0004023f020400", "←": "0008103f100800", "✦": "04040e1f0e0404",
    " ": "00", "\u00a0": "00",
}
ACENTOS = {"\u0301": [2, 4], "\u0308": [10], "\u0303": [9, 22]}


def glifo(letra, trazo):
    base, *acentos = normalize("NFD", letra)
    filas = list(bytes.fromhex(FILAS[base]))
    ancho = max(filas).bit_length() or 3
    dibujo = dict(enumerate(filas))
    if acentos:
        marca = ACENTOS[acentos[0]]
        if base == "i":
            dibujo[0] = 0
            marca = [1, 2]
            ancho = 2
        for i, bits in enumerate(marca):
            dibujo[i - len(marca) - 1 + (2 if base.islower() else 0)] = bits
    pluma = TTGlyphPen(None)
    for fila, bits in dibujo.items():
        linea = f"{bits:0{ancho}b}0"
        for x in range(ancho):
            if linea[x] == "1" and (not x or linea[x-1] == "0"):
                a, b = x * 100, linea.index("0", x) * 100 + trazo
                y = 100 * (6 - fila)
                pluma.moveTo((a, y))
                pluma.lineTo((a, y + 100))
                pluma.lineTo((b, y + 100))
                pluma.lineTo((b, y))
                pluma.closePath()
    return pluma.glyph(), (ancho + 1) * 100 + trazo


def construir(estilo, peso, trazo):
    codigos = {ord(c): f"uni{ord(c):04X}" for c in "".join(FILAS) + "ÁÉÍÓÚÑÜáéíóúñü"}
    formas = {".notdef": glifo("?", trazo)}
    formas.update({nombre: glifo(chr(c), trazo) for c, nombre in codigos.items()})
    fuente = FontBuilder(1200, isTTF=True)
    fuente.setupGlyphOrder(list(formas))
    fuente.setupCharacterMap(codigos)
    fuente.setupGlyf({k: v[0] for k, v in formas.items()})
    fuente.setupHorizontalMetrics({k: (v[1], 0) for k, v in formas.items()})
    fuente.setupHorizontalHeader(ascent=950, descent=-250)
    fuente.setupNameTable(dict(familyName="Umbral", styleName=estilo,
                               fullName="Umbral " + estilo, psName="Umbral-" + estilo))
    fuente.setupOS2(sTypoAscender=950, sTypoDescender=-250, usWinAscent=1000,
                    usWinDescent=250, usWeightClass=peso, sxHeight=500, sCapHeight=700)
    fuente.setupPost()
    fuente.font.flavor = "woff2"
    archivo = Path(__file__).resolve().parents[1] / "docs/arte" / f"umbral-{peso}.woff2"
    fuente.save(archivo)


if __name__ == "__main__":
    construir("Regular", 400, 0)
    construir("Bold", 700, 50)
