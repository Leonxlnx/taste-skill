---
name: cascading-windows-with-an-exposed-title-on-each-layer
description: "Build an independent gallery using cascading windows with an exposed title on each layer. Calculate a frame rectangle from the cover ratio and an actual measured title height."
---

# Cascading windows with an exposed title on each layer

## Use the working template

An archive of close studies of mushrooms appears as cascading, thin-edged image documents. Faded earlier plates leave their names exposed like index tabs.

Choose the stack depth, offset, title bar height, monochrome strength, paper grain and the files themselves.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Select the exposed title of a file to bring it to the front. Each file retains its own title, body image and order.
- The depth limit is clamped at the number of files. The stack automatically reduces its footprint to fit the title bars on small screens.

## What to preserve

A grayscale graphic fills the leading window. Similar thin outlined windows recede behind it in small diagonal steps. Short individual titles remain visible on their top edges while their content is progressively obscured.

## Implementation

Calculate a frame rectangle from the cover ratio and an actual measured title height. Step back along a diagonal by at least the title height and enough horizontal distance to expose the identifying edge. Place one image or document in each frame. Keep the leading image vivid and attenuate covered frames by depth. On selection interpolate order along the diagonal, drawing outgoing and incoming pieces on distinct depth tracks.

## Brand and content controls

Allow frame titles, media, crop points, spacing, visible depth, stroke, small controls, font, shadow and selection callbacks.

Use a replaceable list of images with alt text and focal points. Make the active item reachable by touch and keyboard. Preserve its identity when the container resizes.

## Example adaptation

Present successive photographic proofs as dark contact windows, exposing the take number on every visible tab.

## Acceptance check

Check mixed titles, three and ten images and a tall front cover. Keep visible titles readable and use an accessible selectable list for covered entries.

## Reference

[Neon](https://neon.com/)

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.

## Worked variations

Use these recipes with your own material. The export includes one working example. Edit example.ts for React or example.json for HTML. Read the local types for units and limits.

### Raycast · Mac-Fenster

Layer three official Mac screenshots in named windows. Touch, arrow keys and buttons bring a live browser-size view forward for magnification.

Place unaltered app views in items. Set offset and depth to expose a different frame behind the active view. Keep the display aspect ratio close to that of the source. Supply your own screenshots for any other app.

Each window can be brought forward by touch or keyboard. The Raycast press material here identifies Raycast. Its trademarks and images remain theirs.
