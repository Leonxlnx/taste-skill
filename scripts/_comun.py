"""Utilidades comunes y medidas de seguridad compartidas por todos los scripts.

Principios:
  * Todo es local: `bloquear_red()` desactiva los sockets del proceso, de modo que
    ningún script (ni una biblioteca comprometida) puede enviar datos fuera.
  * Las rutas se confinan al workspace: no se lee fuera de docs/ ni se escribe
    fuera de output/ y .indice/ (se rechazan `..` y enlaces simbólicos que escapen).
  * No se leen variables de entorno ni credenciales del sistema.
"""
from __future__ import annotations

import hashlib
import json
import re
import socket
import sys
import unicodedata
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
DOCS = RAIZ / "docs"
OUTPUT = RAIZ / "output"
INDICE = RAIZ / ".indice"

EXTENSIONES = {".pdf", ".md", ".markdown", ".txt", ".docx"}
TAM_MAX_BYTES = 80 * 1024 * 1024  # 80 MB por documento
IGNORAR = {"README.md", ".gitkeep"}


class ErrorSeguridad(RuntimeError):
    """Se lanza cuando una operación violaría las reglas de aislamiento."""


# --------------------------------------------------------------------------- red
def bloquear_red() -> None:
    """Impide cualquier conexión de red desde este proceso."""

    def _bloqueado(*_a, **_k):
        raise ErrorSeguridad(
            "Acceso a red bloqueado: el sistema de estudio trabaja solo en local."
        )

    socket.socket.connect = _bloqueado  # type: ignore[method-assign]
    socket.socket.connect_ex = _bloqueado  # type: ignore[method-assign]
    socket.socket.sendto = _bloqueado  # type: ignore[method-assign]
    socket.create_connection = _bloqueado  # type: ignore[assignment]
    socket.getaddrinfo = _bloqueado  # type: ignore[assignment]

    # Los errores de seguridad se muestran como mensaje claro, sin traza técnica.
    gancho_original = sys.excepthook

    def _gancho(tipo, valor, traza):
        if issubclass(tipo, ErrorSeguridad):
            print(f"✗ Bloqueado por seguridad: {valor}", file=sys.stderr)
            return
        gancho_original(tipo, valor, traza)

    sys.excepthook = _gancho


# ------------------------------------------------------------------------- rutas
def ruta_confinada(ruta: str | Path, base: Path) -> Path:
    """Resuelve `ruta` y garantiza que queda dentro de `base`."""
    base = base.resolve()
    p = Path(ruta)
    if not p.is_absolute():
        p = RAIZ / p  # las rutas relativas se interpretan desde la raíz del proyecto
    p = p.resolve()
    if p != base and base not in p.parents:
        raise ErrorSeguridad(f"Ruta fuera del área permitida ({base.name}/): {ruta}")
    return p


def archivo_salida(subcarpeta: str, nombre: str, base: Path | None = None) -> Path:
    """Devuelve una ruta segura dentro de output/<subcarpeta>/ y crea la carpeta."""
    base = (base or OUTPUT).resolve()
    destino = ruta_confinada(base / subcarpeta / nombre, base)
    destino.parent.mkdir(parents=True, exist_ok=True)
    return destino


def documentos(docs: Path | None = None):
    """Itera los documentos admitidos dentro de docs/ (sin seguir enlaces externos)."""
    docs = (docs or DOCS).resolve()
    for p in sorted(docs.rglob("*")):
        if not p.is_file() or p.name in IGNORAR or p.name.startswith("."):
            continue
        if any(parte.startswith(".") for parte in p.relative_to(docs).parts):
            continue
        if p.suffix.lower() not in EXTENSIONES:
            continue
        try:
            ruta_confinada(p, docs)  # descarta enlaces simbólicos que apunten fuera
        except ErrorSeguridad:
            print(f"  ⚠ Ignorado (enlace fuera de docs/): {p.name}")
            continue
        yield p


def sha256(p: Path) -> str:
    h = hashlib.sha256()
    with p.open("rb") as f:
        for bloque in iter(lambda: f.read(1 << 20), b""):
            h.update(bloque)
    return h.hexdigest()


# ------------------------------------------------------------------------- texto
STOPWORDS = set(
    """a al algo ante antes como con contra cual cuando de del desde donde durante e el
    ella ellas ellos en entre era es esa ese eso esta este esto estos estas fue ha han
    hasta hay la las le les lo los mas me mi muy ni no nos o os otra otro para pero por
    que quien se sea segun ser si sin sino sobre son su sus tal tambien te tiene tienen
    todo todos tras tu un una uno unos unas y ya articulo art""".split()
)


