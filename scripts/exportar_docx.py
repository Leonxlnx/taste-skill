#!/usr/bin/env python3
"""Convierte un Markdown de output/ (esquema, resumen, examen…) en un documento Word.

Admite: encabezados (#…####), listas con viñetas y numeradas (con anidación),
tablas Markdown, citas (>), negrita (**x**), cursiva (_x_ / *x*) y código.
Los bloques ```mermaid se sustituyen por una nota (Word no los representa).

Uso:
    .venv/bin/python -I scripts/exportar_docx.py output/resumenes/tema3.md
"""
from __future__ import annotations

import argparse
import re
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import _comun as c  # noqa: E402

RE_INLINE = re.compile(r"(\*\*[^*]+\*\*|(?<!\w)_[^_]+_(?!\w)|(?<!\*)\*[^*]+\*(?!\*)|`[^`]+`)")


def _runs(parrafo, texto: str) -> None:
    for trozo in RE_INLINE.split(texto):
        if not trozo:
            continue
        if trozo.startswith("**") and trozo.endswith("**"):
            parrafo.add_run(trozo[2:-2]).bold = True
        elif (trozo[0] in "_*") and trozo[-1] == trozo[0] and len(trozo) > 2:
            parrafo.add_run(trozo[1:-1]).italic = True
        elif trozo.startswith("`") and trozo.endswith("`"):
            r = parrafo.add_run(trozo[1:-1])
            r.font.name = "Consolas"
        else:
            parrafo.add_run(trozo)


def _estilo(doc, preferidos: list[str]):
    nombres = {s.name for s in doc.styles}
    for n in preferidos:
        if n in nombres:
            return n
    return None


def markdown_a_docx(md: str, destino: Path) -> Path:
    import docx
    from docx.shared import Pt

    doc = docx.Document()
    normal = doc.styles["Normal"]
    normal.font.name = "Calibri"
    normal.font.size = Pt(11)

    lineas = md.splitlines()
    i = 0
    while i < len(lineas):
        linea = lineas[i]
        s = linea.strip()
        if s.startswith("```"):
            lenguaje = s[3:].strip()
            bloque = []
            i += 1
            while i < len(lineas) and not lineas[i].strip().startswith("```"):
                bloque.append(lineas[i])
                i += 1
            if lenguaje == "mermaid":
                p = doc.add_paragraph()
                p.add_run("[Mapa conceptual Mermaid: consúltalo en la versión Markdown]").italic = True
            else:
                p = doc.add_paragraph()
                r = p.add_run("\n".join(bloque))
                r.font.name = "Consolas"
                r.font.size = Pt(9)
        elif not s:
            pass
        elif s == "---":
            doc.add_paragraph("─" * 40)
        elif m := re.match(r"^(#{1,6})\s+(.*)", s):
            # "#" → título del documento (nivel 0); "##" → Encabezado 1; etc.
            doc.add_heading(m.group(2).strip(), level=min(len(m.group(1)) - 1, 4))
        elif s.startswith("|"):
            filas = []
            while i < len(lineas) and lineas[i].strip().startswith("|"):
                celdas = [x.strip() for x in lineas[i].strip().strip("|").split("|")]
                if not all(re.fullmatch(r":?-{2,}:?", x) for x in celdas if x):
                    filas.append(celdas)
                i += 1
            i -= 1
            if filas:
                ancho = max(len(f) for f in filas)
                tabla = doc.add_table(rows=len(filas), cols=ancho)
                if _estilo(doc, ["Table Grid"]):
                    tabla.style = "Table Grid"
                for r_i, fila in enumerate(filas):
                    for c_i in range(ancho):
                        celda = tabla.cell(r_i, c_i)
                        celda.text = ""
                        _runs(celda.paragraphs[0], fila[c_i] if c_i < len(fila) else "")
                        if r_i == 0:
                            for run in celda.paragraphs[0].runs:
                                run.bold = True
                doc.add_paragraph()
        elif s.startswith(">"):
            estilo = _estilo(doc, ["Quote", "Intense Quote"])
            p = doc.add_paragraph(style=estilo) if estilo else doc.add_paragraph()
            _runs(p, s.lstrip("> ").strip())
        elif m := re.match(r"^(\s*)([-*+]|\d+[.)])\s+(.*)", linea):
            nivel = min(len(m.group(1).replace("\t", "    ")) // 2, 2)
            numerada = m.group(2)[0].isdigit()
            base = "List Number" if numerada else "List Bullet"
            nombre = base if nivel == 0 else f"{base} {nivel + 1}"
            estilo = _estilo(doc, [nombre, base])
            p = doc.add_paragraph(style=estilo) if estilo else doc.add_paragraph()
            _runs(p, m.group(3))
        else:
            p = doc.add_paragraph()
            _runs(p, s)
        i += 1
    destino.parent.mkdir(parents=True, exist_ok=True)
    doc.save(str(destino))
    return destino


def main() -> int:
    c.bloquear_red()
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("markdown", help="archivo .md dentro de output/")
    args = ap.parse_args()
    origen = c.ruta_confinada(args.markdown, c.OUTPUT)
    destino = c.ruta_confinada(origen.with_suffix(".docx"), c.OUTPUT)
    markdown_a_docx(origen.read_text(encoding="utf-8"), destino)
    print(f"✓ Documento Word guardado en {destino.relative_to(c.RAIZ)}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
