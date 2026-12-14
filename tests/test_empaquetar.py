"""Pruebas del panel generado para Amplify y del paquete autónomo."""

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
        for nombre in ASSETS:
            if not nombre.endswith((".js", ".css", ".svg")):
                continue
            version = sha256(assets[arte / nombre]).hexdigest()[:12]
            url = f"{nombre}?v={version}"
            if nombre.endswith(".svg"):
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

    def test_la_api_solo_cambia_la_configuracion_del_juego(self):
        api = "https://ejemplo.execute-api.us-east-2.amazonaws.com/v1/partidas"
        local = panel_assets("")
        web = panel_assets(api)
        juego = Path("docs/arte/interfaz.html")
        self.assertIn(api.encode(), web[juego])
        web[juego] = web[juego].replace(api.encode(), b"")
        self.assertEqual(local, web)
