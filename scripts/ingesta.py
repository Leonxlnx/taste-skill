#!/usr/bin/env python3
"""Ingesta e indexación LOCAL de apuntes y normativa: docs/ → .indice/

Lee PDF, DOCX, Markdown y TXT; detecta la estructura jurídica (Libro, Título,
Capítulo, Sección, Artículo, Tema…) y divide el texto en fragmentos citables
(archivo · página · artículo · epígrafe). Es incremental: solo reprocesa los
documentos cuyo contenido (SHA-256) ha cambiado.

Uso:
    .venv/bin/python -I scripts/ingesta.py            # indexa lo nuevo/cambiado
    .venv/bin/python -I scripts/ingesta.py --forzar   # reindexa todo
"""
from __future__ import annotations

import argparse
import json
import re
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import _comun as c  # noqa: E402

TAM_FRAGMENTO = 1400  # caracteres aprox. por fragmento

RE_MD = re.compile(r"^(#{1,6})\s+(.+?)\s*#*$")
RE_ARTICULO = re.compile(
    r"^\s*(?:art[íi]culo|art\.)\s+(\d+(?:\.\d+)?(?:\s*(?:bis|ter|qu[aá]ter|quinquies|sexies))?)"
    r"\s*(?:[\.\-–—:]|º\.?|°\.?|$)\s*(.{0,110})",
    re.IGNORECASE,
)
RE_DIVISION = re.compile(
    r"^\s*(LIBRO|T[ÍI]TULO|CAP[ÍI]TULO|SECCI[ÓO]N|SUBSECCI[ÓO]N|TEMA|LECCI[ÓO]N|BLOQUE|PARTE)"
    r"\s+([IVXLCDM]+|\d+|[ÚU]NICO|PRELIMINAR|PRIMER[OA]?|SEGUND[OA]|TERCER[OA]?|CUART[OA]|QUINT[OA])"
    r"\b\.?\s*[\.\-–—:]?\s*(.{0,140})$",
    re.IGNORECASE,
)
NIVEL_DIVISION = {"libro": 1, "tema": 1, "bloque": 1, "parte": 1, "leccion": 2,
                  "titulo": 2, "capitulo": 3, "seccion": 4, "subseccion": 5}
NIVEL_ARTICULO = 6


# ------------------------------------------------------------------ extracción
def extraer_pdf(p: Path) -> list[tuple[int | None, str]]:
    from pypdf import PdfReader

    lector = PdfReader(str(p), strict=False)
    if lector.is_encrypted:
        try:
            lector.decrypt("")
        except Exception as e:  # noqa: BLE001
            raise ValueError("PDF protegido con contraseña") from e
    return [(i, pag.extract_text() or "") for i, pag in enumerate(lector.pages, start=1)]


def extraer_docx(p: Path) -> list[tuple[int | None, str]]:
    import docx

    d = docx.Document(str(p))
    lineas: list[str] = []
    for bloque in d.element.body.iterchildren():
        etiqueta = bloque.tag.rsplit("}", 1)[-1]
        if etiqueta == "p":
            par = docx.text.paragraph.Paragraph(bloque, d)
            texto = par.text.strip()
            estilo = (par.style.name if par.style is not None else "").lower()
            m = re.search(r"(?:heading|t[íi]tulo)\s*(\d)", estilo)
            if texto and m:
                lineas.append("#" * int(m.group(1)) + " " + texto)
            elif texto and estilo in ("title", "título", "titulo"):
                lineas.append("# " + texto)
            else:
                lineas.append(texto)
        elif etiqueta == "tbl":
            tabla = docx.table.Table(bloque, d)
            for fila in tabla.rows:
                celdas = [cel.text.strip().replace("\n", " ") for cel in fila.cells]
                lineas.append("| " + " | ".join(celdas) + " |")
            lineas.append("")
    return [(None, "\n".join(lineas))]


def extraer_texto_plano(p: Path) -> list[tuple[int | None, str]]:
    datos = p.read_bytes()
    for codificacion in ("utf-8-sig", "cp1252", "latin-1"):
        try:
            return [(None, datos.decode(codificacion))]
        except UnicodeDecodeError:
            continue
    return [(None, datos.decode("utf-8", errors="replace"))]


