import { readFileSync } from 'node:fs'
import { workspaceFor } from '../../scripts/lib/workspace.mjs'
import { writeNew } from '../../scripts/lib/files.mjs'

// Optional, task-specific implementations. Match a verb with the thing
// it acts on in a single decision. Never introduce a medium or a feature
// to justify a binding. English and German clues are hints, not copy.
const options = [
  ['locations','Select the same operating location on a map and in a list of site readings.',
    /\b(?:inspect|select|monitor|review|überwach\w*|prüf\w*|auswählen)\b/,
    /\b(?:station status map|depot map|charging station map|standortkarte|standorte auf der karte)\b/],
  ['timesheet','Keep project hours, dated entries and the week total together for review.',
    /\b(?:log|record|enter|submit|correct|erfass\w*|eintrag\w*|abgeb\w*)\b/,
    /\b(?:time ?sheets?|weekly project hours|zeiterfassung\w*|stundenzettel)\b/],
  ['monitor','Compare latency and failed requests in the same time interval and inspect the contributing routes.',
    /\b(?:monitor\w*|inspect|compare|watch|überwach\w*|vergleich\w*)\b/,
    /\b(?:api latency|endpoint latency|server error rates?|api latenz\w*|antwortzeiten der api)\b/],
  ['pipeline','Move one opportunity and reconcile the stage totals by stable ID.',
    /\b(?:move|manage|advance|track|update|verschieben|verwalt\w*|verfolg\w*)\b/,
    /\b(?:sales pipeline|sales opportunities|deal stages?|vertriebspipeline|vertriebschancen|verkaufschancen)\b/],
  ['breakdown','Reconcile an additive change against comparable dates and groups.',
    /\b(?:compare|break down|explain|trace|vergleichen|aufschlüsseln|erklären)\b/,
    /\b(?:sales change|sales by location|revenue by (?:group|channel)|umsatzänderung|umsatz je filiale)\b/],
  ['worksheet','Stage a rectangular group of counts by item and location, then check every changed key.',
    /\b(?:edit|paste|enter|adjust|eintragen|erfassen|bearbeiten)\b/,
    /\b(?:inventory counts|stock quantities|warehouse counts|lagerbestände|mengen je filiale)\b/],
  ['capacity','Check the full span of each booking against all its required resources.',
    /\b(?:avoid overlap|reschedule|schedule|check availability|umbuchen|belegung|doppelbuchung)\b/,
    /\b(?:shared resources|equipment|meeting rooms|resources|ressourcen|technik|räume)\b/],
  ['inbox','Preserve an unsent reply for each conversation and recipient.',
    /\b(?:draft a reply|draft replies|reply to|antworten entwerfen|antwortentwurf)\b/,
    /\b(?:support threads?|customer conversations?|shared inbox|kundenanfragen|postfach)\b/],
  ['queue','Filter a list, select an explicit set of records and verify a change by stable ID.',
    /\b(?:bulk|batch|hand off|assign several|reassign|mehrfachauswahl|gesammelt übergeben|mehrere .{0,40}zuweisen)\b/,
    /\b(?:tickets|orders|deliveries|shipments|contacts|lieferungen|sendungen|bestellungen|kontakte)\b/],
  ['cohort','Trace observed rates to their contributing counts on a common time axis.',
    /\b(?:retention|drop offs?|hörerbindung|abbruchrate)\b/,
    /\b(?:cohorts?|episodes?|listeners|viewers|zuschauer|hörer|episoden|kohorten)\b/],
  ['proofing','Anchor review comments to the source geometry and version of an artwork.',
    /\b(?:annotate|mark up|comment on|kommentieren|anmerken|markieren)\b/,
    /\b(?:artworks?|proofs?|image revisions?|packaging|entwürfe|verpackungen|druckvorlagen)\b/],
  ['interval','Select and enlarge a date interval while keeping the original scale and summary.',
    /chart|series|line graph|zeitreihe|diagramm|kurve/,
    /zoom|brush|focus|range|interval|date window|zeitraum|ausschnitt|vergrößer/],
  ['passage','Save a quotation as a reading note and return to the exact passage.',
    /save|bookmark|collect|clip|take notes|speicher|notier|sammel|merken/,
    /\b(?:quotations?|quotes?|sentences?|passages?|highlights?|excerpts?|reading notes?)\b|textstelle|zitat|auszug/],
  ['runbook','Try a failed dependency and compare which jobs complete on the next run.',
    /\bjobs?\b|pipeline|workflow|build step|aufträge|vorgänge|arbeitsschritte/,
    /parallel|dependenc|dependent|fail|block|retry|re run|rerun|abhängig|fehler|neustart/],
  ['sorting','Reorder a table with a pinned record and keep totals and CSV in sync.',
    /\bsort|reorder|pin a row|sortier|reihenfolge|zeile anheften/,
    /rows|table|ledger|transactions|entries|record|bills|rechnungen|zeilen|tabelle|buchungen/],
  ['palette','Use a keyboard command to format the selected text and restore focus.',
    /command palette|command menu|shortcut|keyboard command|befehl|tastenkürzel/,
    /paragraph|format|editor|\btext\b|writing|line of|schreib|absatz|zeile/],
  ['lens','Move between an artwork and a magnified detail using a linked locator.',
    /zoom|magnif|enlarge|loupe|pan across|close range|hidden details? (?:in|of)|into the (?:grain|fibres?|fibers?)|lupe|vergrößer|ausschnitt|kleinste details|aus der nähe/,
    /print|photo|image|artwork|detail|painting|drawing|\b(?:map|posters?)\b|bild|kunstwerk|fotografie|gemälde|zeichnung|plakat/],
  ['specimenbook','Open a volume from a shelf and keep the last spread of each book.',
    /\bbooks?\b|bookcase|volumes?|zines?|journals?|bücher|bände|buchregal/,
    /page through|browse|shelf|open|spread|leaf through|blätter|regal|aufschlag|öffne/],
  ['fieldwork','Keep individual observations traceable when regrouping data.',
    /regroup|group by|change grouping|reclassify|organize by|gruppier|neu ordnen|umordnen/,
    /observations?|sample points|data points|survey results|measurements|beobachtung|messwerte|datenpunkt/],
  ['weave','Recompose words and ink colors into a printable poster.',
    /\b(?:posters?|broadsides?|plakat\w*)\b/,
    /personali[sz]\w*|own (?:words|text)|typography|lettering|title|layout|eigene\w* (?:wörter|text)|schrift|titel/,
    /personali[sz]\w*|own (?:words|title|lettering|text|layout)|\b(?:change|design|edit|customi[sz]\w*|arrange|replace|(?:re)?compose)\b|gestalt\w*|eigene\w*|bearbeit\w*|änder\w*|setz\w*/],
  ['spread','Put individual products into a gift box with a quantity limit and undo.',
    /box|assortment|sampler|geschenk|schachtel|paket/,
    /fill|pick|put|choose|custom|build|pack|zusammenstell|auswähl|füllen/,
    /products?|items?|flavou?rs?|bars\b|packets?|sorten|produkte|tafeln|pralinen|pieces|truffles/],
  ['difference','Review exact position and size changes between two layout revisions.',
    /compare|inspect|review|mark|accept|check|spot|prüf|vergleich|änderung/,
    /layout|visual regression|visual diff|breakpoint|seitenentw|entwürf/,
    /revision|commit|version|shift|change|before and after|regression|moved|vergleich|verschieb|änderung/],
  ['thread','Pin an editorial discussion to exact words and return to them after a reply.',
    /comment|reply|discuss|resolve|komment|antwort|anmerk/,
    /passage|phrase|highlighted text|selected text|paragraph|quote|sentence|marked words|textstelle|absatz|zitat|satz|markierten text/],
  ['context','Vary which files inform an answer within a measured context limit.',
    /context|source budget|kontext/,
    /files?\b|document|sources?|datei|dokument|quellen/,
    /toggle|add|choose|switch|change|include|exclude|select|fit|budget|limit|auswähl|wähle|wechsel|ausschließ|einbezieh|auslass/],
  ['redact','Check the text left in an export when selected terms are removed.',
    /redact|mask private|remove sensitive|mask sensitive|schwärz|vertrauliche .*entfern/,
    /phrases?|terms?|words?|notes?|document|names?|text|records?|identifiers?|passage|wörter|stellen|notiz|dokument|namen/],
  ['handoff','Carry a chosen race number and its start time into a personal pass.',
    /bib|race pass|startnummer/,
    /choose|select|pick|wave|keep|pass|wähl|startzeit|laufpass/],
  ['procession','Turn the selected performances into a personal lineup while keeping their posters.',
    /shows?|gigs?|festival|lineup|sets\b|bands?\b|concerts?|konzert|auftritte|spielplan/,
    /my night|own lineup|personal (?:schedule|plan|lineup|programme|agenda)|my schedule|shortlist|itinerary|favorites?|favourites?|merk|eigen\w* (?:abend|programm)|persönlich/],
  ['register','Inspect a woven repeat at thread and cloth scale before specifying a fabric.',
    /weave|weaving|woven|warp|weft|twill|webart|gewebe|bindung|kette und schuss/,
    /zoom|inspect|switch|change|choose|thread|pattern|fabric|faden|muster|auswähl|änder|wechsel/],
  ['cutlist','Trim, reorder and play a silent timeline of typographic scenes.',
    /trim|reorder|retime|arrange|shorten|edit|schneid|kürz|anordn|neu ordn|bearbeit/,
    /kinetic type|typographic|title sequence|motion graphics|animated titles?|clip timeline|titelanimation|typografi|titelclips|titelsequenz/],
  ['retry','Retry only the failed part of a batch without losing successful changes.',
    /retry|resubmit|try again|failed|reject|wiederhol|erneut|fehlgeschlagen|ablehnung/,
    /batch|bulk|rows|records|partial|remaining|stapel|sammel|zeilen|einträge|teilweise/],
  ['branches','Test the same input on two competing edits and keep the result that works.',
    /compare|test|preview|pick|choose|try|verglei|wähl|entschei/,
    /branches|forks?|agent versions|two (?:interactive |live )?(?:versions|variants|previews)|implementations|lösungen|versionen|codezweig/,
    /\bcode\b|\bagents?\b|runnable|running|implementation|function|funktion|ausführ|zweig/],
  ['budget','Show where the next unit changes the bill. Use only the rates and units in the brief.',
    /\b(?:pric(?:e|ing)|plans?|bill(?:s|ing|ed|able)?|estimate|costs?|spend|spending|budget)\b|preis|kosten|rechnung|tarif/,
    /\b(?:usage|(?<!pull )(?<!merge )requests|paid seats|monthly|per (?:user|seat)|plan seats|api calls?|subscription)\b|nutzung|anfragen|monatlich|pro (?:mitglied|nutzer|platz)|lizenz|verbrauch/],
  ['seating','Choose actual seats in a venue and see the total as the party changes.',
    /select|pick|book|choose|reserve|wähl|buch|aussuch|reservier/,
    /seat map|seating|seats?|sitzplatz|sitzplätze|sitzplan|plätze/,
    /stage|theat|auditorium|venue|show|performance|concert|seat map|seating plan|concert hall|bühne|saal|vorstellung|konzert|sitzplan/],
  ['timetable','Change departure and check a connection, wait and arrival together.',
    /arrival|connect|transfer|timetable|waiting|ankunft|anschluss|umsteig|fahrplan|wartezeit/,
    /departure|train|ferry|railway|sailing|bus route|abfahrt|zug|bahn|fähre|schiff|abreise/],
  ['reserve','Select a range of dates, check minimum nights and show the full price.',
    /\bnights?\b|arrival|check in|date range|\bstay\b|näch|nacht|anreise|abreise|aufenthalt|zeitraum/,
    /rooms?\b|book (?:a |the )?(?:stay|night)|hotel|cabin|rental|cottage|lodging|per night|zimmer|übernacht|buchen|unterkunft|ferienwohnung|miete/],
  ['replay','Inspect a recording, jump to an event and share an exact moment.',
    /watch|replay|inspect|jump|timeline|scrub|seek|timestamp|share|abspiel|wiederg|spring|zeitstempel|teil/,
    /session|replay|recording|playback|user events|sitzung|aufzeichnung|mitschnitt/],
  ['atlas','Connect a constellation to its position in the wider sky.',
    /identify|zoom|locate|explore|place|see|show|find|verort|ansicht|entdeck|zeig|erkund/,
    /star map|constellation|night sky|sky chart|sternbild|sternenkarte|sternkarte|sternenhimmel/],
  ['hinge','Change folding panels and inspect the clearance in plan.',
    /width|dimension|opening|panels|clearance|adjust|folds|breite|durchgang|öffnung|elemente|lichte/,
    /folding door|sliding door|bi ?fold|folding partition|falttür|faltwand|schiebewand/],
  ['sync','Keep two or more live previews on one undo history.',
    /undo|redo|history|\bsync\b|synchron|linked|all sizes|all views|across|rückgängig|verlauf|gleichzeitig/,
    /responsiv|preview|breakpoint|screen size|viewport|layouts?|vorschau|bildschirm|phone[^.!?]{0,60}desktop|desktop[^.!?]{0,60}phone|handy[^.!?]{0,60}desktop/],
  ['reframe','Reflow one live preview without resetting its state.',
    /preview|resize|switch|compare|test (?:a |the )?(?:preview|layout|breakpoint)|vorschau|vergleich|wechsel|verkleiner|umschalt/,
    /mobile|phone|tablet|width|breakpoint|responsiv|viewport|desktop and|handy|breite|gerät|pixeln|(?:layout|app|website|page|preview|screen|design) .{0,55}\b(?:two|three|all|different|\d+) (?:screen )?sizes\b|bildschirmgrößen/],
  ['measure','Let someone drag a real grid gap and compare it with the original.',
    /resize|change|edit|adjust|drag|review|measure|prüfen|zieh|änder|anpassen/,
    /spacing|gutter|\bgaps?\b|abstand|abstände|zwischenraum|lücke/],
  ['revision','Keep or undo a proposed edit in place.',
    /\b(?:accept|reject|undo|restore|review(?=\s[^.!?;]{0,48}\b(?:edits?|revisions?|changes?|diff|fix(?:es)?)\b)|approve|suggest|apply|roll (?:it )?back)\b|annehmen|übernehm|ablehn|rückgängig|prüfen|bestätig/,
    /\b(?:edits?|revisions?|changes?|diff|corrections?|suggestions?|replacements?|wording|fix(?:es)?)\b|änderung|korrektur|vorschlag/],
  ['subtitle','Edit cue boundaries and receive the revised caption timings.',
    /edit|timing|retime|fit|drag|save|export|change|korrigier|speicher|bearbeit|verschieb/,
    /subtitle|captions? (?:track|timing|editor|ends?)|video[^.!?]{0,60}caption|caption[^.!?]{0,60}video|\bsrt\b|untertitel/],
  ['records','Check extracted fields against the exact text that supplied them.',
    /extract|parse|check|verify|highlight|inspect|pick|extrahier|prüf|markier|auslesen|anklick/,
    /\b(?:fields?|structured data|json|records?)\b|felder|datenfeld|datensatz/,
    /\b(?:extract\w*|pars(?:e|ed|ing)|json|structured|invoices?|statements?|receipts?|document|table|database|data|spreadsheet|pdf)\b|extrahier|auslesen|ausgeles|rechnung|beleg|datensatz|datenfeld/],
  ['excerpt','Trace several claims to passages in the same document without losing your place.',
    /evidence|citation|\bsources?\b|claim|quoted|zitat|aussage|beleg|quelle/,
    /conflict|disagree|contradict|several|scroll|two claims|compare|both|hop between|jump [^.!?]{0,60}back|widerspr|mehrere|vergleich|nachschlag/],
  ['evidence','Connect an answer to a sentence the reader can check.',
    /find|cite|check|jump|locate|highlight|verify|see|open|trace|show|prüf|zeig|find|spring|öffne|anklick/,
    /\bsources?\b|citations?|\bquotations?\b|\bquot(?:ed|es?) (?:text|from|in|by|on page)\b|passages?|evidence|note in context|(?:original|cited|highlighted) (?:sentence|paragraph|passage)|zitat|zitiert|aussage|beleg|quelle/],
  ['waterfall','Show which concurrent dependency delays a request.',
    /inspect|compare|time|cost|delay|latency|faster|wait|engpass|wartezeit|dauert|schneller/,
    /concurrent|dependencies|critical path|parallel|waterfall|api response.{0,30}script|abhängigkeiten|kritische[rn]? pfad|gleichzeitig[^.!?]{0,60}laden|laden gleichzeitig/],
  ['compare','Inspect two aligned image versions through one movable loupe.',
    /zoom|magnif|loupe|vergrößer|vergrösser|lupe/,
    /changes?|image|scan|photos?|labels?|revisions?|retouch|original|vorher|entwurf|druck|foto|bild/],
  ['cutout','Bend the baseline of a short word across foreground shapes.',
    /curve|bend|overlap|layer|weave|wrap|bieg|gebogen|krümm|schicht/,
    /lettering|typography|type\b|letters?|caption|headline|schrift|buchstab|überschrift|grundlinie/],
  ['specimen','Try real words in a type specimen at different sizes.',
    /preview|type|enter|rotate|resize|choose|try|set|testen|eingeben|drehen|ändern/,
    /typeface|lettering|font|specimen|typography|schriftart|schriftproben|schriftschnitt|laufweite/],
  ['imprint','Connect a wordmark to the state of its menu.',
    /menu|navigation|menü|schalter|button[^.!?]{0,60}links/,
    /wordmark|brand mark|studio name|\blogo\b|wortmarke|bildmarke|signet/],
  ['signet','Animate existing parts of an identity mark on focus and hover.',
    /hover|focus|animate|point at|fokus|berühren|animiere|drüberfähr/,
    /wordmark|brand mark|studio name|\blogo\b|wortmarke|bildmarke|signet/],
  ['basket','Review exact variants, update the item count, undo an edit and keep a local selection.',
    /\b(?:basket|shopping bag|bag|cart|shopping list|order list|warenkorb|einkaufsliste|bestellliste)\b/,
    /\b(?:quantit(?:y|ies)|line totals?|subtotals?|item counts?|each item|each variant|pieces?|mengen?|anzahl|zwischensumme|stück(?:e|zahl|zahlen)?)\b/,
    /\b(?:change|edit|adjust|remove|check|save|keep|review|update|undo|ändern|entfernen|prüfen|sichern|speichern|bearbeiten|anpassen|aktualisieren)\b|(?:^|\s)(?:änder|prüf|erhöh|zähl|lösch|korrigier)\w*/],
  ['stock','Link a material and size to real price, availability and a bag.',
    /weave|fabric|finish|material|textile|linen|leather|wool|stoff|gewebe|oberfläche|leder|filz/,
    /sizes?|variant|stock|availability|small|large|größe|gröss|bestand|verfügbar/],
  ['edition','Change ink plates and receive the selected ink names.',
    /buy|select|sell|\bbag\b|basket|\bcart\b|choose|bestellen|kauf|wählen|warenkorb/,
    /\binks?\b|risograph|\briso\b|(?:print|poster) and (?:its )?size|print layers?|layers? [^.!?]{0,60}poster|kunstdruck|druckfarbe|druckplatte/],
  ['press','Reveal the overlap in a two-ink print.',
    /register|compare|separate|toggle|overprint|mix|overlap|overlay|layer|scrub|trennen|mischen|überdruck|passer|schieber/,
    /\binks?\b|printing plate|screenprint|screen print|druckfarbe|druckplatte|siebdruck|farbschicht/],
  ['merge','Reconcile alternate route segments and recalculate distance.',
    /choose|accept|merge|edit|select|combine|route change|keep [^.!?]{0,60}section|keep [^.!?]{0,60}stretch|kombinier|zusammenführ|übernehm|wählen|entscheid/,
    /\broutes?\b|different courses|course changes?|detour|strecken|umleitung|etappen|radtour|segments? on the map/],
  ['isolate','Select one part of an illustration while keeping its surroundings visible.',
    /isolate|inspect|focus|explore|examine|reveal|pick|zeige|untersuche|erkunde|isolier|hervorheb|abblend|folgen/,
    /cutaway|anatomy|illustration|cross section|layers? of|drawing|querschnitt|aufbau|schicht|zeichnung/],
  ['calendar','Offer an importable calendar file for the exact event, using the venue time zone.',
    /\b(?:screenings?|shows|(?:selected|chosen|film|this|the|next|a|each) show|concerts?|events?|performances?|appointments?|lessons?|visits?|bookings?|classes|tours?|slots?|date of the performance|veranstaltung\w*|konzert\w*|vorstellung\w*|vorfuhrung\w*|vorführung\w*|termin\w*|besuch\w*)\b/,
    /\b(?:calendars?|icalendar|ics|kalender\w*)\b/,
    /\b(?:add|export\w*|download\w*|save|import\w*|put|speichern|eintragen|hinzufügen|herunterladen|laden)\b|(?:^|\s)übernehmen\b|\bim (?:eigenen |persönlichen )?kalender (?:behalten|vormerken)\b|\bkeep\b.{0,65}\bin (?:my|your|the) calendar\b/],
  ['programme','Open the details of an event while keeping the lineup in place.',
    /\b(?:view|details?|see|inspect|choose|pick|find|explore|browse|expand|reveal|open|check|select|auswähl\w*|ansehen|planen|aufzieh\w*)\b|öffne/,
    /\b(?:line ?up|programmes?|screenings?|films?|concerts?|artists?|gigs?|shows?|festivals?)\b|aufführung\w*|spielplan|programm|konzerte?\b/,
    /\b(?:line ?up|timetable|running order|showtimes?|set times?|slots?|schedule|headliner|details? (?:of|for|on) (?:a |an |each |the )?(?:concert|screening|show|gig|event)|(?:concert|screening|show|event|gig) details?|(?:from|in|on|through) (?:our |a |the )?programme|(?:browse|explore|expand|open) (?:our |a |the )?(?:festival )?programme)\b|spielplan|zeitplan|programm (?:öffnen|ansehen|durchsuchen)|(?:aus dem|im) programm|konzertdetails/],
  ['route','Move between chapters and retain each reading position.',
    /index|contents|jump|move|select (?:a |the )?(?:chapter|article|story)|open|navigate|browse|öffne|wähle|inhalt|wechsel|spring|weiterles/,
    /chapters?|essays?|stories|articles?|interviews?|kapitel|geschichten|artikel/],
  ['folio','Expand a project from its index and return to the same entry.',
    /gallery|portfolio|\bprojects?\b|collection|arbeiten|projekt/,
    /details?|case stud|inspect|open|expand|browse|close up|larger|ansehen|öffne|betracht|vergröß|groß werden/],
  ['disclose','Animate native disclosures, including interrupted keyboard toggles.',
    /faq|accordion|disclosure|häufige fragen|akkordeon/]
]

