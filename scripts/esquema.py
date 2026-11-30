#!/usr/bin/env python3
"""Esquema jerárquico + mapa conceptual (Mermaid) a partir de la estructura de un documento.

Genera un índice sistemático (Libro › Título › Capítulo › Sección › Artículo, o los
epígrafes de unos apuntes) que sirve de esqueleto para que Claude redacte después
el esquema razonado, resúmenes o tablas comparativas.

Uso:
    .venv/bin/python -I scripts/esquema.py codigo-comercio
    .venv/bin/python -I scripts/esquema.py tema3 --hasta-nivel 4 --sin-mapa
    .venv/bin/python -I scripts/esquema.py --listar
"""
from __future__ import annotations

import argparse
import re
import sys
from datetime import date
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import _comun as c  # noqa: E402

MAX_NODOS_MAPA = 120


def _limpio(texto: str, maximo: int = 70) -> str:
    t = re.sub(r"[()\[\]{}\"`<>#|]", " ", texto)
    t = re.sub(r"\s+", " ", t).strip()
    return t if len(t) <= maximo else t[: maximo - 1].rstrip() + "…"


def esquema_markdown(doc: dict, hasta_nivel: int = 6) -> str:
    entradas = [e for e in doc["estructura"] if e["nivel"] <= hasta_nivel]
    niveles = sorted({e["nivel"] for e in entradas})
    profundidad = {n: i for i, n in enumerate(niveles)}
    lineas = [
        f"# Esquema: {doc['nombre']}",
        "",
        f"> Fuente: `docs/{doc['ruta']}` · Materia: **{doc['materia']}** · "
        f"Generado el {date.today():%d/%m/%Y} a partir de la estructura del documento.",
        "> Revisa la vigencia de la norma antes de estudiar (BOE / EUR-Lex).",
        "",
    ]
    for e in entradas:
        sangria = "  " * profundidad[e["nivel"]]
        pag = f" _(p. {e['pagina']})_" if e.get("pagina") else ""
        titulo = e["titulo"].strip()
        texto = titulo if e["nivel"] == 6 else f"**{titulo}**"
        lineas.append(f"{sangria}- {texto}{pag}")
    return "\n".join(lineas) + "\n"


def mapa_mermaid(doc: dict, hasta_nivel: int = 6) -> str:
    entradas = [e for e in doc["estructura"] if e["nivel"] <= hasta_nivel]
    if len(entradas) > MAX_NODOS_MAPA:  # demasiado grande: se omiten los artículos
        entradas = [e for e in entradas if e["nivel"] < 6][:MAX_NODOS_MAPA]
    niveles = sorted({e["nivel"] for e in entradas})
    profundidad = {n: i for i, n in enumerate(niveles)}
    lineas = ["```mermaid", "mindmap", f"  root(({_limpio(doc['nombre'], 40)}))"]
    for e in entradas:
        lineas.append("    " + "  " * profundidad[e["nivel"]] + _limpio(e["titulo"]))
    lineas.append("```")
    return "\n".join(lineas) + "\n"


def main() -> int:
    c.bloquear_red()
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("documento", nargs="?", help="parte de la ruta del documento indexado")
    ap.add_argument("--hasta-nivel", type=int, default=6,
                    help="1=Libro/Tema 2=Título 3=Capítulo 4=Sección 5=Subsección 6=Artículo")
    ap.add_argument("--sin-mapa", action="store_true", help="no incluir mapa conceptual Mermaid")
    ap.add_argument("--listar", action="store_true", help="listar documentos indexados")
    args = ap.parse_args()

    if args.listar or not args.documento:
        for d in c.cargar_indice():
            print(f"  - {d['ruta']}  [{d['materia']}]  {len(d['estructura'])} entradas de estructura")
        return 0

    doc = c.elegir_documento(args.documento)
    if not doc["estructura"]:
        print("No se detectó estructura (títulos, capítulos, artículos o encabezados) en este "
              "documento. Pide a Claude un esquema conceptual a partir del texto "
              "(skill derecho-esquema).")
        return 2
    contenido = esquema_markdown(doc, args.hasta_nivel)
    if not args.sin_mapa:
        contenido += "\n## Mapa conceptual\n\n" + mapa_mermaid(doc, args.hasta_nivel)
    destino = c.archivo_salida("esquemas", f"{c.slug(doc['nombre'])}_esquema.md")
    destino.write_text(contenido, encoding="utf-8")
    print(f"Esquema guardado en {destino.relative_to(c.RAIZ)} "
          f"({len(doc['estructura'])} entradas detectadas)")
    return 0


if __name__ == "__main__":
    sys.exit(main())
