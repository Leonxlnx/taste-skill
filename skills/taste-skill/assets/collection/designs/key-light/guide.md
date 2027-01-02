---
name: key-light
description: Illustrate a real keyboard shortcut with a sculpted, dimly lit key deck and a synchronized command strip. Use for feature education or onboarding in a keyboard-driven product.
---

# Keyboard lighting

## Plan the commands

Get the exact key layout, platform and command names from the product. Map every command to a stable list of physical key identifiers, a compact chord legend and a brief description. Use the same language as the product. Include single keys, a useful modifier combination, and an action near an edge. The example uses its own film editing keymap. Substitute verified bindings before shipping.

## Draw the hardware

- Use standard key widths as the coordinate system. The example spans sixteen units across five rows. Reserve 1.6 units for Tab, 1.8 for Caps and 2.25 for left Shift. Set row starts by summing previous widths. Special keys can span multiple units while the x-height stays constant.
- Start at 882 × 370. Fit a pitch with room for a narrow plate edge and one horizontal line of commands. Leave a gap of 0.089 pitches. Round corners to 0.085 pitches and give the lower bevel 0.065 pitches of depth. A tall front wall would obscure the second row in this overhead view.
- Use `#060a0c` for the dark stage, `#111a1e` for the chassis and `#232e32` for the caps. Add a hairline across the upper lip and let the number row recede with a vertical alpha gradient. Set the main legends in Inter Tight at a size about 23% of the pitch. Keep words left aligned on longer keys and center individual characters.
- Start with a mint lamp at `#b4ffe1` and an off-white legend at `#f0fff9`. Give the active key a brighter edge, a shallow travel distance and some spill onto nearby keys. Calculate distance to the edges of wide keycaps. Illumination across a two-key chord must reach both ends of the deck.
- Center the command on a separate line and dim visible neighbors. Measure real text widths after font loading. Small devices can crop the keyboard and move the active chord into view. Avoid shrinking every legend until it becomes fine noise.

## Integrate

