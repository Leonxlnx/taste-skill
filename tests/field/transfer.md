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

These are small, model-built trials. Repeat with an unfamiliar client before keeping a change. A successful example can hide the same default layout in the next job.
