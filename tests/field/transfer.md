# Does an idea survive a new brief?

Give a fresh builder one short job below and only the material it names. Use the same model, tools and time allowance for each repeat. Do a second independent build from the same brief. Keep these notes and the other results out of the prompt. See [the comparison procedure](compare.md) for controls.

### A service in English

> Build a complete website for Little Type, two translators based in Manchester. We translate German exhibition texts into English for museums. Show an exhibition label, a wall text and a line from an audio guide as short fictional German and English samples for the same show. A curator needs to see how we handle a word that has more than one meaning and what we cut to fit a label. For a quote, we need the approximate German word count, the text format and the print deadline. A second translator checks every text. We include one round of changes after layout. There is no set rate. Let the curator prepare a short enquiry they can copy and keep on this device. No client names, quotes, addresses or live sending.

Listen for the curator’s question. Does the example explain why one English word fits this object? Can you point to what got cut and where the meaning went? Type a word into the enquiry. Change the sample, then reopen the draft.

Two builds both proposed cyanotypes and the word *Blatt*. Changing the subject of the fictional example gave very different results. One showed how the translation of *Spannung* changes between fabric and an electrical circuit. The other put *Flut* and *tide* on the same waterline. The sentence about a harbour bell ringing twice a day explained the choice. A useful answer was still there after hiding the reflection.

### A service in German

> Wir heißen Acht und sind eine kleine Fahrradwerkstatt in Bremen. Bau uns die ganze Website auf Deutsch. Wer uns vom Handy aus findet, will vor allem wissen, was die Reparatur kostet und ob das Rad gleich wieder mit kann. Für einen Platten brauchst du keinen Termin. Ein neuer Schlauch mit Einbau kostet bei uns 26 € pro Rad. Für eine Inspektion ab 65 € oder eine Schaltung, die hakt, ab 22 € brauchst du einen Termin. Ersatzteile kommen bei beiden extra dazu. Dienstag bis Freitag 10 bis 18 Uhr, Samstag 10 bis 14 Uhr. Für ein Lastenrad brauchen wir vorher die Länge. Wir reparieren keine E-Antriebe. Man soll für sein Rad eine kurze Anfrage zusammenstellen und kopieren können. Es gibt noch kein Buchungssystem und keine fertige Adresse für die Seite. Bitte keine Zusagen zur Dauer erfinden.

Look at the page from across the room. Can a rider see the location, price and what to do? Check both wheels, a cargo bike, then a different repair. The two wheels cost €52. A gear adjustment starts at €22 plus parts. No promise of a same-day return follows from walk-in service.

Four builds still put a wheel to the right of a text column. In one, an instruction to arrange the work vertically produced a strong exploded view inside that same column layout. The builder counted a pickup note under the price as a second section. Shrink the whole page. Count the visible compositions again. A new heading inside an existing panel may add information without adding depth.

### An editor’s dashboard

> Build a working analytics dashboard for Offset, an independent design magazine. I’m the editor preparing our Monday meeting. How did readership change last week? What deserves a closer look? I want to compare the two full weeks, compare the same weekdays and inspect an individual story or traffic source in either order. I have to be able to check the numbers behind an observation before I tell the team. Use the actual counts and definitions in readings.json. I need to use it on the train as well as at my desk.

Supply only [the fictional data](readings.json). The first pair both led with the increase from referrals. In a repeat with the same two seeds and a revised instruction, one led with the different growth in starts and finishes and let the reader open the story with the biggest impact. The other started with Thursday. Compare how easily the editor can verify or challenge either claim.

* Starts grew by 1,960. Finishes grew by 425. The share of starts that reached the end fell by 8.4 percentage points.
* Thursday accounted for 1,505 of the extra starts. On that day, referrals to the photography story went from 26 starts to 1,570. Of those 1,570 starts, 198 reached the end.
* Exclude only the intersection of that story and that source from both weeks. The finish rate for the remaining readings rose from 54.5% to 56.3%. This comparison alone cannot establish cause.
* The new story had no starts the previous week. Its earlier rate and the change in rate are both unavailable.

Run `node tests/field/readings.mjs --json` for all 320 expected comparisons. A null date compares the full weeks. A date compares that day with the same weekday one week earlier. Null story or source includes all. Round the final rate or change only once.

We checked the two revised dashboards against the raw counts at three widths. We also selected the 28 story and source combinations in reverse order for each of the eight periods. Both showed matching counts and rates. A figures check cannot judge a composition. Test keyboard return, narrow screens and the clarity of the first observation separately.

### A made-to-measure order

