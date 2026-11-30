"""Pruebas de extremo a extremo con documentos FICTICIOS creados en una carpeta temporal.

Ejecutar: .venv/bin/python -I -m unittest discover -s scripts/tests -v
"""
from __future__ import annotations

import sys
import tempfile
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import _comun as c  # noqa: E402
import auditoria  # noqa: E402
import buscar  # noqa: E402
import esquema  # noqa: E402
import examen  # noqa: E402
import exportar_docx  # noqa: E402
import ingesta  # noqa: E402
import presentacion  # noqa: E402

LEY_FICTICIA = """# Ley ficticia de sociedades de prueba

TÍTULO I
Disposiciones generales

CAPÍTULO I
Del objeto

Artículo 1. Objeto.
La presente ley regula las sociedades de prueba y la responsabilidad de los administradores.

Artículo 2. Administradores.
Los administradores responderán frente a la sociedad, frente a los socios y frente a los
acreedores sociales del daño que causen por actos contrarios a la ley.

CAPÍTULO II
De la junta general

Artículo 3 bis. Convocatoria.
La junta general será convocada por los administradores con un mes de antelación.
"""

APUNTES_INTERNACIONAL = """TEMA 4. La ley aplicable a los contratos internacionales

El Reglamento Roma I determina la ley aplicable a las obligaciones contractuales.
La convención de Viena sobre compraventa internacional (CISG) y el convenio de Nueva York
sobre arbitraje internacional completan el sistema de derecho internacional privado.
"""


def pdf_minimo(lineas: list[str]) -> bytes:
    """PDF de una página con texto (ASCII), sin dependencias externas."""
    flujo = "BT /F1 12 Tf 72 720 Td 16 TL " + " ".join(f"({x}) Tj T*" for x in lineas) + " ET"
    objetos = [
        "<< /Type /Catalog /Pages 2 0 R >>",
        "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
        "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R "
        "/Resources << /Font << /F1 5 0 R >> >> >>",
        f"<< /Length {len(flujo)} >>\nstream\n{flujo}\nendstream",
        "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
    ]
    salida, offsets = b"%PDF-1.4\n", []
    for i, o in enumerate(objetos, 1):
        offsets.append(len(salida))
        salida += f"{i} 0 obj\n{o}\nendobj\n".encode("latin-1")
    xref = len(salida)
    salida += f"xref\n0 {len(objetos) + 1}\n0000000000 65535 f \n".encode()
    salida += "".join(f"{o:010d} 00000 n \n" for o in offsets).encode()
    salida += f"trailer\n<< /Size {len(objetos) + 1} /Root 1 0 R >>\nstartxref\n{xref}\n%%EOF\n".encode()
    return salida


