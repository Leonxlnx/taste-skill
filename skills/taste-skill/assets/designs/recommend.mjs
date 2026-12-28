// Optional, material-aware hints. Only load the catalog after a concrete match.
// Terms below are whole words after the same case and accent folding as search.
import { readDesigns } from './library.mjs'
import { words } from './rank.mjs'

const cue=pattern=>new RegExp('\\b(?:'+pattern+')\\b')
const prints=['photo','work']
const copy=['type','work']
const controls=['ui','data']
const scenes=[...prints,...controls,'film']
const stills=[...prints,'film']
const pictures=cue('photos?|photographs?|images?|pictures?|portraits?|fotos?|fotografien?|bild(?:ern?)?|portrats?|aufnahmen?')
// “A ring of photos” describes placement. “A photo of a ring” does not.
const ring='(?:in|on|along|around|as|into|from|out of) (?:a |the )?ring|ring of|(?:photo|image|poster|print) ring|im ring|als ring|aus dem ring|einem ring|einen ring'
const titles=cue('titles?|headlines?|headings?|titel|uberschrift(?:en)?|schlagzeilen?')
const lettering=cue('titles?|headlines?|headings?|letters?|lettering|text|type|typography|words?|wordmarks?|logotypes?|titel|uberschrift(?:en)?|schrift|schriftzug|typografie|buchstaben?|wort|worter|wortmarken?|texte?')
const menu=cue('menus?|navigation|index|directory|navigationsmenu|kapitelverzeichnis|verzeichnis|rubriken')
const change=cue('transitions?|transitioning|wipes?|reveals?|revealing|switch(?:es|ing)?|change (?:views?|scenes?|screens?|pages?|images?|between)|changeover|cut to|cut between|wechsel[nst]?|bildwechsel|szenenwechsel|seitenwechsel|ubergang|ubergange|bildubergang|szenenubergang|ubergehen|uberblenden|einblenden|aufdecken|freilegen')
const choose=cue('choose|select|pick|try|compare|switch|change|adjust|test|preview|wahlen|auswahlen|aussuchen|vergleichen|wechseln|andern|anpassen|testen|ausprobieren')

