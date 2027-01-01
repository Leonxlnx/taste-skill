---
name: bilingual-glass
description: Design an editorial translation lens for two verified versions of one short inscription. Covers independent typesetting, spherical refraction, pointer and touch input, and a complete accessible reading mode.
---

# Set two languages in one moving lens

Use this treatment when the relationship between the languages belongs to the project. A cross-border exhibition, a bilingual journal and a place with two official languages are good candidates. Establish which audiences will read the piece and obtain two reviewed texts from the brief. If only one text exists, keep the heading in that language. A translation lens cannot replace site-wide language selection or essential instructions.

## Edit for the lens

1. Align short **units of meaning** across the versions. A literal word-by-word alignment will often put a verb over the wrong noun. A useful pair is “Two shores / joined / by the sea” and “Deux rives / unies / par la mer”. Try to cover one complete translated word with the lens at rest. For another project, choose breaks with its translator.
2. Select faces for actual script coverage. Check apostrophes, accents, joined characters and numerals before measuring. Set the language of each accessible string. For right-to-left scripts, use native shaping and the correct direction in the text layer. Preserve the logical reading order.
3. Set two to four lines in a block with about 8% clear space at the edges. Offset lines by roughly −8%, +11% and −2% of the width for a slight lateral sweep. A long translated line can force a smaller offset. Try its natural line break first.
4. Measure each alphabet at 200px with its own weight and tracking. For a line offset `o`, available width is `W × (size − 2 × |o|)`. Divide by the measured width in em. For each language take the smallest result over the lines, then limit it by the available height. Recheck after the actual fonts load. Center by ink bounds, then give paired lines a common vertical pitch. Draw both versions onto transparent sheets with identical pixel dimensions.

## Make the glass legible

Keep the primary text on the darker section of the field. For a maritime palette, sweep two gently curved bands through an ink-blue ground. Progress from violet through a narrow pale aqua crest into a wider green wash. Lower the brightness under the inscription and add low-amplitude stationary grain. Slow changes in the curve phases are enough to animate the water.

Use a lens diameter near `0.32 × min(width, 2.12 × height)`. Set it over an actual translated syllable at rest. Compute radial distance in **pixels** so the lens remains circular in portrait and landscape. Outside the radius sample the original text. Inside, sample the other text and the same underlying field at slightly shifted coordinates.

For normalized radius `r`, use `z = sqrt(max(0, 1 − r²))`. Pull the sampling position toward the lens center by about `0.125 × (1.12z − 0.12)` of the displacement. This opens the lettering near the center and bends it back toward the rim. Separate red and blue alpha samples in opposite directions by at most 1–2% of the radius at the edge, with the separation tending to zero at the center. Set dispersion to zero for fine scripts. Keep the specular highlight short and directional. The curve of the light conveys the sphere.

Use two alpha textures in a fragment shader, or clip the second sheet inside a Canvas 2D circle with a small magnification. In either case discard the covered original lettering completely. Two superimposed alphabets quickly become illegible.

## Interaction and checks

- Follow mouse and pen movement with approximately 46ms damping. A touch drag should move the sphere without toggling the language on release. Keep vertical page panning available.
- Allow arrow keys to visit every line. A tap, Enter or Space expands the translation to the farthest corner. Escape restores the lens. Expose both complete strings in the document with language tags. Announce the full-translation toggle state.
- With reduced motion, freeze the field, remove cursor easing and switch languages instantly. Pause ambient work off screen. On graphics context loss, retain both scripts and the controls with a 2D clip.
- Test the start over the longest line and the shortest word, a focus rectangle in keyboard mode, portrait orientation at 390px, the four corners in full translation and a disconnected graphics context. Zoom in on the edge. There should be no primary glyph inside the lens or visible off-center double image.

For a Spanish and English night ferry programme, set **Crossing / at dusk** against **Cruce / al anochecer**. Shift the second row left to accommodate the longer Spanish phrase. Use amber and copper crests over deep navy, two sans faces, a 0.37 diameter and very little dispersion so the small letters remain crisp.

## Observation

[monopo london](https://monopo.london/) and its [Awwwards entry](https://www.awwwards.com/sites/monopo-london) (Site of the Day · Oct 29, 2021) document the reference. On December 28, 2026 the introduction showed Japanese through a moving sphere over an English statement and luminous color. The marine field, French pairing, full-language toggle and rendering method are choices for this version.

## Worked variations

Use these recipes with your own material. The export includes one working example. Edit example.ts for React or example.json for HTML. Read the local types for units and limits.

### Lesbar · Korrekturlupe

Eine Lupe legt drei mögliche Zeichenfehler in Titel, Namen und Jahreszahl offen. Die Eingabetaste zeigt die Korrekturen auch als Text.

Supply lines as text and translation, with a small offset per line. Give original and translated the same font and weight. Tune startX, startY, size, diameter and dispersion. Expose both readings as plain text in the surrounding page.

Bring a wrong digit and the correct letter into contact. Allow the same correction without pointer movement.