Import `mount` from the adjoining `index.mjs`, load `style.css`, copy `example.json` and resolve its media to browser URLs. The sample camera uses [Pixelarticons](https://github.com/halfmage/pixelarticons). Supply a transparent `icon` or assign `src` to an individual cap. Use each cap's `preserveColor` for a multicolor asset. The main host needs an explicit size.

Edit `rows` as arrays of caps. `key` binds the physical key, `label` carries a visible legend, `units` sets width and `align` sets placement. A newline separates paired legends. An entry keyed `Gap` reserves space and `Icon` reads the main artwork. Match each `shortcuts[].keys` identifier exactly. `initial` is zero-based. Tune `font`, `fontWeight`, `keySize`, six-digit hex colors, `depth`, `spacing`, `radius`, `zoom`, `phoneKeys`, `glow`, `fade` and `duration` in milliseconds.

Call `const dispose = mount(host, options)` and dispose before remounting. In interactive mode use `onSelect(command, index)` for product-specific feedback. Treat these actions as a demonstration. Keep real application shortcuts under the application's own keyboard handler.

## Adapt the motion to the task

A strip of commands moves as one line. The key lights as the command changes. Keep the requested duration for the line and let the key make contact quickly. In interactive mode a tap on a key selects the single command assigned to it, or the unique chord ending on that key. A plain binding takes priority over a modified one. Modifier-only keys stay inert. Set `keyPress: false` for strip interaction alone.

For a small instrument, tool palette or set of macros, use `commandsOnKeys: true` only with one distinct cap per single-key command. Put each key name and short action on its legend, separated by a newline. Set `lamp` to the pressed surface color and `activeInk` to a contrasting hex value. The original command buttons move onto the matching keys and retain one tab stop. Any ambiguous mapping falls back to the separate strip. Keep the labels short enough for the narrowest host. The keys call `onSelect`. Connect that to a real application action or recording. Animation does not itself produce audio.

To follow an external timeline, dispatch `new CustomEvent('shortcut:seek', {detail:{index}})` on the mount node. Use an existing zero-based shortcut index. In a command pad layout, add `pressed: true` for contact, repeat with `pressed: false` for the release, then send `index: null` for a rest. Derive these changes from the audio or video position so seeking, repeated beats and pauses stay synchronized. Seeking does not call `onSelect`, so a playback head cannot write back into the score. Do not trap system shortcuts or the user's page scroll. On removal, call the returned cleanup function.

### Show a chord once

A first demonstration can teach the order of a shortcut. Set `entrance` in milliseconds and put the modifiers first in `shortcuts[initial].keys`. With `["Shift", "D"]`, Shift goes down, D follows, then D comes up before Shift. The selected keys stay lit when the gesture ends. The command name remains still. A narrow host zooms out just enough to include both ends, then returns to its normal crop when a nearer command is chosen.

The sample uses 1120 ms. Omit the option or set it to zero for a still start. The gesture waits for the keyboard to enter the viewport. It runs once in the foreground and yields immediately on focus, press, seek or reduced motion. A missing or ambiguous key, zero transition duration or inline command pad always uses the resting view. No application command fires during the demonstration.

For a hardware page, use the same timing on a model or a strip of exposures. Photograph the key in one place from released to fully pressed. Keep the plate and camera still. On each frame, measure the progress of the complete shortcut from zero to one.

```js
import { pressDepth } from "./designs/key-light/index.mjs"

function showShortcut(progress, caps) {
  caps.forEach((cap, index) => {
    const depth = pressDepth(progress, index, caps.length)
    const pose = Math.round(depth * (cap.frames - 1))
    cap.strip.style.transform = "translateY(" + (-100 * pose / cap.frames) + "%)"
  })
}
```

Each `strip` is a vertical sheet inside a clipped, single-frame window. Start only after the sheets have decoded. Under reduced motion keep the captions and resting exposures visible. The same depth can drive a stem in millimetres or a key in a product rendering.

## Verify

1. Confirm row lengths, shifted legends and chord membership in a desktop host and a 390 px container. Check a command on the leftmost and rightmost keys.
2. Tap a command, swipe along the deck, Tab into the command strip, and use Left, Right, Home or End. While focused, try a matching character and Shift combination. A bound shortcut should remain local to the group.
3. Change the typeface and translate the longest description. Verify focus rings stay visible and the active label fits. Verify reduced motion and a static `interactive: false` version.
4. Remove the component during a swipe, remount in a second container and verify each instance controls only its own lighting.

## Reference

[Linear](https://linear.app/) · Dark shortcut keyboard and command strip · [Mobbin section](https://mobbin.com/sites/sections/8b3beefe-4449-4b8c-a498-d6633521e8a8)

The selected command in the reference lines up with a lit shortcut on the keyboard. A film editing keyboard uses frosted mint legends. Tap a command, swipe along the deck or use the arrow keys to study a shortcut.

## Worked variations

Use these recipes with your own material. The export includes one working example. Edit example.ts for React or example.json for HTML. Read the local types for units and limits.

### Tally Radio

Producers can learn to cue a clip privately before it goes on air.

The center bank holds sixteen audio clips, called carts in radio. Each pad pairs a trigger key with a clip name. Amber light connects a cart to the wide Shift key for a private preview.

Replace the lower line of each cart with a short clip name. Keep the 1.49-unit pads and both 0.41-unit gaps to align the banks. Pair Shift with the same letter used to play a cart. If the letter moves beyond the second column, increase phoneKeys until both lit caps fit.

### Traverse Atlas

A split keyboard helps survey crews switch from measuring distance to measuring area.

Straight columns put the same number of keys under each hand. A surveyor can hold the wide Shift key with the left thumb and press M with the right hand. Cyan light bridges the split on the indigo case.

Keep the 1.7-unit gap between the alphabet blocks. On the thumb row, let the two inner caps extend half a unit toward the center. To replace a map tool, update its key, icon and matching shortcut together. Keep the two measurement commands adjacent so a swipe reveals the extra key.

### Tally Radio · Sendertasten

Eight keys play the sounds of the station. A tap or a matching shortcut writes a sound into the next quarter-second step.

Set commandsOnKeys to true with one command per key. Put the key name and its sound on separate lines. Use the same key identifiers as the score. Connect onSelect to the selected step and illuminate playback with shortcut:seek. The standalone preview demonstrates selection. The Tally Radio site supplies the actual notes and audio.

Record, revise and audition an original two-second station intro.

### Traverse Atlas · Kartenbefehle

Select one of seven commands on the split keyboard. The adjacent action runs the command on the current map.

Start from variation 2. Supply shortcuts using the same key names as the drawing handler. Keep Enter, the arrow keys and Home and End on the keyboard. Use fontWeight, keySize, phoneKeys, caseColor, lamp and fade to fit the desk.

Let a point be measured or edited without dragging on a small map.

### Takt · Fn

Sixty-eight keys in five staggered rows light up in pairs for music controls.

Copy the hardware key units, supply matching shortcuts and choose the light and legend colors. Trigger shortcut:seek from the same state as the audio.

The chord is visible even on first contact with the device.

### Raycast · Kürzel

Show five documented Raycast shortcuts on a German Mac layout. The board centers the chosen keys on narrow displays.

Match the key identifiers and widths in rows to the layout printed on the keyboard. In shortcuts, give each group a name, legend and list of keys. Test a chord crossing the edge of phoneKeys.

A single selected combination lights the relevant keys. In the page it also highlights one of five reusable commands.

### Grok · Mira

Four specific keys reveal the name used in the example search. The matching lines go directly to their sources.

Replace the four keys and the name together. Use the supplied row geometry for a whole keyboard, or replace it for a different locale.

To tell the story without extra controls, set interactive to false and send shortcut:seek with the key index. The resting state lights all the letters. Keep real search results as links.