// ID, eligible material, minimum views, then cues that must ALL be present.
// A specific interaction wins over a general one even if its material is missing.
// A short spiral brief should never fall through to a generic carousel.
const rules=[
  // Whole layouts only when the requested decision also fits their subject.
  ['offshoot-print-fair',prints,3,cue('print fair|printmaking fair|poster fair|druckmesse|grafikmesse|plakatmesse'),cue('workshops?|timetable|program(?:me)?|schedule|zeitplan|programm|workshopplan'),cue('open|unfold|reveal|offnen|aufklappen|entfalten|einblenden')],
  ['parallel-play',prints,4,pictures,cue('spread|diptych|doppelseite|diptychon'),cue('pair|pairing|combine|match|swap|paaren|kombinieren|zusammenstellen|austauschen')],
  ['doppel-sun',prints,2,cue('sunglasses|sonnenbrillen?'),cue('two|both|pair of portraits|lenticular|zwei|beide|linsenraster|lentikular'),choose],
  ['kino-mira-matinees',stills,4,cue('short films?|film titles?|film program(?:me)?|kurzfilme?n?|filmtitel|filmprogramm'),cue('program(?:me)? notes?|synops[ei]s|film notes?|programmheft|programmnotiz(?:en)?|filmnotiz(?:en)?|inhaltsangabe'),cue('browse|scroll|open|select|flick|durchblattern|blattern|scrollen|offnen|auswahlen')],
  ['afterpaint-tearoff',prints,3,cue('paintings?|artworks?|gemalden?|kunstwerke?n?'),cue('css|custom properties|farbvariablen'),cue('copy|extract|sample|export|kopieren|entnehmen|extrahieren|exportieren')],
  ['slow-flora',prints,3,cue('perfume|fragrance|parfum|duft'),cue('notes?|accords?|stages|duftnoten?|duftphasen|duftakkorde|kopfnoten?'),cue('follow|explore|change|compare|over time|verfolgen|erkunden|vergleichen|zeitverlauf|wechseln')],
  ['gauge-proof',copy,0,cue('glyphs?|letterforms?|typeface|letters?|glyphen?|buchstaben?|schriftart|buchstabenformen'),cue('font weights?|weights?|aperture|type cuts?|schriftstarken?|schriftschnitte?|strichstarken?|punzen?'),choose],
  ['billet-doux',copy,0,cue('initials?|monograms?|initialen|monogramm'),cue('sealing wax|wax seal|wax|siegelwachs|wachssiegel|wachs'),cue('press|seal|stamp|imprint|drucken|pragen|stempeln|versiegeln')],
  ['ninewind-four-letters',copy,0,cue('signal flags?|nautical flags?|signalflaggen?|flaggenalphabet'),cue('spell|encode|hoist|buchstabieren|kodieren|hissen')],
  ['hinge-fold-nine',['ui','work'],1,cue('drum machine|drum pads?|drumcomputer|drum maschine|drummaschine|drumpads?'),cue('play|tap|trigger|strike|spielen|anspielen|abspielen|antippen|anschlagen')],

  // A transition needs two real states and a stated way of crossing between them.
  ['deckle-break',prints,2,change,cue('paper|print|sheet|poster|papier|druck|blatt|plakat'),cue('tear(?:s|ing)?|rip(?:s|ping)?|torn|reissen|aufreissen|zerreissen|papierriss')],
  ['vellum-dogear',prints,2,change,cue('dog ear|dogear|page curl|peel back|peeling|page peel|turn the page|fold the corner|eselsohr|blattecke|seitenecke|umblattern|umknicken')],
  ['risograph-drift',prints,2,change,cue('risograph(?:y)?|riso|halftone dots|misregistered ink|offset ink|risografie|risographie|rasterpunkten?|farbversatz')],
  ['camellia-sails',stills,2,change,cue('fabric fan|silk fan|three blades|pinwheel|stofffacher|seidenfacher|dreiflugelig(?:e[nrms]?)? facher|windrad')],
  ['correspondence-fold',['work','photo','ui'],2,change,cue('envelope|briefumschlag|kuvert'),cue('fold(?:s|ed|ing)?|letters?|notes?|reply|falten|gefaltet(?:e[nrms]?)?|brief[e]?n?|antwort')],
  ['sprocket-advance',stills,2,change,cue('film strip|filmstrip|sprocket(?:s| holes)?|filmstreifen|filmperforation'),cue('advance|step|pull|next frame|one frame|weiterziehen|vorspulen|vorschub|ein bild|nachste[s]? bild')],
  ['negative-carrier',stills,2,change,cue('negative|film gate|film aperture|filmfenster|filmnegativ|negativ'),cue('zoom|push through|enlarge|dive|hineinzoomen|zoomen|vergrossern|eintauchen')],
  ['gallery-elbow',prints,2,change,cue('gallery walls?|exhibition walls?|gallery corner|galeriewand(?:en?)?|ausstellungswand(?:en?)?|galerieecke'),cue('turn|corner|right angle|90 degrees|ecke|abbiegen|drehen|90 grad')],
  ['night-mail-express',stills,2,change,cue('passing train|night train|sleeper train|train windows?|nachtzug|schlafwagen|zugfenster|vorbeifahrenden? zug')],
  ['sprout-spectrum',scenes,2,change,cue('arcs?|rings|concentric circles|rainbow|bogen|kreisen?|ringen?|regenbogen')],
  ['foliage-register',scenes,2,change,cue('frames?|rectangles?|rahmen|rechteck(?:en?)?'),cue('nested|stacked|layered|from the corner|verschachtelt(?:e[nrms]?)?|gestapelt(?:e[nrms]?)?|ineinander|aus der ecke')],

  // Specific photographic treatments take precedence over a generic gallery.
  ['parallax-print',prints,2,pictures,cue('lenticular|interlace|lentikular(?:e[nrms]?)?|linsenraster|wechselbild|wackelbild|verschachteln')],
  ['crown-glass',prints,1,pictures,cue('glass sphere|crystal ball|glass ball|glaskugel|kristallkugel'),cue('focus|invert|refract|magnify|roll|move|fokussieren|umkehren|brechen|vergrossern|rollen|bewegen')],
  ['eventail-soie',prints,1,pictures,cue('folding fan|hand fan|pleated fan|faltfacher|handfacher|seidenfacher'),cue('spread|print|fold|unfold|open|aufspannen|drucken|falten|entfalten|offnen')],
  ['soundings',prints,1,cue('waterline|tide|tides|wasserlinie|wasserspiegel|gezeiten|flut'),cue('pull|drag|move|raise|lower|adjust|ziehen|verschieben|anheben|senken|verstellen'),pictures],
  ['ligne-optique',prints,1,cue('eyeglasses|glasses|eyewear|spectacles|frames|brillen?|brillengestell(?:en?)?|brillenfassung(?:en)?'),cue('portrait|face|selfie|portrat|gesicht'),cue('try on|try|fit|overlay|adjust|anprobieren|aufsetzen|anpassen|ausprobieren')],
  ['rostrum-pass',prints,1,cue('still|photograph|photo|picture|image|bild|foto|standbild'),cue('camera path|camera move|pan and zoom|kamerafahrt|kamerapfad|kamerabewegung'),cue('plot|trace|draw|plan|set|edit|zeichnen|planen|festlegen|bearbeiten')],
  ['notes-from-the-swell',prints,3,pictures,cue('field notes?|margin notes?|marginal notes?|feldnotiz(?:en)?|randnotiz(?:en)?'),cue('each line|line by line|each verse|jede[rn]? zeile|zeile fur zeile')],

  // Navigation and collections. The menu control and gallery wall need distinct inputs.
  ['rouge-repertoire',copy,0,menu,cue('loop(?:s|ing)?|endless|infinite|circular|drum|scroll wheel|wrap around|revolving|endlos(?:e[nrms]?)?|endlosschleife|trommel|kreisformig(?:e[nrms]?)?|zyklisch(?:e[nrms]?)?|im kreis|rotierend(?:e[nrms]?)?')],
  ['ruler-index',copy,0,menu,cue('vertical|ruler|calibrated|tick marks|vertikal(?:e[nrms]?)?|lineal|skala|teilstriche')],
  ['initial-offset',['type','work','data'],0,cue('surnames?|last names?|contributors?|nachnamen?|familiennamen?|mitwirkenden?'),cue('by initial|by first letter|type an initial|first letter of|anfangsbuchstaben?|initialen?'),cue('find|browse|search|filter|select|look up|finden|suchen|filtern|blattern|auswahlen')],
  ['vault-contact',prints,6,cue('prints?|posters?|drucke(?:n)?|abzuge(?:n)?|plakate(?:n)?|photos?|photographic|images?|archives?|gallery|contact sheet|pictures?|fotos?|bildern?|fotoarchiv|bildarchiv|fotowand|bilderwand|fotogalerie|galerie|kontaktbogen'),cue('(?:curved|concave|panoramic|wraparound|immersive) (?:(?:photo|image|print|poster) )?(?:wall|grid|contact sheet)|inside a cylinder|(?:gebogen|gekrummt|gewolbt|konkav)(?:e[nrms]?)? (?:(?:foto|bilder|plakat)?wand|kontaktbogen|raster)|panoramawand|rundumwand')],
  ['rising-reel',prints,4,cue('images?|photos?|photographs?|portraits?|portfolio|gallery|projects?|fotos?|bildern?|portrats?|projekten?|galerie|fotogalerie|bildergalerie|fotospirale|bilderspirale'),cue('helix|helical|spiral(?:s|ling|ing)?(?! stair)|rising (?:(?:open|photo|image) )?(?:reel|cylinder|carousel)|wendel|spirale|spiralformig(?:e[nrms]?)?|fotospirale|bilderspirale|aufsteigend(?:e[nrms]?)? (?:rolle|zylinder|karussell|fotokarussell)')],
  ['radial-proofbook',prints,4,cue('prints?|proofs?|posters?|cards?|photos?|images?|abzugen?|drucken?|plakaten?|karten|fotos?|bildern?'),cue(ring+'|radial|circular file|circular carousel|kreis|kreisformig(?:e[nrms]?)?|karussell'),cue('lift out|lift one|pull out|inspect|herausheben|herausziehen|einzeln betrachten')],
  ['column-bloom',prints,1,titles,cue('column|divider|column width|spalte|spaltenbreite|trennlinie'),cue('refit|fit|reflow|rebalance|resize|wrap|anpassen|umbrechen|ausbalancieren|skalieren')],
  ['sea-of-questions',prints,3,cue('questions?|fragen?'),pictures,cue('ring|surround(?:s|ed|ing)?|around|circle|encircle|pair each|each photo|kreis|umgeben|umringen|rund um|jedem foto|jedes foto')],
  ['longest-day-june',prints,3,lettering,pictures,cue('collage|layer(?:ed|ing)?|behind|overlap(?:s|ping)?|between|hinter|zwischen|uberlappen|uberlappend(?:e[nrms]?)?')],
  ['concertina-folio',prints,3,cue('images?|photos?|pictures?|prints?|pages?|bildern?|fotos?|seiten|abzugen?'),cue('fold(?:s|ed|ing)?|unfold|concertina|accordion|pleats?|leporello|falten|entfalten|auffalten|ziehharmonika')],
  ['paper-updraft',prints,3,cue('prints?|photos?|posters?|covers?|cards?|bildern?|fotos?|plakaten?|karten'),cue('fly|flying|throw|throwing|trail|gust|fliegen|werfen|hochwirbeln|flugbahn|spur|windstoss')],
  ['proof-table',prints,4,cue('portfolio|covers?|contact sheet|prints?|posters?|projects?|plakaten?|projekten?|kontaktbogen'),cue('tilt(?:ed|ing)?|grid|sloping|wall|perspective|light table|raster|wand|leuchttisch|schrag(?:e[nrms]?)?|perspektivisch(?:e[nrms]?)?')],
  ['half-turn',prints,4,cue('posters?|covers?|prints?|artworks?|plakat(?:en?)?|titelbild(?:er)?|posterkarussell|plakatkarussell'),cue(ring+'|carousel|spin(?:ning)?|rotate|rotating|circular|wheel|fan|karussell|kreis|durchblattern|drehen|rotieren|facher|posterkarussell|plakatkarussell')],
  ['gyre-of-posters',prints,3,cue('images?|photos?|prints?|gallery|pictures?|bildern?|fotos?|galerie|fotogalerie|bildergalerie|fotokarussell|bilderkarussell'),cue(ring+'|curved|cylinder|circular|carousel|bogen|kreis|kreisformig(?:e[nrms]?)?|zylinder|karussell|bilderkarussell|fotokarussell')],
  ['summer-drift',prints,3,pictures,cue('scatter(?:ed|ing)?|drift(?:ing)?|collage|float(?:ing)?|parallax|schweben|schwebend(?:e[nrms]?)?|verstreuen|verstreut(?:e[nrms]?)?|verteilen|parallaxe')],
  ['dew-tally',['photo','data','work'],1,cue('share|portion|fraction|proportion|out of|ratio|anteil|verhaltnis|bruchteil'),cue('dots?|spokes?|radial|circle|nodes?|points?|kreis|punkten?|speichen')],
  ['fold-paris',prints,1,cue('buildings?|street|architecture|facade|elevations?|haus|gebaude|fassaden?|architektur|strasse|hausecke|strassenecke'),cue('corner|unfold|fold|straighten|flatten|ecke|hausecke|strassenecke|entfalten|aufklappen|entzerren')],

  // Editing, scheduling and object studies.
  ['line-mend',['type','work','ui'],0,cue('proposed edits?|suggested edits?|suggested wording|proposed wording|suggested text changes?|anderungsvorschlag(?:en?)?|korrekturvorschlag(?:en?)?|textvorschlag(?:en?)?'),cue('preview|apply|accept|undo|in context|vorschau|annehmen|ubernehmen|ruckgangig|im kontext')],
  ['phrase-splice',['film','work','ui'],1,cue('transcripts?|transcription|transkript(?:en?)?|transkription'),cue('waveform|audio|recording|wellenform|tonspur|aufnahme'),cue('cut|trim|delete|remove|schneiden|ausschneiden|herausschneiden|kurzen|loschen|entfernen')],
  ['calendar-seam',controls,1,cue('calendars?|schedules?|kalendern?|terminplanen?'),cue('shared slot|shared time|common time|overlap|mutual availability|both free|free slot for both|gemeinsam(?:e[nrms]?)? (?:termin|zeitfenster|zeit)|uberschneidung|beide frei|freien termin fur beide')],
  ['signal-palette',controls,1,cue('colou?rs?|palette|foreground|farben?|farbton|vordergrundfarbe'),cue('contrast ratio|target contrast|contrast threshold|kontrastverhaltnis|zielkontrast|mindestkontrast'),cue('adjust|choose|pick|meet|match|tune|anpassen|auswahlen|wahlen|erreichen|andern')],
  ['carriage-party',controls,1,cue('railway|train|carriage|railcar|zug|bahn|zugabteil|bahnwagen'),cue('seats?|sit|sitzplatzen?|platzen?|sitzen'),cue('adjacent|together|side by side|same table|zusammen|nebeneinander|benachbart(?:e[nrms]?)?|am selben tisch')],
  ['sliding-plan',['model','ui','data','work'],1,cue('rooms?|floor plan|floor area|grundriss|raumen?|zimmer|wohnflache'),cue('partition|dividing wall|trennwand|schiebewand'),cue('move|slide|drag|shift|ziehen|verschieben|bewegen')],
  ['coiling-riser',['model','work'],1,cue('spiral staircase|spiral stair|staircase|wendeltreppe|spindeltreppe'),cue('wind|unwind|turn|rotate|landing angle|drehen|winden|podestwinkel|verdrehen')],
  ['chapel-oculus',['model','work'],1,cue('skylight|roof opening|oculus|oberlicht|dachoffnung|okulus'),cue('sun|sunlight|patch of light|sonne|sonnenlicht|lichtfleck'),cue('move|adjust|drag|widen|resize|verstellen|verschieben|bewegen|verbreitern|andern')],

  // Letterforms and reading. Require a specific treatment.
  ['dawn-acrostic',copy,0,cue('poem|verse|gedicht|strophe'),cue('acrostic|first letters|initial letters|akrostichon|anfangsbuchstaben')],
  ['memory-in-parentheses',copy,0,cue('parentheses|parenthetical|brackets|klammern|klammerzusatz|klammertext'),cue('unfold|expand|collapse|toggle|open|close|aufklappen|ausklappen|einklappen|aufklappbar(?:e[nrms]?)?|offnen|schliessen')],
  ['pencil-ovation',copy,0,cue('quote|quotation|name|zitat|namen?'),cue('pencil|bleistift|buntstift'),cue('circle|encircle|loop|einkreisen|umkreisen|kringeln')],
  ['ferrite-type',copy,0,lettering,cue('iron filings|magnetic filings|magneti[sz]e|eisenspanen?|eisenfeilspanen?|magnetisieren')],
  ['raster-torque',copy,0,lettering,cue('halftone|dot matrix|raster dots|punktraster|rasterpunkten?|punktmatrix'),cue('twist|wind|swirl|rotate|verdrehen|drehen|wirbeln')],
  ['silk-basting',copy,0,lettering,cue('thread through|stitch|weave|embroider|silk thread|sticken|einfadeln|durchfadeln|verweben|seidenfaden')],
  ['die-strike',copy,0,lettering,cue('emboss(?:ed|ing)?|deboss(?:ed|ing)?|letterpress|pragen|gepragt(?:e[nrms]?)?|blindpragung|tiefpragung|hochpragung')],
  ['weight-piston',copy,0,lettering,cue('compression wave|pressure wave|compress each|squeeze each|druckwelle|kompressionswelle|stauchung|nacheinander stauchen')],
  ['brass-flipdots',copy,0,lettering,cue('flip dots?|flipdots?|flipping discs|hinged discs|klappscheiben|flip dot anzeige')],
  ['reed-projection',copy,0,lettering,cue('reeded glass|fluted glass|ribbed glass|riffelglas|rillenglas|geripptes glas')],
  ['folio-concertina',copy,0,lettering,cue('fold(?:s|ed|ing)?|unfold|concertina|pleats?|accordion|leporello|falten|entfalten|auffalten|ziehharmonika')],
  ['optic-cylinder',copy,0,lettering,cue('refraction|lens|magnifier|glass cylinder|refract(?:ed|ing)?|linse|lupe|glaszylinder|lichtbrechung|brechen|verzerren')]
].map(([id,sources,min,...terms])=>({id,sources,min,terms}))

