// An optional source suggestion needs a specific task and usable material.
// The subjects in Example.tsx are never a reason to choose a scene.
const descriptions=[
  ['trace','Find the first edit that broke a test and keep the later changes that still work.','A replay of several edits, a repeatable check and a reversible fix. Replace the sample route logic and artwork together.'],
  ['flock','Follow the calls of a flock in a field recording. Save the time and sound of one call.','A bird recording with measured cues, an illustrated subject and a local loader. Supply the matching audio and credit.'],
  ["inspector","Pick a visible element, reveal its source and edit one property with undo.","Editable React elements and a mapping from each exposed property to its source."],
  ["sonogram","Select part of a recording and hear the sound shown in the spectrogram.","Local audio a listener may audition and cut. A File, Blob or encoded byte buffer. Photographs are optional."],
  ["grace","Replay a job with different grace periods to check which alerts would fire.","A schedule with actual or sample check-ins, missing receipts and time limits."],
  ['adapt','Edit one title and watch the artwork recompose for different formats.','An editable headline, a motif and connected print or screen sizes. Supply your lettering and art.'],
  ['pivot','Move a jointed task light and check the clearance under a shelf.','A lamp with known arm lengths and a height limit to test.'],
  ['routing','Move a tab and find out which browser profile opens the next link.','Two profiles, links with distinct destinations and a rule for choosing between them.'],
  ['polyrhythm','Play three beats against four and change where the notes meet.','Two rhythm parts with independent accents and a shared tempo. Replace the sample instruments as a pair.'],
  ['patch','Test a proposed change and keep only the parts that work.','An editable preview and independent changes with observable consequences. Replace the sample artwork.'],
  ['replay','Retry the same request with two key policies and check for duplicate work.','A lost reply, a stored result and a stable key. Show the real object your service creates.'],
  ['encore','Move through a shoot and arrange a short selection for a client.','A sequence of local photographs with focal points and individual credits.'],
  ['panorama','Unfold a curved photo series to inspect the whole frame.','Photographs and crops from one coherent series.'],
  ['cascade','Separate live interface layers and compare updates.','A small working view with a change that affects only some parts.'],
  ['ink','Print an illustration by hand in two ink passes.','Two registered plates or a custom canvas drawing.'],
  ['interval','Travel through three photographs with the subject in front of the type.','Matched photographs, focal points and subject outlines.'],
  ['typeset','Shape and scrub a variable type animation.','A variable font supporting a wide weight range.'],
  ['gesture','Smooth a freehand stroke and edit the curves.','An editable path or a blank drawing surface.'],
  ['breakpoint','Find an overflow bug and watch the layout repair.','A working responsive grid with content of different widths.'],
  ['prism','Frame a photograph and see what the crop leaves out.','A high resolution photograph and its focal point.'],
  ['forecast','Change the context and watch possible next words redistribute.','A small tree of continuations with known probabilities at each step.'],
  ['section','Move a cutting plane through a building and turn the model to elevation.','A measured space and a model to adapt. The example is a printworks.'],
  ['plume','Find the closest patch of colour in another picture.','A set of local photographs or prints with related colours.'],
  ['optics','Steer light through a lens and expose a print.','A brief about light as a medium, with focus and dispersion to explore.'],
  ['jacquard','Change a weave and inspect where the threads cross.','Warp and weft colours and a repeat pattern.'],
  ['atlas','Rerank an illustrated collection and inspect the contribution of each word.','A small set of articles with titles and searchable text.'],
  ['folio','Move a poster layer and retime it on the canvas.','Individually editable layers and keyframes.'],
  ['inklink','Exclude a source and see which facts change in the answer.','Passages tagged with competing values and dates.'],
  ['binding','Turn a page and magnify a detail in the original print.','A bound sequence of plates with titles and image credits.'],
  ['dispatch','Interrupt a worker and trace the missed check-in to its alert.','A schedule with a check-in interval and a grace period.'],
  ['rostrum','Plot a camera move across a still and play back the shot.','A large photograph or print and two camera positions.'],
  ['transect','Compare the same line across photographs taken on different dates.','At least three images with identical framing, known dates and accurate registration.'],
  ['landmark','Align a feature in two pictures and reveal the second through a movable aperture.','Two real images with the same visible detail, its position and span in each.'],
  ['montage','Open a folded portfolio into one series or a whole photograph.','Photographs grouped by series with focal points and attribution.'],
  ['ribbon','Sample a gradient along a curve in a photograph and lift it off the image.','A local image with colour variation and three sample points.'],
  ['foundry','Bend a petal and see the icon as a flat vector, a relief and a paper impression.','A radial icon with repeating blades and an editable contour.'],
  ['delta','Review a service update and keep individual timetable changes.','An itinerary with revised calls, times and boarding points.']
]

