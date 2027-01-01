---
name: print-cylinder
description: Wrap a sequence of real portrait prints around an open, draggable 3D cylinder with curved silhouettes, visible backs and an oblique camera.
---

# Print cylinder

## Choose a rotation that reveals something

This is a way to browse a single family of vertical images. First establish which face should open the collection, whether reading the words on the return side matters, and which artwork can tolerate modest edge cropping. Use the actual image set to answer these questions. For a print archive, keep full title lines and choose the modal original aspect ratio. For a fashion collection, direct the crops around the garments. Avoid unrelated images just to complete a ring.

Sequence the strongest contrasting neighbours on either side of the lead. At 12 prints, indices 5 through 7 will occupy the far centre. Choose a light, dark and midtone print for those slots to make the visible gaps read as depth. Give the supporting ground a warm off-white tint for aged paper or the pale neutral of the client's studio for digital imagery. Make gaps transparent to this ground.

## Shape the material

Build a tube with radius one and an open top. For `N` photographs, divide a turn by `N`. The arc of each print is `A = (2π / N) × fill`. With `fill = 0.71`, each pair leaves a little under a third of a slot open. A portrait with width divided by height `r` spans `−A/(2r)` to `+A/(2r)` vertically. For extremely short sets cap the arc near one radian. A single image can sit flat in the frame.

Divide the arc into 16–32 equal spans, then connect alternating top and bottom points into one triangle strip. For horizontal image coordinate `u` in `[0, 1]`, a print at slot `i` and real-valued scroll coordinate `p` has angle `θ = (i − p)2π / N + offset + A(u − 0.5)`. Start at `(sin θ, height, cos θ)` with downward-positive y and the viewer on positive z. Curving the entire print produces an arched near baseline even when the centre faces the camera.

1. Pitch the tube down toward the viewer by about 13°. Replace `y` with `y cos t + z sin t` and `z` with `z cos t − y sin t`, using the originals for both.
2. Roll the result in screen space before projection. A slight counterclockwise bank of 8° lifts the right edge. Apply one rotation about z to the whole assembly.
3. For perspective strength `k`, divide x and y by `d = 1 − kz`. Begin near `k = 0.38`. This gives a far face approximately 45% of the size of the nearest one. A bigger value opens the near gaps and makes the back row smaller.
4. Sample the full upper and lower rims before rotating any art. Compute one bounding box over those samples, scale it to fit about 92% of available width and at most 88% of height, then centre it. Refit on size changes. Recomputing the bounds from only the visible prints causes an unwanted pulse whenever a gap passes a silhouette.
5. Keep the depth buffer active for both sides. If the CPU has already projected a vertex, multiply its clip-space x and y by `d` and put `d` in the fourth coordinate for perspective-correct interpolation. Use the same projected boundary for hit testing, selecting the nearest matching print if two outlines overlap.

## Preserve the print

Upload each image once and generate mipmaps so the small rear art remains crisp. Preserve historic lettering with `fit = original`. For source aspect `s`, multiply the angular width by `min(1,s/r)` and the printed height by `min(1,r/s)`. This fits the whole artwork inside its sector while maintaining the cylinder radius. For a flush photographic band use `fit = cover` and keep the original sector size. Sample a rectangle of width `min(1,r/s)` and height `min(1,s/r)` in the image. Offset it by the focal fraction of each unused dimension.

A double-sided print can retain readable lettering on its inner face. With this centred camera, invert the horizontal UV when `cos(centre angle) cos t < k`. Switch while the print is edge-on. Disable that choice for translucent real-world media. A rear light multiplier near 0.9 keeps colour density. For subtle optical falloff raise mip bias towards 1.5 only at the far right, with a colour offset below a pixel. Set it to zero for typography that must be critically sharp.

Use local images or a host that permits texture uploads. Provide tangent image planes with the same pitch, radius, depth and input model when graphics support is unavailable. The faceted fallback can use CSS perspective and `rotateZ(roll) rotateX(−tilt) rotateY(θ) translateZ(R)`. Release buffers and textures on cleanup and rebuild them after a restored graphics context.

## Turn the cylinder

Project pointer movement on the banked horizontal axis with `dx cos roll + dy sin roll`. Convert that distance to a fraction of one projected front pitch. A grabbed print should follow the hand without changing the camera. Stop ongoing movement at pointer down, capture the pointer and distinguish a short tap from a drag. Use the closest equivalent revolution when bringing a tapped face forward. Snap a release to the next plausible slot, limiting momentum to about two extra positions. Keep the carousel region focusable, expose the selected image through one live description, and use arrow keys to advance. With reduced motion remove coast and settling time. Keep page scrolling available to touch users.

