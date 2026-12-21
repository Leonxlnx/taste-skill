# One cover, one spread

Use this for an actual printed volume. For several pages use the album chapter. Copy `book.css` and `open.js` beside the page. Put both tags in the head.

```html
<link rel="stylesheet" href="book.css">
<script defer src="open.js"></script>
```

Replace the example paths, descriptions and title. Keep both images local and name the spread in your language. A 3:4 cover opens onto a single 3:2 photograph. Keep faces and type off the seam. Set `--leaf-ratio` on the binding for another trim size. Supply a normal img, optionally with srcset.

```html
<taste-spread>
  <div data-book-stage>
    <div data-book-intro>
      <h1>Port</h1>
      <a href="#inside">Open sample book</a>
    </div>
    <div data-binding>
      <div class="ts-book">
        <div class="ts-lid">
          <div data-cover><img src="cover.webp" alt="Port, cloth cover"></div>
        </div>
      </div>
    </div>
  </div>
  <div data-pages id="inside" tabindex="-1" role="group" aria-label="Sample spread">
    <img src="spread.webp" alt="Containers waiting on the quay">
  </div>
</taste-spread>
```

```css
[data-book-stage] { display:grid; grid-template-columns:1fr 1fr; place-items:center; }
[data-cover] img { display:block; width:100%; height:100%; object-fit:cover; }
@media (max-width:46em) {
  [data-book-stage] { grid-template-columns:1fr; --book-angle:0deg; }
}
```

Keep the link target unique. Allow the stage to grow with its text. Let the document scroll. Reduced motion, disabled scripting and tall introductions show both views in order.