const byName=new Map(options.map(([name,summary])=>[name,summary]))
export function bindings() {
  return Array.from(byName,([name,summary])=>({name,summary}))
}
export function identify(name){
  if(!byName.has(name))throw Error('Unknown workbook binding.')
  return name==='disclose'?'disclosure':name
}
// An application review may follow a photo change. A photo credit may
// contain a source. Neither is a document edit or a checked quotation.
function related(name,groups,text) {
  if(!groups.every(re=>re.test(text)))return false
  if(!['revision','evidence','excerpt','weave','programme','calendar'].includes(name))return true
  return text.split(/[.!?;]\s+/).some(part=>{
    if(!groups.every(re=>re.test(part)))return false
    if(name==='calendar'||name==='revision'||name==='weave')return true
    if(/\bsources?\b/.test(part)&&/\b(condition|function|debugger|build|compile|editor|codebase|project files?|webpage|html|repository)\b/.test(part)&&
        !/\b(cit\w*|sentence|passage\w*|quote\w*|claim\w*|answer\w*|fact\w*|attribution)\b/.test(part))return false
    if(name==='programme')return !/\b(?:editions?|correction|mistake|source text|which claim)\b|ausgabe|korrektur/.test(part)
    if(/\b(?:source code|open source|data source|authorship|attribution|copyright|credits?)\b|urheber|bild(?:rechte|nachweis|quelle)|fotocredit/.test(part))return false
    return !/\b(?:image|photo|photograph|artwork|font|music|asset|video|sound|illustration) sources?\b|\bsources? (?:details? )?(?:for|of) [\p{L} ]{0,32}\b(?:images?|photographs?|photos?|prints?|illustrations?)\b/u.test(part)
  })
}
// Public pages supply their own content. A photograph of the activity,
// a list of specifications or a static list of dates is not a request
// for a configurator. Require a matching decision and a place to use it.
const publicActions={
  calendar:   ['place','site'],
  programme:  ['place','site'],
  procession: ['place','site'],
  seating:    ['place','site'],
  timetable:  ['place','site'],
  reserve:    ['place','site'],
  atlas:      ['place','site'],
  stock:      ['product'],
  basket:     ['product'],
  spread:     ['product','place'],
  folio:      ['portfolio'],
  route:      ['site','portfolio']
}
const publicOptions=options.filter(([name])=>Object.hasOwn(publicActions,name))
  .sort(([a],[b])=>Number(b==='calendar')-Number(a==='calendar'))

