# Overtone

An interactive Mona Sans specimen for React 19. Mount `<Typeset />` with `InkPress.woff2` beside `typeset.css`. The `--scene typeset` export places Mona Sans and its `OFL.txt` there for you. Keep the license with the font. The controls inherit an ordinary sans face if Instrument Sans is unavailable.

Drag the poster horizontally to scrub the loop or vertically to shift its weight range. Double-click or choose **Edit text** to set a word of up to 16 characters. Drag the letter samples up or down to edit individual weights. Select the weight number to set the nearest point exactly.

**Play** previews the loop. The menus set duration, weight curve and the phase between letters. **Reset motion** keeps your text. **Save PNG** downloads the current artwork at 3,600 pixels on its longer edge.

Focus the poster and use the arrow keys to scrub or change weights. Space toggles playback and Enter opens text editing. Focus any sample to change it with the arrow keys. Shift increases the step. Escape cancels text editing.

Optional props include `initialText`, `initialWeights` (eight numbers from 200 to 900), `initialDuration` (2, 4, 6 or 8 seconds), `initialPhase` (Stagger, Unison, Reverse or Alternate) and `className`. Playback starts paused, suspends offscreen and resumes at its previous position. Reduced motion skips the initial reveal.