class SistemaEstudio(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.tmp = tempfile.TemporaryDirectory()
        base = Path(cls.tmp.name)
        cls.docs, cls.indice, cls.out = base / "docs", base / ".indice", base / "output"
        (cls.docs / "mercantil").mkdir(parents=True)
        (cls.docs / "internacional").mkdir()
        (cls.docs / "mercantil" / "ley_ficticia.md").write_text(LEY_FICTICIA, encoding="utf-8")
        (cls.docs / "apuntes_dipr.txt").write_text(APUNTES_INTERNACIONAL, encoding="cp1252")
        (cls.docs / "mercantil" / "codigo_ficticio.pdf").write_bytes(pdf_minimo([
            "TITULO PRIMERO", "De los comerciantes",
            "Articulo 10. Son comerciantes los que ejercen el comercio habitualmente.",
            "Articulo 11. La letra de cambio es un titulo valor.",
        ]))
        import docx
        d = docx.Document()
        d.add_heading("Tema 5. Tratados internacionales", level=1)
        d.add_paragraph("Un tratado internacional es un acuerdo regido por el derecho internacional.")
        d.add_heading("Celebración", level=2)
        d.add_paragraph("La manifestación del consentimiento de los Estados parte.")
        t = d.add_table(rows=2, cols=2)
        t.cell(0, 0).text, t.cell(0, 1).text = "Fase", "Órgano"
        t.cell(1, 0).text, t.cell(1, 1).text = "Firma", "Gobierno"
        d.save(str(cls.docs / "internacional" / "tema5.docx"))
        (cls.docs / "README.md").write_text("no indexar", encoding="utf-8")
        cls.resumen = ingesta.indexar(cls.docs, cls.indice)
        cls.corpus = c.cargar_indice(cls.indice)

    @classmethod
    def tearDownClass(cls):
        cls.tmp.cleanup()

    def doc(self, parte: str) -> dict:
        return next(d for d in self.corpus if parte in d["ruta"])

    # ---------------------------------------------------------------- ingesta
    def test_indexa_los_cuatro_formatos_y_omite_readme(self):
        self.assertEqual(self.resumen["nuevos"], 4)
        self.assertEqual(self.resumen["errores"], 0)
        self.assertEqual({d["formato"] for d in self.corpus}, {"md", "txt", "pdf", "docx"})

    def test_materia_por_carpeta_y_por_palabras_clave(self):
        self.assertEqual(self.doc("ley_ficticia")["materia"], "mercantil")
        self.assertEqual(self.doc("tema5")["materia"], "internacional")
        self.assertEqual(self.doc("apuntes_dipr")["materia"], "internacional")

    def test_estructura_juridica_detectada(self):
        titulos = [e["titulo"] for e in self.doc("ley_ficticia")["estructura"]]
        self.assertIn("TÍTULO I. Disposiciones generales", titulos)
        self.assertIn("CAPÍTULO II. De la junta general", titulos)
        self.assertTrue(any(t.startswith("Art. 3 bis") for t in titulos))
        pdf = self.doc("codigo_ficticio")
        self.assertTrue(any(e["titulo"].startswith("Art. 10") and e["pagina"] == 1 for e in pdf["estructura"]))
        self.assertTrue(any("Tema 5" in e["titulo"] for e in self.doc("tema5")["estructura"]))

    def test_reindexado_incremental(self):
        r = ingesta.indexar(self.docs, self.indice)
        self.assertEqual((r["nuevos"], r["sin_cambios"]), (0, 4))

    # --------------------------------------------------------------- búsqueda
    def test_busqueda_con_cita(self):
        res = buscar.buscar("responsabilidad de los administradores", self.corpus, 3)
        self.assertTrue(res)
        self.assertIn("ley_ficticia", res[0]["cita"])
        self.assertIn("art. 2", " ".join(r["cita"] for r in res))

    def test_busqueda_sin_tildes_y_flexion(self):
        self.assertTrue(buscar.buscar("tratados celebracion", self.corpus, 3))

    def test_recupera_articulo_literal(self):
        hallados = buscar.articulo("3 bis", self.corpus)
        self.assertEqual(len(hallados), 1)
        self.assertIn("un mes de antelación", hallados[0][1])

    # ---------------------------------------------------------------- esquema
    def test_esquema_y_mapa(self):
        d = self.doc("ley_ficticia")
        md = esquema.esquema_markdown(d)
        self.assertIn("- **TÍTULO I. Disposiciones generales**", md)
        self.assertIn("    - Art. 1. Objeto.", md)
        mapa = esquema.mapa_mermaid(d)
        self.assertTrue(mapa.startswith("```mermaid\nmindmap"))
        self.assertNotIn("(", mapa.split("\n", 3)[3])  # sin paréntesis en nodos

    # ---------------------------------------------------------------- examen
    def test_examen_valido_y_solucionario_separado(self):
        self.assertEqual(examen.validar(examen.PLANTILLA), [])
        ex, sol = examen.generar(examen.PLANTILLA, semilla=1)
        self.assertNotIn("Respuesta:", ex)
        self.assertIn("Respuesta:", sol)
        self.assertEqual(ex, examen.generar(examen.PLANTILLA, semilla=1)[0])  # reproducible

    def test_examen_detecta_errores(self):
        malo = {"titulo": "x", "preguntas": [{"tipo": "test", "enunciado": "¿?",
                                              "opciones": ["a", "a", "b"], "correcta": 5}]}
        errores = " ".join(examen.validar(malo))
        for fragmento in ("repetidas", "correcta", "fuente", "explicación"):
            self.assertIn(fragmento, errores)

    # ----------------------------------------------------- presentación / word
    def test_presentacion_pptx(self):
        from pptx import Presentation
        pres = presentacion.parsear(presentacion.PLANTILLA)
        destino, _ = presentacion.construir(pres, self.out / "p.pptx")
        prs = Presentation(str(destino))
        self.assertEqual(len(prs.slides), len(pres["diapositivas"]) + 1)
        self.assertTrue(any(s.has_notes_slide and "daño directo" in s.notes_slide.notes_text_frame.text
                            for s in prs.slides))

    def test_exportar_docx(self):
        import docx
        md = "# T\n\n## Sección\n\n- **uno**\n  - dos\n\n| a | b |\n|---|---|\n| 1 | 2 |\n\n> cita\n"
        destino = exportar_docx.markdown_a_docx(md, self.out / "r.docx")
        d = docx.Document(str(destino))
        self.assertEqual(len(d.tables), 1)
        self.assertIn("uno", "\n".join(p.text for p in d.paragraphs))

    # -------------------------------------------------------------- seguridad
    def test_rutas_confinadas(self):
        with self.assertRaises(c.ErrorSeguridad):
            c.ruta_confinada("../../etc/passwd", self.out)
        with self.assertRaises(c.ErrorSeguridad):
            c.archivo_salida("..", "fuga.md", self.out)

    def test_enlace_simbolico_fuera_de_docs_ignorado(self):
        enlace = self.docs / "fuga.txt"
        enlace.symlink_to("/etc/hostname")
        try:
            self.assertNotIn(enlace.name, [p.name for p in c.documentos(self.docs)])
        finally:
            enlace.unlink()

    def test_red_bloqueada(self):
        c.bloquear_red()
        with self.assertRaises(c.ErrorSeguridad):
            c.socket.create_connection(("example.com", 443), timeout=1)

    def test_scripts_sin_imports_peligrosos(self):
        self.assertEqual(auditoria.revisar_scripts(), [])


if __name__ == "__main__":
    unittest.main()
