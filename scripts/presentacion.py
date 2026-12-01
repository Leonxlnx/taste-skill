#!/usr/bin/env python3
"""Genera una presentación PowerPoint (.pptx, 16:9) a partir de un guion en Markdown.

Formato del guion:

    # Título de la presentación
    subtitulo: Defensa del caso práctico nº 3
    autor: Nombre Apellido · Derecho Mercantil

    ## [seccion] Hechos del caso            ← diapositiva separadora de sección
    ## Cuestiones jurídicas                 ← diapositiva de contenido
    - Primera idea con **negrita**
      - Subidea (sangría de 2 espacios)
    | Régimen | SA | SL |                    ← tabla (opcional)
    |---|---|---|
    | Capital mínimo | ... | ... |
    > Notas: texto para el orador (no se muestra en la diapositiva)

Uso:
    .venv/bin/python -I scripts/presentacion.py --plantilla > output/presentaciones/guion.md
    .venv/bin/python -I scripts/presentacion.py output/presentaciones/guion.md
"""
from __future__ import annotations

import argparse
import re
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import _comun as c  # noqa: E402

PLANTILLA = """# La responsabilidad de los administradores sociales
subtitulo: Exposición de clase · Derecho Mercantil
autor: Nombre Apellido

## [seccion] Marco normativo

## Fuentes aplicables
- Texto refundido de la **Ley de Sociedades de Capital** (RDLeg. 1/2010)
  - Deberes de diligencia y lealtad
  - Acción social e individual de responsabilidad
- Jurisprudencia del Tribunal Supremo (citar solo la que figure en tus apuntes)
> Notas: Empezar situando el tema dentro del estatuto del administrador.

## Acción social vs. acción individual
| Criterio | Acción social | Acción individual |
|---|---|---|
| Daño | Al patrimonio social | Directo al socio o tercero |
| Legitimación | Sociedad (y subsidiariamente socios/acreedores) | Socio o tercero perjudicado |
> Notas: Insistir en el criterio del daño directo.

## Conclusiones
- Idea principal 1
- Idea principal 2
"""

AZUL = (0x1F, 0x2A, 0x44)
GRANATE = (0x8C, 0x1C, 0x2B)
GRIS = (0x5A, 0x5F, 0x6B)
BLANCO = (0xFF, 0xFF, 0xFF)


