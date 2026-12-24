# Place art in a photograph

Use the actual surface where someone will see the work. Look for an uninterrupted plane with four visible corners. Check that the perspective, light and image resolution support the close view. A print belongs behind any obstruction. If something crosses its face, mask the foreground in a separate layer or choose a clearer view.

Use cleared local images. Label proposals and credit the work. A transparent PNG of the finished design is ideal. If the surface is curved use the wrap tool or [paper](README.md) instead.

```sh
node "<skill>/scripts/decal.mjs"
node "<skill>/scripts/decal.mjs" photo.jpg artwork.png --mode ink
node "<skill>/scripts/decal.mjs" photo.jpg artwork.png --pins "81,240,648,292,644,550,88,478" --ratio 3:2 --render
```

Open the reported `index.html`. Set the corners on the original shot, clockwise from the top left. Drag the handles or move a focused one with the arrow keys. Shift moves ten pixels. If needed, enter four pairs under **Corners**. Coordinates follow the image orientation in your browser. The calculated second set fits the artwork itself. Use those with `mount.mjs` for live content.

Enter the real width and height of the surface as a ratio when known. Leave it blank for an estimate. **Size** fits the artwork to the face, preserving its proportions. **Across** and **Down** move it within the remaining space. Use stretch only when the design already matches the physical dimensions.

| Treatment | Best use |
| --- | --- |
| Flat | Cover the plane with an opaque or partially transparent print. |
| Ink | Let a light surface show through. White ink disappears. Check a dark print at full size. |
| Label | Cut around an alpha silhouette. Set the border color, turn and bend. Choose **Keep holes open** to see the photo through enclosed shapes. |

**Save PNG** writes the finished composition with transparency. **Save artwork** or **Save label PNG** gives the fitted design before projection. **React + JS** includes a static poster, the two image layers and a component with instructions in `use.md`. Only a label needs progress. Connect it to the act of placing the design. Keep the final picture for reduced motion. A static image is enough for most placements.

## Agent workflow

Use Node 22+ inside the project. With both files and Chrome or Edge, `--render` also writes the finished PNG and the contents of the React download directly. Pass `--json` to read the folder, output size and fitted corners. Each run creates a fresh directory. `--help` lists the options.

```sh
node "<skill>/scripts/decal.mjs" photo.webp emblem.png --mode label --border .08 --edge FFFFFF --tilt=-7 --direction=-25 --radius .09 --size .78 --render
```

This last command uses the middle of the photo. Measure the real corners and rerun with `--pins` before using the output. Check the full picture and a mobile crop. Leave captions, controls and essential words in accessible HTML. The bend is an approximation on the chosen plane. It does not infer a 3D scene, occlusion or lighting.

The editor accepts trusted JPEG, PNG, WebP or AVIF stills up to 12 MiB and 50 megapixels each. The photo defaults to 1920 pixels on its long side. Set `--max` between 320 and 2400 to change that limit. The prepared print is downsampled to fit its outline and alpha. Keep the editor private as it can contain your original files. The exported images are freshly encoded in the browser.
