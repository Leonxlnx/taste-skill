---
name: ink-registration
description: "Build a reversible overprint from one word, logo or photograph. Align two to five spot inks beneath one fixed grid."
---

# Ink registration

## Use the working template

Adjust the registration of several inks printed from the same artwork. Each ink can also take a separate mask. One stationary grid spans their combined shape.

Drag across the artwork to separate the plates. Tap or press Space to align or spread them. Use the arrow keys to fine-tune the offset, the number keys to isolate inks and zero to show them all.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Start with a transparent mark or a photo. Choose type for editable lettering. The automatic setting looks for a clear or plain background.
- Set each ink’s color, offset and angle. Adaptive uses smaller offsets for lettering and photographs. Set spread to zero to inspect the registered print.
- Adjust the paper, texture and grid independently. Set grid opacity to zero for a clean two- or three-color impression.

## What to preserve

The observed illustration overlaps tilted shapes in transparent colors. The intersections darken, while one upright lattice continues through every silhouette. Keep that fixed point of reference when the plates move.

## Choose the artwork

- Set `image` to your own artwork. Use a local file or a host that allows cross-origin canvas sampling. Describe the subject in `label`.
- Choose `alpha` for transparent art. For dark art on white or reversed art on black, choose `dark` or `light` and adjust `threshold`. The automatic mode samples the border. Choose a mode explicitly if the subject reaches the edge.
- Use `photo` for a continuous-tone picture. Each ink responds to the color channels it absorbs. Increase `contrast` carefully and check highlights and shadows at zero spread.
- For lettering choose `type`. Set `text` to a short word, then choose `font`, `weight` and `tracking`. Start with open counters and a substantial stroke.

## Prepare the plates

Give each entry in `inks` a `name`, six-digit `color` and `density` from zero to one. The example uses cyan, rose and sunflower. Use a complementary pair for a dark neutral overlap. A plate can also take a separate image in `src`. For pre-separated masks, use the same canvas dimensions and disable `trim` so their margins survive.

Set `x` and `y` as fractions of the plate’s width and height, and `angle` in degrees. `spread` multiplies all three values, from zero for aligned to one for maximum separation. With `adaptive` enabled the offsets shrink for type and shrink further for photographic detail. Turn it off for literal measurements. Use `rotation` for the common angle.

Draw all plates on a transparent surface with multiply blending. Clip the upright grid to the combined coverage once. Set `pitch` as a fraction of the short side. Keep `stroke` fine. Use `paper` for the stock color and `paperImage` for a scanned texture. The grain seed stays fixed during inspection.

## Connect it

Use the number keys to view individual plates in list order. Zero restores all inks. Home and End reach the registration limits. Escape restores the configured spread. Set `duration` in seconds for the alignment transition. Reduced motion applies the change immediately. Set `interactive` to false for an illustration without a tab stop.

Send `registrationset` to the mount element to position a proof from the host page. A bubbling `registrationchange` reports the target spread, plate number and name.

~~~js
root.dispatchEvent(new CustomEvent('registrationset', {
  detail: { spread: 0.24, plate: 0, animate: true }
}))
~~~

## Acceptance check

Compare a transparent mark with a short word and a photograph at 320 pixels. Inspect the counters in the aligned print. Isolate an ink and confirm the lattice stays stationary while the ink moves. Try a second palette on a different stock. This visual treatment estimates color mixing. Use a calibrated proof for production color decisions.

## Reference

[Anthropic](https://www.anthropic.com/engineering)

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.
