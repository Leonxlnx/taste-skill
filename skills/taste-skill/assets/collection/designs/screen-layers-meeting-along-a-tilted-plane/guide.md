---
name: screen-layers-meeting-along-a-tilted-plane
description: "Build an independent effect using screen layers meeting along a tilted plane. Split a supplied preview into a base, a media layer and a transparent foreground detail."
---

# Screen layers meeting along a tilted plane

## Use the working template

A color stock, photographic plate and a transparent type screen come together as a cover. The same perspective projection controls their relative sizes and edge highlights.

Move across the stage to register all the layers. Replace any of the three passes, edit the type, and control depth, viewpoint, print margin and rim light.

Give the parent a width and a height and call the cleanup function before remounting.

The editable sample is in `example.json`. Its complete option types are in `index.d.mts`. For a React project, pass only the properties that need to change through the `options` prop.

- Use an alpha image in Mask image for a custom top screen. Give all three passes the aspect ratio of the finished design. The included cover typographic treatment is only used when the top screen is empty.
- To sync this view to page position or timed media, set follow to false and speed to zero. Send image:seek to the mount element with detail { x, y, pressure }. Each value is between 0 and 1. Only x is required. Send null to return control. Select a meaningful resting image for reduced motion.
- Mount with Inset 0 and supply the same three HTML canvases used by your press preview via the print:layers event on the mount. Use detail {base,picture,ink} for color, transparent photography and lettering. Match each sheet to Aspect. Resend after edits or send null to restore the configured images.
- For a typeset invitation choose Event. The central strip is cropped from Image, the upper line can include your own Mark Image and Presenter, and the date, time and venue are editable. Set Inset to zero for alignment. The first swatch sets the stock, the third the text. Leave Back Image and Mask Image empty for live type over solid stock.
- For an editable two-line print use Poster with Subject on the upper line and Title on the lower. Date, Time and Venue share the foot. For a flush registration use Inset 0 and set Aspect to your stock. Tint Photo makes the first color the paper, the second the middle tones and the third the darks and lettering. Texture and Contrast affect only this print.

## What to preserve

The early view shows bright edges of separate oblique planes. The next shows an image, a light foundation and controls at different depths. The screen becomes almost level and another image sits in front.

## Implementation

Split a supplied preview into a base, a media layer and a transparent foreground detail. Give all three the same registration point and perspective camera. Start at a steep angle with distinct normal offsets, then rotate the group toward the viewer while reducing the offsets to zero. Fade edge light in proportion to separation. End on an exact, stable copy of the complete preview.

## Brand and content controls

Provide registered images or DOM slots, layer order, gaps, perspective, entry angle, light tint, easing, scroll range and final crop.

Implement the visual in a bounded host. Keep pointer coordinates relative to that host and supply a still view. Remove listeners and stop frame callbacks on disposal.

## Example adaptation

Show a printshop proof assembling from a sheet, a photograph and its overprinted title.

## Acceptance check

Pause halfway and inspect for reversed stacking. At completion compare the result against the flat artwork. Reduce motion by using the completed composition.

## Reference

[Shopify Editions](https://www.shopify.com/editions/summer2025)

The observation describes the source. The build instructions describe an independent adaptation. Use the project’s own or licensed assets.

## Worked variations

Use these recipes with your own material. The export includes one working example. Edit example.ts for React or example.json for HTML. Read the local types for units and limits.

### Satzball · Press

The event title, colors and images arrive as three registered impressions.

Choose Event and fill in the host, title, venue, date and time. Set the aspect to the exact output dimensions and inset to zero. Replace the single logo and photograph independently of their colors.

For a live export, pass the same three layers to print:layers as to the download. An image or time edit must update both. Use image:seek to close the gap between the plates on scroll.

### Formtag · Druckbogen

Align the stock, picture and type from the real downloadable artwork. All three are rendered from the same A3 master.

Use Poster and edit subject, title, venue and date. The three inks set the paper, midtones and dark ink. Set aspect and inset to match the sheet. Use print:layers with base, picture and ink canvases to show your own artwork, then image:seek to lock all three together.

Show the order of the printed layers without an instruction panel.

### Relay · Titelbild in Schichten

The actual background, icon and lettering join into the downloadable link preview. Each plane receives its own current canvas.

Use Layers for three files of equal dimensions. Put the photograph in backImage, the transparent icon in image and the isolated lettering in maskImage. Set aspect to the canvas width divided by height. In Relay, print:layers supplies live base, picture and ink canvases, while image:seek moves x to 1 to register the plates.

The user sees how an app icon and headline fit on a photograph and can check the final file at full resolution.
