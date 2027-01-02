// Fit a real mechanism to evidence the builder already has. All output strings
// come from the installed collection or this file. Never copy the client's
// words, links, colours, private filenames or draft copy to a preview.
import { readBrief } from '../../assets/workbook/brief.mjs'
import { workStep } from '../../assets/workbook/work-surface.mjs'
import { workspaceFor } from './workspace.mjs'
import { samplesPhoto } from './utility.mjs'
import { audibleEdit } from './visitor-actions.mjs'
import { intent } from '../direct.mjs'
import { entry, words } from './collection.mjs'

const quiet=new Set(['help','contact','newsletter','booking','action','trust'])
const visual=new Set(['photo','work','model','film'])
const read=s=>words(intent(s))
const hit=(phrase,re)=>re.test(phrase)

// Read affirmative pairs before intent() removes ordinary negative requests.
// Two images alone are insufficient. Their framing must be comparable.
function alignedPair(goal){
  const pair=read(goal.replace(/\b(?:with and without|without and with|mit und ohne|ohne und mit)\b/giu,' abpair '))
  return /\babpair\b/.test(pair)&&
    /\b(?:same|matched framing|registered|aligned|identical|fixed (?:view|crop)|selbe[mnrs]?|gleiche[mnrs]?|de[nmr]selben|dasselbe|deckungsgleich\w*|identisch\w*)\b/.test(pair)&&
    !/\b(?:plans?|subscriptions?|features?|memberships?|tarif\w*|mitgliedschaft\w*|different (?:angles?|crops?|views?)|(?:ander\w*|unterschiedlich\w*) (?:winkel\w*|perspektiv\w*|aus(?:schnitt\w*|richtung)))\b/.test(pair)
}