const examples={
  trace:'onFix · Keep just the repair from the passing revision. Compare the updated route with every later edit preserved.',
  flock:'onSave · Attach a note to one call. Keep its exact audio range when a different bird is selected.',
  inspector:"onEdit · Change a property in the running screen. Move to a second element and undo. Check both the rendered property and the matching source.",
  grace:"onPolicy · Change the delay. Show how many alerts the same check-ins would cause and how long they would last.",
  sonogram:"onExcerpt · Cut a short passage from a recording. Keep that exact range for review. Check it after moving to another recording.",
  ribbon:'onSample · Build the CSS from the returned colours. Move the middle point. Check that the first and last stops remain fixed.',
  foundry:'onChange · Render the same icon at tab size. Curl changes the pixels. Relief depth and camera angle must leave the flat mark alone.',
  delta:'onChange · Keep the accepted times and stops on a ticket. Undo the time and check the new platform stays.',
  inklink:'onChange · Remove one source. Clear the unsupported field in the listing and keep the independently cited one.',
  dispatch:'onEvent · Track the incident by worker ID. Switching workers must preserve the original duration.',
  prism:'onSelect · Use the chosen crop in the print. Moving the viewfinder afterwards must leave it intact.'
}

export const sceneResult=name=>Object.hasOwn(examples,name)?examples[name]:undefined

export function scenes(){
  return descriptions.map(([name,action,needs])=>({name,action,needs}))
}

