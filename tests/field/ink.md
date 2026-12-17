# Two inks

When the picture is a print, let the visitor see what each choice actually does to it. A name such as “grain” can mean several different textures. Each radio button shows a crop of the same drawing with the proposed pattern. The sample comes from an area with an edge or intermediate tones. The label stays readable when two samples happen to look alike.

## References

[Le Bal on Awwwards](https://www.awwwards.com/sites/le-bal) was a starting point for the relationship between a large name and a printed object. [Dizzy Ink](https://www.risograph.co.uk/10-riso-proof-tool) shows the process by layer. The [Emily Carr University ink charts](https://palette.ecuad.ca/comdtech/risograph/colour-reference-charts/) show where inks overlap. The new implementation has its own screens, artwork input and controls. Everything runs locally.

## Color and scope

With two greyscale plates, each pixel describes how much ink to deposit. The editor uses [screen and multiply](https://www.w3.org/TR/compositing-1/#blending) for a web preview. Screen the grey mask over the ink color. Then multiply the result into the stock. For the other ink, repeat with its own mask. Keep the entire calculation inside an isolated group. This way, ink stays on the sheet.

A web preview cannot predict the physical color of a print. Printed swatches, registration and actual paper matter. For photographs where exact color is important, keep the original photograph. For an empty poster with no particular image, make the artwork before reaching for this effect.

The editable file may include a copy of the input. The web files include the visible subject, even when your layout clips it. Check the entire image before sharing. Publish either a single image, or the two layered images, markup and CSS. Omit the editor.

## Reproduce

```sh
node tests/ink.mjs --no-browser
node tests/ink.mjs
node tests/field/ink.mjs
```

The first run checks the command and coverage at fixed densities. The browser test puts four solid patches beside the flattened image. It checks both inks, each individual ink and bare stock. The opening test places the fragment in `register` with three aspect ratios at five viewport sizes. One print moves on hover and keyboard focus. A second print in a parent section must stay still. Enabling reduced motion must stop the first print too.

For a manual check, run `ink.mjs --editor`, choose one image, change the colors, choose a line pattern and show only one plate. Download the PNG. The result should contain both colors at the stated size. Open the ZIP and check `example.html` offline. Repeat with two drawings. Choosing an invalid pair must leave the previous work available.
