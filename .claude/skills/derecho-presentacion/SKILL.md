---
name: derecho-presentacion
description: Crea presentaciones PowerPoint (.pptx) para exposiciones de clase y defensas de casos jurídicos de Derecho Mercantil y Derecho Internacional, a partir de los documentos de docs/ y con notas del orador. Úsala cuando el usuario pida diapositivas, una presentación, una exposición oral o la defensa de un caso.
---

# Presentaciones jurídicas

## Flujo
1. Pregunta solo lo imprescindible si no consta: duración (≈1 diapositiva por minuto) y tipo
   (exposición de tema o defensa de caso). Si no lo dice, asume 10 minutos.
2. Recupera el contenido con `scripts/buscar.py` / `scripts/esquema.py`.
3. Escribe el guion en `output/presentaciones/<tema>.md`. Formato:
   `.venv/bin/python -I scripts/presentacion.py --plantilla`
4. Genera: `.venv/bin/python -I scripts/presentacion.py output/presentaciones/<tema>.md`
   y corrige los avisos de «demasiado texto» que imprima.
5. Para un diseño más elaborado puedes usar además la skill oficial `pptx` (anthropic-skills:pptx).

## Estructuras recomendadas
- **Exposición de tema:** portada → índice → [sección] marco normativo → conceptos clave →
  régimen jurídico (tabla comparativa si hay figuras afines) → cuestiones problemáticas /
  jurisprudencia → conclusiones → fuentes.
- **Defensa de caso:** portada → hechos → cuestiones jurídicas → [sección] por cada cuestión:
  norma, argumentos, contraargumentos y réplica → petición / conclusión → fuentes.

## Reglas de contenido
- Máx. 6 viñetas por diapositiva y ~12 palabras por viñeta; el desarrollo va en `> Notas:`.
- Cita la norma en la propia diapositiva (p. ej. «art. 241 LSC»).
- Última diapositiva: fuentes de docs/ utilizadas.