// Each entry is [permitted material, minimum views, task, action or constraint].
// Require both ideas in the same instruction. Keep the examples out of names,
// plan headings, price tables, footers, generic design requests and opt-outs.
const rules={
  trace:['ui work',1,
    /\b(edits?|changes?|revisions?|commits?|patches|agent\w*|anderung(?:en)?|bearbeitung(?:en)?|version(?:en)?)\b/,
    /\b(broke|broken|fail\w*|regression\w*|bricht|brach|fehl\w*|kaputt\w*|fehler\w*)\b/,
    /\b(first|which|locate\w*|bisect\w*|track down|identify|earliest|erst\w*|welche\w*|finde\w*|ermitt\w*)\b/,
    /\b(tests?|checks?|assertions?|testlauf\w*|prufung\w*)\b/],
  flock:['work ui data',1,
    /\b(cranes?|birds?|flocks?|birdsong|vogel\w*|vogel|kranich\w*)\b/,
    /\b(calls?|birdsong|cries|rufe?|vogelstimm\w*|vogelsang)\b/,
    /\b(recording\w*|track|waveform|audio\w*|soundscape|aufnahme\w*|feldaufnahme\w*|tonspur\w*)\b/,
    /\b(save|mark\w*|annotat\w*|select\w*|choose|tag\w*|notier\w*|wahl\w*|speicher\w*)\b/],
  inspector:['ui work',1,
    /\b(click\w*|point at|pick\w*|select\w*|inspect\w*|choose|tap|anklick\w*|klick\w*|wahl\w*|auswahl\w*|tipp\w*|markier\w*)\b/,
    /\b(preview\w*|displayed|rendered|live (?:page|site)|elements?|components?|widgets?|vorscha\w*|bauteil\w*|element\w*|komponente\w*)\b/,
    /\b(source(?: code)?|props?|jsx|tsx|source line|react property|quell\w*|codezeile\w*|eigenschaft\w*)\b/,
    /\b(change\w*|edit\w*|suggest\w*|undo|replace\w*|update\w*|ander\w*|bearbeit\w*|vorschlag\w*|ruckgangig|anpass\w*)\b/],
  sonogram:['work ui data',1,
    /\b(audio\w*|recordings?|field sounds?|sounds?|clips?|birdsong|calls?|waveforms?|aufnahme\w*|klange?|ton\w*|mitschnitt\w*|vogelstimm\w*|wellenform\w*)\b/,
    /\b(spectrogram\w*|sonograms?|frequenc\w*|frequency bands?|spektrogra\w*|frequenz\w*|sonogra\w*)\b/,
    /\b(excerpt\w*|clip|select\w*|extract\w*|wav|trim\w*|listen\w*|play\w*|hear|audition\w*|loop\w*|abspiel\w*|ausschnitt\w*|hor\w*|markier\w*|auswahl\w*|abhor\w*|schneid\w*)\b/],
  grace:['ui data',1,
    /\b(cron\w*|workers?|jobs?|check ?ins?|heartbeat\w*|scheduled runs?|signals?|pings?|auftrage?|hintergrund\w*|dienst\w*|laufe?|zeitplan\w*|ruckmeldung\w*)\b/,
    /\b(grace(?: period| window)?s?|tolerance|(?:alert|notification|alarm) delay\w*|late allowance|time ?outs?|thresholds?|grace time|schonfrist\w*|kulanz\w*|toleranz\w*|alarmverzoger\w*|wartezeit\w*|schwelle\w*|meldefrist\w*)\b/,
    /\b(alerts?|notifications?|page\w*|incident\w*|alarms?|notify|warn\w*|alarm\w*|benachrichtig\w*|meldungen?|fehlalarm\w*)\b/,
    /\b(compare|try|adjust\w*|shorten|test\w*|drag\w*|alter|replay\w*|different|longer|change\w*|shift\w*|vary|variier\w*|ander\w*|vergleich\w*|pruf\w*|unterschied\w*|verschieden\w*|verschieb\w*|verkurz\w*|verlanger\w*)\b/],
  adapt:['work ui',1,
    /\b(title\w*|headline\w*|wordmark|type|lettering|text|copy|design|artwork|campaign|titel\w*|uberschrift\w*|schriftzug|motiv\w*|kampagne\w*)\b/,
    /\b(adapt\w*|change\w*|update\w*|edit\w*|rewrite|resize\w*|reflow\w*|recompos\w*|apply|replace\w*|type|bearbeit\w*|andern|andere|anpass\w*|uberschreib\w*|eingeben|schreib\w*|wechs\w*|ubertrag\w*)\b/,
    /\b(formats|aspect ratios|sizes|variants|billboard\w*|stories|social posts|formate\w*|seitenverhaltnisse\w*|grossen|varianten|plakatwand\w*)\b/],
  pivot:['work ui',1,
    /\b((?:task |desk |table )?(?:lamp\w*|light fixture\w*)|(?:schreibtisch|tisch|lese|arbeits)?(?:lampe\w*|leuchte\w*))\b/,
    /\b(clearance|reach|shel(?:f|ves)|joints?|fold\w*|fit\w*|height|adjustable arm|regal\w*|abstand\w*|gelenk\w*|klapp\w*|passt|hohe\w*|reichweite)\b/,
    /\b(adjust\w*|fit\w*|fold\w*|swing|move\w*|drag\w*|raise|lower|check\w*|test\w*|bend|passt|klapp\w*|zieh\w*|pruf\w*|schwenk\w*|verstell\w*|beweg\w*)\b/],
  routing:['ui',1,
    /\b(browser\w*|profiles?|accounts?|profil\w*|konten|konto\w*)\b/,
    /\b(tabs?|links?|urls?|hostnames?|domains?|registerkarte\w*|verweise?|webseite\w*|adressen?)\b/,
    /\b(route\w*|routing|redirect\w*|move\w*|transfer\w*|switch\w*|send\w*|drag\w*|assign\w*|always open|open\w* .* (?:profile|account)|verschieb\w*|beweg\w*|zuordn\w*|zuweis\w*|weiterleit\w*|wechsel\w*|zieh\w*|offn\w*)\b/],
  polyrhythm:['ui work data',1,
    /\b(polyrhythm\w*|cross rhythms?|(?:3|three|drei) (?:on|vs|against|over|gegen|zu|auf) (?:4|four|vier)|(?:two|both|zwei|beide) (?:percussion |drum )?(?:rhythms?|beats?|patterns?|rhythmen|takte\w*)|gegentakt)\b/,
    /\b(play\w*|layer\w*|listen\w*|hear\w*|shift\w*|sync\w*|tap\w*|offset\w*|accents?|tempo|drum\w*|spiel\w*|hor\w*|tipp\w*|verschieb\w*|akzent\w*|trommel\w*)\b/],
  patch:['ui work',1,
    /\b(changes?|edits?|files?|diffs?|patch(?:es)?|fix(?:es)?|revisions?|proposals?|suggestions?|entwurfe?|entwurf|anderung\w*|datei\w*|vorschlag\w*|korrektur\w*)\b/,
    /\b(keep|accept\w*|apply\w*|take|bring back|merge|pick|cherry pick|approve\w*|behalt\w*|ubernimm\w*|ubern[ae]hm\w*|annehm\w*|akzeptier\w*|einspiel\w*)\b/,
    /\b(only|individual\w*|separately|selective\w*|one (?:at a time|of|by one|change|file|edit|fix)|specific|part of|just (?:one|the)|reject\w*|dismiss\w*|leave out|discard\w*|rest|each|per (?:file|change|edit)|cherry pick\w*|einzeln\w*|selektiv\w*|aussuch\w*|verwerf\w*|auswahl\w*|auslass\w*|ablehn\w*|nur|ubrig\w*)\b/],
  replay:['ui data',1,
    /\b(retr(?:y|ied|ies|ying)|resend\w*|replay\w*|try again|second (?:try|attempt|delivery)|send\w* .{0,26}(?:again|twice)|wiederhol\w*|erneut\w*|noch ?mal\w*|noch einmal|zweite\w* (?:versuch|zustellung))\b/,
    /\b(idempoten\w*|dedup\w*|double (?:billing|charg\w*)|twice|duplicates?|doppelt\w*|duplikat\w*|schlussel\w*|(?:new|same|existing|original|different|request|stable|unique) (?:request )?(?:key|id))\b/,
    /\b(requests?|operations?|events?|deliver\w*|webhooks?|callbacks?|jobs?|post|api|orders?|invoices?|payments?|bill\w*|charg\w*|time ?out\w*|repl(?:y|ies)|responses?|servers?|anfrag\w*|zahlung\w*|antwort\w*|bestellung\w*|buchung\w*|abbuchung\w*|auftrag\w*|zustell\w*|ereignis\w*)\b/],
  encore:['photo work',3,
    /\b(photographs?|photos?|frames?|shots?|stills?|pictures?|images?|shoots?|aufnahme\w*|bild\w*|foto\w*)\b/,
    /\b(perform\w*|shows|stage shows?|stages?|concerts?|gig|gigs|concertgoers?|audience|rehearsals?|soundchecks?|clients?|portfolios?|venue\w*|commissions?|konzert\w*|proben?|buhne\w*|auftrag\w*|kund\w*|anfrag\w*|publikum|band\w*)\b/,
    /\b(shortlist\w*|select\w*|pick\w*|reorder\w*|arrange\w*|choose|edit|sequence|narrow down|zoom|from .{1,80} (?:to |into ).{0,36}(?:close up|detail)|auswahl\w*|auswahlen|reihenfolge|sortier\w*|nahaufnahme\w*|naher|totalen?|aussuch\w*)\b/],
  ribbon:['photo work',1,
    /\b(gradients?|farbverlauf\w*|verlauf\w*)\b/,
    /\b(photographs?|photos?|images?|pictures?|prints?|fotos?|bilder\w*|bild\w*|fotograf\w*|aufnahm\w*)\b/,
    /\b(samples?|sampled|sampling|picks?|picking|extract\w*|draw\w*|trace|tracing|zieh\w*|gewinn\w*|entnimm\w*|abnehm\w*|abtast\w*|abgreif\w*|extrahier\w*|erstell\w*)\b/,
    /\b(curves?|paths?|lines?|arcs?|three (?:control |sample )?points|kurve\w*|pfad\w*|bogens?|linie\w*|drei (?:mess)?punkt\w*)\b/],
  foundry:['work ui',1,
    /\b(icons?|favicons?|logos?|symbols?|logomarks?|zeichen|bildmark\w*|signet\w*|symbole?)\b/,
    /\b(radial\w*|blades?|petals?|floral|rosette\w*|flower\w*|blutenblatt\w*|blutenblatter\w*|bluten\w*|blumen\w*|lamellen)\b/,
    /\b(shape|edit|curl|bend|adjust|change|mould|sculpt|roll|reshape|vary|drag|ander\w*|bearbeit\w*|verander\w*|form\w*|bieg\w*|zieh\w*|verstell\w*)\b/,
    /\b(reliefs?|3d|emboss\w*|imprint\w*|depth|angles?|curves?|contour\w*|curvature|bevel\w*|planes?|vector\w*|prag\w*|tiefe|wolbung|kurve\w*|kontur\w*|krumm\w*|vektor\w*)\b/],
  jacquard:['work ui data',1,
    /\b(weav\w*|fabric|weft|warp threads?|woven|textiles?|looms?|jacquard|webmuster\w*|webart\w*|gewebe\w*|webstuhl\w*|schussfaden)\b/,
    /\b(warp|weft|threads?|over under|interlac\w*|twill|faden|kette|schuss|bindung\w*|fadenkreuzung\w*)\b/,
    /\b(inspect|adjust|change|swap|switch|magnify|zoom|explore|replace|tausch\w*|wechsel\w*|ander\w*|vergro\w*|pruf\w*|untersuch\w*)\b/],
  atlas:['ui data work',1,
    /\b(search\w*|quer(?:y|ies)|keywords?|search terms?|such\w*|stichwort\w*)\b/,
    /\b(rank\w*|rerank\w*|reorder\w*|scor(?:e|ing)\w*|bm25|sortier\w*|reihenfolge|gewicht\w*|rang\w*)\b/,
    /\b(words?|tokens?|contributions?|terms?|relevance|hits|publications?|documents?|articles?|notes?|papers?|passages?|matches|begriffe?|wort\w*|dokument\w*|artikel\w*|treffer\w*|beitrag\w*|texte?)\b/],
  folio:['work ui',1,
    /\b(posters?|compositions?|illustrations?|layers?|plakat\w*|ebene\w*|illustration\w*)\b/,
    /\b(keyframes?|playhead|timeline|animation timing|schlusselbild\w*|zeitachse|abspielkopf)\b/,
    /\b(adjust|move|retime|drag|reposition|edit\w*|shift|set|scrub\w*|time|beweg\w*|platzier\w*|bearbeit\w*|verschieb\w*|zieh\w*)\b/],
  inklink:['ui data work',1,
    /\b(sources?|citations?|documents?|tabs?|publications?|pages?|quelle\w*|beleg\w*|dokument\w*|seiten?)\b/,
    /\b(exclud\w*|remov\w*|omit(?:ting|ted)|uncheck\w*|toggle|disable|switch off|turn off|withdraw|deselect|entfern\w*|abwahl\w*|deaktivier\w*|ausschliess\w*|ausblend\w*)\b/,
    /\b(answer\w*|facts?|claims?|conflict\w*|corrections?|evidence|attribution|quotes?|response|citation\w*|antwort\w*|aussage\w*|fakt\w*|zitat\w*|widerspruch\w*)\b/],
  binding:['work photo',2,
    /\b(turn(?:s|ing)? (?:[a-z]+ ){0,2}pages?|page turn\w*|flipp?\w* (?:open|through|(?:[a-z]+ ){0,2}pages?)|leaf through|page curl\w*|aufklapp\w*|umblatt\w*|blatter\w*|umschlag\w*)\b/,
    /\b(printed pages?|pages?|folios?|albums?|books?|photobooks?|catalogues?|sketchbooks?|seiten?|buch\w*|bucher\w*|band\w*|katalog\w*)\b/,
    /\b(prints?|plates?|collection|illustrat\w*|images?|photos?|inspect|magnify|zoom|artworks?|reproductions?|tafeln?|bilder\w*|druck\w*|fotograf\w*|vergro\w*|lupe)\b/],
  dispatch:['ui data',1,
    /\b(cron\w*|workers?|jobs?|scheduler\w*|heartbeat\w*|background tasks?|prozesse?|hintergrund\w*|dienste?|zeitplan\w*)\b/,
    /\b(miss\w*|quiet|silent\w*|stop\w*|late|stall\w*|time ?out\w*|delay\w*|offline|anhal\w*|ausbleib\w*|verspat\w*|verpass\w*|unterbr\w*|fehlt|ausfall\w*)\b/,
    /\b(alert\w*|notify|notifications?|grace period|heartbeats?|overdue|check ?ins?|alarms?|warn\w*|benachrichtig\w*|alarm\w*|kulanz\w*|signal\w*)\b/],
  rostrum:['photo work',1,
    /\b(camera|pan\w* and zoom|rostrum|tracking shot|kamerafahrt\w*|kamera\w*|schwenk\w*|bildfahrt\w*)\b/,
    /\b(still\w*|photographs?|photos?|prints?|pictures?|images?|posters?|paintings?|plates?|bild\w*|foto\w*|druck\w*|gemalde\w*)\b/,
    /\b(shot|play\w*|pan|animation|animate|keyframes?|movement|moves?|motion|abspiel\w*|animier\w*|beweg\w*|startpunkt|endpunkt|wiedergabe)\b/],
  delta:['ui data',1,
    /\b(ferry|timetables?|stops?|itinerar(?:y|ies)|ferries|railway|rail|trains?|buses|quays?|bus|sailings?|transit|trams?|departures?|departing|fahrplan\w*|fahrverkehr|fahren|fahrzeiten|busse?|strassenbahn\w*|zuge?|bahnen?|gleise?|haltestelle\w*|abfahrt\w*|verbindung\w*)\b/,
    /\b(keep|reject|accept|approve|select|decline|pick|undo|restore|preserve|behalt\w*|verwerf\w*|ubernimm\w*|uberneh\w*|annehm\w*|akzeptier\w*|auswahl\w*)\b/,
    /\b(edits?|chang\w*|updates?|revis\w*|and\w*rungen?|entwurf\w*|korrektur\w*|anpassung\w*|vorschlag\w*)\b/],
  transect:['photo work',3,
    /\b(time series|dates?|years?|seasons?|time lapse|daily|annual|zeitreihe\w*|tage\w*|jahre?\w*|aufnahmedaten|zeitpunkt\w*)\b/,
    /\b(transect|row of pixels|pixel row|same (?:line|slice|cut|row)|cross section|gleiche\w* (?:linie|zeile|schnitt)|pixelzeile\w*|querschnitt\w*)\b/,
    /\b(registered|aligned|matching|fixed|same (?:framing|view|location|camera)|satellite|ausgerichtet\w*|satelliten\w*|gleich\w* (?:ausschnitt|perspektive)|deckungsgleich\w*)\b/],
  landmark:['photo work',2,
    /\b(align(?:s|ing)?|line(?:s)? up|register|superimpose|bring into register|line (?:them|the (?:two )?\w+) up|ausrichten|richte\w*|ubereinander\w*|deckungsgleich\w*)\b/,
    /\b(landmarks?|points?|peaks?|features?|details?|subjects?|corresponding|same (\w+ )?(?:object|building|spot|mountain)|punkt\w*|gipfel\w*|motiv\w*|merkmal\w*|detail\w*)\b/,
    /\b(views?|photos?|prints?|pictures?|images?|frames?|illustrations?|photographs?|reproductions?|drawings?|fotos?|bilder\w*|drucken?|drucke|aufnahmen?|ansichten?|illustrationen?|zeichnungen?)\b/],
  montage:['photo work',4,
    /\b(unfold\w*|open\w*|fold\w*|turn\w*|expand|zoom|inspect\w*|browse|explore|aufklapp\w*|offne\w*|entfalt\w*|vergro\w*)\b/,
    /\b(series|sets|projects|collections|albums|essays|portfolios?|serien|fotostrecken?|projekte\w*|alben|sammlungen)\b/,
    /\b(fold(?:s|ing|ed)?|spread|accordion|index|contact sheet|concertina|unfold\w*|falten|gefaltet\w*|aufklapp\w*|auffalten|leporello|kontaktbogen|ubersicht\w*)\b/,
    /\b(photographs?|photos?|pictures?|images?|stills?|bilder\w*|fotos?|aufnahmen|fotografien)\b/],
  panorama:['photo work',3,
    /\b(curved|bend|gebogen\w*|gewolbt\w*|uncropped|unbeschnitten\w*)\b/,
    /\b(series|gallery|pictures?|photographs?|photos?|frames?|album|collection|serie|galerie|bilder|fotos|aufnahmen)\b/],
  interval:['photo work',3,
    /\b(foregrounds?|layers?|occlusion|crowd|through|into|closer|zoom in|push in|vordergrund|durch|naher|ebenen?)\b/,
    /\b(zoom|travel|fly|push|scroll\w*|transition|fahrt|durchfahrt|fahre\w*|beweg\w*)\b/,
    /\b(distance|crowd|close|closer|foregrounds?|approach|near|far|layers?|overlap|occlusion|ferne|nah|naher|vordergrund|nahe)\b/],
  cascade:['ui data',1,
    /\b(render\w*|re ?render\w*|repaint\w*|memoiz\w*|neu\s+zeichnen)\b/,
    /\b(react|components?|komponenten|memoized|memoization|prop(?:s|agation)?)\b/],
  ink:['work ui',1,
    /\b(screen ?print\w*|printing plates?|squeegee|siebdruck\w*|druckplatten?|rakel|(?:two|zwei|2) (?:inks?|colou?r print\w*|druckfarben))\b/,
    /\b(drag|pull|register|registration|align|layer\w*|passes|overprint\w*|offset\w*|drucken|passer|ziehen|ubereinander)\b/],
  typeset:['type work ui',0,
    /\b(variable (?:font\w*|type\w*|letter\w*)|weight axis|schriftgewicht\w*|variable schrift\w*|font weight\w*)\b/,
    /\b(scrub\w*|animate[ds]?|animating|motion curve|timing curve|stagger\w*|interpolat\w*|keyframes?|animier\w*|verlauf|kurve\w*|beweg\w*)\b/],
  gesture:['work ui',1,
    /\b(freehand|beziers?|pressure sensitive|pen strokes?|drawing tool|freihand\w*|stiftwerkzeug\w*)\b/,
    /\b(edit\w*|draw|smooth\w*|handles?|adjust|reshape|glatt\w*|zeichne\w*|bearbeit\w*)\b/],
  breakpoint:['ui',1,
    /\b(repair|fix\w*|debug\w*|correct|resolve|beheben|reparier\w*|korrigier\w*)\b/,
    /\b(breakpoints?|responsive|viewport\w*|overflow\w*|clips?|clipped|umbruche|fensterbreite|uberlauf\w*|abgeschnitten\w*)\b/,
    /\b(layout\w*|grid\w*|css|tiles?|rows?|columns?|raster|zeile\w*|spalten?)\b/],
  forecast:['data ui type',1,
    /\b(next words?|next tokens?|word predictions?|continuations?|token probabilities|token distribution|nachste\w* wort\w*|wortvorhersage\w*|folgewort\w*)\b/,
    /\b(contexts?|likelihoods?|probabilit\w*|predict\w*|distributions?|likel\w*|odds|kontext\w*|wahrscheinlich\w*|vertei\w*)\b/,
    /\b(choose|edit\w*|change\w*|replace\w*|compare\w*|pick|try|tries|tried|trying|watch|vorher\w*|wahl\w*|ander\w*|vergleich\w*|tausch\w*)\b/],
  section:['work ui data',1,
    /\b(building\w*|rooms?|floors?|architectur\w*|storeys?|sawtooth|ground plan|gebaude\w*|stockwerk\w*|raume\w*|architekt\w*|geschoss\w*)\b/,
    /\b(cutaway|cutting plane|section plane|cross section\w*|cut through|schnitt\w*|aufschneiden|querschnitt\w*)\b/,
    /\b(move|explore|slice|cut through|scrub\w*|drag|sweep|shift|beweg\w*|zieh\w*|verschieb\w*)\b/],
  plume:['work photo',2,
    /\b(colou?rs?|hues?|swatch\w*|palette\w*|pigments?|farb\w*)\b/,
    /\b(closest|match\w*|nearest|similar|similarity|ahnlich\w*|nachst\w*|passt|passend\w*)\b/,
    /\b(pictures?|prints?|plates?|photographs?|photos?|images?|collection|illustrations?|paintings?|posters?|bilder\w*|bild\w*|poster\w*|fotos?|druck\w*)\b/],
  optics:['work ui',1,
    /\b(dispersion|refract\w*|prisms?|light print\w*|lichtbrechung|brechung|prism\w*)\b/,
    /\b(colou?rs?|focus|rays?|beams?|light|spectrum|optics?|licht\w*|fokus|strahl\w*|spektrum)\b/,
    /\b(direct|move|bend|split|vary|steer|drag|change|adjust|refract|shape|lenk\w*|beweg\w*|steuer\w*|verschieb\w*|brich|stell\w*)\b/],
  prism:['photo',1,
    /\b(focal lengths?|lenses|framing|field of view|crop(?:ping|s)?(?: a| the| one| this| your)? (?:photograph|photo|picture|image)|(?:wide|tight|full|detail|closer) crops?|brennweite\w*|bildwinkel|objektiv\w*)\b/,
    /\b(choose|select|zoom|change|frame|compare|magnify|adjust|wahl\w*|wechsel\w*|ausschnitt\w*|bildausschnitt\w*|zoom\w*)\b/]
}

