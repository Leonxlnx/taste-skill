# Exemplars

Four finished pages, each built with this kit for an invented client. Before building a page of the same kind, open
the nearest one and study three things: the scale of each screen, the timing of what moves, and the finish.

**The rule.** Never copy an exemplar's layout, words or pictures. The client's page is built from its own content
and its dealt frame. Every photograph here is a stand-in and every name is made up. What carries over: how large the
one main thing on a screen is, how long a pin lasts, how a scene hands over to the next, how few words a screen needs.

They load the kit by relative path, so serve the skill folder over HTTP and open
`assets/exemplars/<id>/index.html`. `index.json` lists them for scripts (id, kind, big, architecture, scenes).

## aster: product

The product in 3D is the spine. Big piece `product-turn`; one pinned stage, then a stack.
Scenes: object (pinned), bleed, quiet, bleed, display, object (the order), display.

- Track 500svh (a hold of 4 screens), stage sticky 100svh: five views at progress 0, 0.20, 0.38, 0.55, 0.70. Each rests 0.03 either
  side of its key, cubic in-out between, with a slow drift so a held view is never frozen.
- Progress eased with `1 - exp(-dt * 7)`. Captions scrub with it: in over 0.05, out over 0.04, 48px of travel.
- Hand-over: the last fifth of the track; the next scene slides up over the stage.
- Depth 0.86 and 0.9 on photographs; heading lines rise out of a mask in 1 s. 175 words.
- Phone, reduced motion, no script, no WebGL: five stills with their captions.

## contour: software

The app's own screen is pinned through four states. Big piece `screen`; pinned chapter.
Scenes: screen (pinned), bleed, split, practical, display.

- Track 500svh (a hold of 4 screens); the screen is 76vw wide to the right edge. Beats: dock to 0.09, draw to 0.24, profile 0.26 to
  0.42, wind 0.445 to 0.635, send after; the photograph covers the stage from 0.81.
- Only the map moves, under a camera (1 to 1.3). The app's panels stay put.
- Progress eased with `1 - exp(-dt * 8)`; captions in over 0.035, out over 0.03. 192 words.
- Every view of the screen reuses one set of drawn parts (a build script drew the map once in code; the page ships its output).

## valsbu: place

A window opens to the view, the ground follows the day, rooms pass sideways. Big piece `photo-bleed`;
zoom-through, day ground, sideways chapter.
Scenes: bleed (pinned), quiet, bleed (sideways), display, bleed (pinned), bleed (pinned), quiet, practical.

- Hero pin 230vh: the clip opens from a four-pane window to the screen over 0 to 0.58, picture scale 1.2 to 1;
  words inside the picture at 0.6 to 0.8. The same move returns once (170vh).
- The ground mixes from 30% of a screen before a border to 15% after it. A corner clock runs 06:30 to 23:00.
- Sideways: three pictures at three sizes (76vh, 24vw, 54vh), about two screens.
- Every progress value eases 22% a frame. 11.3 screens, 183 words.

## okan: studio

The list of work is the visual; each project is a chapter with a sideways run. Big piece `photo-bleed`;
index first, sideways chapters.
Scenes: bleed, display (the index), three times bleed plus a run, quiet, practical.

- The index slides over the held hero across one screen (picture scale 1 to 1.14, a veil to 55%).
- Twelve names at 7.6vw. The row nearest mid-screen is on, so it works without a pointer; its picture swaps in
  0.2 s and follows the pointer with a 14% a frame lag.
- Each chapter opens from `inset(16vh 12vw)` to full bleed, scale 1.22 to 1, no pin; words at 0.34 to 0.48.
- Runs: one picture at 86vh, one small, one detail, ordered differently each time. 13.3 screens, 147 words.

## What all four share

One owner per screen and hard changes of scale between screens. One transition used throughout. Boxed panels only
in the practical scene. Under 200 words. On phones, with reduced motion and without script: a plain stack with
every picture and word in place.