On phones keep the full circumference in view. Reduce the number of images in the editorial selection if the leading print needs more room. Recalculate the geometry after removing images. Increasing zoom alone cuts away the ends of the tube.

## An alternate commission

For an eight-look outerwear line use `aspect = 0.61`, `fill = 0.64`, `depth = 0.28`, `tilt = 16` and `roll = 4`. Give coats with pale linings a cool grey ground, switch off the edge softness, and move crop focus down until trouser hems survive the shorter print. The lower depth keeps rear looks recognisable while the thinner arc shows air between sleeves.

Test a quarter turn, a full turn, a rapid direction reversal and a tap through a gap. The outer bounds should hold still, front prints must occlude rear ones, and the back row must reappear in the original order. Test one print, an odd number of prints, reduced motion and a browser without WebGL.

## Reference

The [Premotio carousels study](https://premotio.com/) and its [Awwwards listing](https://www.awwwards.com/sites/premotio) (Site of the Day · Dec 7, 2026) were reviewed on December 28, 2026. The capture shows the banked ring, bent print edges, tighter back row and local softness. The poster archive, mesh construction, hit testing and movement rules are this interpretation. The stills do not establish an exact easing curve.

## Connect the strip to a detail or scroll track

Attach a listener on the mount element **before** calling mount. The `cylinder:change` event carries `detail.index` (zero-based), `detail.count`, and the selected print's `detail.alt`. Use the index for a matching caption, product or file. The event fires at setup and on a change of settled print.

```js
function selectPrint(index) {
  holder.dispatchEvent(new CustomEvent('cylinder:seek', {detail: {index}}))
}
holder.addEventListener('cylinder:change', ({detail}) => {
  caption.textContent = detail.alt
})
```

Seeking an index takes the shortest turn, accepts negative or overflowing values, and yields to a drag. Use `{index, immediate: true, silent: true}` for fractional progress during native scroll only, then send a non-silent integer position to announce the settled state. Never let a scroll effect undo a visitor's manual selection. Leave the aligned, draggable prints still when reduced motion is requested.

## Worked variations

Use these recipes with your own material. The export includes one working example. Edit example.ts for React or example.json for HTML. Read the local types for units and limits.

### City After Dusk

An evening photo walk pairs moonlit skylines with the blur of passing trains.

Red taillights and yellow carriage windows frame the moon. A navy ground carries the dark sky across the gaps between prints.

Keep the skyline fifth and set Start to 4. Set X to 40 on this photograph to leave the birds in view. Put a warm silhouette first so it appears just above the skyline on the far side of the ring.

### Drifting Jellies

Seven underwater photographs invite comparison between jellyfish and comb jellies.

The bright orange pair sits between two blue studies. Buff paper separates the dark water in each photograph, and the tilt reveals a pale jellyfish above the front print.

Put the orange pair first and the blue studies second and last. Set Y to 4 on the opening portrait to leave space above the upper bell. Keep the pale jellyfish fourth and check that its bell clears the foreground at a tilt of 21 degrees.

### Night Walk proofs

Nine city photographs on a tilted cylinder.

The low angle shows the neighboring exposures without obscuring the front print. Set the first selection after changing the order.

The site connects the front photo to a printable contact sheet. Use this cylinder by itself for browsing.

### Shoal · Fotoauswahl

The near and far sides of seven credited photographs turn as a single ring. The selected frame opens at full size and becomes a drawing reference.

Supply the seven source URLs as images with alt, x and y. Fit the front print using aspect, fill, span, depth, roll and tilt. Use cylinder:seek for the entry and external arrows. Listen for cylinder:change after a tap, drag or keyboard step. Keep the corresponding credit and full frame outside the curve.

Choose a subject, inspect the original and retain its credit and crop through drawing and printing.

### Taste · Musterrolle

Browse twelve actual sample renders by touch, keyboard or dragging. The front print links directly to the complete live treatment.

Pass image files and descriptive names in images. Use depth and tilt to keep the opposite prints in view. Place a single page title outside the moving layer. Use cylinder:change for the selected label and cylinder:seek for the initial rotation and scroll handover.

Put twelve working designs on the cover while keeping a direct link to the current choice.
