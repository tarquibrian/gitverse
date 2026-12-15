"""El sitio y el informe deben mantenerse separados de los enlaces privados."""

from pathlib import Path
from tempfile import TemporaryDirectory
import json
import unittest
from unittest.mock import Mock

from scripts.empaquetar import pilot_assets
from scripts.piloto import cargar_lote, clave, consultar, crear, pagina


class Piloto(unittest.TestCase):
    def test_no_cambia_codigos_al_reintentar_y_respeta_caducidad(self):
        with TemporaryDirectory() as ruta:
            archivo = Path(ruta) / "privado.json"
            lote = cargar_lote(archivo, 5, 100)
            self.assertEqual(lote, cargar_lote(archivo, 5, 200))
            self.assertEqual(len(set(lote["tokens"])), 5)
            self.assertEqual(archivo.stat().st_mode & 0o777, 0o600)
            with self.assertRaises(ValueError):
                cargar_lote(archivo, 4, 100)
            with self.assertRaises(ValueError):
                cargar_lote(archivo, 5, lote["vence"])

    def test_la_tabla_y_el_informe_no_reciben_enlaces(self):
        tabla = Mock()
        token = "b" * 64
        lote = {"tokens": [token], "vence": 30}
        crear(tabla, lote)
        alta = tabla.put_item.call_args.kwargs
        self.assertEqual(alta["Item"]["clave"], clave(token))
        self.assertEqual(alta["ConditionExpression"], "attribute_not_exists(clave)")
        self.assertNotIn(token, str(alta))
        registro = {"sesion": "secreto", "antes": [0, 1, 3]}
        tabla.get_item.return_value = {"Item": {"ficha": json.dumps(registro), "vence": 30}}
        filas = consultar(tabla, lote, 1)
        self.assertEqual(filas, [{"id": "P01", "antes": [0, 1, 3]}])
        datos = pagina(lote, filas)
        for campo in [token, clave(token), "secreto", "piloto.html#"]:
            self.assertNotIn(campo, datos)
        enlaces = pagina(lote, filas, enlaces=True)
        self.assertIn("piloto.html#" + token, enlaces)
        self.assertNotIn('"antes":', enlaces)
        with self.assertRaises(ValueError):
            consultar(tabla, lote, 30)

    def test_paquete_del_piloto_solo_incluye_la_interfaz_publica(self):
        url = "https://example.execute-api.us-east-2.amazonaws.com/v1/piloto"
        p = pilot_assets(url)
        self.assertEqual(len(p), 4)
        self.assertIn(url.encode(), p[Path("piloto.html")])
        self.assertIn(b'preguntas.json?v=', p[Path("piloto.html")])
        self.assertFalse(any("scripts" in k.parts or "dist" in k.parts for k in p))
        with self.assertRaises(ValueError):
            pilot_assets("https://example.com/v1/piloto")
