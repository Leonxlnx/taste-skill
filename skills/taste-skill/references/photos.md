# Photographs

On quiet pages, check aligned 1440 × 900 screens, including the last partial screen. At least three in four show the section’s subject. A product window in HTML, a photograph from the ladder, a drawing on a drawn page, a figure from supplied numbers, a map, a document or a named logo can carry the point. Use another view for another claim. Decorative shapes, icon tiles and unrelated photographs add no evidence.


## Choose the picture

1. **The client's own pictures.** Start with the photographs, art, screenshots or renders supplied with the brief.
2. **A built picture of the thing itself.** Show the product UI in HTML or build a chart or scale from the data; start here for a software claim. A drawn page (a game without art files, a mascot app, an illustrated brand) draws the product, its output or its world in one style; a photographic page never takes a drawing in a photograph's place (house rule 6). Read `subskills/illustrate/SKILL.md` for a drawing and `subskills/data-picture/SKILL.md` for figures. Finish whatever you build to `craft.md` and compare it with its pair in `assets/craft/pairs/`: an idea drawn in flat shapes at a third of its frame is not yet a picture.
3. **A photograph whose subject fits.** A stand-in can show a landscape, street, material, hands at work or a room of the right kind. A room needs the whole room or the building. A detail belongs beside a whole view. Never another maker's product, carrots for breakfast, a pillow for a room or mood beside prices. If no frame shows the claim, build its picture or leave it in type.

For photographs, write `data-source` and `data-subject` on the image. For a picture of an attachment and its companion screen, put `data-subject` on the bought part, so the phone crop checks that part. Sources include `client`, `commissioned`, `phone`, `supplier`, `illustration`, a library id or `stand-in`; a picture rendered in code (a 3D still, a product render) takes `data-source="render"`, so the photograph checks leave it out. Keep one picture language across the page (photographs or drawings, never both) and use real logos.

## When the place matters

Check the whole opening at both widths. A side photograph, a poster frame or a new mobile crop can make the same location claim as the lead. Check the original caption, event, date, place and photographer. A photographer’s profile location says where they live. It does not identify a particular shot. If the assignment names a place, use a verified view from there. When that fails, narrow the claim or choose another frame. For portfolios, keep someone else’s work clearly attributed. Do not present it as a new commission.

For a local check run `node <skill>/scripts/material.mjs check index.html --place "Oakland"`. Omit the site-wide place on a page about several places. Put `data-photo-place="Oakland"` on individual `img` elements where the page makes that claim. Keep a verified `where` in the matching `credits.json` record, for example `"Oakland, California"`. The credit can be a record in the array from `material.mjs` or the `photos` list from `photos.mjs`. Add alternate filenames under `files` if you make sizes yourself. Copy only a location established by the original source.

The check reads static local image paths under the HTML folder. For an app, save the rendered DOM there first. It counts the fallback, responsive alternatives and art-directed `picture` sources in order. `matched` means a record exists. `listed` means the requested place is also listed. `notes` identify candidates by position starting at 1. `also` counts further variants in that record with the same issue. `no-credit` means the row could not be found, `place-unknown` lacks a recorded place, and `place-not-listed` asks for a manual comparison. It cannot verify the scene, rights or authorship. Check background images, remote assets, video and client-side image proxies separately.

## Where to find a photograph

The library supplies licensed detail photographs of hands, tools, materials and processes. `photos.mjs pick` normally caps them at one in three pictures. For a place with no client files, `--draft-lead` allows a lead and lifts the cap. A deal is a set of candidates. Look at the actual frame before using it.

If the brief names a region, pass `--place "<region>"` or `--brief BRIEF.md`. A landscape of that region can lead. Use `--own-land` for land sections when the brief says the business uses that land. A live search can supply a street, a room of the right kind or the material the page names. Do not claim stock depicts a named client's work.

For a project case, show the client’s photograph when supplied. Otherwise use a whole interior of the right kind, identify the reference in the case and list it as a stand-in in the report. A plan can explain the change beside that picture. List the client shots needed to replace stand-ins. Where no photograph of the right kind exists yet, build the section type-led or around the product's UI and name the file to shoot in the build report, never on the page. Never a grey box, never a drawing in a photograph's place. For a guesthouse ask for each whole room from the door, the building, the breakfast as served and a daylight detail. For a workshop ask for the bench, a hand using the tool and the finished piece.

## A product without photographs (PH-04)

