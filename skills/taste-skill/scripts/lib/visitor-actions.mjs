// Read the decision the site must support. Only a fixed, local rule can
// produce a recommendation. No matching words or file contents are echoed.
const rules=[
  // Require independent object and action signals. A lone "book" or "run"
  // must not redirect a creative brief to a shop or an events calendar.
  ['place','rental','venue',
    /\b(?:hire|rent(?:al)?|miet\w*|leih\w*|ausleihen)\b/,
    /\b(?:equipment|return|duration|dates|pick up|tools|deposit|kaution|ausstattung|ausrustung|ruckgabe|abholen|zeitraum)\b/],
  ['place','trip','route',
    /\b(?:boat|ferry|shuttle|train|tram|bus|sailing|crossing|connection|timetable|boot|bahn|zug|schiff|verbindung|uberfahrt|hinfahrt|ruckfahrt)\b/,
    /\b(?:return|departs?|sails?|stops?|rides?|fare|departures?|departing|return trip|abfahrt\w*|ruckfahrt|hinfahrt|fahrzeiten|abfahrt|ablegt|halt\w*|fahrpreis\w*|abfahr\w*|umsteigen)\b/],
  ['place','programme','calendar',
    /\b(?:screenings?|shows?|showtimes?|performances?|guided tours?|matinees?|doors open|exhibitions?|vorstellung\w*|fuhrung(?:en)?|vorfuhrung\w*|auffuhrung\w*|einlass|spielzeiten|kinoabend\w*)\b/,
    /\b(?:start\w*|begins?|time\w*|choose|pick|seat\w*|admission|tickets?|book(?:ing)?|doors|today|week\w*|host|entries|reser\w*|public|bieten|buchen|buchbar|karten|karte|anmeld\w*|wahl\w*|platz\w*|eintritt\w*|termine?|zeit\w*|beginn\w*|spielplan|uhr|verkauf\w*)\b/],
  ['place','opening','time',
    /\b(?:visiting|visit|opens?|openings?|hours|closed|visitors?|besuch\w*|offnung\w*|zugang|eintritt\w*|geoffnet|offen|geschlossen|ausstellung)\b/,
    /\b(?:address|entrance|access|directions|arrive|visiting hours|admission|when|parking|saturday|sunday|anfahrt|adresse|weg|eintritt\w*|eingang|barrierefrei|offnungszeiten|haus|anreise)\b/],
  ['site','programme','live-date',
    /\b(?:events?|veranstaltung\w*|termine?|concerts?|konzerte|lesungen)\b/,
    /\b(?:choose|attend|save|calendar|date\w*|tickets?|lineup|schedule|auswahlen|kalender|termin\w*|merken|anmelden|buchen|speichern|planen)\b/],
  ['site','archive','collection-index',
    /\b(?:collection\w*|archive\w*|catalog\w*|records|directory|manuscripts|specimens|sammlung\w*|katalog\w*|archiv\w*|bestande|dokumenten|objekte|verzeichnis)\b/,
    /\b(?:look up|search\w*|browse|explore|find|filter\w*|durchsuch\w*|durchstobern|entdecken|suchen|finden)\b/],
  ['site','reading','reading',
    /\b(?:back issues?|issues?|editions?|essays?|articles?|ausgaben?|artikel|aufsatze|beitra\w*)\b/,
    /\b(?:read|download|publish\w*|weekly|subscribe|newsletter|lesen|abonnieren|veroffentlichen|durchblattern|erscheint)\b/],
  ['site','audio','audio',
    /\b(?:music|songs?|tracks?|concerts?|album|recordings?|record|episodes?|sets|musik|songs?|stucke|alben|album|aufnahmen|mitschnitte|horproben|folgen)\b/,
    /\b(?:listen\w*|play\w*|stream\w*|hear|audition|preview|horen|anhoren|reinhoren|abspielen|vorhoren|horproben)\b/],
  ['site','learning','learning',
    /\b(?:courses?|classes|lessons?|modules?|workshops?|kurs\w*|schulung\w*|lektionen|seminare|fortbildungen)\b/,
    /\b(?:enrol\w*|register|levels?|join|attend|sign up|schedule|syllabus|curriculum|learn|anmelden|buchen|einschreiben|stufe|anfanger|voraussetzungen|teilnehmen|einstieg)\b/],
  ['product','range','fit',
    /\b(?:dimensions?|measurements?|materials?|sizes?|finishes|length|weight|fit|masse|abmessungen|grosse\w*|hohe|breite|materialien|varianten|ausfuhrungen|gewicht)\b/,
    /\b(?:models?|specifications?|options?|buy\w*|order|modelle?|bestellen|kaufen|produkt\w*)\b/,
    /\b(?:choose|compare|pick|buy\w*|order|select|vergleichen|bestellen|kaufen|auswahlen|auswahl|wahlen)\b/],
  ['place','service','repair',
    /\b(?:repair\w*|fix|restore|repar\w*|instand\w*|reparieren)\b/,
    /\b(?:quote|estimate|cost|book|deliver|appointment|request|anfrage|einschicken|angebot|kosten|termin)\b/],
  ['site','professional','service',
    /\b(?:estimate|quote|proposal|request a project|get in touch|anfrage\w*|angebot\w*|projekt\w*|kostenvoranschlag)\b/,
    /\b(?:requirements|services?|projects?|scope|rates|turnaround|commission|portfolio|skills?|leistung\w*|beauftragen|umfang|probe|beratung|kontakt|anfragen|preis\w*)\b/]
]

