"""Pruebas del panel generado para Amplify y del paquete autónomo."""

import re
import unittest
from hashlib import sha256
from pathlib import Path

from scripts.empaquetar import ASSETS, panel_assets


class Panel(unittest.TestCase):
    def test_las_referencias_corresponden_al_contenido_publicado(self):
        assets = panel_assets("")
        arte = Path("docs/arte")
        inicio = assets[Path("index.html")].decode()
        juego = assets[arte / "interfaz.html"].decode()
        mundos = assets[arte / "escenarios.html"].decode()
        css = assets[arte / "interfaz.css"].decode()
        estilos = assets[arte / "escenarios.css"].decode()
        comun = assets[arte / "estilo.css"].decode()
        for nombre in ASSETS:
            if not nombre.endswith((".js", ".css", ".svg", ".woff2")):
                continue
            version = sha256(assets[arte / nombre]).hexdigest()[:12]
            url = f"{nombre}?v={version}"
            if nombre.endswith(".woff2") or nombre in ("insignias.svg", "marco.svg"):
                self.assertIn(f"url({url})", comun)
            elif nombre == "estilo.css":
                self.assertIn(f'"docs/arte/{url}"', inicio)
                self.assertIn(f'"{url}"', juego)
                self.assertIn(f'"{url}"', mundos)
            elif nombre.endswith(".svg"):
                self.assertIn(f"url({url})", css)
                if nombre == "bit-pasos.svg":
                    self.assertIn(f"url({url})", estilos)
                    self.assertIn(f'"{url}"', mundos)
            elif nombre == "sonido.js":
                self.assertIn(f'"{url}"', mundos)
                self.assertIn(f'"{url}"', juego)
            elif nombre in ("escenarios.css", "escenarios.js", "recorrido.js"):
                self.assertIn(f'"{url}"', mundos)
            else:
                self.assertIn(f'"{url}"', juego)
            if nombre in ("partida.js", "umbral-git.js"):
                self.assertIn(f'"docs/arte/{url}"', inicio)
        self.assertIn('href="docs/arte/interfaz.html?libre"', inicio)
        version = sha256(assets[arte / "escenarios.html"]).hexdigest()[:12]
        self.assertIn(f'data-src="escenarios.html?v={version}"', juego)

    def test_fuentes_y_dibujos_disponibles_sin_conexion(self):
        assets = panel_assets("")
        for ruta, contenido in assets.items():
            if ruta.suffix != ".css":
                continue
            for referencia in re.findall(r"url\(([^)]+)\)", contenido.decode()):
                nombre = referencia.split("?")[0]
                if nombre.endswith((".woff2", ".svg")):
                    recurso = assets[ruta.parent / nombre]
                    version = sha256(recurso).hexdigest()[:12]
                    self.assertEqual(referencia, f"{nombre}?v={version}")
        for peso in (400, 700):
            fuente = assets[Path(f"docs/arte/umbral-{peso}.woff2")]
            self.assertEqual(fuente[:4], b"wOF2")

    def test_la_api_solo_cambia_la_configuracion_del_juego(self):
        api = "https://ejemplo.execute-api.us-east-2.amazonaws.com/v1/partidas"
        local = panel_assets("")
        web = panel_assets(api)
        juego = Path("docs/arte/interfaz.html")
        self.assertIn(api.encode(), web[juego])
        web[juego] = web[juego].replace(api.encode(), b"")
        self.assertEqual(local, web)