function visitor(name,kind,{role,source,views},text) {
  if(!publicActions[name].includes(kind))return false
  const interactive=source==='ui'||source==='data'
  const event=interactive||['booking','event','action'].includes(role)
  if(name==='calendar')return event&&!/\b(?:poster|flyer|brochure|posterbild|plakat|broschüre)\b/.test(text)
  if(name==='programme')return event&&!/\b(?:poster|doors?|credits?|reviews?|flyer|booklet|plakat|einlass)\b/.test(text)&&
    /\b(?:open|expand|pick|choose|select|inspect|reveal|details?|auswählen|wählen|öffnen|aufklappen)\b|öffne|konzertdetails/.test(text)
  if(name==='procession')return event&&/\b(?:save|add|select|choose|build|plan|pick|keep|bookmark)\b|vormerk|zusammenstell|hinzufüg|auswähl|speicher/.test(text)
  if(name==='seating')return event
  if(name==='timetable')return (event||role==='visit')&&
    /\b(?:connection|change trains|transfer|connecting|anschluss\w*|umsteig\w*)\b/.test(text)&&
    /choose|select|check|compare|change|catch|pick|verpass|prüf|vergleich|erreich|wähl|änd(?:ere|ern)/.test(text)
  if(name==='reserve')return (interactive||role==='booking')&&
    /\b(?:nights|stay|check out|date range|(?:a|one|each|per|first|\d+) night)\b|nächt|übernacht|abreis|zeitraum|(?:eine|pro) nacht/.test(text)&&
    /choos(?:e|ing)|select|book|pick|reserve|check (?:the )?(?:price|availab)|calculate|wähl|buch|reservier|anfrag|berechn|prüf/.test(text)
  if(name==='atlas')return (interactive||role==='demo')&&/star map|sky chart|constellations? (?:in|on) the (?:night )?sky|stern(?:en)?karte|sternbild/.test(text)&&
    /locate|zoom|explor|find|verort|erkund|entdeck/.test(text)
  if(name==='spread')return (interactive||role==='configurator')&&
    /box|assortment|sampler|schachtel|paket/.test(text)&&
    /fill|pick|put|choose|build|pack|zusammenstell|auswähl|füllen/.test(text)
  if(name==='basket')return (interactive||['action','configurator','collection','pricing'].includes(role))&&
    !/\b(?:gift bag|canvas bag|woven basket|laundry basket|paper bag|bike basket|bag size|bin bag|market basket analysis|tragetasche|stofftasche|wäschekorb|korbgeflecht)\b/.test(text)&&
    (/\b(?:basket|cart|shopping bag|shopping list|order list|warenkorb|einkaufsliste|bestellliste)\b/.test(text)||
      /\b(?:items?|totals?|prices?|subtotal|pieces?|order|line|cart|remove|checkout|quantit(?:y|ies))\b/.test(text))
  if(name==='stock')return (interactive||role==='configurator')&&
    /sizes?\b|größ|gröss/.test(text)&&/price|availability|available|stock|bag|cart|preis|bestand|verfüg|warenkorb/.test(text)&&
    /pick|select|choose|check|change|switch|compare|wähl|änder|prüf|wechsel|vergleich/.test(text)
  if(name==='folio')return ['hero','gallery','collection','casework','workspace'].includes(role)&&
    (interactive||views>1)&&/project|case stud|projekt|arbeit/.test(text)&&
    /\b(?:expand|open|return to|back to|close)\s+(?:(?:the|each|a|an|any|selected|individual|one|that|same)\s+){0,3}(?:projects?|case stud|portfolio|index|entry|details?)|öffne|aufklappen|zurück|schließ/.test(text)
  if(name==='route')return (interactive||['story','collection','resource'].includes(role))&&
    /position|return to|resume|where i left|back to|fortsetzen|zurück|weiterles|lesestelle/.test(text)
  return false
}

