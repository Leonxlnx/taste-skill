---
name: suspended-wire
description: "Build a responsive brand background with an editable metal wire, drifting dust and a clear area for live text."
---

# Suspended wire

## Use the working template

A bent metal filament passes through pockets of drifting dust. A moving viewpoint separates the near and far turns. Dense tufts frame a clear area for page content.

Drag the wire or use the arrow keys to change the view. Tap to pause or continue travel. Space does the same from the keyboard. Escape restores the original view.

Use this surface behind your own content. For a still, set speed to zero if available. The included studio can export a PNG at a chosen size.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Choose a side for the page copy. Auto clears the left in a wide frame and the top in a narrow one. Full makes the entire frame available.
- Set the path with points in the remaining space. X and Y run from 0 to 1. A positive Z brings a turn toward the viewer. Place the ends just outside the image for a continuous strand.
- Increase density for more dust or change the seed to regroup it. Set speed to zero to hold the chosen view for export.

## What to preserve

The observed strand bends into a tighter loop as it recedes. Clumps of fine grains frame an opening in the scene. Keep a clear space for reading, sparse areas between the clumps and a convincing change in thickness wherever the line crosses itself.

## Implementation

Give the parent a defined width and height. Place the live heading and links in a separate layer above the canvas. Use the same container aspect ratio to position that layer. In `Auto`, a frame wider than 1.28 times its height clears the left side. Every other frame clears the top.

Construct a rounded spline in three dimensions. Rotate the viewpoint before projecting each turn. Depth controls which strand is visible where the curve crosses. Limit the width of the narrowest reflection to keep it continuous in small previews.

Cache the seeded dust on a near and a far plane. Each cluster has a textured interior, curved fibers and scattered tips. Move the planes slightly apart as the view turns. Apply the clear area last so the dust and wire cannot pass in front of the copy. Release the canvas layers, observers and input handlers when removing the background.

## Brand and content controls

- Pick `copySpace` first. `reserve` sets the fraction of the frame taken from that edge. `copySpan` sets the centered length along that edge. At the defaults, left copy gets 30.5% of the width and the middle 68% of the height. Top copy gets the middle 68% of the width and the first 30.5% of the height. Set `copySpan` to 1 to clear the whole edge. `Full` disables the opening.
- Edit `points` in order, using 2 to 64 objects with numeric `x`, `y` and `z`. The usual range for each of the first two coordinates is 0 through 1 within the artwork. Use values as far as −1 or 2 to take the ends out of frame. Right copy mirrors X and bottom copy mirrors Y. Positive Z brings the wire forward. Use −1 to 1 for Z and adjust `depth` for the whole curve.
- Shape a recognizable loop with four to six points. Cross it with the returning strand at a different Z. The smoothed curve runs near the points. Leave extra room between tight turns. Set `angle` in degrees, then tune `scale`, `weight` and the starting `view`.
- Choose five six-digit hex colors. Use `paper` behind the text, `wire` and `gleam` for the metal, and `dust` and `tips` for the two parts of the clusters. Give the wire stronger contrast than the dust. Check foreground text against the paper.
- Use `clouds` for the number of pockets, `density` for their actual particle population and `grainSize` for the size of the tips. Zero clouds or zero density isolates the wire. Save `seed` with the design so its texture repeats at the same size.
- Set `reverse` to change the travel direction. Touchscreens with a coarse primary pointer start still. Reduced motion keeps the scene still and applies manual view changes immediately. Home and End reach the limits of the view. Studio retains a manual turn in the export. Listen for `wirechange` to store the same view, motion speed and pose on your own page. With speed at zero, pose holds the lighting still.
- Update `label` to describe a new design. For a purely decorative background use an empty label, `interactive` set to false and `speed` set to zero. This removes its tab stop and allows the page to own all interaction.

## Example adaptation

For a lighting portfolio, let a copper wire double back across dark green dust. Keep a project name in the left opening. For a narrow cover, move the name above the loop and widen `copySpan` to 0.86. For a ceramics collection, try ivory paper, russet wire, orange reflections and one broad loop.

## Acceptance check

Check both directions at the closest crossing, then pause and turn with the keyboard. Try a short touch drag and vertical page scrolling. Inspect the wire at 320 pixels wide and verify the copy stays in the opening as the container changes shape. Confirm a repeat export at the same size keeps the chosen view, seed and colors.

## Reference

[SOLK](https://solk.com/) · [Awwwards](https://www.awwwards.com/sites/solk) · [Recording](https://www.awwwards.com/inspiration/mold-tunnel-zoom-solk) · Site of the Day · Jun 13, 2025

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.

## Worked variations

Use these recipes with your own material. The export includes one working example. Edit example.ts for React or example.json for HTML. Read the local types for units and limits.

### Terra rosa

Terracotta dust collects near a russet wire. One side stays clear for copy.

On a light page set the wire darker than its surroundings. Keep gleam closer to the paper so the turns look rounded.

Adjust each point’s depth at a crossing. Check the quiet area after narrowing the host.

### Lagoon

A silver line doubles back in a long loop against a dark background.

Edit the points to change the bend while keeping a portion beyond each edge. Use horizontal drag to find a view.

Pause for a fixed composition. Use the resulting pose and view when exporting a still page.
