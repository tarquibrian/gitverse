"""Genera dist/gitverse.zip para publicar el juego estático en Amplify Hosting."""

import argparse
import re
from hashlib import sha256
from pathlib import Path
from tempfile import TemporaryDirectory
from zipfile import ZIP_DEFLATED, ZipFile


ROOT = Path(__file__).resolve().parents[1]
OUTPUT = ROOT / "dist" / "gitverse.zip"
# Lista explícita para mantener fuera del sitio las pruebas, los bocetos y la configuración local.
ASSETS = (
    "interfaz.html",
    "interfaz.css",
    "estilo.css",
    "marco.svg",
    "insignias.svg",
    "rostros.svg",
    "umbral-400.woff2",
    "umbral-700.woff2",
    "interfaz.js",
    "cartas.svg",
    "bit-pasos.svg",
    "guia.js",
    "tutorial.js",
    "relato.js",
    "desenlace.js",
    "sonido.js",
    "paseo.js",
    "nucleo.js",
    "compas.js",
    "umbral-git.js",
    "partida.js",
    "verificacion.js",
    "escenarios.html",
    "escenarios.css",
    "escenarios.js",
    "recorrido.js",
    "umbral-v1.png",
    "umbral-fondo-v1.png",
    "umbral-fondo-v2.png",
    "patio-v1.png",
    "rebobina-v1.png",
    "altacielo-v1.png",
    "bit-reposo-v1.png",
)


def panel_assets(api):
    """Versiona las referencias del panel sin cambiar las rutas de las partidas."""
    directory = Path("docs/arte")
    versioned = {}
    generated = {}
    # Resolver las dependencias de cada página antes de calcular su versión.
    for suffix in (".woff2", ".svg", ".js", ".css"):
        for name in ASSETS:
            if not name.endswith(suffix):
                continue
            data = (ROOT / directory / name).read_bytes()
            if suffix == ".css":
                for image, url in versioned.items():
                    data = data.replace(f"url({image})".encode(), f"url({url})".encode())
            generated[directory / name] = data
            versioned[name] = f"{name}?v={sha256(data).hexdigest()[:12]}"

    for page in (directory / "escenarios.html", directory / "interfaz.html", Path("index.html")):
        text = (ROOT / page).read_text(encoding="utf-8")
        if page.name == "interfaz.html" and api:
            marker = 'name="gitverse-api" content=""'
            if text.count(marker) != 1:
                raise ValueError("Falta el campo de configuración de la API")
            text = text.replace(marker, f'name="gitverse-api" content="{api}"')
        prefix = "docs/arte/" if page.name == "index.html" else ""
        for name, url in versioned.items():
            text = text.replace(f'"{prefix}{name}"', f'"{prefix}{url}"')
        generated[page] = text.encode("utf-8")
        if page.name == "escenarios.html":
            versioned[page.name] = f"{page.name}?v={sha256(generated[page]).hexdigest()[:12]}"
    return generated


def build(api=""):
    if api and not re.fullmatch(r"https://[a-z0-9]+\.execute-api\.[a-z0-9-]+\.amazonaws\.com/v1/partidas", api):
        raise ValueError("Se esperaba la URL de /v1/partidas de API Gateway")
    files = [Path("index.html"), *(Path("docs/arte") / name for name in ASSETS)]
    generated = panel_assets(api)
    OUTPUT.parent.mkdir(exist_ok=True)
    with TemporaryDirectory(dir=OUTPUT.parent) as temp:
        archive = Path(temp) / OUTPUT.name
        with ZipFile(archive, "w", compression=ZIP_DEFLATED) as bundle:
            for relative in files:
                if relative in generated:
                    bundle.writestr(str(relative), generated[relative])
                else:
                    bundle.write(ROOT / relative, relative)
        with ZipFile(archive) as bundle:
            invalid = bundle.testzip()
            if invalid:
                raise ValueError(f"Archivo dañado en el ZIP: {invalid}")
        archive.replace(OUTPUT)
    print(f"{OUTPUT.relative_to(ROOT)} · {len(files)} archivos · {OUTPUT.stat().st_size:,} bytes")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--api", default="", help="Dirección del verificador que devuelve CloudFormation")
    build(parser.parse_args().api)
