#!/usr/bin/env python3
"""Búsqueda local (BM25) en el corpus indexado, con cita de la fuente.

Uso:
    .venv/bin/python -I scripts/buscar.py "responsabilidad de los administradores"
    .venv/bin/python -I scripts/buscar.py "ley aplicable contrato" --materia internacional -n 8
    .venv/bin/python -I scripts/buscar.py --articulo 236 --archivo sociedades
    .venv/bin/python -I scripts/buscar.py "actos de comercio" --json
"""
from __future__ import annotations

import argparse
import json
import math
import re
import sys
from collections import Counter
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import _comun as c  # noqa: E402


def cita(doc: dict, frag: dict) -> str:
    partes = [doc["ruta"]]
    if frag.get("pagina"):
        partes.append(f"p. {frag['pagina']}")
    if frag.get("articulo"):
        partes.append(f"art. {frag['articulo']}")
    if frag.get("epigrafe"):
        partes.append(frag["epigrafe"][:90])
    return " · ".join(partes)


def _filtrar(docs: list[dict], materia: str | None, archivo: str | None) -> list[dict]:
    if materia:
        docs = [d for d in docs if d["materia"] in (materia, "mixta")]
    if archivo:
        q = c.sin_tildes(archivo.lower())
        docs = [d for d in docs if q in c.sin_tildes(d["ruta"].lower())]
    return docs


def buscar(consulta: str, docs: list[dict], n: int = 5) -> list[dict]:
    terminos = c.tokenizar(consulta)
    if not terminos:
        return []
    filas = [(d, f, Counter(c.tokenizar(f["texto"] + " " + (f.get("epigrafe") or ""))))
             for d in docs for f in d["fragmentos"]]
    if not filas:
        return []
    N = len(filas)
    media = sum(sum(tf.values()) for *_, tf in filas) / N or 1
    df = Counter(t for *_, tf in filas for t in set(tf) if t in terminos)
    k1, b = 1.5, 0.75
    resultados = []
    for d, f, tf in filas:
        largo = sum(tf.values()) or 1
        puntos = 0.0
        for t in terminos:
            if tf[t]:
                idf = math.log(1 + (N - df[t] + 0.5) / (df[t] + 0.5))
                puntos += idf * tf[t] * (k1 + 1) / (tf[t] + k1 * (1 - b + b * largo / media))
        frase = c.sin_tildes(consulta.lower()).strip()
        if len(frase.split()) > 1 and frase in c.sin_tildes(f["texto"].lower()):
            puntos *= 1.5  # bonificación por frase exacta
        if puntos > 0:
            resultados.append({"puntuacion": round(puntos, 3), "documento": d["ruta"],
                               "materia": d["materia"], "cita": cita(d, f), **f})
    resultados.sort(key=lambda r: r["puntuacion"], reverse=True)
    return resultados[:n]


def extracto(texto: str, consulta: str, ancho: int = 650) -> str:
    """Fragmento centrado en la primera coincidencia, con términos resaltados."""
    plano = c.sin_tildes(texto.lower())
    raices = set(c.tokenizar(consulta))
    pos = min((plano.find(t) for t in raices if plano.find(t) >= 0), default=0)
    ini = max(0, pos - ancho // 3)
    trozo = texto[ini: ini + ancho].replace("\n", " ")
    trozo = ("…" if ini else "") + trozo + ("…" if ini + ancho < len(texto) else "")

    def resaltar(m: re.Match) -> str:
        palabra = m.group(0)
        base = c.sin_tildes(palabra.lower())
        return f"**{palabra}**" if any(base.startswith(r) for r in raices) else palabra

    return re.sub(r"\w+", resaltar, trozo)


def articulo(num: str, docs: list[dict]) -> list[tuple[dict, str]]:
    objetivo = re.sub(r"\s+", "", num.lower())
    salida = []
    for d in docs:
        partes = [f for f in d["fragmentos"]
                  if f.get("articulo") and re.sub(r"\s+", "", f["articulo"].lower()) == objetivo]
        if partes:
            salida.append((d, "\n".join(f["texto"] for f in partes)))
    return salida


def main() -> int:
    c.bloquear_red()
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("consulta", nargs="?", help="términos de búsqueda")
    ap.add_argument("--materia", choices=["mercantil", "internacional", "general", "mixta"])
    ap.add_argument("--archivo", help="limitar a documentos cuya ruta contenga este texto")
    ap.add_argument("--articulo", help="recuperar el texto íntegro de un artículo (p. ej. 236 o '2 bis')")
    ap.add_argument("-n", type=int, default=5, help="número de resultados (por defecto 5)")
    ap.add_argument("--json", action="store_true", help="salida en JSON")
    args = ap.parse_args()

    docs = _filtrar(c.cargar_indice(), args.materia, args.archivo)
    if not docs:
        print("No hay documentos indexados que cumplan el filtro. ¿Ejecutaste scripts/ingesta.py?")
        return 1

    if args.articulo:
        hallados = articulo(args.articulo, docs)
        if args.json:
            print(json.dumps([{"documento": d["ruta"], "articulo": args.articulo, "texto": t}
                              for d, t in hallados], ensure_ascii=False, indent=1))
        elif not hallados:
            print(f"No se encontró el artículo {args.articulo} en el corpus filtrado.")
        for d, t in ([] if args.json else hallados):
            print(f"── {d['ruta']} · art. {args.articulo} [{d['materia']}]\n{t}\n")
        return 0 if hallados else 2

    if not args.consulta:
        ap.error("indica una consulta o --articulo")
    res = buscar(args.consulta, docs, args.n)
    if args.json:
        print(json.dumps(res, ensure_ascii=False, indent=1))
        return 0
    if not res:
        print("Sin resultados. Prueba con sinónimos o términos más generales.")
        return 2
    for i, r in enumerate(res, 1):
        print(f"[{i}] {r['cita']}  ({r['materia']}, {r['puntuacion']})")
        print("    " + extracto(r["texto"], args.consulta) + "\n")
    return 0


if __name__ == "__main__":
    sys.exit(main())
