# 2.6 field notes

Thirty-four independent builds across eleven briefs surfaced different problems. A strong prompt without the skill produced the preferred first lamp page. A 2.6 build made a software demo more informative and another made a printed book easier to inspect on a phone. An interactive dashboard took longer with the skill. None of these observations predicts a success rate.

## What was compared

Fresh builders worked from the same material for each brief, using local HTML, CSS and JavaScript. No templates in the control, no network, image generation, third-party motion packages or live transactions. The control explicitly asked for art direction, an original interaction, responsive working controls, a browser inspection and a revision. The other builders followed the named version. The first two briefs had no product or brand assets. The next four supplied a day of bookings, five original print works, a course with seven winter photographs, and two weeks of readership data. The seventh used four unmodified Hiroshige prints with credits from the [Cleveland Museum of Art](https://www.clevelandart.org/open-access). The eighth supplied Andy Clymer’s three [Tilt](https://fonts.withgoogle.com/tilt) fonts, a catalog and the license. The print review desk used four sample jobs, nine SVG proofs and the previous revisions’ feedback. The sound portfolio used four original stereo studies, each with a matching isolated layer, cue times and fictional credits. Both shops used [Materials Variants Shoe](https://github.com/KhronosGroup/glTF-Sample-Assets/tree/main/Models/MaterialsVariantsShoe) © 2021 Shopify, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), a local viewer library and fictional stock for 27 variants.

The [review procedure](compare.md) used 1440 × 900 and 390 × 844 captures, detail crops, scroll sheets and the results of operating a common workflow. Independent model reviewers saw anonymized stills and three reference sheets per comparison for the lamp, tracing, print and workshop briefs. We checked their visual identifiers against the keys. The readership review used anonymous stills and an editorial analytics reference. The scheduling, museum, type, proofing, sound and retail comparisons report task observations. No human panel, hardware touch testing or production services were involved.

### Approximate elapsed minutes, including implementation and checks

| Brief | 2.5.5 | Strong prompt | 2.6 runs, in order |
| --- | ---: | ---: | --- |
| Reading lamp | 98 | 27½ | 27½, 23, 52, 39, 35, 38 |
| Request tracer | 100 | 33 | 30, 35, 28, 59, 42 |
| Rehearsal room board | — | 27 | 43 |
| Print portfolio | — | 48 | 50 |
| Winter workshop | — | 56 | 40 |
| Editorial analytics | — | 36 | 37, 28 |
| Online exhibition | — | 59 | 57 |
| Variable type feature | — | 48 | 47 |
| Print review desk | — | 67 | 32 |
| Sound portfolio | — | 43 | 46 |
| Single shoe shop | — | 42 | 34 |

The earlier version used the full kit at `6043aa2b`. The first four candidates on each marketing brief used portable snapshots at `612a4f21`, `0767795a`, `3375167c` and `517da75b`. The next lamp used `53a635fe`. The latest lamp, tracer and exhibition used `19a1ad16`. The board used `1a27a862` and the portfolio used `3375167c`. The workshop used `9db3ec78` and the reading reports used `53a635fe` and `19a1ad16`. The type feature used `ef6627c5` and the proofing desk used `31549d9b`. The sound portfolio used `81ce5644` and the shoe shop used `dc0d9f39`.

The times come from the builders' own logs. The computer was shared, process priority and the number of checks varied, and the 100-minute ceiling affected the older runs. The lamp's second gate round timed out with oversized media. The tracer passed its second round with warnings. Treat these as individual runs. The table cannot isolate a speed advantage or estimate cost.

### Size of the saved page

For each brief, count `index.html`, linked stylesheets and scripts including their static JavaScript imports. Count each file once. Summed over the first 2.6 run for each of the first ten briefs and the matching strong prompt, `o200k_base` with LF line endings gives 167,597 tokens for 2.6 and 233,584 for the strong prompt. Taking the largest 2.6 run per brief gives 180,838.

Packaging matters. The control sound portfolio bundled 6,230 tokens of generated data into JavaScript. The other loaded its measurements from JSON, which this method excludes. The first nine pairs alone totalled 152,675 and 209,991 respectively. These counts omit separate assets, abandoned code, revision history, context and tool calls. They cannot establish the cost or total token use of a session.

The shops came with three large, identical scripts including the encoded model. We checked their contents and excluded them from a separate count. The rest of the linked code totalled 16,773 tokens for 2.6 and 19,017 for the control. This excludes the prepared still images in the 2.6 build.

## What changed a decision

**Light.** The control's illuminated bend and purchase summary made a coherent product. The first 2.6 version showed the effect of dimming on paper clearly, but its silhouette was a mirror of the control. A second attempt kept the same desk, book and initial brightness. A later one used daylight and put the product between the two words of its title. The curved arm and starting brightness survived again. The initial blind preference covers those first three conditions. A second review compared the control to the third and fourth candidates. It preferred the daylight version for showing the metal and the light on the paper at different scales. The fourth framed the controls in a bent arm. All three used a similar lamp, desk and book. Three independent builders even wrote about the last ferry in the book.

**Latency.** The most helpful build let a developer remove a 780 ms wait and discover that the request improved by only 740 ms because another operation now finished last. Three builds used a very similar question for the headline. Two used an orange waveform. A later attempt let the visitor shorten three different operations and see which one made no difference. It offered a local trial and omitted an unverified setup command. The first four builds went to blind review. The strong prompt also produced a useful interactive timeline. A second reviewer preferred the three-operation demo over the strong prompt, the first 2.6 build and a theater seat search. The seats made for the strongest opening. Even these very different demos shared a black question, an orange highlight and a pale background.

**Scheduling.** With a mixed-case name search and a room filter active, try an occupied slot, then a 90-minute gap between two bookings. Undo and try to put six people in a room for four. Both versions handled the changes at three widths. At 320 px a persistent confirmation in the control covered the next booking until dismissed. The 2.6 version reserved space for the result and kept a full-day overview. The detailed schedule switched to a list on narrow screens.

**Print.** The control showed all five pieces on a rearrangeable desk and gave the fastest survey of range. The 2.6 version drew its wordmark to complete the space above a square record sleeve alongside a tall poster. In the book viewer a movable frame showed where the enlarged detail came from. That ability to judge a spread and its linework together on a phone decided the review. The phone opening could still signal the full range more clearly.

**Workshop.** A German photography school needed to teach a lesson before the visitor chose a date. Both builds put brackets around the same hut and almost identical orange suns above a mountain mark. The control slipped the headline behind a ridge and presented a clear inquiry summary. On narrow screens its final sticky photo covered the exposure adjustment after zooming until we scrolled back. The 2.6 version paired an enlargement of the hut with the wider scene. Following one detail at both scales on a phone decided the review. Both handled a sold-out date, a group too large for one date and a correction from three people to two. Neither brought the visitor’s crop back for the critique at the end of the day.

**Editorial analytics.** Both versions correctly showed more completed stories and a smaller share completed. Both used the same date strip, blue and hatched bars, dashed comparison line and stacking order. The control named the story behind a large change immediately. The 2.6 version showed that referrals to one story accounted for 71.7% of starts on Thursday. With that combination excluded from both Thursdays the rate for all other readings rose from 53.65% to 53.96%. That insight survived the phone layout and decided the review. We then verified that switching to the week preserved the combination. Over the whole week, other readings went from 54.51% to 56.30%. This describes the audience mix, without establishing cause.

**Exhibition.** The control let visitors compare all four works at a glance and trace the direction of wind with removable strokes. Its introduction paired an italic accent word with a small uppercase pre-title. The 2.6 page opened on just two works. Dragging a diagonal cut along the slope of the rain exchanged streaks for flakes. The title changed ink across the cut, and the visitor’s choice determined which work opened next. The first screen still requested 6.6 MB.

In each build we followed a hand reaching for a hat, enlarged the print, opened its credits and returned with the keyboard. We also chose all six pairs and reloaded each address at 1440, 390 and 320 px. Both retained the right full-resolution images, order, comparison and selected detail mode. The test originally assumed every print was horizontal. We corrected it to check the native dimensions in each museum record.

**Type.** Both opened on cream type against red-orange and set most of the magazine name in Tilt Warp. The control made the sign immediately editable and gave three illustrated storefronts their own settings. The 2.6 opening joined two live specimens around a street corner. The same crease flattened into the controls. A reader could compare one letter in all three faces, put their own words on the corner and reopen that particular sign. It took more scrolling to get to the controls.

We tried a diagonal drag and opened the CSS for `Grüße & 20%` at the two opposite limits. The font, text and rotations survived reopening a local link in both builds at 1440, 390 and 320 px. At these extreme angles the letters themselves overlap. We checked the files inside the downloads against the originals and used a stand-in for the clipboard. One author had written a separate font reader which failed on mixed encodings. The asset preview now asks the browser for the axes and draws each one against the same sample.

**Proofing.** The poster changed two dates but left the performer’s name as Karin after the editor asked for Kairn. Both builds showed the same letters in the same part of each version. The control measured nearby type to frame the pair. The first 2.6 build used crops specific to the job. At 320 px on the control, moving quickly from an approval to an earlier version of a different proof left a temporary confirmation over most of the new comment. Its side-by-side pass comparison stacked into two complete tickets. The 2.6 build showed the gate change clearly with a smaller combined view.

**Sound.** Both opened on the same piece, with a large blue stereo print to the right of a title on cream. Both used the same invitation to discuss a space. The control gave each piece a distinct color and a direct Play control. It used the familiar counter and italic serif. The 2.6 page drew both channels in different colors and kept the mix visible while the selected layer played. At all three widths, we checked the two channel buffers against each file, followed the gains during playback and reopened a shared moment in a fresh document. Both returned paused on the isolated voice at 7.79 seconds. The layout comparison missed how close the compositions were. Neither opening made much of where the music would be heard.

**Retail.** Both teams tilted the brand name, set LOOP behind a floating sneaker, split the controls off to the right and used red against cream. The control added a lens and a guided tour. The 2.6 builder slipped the two pull tabs into the two O’s. Both spots lined up on the phone as well. The control kept free rotation when WebGL was unavailable. The 2.6 builder used a set of stills and showed the selected pair from above in the bag, with an editable size.

We opened both pages from disk. Changing from Beach to Street cancelled the unavailable EU 42. The last Midnight 42 and two Beach 42s came to €414. We checked the stock limits against the supplied file, looked for an image change after touch and keyboard movement, reloaded, removed both lines and verified the size was available again. We repeated this at 1440, 390 and 320 px with WebGL enabled and disabled.

## Following up on repetition

The proofing desks both gave 264 px of a 1440 px window to the job queue. Each displayed one matched pair of details at a time. The layout comparison raised a similarity hint. In a separate 40-minute run at `3ae4252f`, we fixed the direction to give each comment its own pair. The opening showed three pairs at 1440 px and two at both 390 and 320 px. That made the spelling issue visible before touching anything. The queue moved behind a button and the phone needed a second view to see the whole poster. All three kept a draft on the right proof after switching jobs, retained a change request across reload, undid it, approved the corrected pass and moved to the next unresolved sleeve. The experiment measures visibility and workflow, with no human reading-time test.

The next two lamps both opened on a brushed metal edge. Scrolling carried the chosen finish into a complete lamp. One let the visitor rotate it. The other showed how the number of hours spent reading each evening changed the estimated years of use. A disc on a straight post finally broke the recurring bent arm. Both lamps still stood over a book on a dark desk and started at 74% and 72% brightness.

A different prompt for the tracing demo suggested the dispatch of a green crate. The visitor could follow it from a loading bay into the timing diagram and see why halving a 720 ms queue saved only 180 ms. Changing the setting and palette helped the illustration. **All five** 2.6 builds opened with a question. Even their independently chosen request times clustered between 1,200 and 1,241 ms. The next direction asks for words from the actual situation and keeps the sample timing in the trace.

We held the crate and the visitor’s choice steady in a separate 24½-minute run with `--seed 80` on `a4e96e1f`. The new headline described a crate arriving before its record. The example lasted one second. Yet both pages put copy at the left, a conveyor at the right and a dark timeline underneath. The logos were strikingly similar. Changing the illustration brief had done little to change the composition. This focused exercise is outside the table.

In a second targeted trial with `--seed 6` on `dbd0fa13` we changed the composition instruction and held the dispatch story steady. After 31 minutes the result put a loading bay against each screen edge and the choices on either side of the timing chart. The heavy dark panel disappeared. At three widths we checked the bar lengths and positions before and after each choice. The exported trace retained the 400 ms saving when read back. The headline became a question about two seconds. All three builds used almost the same three-bar symbol.

With the same seed and story on `3ae4252f`, the next builder spent 38 minutes. A declarative headline replaced the question and the opening put the timeline inside the loading bay. Caching by itself saved nothing. Dragging the crate across the scene too cut the example from 1,000 to 480 ms. Removing the cache then moved the finish back to 800 ms. The drawn spans and exported intervals agreed at three widths. Both versions placed heavy type above the scene on a pale ground. The comparison tool missed that repetition.

The same surface kept appearing across unrelated work. For each of the nine briefs, we took its latest independent 2.6 opening. At 1440 × 900 we sampled the top 81 pixels of each page. In eight of nine, at least 89% of that strip was near white, rounded to the nearest percent. We counted a pixel when all RGB channels were at least 226 and the spread was at most 23. The exception was the reading lamp. That describes the top strip alone. Some of these pages need a quiet workspace. We started testing a change in the way the lighting of a subject reaches the edge of a page, keeping working dashboards, supplied interfaces and datasets out of that experiment.

We tried a 29-minute dispatch build with the same seed and story, adding a direction to start in shadow and light up the active side. The crate moved from the edge to the center of the belt. The screen changed from near white to near black. Each bay lit up as the visitor tested it. Caching alone still saved nothing. Adding a worker instead saved 500 ms. The five spans survived export and reimport at 1440, 390 and 320 px. The centered headline and three-bar symbol were back.

A winter photography workshop offered another way to check the light. We repeated the hut and valley direction with the same seven images and `--seed 7`. In 30 minutes the new build took the dark timber through the top of the page and let a crop from the first lesson become the working surface for exposure. We followed that crop through a change in party size and a corrected draft. At 320 px a visitor still had to scroll to see the price and action.

We replayed all 465 pairs of 31 saved desktop and phone reports. The earlier comparison suggested 12 pairs to inspect. Checking the relationship of the title to the picture on **both** screens added four. It found all three pairings of the last three dispatch openings and the matching sound portfolios. This used existing geometry with no additional rendering. We developed the comparison on these examples. They tell us what changed here, with no estimate of accuracy on other sites.

Two further sound portfolios took 41 and 40 minutes with the same eight source files, facts, `--media work` and `--seed 3`. The first (`162d81d1`) connected adjacent sound prints through color. The second (`18ddbe75`) asked the builder to show the place or object behind the sound. Changing the facts recognized by the tool also changed its composition cue. This test cannot isolate the effect of one sentence.

The ferry ramps lit in pitch order, the shuttle paused, a sunbeam crossed the glass and a clock chimed. We checked all four event states on seek, the layers during playback, selection through a collaborator, a copied link and its exact return. In both builds we compared decoded samples against both channels of every recording at 1440, 390 and 320 px. That checks the signal and the interface. A listening review is still needed.

All four builders opened on the same ferry project, the first item in the supplied file. The new comparison raised no hint for the two fresh builds against each other, or the third against the second. The first screen of each still put the title at left and the large illustration at right on desktop, with the player underneath. Layout hints miss editorial repetition.

The next reading report put the key story and both weekly results on the first phone screen. The numbers checked out. A continuous graphic got wider as the audience shrank from 2,189 to 1,570. Its caption defined each width as a share of the preceding count. We changed the direction to keep the visual scale constant and label step percentages separately.

A separate 36-minute test pinned this revised experiment with `--seed 9` on `9b819d38` and the same data. The builder saw no previous designs or judgments. The new view used paired bars. We measured starts and finishes in the weekly view, the alternate metric and the Thursday selection. All plotted lengths matched the labelled count axis to within one CSS pixel at 1440, 390 and 320 px. The opening still shared its colors, headline structure and date controls with the preceding design. The comparison tool missed that resemblance. This targeted check is outside the table.

**Movement.** Browser recordings tested what the stills implied. Shortening a noncritical operation in the tracer moved a branch without moving the finish. The next selection changed which branch finished last. The daylight lamp simply scrolled off the screen to make way for a different picture of the same book. The stills shared a prop. The movement taught us little. The next lamp carried the chosen metal into a large view of the machined edge. The seat search moved four individual seats into their place in the trace. Shortening a 720 ms price lookup saved nothing. Halving the 640 ms seat queue saved 320 ms.

**Text over the product.** In a separate directed study we built one continuous 3D view of a reading lamp. The page put a white heading over the brightest part of a printed map. A check of the underlying CSS colors missed it. Changing the angle of the camera gave the heading a dark area inside the arch and left the map key readable at the next stop.

The optional `--strip` check now looks at the existing pictures where the heading letters should be. It flagged the failed view 900 px down and stayed quiet after the change. Replaying 42 previous builds also exposed two ways this could give bad advice. A name clipped beside a hand-drawn logo still had measurable text, and ordinary headings scrolled behind a pinned toolbar. We now skip those cases while keeping the entry view in scope. This is a prompt to inspect a particular frame. It can miss text and does not establish accessible contrast.

**Reading under the lamp.** Three more builders got the same fictional bridge on two broad piers in blue evening light. We used the portable version at `1c7b6737` as a starting point. On the first attempt (15 minutes) the viewer could drag the dial. The lamp lit an empty desk. In the second (38 minutes), changing the general direction about testing the product’s promise gave us a close look inside the curve. The desk was still empty.

The third (47 minutes) changed only the lamp experiment from the first attempt. It asked for a detail someone needs to read and a way to control the light there. The builder chose a Hamburg harbour print. We zoomed into the printed word Dockland, moved the slider by keyboard from minimum to maximum and sampled the rendered area inside that word. At 390 px the difference between the 5th and 95th percentiles of pixel brightness increased from 37 to 167 on an 8-bit scale. We also checked the finish through the zoom and order preview at 1440, 390 and 320 px. This is a simulated light and an illustrated map. The experiment says little about reading comfort or whether another builder would make the same choice.

To request the same starting point on this revision, pass `product "dimmable reading lamp machined from a single block of aluminium in three finishes" --invent --seed 3` to `direct.mjs`. These three runs are outside the table.

**Settings inside an existing app.** Two further builders added personal notification settings to a film review app. The existing header, project search, rules and 18 sample events were supplied. At `f3e55df6` the word “project” led to a board with advice to reassign work. The next experiment addressed defaults and exceptions. We held the short summary, `--media ui` and `--seed 13` fixed. The two runs took 33 and 35 minutes. These were two skill versions, outside the table.

The first builder recovered from the wrong suggestion. Each setting lined up with the events it affected. The second showed existing exceptions beside their defaults and let the user follow each one straight to its control. Both used almost the same tabs above a grid of switches, with a dark preview to the right on desktop.

Muting one documentary’s ordinary comments changed 17 events and 24 deliveries to 12 and 19. All three approval requests still reached both channels. In each build we changed defaults to match existing exceptions, reloaded and reversed the defaults. The exceptions held. We then let one channel inherit its default and checked the other stayed fixed. We compared the destinations and source of each rule with the input data, tried the existing project filter, and checked a warning with storage blocked. We used local files at 1440, 390 and 320 px.

**Whose work is it?** Four more builders received a Viennese architecture practice, three public buildings and no images or plans. The brief described a music school conversion. In the first run the tool suggested listening. The builder made a folding poster with original sound for each building. It took 25 minutes. The sound and folds belonged together, but a council still couldn't see a space.

With the same summary and seed, the revised direction prioritized the architects’ craft. The second builder made a section through a library (36 minutes). Choosing the readers’ version lowered the sill into a seat and changed the drawing of the people using it. A third, unprompted run with the revised skill (38 minutes) painted a red sky and let the visitor pick a building by its future occupants. Both chose a pitched roof, a bicycle, the window bench, a low coat peg and a door pull.

We changed only the last instruction from the second run. The fourth builder followed a reader into an open model (61 minutes). Moving the bench on a plan made the route longer. This was the most expensive study. It changed the point of view, yet the bench and coat peg survived. All three architectural versions put the studio at top left, links at top right and the building name at bottom left.

The tool now varies the architectural question when no material is supplied. For the same opening instruction with a section or a model, use `portfolio "Architecture studio, public buildings, music school conversion, first sketch"` with `--seed 13` or `--seed 71`. Supplied work skips these illustrative studies. None of the proposals establishes what the architects actually built.

**Film and lettering.** Two independent builders had three silent films from [NASA’s Goddard Space Flight Center](https://svs.gsfc.nasa.gov/14126) and a fictional planetarium programme. Both had the same tool for previewing the footage. The control used an italic word, a small uppercase date above the headline and a large Sun on the right. The skill version put a precise moment in reach from the opening. The glowing arc at 02:09 leads into the film. The viewer’s frame then becomes the projection under the two lighting conditions. The main arrangement was remarkably similar, right down to the domed symbol beside the venue name. The runs took 50 and 53 minutes.

We kept the second builder’s summary, seed and lighting direction. The third builder got a different instruction for handling film and the fix for seeking below. Now the title spans the frame, and the glowing arc passes in front of one letter. The phone crop meets a different letter. The first view reads as one image. The logo and color pairing are still close to the other two. This was a targeted test. It took 49 minutes.

Use `place "Planetarium night" --media film --seed 1702228665` to see the direction. Each composition can suggest a different use for the supplied footage. Check a time link after a fresh load, with and without a visit plan. Keep a saved plan out of the link. All three prototypes passed playback, keyboard stepping by a tenth of a second, link restoration and visit changes at 1440, 390 and 320 px on disk and over local HTTP. A test clipboard captured the link. Permission dialogs and sharing between different devices remain untested.

## When to invent material

A missing photograph tells us little about design freedom. In an earlier routing check the tool paired a folding bicycle with an hourglass and a vector editor with a bakery scaling a recipe. The facts about the hinge were still there, competing with an unrelated instruction. At `f3e55df6` we made invention opt in. Give the subject as a positive statement. Add `--invent` only for an open product shape or an open choice of customer for a software demo. Use the original commit to replay the earlier studies, which could supply that extra instruction automatically. A seed alone cannot reproduce a different release.

A fresh builder read the candidate instructions and prepared a call for each of 22 requests before seeing the results. The chosen category agreed with the study author on 22 and the invention decision on 20. Both disagreements had plausible readings. Who gets to decide the shape when a lamp has a specified material and no drawing? Can the person writing a fictional meeting transcript choose its industry? This checked the instructions, with one builder and no finished pages.

Two problems survived that decision. An audio player and a perfume bottle both got the same shallow bowl. A print magazine got advice for a printer. We added an experiment about the physical issue and a regression check for the ambiguous word. Repeated forms are still possible.

## Checking time

On the seat search, we ran a scroll capture and three offline tasks on desktop and phone. All 104 task steps passed. Four separate launches took 43.2 and 41.1 seconds. One launch with fresh storage per workflow took 40.4 and 37.2 seconds. These were two runs per method, in ABBA order on the shared machine. The difference measures those commands only. Building and revising the page took much longer.

In two desktop and phone strip runs, the first pictures of the control shop showed only the loading message and lettering. A large area still had `aria-busy="true"`. We now give it up to 1.4 seconds to finish and flag it for review if still busy. Both new runs captured the shoe in the opening. The earlier pair took 12.6 and 12.7 seconds. The new pair took 15.1 and 15.7. Small, hidden and offscreen busy regions are excluded. Pages without a comparable loading signal can still need `--wait`.

The opening review now places 1440, 390 and the 320 px reduced-motion view side by side. The combined sheet has 981,504 pixels, compared with 1,855,560 across the full-size images. This counts image area only. Actual model usage depends on the client and whether the builder reopens a detail. We alternated versions on three pages, twice per version. The extra sheet took time to assemble, and overall check times overlapped in all three pairs. Keep the originals for small type, focus and clipping.

### Reading local media

Five equally spaced film stills missed Earth crossing the Sun in a twenty-second shot from [NASA’s Goddard Space Flight Center](https://svs.gsfc.nasa.gov/14126). A second shot opened on almost a minute of black. The preview now samples nine times and keeps both ends. It fills three places between them by comparing pictures and time. When the image goes dark and returns, it takes one extra look at the approach to darkness. In the first clip this showed part of the Sun at 5.83 seconds and the full obstruction at 7.49. A short cut can still go unseen.

Passing the local files to an offline blank tab removed a full copy as encoded text. We exercised five folders twice each way on the shared Windows machine. The samples alternated ABBA and BAAB. The table shows peak resident memory in the **Node process only**, in MiB, from `process.resourceUsage()`. Browser memory and model context are separate.

| Source folder | Encoded bytes at `71dd3678` | Native files |
| --- | ---: | ---: |
| Four large prints | 233.8–275.9 | 69.3 |
| Three variable fonts | 80.1–80.3 | 67.0 |
| Three WebM clips | 201.8–202.8 | 65.8–65.9 |
| Seven smaller WebP photos | 78.6–78.9 | 68.5 |
| Two MP4 clips, one WebM clip and a font | 108.0–108.2 | 66.0–66.3 |

The sheets and metadata matched across all four runs per folder. The four-print preview took 4.7 and 6.4 seconds with encoded bytes and 1.9 seconds both times with local files. Results were mixed on video. The three WebM previews ranged from 16.6 to 36.2 seconds with encoded bytes and 28.3 to 35.0 seconds with local files. Allow for decoding and machine load when planning work with footage.

### Seeking in a page

Both planetarium prototypes worked around the preview server by fetching the entire recording into memory before seeking. On a plain video element the old server returned the first frame at every one of 14 positions across three local WebM files from the [SDO toolkit](https://svs.gsfc.nasa.gov/14126). A request for 129 seconds landed at 0.014. A page could pass its layout checks with the wrong picture.

The server now answers single byte requests for local video and audio. All 14 positions matched the in-memory reference, both when seeking from metadata and when starting with a decoded frame. We compared the clock and a hash of the decoded picture at 128 × 72. A small synthetic film in `tests/look.mjs` checks the pixels in both directions. The three source recordings stay out of the repository.

## A visitor keeps looking after choosing

Three portfolio builds changed the work named in an enquiry when the visitor browsed something else. One also hid their message until they returned to the original photo. Its three original browser paths had passed, including a preview of the intended print. Another build of the same brief already handled this correctly.

We added a short instruction to store the choice separately and check the draft after browsing. Two fresh builds used the same requests, material and direction seeds as earlier print studio and photography runs. We entered a note, changed the visible work, opened the preview again and checked the exact text. Then we covered the combinations in the browser at 1440, 390 and 320 pixels.

* The studio kept the chosen project across all nine spreads, for each of three projects. A deliberate replacement changed the reference and kept the note. This version refers to a project, so it does not support a request for a specific page.
* The photographer kept the selected print and message across all eight photographs, for each of eight selections. Switching to a commission and back kept the two notes separate.

These were local drafts. No enquiry was sent. The repeat only checks two cases. Both studio builds still chose a red and black eye for a silent film festival. That similarity matters even when the forms work.

## Keep testing the weaknesses

* Compare the opening with peers even when the subject makes the usual setting feel inevitable. Include the headline formula, example data, light and silhouette. A mirror can survive a layout check.
* Test the action after success and after undo. A useful confirmation can block the very next task.
* Cover the brand marks and inspect the second half of a page. Check for a distinctive development of the idea. Still captures cannot show how a transition feels.
* Keep review assets private when they contain customer work or material from a subscription. Separate input size, browser time, builder time and actual model usage.
