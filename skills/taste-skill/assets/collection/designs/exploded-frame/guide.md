---
name: exploded-frame
description: Show a physical assembly, opening case or turning object as a reversible sequence of photographs or registered render frames in the same camera.
---

# Show how the object comes apart

Study [Prägen Hätlen](https://www.awwwards.com/sites/pragen-hatlen) and its [watch sequence](https://www.awwwards.com/inspiration/watch-exploded-view-pragen-hatlen). A stable camera and a visible axis let the eye follow the parts. The sample uses a food model made for Karo. No watch assets appear in this package.

Use this where seeing the inside answers a question about a product. For an artist’s print, an unchanging package or an ordinary portrait, choose another study. A single picture lacks the occluded surfaces.

## Prepare the views

1. Photograph or render the real assembly from its closed state to its open state. Keep focal length, viewpoint, lighting, background transparency, image dimensions and colour space fixed. When an object turns, turn it around its actual pivot. Preserve the depth ordering and contact shadows. Review a contact sheet in both directions. Reversing the sequence must return to the exact starting image.
2. Keep the same transparent canvas for every frame. Include the outermost silhouette and shadow. For a hinge, check the swept volume halfway through. Avoid per-frame trim, padding changes or morphing a single image. A physical diorama on a stand also works. The sample uses 55 views at 720 square. Any 2 to 240 still URLs in travel order are supported.
3. Replace the sample paths in `frames` and the aspect `ratio` of the frame. Write a `description` that names the visible parts and set a short localized `action` for the toggle. The browser decodes at most one requested image at once and retains six recent views per instance. Use local, compressed files. If loading many images is impractical, show two clear states with `duration: 0`.
4. Each label points into the final frame. Measure x and y from the top left as fractions. Set `side` to left or right, leave enough room for names and test at actual phone width. Use an empty array for an unlabelled study. Keep only facts you can verify. Very small hosts hide labels. Include their meaning in the description.
5. The supplied `paper`, `ink` and `font` belong to this example. Replace them with actual brand values. The host needs a definite height. Use the same surrounding colour and font as the product page.

## Choose a trigger

In `press` mode the whole object is one button. Click, Space and Enter reverse the travel. No slider is needed. A second activation during a turn reverses from the current position. Set `initial: 1` to show the parts at rest. The duration is for the full travel in milliseconds.

In `scroll` mode the element's centre passing through the viewport controls progress. Use it in the document flow. In a sticky section, use `controlled` and send a normalized value from the parent section. A reduced-motion user sees the selected resting view with no scroll motion. In a controlled composition the host must also respect reduced motion.

```js
import { mount } from './designs/exploded-frame/index.mjs'

const assembly = mount(element, { ...options, mode: 'controlled' })
assembly.show(.5)
assembly.playTo(1)
// On teardown
assembly()
```

A parent can dispatch a `CustomEvent('product:seek', { detail: progress })` on the mounting element. This API never takes control of the wheel. The callback `onFrame(index, count)` reports displayed frames, including intermediate states. When the connection is slow, a reversal starts at the last displayed position. A late picture that would overshoot a new target is kept in the cache and skipped on screen. Frame indexes start at zero. Keep important facts available in ordinary page text.

## Verify the result

Check the closed, middle and open states, a reversal, a single unavailable URL, keyboard activation, reduced motion and a second mount. A failed view leaves the last complete photograph visible. If the poster fails, the other endpoint is tried. Provide a visible static fallback outside the component for a completely unavailable photo set. Use `onFailure(error, index)` to monitor that condition. Avoid shipping a scene without a usable final frame.
