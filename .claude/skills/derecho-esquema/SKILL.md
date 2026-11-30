---
name: derecho-esquema
description: Genera esquemas jerárquicos, mapas conceptuales, resúmenes y tablas comparativas de Derecho Mercantil y Derecho Internacional a partir de los documentos de docs/. Úsala cuando el usuario pida un esquema, resumen, mapa conceptual, cuadro o tabla comparativa (p. ej. SA vs SL, Roma I vs CISG, acción social vs individual) de un tema, norma o sentencia.
---

# Esquemas, resúmenes y tablas comparativas

## Flujo
1. **Localiza las fuentes** (nunca respondas de memoria si hay material en docs/):
   - `.venv/bin/python -I scripts/buscar.py "<tema>" -n 10 [--materia mercantil|internacional]`
   - Artículo exacto: `.venv/bin/python -I scripts/buscar.py --articulo <n> --archivo <norma>`
   - Texto completo de un documento: `.indice/texto/<id>.txt`
2. **Esqueleto automático** si el documento tiene estructura (ley, código, apuntes con epígrafes):
   `.venv/bin/python -I scripts/esquema.py <parte-del-nombre> [--hasta-nivel 3]`
3. **Redacta el esquema razonado** en `output/esquemas/` (o `output/resumenes/`, `output/comparativas/`).
4. Si el usuario lo pide en Word: `.venv/bin/python -I scripts/exportar_docx.py <archivo.md>`.

## Formato del esquema
- Título · materia · fuentes usadas · fecha de la versión de la norma (si consta).
- Jerarquía numerada (I. → 1. → 1.1 → a)) con **conceptos clave en negrita**.
- Cada afirmación normativa con su cita: `(art. 236 LSC — docs/mercantil/LSC.pdf, p. 87)`.
- Al final: «Ideas clave para el examen» (5-8 viñetas) y «Errores frecuentes».
- Mapa conceptual en Mermaid (`mindmap`) cuando aporte visión de conjunto; sin paréntesis
  ni corchetes dentro de los nodos.

## Tablas comparativas
- Filas = criterios jurídicos (concepto, fuente normativa, requisitos, efectos, legitimación,
  plazos, régimen de responsabilidad, competencia, ley aplicable…); columnas = figuras comparadas.
- Una columna final «Fuente» o notas al pie con los artículos.
- Si un dato no aparece en las fuentes de docs/, márcalo como **[VERIFICAR]** en lugar de inventarlo.

## Reglas
- Distingue claramente lo que procede de los documentos del usuario y lo que es conocimiento general.
- Advierte si la norma de docs/ puede estar desactualizada (reformas posteriores a su fecha).
- Nunca inventes números de sentencia, fechas ni artículos.
