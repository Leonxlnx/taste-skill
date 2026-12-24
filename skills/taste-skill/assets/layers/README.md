# Pass behind a subject

Use a sharp photo with a clear foreground. A bird can hide the edge of a moving tide chart, for example. Keep the actual reading and controls in front. You need Node 22+, Chrome or Edge, and a trusted still you can use. The editor works offline.

```sh
node <skill>/scripts/layers.mjs photo.jpg --name bay
node <skill>/scripts/layers.mjs photo.jpg --name bay --focus 46,58 --edge "15,74 40,22 63,55 57,80" --reach 1.5 --json
```

Open the reported `index.html`. The first command makes a clean editor. The second also builds the mask and markup from your points. Each run gets a new directory under `.taste-skill/layers/`.

1. Click around a subject in order or supply `--edge` with x,y percentages measured from the top left of the **uncropped** picture. Place points at corners and bends. Follow the edge back to the start, leaving the last join to the tool.
2. Repeat `--edge` for a separate subject or a hole. Each outline needs three points. Eight outlines and 256 points total fit. Overlapping regions cancel.
3. Check fine edges with **Magnify selected point**. Drag a point or use arrow keys on the canvas. Click an edge to add a point. `--reach` searches a band near your outline, from 0 to 5% of the short side. For reflections and nearby edges use a smaller reach and closer points. Zero gives straight cuts. Choose a different photo for mist, loose hair or an indistinct edge.
4. Use **Compare** for wide and phone crops. Test the full movement. Download the CSS and HTML again after edits. The preview word and its movement are for testing and stay out of the export.

Use `photo.webp`, `layers.css` and the structure in `fragment.html`. Set the image path and alt text. The SVG mask is in the CSS. For a site that blocks data URLs, serve `behind.svg` locally and replace the `--ts-matte` value with `url(./behind.svg)`. The optional `front.svg` covers the subject itself.

Keep the image and mask on the same box. Adjust the whole scene through `aspect-ratio` and `--ts-crop`, which accepts CSS position values. Move a child **inside** the masked wrapper so the edge stays registered. For example, put a decorative `<span class="tide">Tide</span>` in `[data-ts-behind]`.

```css
[data-ts-layers="bay"] .tide {
  position: absolute;
  top: 20%;
  left: 10%;
  font-size: 15vw;
  transform: translateY(var(--drift, 0%));
}
@media (max-width: 42rem) {
  [data-ts-layers="bay"] { aspect-ratio: 4 / 5; --ts-crop: 56% 50%; }
}
```

The still works without JavaScript. For movement, drive `--drift` with [cue](../continuity/README.md) and check its resting pose with reduced motion. Keep essential text and focusable controls outside the masked layer. Check both crops at the start, middle and end. Leave editor files private, keep photo credits with the project and publish only cleared assets.