function propose(ctx) {
  const {kind,part,views:n,opening,carry,subject,project,shared,still}=ctx
  const {role,source}=part, text=read(part.goal)
  const is=(...roles)=>roles.includes(role)
  const says=re=>hit(text,re)
  const about=re=>says(re)||hit(subject,re)
  const art=visual.has(source), ui=source==='ui', data=source==='data'
  const images=art&&n>1, series=art&&n>=3
  const need=value=>({skip:value})
  // Alternatives solve the same decision. Compare them, never stack them.
  const offer=(codes,reason,textStudy,layout)=>({codes:codes.split(' '),reason,textStudy,layout})
  const icons=/\b(?:icons?|iconset|symbolbibliothek|piktogramm\w*|symbole?|pictograms?|glyphs?|signage|leitsystem\w*)\b/
  const album=/\b(?:tracks?|songs?|playlist\w*|audio|podcasts?|albums?|alben|music|musik\w*|sound\w*|recordings?|tonaufnahme\w*|aufnahme\w*|horprobe\w*|stucke?|klang)\b/
  const print=/\b(?:posters?|plakat\w*|prints?|editions?|brochure\w*|ausgaben?|zeitschrift\w*|magazine\w*|book covers?|drucke?|umschlage?)\b/
  const schedule=/\b(?:tickets?|admission|showtimes?|performances?|screenings?|shows?|concerts?|programm\w*|veranstaltung\w*|spielplan\w*|vorstellung\w*|konzert(?:e|en|termin\w*|abend\w*|ticket\w*|karte\w*)?|einlass\w*)\b/
  const quote=/\b(?:testimonial\w*|reviews?|voices?|quote\w*|testimon\w*|zitate?|stimmen|kundenstimmen|rezension\w*)\b/
  const plants=/\b(?:garden\w*|nurser\w*|botani\w*|plants?|harvest\w*|horticultur\w*|gartnerei\w*|garten\w*|ernte\w*|\w*pflanzen?|saat|blute\w*)\b/
  const food=/\b(?:flavou?rs?|ingredien\w*|recipes?|menus?|dishes|plates?|ice cream|gelato|chocolate|eis\w*|speisen?|sorten?|rezepte?|zutaten?|gerichte?|kuch\w*|backerei)\b/
  const building=/\b(?:architec\w*|architekt\w*|buildings?|bauwerk\w*|floor plan|grundriss\w*|facade\w*|fassade\w*)\b/
  // In "the image shows a shirt", shows is a verb. A support ticket
  // is a request for help. Neither implies a staged event or admission.
  const performance=says(schedule)&&!says(/\b(?:support|tickets? (?:desk|queue|status)|bugs?|issues?|helpdesk|it service|incidents?|kundenservice|anfragen?|storung\w*)\b/)&&(
    says(/\b(?:showtimes?|screenings?|shows? (?:time|start|date|run|lasts?|and time)|live shows?|evening shows?|doors open|concerts?|einlass\w*|abendkasse\w*|spielplan\w*|vorstellung\w*|konzert(?:e|en|termin\w*|abend\w*|ticket\w*|karte\w*)?)\b/)||
    says(/\b(?:theatre|theater|curtain|cinema|stage|artist|venue|schedule|weekends?|performances?|admission|box office|festival|running order|kino|buhne\w*|saal|spielzeit\w*|auffuhrung\w*|zuschauer\w*)\b/)||
    is('event')||says(/\b(?:(?:our|both|choose|several|new|upcoming|two|three|all|evening|selected|different|next|\d+) shows?|shows? on (?:a|the|(?:mon|tues|wednes|thurs|fri|satur|sun)day))\b/))
  const proof=part.role==='proof'||opening
  const store=kind==='product'||is('configurator','collection','compare','service')
  const film=source==='film'||says(/\b(?:filmstills?|films|movies?|film stills?|filmsequenz\w*|filmszenen|filmausschnitte|stills?|szenen|footage)\b/)
  const save=says(/\b(?:schedule|running order|times?|line|pass|seats?|arrival|share|save|keep|admission|tickets?|sales|speichern|mitschicken|plan|termin\w*|zeiten|karte\w*|platz|merken|teilen|einlass|kasse)\b/)
  const stock=says(/\b(?:remaining|in stock|stock|reserved|capacity|inventory|verfugbar\w*|bestand\w*|reserviert\w*|verbleibend\w*|platze)\b/)
  const library=is('gallery','collection','casework','resource')
  const stats=is('metrics')||data
  if(is('careers')&&!images)return need('Keep the open roles and the application path direct.')
  if(['capacity','inbox','worksheet','pipeline','timesheet','locations'].includes(ctx.workspace))
    return need(workStep(ctx.workspace,role,opening?0:1))
  if(is('action','visit','booking')&&says(/\b(?:calendar file|calendar export|to (?:\w+ )?calendar|ics|icalendar|kalenderdatei|(?:in|im) (?:\w+ )?kalender)\b/))
    return need('Keep the chosen event, local start, time zone and venue in the file. Offer the download or open the calendar. Do not claim a calendar accepted it without a verified response.')
  if(quiet.has(role))return need('Keep the route, credits or control direct. Carry the existing selection in ordinary HTML.')
  if(/\b(?:plain text only|(?:no|without) (?:any )?(?:effects?|animations?|motion)|text only|nur text|nur als text|(?:keine?|ohne) (?:animierte\w* )?(?:effekte?|animation\w*|bewegung))\b/.test(words(part.goal)))return need('Keep the requested text treatment.')
  if(!text)return need('No positive visual task in this row.')
  if(ctx.workspace==='queue'&&!is('metrics')&&!says(/\b(?:trend\w*|chart|diagramm|line graph|zeitreihe\w*)\b/))
    return need('Keep IDs, selection and ownership in one working list. A row history is a sequence of events. Use the queue behavior in the workbook.')
  if(ctx.workspace==='monitor'){
    if((data||ui)&&opening)return offer('R110 N38','Move one inspection point through the same intervals on each chart and in the table. Give time one scale and give each measurement its own labelled units. Preserve gaps.')
    return need(workStep(ctx.workspace,role,opening?0:1))
  }
  if(ctx.workspace==='breakdown'){
    if((data||ui)&&opening)return offer('R110 N38','Use one common scale for both periods, even if the earlier period is larger. Link matched dates to the contributing rows. Leave gaps where evidence is incomplete.')
    return need(workStep(ctx.workspace,role,opening?0:1))
  }
  if(ctx.workspace==='cohort'&&(data||ui)&&opening)
    return offer('R110 N38','Connect the time cursor to the matching rows. Use actual counts and a fixed denominator per series. Preserve missing samples as gaps.')
  if(ctx.workspace==='proofing'&&images&&['photo','work'].includes(source)&&
     (opening||is('workspace','compare','proof','demo'))&&
     about(/\b(?:zoom(?:ed|ing|en|t)?|magnif\w*|loupe|lupe\w*|heranzoomen|vergro[se]\w*)\b/)&&
     about(/\b(?:align\w*|register\w*|same (?:point|scale|framing|coordinate\w*)|overlay\w*|synchron\w*|deckungsgleich\w*|gleiche\w* (?:position|stelle|massstab)|bereinanderlegen|ubereinander\w*)\b/))
    return offer('R214 R051','Check that both revisions share the same coordinates before linking the loupe. Use the same feature and magnification in both. Preserve the active comment and version when returning to the whole image.')
  if(ctx.workspace==='proofing'&&art&&opening&&about(/\b(?:annotations?|markers?|pins?|mark\w*|punkt\w*|anmerk\w*|komment\w*|comment\w*)\b/))
    return offer('R051 R143','Tie the point and the comment to an ID in one revision. Keep both at the same source coordinates under resize.')
  // A list can reuse the images from the actual selection. A contact link,
  // receipt or authored ending on its own never warrants a visual treatment.
  const picture=source==='photo'||source==='work'
  const personal=/\b(?:greetings?|handwritten|gift notes?|personal (?:note|message|greeting)|postcards?|birthday card|postage stamps?|gruss\w*|gluckwunsch\w*|postkarte\w*|briefmarke\w*|karte zum geburtstag|widmung\w*)\b/
  const tangible=/\b(?:gifts?|wrap\w*|keepsakes?|souvenirs?|postcards?|parcel\w*|prints?|printed|postage stamps?|geschenk\w*|einpack\w*|verpack\w*|postkarte\w*|briefmarke\w*|druck\w*|ausdruck\w*|drucken|beilegen|papier)\b/
  const selectable=/\b(?:shortlist\w*|selected|saved|picked|favo[u]?rites?|my (?:selection|list|prints|photos|choices)|auswahl\w*|gemerkt\w*|gewahlt\w*|favoriten\w*|ausgewahlt\w*|mein\w* (?:bilder|fotos|liste)|\w*merkzettel\w*|einkaufszettel\w*|marktzettel\w*)\b/
  const toGo=/\b(?:print\w*|keep|take (?:away|with)|with me|save\w*|download\w*|export\w*|share\w*|speicher\w*|ausdruck\w*|herunterlad\w*|mitnehm\w*|mitgeben|teilen|drucken)\b/
  if(is('end')){
    const pickedPhotos=(images&&picture&&says(/\b(?:photos?|images?|prints?|pictures?|postcards?|bilder\w*|fotos?|drucke|motive|portrats?)\b/))||
      (ctx.linkedPhotos&&(ui||picture))
    if(pickedPhotos&&says(selectable)&&says(toGo))
      return offer('N39','Reuse one photo per actual selected item next to the saved list. Remove it with the item and clear the whole stack at zero. Keep the prices, names and export separate.')
    if(picture&&says(personal)&&says(tangible))
      return offer('R170','Let the chosen photo settle beside the closing wordmark. Start and stop with the same crop. Keep the routes and credits still.')
    return need('Keep the route, credits or control direct. Carry the existing selection in ordinary HTML.')
  }
  if(picture&&!film&&is('service','resource','feature','proof','configurator')){
    if(says(personal)&&says(tangible))
      return offer('R170 N32','Use the same picture and trim in the preview and in the printed card. Set the actual greeting in readable type. Test its longest line and the empty state.')
    if(says(tangible)&&says(/\b(?:tag\w*|stamp\w*|labels?|sticker\w*|etikett\w*|anhanger\w*|stempel\w*)\b/)&&
       says(/\b(?:personali[sz]\w*|name\w*|day|date|initials?|own|sign\w*|eigen\w*|wahlen|wahle|erganz\w*|datum|tag der|besuch\w*)\b/))
      return offer('N32','Build a small set of matching labels with a shared outline. Put the actual name or visit date on the one the visitor keeps.')
  }
  if(ui&&is('configurator')&&says(/\b(?:totals?|price\w*|quantit\w*|subtotals?|amounts?|costs?|preise?|menge\w*|betrag\w*|anzahl|gesamt\w*|summen?)\b/))
    return need('Make quantity and total directly legible. Reuse the item photograph from the selection. Let the actual count and total change together.')
  if(opening&&kind==='place'&&picture&&!performance&&
     says(/\b(?:mondays?|tuesdays?|wednesdays?|thursdays?|fridays?|saturdays?|sundays?|market days?|opening hours?|jeden|offnungszeiten|markttag\w*|wochentag\w*|montags?|dienstags?|mittwochs?|donnerstags?|freitags?|samstags?|sonntags?)\b/)&&
     about(/\b(?:shop\w*|flower\w*|stall\w*|farmers? market|florist\w*|bakery|bakeries|coffeehouse|pop up|buchladen|marktstand\w*|wochenmarkt\w*|verkaufsstand\w*|laden|backerei\w*|manufaktur\w*|blumenladen\w*)\b/))
    return offer('N32','Keep the main product visible. Use a single recognisable shop mark to carry the confirmed hours and take visitors to available dates. Never style it like an endorsement.','T031')
  if(is('pricing')&&!stock)return need('Keep prices easy to scan. Use the same values for the choice and the final total.')

  // Operational views need a foreground task. Never suggest an ambient
  // animation just because somebody is looking at a dashboard.
  if(stock&&(stats||images)&&says(/\b(?:total|of|reserved|used|remaining|gesamt\w*|davon|von|reserviert\w*|verbleibend\w*|belegt)\b/))
    return offer(art?'R378':'R022','Use the same observed total and reserved counts on every view. Leave the actual availability in text.')
  if(kind!=='dashboard'&&(ui||art||data)&&audibleEdit(text))
    return offer('R405','Match the same phrase in the raw and edited excerpts. Map the playhead through actual cut times. Switching in a removed gap lands on the next retained word. Start silent and never overlap players.')
  if(stats) {
    if(says(/\b(?:forecast\w*|predic\w*|prognose\w*|vorhersag\w*)\b/))
      return offer('R320','Separate the observed series from projections at the exact last observation. Name the horizon.')
    if(says(/\b(?:rank\w*|positionen|platzierung\w*|rang\w*|leaderboard)\b/)&&says(/\b(?:days?|weeks?|months?|over time|history|year\w*|monat\w*|verlauf|entwicklung|wochen?|saison\w*|seasons?|tage\w*)\b/))
      return offer('R066','Follow one named item across measured ranks. Show missing periods as gaps.')
    if(says(/\b(?:daily|days?|calendar|kalender\w*|taglich\w*|je tag|pro tag|tagen?)\b/)&&says(/\b(?:activity|sales|count\w*|log|visits?|entries|days?|eintrag\w*|pro tag|aktivitat\w*|besuche\w*|anzahl|tage)\b/))
      return offer('R085','Use real daily values. Keep unobserved days distinct from zero and offer a list for small screens.')
    if(says(/\b(?:outlier\w*|anomal\w*|spikes?|alert\w*|auffallig\w*|hochstwert\w*|ausreisser|warnung\w*)\b/))
      return offer('R338','Show one exceptional sample beside the range that makes it unusual. Keep its exact date and value accessible.')
    if(says(/\b(?:share|percent\w*|of the total|parts of|split|breakdown|anteil\w*|aufteilung\w*|prozent\w*|verteilung|zusammensetzung)\b/))
      return offer('R022 R172','Use disjoint parts of one measured total. Supply the denominator and account for rounding.')
    if(says(/\b(?:series|over time|monthly|growth|trend\w*|years?|timeline|histor\w*|quarter\w*|zeitreihe\w*|wachs\w*|entwicklung|verlauf|pro monat|pro jahr)\b/))
      return offer('R110 N38','Label comparable series directly. Preserve the same unit, origin and time intervals when switching range.')
    if(says(/\b(?:width|height|area|dimensions?|massstab|abmessung\w*|breite|hohe|flache\w*|grosse\w*)\b/))
      return offer('A03','Show dimensions on one common scale. Label both axes and keep exact values outside the marks.')
    if(says(/\b(?:compare|ranking|difference\w*|lower|higher|gap|versus|vs|vergleich\w*|unterschied\w*|abstand|werte|gegenuber)\b/))
      return offer('R054 R262','Keep both values directly labelled on one scale. Use the gap only for measurements in the same unit.')
    if(is('metrics')&&says(/\b(?:total|hours?|people|users?|count\w*|anzahl|stunden?|mitglieder|kunden|gesamt\w*|besucher\w*)\b/))
      return offer('M17','Keep one verified figure and its unit inseparable at every width. Do not animate a live value through false totals.')
  }
  // This is a measurement tool, not a generic picture on a landing page.
  if((kind==='dashboard'||kind==='software')&&(ui||art)&&
      (is('workspace','demo','proof','feature')||opening)&&
      (samplesPhoto(text)||samplesPhoto(shared)&&says(/\b(?:pick\w*|sample|pipette|colour|color|pixel|messpunkt\w*|farbwert\w*|farbton\w*)\b/)))
    return offer('R020','Read the source pixels. Carry the selected values to the actual output and keep the original recoverable.')
  if(kind==='dashboard')return need('Keep the actual tool directly usable. Use a display study only for a known measurement or relationship.')

  // The actual recording, marks and screen states drive these studies.
  if((art||data||ui)&&says(album)&&says(/\b(?:play\w*|listen\w*|hear|audition|preview\w*|mix|horen|horprobe\w*|wiedergab\w*|abspiel\w*|probehor\w*|vergleichen|klang)\b/)) {
    if(says(/\b(?:switch|compare|before|versus|between|isolate|isolat\w*|two|zwei|wechsel\w*|vergleich\w*|vorher|zwischen)\b/))
      return offer('R405','Use matched, time-aligned samples from both recordings. Preserve the playhead on a change and leave sound off on arrival.')
    if(says(/\b(?:chapters?|timestamps?|cue points?|kapitel\w*|zeitmarken|abschnitt\w*)\b/))
      return offer('R393','Pair chapter starts with the actual audio playhead. Keep every chapter reachable by title and time.')
    if(series&&says(/\b(?:cover\w*|artwork|sleeves?|hullen?|plattencover\w*)\b/))
      return offer('R325','Pair each recording with its own artwork. Advance the index from the player, with a named play control.','T055')
    return offer('N35 R010','Derive the trace from the recording. Keep the same playhead when the view changes. Never start sound on page load.','T043')
  }
  // A physical key field needs an attached result, not a row of unrelated
  // shortcut badges. Do not select hardware from "press" or "key" alone.
  if(kind==='product'&&(art||ui)&&n>=1&&
     says(/\b(?:keyboard|keypad|macropad|keycaps?|arrow keys?|physical keys?|mouse buttons?|tastatur\w*|pfeiltasten?|tastenkappe\w*|maustasten?)\b/)&&
     says(/\b(?:try|tap|press|locate|find|position\w*|placement|layout|reach|function\w*|where|try out|druc\w*|orten|lage|erreich\w*|belegung|funktion\w*|antippen|testen|ausprobieren)\b/))
    return offer(ui?'N46 R143':'R143 N46','Register the active control to the real layout. Keep the matching key and its function legible together. Provide a named touch target and preserve browser shortcuts.',null,'L11')
  if(ui&&says(/\b(?:shortcuts?|hotkeys?|keyboard|key combination|keystrokes?|press|type a|typing|tasten\w*|tastatur\w*|eingeben|eintippen)\b/))
    return offer('N46','Show a real key sequence beside its actual result. Leave a visible gap at narrow widths. Trigger the same action from touch.',null,'L06')
  if((ui||source==='work')&&says(/\b(?:export\w*|transfer\w*|convert\w*|drag and drop|copy to|paste|handoff|ubergabe|ubertrag\w*|ubern\w*|einfu\w*|umwande\w*|verschieb\w*)\b/)&&says(/\b(?:between|from|into|to|file|app\w*|tools?|code|clipboard|asset\w*|icons?|aus|zwischen|quelltext|datei\w*|format\w*|werkzeug\w*|ziel)\b/))
    return offer('C06','Show the actual input and destination. Complete the transfer only when the real copy, conversion or export succeeds.')
  if(is('integration')&&says(/\b(?:partners?|plugins?|tools?|services?|apps?|platforms?|integrations?|platformen|dienste\w*|werkzeuge|programme|partner\w*|schnittstellen|systeme)\b/)){
    if(says(/\b(?:groups?|categories|branches|routes?|lists|gruppen|listen|pfade|kategorien)\b/))
      return offer('R115 M04','Group real endpoints by the job they support. Let selection reveal which direction data travels.')
    return offer('R069 C05','Use approved partner marks connected to one real operation. Write the named endpoints out on touch.')
  }
  if((is('demo','workspace','process','proof')||ui)&&says(/\b(?:document\w*|notes?|annotations?|revisions?|proofs?|proofreading|transcript\w*|protokoll\w*|freigabe\w*|dokument\w*|notiz\w*|entwurf\w*|anmerkung\w*)\b/))
    return offer('N30 R217','Carry the same line or selected revision from its source to the result. Use actual text and shallow, readable layers.')
  if(ui) {
    if(says(/\b(?:flow|steps?|states?|from|through|sequence|handoffs?|abfolge|schritt\w*|abgabe|bearbeit\w*|zustande|ablauf|prufung)\b/)&&n>=2)
      return offer('R217 N30','Connect the input, intermediate state and result of one task. Show only states that exist.')
    if(is('collection','gallery')&&n>=3)
      return offer('R370 R336','Keep one genuine screen readable at a time. Use device outlines only when the device changes what can be done.')
    if(says(/\b(?:toolbar|tools?|command\w*|select|edit\w*|filter\w*|search|pick\w*|auswahlen|suche\w*|sortier\w*|werkzeug\w*|funktionen|befehl\w*|markier\w*)\b/))
      return offer('N68','Keep the real command, a legible input and its actual next state. Use the same font and icon family as the product.')
    if(n>=2&&is('compare','usecase','feature'))return offer('C08','Show how one screen changes the other. Keep the affected area visible and labels separate from the images.')
    return need('Keep the actual screen readable. Locate the operation first, then select a treatment for that operation.')
  }

  // Timed visits, actual directions and physical changes of scale.
  if(picture&&says(/\b(?:hallenplan\w*|saalplan\w*|raumplan\w*|lageplan\w*|(?:venue|museum|hall|arena|indoor|exhibition) (?:plan|map)|plan of the (?:hall|venue))\b/)&&
     says(/\b(?:sektor\w*|bereich\w*|raum(?:e|en)?|halle[n]?|wand\w*|wande\w*|stande|saal|zones?|rooms?|sectors?|booths?|areas?|galleries|gallery|walls?|exhibits?|entrances?)\b/))
    return offer('R193','Bind named zones to a real floor plan. One selection updates the matching detail, availability and text list together. For a single floor omit the exploded view.')
  if(art&&says(/\b(?:floor plans?|storeys?|levels of the building|grundriss\w*|stockwerk\w*|etagen?)\b/))
    return offer('R193','Locate the same room in plan and elevation. Keep the written route available at every floor.')
  if((art||data)&&says(/\b(?:elevation|trail|ascent|contour|hohenmeter|wanderweg\w*|anstieg\w*|hohenprofil)\b/))
    return offer('R109','Use a measured route and its elevation. Keep a selected checkpoint in sync across map and profile.')
  if(picture&&is('proof','feature','resource','process','story','demo')&&(
     says(/\b(?:magnif\w*|loupe|zoom (?:in|into|closer)|lupe\w*|vergro[se]\w*|heranzoomen|nahaufnahme\w*)\b/)||
     says(/\b(?:identify|see how|how (?:to|can|do)|check|inspect\w*|examine|spot|tell|recognis\w*|recogniz\w*|check\w*|woran|erkenne\w*|pruf\w*|betracht\w*|unterscheid\w*|identifizier\w*)\b/)&&
     says(/\b(?:ripe|ripeness|freshness|buds?|petals?|stems?|stitches|stitching|grain|threads?|weave|fibres?|fibers?|notches|hallmarks?|maker s mark|frisch\w*|reife\w*|bluten\w*|blatter\w*|knospe\w*|stiel\w*|maserung\w*|gewebe|nahte\w*|fasern?|papierfaser\w*|pragung\w*|signatur\w*)\b/)))
    return offer('R214 R143','Pick a feature whose presence changes the decision. Bind the detail to source coordinates. Confirm that the zoom resolves more detail and keep named targets accessible on touch.')
  if(images&&picture&&is('collection','compare','service')&&
     says(/\b(?:prices?|price per|costs?|how much|price tags?|preis\w*|stuckpreis\w*|kostet|kosten)\b/)&&
     says(/\b(?:each|size\w*|units?|portions?|per (?:item|set|piece|pack)|bundles?|sets?|included|pack sizes?|grossen?|einheit\w*|umfang|stuck|inhalt\w*|jeweils|pro (?:stuck|bund|set|portion)|packung\w*|bunde|strauss\w*)\b/)&&
     !says(/\b(?:awards?|prizes?|auszeichnung\w*|verleihung\w*|preisverleihung\w*)\b/))
    return offer('R326 R277','Label each actual item with its unit, price and contents. Keep the price visible before selection and calculate the saved total from the same data.')
  if(series&&picture&&is('gallery','collection')&&
     says(/\b(?:seasons?|months?|through the year|im jahr|monate\w*|monat\w*|jahreszeit\w*|saison\w*)\b/)&&
     about(/\b(?:flowers?|bouquets?|market|harvest\w*|berries|garden\w*|plants?|fruit\w*|blumen\w*|schnittblumen\w*|garten\w*|gartnerei\w*|bluten\w*|beeren|ernte\w*|wochenmarkt\w*|gemuse\w*|obst\w*)\b/))
    return offer('M19 R171','Show a real specimen for each available period. The chosen photograph, period and caption should change together. Distinguish typical seasons from current stock.')
  if(art&&says(/\b(?:size|scale|diameters?|dimensions?|as large|grossenvergleich\w*|grosse\w*|massstab\w*|abmessung\w*|durchmesser|lange|breite)\b/)&&images&&
     (is('compare')||says(/\b(?:compare|side by side|comparison|vergleichen|gegenuber|nebeneinander)\b/)))
    return offer('R234 A03','Align cutouts at a common anchor and scale them by a measured dimension. Name the unit and show the unrounded numbers.')
  const sky=/\b(?:starry|stars|astronom\w*|planetarium\w*|orbit\w*|cosmos|galax\w*|night sky|observator\w*|stern\w*|nachthimmel|weltall\w*|kosmos)\b/
  if(art&&opening&&about(sky)&&!still)
    return offer('R391 N64','Sample the horizon colours from the real subject. Keep scientific imagery intact and confine the sky treatment to the surrounding space.','T030')
  if(art&&says(sky)&&is('story','feature','proof','process')&&!still)
    return offer('N64 R391','Let an actual silhouette or the edge of a projection define the light. Leave the subject readable through the transition.','T015')
  if((art||data)&&save&&performance&&is('event','resource','proof','feature')&&
     says(/\b(?:keep|save|share|itinerary|programme|running order|personal|ticket|pass|seats?|speichern|mitnehmen|teilen|merken|karte|plan|programm|einlass)\b/))
    return offer('R211','Bind a saved programme to the chosen time and place. Give directions and opening time. Never imply admission or manufacture a barcode.')
  if(images&&performance&&is('gallery','event','collection','feature','story','hero'))
    return offer('R204 R254','Use one still per performance. Expose the name, place and next start alongside the chosen still.',null,'L07')
  if((is('visit','service')||kind==='place'&&proof)&&art&&says(/\b(?:entrance\w*|directions?|shuttle|landmarks?|approach|map|location|way to|find us|address\w*|stations?|eingang\w*|eingange|ecke|adresse\w*|orientierung|anfahrt|karte\w*|lageplan|haltestelle\w*|weg|routen?|standortadresse)\b/))
    return offer('R146','Match a real approach photo to the correct entrance. Verify positions and directions. Keep a written address and a usable route link.')
  if(is('visit','event')&&performance)
    return need('Keep showtimes and availability stationary. Carry the selected title into a compact list of times and the saved plan.')
  if(is('visit'))return need('Keep dates, directions and access information directly readable. Use a map only with verified positions.')

  if(images&&picture&&is('compare','story','feature','proof','process','demo')&&alignedPair(part.goal))
    return offer('R272 R214','Keep one crop fixed. Expose both states with labelled choices on touch and keyboard. For a slight camera shift on one plane, see assets/layers/paired.md. Use a comparison window only when landmarks agree at both widths.')
  // Inspectable commercial and editorial objects. An item count is evidence,
  // not a request for the tool to repeat an image to fill a shape.
  if(art&&says(/\b(?:before and after|retouch\w*|grading|proof types?|colour proof|restor\w*|vorher nachher|vorher und nachher|bearbeitete fassung|farbkorrektur\w*|andruck\w*|retusche|restaurier\w*)\b/)&&images&&is('compare','story','feature','proof','process','demo'))
    return offer('R214 R272','Register both views at one scale, then let one restrained boundary reveal the actual change. For two photos of one plane see assets/layers/paired.md. Keep either state directly accessible.')
  const layer=/\b(?:layers?|stacked|combination\w*|mix and match|zusammenstell\w*|kombination\w*|\w*schichten?|\w*schicht|schicht\w*|paaren|beiden sorten|zwei \w*sorten)\b/
  if(is('configurator')&&images&&(says(layer)||carry&&hit(shared,layer)))
    return offer('V001','Use aligned images per independent choice. Keep the rest of the object fixed. Carry every choice into the same saved result.')
  // Two registered endpoints can make a useful stepped view. Require
  // evidence of physical movement before suggesting a sequence.
  if(images&&source!=='film'&&!still&&!is('gallery','collection','compare','casework')){
    const parts=/\b(?:hinge\w*|case|lid|housing|mechanism|layers?|components?|screws?|gears?|wafer\w*|scharnier\w*|gehause\w*|deckel\w*|bauteile?|mechanik\w*|schraub\w*|\w*schichten?|\w*waffel\w*)\b/
    const reveal=/\b(?:disassem\w*|exploded view|exploded assembly|exploded diagram|pull(?:s|ing)? apart|come(?:s)? apart|separat\w* along|explosionsansicht\w*|explosionszeichnung\w*|auseinander\w*|zerleg\w*)\b/
    const change=/\b(?:open\w*|close\w*|split|separat\w*|assembly|offne\w*|offn\w*|aufklapp\w*|aufgeht|zuklapp\w*|abheb\w*|los\w* sich|trennen|trennt|heben sich)\b/
    if((says(reveal)&&(source==='model'||says(parts)))||
       (says(change)&&says(parts)&&(source==='model'||says(/\b(?:frames?|shots?|states|registered|aligned|positions?|sequence\w*|stellungen|ansichten|einzelbilder\w*|sequenz\w*|aufnahmen|positionen)\b/))))
      return offer('V002 R143','Check for registered views from the same camera. Travel from closed to open on the real axis. Hold the labels at the endpoint. Use two stills if only the endpoints exist.','T031')
  }
  if(art&&says(/\b(?:cross section|pull apart|opens?|open up|exploded|inside|offne\w*|offnung|auseinander\w*|innenleben|aufbau|querschnitt\w*|aufklappen)\b/)&&
    (source==='model'||says(layer))&&n>=2)
    return offer('R143 R096','Keep the object on one axis. Anchor each label to an exposed detail. Use the line study only if actual edges clarify construction.')
  if(art&&(hit(project,food)||is('resource','collection','compare','configurator','process'))&&says(/\b(?:ingredients?|flavou?rs?|sauce|fresh|fruit|recipe\w*|menu|berries|nuts|sorbet|zutaten?|rezepte?|\w*beeren|\w*fruchte\w*|sorbet\w*|eissorten|geschmack)\b/)){
    if(is('resource')&&says(/\b(?:recipe\w*|rezepte?)\b/))
      return offer('R231','Match only the ingredients of the chosen recipe. Keep quantities and steps as real text that survives a print or share.')
    if(images&&is('compare','collection','configurator'))
      return offer(n===2?'R426':'R277 R326','Compare portions in the same framing. Keep the name, actual serving unit and price attached to each selection.','T061')
    if(images&&is('process','story'))return offer('M19 R137','Use successive photographs of the same ingredient. Choose the frame widths to keep the visible change in view.')
    if(opening||is('feature','configurator'))return offer('R231 R326','Keep the package or serving in place. Change the ingredient and its name from one real selection.')
  }
  if(art&&is('process','story')&&about(plants)&&!says(/\b(?:power plant|industrial plant|plant operations?|growth mindset|fertigungsanlage)\b/)&&says(/\b(?:growth|stages?|seasons?|months?|saat|jahr\w*|monat\w*|saison\w*|keimung)\b/))
    return offer(series?'N31 M19':'R178','Map one crop to its real stages. Keep the selected month visible. Only use the growth study if the actual plant shape matches.')
  if(art&&says(/\b(?:stock|colourway\w*|finishes|swatches|materials?|textures?|fabric\w*|glazes?|stoff\w*|oberflachen?|material\w*|lacke?|farbton\w*|muster\w*|holzarten|ausfuhrungen|farben)\b/)&&images&&store)
    return offer(source==='model'?'R075 R168':'R168 R075','Use the real sample, its name and the matching detail view. Preserve the active variant throughout the next step.',null,n>=3?'L01':null)
  if(art&&(source==='model'||store)&&says(/\b(?:360|turntable|around the object|all sides|rotate\w*|rotation|all angles|dreh\w*|alle seiten|drehen|rundum\w*|ringsum)\b/)&&n>=3)
    return offer('R359','Require matching angles in a registered sequence. Link fixed details to the correct angle and provide named views without dragging.',null,'L11')
  if(art&&says(/\b(?:measurements?|annotat\w*|hotspots?|macro|cutaway|inspect\w*|features? of|construction|details?|detailsicht|bauteil\w*|makro\w*|merkmale|funktionen|einzelteil\w*|anschlusse|einzelheiten|konstruktion)\b/)&&!is('gallery','collection'))
    return offer('R143 R051','Place each callout on a real feature. Set positions in image coordinates and expose each detail as a label on touch.',null,says(/\b(?:instrument|knob\w*|dial\w*|regler|schalter)\b/)?'L02':null)
  if(art&&store&&about(plants)&&says(/\b(?:sunlight|shade|sonnig\w*|halbschatt\w*|licht|schatten)\b/)&&!still)
    return offer('R362','Let light fall on the surrounding surface. Keep plant colours intact. State actual light requirements in text.')
  if(art&&store&&images&&says(/\b(?:pair\w*|compare|choose|side by side|select\w*|variants?|lineup|sets?|range|sortiment|kombin\w*|sorten?|varianten|vergleich\w*|gegenuber|nebeneinander|auswahl\w*|wahlen)\b/))
    return offer(n===2?'R426 R117':'R277 R326','Align the products in one view. Give every variant a readable name, unit and value and preserve the selected one.')
  if(art&&store&&says(/\b(?:packaging|label\w*|packs?|box\w*|bottle\w*|dose\w*|schachtel\w*|verpack\w*|etikett\w*)\b/))
    return offer('R326','Put the actual contents on the visible face of the object. Update the count and contents when the selection changes.')
  if(source==='model'&&is('feature','hero')&&kind!=='portfolio')
    return offer('R114','Use the existing silhouette to cross one boundary. Keep product type and the first action legible at the narrowest crop.')
  if((art||data)&&says(/\b(?:plans?|steps?|stages?|process\w*|phases?|milestones?|roadmap|schritte|phasen?|stationen|meilenstein\w*|entwicklungs\w*|ablauf)\b/)&&is('roadmap','process','story'))
    return offer('R398 R217','Use actual milestones and a named outcome for each transition. Keep the order visible without animation.')
  if(is('process','integration','usecase')&&says(/\b(?:pipeline|source\w*|workflow\w*|feeds?|output\w*|stages?|inputs?|connected|links?|branches|ubergabe|quelle\w*|daten\w*|eingang\w*|ausgabe\w*|schritte|verbind\w*|verzweig\w*)\b/))
    return offer('R126 M04','Draw only true dependencies. Count actual sources and outcomes. Remove junctions with no role in the process.')

  // Archives, people and image sequences.
  if((is('testimonial')||says(quote))&&is('testimonial','proof','customers','story')&&images)
    return offer(n>=4?'C01 R361':'R361','Pair a short verified quotation with its actual speaker. Reveal more voices only on request. Never fabricate endorsements.','T024')
  if(images&&is('people','careers'))return offer('R206 R216','Link each approved portrait to its actual name and role. Keep reading order stable without hover.')
  if(is('customers')&&images&&says(/\b(?:logos?|clients?|marks?|customer\w*|kunden\w*|referenz\w*|partner\w*|marken)\b/))
    return offer(says(/\b(?:studies|projects?|stories|fallstudien|projekte|berichte)\b/)?'R136 R213':'M12 N66','Use only approved marks. Link each to its actual case when available. Expose a labelled list at phone width.')
  if(art&&(says(icons)||hit(project,icons)&&says(/\b(?:zeichen|wegweiser|mark|mode|stroke|linie|flache)\b/))){
    if(opening&&n===1)return offer('R221','Use the exact glyph in one construction view. Return to the intact, usable mark before advancing.')
    if(n>=6&&library)return offer('R196 N28','Lead with a representative subset and allow direct search through the full list. Carry one chosen symbol into its next use.')
    if(n>=3)return offer('N28 M13','Keep each pictogram associated with a real, named action. Use the same stroke sizes as the rest of the set.')
    if(is('compare')&&images)return offer('R117','Align both versions of the same symbol. Provide direct controls for each state. Keep them legible at their final size.')
    if(says(/\b(?:signs?|signage|platform|display|wayfinding|destination|wegweiser\w*|anzeige|bahnhof|ziel|hinweis\w*)\b/))
      return offer('R153','Use an actual destination or name as the legend. Verify that the selected mark remains readable at its real display size.','T052')
    if(is('feature','story'))return offer('R221','Keep the selected mark intact at both ends. Use a single construction view if it helps explain the drawing.')
  }
  if(source==='work'&&images&&about(icons)&&says(/\b(?:sets?|packs?|stickers?|paket\w*|bogen|aufkleber|sammlungen)\b/))
    return offer('N32 M13','Show the actual members of each set. Bind the download to those exact files.')
  if(art&&says(/\b(?:ink\w*|halftone|screenprint\w*|overprint\w*|colour separation|siebdruck\w*|rasterung|druckfarbe\w*|druckplatte\w*|uberdr(?:uck|ucken)\w*|farbauszuge?)\b/))
    return offer('R081 R074','Use the same artwork in every pass. Let the actual inks determine the palette and the final registration.','T080')
  if(images&&film&&(library||proof||is('story')))return offer('R204 R312','Show real stills from the available footage. Keep the chosen shot, title, credit and playback target together.','T036')
  if(images&&says(print)){
    if(library||proof)return offer(n>5?'R319 N33':'R033 R254','Respect the actual print ratios. Move only the selected edition forward. Keep an index of titles available.','T069',n>=4?'L14':null)
    return offer('R254 R033','Make each edition identifiable by its title and cover. Open the chosen work at its real proportions.')
  }
  if(images&&says(/\b(?:panorama\w*|skyline|horizon\w*|exposure\w*|landschaft\w*|rundblick|weitwinkel\w*)\b/))
    return offer('R044 R428','Line up the real horizon across adjacent photographs. If they cannot be registered, use distinct labelled windows.')
  if(series&&is('gallery','collection','casework','hero')) {
    if(says(/\b(?:archive\w*|index|search\w*|categor\w*|filter\w*|directory|themen|rubrik\w*|suche\w*|kategorien|sammlung\w*|verzeichnis|archiv\w*)\b/))
      return offer(n>=8?'N55 R141':'R141 R254','Use the title as a stable handle to a single image. Keep the same selected work in the spatial view and list.',n>=6?'T097':null,'L05')
    if(says(/\b(?:sequence|passage|through|journey|inside|outside|room\w*|rundgang|reihenfolge|durch|eintritt|innenraume?|raume)\b/))
      return offer('R377 R254','Establish a common entry point between successive views. Keep any text outside the moving aperture.')
    if(says(/\b(?:specimens?|shapes?|forms?|silhouettes?|flowers?|leaves|fruchte|bluten|formen|konturen|blatter|silhouetten)\b/))
      return offer('R171 M19','Use the real outlines from each specimen as the index. Keep one consistent scale or explicitly label differences.')
    if(kind==='portfolio'||is('casework')){
      if(about(building))return offer('R254 M19','Respect verticals and the photographer’s chosen crop. Name each project before revealing a detail.',null,'L03')
      return offer(n>=8?'N69 N27':n>=5?'N23 R226':'M19 R254','Keep each project selectable and shown in its own aspect ratio. Preserve the visited work on the return to the index.','T027','L05')
    }
    return offer(n>=7?'N27 R226':'M19 R254','Preserve a distinct subject for each frame. Keep the selected frame centred on touch and expose its caption.')
  }
  if(art&&is('process','story','feature','proof')&&images){
    if(about(building)&&says(/\b(?:drawing\w*|sketch\w*|plans?|entwurf\w*|zeichnung\w*|skizze\w*)\b/))
      return offer('R163 R214','Match a real drawing to a photograph taken from the same direction. If they do not register, present them side by side.')
    if(about(plants)&&says(/\b(?:greenhouse|growing|gewachshaus\w*)\b/))
      return offer('M19 R137','Keep the scale of the growing environment visible. Place details between the nearest and widest shots.')
    if(n>=3)return offer('M19 R137','Use successive photographs to explain one change. Give space to the frame that carries the evidence.',null,is('story')?'L08':null)
    if(says(/\b(?:transform\w*|change\w*|turns? into|paired|contrast|beide|wechsel\w*|verander\w*|ubergang|wird zu|wandelt)\b/))
      return offer('R140 R154','Use the two real states of the same subject. Expose each cleanly at an endpoint and provide a still pair.')
  }
  if(art&&opening&&says(/\b(?:headline|masthead|letter\w*|typograph\w*|wordmark|schriftzug|wortmarke|buchstab\w*|titel\w*|lettern)\b/))
    return offer(n>=3?'N42 N59':'N25 N67','Use an image the reader can identify in the part of the name it occupies. Keep the full name in accessible text.')
  if(art&&opening&&about(plants))
    return offer('R190 A21','Follow the outline of the actual subject into the next view. Retain the same ground colour at the join.')
  if(art&&proof&&n===1&&says(/\b(?:detail|texture|print|crop|surface|magnif\w*|korn|korner|papier|struktur|textur\w*|ausschnitt\w*|oberflache)\b/))
    return offer('R143','Bind each detail to the real focal point in the full image. Use a static close-up on a narrow phone.')
  return need('Keep this row straightforward. If a distinct interaction is missing, search the actual material and task in the collection.')
}