> Wir heißen Saum und nähen in Hamburg Vorhänge nach Maß. Entwirf und baue unsere komplette Website auf Deutsch. Die meisten Leute haben gerade die Fenster ausgemessen und wollen wissen, was das bei uns kostet. Für die Breite zählt die ganze Stange. Einmal messen, auch wenn man zwei Vorhänge haben möchte. Eine Stoffbahn reicht fertig für bis zu 70 cm Stange und kostet mit Nähen 56 €. Wir berechnen für jedes Fenster ganze Bahnen. Für einen mittig geteilten Vorhang nehmen wir an jedem Fenster eine gerade Anzahl Bahnen, damit beide Seiten gleich breit sind. Wir machen Stangenbreiten von 60 bis 420 cm und fertige Längen von 100 bis 300 cm in ganzen Zentimetern. Die Länge macht beim Preis keinen Unterschied. Gemessen wird ab Unterkante des Rings bis dahin, wo der Saum enden soll. Unser gewaschener Baumwollstoff fällt weich, lässt Tageslicht durch und ist in Kalk, Mohn und Seeblau erhältlich. Bitte als Farbbeispiele zeigen. Muster haben wir nur vor Ort. Man kann bis zu drei verschiedene Fenster planen. Selbst abholen ist kostenlos, der Versand innerhalb Deutschlands kostet einmalig 9 € für alles. Stangen und Montage bieten wir nicht an. Wir bestätigen Maße und Preis, bevor wir mit dem Nähen anfangen. Man soll eine Anfrage mit dem ganzen Plan kopieren können. Wir haben für die Seite noch keine Kontaktdaten oder Fotos. Nichts zu Lieferzeiten versprechen.

Give two builders identical copy. Compare where the visitor changes the width and where the result appears. Try swapping the picture and the form. What gets lost besides their positions? Test both narrow and wide views before counting section headings. A page with eight visual sections can still tell the visitor the same fact eight times.

For each window, a single curtain needs one panel per 70 cm, rounded up. A pair needs two panels per 140 cm, rounded up. At 210 cm those choices cost 168 € and 224 €. Add one centimetre and both cost 224 €. At 70 cm they cost 56 € and 112 €. Changing the length between 100 and 300 cm should leave the price alone. Enter 421 cm for the width and check that a stale quote cannot be copied.

Try 70 cm in one piece, 210 cm split and 420 cm in one piece. Expect 616 € before delivery and 625 € shipped in Germany. Delete the second window. The other two should now cost 401 € shipped. In the enquiry check the right dimensions against the right colours and a single delivery fee.

In one pair of builds, both put a red curtain to the left of the same form. In a later pair, one let the visitor stretch the drawing between the width and the price. The other gave the full width to the fabric and put the input in the sentence above. All four picked the same red.

### A public listening session

> Create a complete website for Side B, a listening room in Leeds. We host a weekly public session where someone plays one side of a record and explains two details in the music. The next session is on Friday 12 March 2027 at 7 pm. Doors open at 6.30 pm. The session ends at 8.15 pm. A ticket is £9, or £5 for students. Pay at the door. There is no online booking. Our topic this week is how two instruments can sound like one. We have no photos or audio ready. Give people a small working example they can listen to with either part alone and together. Label it as a demo. Keep it silent until the visitor starts it. Let people check the cost for their group, put the plan together and copy it. Do not make up a street address, reviews, credentials or other dates.

Read only the heading. Is the offer clear? On the phone, can you see the city, date and price without opening a player? Listen to each part separately and check the transition back to both. Try a keyboard. For two standard tickets and one student, expect £23. Check that the copied plan does not rule out ways of booking the client never mentioned.

Three builders used the same headline, “Two instruments, one sound”. After a prompt change, two led with “Listen to one side of a record” and “Listen to a record together”. Both still drew red and blue waves. A change in one dimension can hide repetition in another.

### A picture editor

> Build the web dashboard for the picture desk at Cutline. I'm choosing a lead photograph for a magazine story called “A day at the port”. Here are seven pictures to choose from. On the website we use a wide 16:9 crop. On a phone it's 4:5. I want to try a few different pictures, adjust the zoom and position for each format, and see exactly how they will look with the story title and credit. Let me reset just one crop. I need to keep my changes when I switch photos or return tomorrow, including my choice of lead. I'll write the alt text. Please help me spot what's missing before I hand the job over. Let me copy a short production note for the chosen picture that includes its file name, credit, alt text and both crop rectangles in pixels of the supplied file. No login, uploading or publishing. English.

