# Studio: the page as scenes

Measurements of studied launch pages, kept for reference: the pages you build keep the calmer scale of the plan and
`system.md` (the hero headline up to 7vw, statements 3.5 to 5vw, a display line 5 to 7vw; pictures in the grid, with
`data-bleed` on the hero and one more section; one held stage). Measured on sixteen pages that hold a visitor from the first screen to the last (products, places, software, studios). The mechanics (attributes, helpers, ranges) are in `scene.md`; finished pages built this way are in `assets/exemplars/`.

A strong page is a short film the visitor scrolls through. It has 6 to 10 scenes over 14 to 24 screens (a product story may run 30). The same content laid out as 9 sections of one screen each reads as a template, however good each section is. Length comes from holding the important things longer, never from more content.

## Scene roles

Give every section one role and build it for that role.

- **bleed**: a photograph, film, 3D view or app screen fills the viewport edge to edge. Words: none, or one caption of 1.1 to 1.7vw. One to four screens.
- **object**: the product alone, large enough that it does not fit the screen at least once. Captions beside it, small.
- **screen**: the app's own view at 70 to 100% of the width, cropped by the page edge, never a thumbnail in a box.
- **display**: one line of type is the picture: 8 to 18vw, line-height 0.9 to 1.0. Places and studios use it 1 to 3 times; product and software pages can do without and let the object carry the scale.
- **split**: picture to the edge on one side, a statement and one or two lines on the other.
- **quiet**: under 25 words and one small thing: a sentence, a single link, a small picture. Every page needs one or two; they make the big scenes read as big.
- **practical**: form, prices, FAQ, hours. The only place for boxed panels. Two at most, near the end.

On about half the screens the largest type should be a caption (under 2.5vw), because the picture is the big thing there. Statements (4 to 7vw, two lines, 3 to 6 a page) mark where a chapter turns. Do not open every section with the same mid-size heading.

Words on one screen: 25 to 60 for products, places and studios; 70 to 150 for software.

Picture-led screens (picture, object, app view or scene covers half the viewport or more): 75% of the page for products, places and studios; 40 to 50% for software.

## One experience carries the page

Pick one and tie it to the client's subject. Hold it for 2 to 4 screens with one new beat per screen (3 or 4 beats), its picture in the grid, never edge to edge for the whole hold; a pin with nothing new for a full screen is too long.

- **Turn and open.** The product is pinned; scroll turns it, moves in on a detail, opens it. A caption names each stop and swaps sides. Drive a 3D model or a prepared image sequence from the scroll position.
- **Go inside.** The hero shows the thing from outside (a window, a laptop, a doorway); the scroll pushes through it (scale 1 to 3 or more over 1.5 to 2 screens) and what was inside becomes the ground of the next scenes.
- **States of the screen.** The app view is pinned at full size; a short list of 3 or 4 steps sits beside it; each step swaps the view's state. One step per screen of scroll.
- **Sideways chapter.** A pinned strip of 3 or 4 panels of different widths (film, pictures, one sentence) travels left as the page scrolls; 2 to 4 screens. For rooms, a range, a timeline.
- **The ground tells time.** The ground colour follows the story: morning to night, surface to depth, cold to warm. One main ground and at most one other, changing at a chapter turn, scrubbed over about half a screen; never back and forth section by section.
- **A drawn explanation.** A diagram or map that changes shape with the scroll while a figure counts beside it. Pinned 3 to 4 screens.
- **A stack.** Items of equal rank (prints, cards, plans) arrive one over the last on a pinned stage, each a little rotated, one per screen.

Start the experience in the hero where you can: the hero's subject keeps moving through screens 2 to 4 instead of ending at the fold.

## Mechanics

- **Scrub, do not play.** Everything in a stage follows the scroll position, smoothed lightly (the value eases toward its target at about 10 to 15% a frame). Nothing in a stage runs on a timer except small loops inside a picture.
- **Pin** with sticky positioning inside a tall track: track height = stage height + 100vh per beat.
- **Depth.** Pictures move at 0.85 to 0.92 of the scroll speed, cut-out foreground pieces at 1.1 to 1.2. One depth system for the page.
- **Words that fill in.** A sentence of 12 to 30 words at 2 to 4vw goes from 25% to full opacity word by word across 60 to 80% of a screen of scroll.
- **Load.** The hero picture settles from scale 1.08 to 1 over about 1.2s; lines rise out of a mask 60 to 90ms apart. After that, entrances stay small (12 to 24px, 0.5 to 0.7s).
- A smooth wheel helps scrubs feel even on desktop but is optional; pins and scrubs must work with native scroll. Off on touch and with reduced motion.

## Hand-overs

Scenes overlap; a section must not simply end at its own edge. Choose two or three of these and use the same ones through the page.

- **Slide-over.** The next scene is a panel that rises over the held one, often with rounded top corners (16 to 32px). The most common move.
- **Ground change.** The colour shifts while the subject is still on screen.
- **Shaped mask.** The next picture opens through slats, a disc or an arch that grows to the full screen over 0.6 to 1 screen of scroll.
- **Grow to full.** A small film or card scales up until it is the viewport, then becomes the next scene.
- **Carry.** The subject of one scene stays and becomes part of the next: the product shrinks into the specification view; the picture becomes the ground.

## The phone

The phone gets its own composition.

- Keep the main stage if it reads at 390px: object on top, words under it, pin 20 to 25% shorter.
- Otherwise replace it with a sequence: full-width picture or card, heading, two lines, repeated per beat. A sideways strip may stay as a strip with panels one screen wide, or become a stack of full-width cards with the title over the picture.
- Type: statements 7 to 10vw, display 17 to 21vw, captions 14 to 17px. One column. Pictures edge to edge or with an 8 to 16px margin.
- Ground changes, slide-overs and filling words stay; cursor effects go.

## Always

- One material for the whole page: one light, one grade for photographs, one or two type families.
- Pictures are cropped by the viewport edge or by a deliberate shape, never centred in a card with a caption under it.
- One move that belongs to this client only. If the same stage would fit any other client unchanged, it is not finished.
- Every stage has a still fallback, pauses off screen, and with reduced motion shows its beats as a plain sequence.
- Every rule in this skill outside the house rules and the never list is a default. When a scene needs to bend one (its own width, a heading larger than the h1, a picture touching the next picture), write `Bend: #<id> | <what> | <why>` in `.taste-skill/copy.md` and build it.

## Where good pages still fall short

Blind reviews of pages built this way against the studied ones named the same gaps again and again.

- **A small picture alone in a large ground** (a postcard in a void). A picture is full bleed, large beside the words, or one of a composed group; never centred small on a flat field.
- **The practical part as a white slab.** The form, prices and booking keep the page's ground, type and scale: a designed scene, not a template block dropped in at the end.
- **A 3D object that reads as computer graphics:** a plastic sheen, no environment in the reflections, thin effects. Metal needs an environment, varied roughness and a contact shadow; water and steam need body.
- **Stock that reads as stock:** generic interiors, recognisable landmarks, grades that do not match. Fewer pictures of one place in one light beat many.
- **Software pages with the UI only,** on a flat pale field for screen after screen. Give the screen scale (cropped by the edge, one part close up), a second material (a photograph of the world the product serves, a ground colour) and keep it big.
- **Untidy hand-overs:** a leftover strip, a heading clipped under the bar, a tooltip stranded over the next scene. Look at every frame of the scroll, not only the resting positions.
