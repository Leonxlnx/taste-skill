---
name: derecho-test
description: Crea tests de opción múltiple, preguntas de desarrollo y casos prácticos de examen de Derecho Mercantil y Derecho Internacional basados en los documentos de docs/, y genera el examen y el solucionario por separado. Úsala cuando el usuario quiera practicar, autoevaluarse, un simulacro de examen o preguntas tipo test.
---

# Tests y preguntas de examen

## Flujo
1. Delimita tema y materia; si hay `docs/examenes-anteriores/`, imita su estilo y dificultad.
2. Recupera las fuentes con `scripts/buscar.py` (y `--articulo` para el texto literal).
3. Escribe el banco de preguntas en JSON en `output/tests/<tema>.json`.
   Formato de referencia: `.venv/bin/python -I scripts/examen.py --plantilla`
4. Valida y genera: `.venv/bin/python -I scripts/examen.py output/tests/<tema>.json [--docx]`
   → `<titulo>_examen.md` (sin respuestas) y `<titulo>_soluciones.md`.
5. Entrega primero solo el examen. Muestra soluciones cuando el usuario responda o las pida;
   si responde, corrige pregunta a pregunta explicando el porqué con cita.

## Calidad de las preguntas tipo test
- Una sola respuesta correcta, defendible con el texto de una fuente concreta (campo `fuente`).
- Distractores plausibles basados en confusiones reales: plazos parecidos, órganos
  competentes, mayorías, regímenes vecinos (SA/SL, Roma I/CISG, acción social/individual,
  competencia judicial/ley aplicable, tratado/costumbre).
- Evita «todas/ninguna de las anteriores», negaciones dobles y pistas de longitud.
- Mezcla niveles: memoria literal (≈30 %), comprensión (≈40 %), aplicación a supuesto (≈30 %).

## Desarrollo y casos
- Desarrollo: `puntos_clave` = lo que un corrector exigiría (concepto, regulación, doctrina, crítica).
- Caso: hechos realistas y cerrados; cuestiones concretas; `solucion` con el método de la skill
  derecho-caso-practico (cuestión → norma → subsunción → conclusión).
