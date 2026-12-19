# Draw a reaction

Choose a task that changes something on the page. A figure can uncover the selected detail or carry it into a saved list. Skip the figure when a direct change on the object would be clearer.

Run from the project directory with Node 22 or later. Substitute the installed skill path for `<skill>`.

```sh
node "<skill>/scripts/mascot.mjs"
node "<skill>/scripts/mascot.mjs" --from shell,mole --seed 91
node "<skill>/scripts/mascot.mjs" --drawing art.json --rive
```

Open the new folder in `.taste-skill/mascot/`. Try the action in `example.html`. Edit the colors, choose a pose and drag a part in `index.html`. Change its frame number to adjust timing. Use the background color to test the drawing on your page color. It stays transparent in exports. Save Drawing JSON to keep changes before closing the editor.

## Make your own

Start with a small drawing in `art.json` or change the paths in a generated `drawing.json`. Here a lid flips open around the hinge near its left end.

```json
{
  "id": "tin-1",
  "name": "Tea tin",
  "width": 220,
  "height": 220,
  "colors": ["#1a302c", "#e6593d", "#ffeeaa"],
  "frames": [0, 7, 12, 24, 31, 39],
  "parts": [
    {"fill": 1, "d": "M66 144 L172 144 L172 197 Q119 211 66 197 Z"},
    {"fill": 2, "x": 119, "y": 172, "rx": 17, "ry": 17},
    {
      "key": "lid", "x": 65, "y": 144,
      "tracks": {"r": [-4, 1, -89, -75, -78]},
      "parts": [{"fill": 0, "d": "M60 129 L178 129 L178 145 L60 145 Z"}]
    }
  ]
}
```

Draw from back to front in a single viewBox. Coordinates start at the upper left and increase right and down. All pivots use the original drawing coordinates, even inside another joint.

- Choose a lowercase ID starting with a letter, 2–40 letters, digits or hyphens. Give it a short name. Use 64–2048 units per side, up to 3 to 1. Use 2–12 six-digit hex colors. Inks start at index 0.
- A path begins with M and uses an explicit L, C or Q for every segment. Use one contour, absolute coordinates and an optional final Z. Add `"stroke": 0, "width": 3` for an outline or use `"fill": null` with that stroke for a line. An ellipse uses a fill, center and two radii.
- A joint groups parts around a pivot. Give it a unique key of 2–32 letters or digits starting with a lowercase letter. Each track sets one change from the original drawing. Use x and y for travel, r for clockwise degrees, sx and sy for scale and alpha for opacity.
- Six poses run from rest through notice, contact, lift and settle to hold. A five-number track assumes the normal resting value of 0 for travel and turn, 1 for opacity and scale. Give six numbers to set the resting pose too. Optional frame numbers increase from 0 to at most 180 at 60 frames per second.
- Keep the UTF-8 file under 96 KiB with up to 240 items, 40 joints and eight levels. Use only your own or licensed art. Keep the whole movement inside the frame.

## Connect it

Use `character.svg` inline with `character.js`. Follow `use.txt` for the generated function, manual control and optional GSAP. Trigger the hold only when the host confirms the change. Check failed actions, quick reversals, keyboard input and reduced motion. Keep the real action usable with JavaScript off wherever possible.

`--rive` adds editable Rive source under `rive/`. The Reaction state machine reads three booleans in Control. Pointer events set `near` and `down`. Your app sets `selected`. For a self-contained prototype use `--rive --tap` so clicking toggles it. The editor exports both variants. In a Rive host, handle reduced motion and keyboard state in your app or show the corresponding still SVG. To check the project with a local [Rive CLI](https://rive.app/docs/cli/getting-started), run `rive ./rive --verify` from the generated folder. Exporting source requires no CLI or account. Shipping a compiled .riv is a separate step.
