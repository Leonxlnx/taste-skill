---
name: turntable-with-fixed-macro-views
description: "Build an independent gallery using turntable with fixed macro views. Prepare a matched turntable sequence using a locked focal length, pivot, exposure and ground shadow."
---

# Turntable with fixed macro views

## Use the working template

A 36-frame turntable of a vintage rangefinder, rendered with a fixed lens and lighting. Four independently cropped macro studies provide shortcuts to the physical viewpoint for each part.

Replace the ordered frame sequence and adjust camera controls. For a product teardown, choose Solo, Fill stage, Cutout and a small set of neighboring frames. Turn off Wrap and Controls, then drive image:seek from the page.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Drag the central product to inspect it. Choose a close-up to turn to its corresponding full view. The arrow keys step one frame at a time.
- Replace the ordered frame list with registered transparent views, keeping pivot, scale and ground plane consistent. Detail frame numbers start at one. Increase Speed to rotate on entry, or disable Auto for drag only.
- The sample has 36 angles at ten-degree intervals and four large close-ups. The underlying rangefinder model is from Poly Haven, credited in the download.
- Choose Solo to keep just the central object. Set Controls to off for a labelled image without gallery gestures. With Speed at zero a reading position can drive the view instead. Dispatch image:seek on the mount element with detail { x } between 0 and 1, or null to release. Cutout preserves a transparent background. At Size 0.7 a solo turn fills the available width or height.
- Use Fill stage and Solo for aligned macro frames. This preserves the frame aspect ratio in the entire stage and removes the artificial ground shadow. Use a matching container aspect ratio and Cutout for edge-to-edge transparent footage.
- Neighbors 0 preloads the sequence. A value from 1 to 10 keeps only that many images on either side of the current frame. The current frame receives priority. In reduced motion mode only requested frames load with this option.

## What to preserve

The center view moves from a large straight-on camera to an angled and then a side view. Four close-ups of individual controls remain at the sides, leaving the center open for the rotating silhouette.

## Implementation

Prepare a matched turntable sequence using a locked focal length, pivot, exposure and ground shadow. Register every view to the same axis before trimming. Compute a single bounding envelope over all angles and reserve it at the center. Give each close-up a label and orientation. Selecting a detail can bring its corresponding face forward by the shorter route. Provide horizontal drag and discrete keyboard steps with a fallback front view while frames load.

## Brand and content controls

Expose the frame series, optional model, rotation axis, angular stops, corner details, matching angles, labels, center scale, side gaps, background and motion setting.

Use a replaceable list of images with alt text and focal points. Make the active item reachable by touch and keyboard. Preserve its identity when the container resizes.

## Example adaptation

Pair a turntable of a compact letterpress with macro photographs of its rollers, grippers, chase and impression screws.

## Acceptance check

Test a seam crossing from the last frame to the first, a failed image, quick directional changes and tap navigation. Keep close-ups large enough to inspect on phones.

## Reference

[Fujifilm Instax](https://www.instax.com/mini99/en/)

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.

## Worked variations

Use these recipes with your own material. The export includes one working example. Edit example.ts for React or example.json for HTML. Read the local types for units and limits.

### Sucher · Messsucherkamera

A physical film body turns from the lens to the advance lever and back above the edge markings.

Use 36 equally spaced photographs or renders on alpha. Set solo, cutout and fillStage. Connect image:seek to the real sequence, keeping the near angle in memory as the person scrolls back.

Scroll through the barrel, the dials and the back without adding knobs for the visitor to tune.

### mitgriff · Drehansicht

Thirty-six registered views of one container rotate while adjacent macro images change. The box label corresponds to the printable insert.

Supply a transparent product every ten degrees, starting at zero and stopping before 360°. Retain camera position and exposure between all shots. Use solo and cutout for integration over a brand color.

Set controls and auto to false and send image:seek. Use a straight view that exposes the handle in the static edition. Provide actual dimensions next to the object.

### Drehwerk · Vorspann

Das Taschenradio dreht sich aus dem Profil ins Licht. Die Fahrt stammt aus der sechsten Einstellung von „Auf Empfang“. Beim Weiterscrollen rückt der Regler näher.

Alle 32 freigestellten Bilder haben denselben Ausschnitt. Die ersten 25 Belichtungen folgen unmittelbar aufeinander. Gegen Ende dreht sich das Radio langsamer. Dort reichen sieben weitere Winkel. Sende den Index über image:seek an die Einzelansicht.

Lass die erste Belichtung unter der Leinwand stehen, bis die Serie dekodiert ist. Die letzte Belichtung dient als ruhiges Titelbild bei reduzierter Bewegung.

### Takt · Enter

The camera moves around a single Enter key. The cap rises first and the switch follows, exposing the seat.

Supply a sequence in camera order. Use full-bleed framing, three neighbors on each side and a non-wrapping axis. Bind image:seek to a scroll interval.

A complete registered move shows the space between parts and keeps the mechanism legible on a phone.

### Kipp 40 · Leselicht

The same shade tilts from one stop to the other in 61 physical positions. The light crosses from the desk onto a closed book.

Lock the camera and animate just the shade and its source. Use one image per two thirds of a degree. Seek by distance through the dark spread, clamp the ends and show the last frame for reduced motion.

A fixed base and the edge of the book make the direction of the beam visible.

### Doubletake · Gehäuseansichten

Inspect four real case exposures from the same listening position. Swiping the cabinet or pressing a transport key replaces the registered image.

Set items to the four cabinet views with src and name. Use solo, cutout and fillStage, disable auto and controls, and provide a detail from the same front image. Send image:seek with x equal to the selected index divided by three. Clip incoming and outgoing views along a shared edge after the target image decodes.

Inspect all sides without moving the play key. The front restores the chosen TV picture, dial positions and speaker levels.
