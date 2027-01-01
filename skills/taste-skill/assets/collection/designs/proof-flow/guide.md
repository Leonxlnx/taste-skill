---
name: proof-flow
description: "Build a receding set of editable document stacks with one readable foreground proof, a review note and paths connecting related sheets."
---

# Layered document flow

Use a real sequence of previews that changes state, such as a print approval round, a proof library or a routing queue. Each record supplies its preview, image crop, title, descriptive text, status, short note and color samples. Keep one review action legible at the center.

## Construction

Build each document from an index sheet, a proof sheet and a floating annotation. The active sheet is approximately one third of the wide host or half the narrow width. Offset the index sheet up and right by roughly one seventh of its width. Shear the whole stack slightly, then give individual pages a small rotation. Size the typography in container units so the stack behaves consistently across depth layers.

Place the other records on an ellipse around the focus. Let some recede beyond the edge. Decrease apparent size and opacity with distance. Draw dotted paths on one high-DPI canvas behind the documents, bending each route on the same oblique grid as the paper. Cap the turn radius by the shorter neighboring run. On selection interpolate each record from its current transform, bring the selected record forward and reroute all leads.

## Adapt the controls

Accept as many proofs as the subject needs. Control scale, background falloff, layer separation, shear, starting angle and travel duration separately. Use the brand font for headings, a compact face for metadata and an optional supplied glyph per status. Make the visible annotation short enough to leave the focal region of the image unobscured.

## Trial and checks

For a packaging studio, show four bottle label proofs with ink chips sampled from their actual print files. Review foil density as the front annotation. Verify one, two and six documents, rapid reselection, arrow navigation and a tall phone. Include complete annotation text in each accessible name, announce the new selection and disable automated travel for reduced motion.

## Reference

[GitHub](https://github.com/) · [Mobbin capture](https://mobbin.com/sites/sections/e13b3db1-e2f8-454a-ad67-dc3516dbcd45)

Stacks of tilted documents recede along dotted paths. A status message sits above the brightest stack. Botanical proofs pair six photographs with sampled palettes and review notes. Selecting a sheet brings its layers into focus and reroutes the dotted paths.

For a full printed page, set `documentMode: true`. Each proof keeps its uncropped artwork. Supply a short localized title and alternative text per page. Use `weight` for one cut of the brand family across the proofing view. To connect an outside index, dispatch `new CustomEvent('proof:select', { detail: { index: 1 } })` on the mounting root. Indices start at zero. Selecting by index does not move keyboard focus. Keep your index synchronized in `onChange`.

## Worked variations

Use these recipes with your own material. The export includes one working example. Edit example.ts for React or example.json for HTML. Read the local types for units and limits.

### Lesbar · Vorlagen

Ein Stapel ganzer Drucke gibt die gewählte Seite nach vorn. Papier, Name und Pfeiltasten wählen dieselbe Vorlage.

Place each full page in proofs with src, heading, note and focusX and focusY. Keep documentMode on. Set the order, spread, depth and duration. Trigger proof:select with an index to bring the corresponding sheet forward.

Attach real choices to the stack. The one in front supplies the next read action.

### mitgriff · Etikettenbögen

A layered preview shows all sheets generated from the same room list and paper dimensions as the PDF.

Pass print proofs as local images in documentMode. Add a specific title and alt for every sheet. Reuse a single drawing routine at screen and printer resolutions. For larger sets, compose the more expensive print plates only at download time.

Tie proof:select to the visible page and keep interactive false. Leave the download action and page count outside the stack. Offer a single legible page in reduced motion.

### Grok · Two drafts

The full team record and the short client draft exchange places as the reader moves from one recipient to the next.

Render the two real exports on pages with a width to height ratio of 10 to 13. Use document mode for complete sheets. Avoid adding interface labels inside a scaled screenshot.

Send proof:select with the index of the draft being discussed. Make both links reachable on a still page. In the studio select a sheet to exchange the two exports.

### Bündel · Dateivorschau

Each file appears with its real output path, size and bounded image preview or extension. Selecting a file in the list or on a document brings its proof forward.

Turn on documentMode. Supply title, alt and src in proofs using pictureCard in contact.mjs. Adjust scale, spread, depth, tilt, rotation and duration. Set initial to the selected index on each page. Keep interactive, nextLabel, onChange and proof:select connected to the file list when multiple records are present.

Identify the correct original, including a file with a repeated name, before moving it to another folder.

## In a page

Use `paired` for a two-way comparison. A proof can supply `content`, an HTMLElement moved into the front face. Create a fresh node for each proof. Keep `src` and `alt` as fallbacks. Test both narrow and wide captions.
