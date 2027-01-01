---
name: gesture-prints
description: Turn a series of photographs, book covers or posters into a pointer trail with a fixed impression distance and a fading tail. Includes touch, keyboard and reduced-motion behavior.
---

# Draw with a sequence of covers

## Prepare an edition

Look at the visitor's first encounter. Which image should be fully visible, what subjects survive as narrow slivers, and what should the trail reveal as it turns? Build the sequence from the answers. Put the best full-bleed composition at index `(count − 1) modulo covers.length`. A color change or a strong typographic shape every two or three covers makes their order legible. Reserve the busiest image for a large exposed area. An impact color near the head will hold attention while low contrast images dissolve at the tail.

For existing artwork use the photo layout and keep lettering in its original proportions. For raw photographs, derive a family of covers. A clear sky permits a short upper title. Low-key photography can support a light lower title. A paper margin can hold two tight lines of grotesque text. A single initial and an inset crop work on one occasional cover when the subject has a recognizable name. Size type against its own sheet. Keep titles literal and attach useful alt descriptions.

## Compose an intentional resting state

Start with ten unrotated portrait prints. A width near 0.24 of the shorter available dimension and an aspect of 0.70 leave space for a readable arc. Lay their centers on a portion of an ellipse. For item i of n, use `θ = tilt + arc × (n − 1 − i) / max(1,n − 1)` and convert degrees to radians. Add `rx cos θ` and `ry sin θ` to a center slightly above the midline. Start with a sweep of 185° ending at −19°. The sheets stay upright as the path curves. Cap each radius against the room left after placing a whole cover. Check the first and last edges on a phone.

Opacity comes from rank in the stack. Across the oldest 30% of the sequence, ease from 0.05 to 1 using `u²(3−2u)`. A fraction of a pixel of defocus can soften the oldest edge. The newest cover always remains sharp and opaque. Keep the final gesture visible on rest.

## Implement sampling by distance

Measure pointer coordinates relative to the stage's bounding box and convert them to the layout's pixel scale. Keep one mutable front print and a queue of earlier prints. Draw a new impression for every 0.45–0.55 print widths of travel. Move the front continuously even when sampling has yet to reach that interval.

1. For each segment of length L, take the distance remaining from the preceding segment into account. If r is distance already carried and d is pitch, the number of stops is `floor((r + L)/d)`.
2. Place stop k at interpolation fraction `(k × d − r)/L`, starting at k = 1. Freeze the leading cover there, cycle the next asset onto the front and preserve `(r + L) modulo d`. This maintains spacing across corners and different input rates.
3. Reuse the oldest layer, append it last for correct overlap and cancel its previous animation before use. Bound work for a large jump by the number of visible prints. Treat pointer re-entry as a new stroke to avoid a stray path across the canvas.
4. Ease only a newly stamped face from roughly 90% to its full size over 160–210ms. Bind the actual center directly to the pointer. On resize regenerate the untouched arc or remap every user-placed center by the size ratios.

Capture the active touch or pen until release or cancellation. Use a single keyboard stop. Arrows place the next print one interval from the head, Space or Enter continues through the series, and Home restores the arc. Announce intentional steps in a polite live region. With reduced motion leave the arc intact, disable continuous pointer stamping and support discrete taps and keys without tweening. Remove animations, capture handlers and the observer when the instance closes.

## Recast it

For a dance company, alternate rehearsal details with darker performance stills and two supplied season posters. Use a pale warm stage, 0.75 aspect, eight visible prints, 0.56 spacing and a 145° opening sweep. Set the last visible image to a full figure isolated in stage light. Align the poster words with the outward-facing side of each turn and test with the company’s real typeface.

Compare a slow stroke and a fast stroke of equal length. Both should reveal the same number of covers apart from rounding at the ends. Reverse direction quickly, leave and re-enter, use a short tap, resize mid-stroke and test with one image. The queue stays bounded and the foremost title remains readable.

## Observation

[Premotio](https://premotio.com/) · [Awwwards](https://www.awwwards.com/sites/premotio) (Site of the Day · Dec 7, 2026), observed December 28, 2026. Premotio's Trails preview shows overlapping upright covers and a translucent tail. The architecture series, distance sampler, initial ellipse and reduced-motion controls are the implementation here.
