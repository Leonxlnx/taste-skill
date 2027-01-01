---
name: print-spread
description: Compose a movable spread of real printed ephemera. Use for a campaign archive, festival materials or a travel collection where overlap, paper size and stacking order tell the story.
---

# Lay out a collection of prints

## When the prints are supporting images

For a scrolling story or a static family portrait of products, pass `interactive:false` to keep the photographs out of the tab order. The page keeps native touch scrolling. Each picture has a text alternative. For decorative repeats, hide only the extra copy of the group from assistive technologies.

## Choose the material

Start with the client’s actual inventory. Which piece introduces the collection, which piece should someone reach for first, and which details connect the others? Find the answers in the brief, the supplied art and the intended first interaction. A poster with readable display lettering can anchor the back. A ticket, place photograph or small edition can finish the front. Reuse an existing caption or place name for a photographic note. Omit the note when no such copy exists.

Make a contact sheet first. Aim for two or three dominant vertical originals and three to five smaller objects. Keep image rights, visible text, alt descriptions and replacements paired. A single set of related colors or one photographic subject can hold together different periods. The sample uses public-domain conservation prints with mountain photography, aged greens and yellow ochre.

## Plan two arrangements

1. Measure the physical aspect of each object. Preserve every edge of a poster with lettering. For a photo, choose the outside paper ratio first and crop only the picture inside its mat.
2. Draw the back pieces around a triangle with centers near (0.22, 0.39), (0.42, 0.60) and (0.60, 0.34). Set their widths to 0.23–0.30 of the working width. Tuck one landscape behind the rightmost poster. Move the smallest objects toward the exposed corners. Let one overlap a join between the two largest objects.
3. Alternate tilts around vertical. Try −3°, 7°, −6° and 4°, saving a stronger turn for the short pieces. Check that the diagonal of each intersection still reveals a unique grab area and a recognisable part of the subject. Store the back pieces first and render in array order.
4. Compose portrait independently. Put the tallest originals on staggered left and right columns and let landscape photographs cross the lower third. Give each piece a second center. Blend between both arrangements as width divided by height falls from 1.43 to 0.64. Near square, compare the basis from both axes before choosing the smaller usable size.
5. For each rotated rectangle with angle a and paper ratio r, the outside width is `w × (abs(cos a) + abs(sin a)/r)`. Swap sine and cosine for outside height. Cap the size against both dimensions, then clamp the center by half these bounds. Keep user offsets in normalized coordinates separately. Give repeated centers an exposed edge by testing offsets at successive golden angles.

## Make the paper legible

Choose a low-chroma surface slightly darker than the photograph margins. Use one shadow direction on all pieces. Pair a short contact shadow around 1px with a much fainter 8–12px cast shadow. Increase the offset only while lifting a print. A photographic border takes about 4% of its width. Set the note in the space below the picture with a compact one-line hand, using units relative to that sheet. For perforated edges, mask four strips with repeating circular cutouts and fill their center with a solid mask. Put the shadow on the unmasked parent so it traces each opening. Reserve perforations for actual stamp-like objects.

## Make the stack behave

Keep a button per print with the title as accessible name. Fan outward by animating each center from about 23% of its final distance from the middle. Finish within 0.5–0.7 seconds with less than 0.16 seconds of total stagger. Stop the entrance immediately on input. Pressing the uncovered surface gathers the papers until release. Raise a grabbed sheet above its siblings. Capture only that pointer, track its offset from the paper center and keep a portion of the sheet reachable. At roughly 4px movement switch from activation to dragging and consume the resulting click. On release keep its new center. A tap or Enter straightens the sheet at a size that fits the stage. Another tap restores it. Arrow keys move the focused sheet, Home restores the spread and Escape dismisses a close view.

With reduced motion, apply the same end positions immediately and skip the opening fan. Release captured input on cancellation, remove event handlers, cancel animations and disconnect the resize observer on disposal.

## Change the brief

For a neighborhood cinema season, use two portrait film posters, a landscape still of the theater, a printed timetable and two admission stubs. Start with a charcoal table and pale ticket stock sampled from the originals. Reduce tilt to 0.65, shift the still toward the upper right, and place the ticket edges over the lower join. Set each stub ratio from its scan and preserve the perforations only on the tear-off edges. Use the actual screening venue for the handwritten note.

Check at 1120 × 660 and at 390 × 650. Every sheet should be reachable in the open composition. Verify the smallest printed title in the straightened view, drag one sheet past the edge and back, then resize and open it again. A repeated print must remain reachable. Test a rapid tap during the entrance and a cancelled drag.

