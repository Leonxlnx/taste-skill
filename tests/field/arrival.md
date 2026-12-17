# From the first picture to the second

Use this when one subject appears in two forms. Can someone tell what changed after seeing the beginning and the end? If the second picture has little to do with the first, keep the page still.

## Study

I compared pairs of views of public pages at different scroll positions. [OXI ONE MKII](https://www.awwwards.com/sites/oxi-one-mkii) shows a sequencer and a drawing of its controls. In [Qude](https://www.awwwards.com/sites/qude) the geometric forms that spell the name return at a different scale. The pairs suggest a relationship. Two stills do not tell us how a transition was made.

For the trial, I used two new subjects. A curved wave resolves into a pattern of beats. A sheaf of transparent leaves opens out into a row of printed colors. The shapes, materials and movement here come from code in this repository.

## Use it

```sh
node skills/taste-skill/scripts/style.mjs software "Practice a drum pattern" --from viewport --start --type --title "Play a beat" --light 061e17,127c51,78deaa,fcffde
```

Link the opening styles and keep the two WebP files. Load `light.js` with `defer`. The unmodified opening works on its own. For the scroll effect, put the related artwork in the element immediately after the opening. The example uses an existing section with its heading and controls below the graphic.

```html
<div class="beat" data-ts-landing aria-hidden="true">
  <span></span><span></span><span></span><span></span>
</div>
```

```css
.beat {
  margin: 3rem auto;
  width: min(80%, 48rem);
  height: clamp(8rem, 22vw, 16rem);
  display: flex;
  gap: 1.5%;
  align-items: center;
}
.beat span {
  flex: 1;
  height: 45%;
  border-radius: 2rem;
  background: #68e4ae;
}
.beat span:first-child { height: 100%; background: #fcffde }
.beat span:nth-child(3) { height: 70% }
```

- Keep the two backgrounds continuous. Put `.beat` on dark paper for this palette.
- Use this for decorative shapes only. For a real pattern, supply the same information as text. Keep controls, values, names and the accessible description outside the hidden group. Never make a visitor rely on the animation to read data.
- Use 2–64 empty spans with opaque fills. Use ordinary boxes with a single corner radius. Avoid borders, shadows, rotation, positioned ancestors that move, internal scrolling or other content in the path. Only the bottom artwork in `viewport` and `instrument` supports this transition.
- Try both directions, a deep link to the second section, keyboard focus, 200% type and a tall phone. When the path is obstructed, the graphics are already together, or the visitor prefers reduced motion, expect two still views. A page without script must work at either size.

## Checks

```sh
node tests/light.mjs
node tests/field/arrival.mjs
```

The first runs generated files. It checks forwarding and reversing, a phone resize, reduced motion, forced colors and changes that put controls or text in the way. The second compares the first and last moving frames to the projected art and a separate drawing of the target rectangles. It measures the largest channel difference per covered pixel with alpha applied, then takes the mean. It includes a shutter viewed from both sides, a partly pressed shape, different aspect ratios and cases with both more and fewer destinations than starting pieces.
