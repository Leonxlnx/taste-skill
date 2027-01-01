---
name: interface-miniatures
description: Translate several product operations into small, independently drawable interface studies with one light source. Includes rules for deriving new motifs from real controls and illustrating a change of state.
---

# Miniature interface illustrations

[Linear](https://linear.app/) presents six compact interaction studies in the [recorded features section](https://mobbin.com/sites/sections/2754727c-0d9b-426e-8f87-f3bf560afda4). A faint perimeter, small active detail and the same direction of light tie them together. The original evidence is a still. These sound editing studies, along with hover and toggle states, are independent examples. The drawings are silent.

## Identify what actually changes

Start with the customer's product, workflow notes or design file. For each feature write a verb, one persistent landmark and the property that changes. Select controls that make sense when stripped of their menu bars and text. A position change needs a fixed scale. A selection needs unselected peers. A trend needs stable axes. Discard details that explain a different action.

Sketch the silhouettes together. Use a wide track, a curve, a circular control, a dense grid, a stepped sequence and a bank of vertical controls. Avoid using the same rectangular dialog for every operation. Use the original product's actual geometry whenever it has a more recognizable silhouette. Choose a recurring source of light, a restrained accent, one caption alignment and one upper rim weight.

## Build in a shared drawing space

Use a transparent 360 × 176 design space and a canvas backing store at 1.5 to 2.5 times the rendered size. Translate to its center, apply a uniform scale, then subtract the center of the design space. Draw from geometry at each state. A single painter should work inside a panel and as a separate exported image.

- Begin with dark graphite. Mix a cool neutral line into the panel at 9 to 18 percent for axes and 20 to 34 percent for controls. Set the brightest fixed edge at the upper left. Add one dark offset underneath raised elements and a bright hairline just inside the leading edge. Keep these coordinates consistent in every scene.
- Give the changing feature most of the available contrast. Use one primary accent at 80 to 100 percent for the active pin or segment and about 10 percent for its field. Reserve a second warmer hue for peaks or another meaningful threshold.
- Keep depth local. Use a small low-opacity radial falloff under an illuminated control. Fade the entire drawing toward the bottom and outer edges with a destination-in mask. Reset compositing after each illustration so neighboring assets retain their alpha.
- Place titles and descriptions in the DOM. Align a simple identifying icon with the title baseline. Keep the second line of copy aligned to the title on wide screens. On small panels use the full width for the description.

The sample's six painters provide geometric examples.

| Operation | Stable geometry | State change |
| --- | --- | --- |
| Trim | Bars from a fixed envelope around a horizontal baseline | Move left and right handles inward and recolor only bars between them |
| Equalizer | Fixed frequency divisions and a continuous response curve | Vary the amplitude of bell-shaped regions, then resample the curve and its knots together |
| Pan | A 270-degree scale, paired meters and a single pivot | Convert the pan value to one angle and opposing meter heights |
| Pads | Repeated rounded caps on a constant pitch | Transfer illumination to a second pad and lower its cap toward its shadow |
| Timing | Rows with fixed subdivisions | Move each block toward its closest grid boundary with its duration intact |
| Mixer | Repeated channel strips | Raise a fader and the corresponding meter from the same scalar |

## Transfer the system

For a photography editor, derive a crop mask, tone curve, focus ring, contact sheet, exposure bracket and white balance sliders from the actual product. Change the sample mint to the customer's focus color. Keep the same edge treatment.

To replace the trim illustration with a crop tool, put an image in a stationary 294 × 126 rectangle at (33, 25). Take the requested crop ratio from the product. Compute `cropWidth = min(294, 126 * ratio)` and `cropHeight = cropWidth / ratio`. Animate from the original bounds to a rectangle of that size centered on the focal point and clamped inside the image. Shade only the discarded regions. Draw small corner handles on the new bounds. Recompute the guides at the thirds of the changing width and height. Never stretch the photo as the crop moves. Add the painter name to the scene type, icon renderer and scene dispatch table. Use authorized imagery and keep its credit with the implementation.

## Integrate and verify

- For one asset, set a canvas's intrinsic dimensions and call `paintMiniature(canvas, study, options, 0)`. Use progress one to render the alternate state. Set `captions` to false for an art-only group. Use `interactive: false` when another element owns the action.
- Preview a fraction of the change on hover or keyboard focus. A press commits it and a second press returns to rest. Interpolate from the displayed value if interrupted. Update accessible pressed state immediately. Reduced motion uses discrete states. Stop the animation clock when the last control settles.
- Inspect the six images without text at about 180 px wide. The operation and the accented feature should still be distinguishable. Check at 390 px with long copy and a short host. Preserve a readable size by letting the local strip scroll when necessary. Verify arrow-free keyboard navigation by tabbing to each button, then use Space or Enter. Check touch, rapid toggling, removal during playback and multiple instances with different palettes.

## Worked variations

Use these recipes with your own material. The export includes one working example. Edit example.ts for React or example.json for HTML. Read the local types for units and limits.

### News Break

Six console controls take a producer from a private preview to the live handoff.

Preview the promo in headphones with the same amber cue as Shift and S on the cart keyboard. The top row prepares clips for the bulletin. The second row brings in the news sting, ticking clock and live mic.

Keep the cart first and the live fader last. Use a short title and name one sound in each caption. Set amount to 1 on the pads for a clean switch and on the timing grid for a precise landing.

### Last Tram Projection

A night walk ends with a slide show set to sounds recorded on the tram platform.

The first two controls adjust the colors in the photographs. The next three follow the sound of the tram from the bell to the departing wheels. The final grid shows the cues that advance the slides.

Keep density at 0.66 for three RGB faders. The middle fader always rises, so describe a correction that needs more green. Choose sounds from the same location and set amount to 1 on the timing grid so the cues land on the marks.