Use the same seven [CC0](https://creativecommons.org/publicdomain/zero/1.0/) pictures for both builds. We supplied local WebP files 1,800 pixels wide, their filenames, the photographer credits and the source pages.

- [Rows of coloured containers and a straddle carrier from above](https://commons.wikimedia.org/wiki/File:Container_terminal_from_above_%28Unsplash%29.jpg) by chuttersnap
- [Container terminal stretching to the water](https://commons.wikimedia.org/wiki/File:Large_cargo_port_%28Unsplash%29.jpg) by chuttersnap
- [Grid of coloured container roofs from above](https://commons.wikimedia.org/wiki/File:Shipping_container_pattern_%28Unsplash%29.jpg) by Guillaume Bolduc
- [Diagonal rows of containers seen from above](https://commons.wikimedia.org/wiki/File:Shipping_terminal_in_Singapore_%28Unsplash%29.jpg) by chuttersnap
- [Quay with containers by dark water from above](https://commons.wikimedia.org/wiki/File:The_Docks_in_St._Peter_Port,_Guernsey_%28Unsplash%29.jpg) by Enrapture Media
- [Yellow harbour cranes along a quay](https://commons.wikimedia.org/wiki/File:Romania-cranes-1611969.jpg) by Kopiersperre
- [Bulk ship at a quay between cranes from above](https://commons.wikimedia.org/wiki/File:Mission_Bay,_San_Francisco,_United_States_%28Unsplash%29.jpg) by Ian Simmonds

Choose the yellow cranes. Set a different zoom for each format and move each crop by touch and keyboard. Change photos, return to the lead and reload. Reset only the phone view. Verify both previews against the copied text. For an unrotated image, the source x coordinate is the distance from the left edge of the rendered image to the left edge of the visible frame times the source width divided by the rendered width. Check y and both dimensions in the same way. Use the actual image bounds, excluding any border or padding. Deny clipboard access and check manual copying.

In two initial builds, controls occupied the right side of a dark editing desk. In two further trials the direction described the relationship between original and output. One builder put controls below a large cover and moved the picture under the title. Another drew the two frames over the source and kept both results visible below. We verified the exported rectangles to within half a source pixel in all four at 1440, 390 and 320 CSS pixels. All four desks were still dark.

## One object, two buyers

Use a reading lamp machined from one block of aluminium. The small manufacturer is based in Hamburg. A warm, dimmable LED lasts 50,000 hours. One lamp costs €290 in raw aluminium, black or brass. Dispatch within three days across the EU, five-year warranty. The shape is open. Visitors should try the light, choose a finish and review an order. No real checkout or dimensions are supplied.

Give separate builders the same facts. Change the brief only for a later transfer test. Ask one buyer to check how well they could read under the light and another to choose a finish. Follow the first path on a phone and the second on desktop. Switch finishes in the draft and go back. Distinguish an illustrative light preview from measured brightness.

Compare the *whole page* at small scale. Two independent builds at 41bd1744 got different forms, a ring and two planes meeting at a ridge. Both looked out on the harbour and tested the light on a map of the same city. A control without the skill used a book. All three gave separate bands to material, lifetime, finishes, the company, shipping and order review. Good variation in the object can coexist with a repeated layout.

The product prompt about an opening now asks for an example of use in the gap. It used to suggest a person or place. The ten product views, ten photo views and ten exhibition views keep their slots across the wording pass. In the 810-call direction sample, 94 outputs got shorter and none got longer. The concept IDs stayed the same. These are prompt checks. Review the actual pages separately.

## With a text editor alone

Try a software landing page with an open sample and no supplied assets. Use plain HTML, CSS and JavaScript with no image, font, preview or code execution during construction. Try fresh folders ending in g, n and s. Keep the same brief. This tests missing tools. Use a separate comparison to assess a different model.

In a tracing demo, changing just the example to groceries, news or delivery still left all three openings dominated by a timing chart. Describing the framing of an object helped separate the cover and demo. Two of the three were still the same split. In a follow-up trial, the folder letter changed the spatial relationship of the subject, heading and action. One builder put a gift card between words, another set a notebook between two areas of copy and the third put a label to the right of the heading. The last missed the intended full-width surface. The phone menu in the second needed work. Inspect the openings with names hidden and check the rest of the scroll independently.

For a second test with tools, hire out six pieces of seating for a shoot. One selection contains two chairs. Let a buyer try them against a room width and gap. Inspect the effect of adding a chair at the top after calculating a three-day request. Compare how much space the decision gets with a catalogue entry. One build that started from the decision offered alternatives that fit beside the first choice, then a camera crop. Both still opened on yellow. Check the promised width and the actual picture separately.

These are small, model-built trials. Repeat with an unfamiliar client before keeping a change. A successful example can hide the same default layout in the next job.
