"""Contrato de la misión de GitVerse. Solo usa Git local en carpetas temporales.

Ejecutar con python3 tests/test_flujo_git.py -v
"""

import os
from pathlib import Path
import subprocess
import tempfile
import unittest


SILENCIO = "-|-|-|-"
AMBAR = "A|-|-|-"
CIAN = "-|-|C|-"
JUNTOS = "-|-|AC|-"
SEPARADOS = "A|-|C|-"
PARTITURA = "pulso.txt"


class FlujoGit(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory(prefix="gitverse-")
        self.addCleanup(tmp.cleanup)
        self.repo = Path(tmp.name)
        self.env = {k: v for k, v in os.environ.items() if not k.startswith("GIT_")}
        self.env.update(
            GIT_CONFIG_NOSYSTEM="1",
            GIT_CONFIG_GLOBAL=os.devnull,
            GIT_AUTHOR_NAME="Bit",
            GIT_AUTHOR_EMAIL="bit@example.invalid",
            GIT_COMMITTER_NAME="Bit",
            GIT_COMMITTER_EMAIL="bit@example.invalid",
            GIT_MERGE_AUTOEDIT="no",
            LC_ALL="C",
        )
        self.git("init", "-b", "main")
        self.escribir(PARTITURA, SILENCIO)
        self.git("add", PARTITURA)
        self.git("commit", "-m", "Umbral en silencio")
        self.inicio = self.git("rev-parse", "HEAD")
        for color in ["ambar", "cian"]:
            self.git("branch", f"feat/{color}")
            self.assertEqual(self.git("rev-parse", f"feat/{color}"), self.inicio)
        self.assertEqual(self.git("branch", "--show-current"), "main")

    def git(self, *args, codigo=0):
        p = subprocess.run(
            ["git", *args], cwd=self.repo, env=self.env, capture_output=True, text=True
        )
        self.assertEqual(p.returncode, codigo, f"{args}\n{p.stdout}\n{p.stderr}")
        return p.stdout.rstrip("\n")

    def escribir(self, nombre, texto):
        (self.repo / nombre).write_text(texto + "\n", encoding="utf-8")

    def grabar(self, color, pulso):
        self.git("switch", f"feat/{color}")
        self.assertEqual(self.git("show", f"HEAD:{PARTITURA}"), SILENCIO)
        archivo = f"{color}.ruta"
        self.escribir(archivo, "N O O" if color == "ambar" else "N E E")
        self.git("add", archivo)
        if pulso is not None:
            self.escribir(PARTITURA, pulso)
            self.git("add", PARTITURA)
        self.git("commit", "-m", f"Grabar eco {color}")
        return self.git("rev-parse", "HEAD")

    def preparar(self, primero="ambar", segundo="cian", con_pulso=True):
        pulsos = {"ambar": AMBAR, "cian": CIAN}
        uno = self.grabar(primero, pulsos[primero] if con_pulso else None)
        self.git("switch", "main")
        self.git("merge", f"feat/{primero}")
        self.assertEqual(self.git("rev-parse", "main"), uno)  # avance rápido
        dos = self.grabar(segundo, pulsos[segundo] if con_pulso else None)
        self.assertFalse((self.repo / f"{primero}.ruta").exists())
        self.assertEqual(self.git("merge-base", "HEAD", "main"), self.inicio)
        return uno, dos

    def conflicto(self, primero="ambar", segundo="cian"):
        uno, dos = self.preparar(primero, segundo)
        self.git("merge", "main", codigo=1)
        self.assertEqual(self.git("rev-parse", "HEAD"), dos)
        self.assertEqual(self.git("rev-parse", "MERGE_HEAD"), uno)
        self.assertEqual(self.git("diff", "--name-only", "--diff-filter=U"), PARTITURA)
        self.assertIn(f"A  {primero}.ruta", self.git("status", "--short"))
        for etapa, ref in enumerate([self.inicio, dos, uno], start=1):
            self.assertEqual(self.git("show", f":{etapa}:{PARTITURA}"),
                             self.git("show", f"{ref}:{PARTITURA}"))
        return uno, dos

    def resolver(self, pulso):
        self.escribir(PARTITURA, pulso)
        self.git("add", PARTITURA)
        self.assertEqual(self.git("ls-files", "-u"), "")
        self.git("commit", "-m", "Combinar las pistas")
        return self.git("rev-parse", "HEAD")

    def puerta_sincronizada(self):
        # Regla de la misión, independiente de la resolución textual de Git.
        pistas = self.git("ls-tree", "--name-only", "HEAD").splitlines()
        notas = self.git("show", f"HEAD:{PARTITURA}").split("|")
        return {"ambar.ruta", "cian.ruta"}.issubset(pistas) and (
            len(notas) == 4 and sorted(notas) == ["-", "-", "-", "AC"]
        )

    def completar(self, primero, segundo):
        uno, dos = self.conflicto(primero, segundo)
        resultado = self.resolver(JUNTOS)
        self.assertEqual(self.git("show", "-s", "--format=%P"), f"{dos} {uno}")
        self.assertTrue(self.puerta_sincronizada())
        self.git("switch", "main")
        self.assertFalse(self.puerta_sincronizada())
        self.git("merge", f"feat/{segundo}")
        self.assertEqual(self.git("rev-parse", "main"), resultado)
        self.assertTrue(self.puerta_sincronizada())
        self.assertEqual(self.git("status", "--short"), "")

    def test_pasado_primero(self):
        self.completar("ambar", "cian")

    def test_futuro_primero(self):
        self.completar("cian", "ambar")

    def test_viajar_al_mismo_commit_conserva_el_ensayo_y_la_seleccion(self):
        self.escribir("ambar.ruta", "N O O")
        self.escribir(PARTITURA, AMBAR)
        self.git("add", "ambar.ruta")
        self.git("switch", "feat/ambar")
        self.assertEqual(self.git("diff", "--cached", "--name-only"), "ambar.ruta")
        self.assertEqual(self.git("diff", "--name-only"), PARTITURA)
        self.assertEqual(self.git("rev-parse", "HEAD"), self.inicio)
        self.git("commit", "-m", "Solo la ruta")
        self.assertEqual(self.git("show", "HEAD:ambar.ruta"), "N O O")
        self.assertEqual(self.git("show", f"HEAD:{PARTITURA}"), SILENCIO)
        self.assertEqual((self.repo / PARTITURA).read_text().strip(), AMBAR)
        self.assertEqual(self.git("rev-parse", "main"), self.inicio)
        self.git("switch", "main")
        self.assertFalse((self.repo / "ambar.ruta").exists())
        self.assertEqual(self.git("show", "feat/ambar:ambar.ruta"), "N O O")
        self.assertEqual((self.repo / PARTITURA).read_text().strip(), AMBAR)
        self.assertEqual(self.git("status", "--short"), f" M {PARTITURA}")

    def test_viajar_a_otro_commit_conserva_un_cambio_compatible(self):
        destino = self.grabar("cian", None)  # Solo cambia cian.ruta.
        self.git("switch", "main")
        self.escribir(PARTITURA, AMBAR)
        self.git("switch", "feat/cian")
        self.assertEqual(self.git("rev-parse", "HEAD"), destino)
        self.assertEqual(self.git("show", f"HEAD:{PARTITURA}"), SILENCIO)
        self.assertEqual((self.repo / PARTITURA).read_text().strip(), AMBAR)
        self.assertEqual(self.git("diff", "--name-only"), PARTITURA)

    def test_viaje_bloqueado_conserva_rama_seleccion_y_pulso_local(self):
        destino = self.grabar("cian", CIAN)
        self.git("switch", "main")
        self.escribir("ambar.ruta", "N O O")
        self.git("add", "ambar.ruta")
        self.escribir(PARTITURA, AMBAR)
        self.git("switch", "feat/cian", codigo=1)
        self.git("switch", "-c", "viaje", "feat/cian", codigo=1)
        self.assertEqual(self.git("branch", "--list", "viaje"), "")
        self.assertEqual(self.git("branch", "--show-current"), "main")
        self.assertEqual(self.git("rev-parse", "HEAD"), self.inicio)
        self.assertEqual(self.git("rev-parse", "feat/cian"), destino)
        self.assertEqual(self.git("show", ":ambar.ruta"), "N O O")
        self.assertEqual((self.repo / PARTITURA).read_text().strip(), AMBAR)
        self.assertEqual(self.git("ls-files", "-u"), "")

    def test_viajar_con_el_mismo_pulso_depende_del_indice(self):
        destino = self.grabar("cian", CIAN)
        self.git("switch", "main")
        self.escribir(PARTITURA, CIAN)
        self.git("switch", "feat/cian", codigo=1)
        self.assertEqual(self.git("branch", "--show-current"), "main")
        self.git("add", PARTITURA)
        self.git("switch", "feat/cian")
        self.assertEqual(self.git("rev-parse", "HEAD"), destino)
        self.assertEqual(self.git("status", "--short"), "")
        self.assertEqual(self.git("rev-parse", "main"), self.inicio)

    def test_viajar_protege_una_ruta_nueva_sin_preparar(self):
        self.grabar("cian", CIAN)
        self.git("switch", "main")
        self.escribir("cian.ruta", "N E E")
        self.git("switch", "feat/cian", codigo=1)
        self.assertEqual(self.git("branch", "--show-current"), "main")
        self.assertEqual(self.git("status", "--short"), "?? cian.ruta")
        self.assertEqual((self.repo / "cian.ruta").read_text().strip(), "N E E")

    def test_tercera_rama_de_mezcla_no_mueve_las_originales(self):
        self.git("switch", "-c", "idea/ayer")
        self.escribir("ambar.ruta", "N O O")
        uno = self.resolver_con_ruta("ambar.ruta", AMBAR)
        self.git("switch", "-c", "otra", "main")
        self.assertFalse((self.repo / "ambar.ruta").exists())
        self.escribir("cian.ruta", "N E E")
        dos = self.resolver_con_ruta("cian.ruta", CIAN)
        self.git("switch", "-c", "mezcla", "idea/ayer")
        self.git("merge", "otra", codigo=1)
        self.assertEqual(self.git("diff", "--name-only", "--diff-filter=U"), PARTITURA)
        final = self.resolver(JUNTOS)
        self.assertEqual(self.git("show", "-s", "--format=%P"), f"{uno} {dos}")
        self.assertEqual(self.git("rev-parse", "main"), self.inicio)
        self.git("switch", "main")
        self.git("merge", "mezcla")
        self.assertEqual(self.git("rev-parse", "HEAD"), final)
        self.assertEqual(self.git("rev-parse", "idea/ayer"), uno)
        self.assertEqual(self.git("rev-parse", "otra"), dos)
        self.assertTrue(self.puerta_sincronizada())

    def resolver_con_ruta(self, archivo, pulso):
        self.git("add", archivo)
        return self.resolver(pulso)

    def test_segunda_rama_hereda_el_primer_eco(self):
        uno = self.grabar("cian", CIAN)
        self.git("switch", "-c", "idea/siguiente")
        self.assertTrue((self.repo / "cian.ruta").exists())
        self.escribir("ambar.ruta", "N O O")
        dos = self.resolver_con_ruta("ambar.ruta", SEPARADOS)
        self.assertEqual(self.git("show", "-s", "--format=%P"), uno)
        final = self.resolver(JUNTOS)
        self.assertEqual(self.git("show", "-s", "--format=%P"), dos)
        self.git("switch", "main")
        self.git("merge", "idea/siguiente")
        self.assertEqual(self.git("rev-parse", "HEAD"), final)
        self.assertEqual(self.git("rev-list", "--merges", "HEAD"), "")
        self.assertTrue(self.puerta_sincronizada())

    def test_grabar_directamente_en_main(self):
        self.escribir("ambar.ruta", "N O O")
        self.resolver_con_ruta("ambar.ruta", AMBAR)
        self.escribir("cian.ruta", "N E E")
        self.resolver_con_ruta("cian.ruta", SEPARADOS)
        self.assertFalse(self.puerta_sincronizada())
        self.resolver(JUNTOS)
        self.assertTrue(self.puerta_sincronizada())
        self.assertEqual(self.git("rev-list", "--merges", "main"), "")

    def test_integracion_directa_desde_main_intercambia_los_lados(self):
        uno, dos = self.preparar()
        self.git("switch", "main")
        self.git("merge", "feat/cian", codigo=1)
        self.assertEqual(self.git("show", f":2:{PARTITURA}"), AMBAR)
        self.assertEqual(self.git("show", f":3:{PARTITURA}"), CIAN)
        self.resolver(JUNTOS)
        self.assertEqual(self.git("show", "-s", "--format=%P"), f"{uno} {dos}")
        self.assertTrue(self.puerta_sincronizada())

    def test_antes_de_integrar_main_ya_es_ancestro(self):
        primera = self.grabar("ambar", AMBAR)
        self.git("merge", "main")
        self.assertEqual(self.git("rev-parse", "HEAD"), primera)
        self.assertEqual(self.git("rev-parse", "main"), self.inicio)

    def test_editar_sin_add_no_cierra_el_conflicto(self):
        self.conflicto()
        self.escribir(PARTITURA, JUNTOS)
        self.git("commit", "-m", "Intento sin preparar", codigo=128)
        self.assertEqual(self.git("diff", "--name-only", "--diff-filter=U"), PARTITURA)
        self.resolver(JUNTOS)
        self.assertTrue(self.puerta_sincronizada())

    def test_rutas_independientes_se_fusionan_solas(self):
        self.preparar(con_pulso=False)
        self.git("merge", "main")
        self.assertEqual(len(self.git("show", "-s", "--format=%P").split()), 2)
        self.assertEqual(self.git("ls-files", "-u"), "")
        self.assertEqual(self.git("ls-files").splitlines(),
                         ["ambar.ruta", "cian.ruta", PARTITURA])
        self.assertFalse(self.puerta_sincronizada())

    def test_abortar_y_reintentar(self):
        uno, dos = self.conflicto()
        self.git("merge", "--abort")
        self.assertEqual(self.git("rev-parse", "HEAD"), dos)
        self.assertEqual(self.git("rev-parse", "main"), uno)
        self.assertFalse((self.repo / "ambar.ruta").exists())
        self.assertEqual(self.git("status", "--short"), "")
        self.git("merge", "main", codigo=1)
        self.resolver(JUNTOS)
        self.assertTrue(self.puerta_sincronizada())

    def test_resolucion_valida_para_git_pero_incorrecta_para_la_puerta(self):
        self.conflicto()
        self.resolver(SEPARADOS)
        self.assertEqual(self.git("status", "--short"), "")
        self.assertFalse(self.puerta_sincronizada())
        self.resolver("AC|-|-|-")
        self.assertTrue(self.puerta_sincronizada())

    def test_editar_despues_de_add_exige_preparar_de_nuevo(self):
        self.conflicto()
        self.escribir(PARTITURA, SEPARADOS)
        self.git("add", PARTITURA)
        self.escribir(PARTITURA, JUNTOS)
        self.assertEqual(self.git("show", f":{PARTITURA}"), SEPARADOS)
        self.assertIn(f"MM {PARTITURA}", self.git("status", "--short"))
        self.resolver(JUNTOS)
        self.assertTrue(self.puerta_sincronizada())


if __name__ == "__main__":
    unittest.main()
