# Signet

Use this on a home link when the existing mark has a few independent shapes. Pupil Film Lab’s four lids open from their outer corners to expose the red iris, then close in reverse order. The lettering and pupil stay still. Skip flat images, indivisible wordmarks and identities with strict rules against moving their parts.

Keep the original SVG inside an accessible link such as `<a data-wb-signet href="/" aria-label="Studio home">`. Add `data-signet-part` only to the paths or groups that should move. Their DOM order determines the stagger. Set each part’s destination and pivot in the artwork’s own CSS.

```css
.upper-left {
  transform-origin: 0 116px;
  --signet-out: rotate(-6.5deg);
}
```

For a sliding piece, try `--signet-out: translate(3px, -2px)`. Choose distances in the artwork’s coordinate system. The effect adds to the existing transform.

Load `signet.css` and import `mount` from `signet.mjs`. Call `const dispose = mount(link, { travel: 220, stagger: 32 })`. Both values are optional milliseconds. Call `dispose()` on removal or return it from a React effect.

Mouse entry or keyboard focus triggers one exposure. Early exit retraces the motion. Activation works immediately. Touch, reduced motion and browsers without additive animation retain the static link.