const key = (kind,route,focus) => ({kind,route,focus})
// Distinguish a product that edits a recording from an editor's own site,
// and choosing an outing from getting directions to a single destination.
const recording=/\b(?:audio|speech|voice|sounds?|podcasts?|(?:audio|podcast)(?:schnitt|editor\w*|tool|software)|recordings?|tonaufnahme\w*|aufnahme\w*|stimme\w*|sprache)\b/
const listening=/\b(?:hear\w*|listen\w*|play(?:back|ing)?|audition\w*|a b|sound(?:s|ing)? like|vergleich\w*|horen|horbar\w*|horprobe\w*|anhor\w*|abspiel\w*|vorhor\w*|klingt|probehor\w*)\b/
const edits=/\b(?:silences?|pauses?|gaps?|dead air|stille|pausen?|sprechpause\w*|schweigen|rauschen|hintergrundgerausch\w*|noise|filler words?|echo|fullwort\w*)\b/
const change=/\b(?:trim\w*|cut\w*|clean\w*|shorten\w*|skip\w*|remov\w*|reduc\w*|suppress\w*|eliminat\w*|edit(?:s|ing|ed)?|processed|kurz\w*|verkurz\w*|schneid\w*|entfern\w*|reduzier\w*|gekurzt\w*|geschnitten\w*|filtern|rausschneid\w*|uberspring\w*)\b/
export function audibleEdit(clean){
  return recording.test(clean)&&listening.test(clean)&&edits.test(clean)&&change.test(clean)
}
function comparison(clean){
  const personal=/\b(?:freelanc\w*|services?|my work|hire me|book me|contact me|i (?:trim|edit|remove|clean)|freiberuf\w*|selbststandig\w*|meine arbeit|mich buchen|tonmeister\w*)\b/
  const product=/\b(?:(?:audio|podcast|voice|speech) (?:editor|editing tool|processor|plugin)|(?:audio|podcast)(?:schnitt|editor|tool|software)|software|plug ?in|apps?|tools?|saas|werkzeug|automatisch\w*)\b/
  return audibleEdit(clean)&&product.test(clean)&&!personal.test(clean)
}
function excursion(clean){
  const outdoors=/\b(?:(?:day |half day )?(?:trips?|hikes?|excursions?|walks?|rides?)|trails?|(?:cycling|bike|hiking|walking|running|cycle|scenic|biking) (?:routes?|tours?|trails?|loops?|paths?)|(?:rad|fahrrad|wander|rennrad|lauf|spazier|mountainbike|tages)(?:tour(?:en)?|rund\w*|weg\w*|streck\w*|rout\w*)|wanderung\w*|(?:tages)?ausflug\w*|spaziergang\w*)\b/
  const route=/\b(?:trails?|routes?|cycling|hikes?|hiking|walking|by (?:bike|bicycle)|on foot|bike|cycle|day trips?|paths?|itinerar\w*|loops?|runde\w*|streck\w*|wander\w*|rad\w+|fahrrad\w+|spazier\w*|zu fuss)\b/
  const constraint=/\b(?:fit(?:s|ting)?|time available|time (?:i|we|you) have|duration\w*|return by|back (?:home )?by|length|how (?:long|far)|difficulty|elevation|afternoon|distance|hours?|daylight|half day|weekend|verfugbare zeit|fahrtdauer|gehzeit|zeit(?:fenster|budget|bedarf)|fahrzeit\w*|dauer|fahrdauer|entfernung|distanz|hohenmeter|hohenprofil|schwierig\w*|kilometer|stunden?|nachmittag|schaff\w*|vor sonnenuntergang|zuruck sein)\b/
  const other=/\b(?:museum|rental|hire|miete\w*|verleih\w*|gefuhrt\w*|fahrradladen|radladen|tickets?|book a|guided tours?|repair\w*|werkstatt|atelier|workshop|restaurant|cafes?|hotels?|directions to|anfahrt|shuttle|delivery|deliveries|ferry|fahre|crossings?|screenings?|timetable|fahrplan|shows|concerts?|podcasts?|episode\w*|opening hours|offnungszeiten)\b/
  return outdoors.test(clean)&&route.test(clean)&&constraint.test(clean)&&!other.test(clean)
}
export function visitorDecision(clean,scope){
  if(scope&&!['site','software'].includes(scope))return
  if(/\b(?:portfolios?|showreel|arbeitsproben|werkauswahl|fotomappe|dashboard\w*|admin|shop|store|webshop|onlineshop|blog|courses?|class|lessons?|tutorial|e ?commerce|magazine|magazin|kurse?|article|artikel|internal|intranet|intern\w*|lernen|teach\w*|checkout|warenkorb)\b/.test(clean))return
  if(scope!=='site'&&comparison(clean))
    return key('software','sound-edit','before-after')
  if(scope!=='software'&&!/\b(?:software|saas|apps?|webapp|extension|plugin|entwicklerwerkzeug|api|product page|product launch|produktseite|produkt|mobile tool)\b/.test(clean)&&excursion(clean))
    return key('site','excursions','choice')
}