Show what it does and what it is made of: its UI or output built in HTML, its dimensions and specs as type, a material or workshop photograph. Without the client's photographs, a stand-in photograph of the right kind of product, unbranded (linen bedding for a linen shop), listed under “Client must supply”. A drawing of the product belongs to a drawn page only (an illustrated brand; `craft.md`, Drawn objects), never in a photograph's place. For variants, tie each swatch to its matching picture and price. Use a supplied render or the product-render helper when the brief asks for 3D (`effects-objects.md`). Cropping the badge off someone else's product does not make it the client's. For the shot list, ask for the product whole, its use and the parts named in the copy.

**A shop whose brief gives no photographs of its goods** (a potter's plates, a roaster's bags; a shop with a door and a product page alike) never stands in for them
with generated textures, noise, glaze swatches, gradients or drawn squares: a grid of those reads as placeholder
swatches, not products. Do one of these:

1. **Photographs of the same kind of goods as marked stand-ins**: plain stoneware plates for a potter, from the library
   where it holds them or a live search (`photos.mjs search "stoneware plate" --out .`), unbranded, each
   looked at full size, `data-source="stand-in"` on the image, credited in the one footer line, and each listed under
   "Client must supply" with the photograph of the client's own piece to shoot in its place. On a tech or software
page they carry sections, never the hero. On a shop's or a physical product's page the hero shows the product (the
gate's `product-shown`): pass them as `--has photo,pictures:<n>` and the plan deals the hero with them, one marked
stand-in of the same kind of goods at 60% of its frame or more; the other sections and scenes still plan as if none
were in hand. They count as the page's photographs: the plan deals a photograph idea for the hero and never the 3D
product turn or a drawing of the same goods beside them (house rule 6, `three.md`). Without them (no `--has photo`)
the plan may deal the 3D product turn as the hero's picture when the brief names a shape the kit renders; then no
photograph of the same goods goes anywhere on the page.
2. **The product's real shape drawn**, only on a page whose picture language is drawings (`craft.md`, Drawn objects),
   never on a page of photographs.
3. **No picture**: the goods as type (name, size, price, glaze in words) in a list, beside one photograph of the
   workshop or the material.

A glaze or colour choice is a small chip next to the photograph of the piece, never the piece's picture. On a page of
photographs the gate WARNs a product grid pictured by gradients, svg textures, noise or a canvas [product-texture], and
FAILs a drawing in lines (seat circles, leader lines, a dot grid) beside the photographs [line-diagram]: one picture
language a page.

## Live search (stand-ins for what the library lacks)

In the full kit, if you already found a specific photo on Wikimedia Commons, use its public JPEG title.

~~~sh
node "<skill>/scripts/photos.mjs" search --file "File:Example.jpg" --out .
~~~

Paste the title from the file page. Leave out the URL and search terms. The command checks the file metadata directly. A busy search service is reported separately from a search with no suitable photos. With JSON, check `failed` before interpreting an empty list. A direct lookup allows a photo of a sign as the subject of a study. The same source, rights, resolution and subject checks still apply. Inspect the picture and the source page before using its ID. Credit the photographer and distinguish a proposal from commissioned work.

When a place needs several views, find a **specific public Commons category** for the setting. Check its first batch of up to 50 files in one metadata query.

~~~sh
node "<skill>/scripts/photos.mjs" search --series "Category:Footbridge at March railway station" --count 4 --out .
~~~

This keeps one group of at least two eligible JPEGs with matching artist credits and capture dates. Numbered views of one subject can stay together. The limit is 12 by default and `--count` takes 2 to 50. Try a narrower category or a known `--file` if no set qualifies. Only use public titles. The API receives the category name.

Check each original. A matching credit and date can still give you two locations or nearly identical frames. Read the file description for corrections to the title. Choose a view that establishes the place and a closer one that shows something new. Check the light, subjects and credits. Then run `fetch` with the IDs you kept. No pictures download during search.

A living maker (handmade goods, a studio, a workshop) gets today's pieces in use: on a table, in hands, on the wheel, in the kiln room, a shelf of the range. Museum catalogue shots (museum, dynasty, period, accession, century or an old year in the file's title, categories or credit) are left out unless the brief is a museum or antiques; a bleed or stage picture is 1600 px or more on its long side.
Thrown and turned goods (pottery, stoneware, porcelain, turned wood, blown glass) without the client's own photographs are dealt the three kit's thrown piece: the open collections hold no right stand-in for one studio's pieces, so photographs there show only use and setting, and only where a right one exists.

