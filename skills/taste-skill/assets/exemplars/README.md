# Exemplars

Four finished pages, each built with this kit for an invented client. Open them before building a page of the same
kind and study three things: the scale of each screen, the timing of what moves, and the finish. Then close them.

**The rule.** Never copy an exemplar's layout, words or pictures. The client's page is built from its own content
and its dealt frame (kind, story, architecture, big piece). Every photograph here is a stand-in and every name is
made up. What carries over is how large the one main thing on a screen is, how long a pin lasts, how a scene hands
over to the next, and how few words a screen needs.

They run from inside the skill and load the kit by relative path (`../../architecture/architecture.js`,
`../../three/kit.js`), so serve the skill folder over HTTP and open `assets/exemplars/<id>/index.html`.
`index.json` lists them for scripts: id, kind, big piece, architecture, scenes.

## aster: product

The product in 3D is the spine. Big piece `product-turn`; architecture: one pinned stage, then a classic stack.
Scenes: object (pinned), bleed, quiet, bleed, display, object (the order), display (footer).

- Track 600svh with a sticky 100svh stage: five screens of travel, five views at progress 0, 0.20, 0.38, 0.55, 0.70.
- Each view rests 0.03 either side of its key, cubic in-out between, and drifts so a held view is never frozen.
- Progress eased with `1 - exp(-dt * 7)`. Captions scrub with it: in over 0.05, out over 0.04, 48px of travel.
- The last fifth of the track is the hand-over: the next scene slides up over the stage (`margin-top: -100svh`).
- Depth 0.86 and 0.9 on the photographs. Heading lines rise 112% out of a mask in 1 s. 175 words.
- Phone, reduced motion, no script, no WebGL: five stills with their captions, in order.

## contour: software

The app's own screen is pinned and goes through four states. Big piece `screen`; architecture: pinned chapter.
Scenes: screen (pinned), bleed, split, practical, display (footer).

- Track 620svh. The screen is 76vw wide and stops at the right edge. Beats: dock 0 to 0.09, draw 0.09 to 0.24,
  profile 0.26 to 0.42, wind 0.445 to 0.635, send from 0.635; the photograph covers the stage from 0.81.
- Only the map moves under a camera (1 to 1.3); the app's panels stay put, as they would in the app.
- Progress eased with `1 - exp(-dt * 8)`; captions in over 0.035, out over 0.03.
- Every view of the screen (live board, stills, footer line) reuses one set of drawn parts. 192 words.
- `build.mjs` draws the map from one height field and writes `index.html` from `index.src.html`.

## valsbu: place

A window opens to the view, the ground follows the day, the rooms pass sideways. Big piece `photo-bleed`;
architecture: zoom-through, day ground, sideways chapter.
Scenes: bleed (pinned), quiet, bleed (sideways), display, bleed (pinned), bleed (pinned), quiet, practical.

- Hero pin 230vh: the clip opens from a four-pane window to the screen over progress 0 to 0.58, picture scale
  1.2 to 1; the words inside the picture arrive at 0.6 to 0.8. The same move returns once (pin 170vh).
- The ground mixes between scenes from 30% of a screen before a border to 15% after it; a corner clock runs
  06:30 to 23:00 and holds each scene's hour for the first 60% of the scene.
- The sideways row has three pictures at three sizes (76vh, 24vw, 54vh), about two screens of travel.
- Every progress value eases 22% a frame toward its target. 11.3 screens, 183 words.

## okan: studio

The list of work is the visual; each project is a chapter with a sideways run. Big piece `photo-bleed`;
architecture: index first, sideways chapters.
Scenes: bleed, display (the index), three chapters of bleed plus a sideways run, quiet, practical.

- The index slides over the held hero across one screen (picture scale 1 to 1.14, a veil to 55%).
- Twelve names at 7.6vw. The row nearest mid-screen is on, so it works without a pointer; its picture swaps in
  0.2 s with a 1.06 to 1 settle and follows the pointer with a 14% a frame lag.
- Each chapter's picture opens from `inset(16vh 12vw)` to full bleed, scale 1.22 to 1, with no pin; words in at
  0.34 to 0.48 with 60px of travel. Used three times, it reads as the page's own transition.
- Runs: one picture at 86vh, one small, one detail, in a different order each time. 13.3 screens, 147 words.

## What all four share

One owner per screen, and hard changes of scale between screens. One transition used throughout the page. Boxed
panels only in the practical scene. Under 200 words. A plain stack on phones, with reduced motion and without
script, with every picture and word in place.