// Exclude other meanings of these actions, even when every keyword matches.
const unrelated={
  trace:/\b(credit|interview\w*|payment|clinical|medical|unit test generator|coverage report|exams?|reports? only)\b/,
  flock:/\b(identify|classify|species detection|count|detect|monitor|bestimme\w*|erkenn\w*|zahl\w*)\b/,
  inspector:/\b(open in (?:an?|the) editor|source images?|page source only|view only|source maps?|citations?|articles?)\b/,
  grace:/\b(incident reports?|salary|payroll|password|interviews?|applicants?|job openings?|hiring|job offers?|offers?|freelance|stellen\w*)\b/,
  sonogram:/\b(microphones?|mic input|streaming|live inputs?|transmi\w*|live captions?|mikrofo\w*|livestream\w*)\b/,
  forecast:/\b(temperature|top k|top p|sampling|temperatur|beam search)\b/,
  gesture:/\b(pressure|pen thickness|easing|swipe|strokewidth|stiftstarke|druckkurve|pixelbild)\b/,
  typeset:/\b(width axis|constant weight|fixed weight|weight unchanged|condensed|breitenachse|schriftbreite)\b/,
  adapt:/\b(file formats?|file sizes?|export formats?|font sizes?|data formats?|date formats?|data sizes?|dateiformat\w*|dateigross\w*|schriftgross\w*|datumsformat\w*)\b/,
  pivot:/\b(lamp stack|bulbs?|wiring|exploded view|disassembl\w*|explosion\w*|leuchtmittel|gluhbirne\w*)\b/,
  routing:/\b(email forwarding|senders?|absender\w*|permissions?|router|password\w*|redirect urls?|login page|edit profile|profil bearbeit\w*|passwort\w*)\b/,
  polyrhythm:/\b(teams?|players?|scores?|tickets?|concert dates?|seats?|spieler\w*|mannschaft\w*|platz\w*|platze\w*)\b/,
  patch:/\b(bus|rail|trains?|timetables?|stops?|itinerar\w*|fahrplan\w*|haltestell\w*|privacy|terms|polic(?:y|ies)|approval log|service agreement|file formats?|price changes?|training changes?|schedule changes?|permissions?|cookies?|agb|preisander\w*|datenschutz\w*|nutzungsbedingungen)\b/,
  replay:/\b(video|recordings?|passwords?|ssh|reset links?|passwor\w*|film\w*)\b/,
  encore:/\b(attend\w*|tickets?|equipment|gear|train\w*|headshots?|product photos?|stock photos?|file formats?|eintritt\w*|fahrkart\w*|produktfoto\w*)\b/,
  cascade:/\b(performance|render time|timings?|render speed|initial render|benchmarks?|ladezeit\w*|documentation|blog post|dokumentation|article about|artikel uber)\b/,
  panorama:/\b(gallery wall|opening (?:times|hours)|open hours|galeriewand|offnungszeiten)\b/,
  ribbon:/\b(overlay\w*|over (the |a )?(?:photo|image)|borders?|underlines?|text effects?|headings?|headline\w*|hairlines?|uberschrift\w*|uber (?:das |dem |ein )?(?:foto|bild))\b/,
  foundry:/\b(icon sets?|icon packs?|icon librar\w*|logo walls?|client logos?|trademark\w*|partner logos?|icon bibliothek\w*|piktogramme)\b/,
  landmark:/\b(register (?:for|a new)|registration|align (?:a |the )?(?:text|labels?|logo|headings?)|type setting|anmeld\w*|registrier\w*)\b/,
  montage:/\b(above the fold|below the fold|accordion menu|table of contents|before the fold|index page|faq|price index)\b/,
  dispatch:/\b(job (?:board|listing|ad|applican|application|opportunit|post|search)\w*|vacancies|hiring|recruit\w*|stellen\w*|jobsuche\w*)\b/,
  atlas:/\b(search engine|search ranking\w*|ranking updates?|search updates?|position change\w*|seo|sports? scores?|leaderboards?|high scores?)\b/,
  folio:/\b(history|biography|chronology|jahrhundert\w*|geschichte|historie)\b/,
  binding:/\b(web ?pages?|turn on|turn off|turn over the (?:title|page) to|caching|seitenlade\w*)\b/,
  inklink:/\b(remov\w* (?:the |all )?citations? from|hide citations|strip citations?|remove attribution)\b/,
  rostrum:/\b(live video|video footage|filming|film crew|photo of (?:an?|the)|video stream\w*)\b/
}