def parsear(md: str) -> dict:
    pres = {"titulo": "Presentación", "subtitulo": "", "autor": "", "diapositivas": []}
    actual = None
    for linea in md.splitlines():
        s = linea.rstrip()
        if m := re.match(r"^#\s+(.+)", s):
            pres["titulo"] = m.group(1).strip()
        elif m := re.match(r"^(subtitulo|subtítulo|autor):\s*(.*)", s.strip(), re.I):
            clave = "autor" if m.group(1).lower() == "autor" else "subtitulo"
            pres[clave] = m.group(2).strip()
        elif m := re.match(r"^##\s+(\[seccion\]|\[sección\])?\s*(.+)", s, re.I):
            actual = {"titulo": m.group(2).strip(), "seccion": bool(m.group(1)),
                      "vinetas": [], "tabla": [], "notas": []}
            pres["diapositivas"].append(actual)
        elif actual is None:
            continue
        elif m := re.match(r"^\s*>\s*(?:notas?:)?\s*(.*)", s, re.I):
            actual["notas"].append(m.group(1))
        elif s.strip().startswith("|"):
            celdas = [x.strip() for x in s.strip().strip("|").split("|")]
            if not all(re.fullmatch(r":?-{2,}:?", x) for x in celdas if x):
                actual["tabla"].append(celdas)
        elif m := re.match(r"^(\s*)[-*+]\s+(.*)", s):
            actual["vinetas"].append((min(len(m.group(1)) // 2, 2), m.group(2).strip()))
        elif s.strip():
            actual["vinetas"].append((0, s.strip()))
    return pres


def _color(rgb):
    from pptx.dml.color import RGBColor
    return RGBColor(*rgb)


def _texto(par, texto: str, tam: int, color=AZUL, negrita=False):
    from pptx.util import Pt
    for trozo in re.split(r"(\*\*[^*]+\*\*)", texto):
        if not trozo:
            continue
        run = par.add_run()
        run.text = trozo[2:-2] if trozo.startswith("**") and trozo.endswith("**") else trozo
        run.font.size = Pt(tam)
        run.font.bold = negrita or trozo.startswith("**")
        run.font.color.rgb = _color(color)
        run.font.name = "Calibri"


def _fondo(slide, rgb):
    fill = slide.background.fill
    fill.solid()
    fill.fore_color.rgb = _color(rgb)


def _vineta(par, nivel: int):
    from pptx.oxml.ns import qn
    from pptx.util import Inches
    pPr = par._p.get_or_add_pPr()
    pPr.set("marL", str(int(Inches(0.35 + 0.4 * nivel))))
    pPr.set("indent", str(-int(Inches(0.3))))
    bu = pPr.makeelement(qn("a:buChar"), {"char": "•" if nivel == 0 else "–"})
    pPr.append(bu)


def construir(pres: dict, destino: Path) -> tuple[Path, list[str]]:
    from pptx import Presentation
    from pptx.enum.shapes import MSO_SHAPE
    from pptx.enum.text import PP_ALIGN
    from pptx.util import Inches, Pt

    avisos = []
    prs = Presentation()
    prs.slide_width, prs.slide_height = Inches(13.333), Inches(7.5)
    vacia = prs.slide_layouts[6]
    W = prs.slide_width

    # Portada
    s = prs.slides.add_slide(vacia)
    _fondo(s, AZUL)
    barra = s.shapes.add_shape(MSO_SHAPE.RECTANGLE, Inches(0.8), Inches(3.55), Inches(1.2), Inches(0.08))
    barra.fill.solid(); barra.fill.fore_color.rgb = _color(GRANATE); barra.line.fill.background()
    tf = s.shapes.add_textbox(Inches(0.8), Inches(1.6), W - Inches(1.6), Inches(1.9)).text_frame
    tf.word_wrap = True
    _texto(tf.paragraphs[0], pres["titulo"], 40, BLANCO, True)
    tf2 = s.shapes.add_textbox(Inches(0.8), Inches(3.8), W - Inches(1.6), Inches(1.6)).text_frame
    tf2.word_wrap = True
    _texto(tf2.paragraphs[0], pres["subtitulo"], 22, (0xD9, 0xDE, 0xE8))
    if pres["autor"]:
        _texto(tf2.add_paragraph(), pres["autor"], 16, (0xB8, 0xC0, 0xD0))

    total = len(pres["diapositivas"])
    for n, d in enumerate(pres["diapositivas"], start=2):
        s = prs.slides.add_slide(vacia)
        if d["seccion"]:
            _fondo(s, AZUL)
            tf = s.shapes.add_textbox(Inches(0.8), Inches(2.8), W - Inches(1.6), Inches(1.6)).text_frame
            tf.word_wrap = True
            _texto(tf.paragraphs[0], d["titulo"], 36, BLANCO, True)
        else:
            tf = s.shapes.add_textbox(Inches(0.6), Inches(0.4), W - Inches(1.2), Inches(0.9)).text_frame
            tf.word_wrap = True
            _texto(tf.paragraphs[0], d["titulo"], 30, AZUL, True)
            linea = s.shapes.add_shape(MSO_SHAPE.RECTANGLE, Inches(0.6), Inches(1.3), Inches(1.0), Inches(0.06))
            linea.fill.solid(); linea.fill.fore_color.rgb = _color(GRANATE); linea.line.fill.background()

            alto_tabla = 0
            if d["tabla"]:
                filas, cols = len(d["tabla"]), max(len(f) for f in d["tabla"])
                alto_tabla = min(0.45 * filas, 4.8)
                top = Inches(1.6 if not d["vinetas"] else 7.5 - 0.8 - alto_tabla)
                forma = s.shapes.add_table(filas, cols, Inches(0.6), top, W - Inches(1.2), Inches(alto_tabla))
                for r, fila in enumerate(d["tabla"]):
                    for k in range(cols):
                        celda = forma.table.cell(r, k)
                        celda.text = ""
                        celda.fill.solid()
                        celda.fill.fore_color.rgb = _color(AZUL if r == 0 else (
                            (0xF2, 0xF3, 0xF6) if r % 2 else BLANCO))
                        _texto(celda.text_frame.paragraphs[0], fila[k] if k < len(fila) else "",
                               14 if filas < 7 else 12, BLANCO if r == 0 else AZUL, r == 0)
            if d["vinetas"]:
                palabras = sum(len(t.split()) for _, t in d["vinetas"])
                if len(d["vinetas"]) > 8 or palabras > 90:
                    avisos.append(f"Diapositiva {n} «{d['titulo']}»: demasiado texto "
                                  f"({len(d['vinetas'])} viñetas, {palabras} palabras); conviene dividirla.")
                tam = 22 if palabras < 45 else 18 if palabras < 80 else 15
                alto = 7.5 - 1.7 - 0.7 - (alto_tabla + 0.2 if alto_tabla else 0)
                caja = s.shapes.add_textbox(Inches(0.6), Inches(1.6), W - Inches(1.2), Inches(max(alto, 1)))
                tf = caja.text_frame
                tf.word_wrap = True
                for j, (nivel, texto) in enumerate(d["vinetas"]):
                    par = tf.paragraphs[0] if j == 0 else tf.add_paragraph()
                    _vineta(par, nivel)
                    par.space_after = Pt(8)
                    _texto(par, texto, tam - 3 * nivel, AZUL if nivel == 0 else GRIS)
            pie = s.shapes.add_textbox(Inches(0.6), Inches(6.95), W - Inches(1.2), Inches(0.4)).text_frame
            pie.word_wrap = True
            pie.paragraphs[0].alignment = PP_ALIGN.RIGHT
            _texto(pie.paragraphs[0], f"{pres['titulo']}   ·   {n}/{total + 1}", 11, GRIS)
        if d["notas"]:
            s.notes_slide.notes_text_frame.text = "\n".join(d["notas"])
    destino.parent.mkdir(parents=True, exist_ok=True)
    prs.save(str(destino))
    return destino, avisos


def main() -> int:
    c.bloquear_red()
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("guion", nargs="?", help="guion Markdown dentro de output/")
    ap.add_argument("--plantilla", action="store_true", help="imprimir un guion de ejemplo")
    args = ap.parse_args()
    if args.plantilla:
        print(PLANTILLA)
        return 0
    if not args.guion:
        ap.error("indica el guion Markdown o usa --plantilla")
    origen = c.ruta_confinada(args.guion, c.OUTPUT)
    pres = parsear(origen.read_text(encoding="utf-8"))
    if not pres["diapositivas"]:
        print("El guion no contiene diapositivas (líneas que empiecen por '## ').")
        return 1
    destino, avisos = construir(pres, c.ruta_confinada(origen.with_suffix(".pptx"), c.OUTPUT))
    print(f"✓ Presentación con {len(pres['diapositivas']) + 1} diapositivas: {destino.relative_to(c.RAIZ)}")
    for a in avisos:
        print(f"  ⚠ {a}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
