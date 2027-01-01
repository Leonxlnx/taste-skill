---
name: individual-portrait-badges-with-die-cut-edges
description: "Build an independent artwork using individual portrait badges with die-cut edges. Create a print system with a fixed portrait window, baseline and one signature stamp."
---

# Individual portrait badges with die-cut edges

## Use the working template

A family of photographic edition badges alternates domed and square cuts. Each monochrome sitter has an independent two-color mount, a broad type band and a small die-cut rosette.

Activate a badge to flip to the next portrait. Choose one upright badge for transparent use, or compose a tilted set. Each title, window, stamp color and eye position is editable.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Use a transparent head-and-shoulders photo and clear Profile for a custom mask. Set Eye X and Eye Y relative to the cropped portrait. Crown is the desired clearance from the top of the hair to the eyes in badge widths.
- Use Square for an oval opening or Arch for an inset dome. Try a short edition title in a condensed weight. Keep the stamp near the outer edge, well clear of the eyes.
- Set Count to one, enable Upright and Transparent, and use First to isolate an individual for export.
- Listen for badge:choose on the container. Call event.preventDefault() to keep the current order, then await event.detail.render(1280) for an upright printable canvas with transparent corners. Save or place the result in your own composition. Use local or CORS-enabled images.
- Swap changes the portrait on click. Turn it off when each badge opens a specific profile or saves the print. Match Print weight and All caps to your lettering.
- For a fan of prints, set Spread to 0 initially. Send badge:deal with detail.progress from 0 to 1 to separate the prints, or leave Spread at 1 for the finished grid. With reduced motion all prints remain fully reachable.
- For a small logo over busy hair or a dark subject use Stamp paper to print a round ground in each item's star color behind the stamp image.

## What to preserve

Small black-and-white portraits sit in intensely colored shapes with a contrasting band underneath. One badge has a rounded arch and another has a square top. A tiny repeated burst overlaps the upper corner of each portrait.

## Implementation

Create a print system with a fixed portrait window, baseline and one signature stamp. Cut around the subject and place it over a flat inset oval. Derive alternative badge outlines from one width and height, retaining a rectangular lower area for legible type. Normalize face sizes from marked eye anchors. Assign high-contrast color pairs by role and add a single intentional tilt when displaying sets.

## Brand and content controls

Supply photos, cutout masks, eye coordinates, display names, categories, outlines, optional brand motif, inks, font and order. Export a transparent individual asset as well as a grouped composition.

Build a repeatable construction for a family of related objects. Leave the shapes, source images and palette replaceable. Test a second subject using the same material and lighting rules.

## Example adaptation

Make a family of speaker passes for an architecture event, with window shapes based on each session's building type.

## Acceptance check

Review long names, low-resolution photos and missing headshots. Ensure a usable upright badge is available separately from the angled arrangement.

## Reference

[Byooooob](https://www.byooooob.com/) · [Awwwards](https://www.awwwards.com/sites/byooooob) · [Recording](https://www.awwwards.com/inspiration/interactive-hero-section-byooooob) · Site of the Day · Jan 31, 2025

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.

## Worked variations

Use these recipes with your own material. The export includes one working example. Edit example.ts for React or example.json for HTML. Read the local types for units and limits.

### schnute · Porträtsticker

One set of four portraits makes four separate printable stickers. The print and the preview use one drawing routine.

Set stampPaper for a small round ground under a dark mark. Match the baseline and printWeight to the signature. Shape, eye position, crop and color are separate for each subject.

Use badge:deal for the initial fan and set swap off. On badge:choose use detail.render(width) and export the result with a useful file name. Keep one tab stop per print.
