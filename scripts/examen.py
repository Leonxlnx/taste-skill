#!/usr/bin/env python3
"""Valida un banco de preguntas (JSON) y genera el examen y su solucionario por separado.

Tipos de pregunta admitidos:
  * "test"        → enunciado, 4 opciones, índice de la correcta (0-3), explicación y fuente
  * "desarrollo"  → enunciado, puntos clave que debe contener la respuesta, fuente
  * "caso"        → hechos, cuestiones planteadas, solución razonada, fuente

Uso:
    .venv/bin/python -I scripts/examen.py --plantilla > output/tests/mi_banco.json
    .venv/bin/python -I scripts/examen.py output/tests/mi_banco.json [--semilla 7] [--docx]
"""
from __future__ import annotations

import argparse
import json
import random
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import _comun as c  # noqa: E402

LETRAS = "abcdefgh"

PLANTILLA = {
    "titulo": "Test — Tema 2: El empresario mercantil",
    "materia": "mercantil",
    "tema": "Concepto de empresario y actos de comercio",
    "fuentes": ["docs/mercantil/codigo_comercio.pdf", "docs/mercantil/apuntes_tema2.docx"],
    "preguntas": [
        {
            "tipo": "test",
            "enunciado": "Según el art. 1 CCom, ¿quiénes son comerciantes?",
            "opciones": [
                "Quienes, teniendo capacidad legal, se dedican a él habitualmente, y las compañías mercantiles o industriales que se constituyan con arreglo al Código",
                "Solo las sociedades inscritas en el Registro Mercantil",
                "Cualquier persona que realice un acto de comercio aislado",
                "Únicamente los empresarios individuales con establecimiento abierto",
            ],
            "correcta": 0,
            "explicacion": "El art. 1 CCom recoge dos categorías: el comerciante individual habitual y las compañías mercantiles o industriales.",
            "fuente": "docs/mercantil/codigo_comercio.pdf · art. 1",
        },
        {
            "tipo": "desarrollo",
            "enunciado": "Explique la distinción entre empresario y comerciante en el Derecho mercantil español actual.",
            "puntos_clave": ["Concepto legal (art. 1 CCom)", "Concepto doctrinal de empresario",
                             "Estatuto del empresario", "Profesionales liberales y agricultores"],
            "fuente": "docs/mercantil/apuntes_tema2.docx · epígrafe 2.1",
        },
        {
            "tipo": "caso",
            "enunciado": "Hechos: A, con un comercio abierto al público, vende habitualmente ... (describir hechos).",
            "cuestiones": ["¿Tiene A la condición de empresario?", "¿Qué obligaciones derivan de ello?"],
            "solucion": "Razonamiento: normativa aplicable → subsunción de los hechos → conclusión.",
            "fuente": "docs/mercantil/codigo_comercio.pdf · arts. 1-3",
        },
    ],
}


def validar(banco: dict) -> list[str]:
    errores = []
    for campo in ("titulo", "preguntas"):
        if campo not in banco:
            errores.append(f"falta el campo «{campo}»")
    if not isinstance(banco.get("preguntas", []), list) or not banco.get("preguntas"):
        errores.append("«preguntas» debe ser una lista no vacía")
        return errores
    for i, p in enumerate(banco["preguntas"], 1):
        pre = f"pregunta {i}"
        tipo = p.get("tipo")
        if not str(p.get("enunciado", "")).strip():
            errores.append(f"{pre}: falta el enunciado")
        if not str(p.get("fuente", "")).strip():
            errores.append(f"{pre}: falta la fuente (cita del documento o artículo)")
        if tipo == "test":
            ops = p.get("opciones", [])
            if not isinstance(ops, list) or not 3 <= len(ops) <= 6:
                errores.append(f"{pre}: «opciones» debe tener entre 3 y 6 elementos")
            elif len({str(o).strip().lower() for o in ops}) != len(ops):
                errores.append(f"{pre}: hay opciones repetidas")
            cor = p.get("correcta")
            if not isinstance(cor, int) or not 0 <= cor < len(ops or []):
                errores.append(f"{pre}: «correcta» debe ser el índice (desde 0) de una opción")
            if not str(p.get("explicacion", "")).strip():
                errores.append(f"{pre}: falta la explicación de la respuesta")
        elif tipo == "desarrollo":
            if not p.get("puntos_clave"):
                errores.append(f"{pre}: faltan «puntos_clave» para la autocorrección")
        elif tipo == "caso":
            if not p.get("cuestiones"):
                errores.append(f"{pre}: faltan las «cuestiones» del caso")
            if not str(p.get("solucion", "")).strip():
                errores.append(f"{pre}: falta la «solucion» razonada")
        else:
            errores.append(f"{pre}: tipo desconocido «{tipo}» (usa test, desarrollo o caso)")
    return errores


