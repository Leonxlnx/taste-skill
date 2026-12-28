// In the Git install only. A case is fictional and requires an explicit
// open demo. A direction changes how existing material is photographed.
// Never take text, assets or file paths from a brief into either output.
import { intent } from '../../scripts/direct.mjs';
import { hash } from '../../scripts/lib/style-random.mjs';

const read = [
  ['A pier lost two red mittens. Return the left one from the first page. The second page fails. Retry it to complete the pair.', 'Start on one white zigzag cuff. Pull back to make room for its missing twin. On retry bring the second cuff to the first. Keep the successful record exactly where it was.'],
  ['The berth on a ferry notice changed from 4 to 9. A plain read returns both numbers. Read the inserted text to keep just 9.', 'Two huge stencilled numerals share the sign. Strike the old four once. Register the nine directly over its field in the result. Take the remaining gap into the timetable.'],
  ['Read the weight from a variable type specimen. Change it from 420 to 810 on the source page. Refresh the result to get the new number.', 'Let the bowl of a lowercase g fill the view. As its counter closes, hold the old weight in the result until the visitor reads the page again. Print the same g on the final weight.'],
  ['A shadow theatre catalogue has a paper moth and a title. Include images in the Markdown to keep the moth and its alt text.', 'The moth sits across a fold of white paper. Tilt the sheet to reveal two shadows. Draw it back into the note as a single black silhouette with the original title.'],
  ['An ink sample has the name Poppy and a data attribute with its hex value. Let the visitor choose which value the ink field returns.', 'Open on one wet edge from a squeegee. Isolate a square of dry ink from its center. Seat that square against the hex value in the output, then against the name at the end.'],
  ['A folded bowl has a rim of 18.5 cm and a foot of 46 mm. Convert the measurements to millimetres in the output. Only the rim changes.', 'An opening against the light reads as an ellipse. Tip the bowl down until the much smaller foot appears. Keep both edges registered while the rim dimension changes to 185.'],
  ['One exhibition entry appears in two categories with the same catalogue number. Group by that number. Keep both source pages on the one record.', 'Two translucent prints hold the same engraving out of register. Bring the plates together until the lines are sharp. Keep the two small deckled edges available to open each original.'],
  ['A photograph caption names a tram line. Resolve its relative link against the depot address and keep the label in Markdown.', 'Move close enough for a numeral on an enamel stop sign to fill the screen. The marked line stays in place. Bring in just the missing part of the address and follow the link back to its sign.'],
  ['One kite has its 4.2 m span in a collapsed detail. Read visible text once with it closed. Expand before capture and check the new value.', 'A black fabric diamond fills the page. Unfold the tucked seam to its full span and expose the stitched dimension. Fit the same silhouette into a much smaller result.'],
  ['The same fruit has English and Spanish headings. Choose the Spanish title. Only the selected heading should appear in the record.', 'Center the cut face of a blood orange on the seam between the language editions. Float the same produce sticker between the headings. Let its new label seal the saved entry.'],
  ['Keep a contest entry number 0042 as text. Convert its score 018,400 to a number. The entry must keep both leading zeros.', 'A huge dot matrix score sits above a punched stub. Change one value by closing the gaps in the score. Enlarge the stub into a receipt showing the original number.'],
  ['A rain library has two recordings of the same storm on glass and zinc. Select the roof material separately from the track title.', 'Water rings reflect a square skylight on one side and ribs of zinc on the other. Bring a crop of each roof up to the material field. Keep the same title on both records.']
];
const reply = [
  ['Two bin tags both say 31. The CSV in the customer thread lists 031 and 31. Cite the file and suggest importing those codes as text.', 'Start with punched tags tight together. Give the first tag one more digit of space. Slip the zero back in from the quoted row. Reveal the two bins apart.'],
  ['An engraving proof reads PENA. The order email asks for PEÑA. Restore the original spelling in the draft and cite the exact line.', 'Hold the enamel nameplate close. Slide just the tilde above the N as the visitor verifies the order. Catch its little shadow again when the plate turns to show the whole proof.'],
  ['The customer sees a chess piece only 1 mm tall. Their file note says one inch. Explain why the preview should be 25.4 mm and cite the note.', 'Frame a red speck on a wide printer bed. Keep its base fixed. Raise the rook until the teeth on its crown are clear. Bring its actual dimension back to the reply.'],
  ['The transfer slip says 45 rpm. An earlier attachment shows 33⅓ on the record. Check the label before suggesting a new transfer.', 'Pull the transfer slip just far enough to expose the groove and the number. Align its baseline with the corrected speed. Return the record to its sleeve as the reply settles.'],
  ['The customer wants only the doorway from a film strip. Match the circled middle frame 13A to the file in the scan index. Draft the reply with that one attachment.', 'Pin the perforations to the same edge as the negative advances. Scan the center frame from blue to warm light. Let the orange door fill the attachment preview.'],
  ['An event team asks which sign visitors see. Lobby 2 has version 46 live and 51 in preview. Cite the device report before answering.', 'Keep the wall fixed. A close crop of the proposed sign retreats into the preview. Switch on the actual sign at room scale, with its live version tucked into the reply.'],
  ['A museum caption starts at 8.2 seconds. The recording puts the word fold at 9.2. Quote the transcript and draft a one-second correction.', 'Hold one sheet mid fold. Slip the caption into the moment the crease is pressed flat. Keep the old start time visible only when checking its source.'],
  ['A client needs the receipt alone. The attached PDF contains receipt 814 and an internal estimate. Propose attaching page one only. Nothing is sent.', 'Keep the receipt number sharp as a darker sheet slides out from behind. Park the second sheet inside the private thread. Show the outgoing page by itself at full width.'],
  ['One logo file has a white rectangle on dark backgrounds. Find the transparent version in the earlier handoff. Suggest that file and show the change.', 'Lock the outline of a knotted cord against a dark masthead. Slide the white backing off it to the cited attachment. Keep the corrected silhouette in the reply.'],
  ['A roll printer skips every second label. A supplied photo shows black timing marks. The settings screenshot says gap. Ask the customer to check the stock setting.', 'An unprinted label curls toward the reader. Rotate to the reverse where one timing mark spans the roll. Align that mark with the line quoted from the manual.'],
  ['The first message asks to try one ink. The second proposes another. Neither proof has approval. Ask which one to print instead of declaring a winner.', 'Begin on the overlap between two thick ink samples. Separate them far enough to read each name. Preserve both at equal scale beside the question.'],
  ['The customer wants notes on locked artwork. The project manual allows comments without editing. Cite that clause and propose the correct role.', 'A paper pear stays pinned inside a frame. Lift a translucent sheet over the glass. Put one pencil note on the sheet, then lift it away to show the untouched original.']
];
const live = [
  'Skim the worn stage floor at the height of the tape marks. Rise directly overhead as the marks become the places where the titles sit. Lift the selected date and title together into the visit plan.',
  'Build a shallow stage into the gutter of a book. Open each side until the wings of the stage lie flat and the program reads across both pages. Close around the selected piece with its time on the cover.',
  'Start with a name projected across the room. Keep one corner fixed as the shadow straightens into type on the program. Bring the light back at the chosen time and let the title hold still.',
  'Enlarge one published start time until only the join between two digits remains. Separate the digits into a legible running order. Return the chosen time at human scale beside its entrance.',
  'Let the pencil mark in a rehearsal book occupy the whole width. Pull back until it groups the actual titles. Carry only the selected lines to the visitor’s own copy.',
  'Oversize two transparent lighting gels until the overlap surrounds the name. Draw them apart into titles and times. Bring the two colors together behind the selected performance and keep that patch in the visit plan.',
  'Roll painted stage blocks from one impossible staircase onto their broad faces. Rest the program on the flat faces. Bring a single block forward to make room for a performance detail.',
  'Read the opening date stamped into a cloakroom tag. Pull back to the rail of available dates. The chosen tag swings forward beside that day’s bill and settles next to the correct admission information.',
  'Start at the last empty seat looking up at the name. Drop to eye level. Let the back of a neighboring chair frame the program, then recede as the selected work takes the stage.',
  'Catch two lit figures in the instant before a handoff. Pull the light across their shared space to reveal the running order. Return to the gesture at the selected performance with the time held beside it.'
];
const drawing = [
  'Open inside a room that a proposed change affects. Keep one corner fixed and flatten the room into a plan. Drag the revision across the corner, then return to the same eye level to check the difference.',
  'Align two drawings on one pair of registration pins. Let a loose translucent corner lead to the disagreement. Hold both sheets still when reading notes. File just the accepted marks with the report.',
  'Cut along the contested edge of a plaster model. Lift the roof and the high wall together until both alternatives can be seen from above. Replace the roof for a final view through the door.',
  'Unfold the inner walls around one plan like a continuous concertina. Pin a question on a wall. Return that wall to position with the note visible from the matching room.',
  'Show a material joint close enough to see the meeting edges. Pull the dimension out to the full wall. Keep the two endpoints fixed as you compare revisions, then place that crop beside the comment.',
  'Follow the path of a visitor through the original plan at eye level. Pause where the view closes. Open the amended drawing around the same point. Use a matched pair from here as the report cover.'
];
const robot = [
  'Frame the instant before contact. Hold the material still while one finger tests it. Give the displaced edge as much space as the machine. Release into a view of the actual result.',
  'Follow a single recognizable feature of the object through the entire operation. Let it vanish behind the tool and reappear at its new position. Replay at hand scale beside the result.',
  'Keep a fixed overhead camera. Switch between a dry rehearsal and the same move under load. Use one lit patch on the work surface to compare the two endpoints without moving the frame.',
  'Enter through the gap between the jaws. Move out with the tool to reveal the scale of the task. Bring the gap back at rest, just wide enough to see what the experiment changed.',
  'Light the tool from below so the contact patch is the first readable shape. Pull away to reveal the whole test. Place the resulting imprint next to a replay that starts exactly at contact.',
  'Separate two attempts at their last common pose. Keep their cameras registered while the object responds differently. Fold the comparison into the selected result and preserve a way back.'
];

