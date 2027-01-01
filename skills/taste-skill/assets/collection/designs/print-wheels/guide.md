---
name: print-wheels
description: Make two concentric tracks of face-on photo prints with a clear hub, controlled corner overlap, and direct counter-rotation from either ring.
---

# Print wheels

## Compose a radial edit

Use the customer's collection to choose a repeated visual motif. Cut fruit can echo the circular layout through its segments. A textile archive might alternate bolts of cloth on the outside with weave details on the inside. Find a colour or scale change to separate neighbours. Plan the seam between the final and first prints as carefully as the middle. If the work consists almost entirely of captions, decide whether turning half of them upside down serves the brief.

The open centre is part of the arrangement. Leave it empty unless the client already has a reason for placing something there. Keep the ground quiet enough to be read as the surface under the prints. Use a sampled pale neutral beneath vivid photos or dark ink beneath light-edged proofs. Skip added rims, labels and drop shadows. Select each crop before evaluating the circle, especially when starting from landscape originals.

## Solve the rings together

1. Set a target diameter of about 90% of the smaller available dimension. Use an outer radius of one in the layout calculations. Reserve `q = 0.19` for the open hub and `g = 0.036` for the gap between rings. Let `m` be inner print height relative to outer print height.
2. Outer height `hₒ = (1 − q − g)/(1 + m)`. Inner height `hᵢ = m hₒ`. The centres of those prints lie at distances `rₒ = 1 − hₒ/2` and `rᵢ = q + hᵢ/2`. Start at `m = 0.97` and compare the two tracks before changing it. Increasing one height always consumes room from the other.
3. For each radius `r` and an integer count `N`, set angle `a = 2π / N`. Choose width `w = min(height × aspect, 0.89 × 2r tan(a/2))`. The second term limits crowding at the middle of a print. Inner corners can still overlap. For individually framed originals that cannot overlap, replace `r` in that limit with `r − height/2`. For a lively tucked arrangement retain the centre-based rule and check the cut-off at the bottom of each print.
4. The far corner on the outer ring has distance `sqrt(1 + wₒ²/4)`. Divide the target radius by this number before multiplying all lengths into pixels. That maintains a constant inset even while the outer track turns. Give the smaller ring enough air if its outside corners cross the larger ring's inside edge.
5. Start with an outer count of 16 and inner count of 7. A ratio without a small common factor makes new neighbours appear over many steps. On the outer track repeat the edit in sequence if necessary. Offset the inner edit by roughly half the source list. If the final print repeats the first, choose another neighbour for that last slot.

Position each print on a centred origin, then apply `rotate(i × a) translateY(−r)`. The translated top print is upright and the bottom print is inverted. Rotate the track wrapper once to move every print on it. Keep the image itself facing the viewer and use no perspective. An offset of 7° outside and 16° inside staggers the leading pair without lining up the seams. For glossy editorial imagery, an optional very soft blur restricted to the far right can imply a lens. Disable it for artwork with fine text.

## Keep the hand connected to both tracks

Store one real-valued position `p` in units of slots. Use `outerAngle − p × aₒ` on the outer wrapper and `innerAngle + p × aᵢ` inside. Both advance by one print per keyboard step even though the angles differ. Only those two transforms need updating during a drag.

Measure the pointer relative to the hub. On press select the ring from the actual hit element or the radial midpoint of the gap. Retain the choice until release. For each move compute `atan2(y, x)`. Unwrap the difference from the previous event with `atan2(sin Δ, cos Δ)`. Subtract this change divided by the outer pitch, or add it divided by the inner pitch when dragging the inner ring. Inside a small dead zone skip angular updates to avoid a sudden half-turn across the centre. A press that starts directly over the hole can instead use horizontal displacement divided by one outer arc length.

Limit release momentum to around two positions. A tap can bring the touched print to its starting meridian by choosing the nearest equivalent revolution. Give the entire pair one keyboard stop and announce the two newly selected subjects together upon settlement. Respect native pinch zoom, limit captured circular gestures to the dial and keep the exposed margins scrollable. Reduced motion should snap directly, with no free spin. Release pointer state after cancellation and remove the observer and animation when the component unmounts.

## Recut the layout

For a tile maker's glaze archive, choose 13 exterior specimens and 6 interior close-ups. Use `hole = 0.26`, `gap = 0.05`, `innerScale = 0.8` and `aspect = 0.88`. Alternate oxide greens with warm clay and use the colour of the unglazed clay for the ground. Keep the first two close-ups in a different order from their parent pieces so similar textures do not touch in the opening view. If the supplier requires colour fidelity, remove optical blur and use original, unfiltered assets.

At 390px check the smallest wedge remains a recognisable detail. Reduce counts or use tighter subject crops if recognition fails. Turn each track across the left-hand angle discontinuity. A one-slot movement outside must send the inner wheel exactly one slot the other way. Check that the hole remains circular, outside corners never clip, the seam has no double print and the arrangement retains its place after resizing.

## One round object in focus

For plates, records or round products, use the Painted Dish Archive variation. Supply three or more local photographs, set `roundFocus` to true, `hole` to 0.5 and `gap` to 0.08. Each item occupies exactly one place. The selected print comes to the center and stays upright during a turn. In this mode the number of pictures sets the outer count and the second track is omitted.

For an off-center object, measure the original image width, the circle center from the top left and the radius in pixels. Store those four numbers in `pixelWidth`, `centerX`, `centerY` and `radius` on that image. Leave them out for centered square crops. No pre-cut assets or image service are needed. Match the specimen to a caption by listening on the mount element for `wheel:select` with `detail.index` and `detail.alt`. Use `wheel:go` with a zero-based `detail.index` for direct selection. A short arc picks the nearest appearance on wraparound.

## Origin

[Premotio's Rings study](https://premotio.com/) and its [Awwwards listing](https://www.awwwards.com/sites/premotio) (Site of the Day · Dec 7, 2026) were reviewed on December 28, 2026. Visible evidence shows concentric face-on portrait prints, different angular spacing, soft edge focus and a clear centre. The citrus edit, shared slot coordinate and linked turning behaviour are interpretations of that composition.

## Worked variations

Use these recipes with your own material. The export includes one working example. Edit example.ts for React or example.json for HTML. Read the local types for units and limits.

### Painted Dish Archive · Sieben Teller

Seven museum photographs turn on two paths around the chosen dish. Selecting a visible print brings the same work to the center.

Use roundFocus with at least three photos. Set pixelWidth, centerX, centerY and radius in original image pixels for a precise circular crop. Set outerStart to the first specimen, hole to .52 and gap to .092. The wheel:select event reports the index of the selected object. Disable roundFocus for the original two-track wheel.

Show the collection and the object under study in one view. Keep the chosen photograph in sight as it moves onto its museum label.
