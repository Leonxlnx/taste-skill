---
name: layout-photo-palette
description: "Build a responsive photo palette library section. Preview the colors of each photograph on the ribbon, browse the collection, sample a local photo, copy individual hex codes or CSS variables and save palettes for the current session."
---

# Photo palette library

A blue and mint satin sweep frames a photo sampler. A low row of photographs paired with color samples takes the place of the customer marks.

## Compose the example

Align the mark with the first photo and inset the headline slightly farther. Use one deliberate line break in `heading`, two lines of explanation and two short actions. Keep the action verbs specific to the product. Set `ribbon.background` to the page color so the canvas edge disappears into the layout.

Reserve the upper right for the brightest fold. Set `ribbon.centerX` before increasing `ribbon.scale`. Check both ends of a full motion cycle against the headline and the navigation. The ribbon is decorative and gets its preview colors from the photo buttons. A quiet resting palette should leave room for a dramatic change on hover.

Choose photographs with distinct subjects at thumbnail size. Set five hex values per image, generally darkest to lightest. The fifth shade becomes the outer edge, the third becomes the lower sweep and the second colors the center. The fourth supplies the highlight and the first supplies the rear fold. Reorder `photos` to change the featured strip. Five samples fit in one row by default.

At 992 pixels the shelf moves the color strips below the pictures. At 700 pixels navigation moves into a menu and the names leave the shelf, with full names still available to assistive technology. At 520 pixels the actions stack. Keep the pause control and menu clear of the headline as the ribbon turns toward the phone edge.

## Connect the sampler

Local photos are sampled on a 90-pixel thumbnail. A photo with fewer than five distinct shades gets intermediate tints and a note. Saved items live in this mount until cleanup. Use `onPalette` to update another preview and `onSaved` to connect a collection. Both callbacks can include a local photo as a data URL. Keep that data private and update the privacy copy if the host sends photos elsewhere.

## Verify

Hover a sample, then use the arrow keys to reach another. Check that the resting colors return on exit. Open a photo, copy a shade, copy CSS, save the palette and revisit it through the saved collection. Check the manual copy field with clipboard access disabled. Try a long filename, a solid image and a broken file. Test Escape and focus return, then confirm that reduced motion leaves a still ribbon and instant color changes.

## Integration

Pass the full example to mount from index.mjs. Call the returned cleanup before reuse. The React export includes its nested components and a typed example. Replace the sample copy and media using the fields in index.d.mts.

Keep the section inside its own container. Verify the smallest supported width, a tablet and a wide desktop with the brand fonts loaded. Test tab focus, text zoom, longer translations and reduced motion.

## Reference

[Stripe](https://stripe.com/de) · [Live site](https://stripe.com/de)

Preview the colors of each photograph on the ribbon, browse the collection, sample a local photo, copy individual hex codes or CSS variables and save palettes for the current session.

Child components used here include `satin-current`.