const incidental=new Set(['help','pricing','contact','end','visit','action','people','resource','policy','navigation'])
// An explicit promise to prevent a duplicate is part of the retry test.
const retrySafety=/\bwithout (?:double (?:billing|charging)|(?:billing|charging) (?:the |a |our |your )?(?:customer|client|user) twice|creating (?:a )?duplicate\w*|duplicating (?:the )?(?:job|order|event|charge))\b/g
const optOut=/\b(never|without|avoid|skip|omit|do not|don['’]?t|not|no|none|nicht|kein\w*|ohne|verzichte\w*|vermeid\w*)\b/

export function sceneFor(brief){
  if(brief.kind==='dashboard'||!['showcase','normal'].includes(brief.motion))return
  // Prefer one real task in the body. The hero already has a job to do.
  for(let turn=1;turn<=brief.parts.length;turn++){
    const index=turn%brief.parts.length
    const row=brief.parts[index]
    if(incidental.has(row.role))continue
    const text=row.goal.normalize('NFKD').toLowerCase().replace(/\p{M}/gu,'').replaceAll('ß','ss').replace(/[-_/‐‑–—\s]+/g,' ')
    const safeRetry=text.replace(retrySafety,'twice')
    if(optOut.test(safeRetry))continue
    const sentences=text.split(/[.!?;]\s+/)
    const hits=descriptions.filter(([name])=>{
      if(safeRetry!==text&&name!=='replay')return false
      const [sources,min,...groups]=rules[name]
      return sources.split(' ').includes(row.source)&&row.views>=min&&
        sentences.some(s=>!unrelated[name]?.test(s)&&groups.every(re=>re.test(s)))
    })
    // When both fit, explicit policy comparison is the more specific job.
    if(hits.length===2&&hits.some(([n])=>n==='grace')&&hits.some(([n])=>n==='dispatch'))
      hits.splice(hits.findIndex(([n])=>n==='dispatch'),1)
    if(hits.length!==1)continue
    const [[name,action,needs]]=hits
    return {name,index,action,needs}
  }
}