def extraer(p: Path) -> list[tuple[int | None, str]]:
    ext = p.suffix.lower()
    if ext == ".pdf":
        return extraer_pdf(p)
    if ext == ".docx":
        return extraer_docx(p)
    return extraer_texto_plano(p)


# --------------------------------------------------------------------- análisis
def _clave_division(palabra: str) -> str:
    return c.sin_tildes(palabra.lower())


def analizar(paginas: list[tuple[int | None, str]]):
    """Devuelve (estructura, fragmentos) a partir de las páginas de texto."""
    estructura: list[dict] = []
    fragmentos: list[dict] = []
    pila: list[tuple[int, str]] = []  # (nivel, título) para la ruta de epígrafes
    articulo: str | None = None
    buffer: list[str] = []
    pag_inicio: int | None = None
    pendiente_titulo: dict | None = None  # división cuyo nombre va en la línea siguiente

    def volcar():
        nonlocal buffer, pag_inicio
        texto = "\n".join(buffer).strip()
        if texto:
            fragmentos.append({
                "id": len(fragmentos),
                "pagina": pag_inicio,
                "articulo": articulo,
                "epigrafe": " › ".join(t for _, t in pila) or None,
                "texto": texto,
            })
        buffer, pag_inicio = [], None

    def apilar(nivel: int, titulo: str):
        while pila and pila[-1][0] >= nivel:
            pila.pop()
        pila.append((nivel, titulo))

    for pag, texto in paginas:
        for linea_cruda in texto.splitlines():
            linea = linea_cruda.strip()
            if not linea:
                if buffer and buffer[-1] != "":
                    buffer.append("")
                continue

            if pendiente_titulo is not None:
                if len(linea) <= 140 and not RE_ARTICULO.match(linea) and not RE_DIVISION.match(linea):
                    pendiente_titulo["titulo"] += ". " + linea
                    pila[-1] = (pila[-1][0], pendiente_titulo["titulo"])
                    buffer.append(linea)
                    pendiente_titulo = None
                    continue
                pendiente_titulo = None

            md, div, art = RE_MD.match(linea), RE_DIVISION.match(linea), RE_ARTICULO.match(linea)
            if md or div or art:
                volcar()
                if md:
                    nivel, titulo = len(md.group(1)), md.group(2).strip()
                    art_md = RE_ARTICULO.match(titulo)
                    if art_md:
                        articulo, nivel = art_md.group(1).strip(), NIVEL_ARTICULO
                    else:
                        articulo = None
                        apilar(nivel, titulo)
                    estructura.append({"nivel": nivel, "titulo": titulo, "pagina": pag})
                elif div:
                    nivel = NIVEL_DIVISION.get(_clave_division(div.group(1)), 3)
                    titulo = f"{div.group(1).upper()} {div.group(2).upper()}"
                    resto = div.group(3).strip(" .-–—:")
                    entrada = {"nivel": nivel, "titulo": titulo + (f". {resto}" if resto else ""), "pagina": pag}
                    estructura.append(entrada)
                    apilar(nivel, entrada["titulo"])
                    articulo = None
                    if not resto:
                        pendiente_titulo = entrada
                else:
                    articulo = art.group(1).strip()
                    resto = art.group(2).strip()
                    estructura.append({
                        "nivel": NIVEL_ARTICULO,
                        "titulo": f"Art. {articulo}" + (f". {resto}" if resto else ""),
                        "pagina": pag,
                    })
            if not buffer:
                pag_inicio = pag
            buffer.append(linea)
            if sum(len(x) for x in buffer) >= TAM_FRAGMENTO and linea.endswith((".", ":", ";")):
                volcar()
    volcar()
    return estructura, fragmentos