export function recommend(brief,allow=()=>true) {
  // These are direct controls with no running animation. A still working
  // surface still needs to filter, report or accept its real input.
  const desk=workspaceFor(brief)
  if(desk)return [{name:desk.name,summary:byName.get(desk.name),index:desk.index}]
  const still=brief.motion==='still'
  const page=!!brief.kind&&!['dashboard','software'].includes(brief.kind)
  if(still&&!page)return []
  const chosen=new Set(),results=[]
  const limit=brief.motion==='showcase'?3:brief.motion==='calm'?1:2
  for(const [index,spec]of brief.parts.entries()){
    if(spec.role==='end'||spec.role==='help')continue
    const text=' '+spec.goal.normalize('NFC').toLowerCase().replace(/[-_/]/g,' ')+' '
    // Split unrelated actions before matching.
    // Avoid prescribing a module on a negative instruction.
    if(/\b(?:never|without(?! (?:losing|moving|resetting|leaving)\b)|avoid|skip|omit|do not|don['’]?t|not|no|none|nicht|kein\w*|ohne(?! [^,.!?]{0,64}zu (?:verlieren|löschen|verlassen|ändern)\b))\b/.test(text))continue
    if(!page&&brief.kind&&!['ui','data'].includes(spec.source))continue
    const match=(page?publicOptions:options).find(([name,,...groups])=>
      name!=='disclose'&&(!still||name==='calendar'||name==='basket')&&!chosen.has(name)&&allow(name,index)&&
      (page?text.split(/[.!?;]\s+/).some(t=>visitor(name,brief.kind,spec,t)&&related(name,groups,t))
        :related(name,groups,text)))
    if(!match)continue
    const [name,summary]=match
    results.push({name,summary,index})
    chosen.add(name)
    if(!page&&results.length>=limit)break
  }
  // With a small suggestion budget, keep an explicit calendar handoff
  // even when an earlier section also lets the visitor open show details.
  if(page&&results.length>limit&&/\b(?:calendar|icalendar|ics|kalender\w*)\b/i.test(brief.action||'')){
    const save=results.findIndex(t=>t.name==='calendar')
    if(save>=limit)results[limit-1]=results[save]
  }
  return results.slice(0,limit)
}

export function attach(folder,slug) {
  const name=identify(slug)
  for(const file of [name+'.css', name+'.mjs', name+'.d.mts', 'README.md']) {
    const url=new URL('./'+slug+'/'+file,import.meta.url)
    writeNew(folder+'/'+file,readFileSync(url))
  }
}
