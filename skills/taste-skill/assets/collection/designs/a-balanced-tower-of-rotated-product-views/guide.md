---
name: a-balanced-tower-of-rotated-product-views
description: "Build an independent artwork using a balanced tower of rotated product views. Collect several views of the same product at a common scale, preferably on a turntable with fixed lighting."
---

# A balanced tower of rotated product views

## Use the working template

Three views of one compact camera form a freestanding stack. A contact solver reads the transparent cutouts and adjusts each angle to find support on the camera below.

Move horizontally or use the arrow keys to spread the stack vertically for inspection. Return to the left edge or press Escape to settle the cameras.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Supply transparent images at a common physical scale, ordered from the base upward. Each offset is measured in image widths and each angle in degrees.
- Allow enough correction for the solver to find a pair of support points. Keep the densest item at the base. The inspection control separates layers temporarily.
- For a scroll-driven stack, disable Follow and send image:seek with detail { x } where 0 is resting and 1 opens up the layers. Use Cutout for a transparent background. Send stack:print with an array of local, origin-clean HTML canvases in base-to-top order. They replace the product images and recalculate contact without an extra upload. Use null to restore the original images.
- Already showing the product? Keep each item’s source path in src and pass its decoded image as an optional imprint in the runtime settings. The entrance uses it directly. Save only the paths in the portable settings.

## What to preserve

Several black shoes form a stack on a neutral ground. Alternating upper and sole views fit together closely. A handful of yellow details remain visible in the repeated grooves and the top shoe sits in clean profile.

## Implementation

Collect several views of the same product at a common scale, preferably on a turntable with fixed lighting. Mark each outline and its stable contact points. Place the broadest piece first. Rotate subsequent pieces until two plausible contacts support them and the center of mass of the upper stack falls between those contacts. Use a dark, tight shadow at each joint. Leave internal openings clear, repeating only a few distinctive accent details. Finish with the most readable silhouette at the top.

## Brand and content controls

Provide image or model variants, physical dimensions, gravity direction, number of items, permitted angles, anchoring points, contact shading and backdrop.

Build a repeatable construction for a family of related objects. Leave the shapes, source images and palette replaceable. Test a second subject using the same material and lighting rules.

## Example adaptation

Assemble a small stack of headphones showing the band, cup fabric and bright cable entry before the full silhouette appears at the top.

## Acceptance check

Inspect the pile in silhouette. Check for floating objects, impossible intersections, rotated shadows and details repeated at identical positions.

## Reference

[Allbirds](https://www.allbirds.com/pages/materials)

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.

## Worked variations

Use these recipes with your own material. The export includes one working example. Edit example.ts for React or example.json for HTML. Read the local types for units and limits.

### Umweg · Drei Stofffarben

Land three bags on the same studio floor, with the visible label facing out.

Use transparent fronts with identical aspect ratios, consistent lighting and the real woven mark. Adjust the visible contact between the corners.

Recalculate the available room for a narrow screen. Keep the selected price, title and action outside the stack.

### mitgriff · Zimmerstapel

The printed label on each crate comes from the same drawing sent to the printer. Altering the room list prints new labels directly on the model.

Prepare a front view parallel to the label. With controls false, send stack:print with an array of matching canvas layers, bottom first. Set a generous quiet margin for the printed insert. Use image:seek for the vertical settling motion.

Use a representative non-personal label in a reusable template. Keep the static stack and the text proof accessible when animation is disabled.

### Drehwerk · Takt 68

Drei Lackierungen des gleichen Gehäuses lösen sich aus einem Stapel. Auf allen drei Tastaturen gibt die orange Eingabetaste die Orientierung.

Gib jedem freigestellten Gehäuse eine kleine Winkelabweichung. Die tatsächlichen Außenkanten bestimmen Auflage, Schatten und Abstand. Öffne den Stapel im Vorbeiscrollen.

Im Lackvergleich bleiben Kamera und Größe fest. Graphit, Ultramarin und Kreide lassen sich dort ohne weitere Animation einzeln vergleichen.