// Check both a primary request and, separately, any facts the builder has
// verified. Weak evidence cannot change an explicit scope or replace a subject.
export function actionFor(clean,kind) {
  if(!clean)return
  const hits=rules.filter(([k,r,d,...tests])=>(!kind||k===kind)&&tests.every(re=>re.test(clean)))
  if(!hits.length)return
  // Prefer a concrete journey or performance over generic opening hours.
  const [k,r,focus]=hits[0]
  return key(k,r,focus)
}

export function refine(clean,initial,explicit,extra){
  const k=initial.kind, subject=initial.topic
  if(k==='dashboard'||k==='portfolio'||k==='software')return initial
  // Do not turn a software product, a portfolio or the inside of a tool
  // into a calendar just because an example in it happens to contain dates.
  const locked=explicit||(subject&&k!=='site'&&k!=='place')||/\b(?:product page|single product|product launch|produktseite|produktdetailseite)\b/.test(clean)
  const stated=actionFor(clean,locked?k:undefined)
  const verified=extra? actionFor(extra,locked?k:undefined) : undefined
  const task=stated||verified
  if(!task)return initial
  const basis=stated?'action':'evidence'
  if(subject){
    if(task.route===subject.route)return initial
    // A public event can be a better answer for a venue with a physical
    // address. Access alone cannot override a named programme or festival.
    if(task.route==='programme' && (subject.route==='opening'||subject.route==='service'&&stated) && task.kind==='place'){
      return {kind:task.kind,topic:task,basis}
    }
    if(!stated || subject.route!=='programme' || task.route!=='opening')return initial
    if(!/\b(?:exhibition|ausstellung|closed|geoffnet)\b/.test(clean))return initial
  }
  return {kind:task.kind,topic:task,basis}
}