`photos.mjs search` asks Wikimedia Commons for photographs (JPEG, 1600 px wide or more; CC0 or public domain, never
CC BY or CC BY-SA; files named as paintings, drawings, maps, logos or posters left out, one file of a series in ordinary keyword searches) and keeps the
results in `.taste-skill/found.json` under `--out`, so `fetch` and `credits` take their ids (`f` and a number) like
library ids. `fetch` reads an entry only as `search` wrote it (an `f` id, a Commons file and its Commons page, no
`files`): an entry made or changed by hand is skipped with a warning, and `credits` skips a credit whose links are not
its source's own (Commons, creativecommons.org, Unsplash). With `--trade` and no words it runs the trade's own search words:

| Trade | search words |
|---|---|
| gym, climbing hall, boxing | climbing gym, gym interior, dumbbells |
| clinic, dentist, physiotherapist | dental clinic, dental instruments, treatment room |
| pizzeria, wood-fired kitchen | wood fired pizza oven, pizza dough, pizza peel |
| yoga, pilates, spa, wellness | yoga studio, yoga class, pilates studio, sauna interior |
| pottery, ceramics | pottery wheel, pottery studio, ceramics workshop |
| an interior design studio, interiors, home styling | living room interior, kitchen interior, bedroom interior, dining room interior (no people, no restaurant, bar, hotel or shop: those results are left out; with none left, the section is type-led until the client's photographs arrive) |
| a studio (art, design, photography) | artist studio, design studio, photography studio |
| bike shop or workshop | bicycle workshop, bicycle repair stand, bicycle mechanic, city bicycle, cargo bicycle |
| hotel, guesthouse, inn | hotel facade, guesthouse, hotel room, hotel bedroom, inn exterior (the building and the rooms: never the library) |
| wedding | wedding ceremony, wedding table, wedding bouquet, wedding reception, wedding rings |
| restaurant | restaurant kitchen, restaurant interior, chef plating |
| workshop by craft | woodworking workshop, blacksmith forge, workshop tools |
| bakery, cafe, florist, salon | the trade's own: bakery bread, bakery counter, baker dough; coffee shop interior, espresso machine; florist shop, flower market; barber shop, hair salon |

Search for the actual subject in two or three plain words, such as “bicycle workshop” or “linen weave”. Use `--count`, `--min 1200` for a row picture, or `--orientation portrait`.

Every result is a **candidate**: open its page and look at the file full size. Keep it only when it shows the subject
sharp, in plain colour; no readable name, sign or logo of another business (a hotel's name on its facade, a club's
name on its wall: drop it or crop it out); no face shown as the client's staff, guests or customers; no landmark
passed off as the client's place; one light and grade with the rest of the page. Write its alt text new (the file's
title names someone else's place). It is a **stand-in**: the report lists it with the photograph to shoot in its
place; nothing on the page says so; its credit goes in the one footer line like any other.

## Against the claim, not the keyword

Each photograph is picked for what its section's heading says, never for a word in it. In testing
the pictures matched their keyword and contradicted the page: five other headphone models (two
with cables) on a wireless page, latte art for "roasted on Tuesdays", 40 people in a "small-class"
studio, pillows and a lamp for "the rooms", a sauna "by the water" with no water, a coffee sack as
a design studio's "work", the same oven twice in a row.

- **The plan writes one line per photograph:** `heading says X, picture shows Y`. Y must show X:
  "Rooms from €95 / the double room with its bed and window" passes; "Rooms from €95 / a pillow"
  fails. Change the picture, never the heading to fit it.
- **A product page:** never another model of the product, never the opposite of a feature (a cable
  on a wireless page, a full-size bike on a folding-bike page), never a colour the brief does not
  sell. Every colour the swatches offer is a picture the swatch shows: one frame the swatch changes, or small pictures side by side; never a full-width picture a colour, stacked down a phone.
- **Rooms.** Show the whole room or building. A detail belongs beside the whole. For work, show the client's finished work. For a workshop, show the process. For a menu, show the named dish as served.
- **Products.** Match each product in the copy notes to a supplied or built picture. Keep the name in the alt or `data-subject` when it describes the picture. Use a library or search frame only for the subject it truly shows.
- **Missing files.** A room can have its bed, view, size and price in a list. A studio can show a dimensioned plan. A game can use a scene built from the brief. Record any client file still due (`sections-library.md`, client-slots).

## Pick and fetch

```bash
node <skill>/scripts/photos.mjs list                       # trades: detail frames dealt by default, land, can lead
node <skill>/scripts/photos.mjs list --places              # the place names the library knows, for --place
node <skill>/scripts/photos.mjs pick --trade bike --shop --sections repairs,parts --pictures 14 \
     --history .taste-skill/history.json
node <skill>/scripts/photos.mjs pick --trade cafe --sections hero,bar,bar,coffee,coffee,beans,beans,hands --draft-lead --pictures 12 \
     --history .taste-skill/history.json                                                     # no client photographs
node <skill>/scripts/photos.mjs pick --trade guesthouse --sections hero,breakfast --pictures 12 \
     --draft-lead --own-land --place "Westfjords, Iceland" --history .taste-skill/history.json
node <skill>/scripts/photos.mjs search --trade "yoga studio" --out .                       # what the library lacks: stand-ins
node <skill>/scripts/photos.mjs search "linen weave" --count 8 --out .                     # a material detail
node <skill>/scripts/photos.mjs fetch <ids> [--hero <lead id>] --out . [--big id] [--lqip]   # run from the project root
node <skill>/scripts/photos.mjs credits --out . --write     # the footer line and credits.html; --text for a report
```

- **Order and places.** `pick` prints its follow-up `fetch` with the script's absolute path (forward slashes, quoted when it holds a
  space) and `--out .`, so it runs as printed from the site folder (from elsewhere, give `--out` the site's path). `fetch` writes the files into `assets/img/` under `--out` (the project's own folder, `--dir` changes it; `--out .` from the
  project root, so the markup says `assets/img/photo-<id>-1200.webp`), and prints the `<img>` or `<picture>` to paste (the hero with `class="hero__bg"` when the plan's hero is one its
  photograph fills, and `data-op-picture` when the plan deals an opening that moves it); if the
  folder it prints differs, use that one. `credits` reads the page, so run it last, after the markup references the
  photographs: before that it exits 1 with "none of the fetched photographs is on the page".