function select(pick, options, open) {
  const {kind}=pick;
  if (kind==='dashboard'||options.scene==='off'||options.image||options.pool||options.artSet) return;
  const raw=options.summary||'';
  const text=' '+intent(raw).normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim()+' ';
  // Leave the demo alone when the brief already names a source or a case.
  if (open && !pick.sample && kind==='software' && (!options.media||options.media==='ui'||options.media==='data') &&
      !/\b(?:provided|supplied|use my|existing sample|own data|real data|no sample|no demo|no fiction|without a demo|vorgegeben\w*|mitgeliefert\w*|eigene daten|kein\w* (?:beispiel|demo))\b/i.test(raw)) {
    if (/ (?:web pages?|webpages?|websites?|web data|web scraping|public pages?|web crawler|webseiten?|webdaten) /.test(text)&&
        / (?:scrap\w*|extract\w*|structured|crawl\w*|markdown|json|felder|auslesen|extrahier\w*) /.test(text)) return read;
    if (/ (?:email|emails|inbox|e mail|postfach|mail thread|support inbox) /.test(text)&&
        / (?:threads?|draft\w*|repl\w*|answer\w*|antwort\w*|entwurf|entwürfe) /.test(text)) return reply;
  }
  if (kind==='site' && / (?:concerts?|gigs?|operas?|konzerte?|ballet|theatre|theater|performances?|choirs?|choir festival|chöre) /.test(text)&&
      / (?:dates?|festival\w*|tickets?|programs?|programme|schedule|venues?|performances?|lineup|courtyard|acts?|auftritte?|veranstaltungen?|spielplan|programm|bühne) /.test(text)) return live;
  if (kind==='software' && / (?:architectural|architecture|architects?|architektur\w*|floor plans?) /.test(text)&&
      / (?:renovation|room|walls?|floorplan|floor plan|building plan|bauplan|grundriss|umbau|gebäude) /.test(text)) return drawing;
  if ((kind==='site'||kind==='product')&&/ (?:robotics?|roboter\w*|robots?) /.test(text)&&
      / (?:grasp\w*|grip\w*|greif\w*|manipulat\w*|greifen|fingers?|lifting|sorting|handling) /.test(text)) return robot;
}

export function productionCase(pick,options,open=false) {
  const deck=select(pick,options,open);
  if (!deck) return;
  const entry=deck[hash(pick.seed+'/'+pick.id+'/room')%deck.length];
  return Array.isArray(entry)?{sample:entry[0],shot:entry[1]}:{shot:entry};
}
