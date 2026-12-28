# Press

Show where two transparent inks overlap. Link `press.css`. Use aligned images or inline SVGs with matching dimensions and crop. Multiply blending approximates the overlap. Use a physical proof for a color match.

```html
<section data-wb-press>
  <figure data-press-art aria-label="Blue lines across a yellow circle">
    <img data-press-layer src="lines.svg" alt="Blue lines">
    <img data-press-layer src="circle.svg" alt="Yellow circle">
  </figure>
  <div data-press-controls>
    <button type="button" data-press-stop>Blue</button>
    <button type="button" data-press-stop>Overprint</button>
    <button type="button" data-press-stop>Yellow</button>
    <input data-press-range type="range" aria-label="Ink coverage"
      min="0" max="200" step="1" value="100">
  </div>
</section>
```

Keep the stops in order. At 0 only the first ink shows, at 100 both show and at 200 only the second shows. The slider changes coverage at full ink strength. For optional captions, put three `data-press-note` paragraphs in `data-press-notes` in stop order. The nearest stop selects the visible note.

Import `mount` from `./press.mjs` and call `const dispose = mount(section, { duration: 680 })`. Duration defaults to 680 ms between adjacent stops. Reduced motion makes button changes immediate. Call `dispose()` on removal to restore the range, layers and accessibility attributes. Remount after replacing plates or labels.