## Source and interpretation

[Chande Bootcamp 2026](https://chandebootcamp.com/) · [Awwwards](https://www.awwwards.com/sites/chande-bootcamp-2026), observed December 28, 2026. The invitation sequence reveals smaller printed objects around overlapping larger pieces. Dragging, lifting a sheet for inspection and holding the table to gather the set are interaction choices for this adaptation.

## Worked variations

Use these recipes with your own material. The export includes one working example. Edit example.ts for React or example.json for HTML. Read the local types for units and limits.

### Ceramic Study Cards

Seven study cards pair painted dishes with their accession numbers at The Met.

Each ivory card takes its width from the recorded diameter of the dish. The widest card holds the 34 cm dish with turquoise leaves. Select a card to bring its entire rim into view.

Use overhead photographs on a dark ground. Multiply the diameter in centimeters by 0.0078 to set the card width. Adjust the aspect ratio until the full rim fits, then copy the museum number into the caption and accessible description.

### Mountain Survey Prints

A mapping crew sorts field photographs by the landmarks they can trace on a map.

Two views of Johns Hopkins Glacier show the ice face up close and its position between the mountains. Cyan labels identify four features a crew can look for in the field. Drag two prints together to compare their outlines.

Start with a wide landscape between two upright details. Use short feature names on the four dark mounts and keep the landmark near the center of each photograph. On phones, move the wide view above the labeled prints so the skyline stays visible.

### Painted Dish Archive · Inventarnummern

Bring either photograph forward with the corresponding museum number. Keep both records legible beside the prints.

Give prints two entries with image, kind, caption, alt, ratio, width, angle, x, y, phoneX and phoneY. Size each width by the recorded diameter. Adjust spread, scale, shadowOpacity, animateIn and seconds. Use paper and background for the mount and the surface beneath it.

Keep each museum number attached to its photograph while exposing both official collection records.

### Formtag · Plakatarchiv

Line up five historical posters to compare the area given to a title and a picture.

Swap each print and its alt text. Preserve aspect and specify phoneX and phoneY for tall screens. Leave a gap for the title and room to drag a print out from under another.

Compare how much of a sheet goes to the name and how much to the picture.

### Klickzoo · Bauheft

Four actual A4 pages in the selected colors spread across the table. The draggable pages and the page arrows share the same reading position.

Use the four real pages in reverse stacking order, with page one uppermost. Supply the original aspect ratio and alt text. Set phoneX and phoneY separately so the corners to pick up stay exposed.

The cover lists the pieces. The next three sheets correspond to steps 1–3, 4–6 and 7–9. The printable guide shares the figures and the chosen colours.

### Stackprint · Zwei Drucke

The light and dark editions of the current poster fan out on pink stock. Bring either sheet forward or inspect it at a larger size.

Set prints to the two generated PNG URLs, with ratio 1.6 and distinct alt labels. Set x, y, phoneX, phoneY, width and angle for each sheet. Tune spread, shadowOpacity and seconds. Use animateIn for the first handoff. The matching line paths in poster.mjs draw on the front print and resolve into the final pixels.

Give a developer the real output before asking them to open a local file.

### Bogenpost · Druckbogen

A pair of loose A6 prints presents the two finished faces. Each face can be lifted, turned upright and studied before printing.

Create the two poster images from miniature in encounter.mjs. Keep ratio at 148/105. Tune x, y, phoneX, phoneY, width, angle and shadowOpacity. Supply the actual canvases again after any edit. Retain the full-resolution masters for downloads.

Inspect the saved front and the addressed reverse together before choosing A6 or A4.

### Stride · Zwei Formate

Two prints carry the current title, photograph, color and crop. Raise either print to see it enlarged.

Set prints from both real preview canvases in presentProofs. Use ratio 16/9 and 0.5, adjust x, y, phoneX, phoneY, width and angle, then spread, seconds and shadowOpacity. Update the image and alt on the same buttons when the title changes.

Check the title on a wide and narrow screen without discarding the active composition.

### Pip Harvest · Crew sheet

Four weekly sheets fan out from the harvest plan. Bring any sheet forward to inspect every picking shift, then save the complete roster.

Render 850 × 1010 sheets from the dated working rows. Supply each PNG URL with its own alt text, desktop and phone positions and an angle of −10, 5, 12 or −3 degrees. Set width 0.414, scale 1.06, seconds 0.88 and shadowOpacity 0.29. Use animateIn on first entry.

Let the grower check the actual variety counts before handing the whole list to the crew.
