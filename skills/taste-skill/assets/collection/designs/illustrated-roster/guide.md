---
name: illustrated-roster
description: "Build a counted roster with selectable ink silhouettes, custom group symbols and an enlarged detail view."
---

# Illustrated roster

## Use the working template

A trail day roster draws one ink figure for each registration. Counts follow the records in each group. The chosen figure appears at full size with its name, distance and start time.

Select a figure or choose a name to find its position in the group. Use left and right to move through the records and up and down to change groups.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- The sample uses fictional registrations. Replace the three groups and their records together. Each record can use the shared group symbol or its own image.
- For a count comparison without individual names, set mode to counts and enter a whole value from 0 to 120 for each group. The detail view shows its share of the total.
- Transparent silhouettes give the clearest print. Adjust grain, dot density, dot size and shadow for the chosen artwork.

## What to preserve

The observed figures share a common scale and a few clear baselines. Their stance, wheels, canes and other props distinguish them even at a distance. A dense contour of dots and a softer patch beside each figure give the group a printed quality.

## Implementation

- Draw one figure for every entry. Start each row at the same origin. Give groups a name and a count on the same baseline as their figures. Use a single selection color for the active group and its chosen figure. Underline the figure to keep it visible without color.
- Sample the alpha channel of a transparent silhouette. Draw a slightly denser ink layer near its edges. Project a sparse, compressed shadow toward its feet. Use a fixed seed and cache the small and enlarged versions separately. Keep the accent and ink dark enough to resolve at phone sizes.
- Use a larger portrait with the selected name and one line of details beside the group, or below it in a compact frame. Offer a native picker and previous and next buttons. Move keyboard focus with the selection. Announce the name and details to assistive technology.
- Preserve the number of figures when wrapping the rows. Let long collections scroll within the list. Keep the selected figure visible when using the picker or keyboard. Release listeners and cached canvases on cleanup.

## Brand and content controls

Set title, note, plural unit, singular unit, initial selection, picker and navigation labels. Replace the fonts, paper color, ink, selection colors, texture, dot density, dot size and shadow direction. Set columns to the maximum number of marks on one line. The first selection starts at one.

Each of up to twelve groups takes a name and a source image in src. Supply transparent artwork with generous margins and clear outlines. A record’s image overrides the group image. Missing images fall back to initials. Opaque artwork works best as dark ink on a light ground. Use same-origin or CORS-enabled files.

In records mode the length of each records array determines its count. Edit name and detail for each person. In counts mode the group’s value determines the number of marks. Counts mode shows the selected group’s share and ignores the individual records. Use whole values and keep each group to 120 entries. With a zero total, omit the percentage. Keep names and details concise for small phones.

## Example adaptation

Compare plants in a garden survey. Choose counts mode, replace the silhouettes with tulips, seedlings and sunflowers and give each group its observed count. Change both unit labels and rename the picker to match the collection.

## Acceptance check

Compare the number of marks against the group values before and after a phone resize. Choose a record in the final row, switch to another group and confirm that the portrait, name and details follow the selection. Try counts without records, a group with no entries, a single record, alternate images and a long list.

## Reference

[Anthropic](https://www.anthropic.com/research)

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.
