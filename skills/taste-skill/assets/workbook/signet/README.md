# Signet

Animate selected parts of an existing SVG home link on mouse entry or keyboard focus. Load `signet.css` and keep the link accessible. Mark only the paths or groups that should move. Their order determines the stagger.

```html
<a data-wb-signet href="/" aria-label="Studio home">
  <svg width="48" height="48" viewBox="0 0 48 48" aria-hidden="true" fill="currentColor">
    <path data-signet-part class="cap" d="M6 22 24 6 42 22Z"></path>
    <path d="M12 25H36V42H12Z"></path>
  </svg>
</a>
```

Set each part’s pivot and destination in the artwork’s coordinates. The motion adds to existing transforms. A translation such as `translate(3px, -2px)` also works.

```css
.cap {
  transform-origin: 6px 22px;
  --signet-out: rotate(-8deg);
}
```

Import `mount` from `./signet.mjs`. Call `const dispose = mount(link, { travel: 220, stagger: 32 })`. These defaults are milliseconds. Use a positive travel time and a nonnegative delay between parts.

The mark opens and returns once. An early exit retraces the motion. Activation works immediately. Touch, reduced motion and browsers without additive animation retain the static link. Call `dispose()` on removal to cancel motion and detach listeners.
