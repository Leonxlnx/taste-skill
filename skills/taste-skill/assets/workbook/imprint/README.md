# Imprint

One button carries a wordmark, a preview of its action and a close label. Its nine squares join into three bars, then cross. It suits a short collection index where one control can stay in place as the links appear. Keep a familiar home link separate if visitors rely on clicking the brand to get home. Use a standard disclosure for long navigation trees.

Load `imprint.css` and place the panel directly after the button. Give each instance a unique panel ID. The links remain visible without JavaScript.

```html
<header data-wb-imprint>
  <button type="button" data-imprint-trigger aria-label="Motif index"
    aria-expanded="false" aria-controls="tiles" data-imprint-close="Close Motif index">
    <span class="imprint-words" aria-hidden="true">
      <span>MOTIF</span><span>INDEX</span><span>CLOSE</span>
    </span>
    <span class="imprint-mark" aria-hidden="true"><i></i><i></i><i></i></span>
  </button>
  <nav id="tiles" data-imprint-panel aria-label="Tiles">
    <a href="#arco">Arco</a>
  </nav>
</header>
```

Import `mount` from `./imprint.mjs`. Call `const dispose = mount(header, { onChange(open) {} })` after rendering. The callback is optional. Return `dispose` from a React effect or call it before replacing the markup. Repeat cleanup is safe.

Keep the three words similar in width. Plain text splits into graphemes where supported. For custom lettering, supply one inline SVG per glyph. The host controls type, panel position, background and spacing. A closed panel still occupies its layout space. Use absolute positioning for overlays.
