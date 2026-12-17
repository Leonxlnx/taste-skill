# What changes on a phone?

A photographer wants a visitor to notice the gap between a door and a shadow. Cropping to the door may fill a narrow screen beautifully and lose the point of the photograph.

We compared [598 pairs of public views](paired.tsv). In 170 pairs the main change was a stack. In the rest, the strongest change was a move, a new crop, fewer elements, a replacement or very little visible change. The useful question is what the viewer needs to see together.

## Starting with a relationship

| What we saw | Try it on a different brief | How to tell it failed |
| --- | --- | --- |
| [Kéré Architecture](https://www.kerearchitecture.com/) places one building across two fields of color. Their boundary turns horizontal on a phone. | Show a folded lamp across a light and a dark area. Put the hinge where the light changes. On a narrow screen put the light above the base. | The base or the range of the arm disappears behind a label. |
| [Concrete](https://www.concretemanagement.ch/fr) keeps two cities equally visible, even when the interiors move above one another. | Give a rehearsal studio two equal views with a piano in one and a drum kit in the other. Fit both names and entrances before the first scroll. | Someone can take the second studio for a description of the first. |
| [Shahnameh Forever](https://shahnamehforever.com/en) splits a neighboring caption around the whole painting on a narrow view. | Put the maker above a coat and its fabric weight below. Preserve the entire silhouette, then let people inspect the weave separately. | A line of copy costs the garment its hem. |
| [Petzl](https://www.petzl.com/de/de/) gives each audience its own photograph on a phone after using one shared panorama. | For a dance school, keep the same rehearsal on desktop. On mobile, give each class a different moment that shows its pace. | The clips could trade names. |
| [The portfolio at moisez.com](https://moisez.com/) takes small pictures out of the gaps in the large words and gathers them under the heading. | Place two stages of a print process beside the words they explain. On a phone make the two impressions easy to compare at one scale. | The sentence stops making sense without the pictures or one print hides the other. |
| [Linear Method](https://linear.app/method) changes the text alignment on a phone. The illustration keeps its center. | In a guide to bird calls, align species names with the index. Keep the two sound traces registered to the same point in time. | The traces shift with the length of the name. |

These observations describe captured frames. Live editions, language and regional variants change. All examples in the middle column are hypothetical. Use the relationship only when the actual work calls for it.

## Where a default becomes a habit

In five independent attempts at the same exhibition, the large desktop titles came back at −0.055, −0.047, −0.065, −0.040 and −0.049 em. Their line heights ranged from 0.91 to 1. Each build had received a different starting value between −0.010 and −0.030 em. All five tightened it. The same brief and model can make different compositions converge on the same lettering.

In the public set, 57 of 390 desktop headings with a recorded font size of 30 CSS pixels or more had letter spacing at or below −0.04 em. Of those, 36 also had a known line height of 1 or less. That gives us a reason to compare the lettering at the font’s own spacing. It does not set a maximum. One word in a poster alphabet, two lines of German with accented capitals and a menu at 16 pixels need different checks.

| Recorded field | Desktop median | Narrow median |
| --- | ---: | ---: |
| Heading size in CSS pixels | 60.1 (456) | 36.1 (460) |
| Letter spacing in em | −0.0067 (456) | −0.0084 (460) |
| Line height relative to size | 1.059 (439) | 1.080 (441) |
| First text link or button in navigation, CSS pixels | 16 (453) | 16 (315) |
| Letter spacing of that item in em | 0 (453) | 0 (315) |

Parentheses give the number of available values. On 448 pairs with a measured heading at each width the median ratio of narrow to desktop font size was 0.61. The visible heading can change between widths. A crop can put a different line first.

## Try the same material on two small screens

A second pass through the phone views exposed a shortcut in our own layouts. Eight arrangements put the same name in eight positions on desktop. All eight sent it below the photograph on a phone. Compare with the same photograph, text, menu and typeface. Then change one thing, such as the length of the title.

- [SculptureCenter](https://www.sculpture-center.org/) keeps a narrow margin for its name. [Theo Hue Williams](https://www.theohuewilliams.com/) turns a vertical name across the top. Try a short venue name beside a view through the entrance. Once it takes several lines to read sideways, return it to horizontal type.
- [Les Intranquilles](https://www.lesintranquilles.com/) keeps the stagger between books. [Guido Pardini](https://guidopardini.com/) enlarges one selected work. Try the first relationship for browsing, the second for inspection. Check that the selected work and its neighbors stay identifiable.
- At the [British Library](https://www.bl.uk/) and [Donmar Warehouse](https://www.donmarwarehouse.com/) a destination moves to a lower corner. On a film page try giving the still the top edge, with the caption and working links immediately below. Tab through them as well.

Run `node tests/frame.mjs` to check the actual heading text positions. We found “Play example” breaking inside a word after adding a play icon and real button padding. The test lays out each opening with an icon, padding and German labels at eight widths from 320 to 1,440 CSS pixels, including 760 and 761. It checks every word in all four bundled fonts. A second title, “Nachbarschaftswerkstatt”, can break across lines. The menu, supporting fact and action still have to fit with their words intact. Check the actual copy and line breaks again after choosing weights and crops.

## Five openings from the same material

A move from left to right on a wide screen can disappear completely on a phone. To see where that happens, run `node tests/field/rotation.mjs`. It uses ten example briefs, 100 seeds per brief and five draws per seed. The selector can only draw from the supplied candidates. To try shorter lists, the test moves the starting point one place each time and takes the next five, six or eight entries, wrapping around.

| Candidates | Five different desktop shapes | Five different phone orders before | After reworking the CSS | Considering recent phone layouts | With wider actions |
| --- | ---: | ---: | ---: | ---: | ---: |
| 5 | 498 | 248 | 501 | 538 | 533 |
| 6 | 793 | 235 | 472 | 643 | 627 |
| 8 | 1,000 | 176 | 402 | 891 | 872 |
| All 10–12 | 1,000 | 164 | 363 | 1,000 | 983 |

Each cell counts sets out of 1,000. Desktop counts held across these runs. The phone comparisons use the CSS and selector at `ac78e787`, the revised layouts at `63eca793` and the revised selector at `c91e2937`. At `63501fc7`, moving actions onto their own row in several openings gave long links room at the cost of some repeated phone orders. To repeat an earlier run, copy the same test to that revision.

Desktop shape is a broad label. The phone test reads the grid rows in the emitted CSS. It keeps the menu, title, main work and related work, ignores caption and action cells, and counts a role once per row. It cannot see the crop, alignment, actual size, type or motion. Five choices with three different shapes will still offer at most three shapes. Keep a wider list when the extra choices genuinely fit.

## When the next choice would force a repeat

A photograph can take its name in several places. A second design might need its name below the photograph. If both go in the same batch, spending that placement on the first photograph can waste a chance to see another layout. The first draw stays fixed for a given seed. For later draws the selector checks which desktop shapes can still pair with distinct phone orders.

Here are the same runs with that change. Menu and motion count the suggested arrangements, before anyone builds a page.

| Candidates | Five distinct phone orders | Five distinct shapes at both widths | Five menu arrangements | Five motion choices |
| --- | ---: | ---: | ---: | ---: |
| 5 | 551 | 311 | 331 | 122 |
| 6 | 666 | 528 | 395 | 185 |
| 8 | 904 | 904 | 502 | 240 |
| All 10–12 | 988 | 988 | 666 | 408 |

For the full lists at `63501fc7`, 613 batches had five menu arrangements and 274 had five motion choices. Keeping a wider range of suitable candidates matters more than fine tuning the draw. Only 311 of the shortest lists could produce five distinct shapes at both widths after the first pick.

Run `node tests/field/rotation.mjs --check` to compare each batch to the first draw alone and to the reversed list. Where a shape repeats, a separate search tries all the remaining combinations, including other title positions. It also checks 810 further batches of two to eight results including scheduling, reporting and image editing.

These are deliberately chosen examples for a regression check. The same examples informed the design. They cannot establish how often unrelated briefs will look alike, or tell you whether anyone will like them.

## Method and limits

We attempted 3,161 public addresses on 15–16 December 2026 UTC. A local Chromium browser captured 2,726 sets for visual review. We skipped failed loads, policy or host blocks, unavailable pages and timeouts. We viewed the opening at 1360 × 850, sampled later positions where scrolling worked and resized the same page to a 390 × 844 touch viewport. This misses mobile-specific startup behavior. Requests, media and waiting time were limited. We did not log in, accept prompts or complete flows.

Reviewers were agents working from local contact sheets. They set aside 1,976 unhelpful or ambiguous sets and 131 with only a usable desktop view. Among 619 candidates, we excluded one repeat, ten mismatched viewports, one pair away from the top, one with fonts still loading and eight with obstructed content. The remaining 598 pairs have distinct hostnames after removing www and distinct opening images at each width. Different hosts can belong to one company.

The `source` column records how we found the address. It includes 288 via [Awwwards](https://www.awwwards.com/websites/), 64 via [CSS Design Awards](https://www.cssdesignawards.com/), 24 via [Hoverstat.es](https://www.hoverstat.es/), 178 revisited from the [first study](first-views.md) and 44 direct selections. In total 182 hostnames also appear in the earlier study. Inclusion says nothing about an award, accessibility or how well a site works. This sample favors design collections and pages that still make sense with limited loading.

One reviewer recorded the strongest visible change in each category. Another choice could be defensible. Later views were available on 454 sites. For 440 the change was clear enough to describe. Still images do not establish animation, timing or behavior.

- **Opening** uses `type` for dominant lettering, `scene` for an environment, `frame` for a bounded work, `object` for an isolated subject, `quiet` for small type in open space, `index` for browsable entries, `cluster` for several arranged objects, `draw` for an illustrated world and `tool` for a working surface or example.
- **Later** uses `spread` for a new composition, `switch` for a new color field, `scale` for a change of viewing distance, `read` for sustained text, `repeat` for the same arrangement with new items, `hold` for a stable stage with changed content and `unknown` for insufficient evidence.
- **Phone** uses `stack` for columns becoming rows, `move` for changed placement, `crop` for a different framing, `reduce` for fewer elements, `replace` for a different image or mode and `same` for an essentially preserved arrangement.
- **Words** estimates text outside navigation and controls. We counted whitespace-separated tokens in visible text nodes, including a whole node if part intersected the viewport. Split letters, scripts without spaces, text inside artwork and overlapping elements can distort the count.
- **Type measurements** use computed CSS on the largest visible h1, h2, h3 or element with heading role and the first visible text item matched in navigation. The menu sample can include a home link. Styles on nested elements, clipping and fallback fonts can make the rendered result differ. Sizes and spacing were rounded to a tenth of a CSS pixel before conversion. A dash means unavailable. Normal or unresolved line height gets a dash. Zero tracking includes normal spacing.

Run `node tests/field/paired.mjs` to check the table and reproduce the aggregates offline. Only the observations and measurements live here. The published skill does not need the table or any third-party page to run.