- `--trade`: cafe, bakery, hotel, bike (--shop only), food, florist, workshop, studio, office, shop, books,
  outdoors, wellness, farm, wine, bar, interior, logistics, barber, salon, gym, clinic, pizza; a brief's word works (roastery, bread, inn, bookshop, yoga studio, blacksmith). No trade for a
  restaurant, a ceramics studio, a patisserie, a jeweller, a goldsmith, a locksmith: its own photographs, else
  stand-ins from a live search (`search --trade restaurant`, the table above), else type. A **workshop**
  names its craft (`--trade blacksmith`, `weaving`, `letterpress`): only that craft's frames are dealt, so a smith's page
  never shows a weaver's loom; no craft named, nothing is dealt.
- `--sections` takes subject words in page order. Repeat a subject only when distinct views are useful. For `rooms` a finished page leaves the slot open: supply a whole room or building, with any detail beside it. An empty deal leaves the choice of a built picture, a better source or type.
- **Rooms** (`room`: a living room, a kitchen, a guest room, a café, a laid restaurant table, an empty meeting room) are dealt to `--trade interior` (an interior design studio, a renovation firm) and, for every other trade, only with `--draft-lead`, as stand-ins the report lists. Each trade's rooms and details come from one shoot-like set (`set: stock-2026-12-…`), so a page keeps one light.
- `--pictures N`: how many pictures the whole page carries, the client's own included (12 if not said). At most N/3
  library frames are dealt, earlier sections first; the later ones come back empty and say so. With `--draft-lead`
  the cap lifts: every section that is not text gets a frame when the library has one.
- Only photographs rated 7 or more, with no whole figure, no animal, no vehicle, no landmark and no mood frame (a
  curtain or plant shadows, a sky, fog, an aurora, a waterfall, a viewpoint), are dealt. A frame the curators or this
  review held back (`weak`, with its reason in `photos.json`) is never dealt.
