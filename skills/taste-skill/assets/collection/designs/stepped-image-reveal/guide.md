---
name: stepped-image-reveal
description: "Build a moving staircase mask at the edge of a product photograph. Choose a full-bleed still, a transparent layer over page content or a keyboard-accessible reveal."
---

# Stepped image reveal

## Use the working template

A staircase of horizontal bands cuts an adjustable edge into a photograph. Their spacing follows the frame. Position the boundary anywhere from a clean opening to a full image, or use the transparent version over live content.

Drag horizontally or use the arrow, Home and End keys to change the reveal. A tap opens or closes the image. Choose a fixed composition for still graphics, or let the parent drive progress.

Use this surface behind your own content. For a still, set speed to zero if available. The included studio can export a PNG at a chosen size.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Replace the foreground, choose its focal point and set the opening. The optional underlay keeps a second photograph visible through the gaps.
- Use a transparent underlay on a page. For large campaign images check the face or product at phone size and tune the steps so it stays clear.

## What to preserve

The comparison page at Tailscale sets broad steps into a field of color. Near the edge each step breaks into horizontal lines that grow progressively thinner. The effect leaves a large opening for content.

## Implementation

Use the attached renderer for a single photograph. The picture keeps one stable crop while the mask moves. The bands reveal aligned slivers of the same pixels. A small optional horizontal offset creates a split-print edge. Select an existing palette color for the empty area, supply a second registered photograph, or let the underlying web page show through.

Each column has an equal width, a staggered start and one stack of bands. Adjust their depth before increasing count. The renderer caps the number of bands when a narrow strip would fall below a pixel. At either endpoint there are no stray lines. The background layer remains visible at zero. At one the entire photograph is visible.

## Brand and content controls

Set image and label together. Use a photo with a distinct subject and room around it. Move focusX and focusY toward that subject, then increase zoom for a portrait crop. A full-size background can use backImage with its own zoom and focus. Clear backImage and enable transparent to layer the image over HTML. Keep the important text outside the path of the highest step.

The starting opening is a normalized fraction. Choose the top or bottom edge with side, and choose which end of the steps is higher with high. A negative shift reverses the print offset. If crisp alignment is important, set shift to zero.

With interactive enabled, listen on the parent for revealchange. The opening in its detail follows a drag or a key press. For a scroll sequence mount with interactive disabled and send a CustomEvent named setreveal to the mount node. Use detail with a numeric opening from zero to one. Programmatic changes do not echo the same event back. Respect a reduced motion preference before connecting an external animation.

## Example adaptation

Reveal the material detail of a new shoe under its campaign photograph. An editorial page can use just one photograph, held at a fixed opening, with a transparent edge next to the title.

## Acceptance check

Compare zero, half and full opening at 320 and 1440 pixels. Test a reversed high side and a transparent background. Drag across several columns. Confirm a fixed feature in the photograph does not slide as the mask moves. Test Home, End, Space and the arrow keys.

## Reference

[Tailscale](https://tailscale.com/compare) · [Mobbin](https://mobbin.com/sites/sections/5503fbda-5d9a-4a8e-a2b1-085f0f3d00d8)

The step and line relationship comes from the source. The photo mask and reveal controls are the adaptation. Use the project’s own or licensed media.

## Worked variations

Use these recipes with your own material. The export includes one working example. Edit example.ts for React or example.json for HTML. Read the local types for units and limits.

### From shelf to spool

A broad view of a textile workshop gives way to a close look at the thread.

Use a wide photograph as the first image and a detail of its material as the second. Fine-tune the two focal points independently.

A tap reveals the full shelf. Press Home to return to the spool close-up. The parent can supply the opening via the setreveal event.

### Landing Office · Three studies

The first picture rises in five steps. The stair edge is also the studio’s mark and the silhouette of the three linked works.

Give the first photograph one distinct slope. Keep the same focal height in the original image and the stepped component. The opening is measured from the bottom right and responds to setreveal.

Keep a complete still under the canvas. On a tall phone give each picture a separate caption and make the entire exposure its link. With reduced motion all three photographs are already open.

### Goldberg · Neue Hälfte

A stepped wipe replaces the last line of the minor canon with the opening of the French overture.

Use neighbouring systems of similar size for image and backImage. Set the direction and step count to match the staff. A host sends setreveal with opening between zero and one as the next movement enters.

A single strip turns from the end of one variation to the start of the next. Both can be played from their respective printed captions.

### Lesbar · Blickwinkel

Eine Lesekante durchläuft die echte Materialliste und ersetzt je nach Auswahl eine schiefe, unscharfe oder verschattete Ansicht durch den sauberen Druck.

Set backImage and image to a matched pair. Use backX, backY, focusX and focusY to align the relevant writing. Set slope and depth for the scan. Use interactive on its own or setreveal from a separate action.

Demonstrate the benefit of a more level camera with one list and two views.

### Dessau · Treppenauge

A stepped edge rises from the tower to the view up its stairwell.

Choose backImage for the tower and image for the inside. Set side, high, steps, bands, slope, depth, focusX, focusY, backX and backY. Drive setreveal with opening between zero and one.

Let the stair profile connect outside to inside and give the visitor a choice of both angles.
