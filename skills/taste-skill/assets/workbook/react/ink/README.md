# Ink

Ink is a two-pass screenprint for React 19. The opening view is partway through the black return stroke. The standalone component prints the word alone. The example supplies the tiger artwork through the same renderer API available to your own designs.

Copy Ink.tsx and ink.css together. Example.tsx includes a word field and the transport controls. Register the locally licensed bold face as InkPress in your app. The component also works with Arial Black or a system sans serif. No third-party runtime is required.

    import { Ink, tigerPlate } from "./Ink";

    export default function Poster() {
      return <Ink word="ROAR" renderPlate={tigerPlate} />;
    }

## Operation

- Pull across the sheet or drag the wooden handle. Reversing the handle preserves ink already laid down. Travel all the way to the right for the first pass, then back left for the black plate.
- Print finishes a partial sheet. Print again starts both passes on fresh stock. Clear returns to a faint stencil. A new rightward pull after completion starts another sheet.
- Focus the print with Tab. Move the blade with arrow keys. Shift increases the step. Space or Enter starts or pauses printing. Home clears, End finishes and Escape pauses.
- The example displays up to 14 characters in uppercase. The component preserves prop casing. Short words with about three to six letters fit the most naturally. Unusually long strings become condensed, and a blank value restores ROAR.
- Reduced motion makes automatic printing immediate and removes handle tilt. Manual dragging is still available.

## API

Ink accepts word, renderPlate, ariaLabel, className, ref and onStatusChange. The InkHandle ref exposes print(), pause() and clear(). The status callback receives phase and running. The phase is red, black or complete. Changing the word or renderer preserves the location of the blade and the ink already applied.

## Custom artwork

Pass a stable InkPlateRenderer function to renderPlate. It runs once per plate when the design, size or font changes. Each call starts with clean white stock. Draw the underprint when ink is "red" and the full finished composite when ink is "black". Include any red areas you want to keep on the finished sheet.

The 2D context ctx is scaled to logical units from the top left. Orientation is "landscape" at 1600 × 820 or "portrait" at 1400 × 1670. Width and height are supplied directly. The renderer also receives word, color for the active ink, and colors with paper, red and black. Call drawWord() for native registered type or pass it an { x, y, width, height } box.

    import { Ink, type InkPlateRenderer } from "./Ink";

    const sunrise: InkPlateRenderer = ({ ctx, width, height, colors, drawWord }) => {
      ctx.fillStyle = colors.red;
      ctx.beginPath();
      ctx.arc(width / 2, height * 0.3, Math.min(width, height) * 0.22, 0, Math.PI * 2);
      ctx.fill();
      drawWord({ x: width * 0.06, y: height * 0.57, width: width * 0.88, height: height * 0.36 });
    };

    export default function Poster() {
      return <Ink word="RISE" renderPlate={sunrise} ariaLabel="Print RISE beneath a red sun" />;
    }

The sheet uses a landscape layout in wide containers and recomposes the illustration diagonally at 660 CSS pixels and below. A ResizeObserver updates the two cached color plates. The active canvas copies only the traversed band while a pass is underway. The longest side is capped at 2450 physical pixels. Canvas output is intended for a live preview.

## Checks

The demo root is .ink-demo. Inspect .ink-press for data-phase and data-running. Drag on .ink-sheet or .ink-tool. The canvas is .ink-paper. Use .ink-word input, .ink-clear and .ink-run for the controls.
