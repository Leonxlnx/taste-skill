# Moments

A moment is a smaller set piece than a scene. Every page already has its floor (entrance, reveals, hover: house rule 5) and its one big moment (a scene or a kit section that holds its stage: `motion.md`, The peak). A lively or loud page, or `--motion ask` when the brief asks for more, takes one moment besides, in another third of the page than the big moment.

```sh
node <skill>/scripts/moments.mjs pick --page service --motion ask --sections 7 --carry photos,steps --history .taste-skill/history.json
```

`--carry` describes the copy notes. Use `words` for a sentence or heading alternatives the brief already supplies, `list` for named items, `photos` for at least three photographs that show the claim, `steps` for a real sequence and `figures` for supplied measurements. An explicitly empty carry is empty. Without the flag, place, product and service assume photos. `--has` describes actual assets such as UI or film. `--count 1` re-deals one slot.

| Moment | Use it on | What the content supplies |
| --- | --- | --- |
| `photo-chapters` | A picture story | Three or four related photographs, each with a title and two lines. The steps scroll past a sticky photograph half the screen wide. On a phone each photograph flows above its words. |
| `pinned-chapters` | A process or product explanation | Two steps or short descriptions flow beside their frames. The frame, half the screen wide, sticks on desktop. Phones show each step with its frame. |
| `window-parallax` | A wide picture already in the section | A photograph with room above and below its subject for a small crop. |
| `closing-lift` | The close | A closing photograph, line and action. Light text needs a calm, dark lower third. Use a solid reading band if the crop is bright. |
| `word-highlight` | The lead or statement paragraph of the main claim, or the close's lead | `--carry words` and a statement of 12–40 words in a paragraph under a short h2. Mark the paragraph `.mo-wh__text`; never an h2, which holds 8 words at most. |

Headings reveal by line on every page (house rule 5); a loud page may give one heading the larger `lines-rise`.

By name in the brief only: `giant-type-pass`, `letters-assemble`, `iris-opens`, `line-carries-colour`, `liquid-type`, `cursor-spotlight`, `counter-rolls`, `headline-arrives`.

Not dealt (motion-1, the admired sites: 0 of 14 do either): `picture-develops` (a film effect with no beat of the story) and `liquid-hover` (no calm site ripples its pictures; a linked card's picture zooms 1.02 to 1.06 instead). Their folders stay for reference, marked retired like `iris-opens`.

Three states with fewer than 25 words each use buttons beside one frame. Use `data-compact` for longer captions that still show one small change. Mark the changing detail `data-step-detail` to keep it visible on phones.

## Mount it

Follow the section or inline host in the plan’s demo. Give its `data-moment` element the ID and its `data-moment-opts` the demo’s JSON options. Link `assets/moments/<id>/moment.css` in the head. The starter’s `system.js` loads the modules. Outside the starter, load `assets/moments/moments.js` once as a module. Keep all words and pictures in the HTML.

Quiet pages exclude `word-highlight` and `closing-lift`; `word-highlight` is dealt to a loud page only, never to a quiet or lively one (clean-10a: r26 Osteria's grey-to-white word reveal on an empty dark frame, "the stock AI trick"), and a kit section whose words light as they are read (manifest motion `scroll:words`) is dealt the same way. Keep rotating words retired at every temper. An eligible text moment uses the existing heading at its section’s scale. Only the page’s main claim may stand alone, once, with thin air. Keep a normal footer after a closing moment. Keep moments out of cards.

## Check every set piece

Film the live range at 1440 and 390. Keep one plain section between set pieces. Every frame preserves reading order, whole sentences and legible words. Check display type at 3:1 and body type at 4.5:1 against the pixels behind them. The effect must visibly change its host without moving the layout.

A stretch with less than 12% of the viewport different from the ground may last at most 0.15 screen; display type that fills its own statement screen is exempt while its words are on screen. An empty panel in a second colour still counts as empty. Allow at most one screen of held scroll per chapter with its own picture or per 25 words. Reveal anything to read or buy within a quarter screen and 300 ms. Use the client’s picture where a picture carries the effect. Its crop and the material in the brief must meet the part’s needs.

Animate transforms, clips or opacity. Keep per-frame custom properties off elements with more than 20 descendants. Never animate top, height, width or a mask image in a set piece. Without script and under reduced motion, show the complete content in ordinary flow.
