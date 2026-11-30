---
name: derecho-caso-practico
description: Simula y resuelve casos prácticos de Derecho Mercantil y Derecho Internacional (público y privado) con método jurídico riguroso y citas a los documentos de docs/. Úsala cuando el usuario plantee un supuesto de hecho, pida resolver o inventar un caso práctico, preparar la defensa de un caso o corregir su solución.
---

# Casos prácticos

## Método de resolución (aplícalo siempre, en este orden)
1. **Hechos relevantes** — depurados y ordenados cronológicamente; señala lagunas fácticas
   y, si condicionan la solución, resuelve con hipótesis alternativas.
2. **Cuestiones jurídicas** — formuladas como preguntas concretas.
3. **Para cada cuestión:**
   - *Normativa aplicable* con cita exacta (recupérala con `scripts/buscar.py --articulo`).
   - En **Derecho Internacional Privado**, sigue el orden: (a) competencia judicial
     internacional → (b) ley aplicable → (c) reconocimiento y ejecución; y verifica el
     ámbito material, espacial y temporal de cada instrumento (Reglamento UE, convenio
     o norma interna) antes de aplicarlo.
   - En **Derecho Internacional Público**: fuentes (art. 38 Estatuto CIJ), sujetos,
     atribución de la conducta, violación de la obligación, causas de exclusión de la
     ilicitud y consecuencias / medios de solución de controversias.
   - En **Mercantil**: calificación (¿empresario?, ¿acto/contrato mercantil?, ¿tipo
     social?), régimen especial frente a general (Ccom/leyes especiales → Código Civil
     supletorio, art. 2 y 50 Ccom), y legitimación, plazos y prescripción.
   - *Subsunción*: aplica la norma a los hechos, con argumentos a favor y en contra.
   - *Jurisprudencia/doctrina*: solo la que figure en docs/ (o márcala **[VERIFICAR]**).
4. **Conclusión** — respuesta clara a cada cuestión y, si procede, estrategia procesal.

## Modos
- **Resolver** un caso del usuario → guarda en `output/casos/<caso>_solucion.md`.
- **Inventar** un caso para practicar → enunciado en `output/casos/<caso>.md`, solución aparte
  (no la muestres hasta que el usuario lo intente).
- **Corregir** la solución del usuario → valora cada cuestión (correcto / incompleto / erróneo),
  explica el porqué con cita y da una nota orientativa sobre 10.
- **Defensa oral** → prepara argumentos, contraargumentos previsibles y réplicas; si se quiere
  exponer, continúa con la skill derecho-presentacion.
