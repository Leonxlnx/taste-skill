# Reframe a timetable

Use Reframe to compare a working booking flow at several widths. The fictional Marina cable railway keeps one selected departure, direction and fare as the board moves. Change cabins, switch directions or add riders, then save an illustrated SVG plan. The sample uses a fixed schedule. It collects no data and sells no tickets.

Load `reframe.css` and import `mount` from `./reframe.mjs`.

```html
<main data-wb-reframe>
  <button data-rf-width="1120">Desktop</button>
  <button data-rf-width="768">Tablet</button>
  <button data-rf-width="390">Phone</button>
  <output data-rf-readout aria-live="off"></output>
  <div data-rf-viewport tabindex="0">
    <article data-rf-page>
      <header data-rf-part>Route</header>
      <section data-rf-part>Departures</section>
      <form data-rf-part>Fares</form>
    </article>
  </div>
</main>
```

Use flex or grid for the page. Put each moving section directly inside it and style the contents with `@container reframe`. Keep transforms inside the parts. Use a device or browser viewport to test viewport media queries or device features.

`mount(root, { initial: 768, duration: 580, onChange })` returns a cleanup function. Call it before replacing the page or return it from a React effect. All options are optional. Duration is in milliseconds. The callback receives the chosen preset width. By default the widest fitting preset opens. The smallest shrinks to fit. Wider choices scroll inside the preview.