- **The hero and the close** take a frame rated 8 or more, never one marked `soft`: `pick` deals only such a lead and
  marks every frame `close: yes` or `close: no`. A snapshot (someone's parked car, garden chairs, a flat grey sky) never
  opens or closes a page. A trade with no such frame deals no hero: the hero is the client's own photograph, type or
  the product's UI, never a row picture blown up. A live search result opens or closes a page only when it is that good.
- **A soft frame stays small.** A frame marked `soft` (out of focus at full size: the long table m61911937, the rusty
  chain) is never a picture 60% of the screen's width or more: no hero, no bleed, no band, no held stage grown to the
  width. `pick` never deals one, `fetch` refuses it with `--hero` or `--big` and prints `SOFT` and `data-soft` on its tag
  otherwise, and the gate's `photo-soft` FAILs one shown that wide (r26 Osteria f10-11: the soft long table across the
  full width at #private, "a blurred table photo"). A live search result looked at full size and found soft is left out.
- **Named projects.** When the brief names two to four projects, rooms or buildings in one list ("small public
  buildings: a village library in the Waldviertel, a timber kindergarten in Graz, a former brewery turned music school in
  Linz") and the page names them, each gets a photograph of its own at one size for all (one row, or one held stage
  whose steps are the projects), its name in the picture's alt and `data-subject`; a stamp beside a bleed is two sizes.
  Each picture shows the whole of it: the building from outside or the room as a room, never a wall, a window or a
  material standing in for it. `photos.mjs search` searches a named project or a kind of building whole ("music school
  building") and leaves out files whose titles name only a part or a material; a project with no photograph of its own
  is listed for the client to shoot, and the page leaves it out rather than show a wall. The gate's `named-pictures` FAILs
  a named project with no picture, or their pictures in more than one size (r26 Feld: two of the three never got one,
  the music school a brick-wall close-up; r25 Feld: a stamp of the brewery beside a full-bleed kindergarten).
- **No subject more than twice on a page.** `pick` counts the frames already fetched into the page's folder
  (`assets/img/credits.json`, found by `--out` or beside `.taste-skill/history.json`) with the ones it deals, and never
  deals a third of one subject or a frame already on the page: six glasses of wine are one picture shown six times.
- **One grade a page.** Every library frame on disk carries a measured `warmth` ((mean red - mean blue) / 255) and `luma`
  (`photos.mjs measure`). `pick` keeps a page's frames within 0.08 of its first frame's warmth where the library allows
  and says when the set spans more; `fetch` then grades the set into one light (below). A blue sky never sits on a
  clay palette; a search result joins the page only in its light.
- **One light a page** (clean-6a; r23 Osteria: a tagliatelle nest cut out on studio white beside dim evening rooms, "two
  grades" to both critics). The plan deals one band, `plan.json grade { id, light }`, named on its `one light` line:
  daylight or low light (a place that lives in the evening: a wine bar, a dinner kitchen, a hall with nights a week),
  warm or neutral (none on mono). `photos.mjs measure` keeps each frame's mean L*, b*, near-white and near-black shares
  and the white of its outer ring (`lib/photo-band.mjs`): daylight is L* 68 or more or a cut-out on studio white, low
  light under 38 or 45% near-black, the rest fits either. `pick --band low,warm` leaves a frame outside the band out (a
  warm band takes nothing under b* -4, a neutral one -10 to 16). A cut-out on white is the product's own shot: it sits
  only beside photographs of the same light; on a low-light page it stands on the page ground with its white taken out
  (a transparent WebP or PNG), which the gate does not judge, or it is left out.
- **One grade, made by the skill** (clean-8b; r24: Osteria's builder regraded its stand-ins by hand with ffmpeg and
  scored best for its pictures, Kalkhof's stayed in two grades: an orange sauna at b* 33 beside cold white eggs at -1).
  `fetch` grades every photograph of the folder into the plan's band by default (`--no-grade` leaves them as they
  come), solved as one set (`lib/photo-grade.mjs`): white balance toward the band's warmth (mean b* 5 to 14 on a warm
  page, -2 to 7 on a neutral one, a third of the way to the middle), a frame far more colourful than the set calmed
  toward it (never under 0.62 of its colour), the tone toward the band's light (mean L* 46 or more in daylight, 66 or
  less in low light; never on a cut-out on studio white), one soft shoulder on the highlights. A correction a printer
  makes to a set of prints, never a look: the subject keeps its colour, a white stays white. The originals stay in
  `assets/img/original/` with `grade.json` (what each one got); `photos.mjs grade --out <site> --undo` puts them back.
  The client's own files: `photos.mjs grade --out <site> assets/img/rooms-1200.jpg ...` (every width of one picture
  gets the same correction). The gate's `photo-band` FAILs a photograph outside the band as graded (b* 3 to 16 warm,
  -4 to 9 neutral, and the light): grade it, or swap one the grade cannot bring in (a dim room on a daylight page).
  A mean hides a split frame (clean-9c; r25 Kalkhof: a sunlit farmhouse under a blue sky, graded to b* 5.1 and so
  inside the warm window, "breaks the grade on dark brown"): on a warm page a photograph whose cold part (b* under -12:
  a blue sky, a blue cloth) is 15% of it or more in a set whose median holds 5% at most is off the grade, which no white
  balance mends; `grade` says so and `photo-band` FAILs it: swap it for a frame of the same subject without the sky.