const excludes=cue('avoid|without|skip|omit|never|no|not|cannot|can t|don t|dont|doesn t|won t|shouldn t|isn t|aren t|couldn t|wouldn t|instead of|static|reduced motion|reduce motion|motionless|motion free|disable motion|kein(?:e[nrms]?)?|ohne|vermeid[a-z]*|nicht|nie|niemals|weder|statt|anstatt|verzicht[a-z]*|statisch(?:e[nrms]?)?|bewegungslos(?:e[nrms]?)?|bewegungsarm(?:e[nrms]?)?|reduziert(?:e[nrms]?)? bewegung(?:en)?')

export function recommendDesigns(brief){
  if(brief.kind==='dashboard'||!['normal','showcase'].includes(brief.motion))return []
  const found=[]
  let items
  for(const [index,spec]of brief.parts.entries()){
    if(spec.faq||spec.role==='help'||spec.role==='faq'||(spec.role==='end'&&!spec.finish))continue
    if(!Number.isInteger(spec.views)||spec.views<0||(spec.source==='type')!==(spec.views===0))continue
    const text=words(spec.goal).join(' ')
    if(!text||excludes.test(text))continue
    const match=rules.find(rule=>rule.terms.every(term=>term.test(text)))
    if(!match)continue
    const {id,sources,min}=match
    if(!sources.includes(spec.source)||spec.views<min||found.some(t=>t.id===id))continue
    items??=readDesigns().items
    const item=items.find(m=>m.id===id)
    if(!item)continue
    const {kind,use,parts=[]}=item
    const layout=kind==='layout'?undefined:items.find(m=>m.parts?.includes(id))?.id
    found.push({id,index,kind,use,layout,parts})
    if(found.length>=(brief.motion==='showcase'?2:1))break
  }
  return found
}
