"""Genera dist/gitverse.zip para publicar el juego estático en Amplify Hosting."""

from pathlib import Path
from tempfile import TemporaryDirectory
from zipfile import ZIP_DEFLATED, ZipFile


ROOT = Path(__file__).resolve().parents[1]
OUTPUT = ROOT / "dist" / "gitverse.zip"
# Lista explícita para mantener fuera del sitio las pruebas, los bocetos y la configuración local.
ASSETS = (
    "interfaz.html",
    "interfaz.css",
    "interfaz.js",
    "umbral-git.js",
    "partida.js",
    "escenarios.html",
    "umbral-v1.png",
    "umbral-fondo-v1.png",
    "rebobina-v1.png",
    "altacielo-v1.png",
    "bit-reposo-v1.png",
)


def build():
    files = [Path("index.html"), *(Path("docs/arte") / name for name in ASSETS)]
    OUTPUT.parent.mkdir(exist_ok=True)
    with TemporaryDirectory(dir=OUTPUT.parent) as temp:
        archive = Path(temp) / OUTPUT.name
        with ZipFile(archive, "w", compression=ZIP_DEFLATED) as bundle:
            for relative in files:
                bundle.write(ROOT / relative, relative)
        with ZipFile(archive) as bundle:
            invalid = bundle.testzip()
            if invalid:
                raise ValueError(f"Archivo dañado en el ZIP: {invalid}")
        archive.replace(OUTPUT)
    print(f"{OUTPUT.relative_to(ROOT)} · {len(files)} archivos · {OUTPUT.stat().st_size:,} bytes")


if __name__ == "__main__":
    build()
