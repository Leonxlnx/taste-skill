#!/usr/bin/env bash
# Prepara (o repara) el entorno aislado del sistema de estudio y lo audita.
#   - .venv/            → entorno de trabajo con SOLO las dependencias de requirements.txt
#   - .venv-auditoria/  → herramienta pip-audit (PyPA), separada para no mezclar dependencias
# No usa sudo, no instala nada global y no lee credenciales.
set -euo pipefail
cd "$(dirname "$0")/.."

echo "1/4 Entorno de trabajo (.venv)"
[ -d .venv ] || python3 -m venv .venv
.venv/bin/python -m pip install --quiet --disable-pip-version-check --require-virtualenv -r requirements.txt

echo "2/4 Herramienta de auditoría (.venv-auditoria)"
[ -d .venv-auditoria ] || python3 -m venv .venv-auditoria
.venv-auditoria/bin/python -m pip install --quiet --disable-pip-version-check --require-virtualenv "pip-audit==2.10.1"

echo "3/4 Vulnerabilidades conocidas (pip-audit)"
.venv-auditoria/bin/pip-audit --progress-spinner off -r requirements.txt

echo "4/4 Auditoría del proyecto"
.venv/bin/python -I scripts/auditoria.py