export function publicStudy(code,expected) {
  const match=entry(code)
  if(!match||expected&&match.type!==expected)throw Error('Missing installed '+(expected||'reference')+' in selection.')
  const {name,type,site,source,sourceLabel,url,recording,award}=match
  return {code:match.code,type,name,site,source,sourceLabel,url,...(award&&{award}),...(recording&&{recording})}
}

export function studiesFor(kind,input) {
  const brief=readBrief(kind,input)
  const {parts,carry,motion}=brief
  const project=read(brief.offer)
  const subject=project+' '+read(brief.proof)
  const shared=subject+' '+(carry?read(carry.name):'')
  const workspace=workspaceFor(brief)
  const result={kind,motion,sections:[],board:[],...(workspace&&{workspace})}
  const picked=new Set()
  let typeCount=motion==='showcase'?2:motion==='normal'?1:0
  let layoutCount=kind==='dashboard'?0:1
  // The workbook caps equivalent compositions at four views. Recover the
  // validated count only to distinguish a short series from an actual archive.
  for(const [index,part] of parts.entries()) {
    if(part.role==='end'&&!part.finish)continue
    const views=(index===0?input.views:input.sections[index-1][3])??part.views
    const linked=carry?.rows.includes(index)||false
    const {role,source}=part
    const item={index,role,source,views,linked}
    result.sections.push(item)
    // Only earlier, linked still photographs can support a saved collection.
    const linkedPhotos=linked&&result.sections.some(item=>item.index>0&&item.index<index&&
      item.linked&&['photo','work'].includes(item.source)&&item.views>=2&&
      ['collection','gallery','compare','casework','configurator'].includes(item.role))
    const selection=propose({kind,workspace:workspace?.name,linkedPhotos,part,views,subject,project,shared,carry:linked,opening:index===0,still:motion==='still'})
    if(selection.skip){
      item.skip=selection.skip
      continue
    }
    const {codes,reason,textStudy,layout}=selection
    const options=codes.filter(code=>!picked.has(code))
    if(!options.length){
      item.skip='Continue the existing study instead of repeating it. Carry the selected item or show a plain result.'
      continue
    }
    item.reason=reason
    item.study=publicStudy(options[0],'component')
    if(options[1]) item.alternative=publicStudy(options[1],'component')
    picked.add(item.study.code)
    if(textStudy&&typeCount&&!picked.has(textStudy)){
      item.text=publicStudy(textStudy,'text')
      picked.add(textStudy)
      typeCount--
    }
    if(layout&&layoutCount){
      item.layout=publicStudy(layout,'layout')
      layoutCount--
    }
  }
  // Prefer one real object per section. The remaining places can show type
  // or composition. A longer brief keeps its full section-by-section result.
  for(const field of ['study','text','layout'])for(const item of result.sections) {
    if(result.board.length<12&&item[field])result.board.push(item[field].code)
  }
  for(const item of result.sections) {
    if(item.alternative&&picked.has(item.alternative.code))delete item.alternative
  }
  return result
}

