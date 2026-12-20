# After the opening

[Vitsœ](https://www.vitsoe.com/us/606) changes from a furnished view to a drawing that explains the system. On [AAT architecten](https://www.aat-architecten.be/), a small print on the other side of a gap changes the distance between larger projects. [Pentagram](https://www.pentagram.com/work/mit-media-lab) switches between individual images and a group you can compare. Look for what changes in the work before picking a layout.

`--story` keeps the order of the questions for a task. It tries up to 32 arrangements of their evidence, keeping the first low-repeat plan that clears all checks or the lowest cost it saw. On wide screens it checks image scale and consecutive side-by-side layouts. On phones it also checks whether two headings meet at a section boundary. A user can still move or mirror a section in the editor.

## Reproduce the comparison

Run `node tests/field/sequence.mjs`. To compare older code, run the same file against the story modules from `89c095cd`. Use one task for each of the 19 paths, seeds 0 through 255 and a constant source string per path. Ignore the opening, copy, colors, motion and mirroring. Each row counts plans that contain at least one such run. Rows overlap.

| Repetition in a plan | 28 layouts | 40 layouts and whole-page selection |
| --- | ---: | ---: |
| Three wide sections in a row put text or a list beside media | 385 | 0 |
| Three in a row have the same maximum media span or the same text-only or list-only format | 544 | 0 |
| Four phone sections start with the same kind of content, either text, picture or list | 943 | 0 |
| Neighboring sections have identical phone grids | 168 | 0 |

All 40 layouts appeared. The smallest number of distinct phone plans for any task rose from 162 to 238 out of 256. The test changes the layouts and selection together. It measures the plans before an agent fills or edits them. Other seeds and handwritten sequences may repeat. The dashboard path keeps one working surface.

## Check what repeats at reading size

A different grid can still give a reader the same sequence of text and pictures. The latest check counts a main picture and adjacent detail as one view. It counts a heading or a paragraph as text, while choices and actions keep their own roles. A separate count looks for a second list occupying all six columns on desktop. A roster of titles and the totals in the final booking may both be necessary.

Run the same study file with the modules from `edb7d289` and the current checkout. Use `--check` only with the latter. These are counts of plans out of 4,864, before adding content.

| What the reader encounters | Earlier draw | With the new checks |
| --- | ---: | ---: |
| Two neighbors in the same phone reading order | 1,690 | 44 |
| More than one full-width list on desktop | 534 | 0 |
| Three side-by-side layouts in a row | 0 | 0 |

The least varied task produced 225 different phone layouts in 256 draws, down from 228. All 40 patterns still appeared. The checks trade a little variation **between** pages for fewer near repeats **within** a page. An edited order or a different task can still repeat.

## Check the result with material in place

`node tests/story-builder.mjs` fills wide and mirrored grids with a long heading, a caption and an image with intrinsic width and height. It measures both sides of the phone breakpoint. On a real site, check the following by eye too.

- Read the last line of one section and the first line of the next. Can you tell what each image belongs to?
- Try a high portrait where the drawing had a short landscape. The action should stay with its label.
- In a comparison, preserve the common scale or point of reference, even if that means repeating a layout.
- Put three prices under two date headings in a native table. Follow a row with your eyes. Check the first heading against the first entry. Try a much wider table at 320 pixels. The final price must remain reachable without scrolling the whole page sideways.
- Put a control before its answer on a phone. Keep its label, focus and last selection visible when a longer answer arrives.
