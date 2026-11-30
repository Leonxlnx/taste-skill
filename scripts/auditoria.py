#!/usr/bin/env python3
"""Auditoría de seguridad del sistema de estudio (solo lectura, sin red).

Comprueba:
  1. Que los scripts propios no importan módulos de red ni ejecutan comandos/código dinámico.
  2. Que .gitignore protege docs/, output/, .indice/ y los entornos virtuales
     (el repositorio es PÚBLICO: tus apuntes no deben subirse).
  3. Que git no rastrea ningún archivo privado de docs/ u output/.
  4. Que requirements.txt fija versiones exactas y coinciden con las instaladas.
  5. Que no hay secretos (claves API, claves privadas, tokens) en el proyecto.
  6. Que las skills instaladas en .claude/skills son exactamente las revisadas
     (huella SHA-256 registrada en seguridad/skills_aprobadas.json).

Uso:
    .venv/bin/python -I scripts/auditoria.py
    .venv/bin/python -I scripts/auditoria.py --registrar-skill NOMBRE --origen "repo@commit"
"""
from __future__ import annotations

import argparse
import ast
import hashlib
import json
import re
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import _comun as c  # noqa: E402

MODULOS_PROHIBIDOS = {"urllib", "http", "requests", "httpx", "aiohttp", "ftplib", "smtplib",
                      "telnetlib", "subprocess", "pickle", "marshal", "ctypes", "webbrowser",
                      "xmlrpc", "socketserver", "asyncio"}
FUNCIONES_PROHIBIDAS = {"eval", "exec", "compile", "__import__"}  # llamadas directas
METODOS_PROHIBIDOS = {"system", "popen", "spawnl", "spawnv", "execv", "execve", "execl",
                      "startfile", "fork"}  # p. ej. os.system()
EXCEPCION_SOCKET = {"_comun.py"}  # solo para bloquear la red

PATRONES_SECRETOS = {
    "Clave API de Anthropic": r"sk-ant-[A-Za-z0-9_\-]{20,}",
    "Clave API genérica (sk-)": r"\bsk-[A-Za-z0-9]{32,}",
    "Token de GitHub": r"\bgh[pousr]_[A-Za-z0-9]{30,}",
    "Clave de AWS": r"\bAKIA[0-9A-Z]{16}\b",
    "Clave privada": r"-----BEGIN [A-Z ]*PRIVATE KEY-----",
    "Token de Slack": r"\bxox[baprs]-[A-Za-z0-9-]{10,}",
}
IGNORADOS_GITIGNORE = ["/docs/**", "/output/**", "/.indice/", "/.venv/", ".env"]
MANIFIESTO_SKILLS = c.RAIZ / "seguridad" / "skills_aprobadas.json"


def huella_carpeta(carpeta: Path) -> str:
    h = hashlib.sha256()
    for p in sorted(x for x in carpeta.rglob("*") if x.is_file()):
        h.update(p.relative_to(carpeta).as_posix().encode() + b"\0")
        h.update(hashlib.sha256(p.read_bytes()).digest())
    return h.hexdigest()


def revisar_scripts() -> list[str]:
    fallos = []
    for p in sorted((c.RAIZ / "scripts").rglob("*.py")):
        arbol = ast.parse(p.read_text(encoding="utf-8"), filename=str(p))
        rel = p.relative_to(c.RAIZ)
        for nodo in ast.walk(arbol):
            modulos = []
            if isinstance(nodo, ast.Import):
                modulos = [a.name.split(".")[0] for a in nodo.names]
            elif isinstance(nodo, ast.ImportFrom) and nodo.module:
                modulos = [nodo.module.split(".")[0]]
            for m in modulos:
                if m in MODULOS_PROHIBIDOS or (m == "socket" and p.name not in EXCEPCION_SOCKET):
                    fallos.append(f"{rel}:{nodo.lineno} importa «{m}» (red/ejecución no permitida)")
            if isinstance(nodo, ast.Call):
                f = nodo.func
                if isinstance(f, ast.Name) and f.id in FUNCIONES_PROHIBIDAS:
                    fallos.append(f"{rel}:{nodo.lineno} llama a «{f.id}()»")
                elif (isinstance(f, ast.Attribute) and f.attr in METODOS_PROHIBIDOS
                      and getattr(f.value, "id", None) in {"os", "posix", "nt"}):
                    fallos.append(f"{rel}:{nodo.lineno} llama a «os.{f.attr}()»")
    return fallos


def revisar_gitignore() -> list[str]:
    gi = c.RAIZ / ".gitignore"
    texto = gi.read_text(encoding="utf-8") if gi.exists() else ""
    return [f".gitignore no contiene «{x}»" for x in IGNORADOS_GITIGNORE if x not in texto.splitlines()]


def revisar_git() -> list[str]:
    """Lee el índice de git sin ejecutar comandos (formato DIRC v2-v4, solo rutas)."""
    indice = c.RAIZ / ".git" / "index"
    if not indice.exists():
        return []
    datos = indice.read_bytes()
    rutas = set(re.findall(rb"(?:docs|output)/[^\x00]+", datos))
    permitidos = re.compile(rb"^(docs|output)/(.*/)?(README\.md|\.gitkeep)$")
    return [f"git rastrea un archivo privado: {r.decode(errors='replace')}"
            for r in sorted(rutas) if not permitidos.match(r)]


