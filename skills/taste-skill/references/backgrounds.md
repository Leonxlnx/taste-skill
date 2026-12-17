# Backgrounds

The PLAN names the page ground and any band or chapters. Quiet pages use at most two section grounds. On tech pages, the effect line can also name a still treatment for a visual.

## Palette grounds

- **Page.** `--bg` is the base. Use the ground from the dealt palette or the client's own colours.
- **Tint.** `.ground-surface` uses a tint in the same hue family, four to nine OKLCH lightness points from the page. `start.mjs css` derives it if needed.
- **Inverse.** `.ground-inverse` uses the palette's contrasting ground and ink. Follow the section map in the PLAN.
- **Brand.** `.ground-brand` uses the brand colour. Keep the ink legible. On a place, check every word on this ground reaches 7:1. On a calm page it is one muted section at most, as the colour idea line deals it (`grounds.md`, the rule; the gate's `accent-wide`), one whose content fills it, never under a form (`form-slab`, `block-empty`).
- **Accent.** A calm page's palette deal takes no neon accent (a mint, lime or cyan of OKLCH chroma .17 at lightness .6, or .12 at .8; a magenta of .17) and an accent that sits with the page's light: warm photographs or renders (the plan's grade warm, or a brief that names warm light: a lamp, candles, a fire, a sauna) take a warm or a neutral accent, never a green, teal or blue beside amber light (r24 Nordlicht: a mint button by a lamp lit in amber, "cheap and app-like"; `scripts/lib/calm-colour.mjs`). `swap-palette` keeps to the same rule.
- Grounds change in big blocks at the section edge: never on `.wrap` or a wrapper, no border-top or
  rule between sections, no band inside a section (a box of 80% of its width or more with its own
  ground holding the heading), no inset coloured box standing in for a ground. A frame holding a
  visual is fine.

Use the `grounds` line from `start.mjs plan`. Repeated grounds and changes take their spacing from `layout-v4.md`.

## Other kinds: one ground idea from the client

Product, service and place (site-kind other) get one ground idea a page, made from the client's own
material, place or product: a treated photograph, the material close up, light on a real surface,
the place as a map, the brand mark as one big crop (`assets/grounds`, `references/grounds.md`,
`scripts/ground.mjs deal`). It fills the hero as its picture and may return in one band or the
close; the sections between are flat CSS colour, and photographs elsewhere are shown as they are.
Never a texture for its own sake, a decorative gradient (a hard-stop two-tone included), glass,
`backdrop-filter`, gradient mask, halo, or shadow or tint on the interface. Never run `pick.mjs`
for them: its `index.json` still lists grounds for product, service and place, and those are not used. A product page with site-kind tech is dealt as tech. A hardware object may take the quiet mist named on its plan behind the object alone. This rule is about grounds and panels. A picture inside a section (a drawn object, a device, a product window, a stand-in for a photograph) is not a ground: it keeps one light, three tones and its contact shadow (`craft.md`).

## Tech: the CSS grounds

Sixteen grounds drawn in CSS (no WebGL) in `assets/backgrounds`. Link `backgrounds.css` after
`system.css` and `cards.css`; load `backgrounds.js` plain at the end of `<head>`. One class on a
section or the hero's wrapper (`<section class="section bg-halo">`); `stage` only as `<div
class="bg-stage">` around one visual card; `paper` on `<body>` and `topglow` around the nav and hero
set no tokens, the thirteen section grounds set the page tokens so cards and buttons work unchanged.
Ink keeps 7:1 and muted 4.5:1 on every palette (`check.mjs` measures it). `index.json` holds each
ground's mood, roles, pairs, avoids and sections.

- **Soft:** `mist` colour wash; `halo` light behind a heading; `ruled` fine grid on the container's
  edges, clear behind the heading; `dots` dots in the margins; `arcs` rings rising, for the close;
  `liquid` a still mesh of colour ellipses.
- **Hard:** `grain` tint with film grain; `dusk` one tone melting into the page; `band` the lit
  ground's second tone; `field` a grainy gradient (a sand-coloured tile); `photo` a photograph layer;
  `horizon` a dark band with a lit rim; `deep` near-black with a cool pool of light.
- Use the PLAN’s ground for each section. For a kit swatch comparison, `assets/backgrounds/pick.mjs` samples the CSS library independently. Its sample does not add grounds to a page plan.
- **The effect rule:** a ground with grain, dither or texture (`grain`, `field`, `stage`, `deep` or `liquid`) uses the page’s effect slot. All section grounds stay still.
- **The lit ground** (`<html data-ground="sand|sky|sage|painting">`) is tech only: behind UI, in a
  closing band, in `footer-statement`; it is the tone of `band` and `field`.
- Direct the crop beneath words on a photograph as in `photos.md`.
- **Tune:** `--g-hue` tint, `--g-k` strength, `--tone` second tone, `--halo-x`/`--halo-y`,
  `--stage-w`. Tints lean to the accent, never violet.
- A ground never changes a section's height (`layout-v4.md`); a soft one fades over 120px, a hard
  one keeps its colour on the whole box; a panel takes `bg-inset` on the `.wrap` lines.

## Tech: code-drawn grounds, how they look

Calm and specific as a studio photograph: one light, one palette, grain you notice only up close.
Mix the palette's ground and ink with the second tone (`--tone`) in OKLab (`color-mix(in oklab, ...)`, `oklab(from ...)`), never in OKLCH: Chrome reads a grey, cream or slate (chroma 0.02 or less) with its hue as none, which counts as 0, and the mix turns pink. Keep ground chroma under 0.12. A gradient is built light first:
a radial with four to six stops in one hue, then grain (4 to 10%); every dark gradient gets a static
dither; never a two-stop linear gradient as decoration (linear only as an edge fade inside a
visual); a two-tone seam is a hard stop. Grain only inside the one effect: one tile made at load,
never animated, never over UI, text or photographs. Recipes, all still:

- **Lit studio sweep:** behind a cut-out or a UI window: an elliptical radial (50-60% x 40-50%,
  centre 35-42% down), a faint floor bounce, grain 4-6%, a soft contact shadow.
- **Corner glow:** a dark footer, closing band or pricing card: a radial near one corner, radius
  110-130%, five eased stops so no ring shows.
- **Painterly field:** under a UI window or a closing band: four to six large ellipses in the tones,
  blurred 60-120px, drawn 10% oversize and cropped, grain.
- **Spotlight floor:** a hardware stage or a dark hero on a dark page: a light pool 70% wide, a
  blurred shadow running away from the object, side vignettes.
- **Product-colour wash:** a hardware card or model switch: a radial from below in the product's
  tint; it cross-fades on a click, never on scroll.
- **Woven tile and ordered dither:** one texture a page at most: a band, the footer, a technical
  panel.
- **Grid marks** (dots or plus signs at column crossings, 12-18% ink) only on one dark technical
  band, a data panel or the footer, never over text. A hairline ledger (header cells, a line-up,
  footer frame) is 1px repeated sibling rules at 12-15% ink, never between sections.

A dealt show gradient replaces the ground in its named hero, panel or close. It is dealt to the hero only when nothing fills the hero: a hero with the product window, a full-bleed photograph or a game's world takes it on the closing band instead (behind a product view it is the glow `mockups.md` bans). The closing field is a dark ground: it stands in a close on the page's ground or on the dark opposite ground, never in a close dealt the brand colour or a light ground of its own (one ground a band; the plan drops it there). Keep other section grounds plain. Follow the command and text zone on the plan.

A gradient's colours are the page's own: every stop is a palette token (`--bg`, `--surface`, `--accent`, `--p-inv-bg` and the rest) or a `color-mix()` of two of them, never a stock blue-violet, navy or neon written as a hex. `tools/gradient.mjs --from index.html` reads them from the page; a hand-written hero, panel or band gradient mixes the same tokens. A gradient never takes the place of a close's photographs: a close with pictures keeps them on the page's ground (the plan drops the closing gradient then).