def sin_tildes(texto: str) -> str:
    return "".join(
        c for c in unicodedata.normalize("NFD", texto) if unicodedata.category(c) != "Mn"
    )


_SUFIJOS = ("aciones", "imientos", "amente", "imiento", "idades", "aciones", "acion",
            "ciones", "mente", "idad", "cion", "ales", "es", "s")


def raiz(token: str) -> str:
    """Stemming ligero para español (suficiente para búsqueda en apuntes)."""
    for suf in _SUFIJOS:
        if token.endswith(suf) and len(token) - len(suf) >= 4:
            return token[: -len(suf)]
    return token


def tokenizar(texto: str) -> list[str]:
    texto = sin_tildes(texto.lower())
    return [raiz(t) for t in re.findall(r"[a-z0-9ñ]+", texto) if t not in STOPWORDS and len(t) > 1]


def slug(texto: str, maximo: int = 80) -> str:
    s = re.sub(r"[^a-z0-9]+", "-", sin_tildes(texto.lower())).strip("-")
    return (s or "documento")[:maximo]


# ----------------------------------------------------------------------- materia
CLAVES_MATERIA = {
    "mercantil": [
        "mercantil", "comerciante", "empresario", "codigo de comercio", "sociedad anonima",
        "sociedad limitada", "sociedades de capital", "junta general", "administradores",
        "registro mercantil", "concurso de acreedores", "concursal", "letra de cambio",
        "cheque", "pagare", "competencia desleal", "marca", "patente", "propiedad industrial",
        "contrato de seguro", "comision mercantil", "accionista", "participaciones",
        "modificaciones estructurales", "fusion", "escision",
    ],
    "internacional": [
        "derecho internacional", "tratado", "convenio", "convencion", "soberania",
        "naciones unidas", "corte internacional de justicia", "ius cogens",
        "costumbre internacional", "organizaciones internacionales", "derecho del mar",
        "ley aplicable", "competencia judicial internacional", "bruselas i", "roma i",
        "roma ii", "exequatur", "cisg", "compraventa internacional", "incoterms",
        "arbitraje internacional", "nueva york", "derecho internacional privado",
        "derecho internacional publico", "tfue", "estados parte",
    ],
}


def detectar_materia(ruta_rel: Path, texto: str) -> str:
    """Materia por carpeta (docs/mercantil, docs/internacional) o por palabras clave."""
    primera = sin_tildes(ruta_rel.parts[0].lower()) if len(ruta_rel.parts) > 1 else ""
    for materia in CLAVES_MATERIA:
        if primera.startswith(materia[:6]):
            return materia
    muestra = " " + re.sub(r"\s+", " ", sin_tildes(texto[:60000].lower())) + " "
    puntos = {
        materia: sum(len(re.findall(r"\b" + re.escape(f) + r"\b", muestra)) for f in frases)
        for materia, frases in CLAVES_MATERIA.items()
    }
    m, i = puntos["mercantil"], puntos["internacional"]
    if m == i == 0:
        return "general"
    if min(m, i) > 0.6 * max(m, i):
        return "mixta"
    return "mercantil" if m > i else "internacional"


# ------------------------------------------------------------------------ índice
def cargar_indice(indice: Path | None = None) -> list[dict]:
    carpeta = (indice or INDICE) / "documentos"
    if not carpeta.exists():
        return []
    return [json.loads(p.read_text(encoding="utf-8")) for p in sorted(carpeta.glob("*.json"))]


def elegir_documento(consulta: str, indice: Path | None = None) -> dict:
    """Selecciona un documento indexado por fragmento de su ruta o su id."""
    docs = cargar_indice(indice)
    if not docs:
        raise SystemExit("No hay documentos indexados. Ejecuta primero: scripts/ingesta.py")
    q = sin_tildes(consulta.lower())
    exactos = [d for d in docs if d["id"] == consulta or d["ruta"] == consulta]
    candidatos = exactos or [d for d in docs if q in sin_tildes(d["ruta"].lower())]
    if len(candidatos) == 1:
        return candidatos[0]
    lista = "\n".join(f"  - {d['ruta']}" for d in (candidatos or docs))
    raise SystemExit(
        ("Varios documentos coinciden" if candidatos else "Ningún documento coincide")
        + f" con «{consulta}». Opciones:\n{lista}"
    )
