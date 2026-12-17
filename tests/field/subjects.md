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

## When five agents actually built it

These were separate Codex runs. Each agent got the same client request, the packaged skill and its own working folder. The client asked for the opening and one working configurator. Each agent built only those two parts in local HTML, CSS and JavaScript. No images or matching sites were supplied. Count the initial settings of the live preview, since some openings show more than one example.

| Skill revision | History available to `style.mjs` | Different ordered pairs | White numbers | Most frequent number |
| --- | --- | ---: | ---: | --- |
| `11a21622` | Separate | 1 | 5 | 10 on three flags |
| `827822ea` | Shared within this round | 1 | 5 | 10 on all five |
| `6d7e233f` | Shared within this round | 5 | 2 | 12 on three flags |

Both early rounds opened on red over navy. By the second, one design had a close view of the seam, one showed the stands and two drew mascots. None of the five agents used the optional pool of examples. In the third round the initial draw could suggest starting values. The pairs were sky over red, cream over yellow, navy over cream, sky over yellow and cream over red. All five headings still read “Custom football flags”.

This is a small diagnostic. The first comparison changed both the software and the history setting. Runs can overlap. A heading that names the product can be exactly right. Check the picture, the writing and the working example separately before changing the layout again.

<details>
<summary>Client request for the live builds</summary>

I run Flag Club, a small Bristol workshop. We sew custom flags for football supporters by hand. I'd like you to design and build just the opening of our new website and the working flag preview immediately below it. I want to see those two parts at finished quality before we do the rest of the site. People should get what we make straight away and want to try their own colours. We have no logo or photos yet. Write in normal British English.

A flag measures 120 × 80 cm. It has two equal horizontal bands of cotton and a white or black number from 1 to 99 stitched across both, in the middle. Available cotton is navy, sky, yellow, red and cream. Top and bottom must be different. The visitor can choose both bands, the number and its thread colour. Show a finished example to start with. I want a working reset and a way to save my own combination as a picture on my computer. There is no checkout or order form. This is a fictional business. The page has to run offline from a file.

</details>

## A separate writing test

For `bc970174` we asked five new agents to write the heading, supporting text and button for each of two clients. We supplied seeds 23, 26, 27, 28 and 29 for the first shortlist, rotating the order by two for the second client. This deliberately tested different writing prompts. The agents used the writing guide without building the sites.

For each client we got four different headings and five different supporting lines. All five picked “Design your flag”. Four picked “Choose your colours” for the pencil case. Read each line aloud with the picture in mind. Does the verb work with both objects? A maker can stitch a number across two bands of cotton. What does it mean to sew a colour?

<details>
<summary>Second client request</summary>

At Bend we sew flat cotton pencil cases for art students in Leeds. They are 22 cm wide and 9 cm tall. You pick one of four canvas colours (cobalt, rust, moss or navy) and choose a black or white zip. We stitch the zip into the top edge by hand and attach a loop of matching canvas to one end. The front has no lettering. Our site shows the result as you change the colours. People can download the picture. The site doesn't sell anything yet. Please write the opening of our product page in everyday British English.

</details>

The [heading and motion sample](gestures.md) covered the first 1,342 public addresses. A second pass for materials and viewpoints tried 63 additional addresses. Of those, 45 yielded both captures, including 43 from Awwwards listings. The same limitations apply. A capture can show a loading state or missing media. None of these sites, screenshots or assets are shipped as examples.
