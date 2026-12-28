# Draw a reaction

Show where a choice went. A figure could pass it into a saved list. Skip the figure if the object can do this alone.

Run in the project with Node 22+. Replace `<skill>` with the installed path.

```sh
node "<skill>/scripts/mascot.mjs"
node "<skill>/scripts/mascot.mjs" --from shell,mole --seed 91
node "<skill>/scripts/mascot.mjs" --drawing art.json --rive
```

Under `.taste-skill/mascot/` try `example.html`. In `index.html`, edit colors, pick a pose, drag parts and change frame numbers. Preview on the page color. Exports stay transparent. Save Drawing JSON before closing.

## Make your own

Edit `drawing.json` or start with a hinged lid in `art.json`.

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

Draw back to front in one viewBox. Measure right and down from the original top left, even for nested pivots.

- ID of 2–40 lowercase letters, digits or hyphens, letter first. Short name. Sides of 64–2048 units, long side at most three times the short. Use 2–12 six-digit hex colors indexed from 0.
- One absolute contour per path. Start with M. Repeat L, C or Q for each segment. Optional final Z. Outline with `"stroke": 0, "width": 3`. Add `"fill": null` for line only. Ellipses need fill, center and radii.
- A joint groups parts at a pivot. Unique key of 2–32 letters or digits, lowercase letter first. Tracks set travel (x, y), clockwise degrees (r), scale (sx, sy) and opacity (alpha) relative to the drawing.
- Rest, notice, contact, lift, settle, hold. Use six values per track or five for default rest (0 travel and turn, 1 opacity and scale). Optional frames increase from 0 to at most 180 at 60 fps.
- UTF-8 under 96 KiB. Up to 240 items, 40 joints and eight levels. Use your own or licensed art. Keep it in frame throughout.

## Connect it

Inline `character.svg` and link `character.js`. See `use.txt` for manual control and optional GSAP. Trigger hold only after success. Try failure, quick reversals, keyboard, reduced motion and JS off. Keep the action usable.

`--rive` writes editable source to `rive/`. No CLI or account needed. The Reaction state machine reads three booleans in Control. The pointer sets `near` and `down`. Your app sets `selected`. For click toggling in a prototype use `--rive --tap`. The editor exports both. Handle keys and reduced motion in the host or use the matching still. To verify locally run `rive ./rive --verify` with the [Rive CLI](https://rive.app/docs/cli/getting-started) in the generated folder. Compile .riv separately.