def revisar_dependencias() -> list[str]:
    from importlib import metadata
    fallos = []
    req = c.RAIZ / "requirements.txt"
    if not req.exists():
        return ["falta requirements.txt"]
    for linea in req.read_text(encoding="utf-8").splitlines():
        linea = linea.split("#")[0].strip()
        if not linea:
            continue
        if "==" not in linea:
            fallos.append(f"requirements.txt: «{linea}» no fija una versión exacta (==)")
            continue
        nombre, version = (x.strip() for x in linea.split("==", 1))
        try:
            instalada = metadata.version(nombre)
        except metadata.PackageNotFoundError:
            fallos.append(f"{nombre} no está instalado (ejecuta scripts/preparar_entorno.sh)")
            continue
        if instalada != version:
            fallos.append(f"{nombre}: instalada {instalada}, fijada {version}")
    return fallos


def revisar_secretos() -> list[str]:
    fallos = []
    excluir = {".git", ".venv", ".venv-auditoria", "node_modules", ".indice"}
    for p in c.RAIZ.rglob("*"):
        if not p.is_file() or any(x in excluir for x in p.relative_to(c.RAIZ).parts):
            continue
        if p.suffix.lower() in {".png", ".jpg", ".webp", ".pdf", ".docx", ".pptx", ".ttf", ".gz", ".woff2"}:
            continue
        if p.name in (".env",) or p.name.startswith(".env."):
            fallos.append(f"{p.relative_to(c.RAIZ)}: archivo .env dentro del proyecto")
            continue
        try:
            texto = p.read_text(encoding="utf-8", errors="ignore")
        except OSError:
            continue
        for nombre, patron in PATRONES_SECRETOS.items():
            if re.search(patron, texto):
                fallos.append(f"{p.relative_to(c.RAIZ)}: posible {nombre}")
    return fallos


def revisar_skills() -> list[str]:
    carpeta = c.RAIZ / ".claude" / "skills"
    if not carpeta.exists():
        return []
    if not MANIFIESTO_SKILLS.exists():
        return ["falta seguridad/skills_aprobadas.json"]
    aprobadas = json.loads(MANIFIESTO_SKILLS.read_text(encoding="utf-8"))["skills"]
    fallos = []
    for d in sorted(x for x in carpeta.iterdir() if x.is_dir()):
        if d.name not in aprobadas:
            fallos.append(f"skill NO aprobada en .claude/skills: {d.name}")
        elif huella_carpeta(d) != aprobadas[d.name]["sha256"]:
            fallos.append(f"la skill «{d.name}» ha cambiado desde su revisión")
        enlaces = [x for x in d.rglob("*") if x.is_symlink()]
        if enlaces:
            fallos.append(f"la skill «{d.name}» contiene enlaces simbólicos")
    for nombre in aprobadas:
        if not (carpeta / nombre).is_dir():
            fallos.append(f"skill aprobada ausente: {nombre}")
    return fallos


def registrar_skill(nombre: str, origen: str) -> None:
    carpeta = c.RAIZ / ".claude" / "skills" / nombre
    if not carpeta.is_dir():
        raise SystemExit(f"No existe .claude/skills/{nombre}")
    datos = (json.loads(MANIFIESTO_SKILLS.read_text(encoding="utf-8"))
             if MANIFIESTO_SKILLS.exists() else {"skills": {}})
    datos["skills"][nombre] = {"origen": origen, "sha256": huella_carpeta(carpeta)}
    datos["skills"] = dict(sorted(datos["skills"].items()))
    MANIFIESTO_SKILLS.parent.mkdir(exist_ok=True)
    MANIFIESTO_SKILLS.write_text(json.dumps(datos, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    print(f"✓ Registrada {nombre} ({origen})")


def main() -> int:
    c.bloquear_red()
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--registrar-skill", metavar="NOMBRE", help="registrar la huella de una skill revisada")
    ap.add_argument("--origen", default="propia (este repositorio)")
    args = ap.parse_args()
    if args.registrar_skill:
        registrar_skill(args.registrar_skill, args.origen)
        return 0

    comprobaciones = [
        ("Scripts sin red ni ejecución de comandos", revisar_scripts),
        ("Datos privados excluidos de git (.gitignore)", revisar_gitignore),
        ("Ningún apunte rastreado por git", revisar_git),
        ("Dependencias fijadas e instaladas", revisar_dependencias),
        ("Sin secretos en el proyecto", revisar_secretos),
        ("Skills íntegras y aprobadas", revisar_skills),
    ]
    total = 0
    for titulo, funcion in comprobaciones:
        fallos = funcion()
        total += len(fallos)
        print(f"{'✓' if not fallos else '✗'} {titulo}")
        for f in fallos:
            print(f"    - {f}")
    print("\nResultado: " + ("TODO CORRECTO" if not total else f"{total} problema(s) que revisar"))
    print("Vulnerabilidades conocidas (CVE): ejecuta scripts/preparar_entorno.sh (usa pip-audit).")
    return 0 if not total else 1


if __name__ == "__main__":
    sys.exit(main())
