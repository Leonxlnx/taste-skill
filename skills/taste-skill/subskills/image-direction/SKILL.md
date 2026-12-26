---
name: taste-image-direction
description: Compose local photographs into an editorial sequence for a place, project or product. Use it when crop, scale and the relationship between frames can show more than a uniform gallery.
---

# Image direction

A photograph is composed, not placed. The moves are in `references/craft.md` under Photographs, each shown as first built and finished in `assets/craft/pairs/photo-hero.html`, `photo-set.html`, `photo-menu.html`, `photo-product.html`, `photo-project.html`, `photo-portraits.html`, `photo-fact.html` and `photo-grade.html`. Open the pair of your kind first.

1. **Read the pictures.** Open every file. Write one line for each: the subject in three words, where it sits, where the quiet area is (sky, wall, dark slope, empty table), and what the picture proves. A library photograph stands in for a reference, a material or a process, never for the client's room, product or people.
2. **Choose the one that carries it.** One photograph leads: it fills its section edge to edge or at least 60% of it and is cut by the frame on two sides (**One picture carries it**). Never a strip across the top, never a rounded box at 40% of the width beside the heading. A product stands on its own surface at the section's full height.
3. **Crop each one for its subject.** Set `object-position` on every image so the subject sits on a third and is whole (**Crop for the subject**). In a set, the same kind of thing is the same size in every frame.
4. **Put the words in the quiet area.** Set live type where the crop has least detail and break the lines so they stop before the subject (**The quiet area**). No flat veil: where small text crosses a bright part, one gradient of 120 to 160 px from 50 to 60% to nothing, under that text only (**Scrim only where needed**). If the crop has no quiet area, crop again or move the words beside the picture.
5. **Compose a set as one group.** Three to six pictures get three sizes, about four, two and one in area, on one grid with one gutter and shared outer lines (**Rhythm of sizes**). Grade all of them into one light with `scripts/photos.mjs grade` (fetch runs it), then check that whites and darks agree (**One light across a set**). Next to a whole room, building or dish set one picture three to four times closer, laid across the large one's edge (`data-overlap` on it), and the facts as a table (**Detail beside the whole**). People share one frame, scale, tone and baseline (**One series**).
6. **Tie each picture to a fact.** The road beside the directions, the drink on its row of the menu. Write one or two facts onto the thing itself with a ring and a hairline (**The picture proves a fact**; **Leaders to the part**). If the picture could be swapped with no change of text, remove it.
7. **Crop again for the phone.** Use `picture` with a source under 700 px: a frame of 3 to 4 or 4 to 5, the smaller file with the large one at 2x, its own position (**The phone crop**). Find the quiet areas again, since they move. Keep the subject free of text, labels on their things, and lead and detail different in size. Motion is transform or opacity on the kit's `--dur` and `--ease`, still under reduced motion.

Build with plain `<img>` in ratio-reserved boxes, intrinsic `width` and `height` from the file, `object-fit: cover`, the page's grid, spacing, ink and type tokens. Keep material colour when the colour is the evidence.

**Stagger.** Three to five editorial pictures take two or three ratios on a shared top line; each caption follows its own picture by 12px. Comparable goods share a ratio.

**Near.** One to three photographs inset 8px from the viewport, 8px apart, each heading and action on a quiet corner of its crop.

**Edge.** The words stay on the wrap and the image reaches one screen edge. Reverse sides on a repeat.

**Shot test.** For reach, fit, size or movement, name the two reference points that let the eye judge the claim and keep both in the frame. For an accessory, show the part the buyer receives and its connection to the host.

Until the photographs arrive, a frame holds a library photograph of the same subject (`scripts/photos.mjs pick` or `search`) or the section is built type-led; never a grey box and never a drawing, since this page is photographic (house rule 6). The file to shoot is named in the build report, never on the page.

**Reject** a strip of photograph as a hero, equal boxes for pictures that are not goods to compare, a picture cropped at its centre, a small photograph in a grey panel, several colour casts side by side, a veil over the whole picture, an inset covering the reason for the main picture, and a stock interior or face presented as the client's own.

**Deliver** a figure or section with scoped CSS and local images, alt text about the visible subject (empty for a decorative repeat), text assets below 60 KB and the one credits line `scripts/photos.mjs credits` prints (the sources only; authors, licences and `adapted` go on the credits page, `references/photos.md`, Credits and words). `example/` holds a studio layout with the shot brief for each slot.

**Check** with `node check.mjs path/to/index.html` for local paths, alt attributes and intrinsic dimensions. Then render at 1440 and 390 at device pixel ratio 2, crop each picture to itself and set it beside the finished half of its pair: is the subject whole, is the type on a quiet area, do the whites agree, is one picture clearly the largest? Remove a picture whose absence changes nothing.
