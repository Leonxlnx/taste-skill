---
name: layout-postcard-press
description: "Build a responsive postcard publisher’s print table section. Rearrange the papers, open a print, browse the index, then write on the back of a postcard and save both sides locally."
---

# Postcard publisher’s print table

An independent postcard publisher turns nine Edo-period prints into letter paper, a proof, stamps and other pieces for the post. A small masthead carries the collection and the writing desk.

## Plan a set people can use

Pipit Post is a fictional postcard publisher. The public-domain works come from The Metropolitan Museum of Art. The set includes letter paper, a narrow bookmark, a colour proof and two perforated stamps. Each object opens a short reading of its source image and leads to the same postcard maker.

For a new publisher, start with cleared, related artwork. Store the file, full title, artist, alt description, short printed caption and one observation together. Update the collection credit and edition notes too. Serve the images from the same origin as the page so both sides of the postcard can be exported.

## Compose the desk

Reserve about 7 percent of the desktop height for the masthead. The publisher and edition occupy the first quarter. A paper plane crosses the next quarter. Two broad navigation areas and the square menu finish the row. At phone widths keep the publisher, edition and menu, with the index and writing desk inside the menu.

Place the tall letter at about one quarter of the desk width, the dark bookplate just left of centre and the hero proof above their intersection. Keep a slice of the night print visible beside the proof. Rotate the bookmark furthest. Finish with smaller stamps, a horizontal postcard and the tiny air label. Array order controls the initial layers. Use `phoneX` and `phoneY` to stage a second arrangement. Check that each sheet still has an exposed patch large enough to lift.

## Print and personalise

The format chooses a printed treatment. Keep the outside ratio near the sample for that format, especially for the tall letter and narrow sleeve. Use `kind: "stamp"` on the two perforated designs. Adjust `focusX` and `focusY` from 0 to 1 to choose which part of the excess image falls outside the frame. The postcard front uses the complete artwork. Long vertical images share the front with a title block.

The condensed face carries the small production marks. The serif handles the edition title, and the spread font supplies the handwriting. Use installed family names and six-digit colours. A new coastal edition could pair framed harbour photographs with a lighthouse bookmark and two wave stamps.

## Verify

Drag a print, tap to enlarge it, then use Home to restore the arrangement. Open the longest title from the index. Check Escape and the arrow keys, repeat with touch and reduced motion, and test a long note with line breaks. Turn the card over and change prints while the draft is present. Save both sides and inspect the PNG. The default file is 1,800 by 2,400 pixels with the front above the reverse. The editor keeps its draft in memory while mounted.

## Integration

Pass the full example to mount from index.mjs. Call the returned cleanup before reuse. The React export includes its nested components and a typed example. Replace the sample copy and media using the fields in index.d.mts.

Keep the section inside its own container. Verify the smallest supported width, a tablet and a wide desktop with the brand fonts loaded. Test tab focus, text zoom, longer translations and reduced motion.

## Reference

[Chande Bootcamp 2026](https://chandebootcamp.com/) · [Awwwards](https://www.awwwards.com/sites/chande-bootcamp-2026)

Rearrange the papers, open a print, browse the index, then write on the back of a postcard and save both sides locally.

Child components used here include `print-spread`.