export function formatStudies(plan) {
  const lines=[plan.kind+' · '+plan.motion+' · local studies']
  if(plan.workspace)lines.push(plan.workspace.subject,plan.workspace.instructions,plan.workspace.test,
    'Use the local '+plan.workspace.name+' behavior in the dashboard workbook. Visual studies below are optional.')
  if(plan.motion==='still')lines.push('Use the resolved frame or plain content. Turn off all motion in the page.')
  if(plan.motion==='calm')lines.push('Keep important content still. Use a short change on an intentional action only.')
  for(const part of plan.sections) {
    lines.push('',[part.index,part.role,part.source,part.views||'',part.linked?'· same selection':''].filter(v=>v!=='').join(' '),
      '  '+(part.reason||part.skip))
    for(const [key,label] of [['study','Inspect'],['alternative','Instead'],['text','Type option'],['layout','Layout study']]) {
      const row=part[key]
      if(row)lines.push('  '+label+'   '+row.code+'  '+row.name+'  ·  '+row.site)
    }
  }
  if(plan.board.length)lines.push('','Inspect the actual material before keeping a study. Compare alternatives separately.',
    'Use parts.mjs --show CODE for source and options. Add --out NEW_FOLDER to this brief command for a local preview.')
  return lines.join('\n')
}