- **The land is only ever the client's own.** Library land is a draft stand-in, dealt only for the region a `--place` or the `--brief` names (as the lead; `--own-land` adds the land sections).
  A photograph's source names its places, the most exact first (Westfjords, Iceland), and a frame is dealt when its
  most exact name is the client's place, or the client's place is a broader one it lies in. `--place Westfjords`
  deals the Westfjords; `--place Iceland` every photograph of Iceland; `--place "Reykjavik, Iceland"` neither the Westfjords nor
  a frame tagged only "Iceland" (a broader tag than the client's place is never dealt); names match whole, so "Senjavegen"
  is not Senja. Several places go in one value: `--place "Iceland; Norway; Faroe Islands"`. A place the source names
  overrides `--setting`; `--setting coast,mountain,...` only narrows frames whose source names no place. On a finished page it
  never deals land by itself; in a draft (`--draft-lead`) it deals unnamed land whose terrain it names in full (an alpine valley,
  a hut in snow, a trail for `--setting mountain,snow,forest,field`), listed as stand-ins. With a `--place` and no photograph of it, the land sections stay empty.
- Frames marked `moodOnly` (the file names a business, or it is another's named room) are never the client's room,
  counter or product: not the lead, not dealt to a trade that has its own premises (cafe, bakery, hotel, bar, bike,
  florist, workshop, food, shop, farm), and into a mood or interior section only for the rest.
- `--draft-lead`: a lead may be dealt (a sharp landscape frame of the trade's lead subjects; a latte-art close-up or a
  soft, hazy older file never opens a page). A hero the library cannot fill comes back empty: never a row picture blown
  up. `--own-land`: see above. `--detail-only` is accepted and does nothing: it is the default.
- `--commons-only`: Wikimedia Commons files only (the credit line then reads "Photographs via Wikimedia Commons").
- `--tone light|dark`, `--mono` (black and white, one deliberate frame), `--shop` (every make).
- `--trade logistics` (a port, a forwarder, a haulier) deals container yards, cranes and quays with no readable line name. A workshop's crafts include `sewing` and `leather`.
- `--trade barber` (a barbershop: one shop's shoot, hands and backs only), `salon` (hair, beauty, nails), `gym` (a gym, a climbing hall, a boxing club), `clinic` (a clinic, a dentist, a physiotherapist) and `pizza` (a pizzeria, a wood-fired kitchen) deal the work close: a clipper at the nape, a hand on a hold, instruments on a tray, the fire in the oven, a pizza on the peel. A sauna or bath house is `wellness`, which now holds the sauna's benches, stove and stones. Their whole rooms (a shop floor, a bouldering wall, a dental chair, a sauna) are rooms: dealt only in a draft, listed as stand-ins. A face, a posing body and a plated menu dish are never dealt.
- `list` gives current trade counts. Look at the pixels before accepting an id. `hands` can yield a desk detail and `breakfast` may yield one ingredient. Neither proves a whole scene. Treat placement hints from `pick` as suggestions and follow the actual crop.
- **Variety:** the seed ranks the deal (a frame rated 8 or more has a head start of 0.3 in a 0-1 draw, not a place at the top), so a cafe's or a bike shop's deals differ from seed to seed; a trade with only a few frames (books 3, wellness 4) returns the same set in every seed, in a different order. `--history` varies the deals of one site: pass it every time, and a frame dealt before goes behind the fresh ones. **Across folders**, recent frames and palettes are shared by default: `pick` and `fetch` keep the frame ids of every build in the skill's own `.taste-skill/recent.json` (`TASTE_SKILL_RECENT=<file>` names another file, `TASTE_SKILL_RECENT=off` turns it off, `--no-recent` leaves it out for one run), and a frame another build used lately goes behind the fresh ones of its subject, the most recent furthest back, so two cafes built in two folders show different frames where the library has them; when it has none left `pick` says so, and a live search fills the rest. A frame marked `soft` (the rusty chain on a cassette, bike) is dealt only when no sharper frame of its subject is left, and never leads.

## Place them

- Give each photograph a job. Show the whole, then the construction detail at a different scale. For six or more photographs read `subskills/image-direction/SKILL.md`.
- Line the main frame up with the wrap or take it full bleed as the section ground. Try an overlap within the picture area; no shaped mask or arched corner (retired: r23's arch on one picture read as random), every photograph square or the one soft radius. Keep one light and grade across the set. When photo-set finds mixed looks, grade the whole set with photos.mjs grade and check the result again. Use the PLAN's corner treatment.
- **One photograph once.** Every photograph file appears once on the page, in any crop, the footer and an opening's crossing photographs included (`photo-repeat` FAILs a second showing). A close calls back to the hero in words (its line answered) or with the object itself; the hero's photograph returns only as another frame of the same subject the client supplied (r23 Osteria: the stand-in nest in the hero, the close and at the page's foot read as filler).
- **Rooms** show the whole room or building, with a detail only beside a whole view. A menu or price list can stand on type.
- **Words on a photograph** can sit on a calm part on every page kind. Check text contrast at desktop, tablet and phone crops. When the subject moves under the words, change the crop, use a solid panel or move the words onto the page ground. The place hero’s foot form allows a bottom scrim up to 35% on the lowest 40% of the picture. Keep other crops clear. **Calm, in numbers:** under the hero's headline, and under any heading of 48px or more laid on a photograph, the picture (read with the words hidden, any scrim in place) spans under 25 L* from its 5th to its 95th percentile, or changes by under 1.5 L* on average from one pixel to the next: a wall, a sky, a shade, a dark ceiling. A ground that does both, a bright sky beside dark timber, a van under a poster-size line, is busy, and the gate's `hero-busy` FAILs it (r25 Feld: the hero over its facade, 44 L* and 2.7; the statement over the blue van, 34 and 2.7). A scrim counts where it calms the ground under the words below that, measured through it (a scene's copy of the words hidden too); a scene's shade that leaves it busy does not.
- Give a full-bleed photograph carrying words a phone crop in `<picture>`. Check that the visitor can still recognise the subject at 390.
- Keep a cut-out of the client's own product on one ground. A supplier image belongs with the item actually sold.

## Show them

- **At a sensible size.** A picture sits in the grid in a frame at a steady ratio: `<figure data-ratio="4:5">` (people, plates, objects), `"3:2"` (rooms, work, places) or `"16:9"` (a wide view, a film), the picture covering it (system.css). Edge to edge only in a section the plan marks `data-bleed`: the hero and at most one more. Two pictures side by side share one ratio. The gate WARNs `picture-bleed` when more than two sections after the hero show a picture over 90% of the screen's width and 70% of its height.
- **Each in its own place.** Two photographs of two sections keep the sections' air between them: never flush, never one pulled over the other by a negative margin or a bleed into its neighbour (r23 Osteria: the wine photograph's foot ran onto the dining room's, "a picture over another picture"). One picture over another only in a dealt collage, its crossing piece marked `data-overlap`; the gate's `picture-overlap` FAILs the rest.

- Paste the `<img>` fetch prints. **What a library file is:** WebP, always a 1200 wide, some also a 1600, 1800, 2144
  or 2400 (list them with `list --trade`; the largest is the frame's own pixel width). The older Unsplash and Commons
  frames are downloaded at 500, 960 and 1280 (1920 for the hero) and converted to WebP when `ffmpeg` is on the path,
  else kept as JPEG. `fetch` leaves any file over its cap out of the `srcset` (hero 400 KB, any other 250 KB) and says so,
  so the 2400 of a busy frame often does not ship; it then prints the page estimate against 2,400 KiB, the figure
  `perf.mjs` FAILs above. **The hero's 2x at 1440 (2880 wide,
  PH-27) is not in the library**: the library hero is the largest file within 400 KB (1200 to 1800) and looks soft on a
  retina desktop. Another reason to replace it with the client's own.
- A hero (`--hero id`): `sizes="100vw"` (Recipe 3's top photograph is full width; never a vh term, which sends a tablet
  and a 3x phone to the largest file), `fetchpriority="high"`, eager, and a 780x975 (4:5) crop for the phone in a `<picture>`
  `<source media="(max-width: 639px)">` (needs `ffmpeg`; subject inside the middle 342 px via the frame's `focus`;
  without `ffmpeg` the img's sizes get a phone term that covers the same 4:5 box). Both carry `data-phone-fill`: keep it,
  so a place hero's photograph grows on a phone into what its words leave (`layout-v4.md`, the place hero). A hero
  photograph of your own gets it only when its phone source covers 4:5 at 390 (else it stays 4:3: shown taller, a 4:3
  file is blown up and FAILs `photo-upscale`).
  At phone widths, `photo-crop` warns when an image with `object-fit: cover` shows less than 60% of
  its source area. Check that the subject still reads in the crop. Adjust the frame or give the
  image a phone-specific source if needed.
  The checks render at 1x, so at phone widths `photo-sharp` warns when the largest file a picture offers (its `srcset`,
  or the phone's `<picture>` source) gives under 2 file pixels per CSS pixel: a 3x phone shows it soft. Offer a file
  twice the shown width.
  Every other picture is `loading="lazy"` and `decoding="async"`, `width` and `height` set, `sizes` set to the shown
  width. `--big id` adds the largest file to a full-bleed band only when it is within the 250 KB cap; `--lqip` puts the
  picture's 24px colours behind it.
- A photograph in a menu, a tab panel, a carousel or a sideways row keeps `loading="lazy"` in the source like every picture below the fold: the kit's `system.js` turns every lazy picture eager once the page has loaded and the browser is idle, so a row that moves sideways (where the browser's own lazy loading may never fire) has its files before it is reached, and perf still reads the source as lazy. Without `system.js`, load such a row's pictures eagerly with `fetchpriority="low"`. Only a kit scene's own stage pictures load eagerly in the source (the scene's script needs them), and perf counts a copy of one file once. Set `object-position` to keep the subject in the phone crop.
- **Show the complete photograph.** Keep individual photos free of blur and of masks or zooms of your own: the hero's dealt entrance (a settle from 1.06 to 1.08), the quiet picture fade every other photograph takes (14px, 600ms; `motion.md`) and the plan's one dealt picture move or scene that holds it are the only moves a photograph takes. Shoot 1440,
  1024, 768 and 390 and look for any empty frame (a grey, blank or half-loaded frame counts): an empty ground is a fault.
- Keep decorative halftone, dither, duotone, grain, glitch and canvas effects on non-photo grounds. The one exception is a treatment the plan deals as the picture idea (halftone or dither on its cue words: a press, a developer tool; duotone only when the brief asks for it by name), applied to every photograph alike; the deal never gives one to handmade goods or food, whose colours are what is sold. Photographs keep their own colour: the brand colour goes to type, buttons and one ground, never over a photograph, and the plan's grade follows the subject, never the accent (r23 Feld: a cobalt duotone turned a timber and brick practice into blueprints). Use a corrective grade only to bring a mismatched photo set to a common light and warmth (photos.mjs grade, which fetch runs).
- Keep the linked picture still and change its border or title underline (`motion.md`). Apply the corners from the PLAN.

## Credits and words (PH-38, CO-22)

A work, project, room or product may have one `.fact-line` beside or below its picture: name, place, size, year or price, up to 60 characters. Use supplied project facts. With unnamed work, caption the kind of work and list every stand-in and section first under “Client must supply”. Leave out captions that explain, apologise or label the picture (“illustration”). See house rule 1 in `copy.md`.

**Credits** go in one footer line linking to the credits list. `photos.mjs credits --out .`
prints the line, "Photographs via Unsplash and Wikimedia Commons" (the sources used, never the photographers; at
most 110 characters), and the list; paste the line in the footer and the list on its own page: `--write` makes `credits.html` in the site's legal-page shell, `--href <page>` points the line elsewhere. The list gives each photographer, licence and
source page, `adapted` after any frame cropped beyond its frame (`--adapted id`). A
public-domain frame (the Public Domain Mark) is listed with the Mark's page and its photographer still named. `--text`
prints the same line and list as plain text for a report. Every word on a page is live text, never baked into an image.

## Never

- Never pass off another business's room, work or product as the client's. Faces in stock cannot stand for the client's team or guests. Keep the region and street true to the brief.
- Skip a stock detail chosen only for mood. Plain materials, a street or a landscape can show a specific claim. Leave gradients, grain and shaders off the photograph.
- The library's frames repeated across builds: pass `--history` every time, and leave the shared recent file on (the
  default; never `TASTE_SKILL_RECENT=off` for a real build), so a frame another build used lately goes behind the fresh ones.
- A live search result used without looking at it full size, with another business's name or logo readable, or left
  out of the report's stand-ins.

When a physical product lacks a photograph, the hero shows a stand-in photograph of the right kind of product (unbranded, at least 60% of its frame, listed under “Client must supply”) before its companion app; never a drawing of the object on a photographic page (house rule 6; a drawn page draws it to `craft.md`). At 390×844 check that the item and its connection remain visible.