# ------------------------------------------------------------------- indexación
def indexar(docs: Path | None = None, indice: Path | None = None, forzar: bool = False) -> dict:
    docs = (docs or c.DOCS).resolve()
    indice = (indice or c.INDICE).resolve()
    (indice / "documentos").mkdir(parents=True, exist_ok=True)
    (indice / "texto").mkdir(parents=True, exist_ok=True)
    ruta_manifiesto = indice / "manifiesto.json"
    manifiesto = json.loads(ruta_manifiesto.read_text("utf-8")) if ruta_manifiesto.exists() else {}

    resumen = {"nuevos": 0, "sin_cambios": 0, "errores": 0, "eliminados": 0, "detalle": []}
    vistos = set()
    for p in c.documentos(docs):
        rel = p.relative_to(docs)
        clave = rel.as_posix()
        vistos.add(clave)
        if p.stat().st_size > c.TAM_MAX_BYTES:
            print(f"  ⚠ {clave}: supera {c.TAM_MAX_BYTES // 2**20} MB, se omite.")
            resumen["errores"] += 1
            continue
        huella = c.sha256(p)
        if not forzar and manifiesto.get(clave, {}).get("sha256") == huella:
            resumen["sin_cambios"] += 1
            continue
        try:
            paginas = extraer(p)
        except Exception as e:  # noqa: BLE001 — un archivo defectuoso no detiene el resto
            print(f"  ✗ {clave}: no se pudo leer ({type(e).__name__}: {e})")
            resumen["errores"] += 1
            continue
        texto_total = "\n".join(t for _, t in paginas)
        estructura, fragmentos = analizar(paginas)
        doc_id = c.slug(rel.with_suffix("").as_posix()) + "-" + huella[:8]
        materia = c.detectar_materia(rel, texto_total)
        aviso = None
        if p.suffix.lower() == ".pdf" and len(texto_total.strip()) < 50 * max(1, len(paginas)):
            aviso = "Poco o ningún texto extraíble: ¿PDF escaneado? (OCR no incluido)"
        registro = {
            "id": doc_id, "ruta": clave, "nombre": p.stem, "formato": p.suffix.lower().lstrip("."),
            "materia": materia, "sha256": huella, "paginas": len(paginas) if p.suffix.lower() == ".pdf" else None,
            "caracteres": len(texto_total), "aviso": aviso,
            "estructura": estructura, "fragmentos": fragmentos,
        }
        anterior = manifiesto.get(clave, {}).get("id")
        if anterior and anterior != doc_id:
            for viejo in (indice / "documentos" / f"{anterior}.json", indice / "texto" / f"{anterior}.txt"):
                viejo.unlink(missing_ok=True)
        (indice / "documentos" / f"{doc_id}.json").write_text(
            json.dumps(registro, ensure_ascii=False, indent=1), encoding="utf-8")
        volcado = "\n\n".join(
            (f"[[página {n}]]\n" if n else "") + t for n, t in paginas)
        (indice / "texto" / f"{doc_id}.txt").write_text(volcado, encoding="utf-8")
        manifiesto[clave] = {"sha256": huella, "id": doc_id}
        resumen["nuevos"] += 1
        resumen["detalle"].append((clave, materia, len(estructura), len(fragmentos), aviso))

    for clave in list(manifiesto):
        if clave not in vistos:
            doc_id = manifiesto.pop(clave)["id"]
            (indice / "documentos" / f"{doc_id}.json").unlink(missing_ok=True)
            (indice / "texto" / f"{doc_id}.txt").unlink(missing_ok=True)
            resumen["eliminados"] += 1

    ruta_manifiesto.write_text(json.dumps(manifiesto, ensure_ascii=False, indent=1), encoding="utf-8")
    return resumen


def main() -> int:
    c.bloquear_red()
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--forzar", action="store_true", help="reindexar todos los documentos")
    args = ap.parse_args()

    if not c.DOCS.exists():
        print("No existe la carpeta docs/."); return 1
    r = indexar(forzar=args.forzar)
    for ruta, materia, n_est, n_frag, aviso in r["detalle"]:
        print(f"  ✓ {ruta}  [{materia}]  {n_est} epígrafes/artículos · {n_frag} fragmentos")
        if aviso:
            print(f"    ⚠ {aviso}")
    print(f"\nIndexados: {r['nuevos']} · sin cambios: {r['sin_cambios']} · "
          f"eliminados: {r['eliminados']} · errores: {r['errores']}")
    total = c.cargar_indice()
    if total:
        por_materia: dict[str, int] = {}
        for d in total:
            por_materia[d["materia"]] = por_materia.get(d["materia"], 0) + 1
        print("Corpus: " + ", ".join(f"{k}: {v}" for k, v in sorted(por_materia.items())))
    return 0


if __name__ == "__main__":
    sys.exit(main())