def generar(banco: dict, semilla: int | None = None) -> tuple[str, str]:
    azar = random.Random(semilla)
    cab = [f"# {banco['titulo']}", ""]
    meta = []
    if banco.get("materia"):
        meta.append(f"**Materia:** {banco['materia']}")
    if banco.get("tema"):
        meta.append(f"**Tema:** {banco['tema']}")
    if meta:
        cab += [" · ".join(meta), ""]
    examen, soluciones = list(cab), list(cab) + ["## Solucionario", ""]
    secciones = {"test": "Preguntas tipo test", "desarrollo": "Preguntas de desarrollo",
                 "caso": "Casos prácticos"}
    numero = 0
    for tipo, titulo in secciones.items():
        grupo = [p for p in banco["preguntas"] if p["tipo"] == tipo]
        if not grupo:
            continue
        examen += [f"## {titulo}", ""]
        soluciones += [f"### {titulo}", ""]
        if tipo == "test":
            examen += ["_Una sola respuesta correcta por pregunta._", ""]
        for p in grupo:
            numero += 1
            if tipo == "test":
                orden = list(range(len(p["opciones"])))
                azar.shuffle(orden)
                examen.append(f"**{numero}.** {p['enunciado']}")
                examen.append("")
                for letra, idx in zip(LETRAS, orden):
                    examen.append(f"   {letra}) {p['opciones'][idx]}")
                examen.append("")
                letra_ok = LETRAS[orden.index(p["correcta"])]
                soluciones += [f"**{numero}. Respuesta: {letra_ok})** {p['opciones'][p['correcta']]}",
                               "", f"> {p['explicacion']}", f"> _Fuente: {p['fuente']}_", ""]
            elif tipo == "desarrollo":
                examen += [f"**{numero}.** {p['enunciado']}", "", "_Extensión orientativa: 1-2 páginas._", ""]
                soluciones += [f"**{numero}. Puntos clave que debe contener la respuesta:**", ""]
                soluciones += [f"- {k}" for k in p["puntos_clave"]]
                soluciones += ["", f"> _Fuente: {p['fuente']}_", ""]
            else:
                examen += [f"**{numero}. Caso práctico**", "", p["enunciado"], "", "Cuestiones:"]
                examen += [f"{j}. {q}" for j, q in enumerate(p["cuestiones"], 1)] + [""]
                soluciones += [f"**{numero}. Solución razonada:**", "", p["solucion"], "",
                               f"> _Fuente: {p['fuente']}_", ""]
    if banco.get("fuentes"):
        soluciones += ["---", "**Fuentes del banco de preguntas:**", ""]
        soluciones += [f"- {f}" for f in banco["fuentes"]]
    return "\n".join(examen) + "\n", "\n".join(soluciones) + "\n"


def main() -> int:
    c.bloquear_red()
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("banco", nargs="?", help="archivo JSON con el banco de preguntas (dentro de output/)")
    ap.add_argument("--semilla", type=int, help="semilla para barajar opciones (reproducible)")
    ap.add_argument("--docx", action="store_true", help="exportar también a Word")
    ap.add_argument("--plantilla", action="store_true", help="imprimir un JSON de ejemplo")
    args = ap.parse_args()

    if args.plantilla:
        print(json.dumps(PLANTILLA, ensure_ascii=False, indent=2))
        return 0
    if not args.banco:
        ap.error("indica el archivo JSON del banco de preguntas o usa --plantilla")
    ruta = c.ruta_confinada(args.banco, c.OUTPUT)
    banco = json.loads(ruta.read_text(encoding="utf-8"))
    errores = validar(banco)
    if errores:
        print("El banco de preguntas no es válido:")
        print("\n".join(f"  ✗ {e}" for e in errores))
        return 1
    examen, soluciones = generar(banco, args.semilla)
    base = c.slug(banco["titulo"])
    rutas = [c.archivo_salida("tests", f"{base}_examen.md"),
             c.archivo_salida("tests", f"{base}_soluciones.md")]
    rutas[0].write_text(examen, encoding="utf-8")
    rutas[1].write_text(soluciones, encoding="utf-8")
    if args.docx:
        from exportar_docx import markdown_a_docx
        for r in list(rutas):
            rutas.append(markdown_a_docx(r.read_text(encoding="utf-8"), r.with_suffix(".docx")))
    n = len(banco["preguntas"])
    print(f"✓ {n} preguntas validadas. Generado:")
    for r in rutas:
        print(f"  - {r.relative_to(c.RAIZ)}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
