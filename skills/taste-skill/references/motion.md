# Motion

Every page moves, quiet pages too. Of 181 company sites in the library, 98 reveal headings by line, and most carry six to eight motion moves: 73 pin a sequence, 55 run a marquee, 47 scrub with the scroll, 43 use parallax. The motion is calm and finished: it shows how the page is built, then gets out of the way.

## The rule for every page

- **Hero entrance.** A stagger: the headline by line, then the lead, the actions and the picture. Write `data-enter="stagger"` on the `.hero`.
- **A reveal in every content section.** Heading lines rise from a mask, the content staggers, pictures reveal by clip or scale.
- **At least two scroll-driven moments** that suit the content: a pin with steps, scrub, horizontal pan, sticky stack, parallax, media scale, marquee, colour turn or counter. Shader and WebGL stay on tech and gaming pages.
- **Hover** on buttons, cards, links and pictures.

Timing: reveals take 600 to 900ms on `cubic-bezier(.16,1,.3,1)` (`--m-out-ease`) or `(.22,1,.36,1)` (`--m-soft-ease`), stagger 60 to 90ms, travel 16 to 32px. Never a bounce. Transform and opacity only.

## The attributes

Load `assets/motion/motion.css` after the component styles and `motion.js` as a module after `system.js`. Keep the starter's early `m-enter` mark for the hero. The finished sections in `assets/sections/` use all of these; start from one of them.

| Attribute | On | What happens |
|---|---|---|
| `data-enter="stagger"` | the `.hero` | Headline lines rise one after another, then each block after the h1 in its column (lead, actions), then the picture (`[data-enter-media]`) fades in as it settles from 1.08. |
| `data-reveal="lines"` | an h2 or a statement | Its lines rise from a mask, 90ms apart. |
| `data-reveal="up"` | one block | It rises 24px as it fades in, 800ms. |
| `data-reveal="stagger"` | a list, grid or row | Its children rise one after another, 75ms apart. |
| `data-reveal="scale"` | a picture frame | The frame fades in while the picture settles from 1.12 inside it. |
| `data-reveal="clip"` | a picture frame | A cover in the ground's colour draws up off the picture. |
| `data-reveal="count"` | a figure | The number counts up from 0 once, 1.4s (`data-m-count-ms` sets another duration). Write the final number in the HTML. |
| `data-m-count` | a figure in a `data-own` section | After a click on a control in that section, the number counts up from 0, 400ms. Two attributes, one job each: `data-m-count="1240"` names the final value (optional; the checker reads it, and it must match the number written in the HTML), `data-m-count-ms="900"` how long it counts. |
| `data-scroll="steps"` | a block of `[data-step]` items and one `[data-stage]` | Each step holds its own `[data-step-media]`. On a desktop the pictures move into the sticky stage and change as each step crosses the middle of the screen; the other steps dim. Phones, reduced motion and no script show each step with its own picture. |
| `data-scroll="pan"` | a block holding `[data-pan-stage] > [data-pan-track]` | A row of cards. On a desktop it is pinned and the page scroll moves it sideways; elsewhere it scrolls by touch with snap. |
| `data-scroll="stack"` | a list of `[data-stack-card]` | The cards stick one over the other; the one underneath steps back to .95. |
| `data-scroll="parallax"` | a frame with its own height or aspect-ratio, holding one picture | The picture travels `--depth` (96px) more slowly than its frame. |
| `data-scroll="grow"` | a full-bleed picture frame | It grows from an inset frame (`--from`, .76) to the full bleed as it reaches the middle. |
| `data-scroll="scrub"` | any block | It gets `--m-p` from 0 to 1 as it crosses the screen; write the transform in your CSS. `data-range` picks `cover` (default), `enter`, `exit` or `contain`. |
| `data-scroll="words"` | a statement (or its `[data-words]` child) | Its words light up in reading order as it rises, from 20% to full. |
| `data-scroll="marquee"` | a block holding `[data-marquee-track]` | The row drifts sideways (`data-speed`, 48px a second) and stops under the pointer. |
| `data-scroll="turn"` | a section on its own ground | It arrives on the page ground (`--turn-bg`, `--turn-ink`) and turns to its own as it reaches the upper half. |
| `.m-zoom` | a picture frame | The picture grows to 1.045 inside its frame on hover of the frame or its link. |
| `.m-line` | a text link | A line draws under it on hover. |
| `data-hover="lift"` | a card that is no link | It lifts 4px on hover, as a linked `.card` does. Buttons lift 2px. |

How it holds:

- Hidden and moved states exist only under `html.m-live`, which `motion.js` sets when motion runs. Without script, under reduced motion, in print and in the skill's headless shots (`shoot.mjs`, `inspect.mjs`, `consistency.mjs` run Chrome headless, which the runtime reads as a still) every part is in its finished place.
- Scroll progress runs on a CSS view timeline where the browser has one, else on one light rAF loop. Reveals use one IntersectionObserver.
- A block already on the first screen when the script runs stays as it was painted. Never fade content in from 0 with a scroll-driven animation: `words` stops at 20%.

## Controls and timing

Use `--m-ease: cubic-bezier(.4, 0, .2, 1)` for controls. Hover uses `--m-in` (130ms) and `--m-out` (150ms); press scales to .98 over `--m-press` (100ms). Tabs, accordion answers and menus use `--m-state` (180ms); dialogs and sheets `--m-sheet` (280ms). Keyboard focus has a visible ring.

## Show the product working

Give a visitor an action with a visible result. In a section marked `data-own`, a button can show a count of completed steps with `data-m-count` (its final value; the duration is `data-m-count-ms`) or draw a chart path with `data-m-draw`. Write the complete number and path in HTML. For a view the visitor drives with a control, name it: `data-m-progress="#wall-slider"` binds `--p` to a range or number input, a select, or a group of buttons with `data-m-value="0"` to `"1"`. With no script the view stays at `var(--p, 1)`, so draw that as the complete state.

A loop belongs inside the product window or media frame it explains. A loop over five seconds has a pause button inside that frame's corner.

## Never

A bounce or an overshoot, a loop on a background, heading or whole card, scroll hijacking, a pin longer than one screen per step, motion that hides words a visitor stopped on. Choose each motion part by its content in `interactions.md`.
