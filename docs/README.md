# docs/ — tus materiales de estudio (privados)

Deposita aquí apuntes, normativa, jurisprudencia y exámenes. **Nada de esta carpeta se sube
a GitHub** (salvo este README y los `.gitkeep`): el repositorio es público y `.gitignore` lo impide.

| Carpeta | Qué poner |
|---|---|
| `mercantil/` | Código de Comercio, LSC, TRLC, Ley Cambiaria, apuntes y temas de Derecho Mercantil |
| `internacional/publico/` | Carta de la ONU, Convención de Viena de 1969, apuntes de DIPúblico |
| `internacional/privado/` | Bruselas I bis, Roma I/II, CISG, Convenio de Nueva York, apuntes de DIPrivado |
| `jurisprudencia/` | Sentencias (TS, TJUE, CIJ…) — se usarán para citar con exactitud |
| `examenes-anteriores/` | Modelos de examen para calibrar el estilo de las preguntas |

**Formatos:** PDF (con texto; los escaneados necesitan OCR previo), DOCX, Markdown y TXT.
La carpeta determina la materia; fuera de ellas se detecta por palabras clave.

Después de añadir o cambiar archivos, pide a Claude «indexa mis documentos» o ejecuta:

    .venv/bin/python -I scripts/ingesta.py

Consejo: descarga la normativa **consolidada** del BOE / EUR-Lex y anota la fecha en el nombre
del archivo (p. ej. `LSC_consolidada_2026-10.pdf`) para controlar la vigencia.
