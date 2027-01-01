---
name: a-series-of-miniature-shortcut-diagrams
description: "Build an independent artwork using a series of miniature shortcut diagrams. Define the relevant physical layout as rows of keys with widths measured in common units."
---

# A series of miniature shortcut diagrams

## Use the working template

Three oblique keyboard drawings explain reverse, pause and forward shuttle controls. Sloped key skirts, inked contours and raised transport symbols distinguish the operations without external captions.

Point to a diagram or select it with the arrow keys to depress its highlighted key. Change each command, keyboard row, legend, symbol and cap profile.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Enter each row as a space-separated list of legends. Add a slash followed by a width in key units for wider modifiers. The action key must match a legend.
- Use reverse, pause, forward, play, stop, record or a transparent custom symbol. Match the names to the commands of the target application.
- A single item has no inner focus stop and can illustrate a regular HTML command button. Send shortcut:press on the surface with detail { pressed: true } on activation and false on release. Null restores the resting preview. The larger selector still accepts arrow keys.

## What to preserve

Three small drawings use the same oblique crop of pale keys. Vivid yellow marks describe a different operation on each board. A second row uses the same scale for a symbol, a cluster of round caps and a single accent key.

## Implementation

Define the relevant physical layout as rows of keys with widths measured in common units. Keep the cap profile, offset shadow and projection identical across examples. Build a small grammar for emphasizing a source, a destination, simultaneous presses and a sequence. Generate routing marks in the plane of the key tops, then add a slight lift for any icon standing above them. Render one picture per real command, with matching text alternatives.

## Brand and content controls

Accept localized legends, row definitions, corner radii, shortcut sequences, icons, projection, surface shades, accent ink, crop and optional focus playback.

Build a repeatable construction for a family of related objects. Leave the shapes, source images and palette replaceable. Test a second subject using the same material and lighting rules.

## Example adaptation

Illustrate trim, slip and ripple operations for a film editor with the target workstation’s actual key layout.

## Acceptance check

Verify every command with the source product. Compare the thumbnails in grayscale and keep route endpoints visible even on unusually wide keys.

## Reference

[Wooting](https://wooting.io/wooting-80he)

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.

## Worked variations

Use these recipes with your own material. The export includes one working example. Edit example.ts for React or example.json for HTML. Read the local types for units and limits.

### Takt · Wiedergabe

A raised transport icon sits on the letter it controls. Three independent drawings serve as the browser player.

Supply the actual rows, a focal key and a symbol for each action. Send shortcut:press from the real keyboard or an accessible button.

An isolated key diagram can perform the command it describes.
