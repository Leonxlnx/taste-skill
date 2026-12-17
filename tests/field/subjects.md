# One subject, five openings

A workshop offers stitched flags. The maker has no photos or wordmark. Each flag has two different bands chosen from five cotton colors and one number. The page lets supporters preview a flag and save a picture.

In five isolated builds of the same brief, all five agents chose the same slanted block lettering, three put a flag against blue sky and all five used red above navy. Two used the same first title in the same position. Varying the layout alone left several important decisions to the same model.

## What to look at

Compare how [Yardsale](https://www.awwwards.com/sites/yardsale) shows a hand working a bag with the mechanical detail at [Bastion Cycles](https://www.awwwards.com/sites/bastion-cycles). At [Keanis](https://keanis.co.uk/) the close view and the wearer share the opening. Look for what each framing tells you about use, scale or material. Then close the references and compose with the actual project.

When several samples fit the brief, use their order in the brief with `--pool`. Keep supplied work and the existing identity. For a new name the selector can suggest a construction, from plain upright type to a drawn cut. For a new image it can suggest a viewpoint. The page still has to make sense at both widths. If the proposed camera angle hides the feature that matters, change it.

## Repeatable check

```sh
node tests/field/subjects.mjs --full
```

The test holds the subject, title, pool of five possible leads and candidate layouts fixed. It draws five together for each of 512 seeds. It checks replay by ID and seed, the effect of reversing candidate order and whether the same kinds of decisions repeat. No browser, client work or user history is involved.

| Check | Batches with five distinct choices |
| --- | ---: |
| Layout shapes | 512 |
| Starting samples | 512 |
| Name treatments | 511 |
| Viewpoints | 507 |
| Main button treatments | 510 |

The opening drawn first was showcase 99 times, afterimage 95, spectrum 98, sampler 110 and stage 110. All 64 pairings of name treatment and viewpoint appeared. These counts describe the selector for that fixed test. A rendered site needs a separate visual and interaction review. Fresh processes without shared history can still repeat.
