import { words } from '../../assets/collection/search.mjs'
import { intent } from '../direct.mjs'

// Public, normalised words in. Only the name of a local pattern comes out.
// The presence of data, a shop or a studio alone does not imply a work surface.
const wrapper=/\b(?:marketing (?:site|page)|landing ?page|product page|sales page|launch page|promo\w* (?:site|page)|case stud(?:y|ies)|portfolio\w*|public website|blog|article|article about|tutorial|pricing page|produktseite|verkaufsseite|vermarkten|bewerben|vorstellen|vorstellung|werbeseite|webseite fur unsere app|showreel|arbeitsproben|magazin|aufsatz)\b/
const screen=/\b(?:web ?app|internal|dashboard\w*|intern\w*|back ?office|admin\w*|crm|tool|console|workspace|workbench|screen|interface|table|view|queue|inbox|panel|portal|dispatch\w*|production team|oberflache|maske|ansicht|konsole|arbeitsbereich|bearbeitung|prufseite|ubersicht|tabelle\w*|verwaltung\w*|disposition|werkzeug|freigabe\w*|reports?|auswertung\w*|analys\w*|analytics)\b/
const records=/\b(?:orders?|(?:customer |client )?records?|support tickets?|tickets?|issues?|shipments?|deliveries|invoices?|requests?|incidents?|leads?|partners?|accounts?|claims?|rows?|work orders?|bookings?|applicants?|contacts?|customers?|assets?|tasks?|cases?|packages?|inventory|warehouse|auftrage\w*|auftrag|bestellung\w*|pakete\w*|sendung\w*|lieferung\w*|rechnungen|anfragen|einsatze|eintrage|vorgange|kunden\w*|zeilen\w*|lagerbestand\w*|antrage|buchung\w*|aufgaben|falle|kontakte|storungen|retouren|datensatze\w*)\b/
const manage=/\b(?:assig\w*|reassign\w*|bulk|batch|hand ?off|dispatch\w*|triag\w*|redistribute|resolve|reconcile|process|mark (?:as|all|several)|change (?:the |their )?(?:owner|status)|select (?:all|several|multiple)|zustandig\w*|verteilen|ubergeb\w*|ubergab\w*|zuweis\w*|zuordn\w*|zuteil\w*|sammel\w*|stapel\w*|bearbeit\w*|auswahl|abarbeit\w*|abgleich\w*|mehrfach\w*|markier\w*|umplanen)\b/i
const inspect=/\b(?:sort\w*|filter\w*|query|search\w*|durchsuch\w*|suchen|export\w*|verwalten)\b/
const editorial=/\b(?:proof\w*|screenshots?|bildschirmfotos?|images?|photographs?|artworks?|revisions?|mockups?|layouts?|packaging|designs?|assets?|drafts?|edits|versions?|posters?|stills?|prints?|fotos?|bilder\w*|druck\w*|verpackung\w*|\w*entwurf\w*|korrektur\w*|version\w*|fassung\w*)\b/
const approval=/\b(?:annotat\w*|redlin\w*|feedback|approv\w*|sign off|comment\w*|mark ?up|markup|freig\w*|freizugeb\w*|abnehm\w*|anmerk\w*|komment\w*|anheft\w*|druckfreigabe\w*)\b/
const audience=/\b(?:cohorts?|sessions?|listeners?|viewers?|retention|subscribers?|signups?|customers?|audience|conversion\w*|users?|funnels?|episodes?|visitors?|streams?|kohorte\w*|zuhorer\w*|horer\w*|episoden|leser\w*|besucher\w*|anmeldungen|zuschauer\w*|nutzende|nutzer\w*|abschlussquote\w*|wiedergaben)\b/
const compare=/\b(?:retention|keeps? (?:coming back|returning)|keeps? (?:our |the )?(?:listeners|users|subscribers|readers|viewers|customers)\b|drop ?off\w*|churn\w*|cohorts?|conversions?|completion|attrition|returning|conversion rate|funnel\w*|drop ?outs?|ausstieg\w*|abspr\w*|abbrech\w*|abbruc\w*|abbruch\w*|erhalt\w*|zuruckkehr\w*|wiederkehr\w*|bindung|bleib\w*|verweil\w*|abspring\w*|haltequote\w*|kohorte\w*|horerbindung)\b/

// Distinguish shared inventory in time from a visitor booking one stay, and
// a conversation with a recipient from a batch operation on ticket rows.
const schedule=/\b(?:scheduling|schedule[rs]?|rota\w*|weekly (?:plan|board)|timetable|resource planning|booking (?:grid|board|calendar)|calendar|shift plan\w*|wochenbelegung\w*|wochenplan\w*|schichtplan\w*|belegungsplan\w*|raumplan\w*|raumbelegung\w*|einsatzplan\w*|ressourcenplan\w*|planungstool|kalender)\b/
const resources=/\b(?:equipment|rooms?|spaces?|studios?|resources?|facilities|gear|tools|people|staff|crews?|vehicles?|drivers?|shifts?|stations?|workshops?|team|teams|technik|gerat\w*|werkzeuge|raume\w*|raum|technikteam|studios?|\w+studios?|schichten?|personal|ressourcen|platze|fahrzeuge|arbeitsplatze)\b/
const booked=/\b(?:double book\w*|overlaps?|conflicts?|clashes|availability|assign|allocate|block time|book (?:shared|multiple)|doppelbuch\w*|konflikt\w*|uberschneid\w*|verfugbarkeit\w*|belegung\w*|planen|zuteil\w*|verteilen|umplanen|gemeinsam buchen)\b/
const internalPlan=/\b(?:resource (?:calendar|schedule|planner|scheduling)|wochenbelegung\w*|shift schedul\w*|staff rota|schichtplan\w*|raumbeleg\w*|einsatzplan\w*|belegungsplan\w*|ressourcenplan\w*)\b/
const mail=/\b(?:inbox\w*|help ?desk|shared mailbox|support desk|support threads?|conversations?|posteingang\w*|\w*postfach\w*|kundenservice|kundendienst|supportanfragen?|konversation\w*)\b/
const response=/\b(?:repl(?:y|ies|ying)|respond\w*|responses?|draft\w*|recipient\w*|compose|message\w*|antwort\w*|beantwort\w*|ruckfrage\w*|empfanger\w*|nachricht\w*)\b/
const correspondence=/\b(?:support|customer\w*|clients?|threads?|email\w*|tickets?|teammates?|kund\w*|anfragen?|mails?|email\w*|serviceanfragen?)\b/
const composer=/\b(?:draft (?:a |the )?(?:repl(?:y|ies)|response\w*)|reply to|respond to|antworten (?:entwerfen|auf|formulieren)|antwortentwurf\w*|beantworten)\b/
const batch=/\b(?:bulk|batch|multiple|sammel\w*|mehrfach\w*|stapel\w*)\b/
// An inventory report answers a question. A counting sheet accepts changes.
// An item quantity in a cart or a shop is neither an internal stocktake nor
// a multi-record edit. Keep those on the customer path.
const counting=/\b(?:stock ?tak(?:e|ing)\w*|stock ?counts?|cycle count\w*|inventory count(?:ing)? (?:app|tool|sheet)|inventur\w*)\b/
const warehouse=/\b(?:inventory|stock|on hand|skus?|warehouses?|stockrooms?|inventar\w*|bestand\w*|bestande\w*|lager\w*|artikelnummer\w*)\b/
const amounts=/\b(?:quantit\w*|amounts?|counts?|boxes|units|pieces?|stuckzahl\w*|mengen?|anzahl\w*|bestande\w*|bestand\w*|lagerbestand\w*)\b/
const sheet=/\b(?:spreadsheet\w*|worksheets?|data grid|grid|tables?|tabelle\w*|datenraster|listenansicht|inventurliste|inventurtabelle)\b/
const enterAmounts=/\b(?:enter|count|edit\w*|adjust\w*|updat\w*|paste|record|recount|set quantities|eintrag\w*|eingeben|erfass\w*|bearbeit\w*|editier\w*|eingabe\w*|einfugen|andern|korrigier\w*|nachtrag\w*|zahlen|aktualisier\w*)\b/
function countingTask(text,working){
  if(/\b(?:stock photo\w*|stock market|stocks|shopping cart|cart|basket|add to bag|shop page|storefront|warenkorb|kursverlauf|aktien\w*|view only|read only|schreibgeschutzt|zum nachschlagen)\b/.test(text))return false
  if(/\b(?:web ?site|webseite\w*|homepage)\b/.test(text)&&!/\b(?:admin\w*|internal|intern\w*)\b/.test(text))return false
  const grid=sheet.test(text)
  const entry=enterAmounts.test(text)
  if(counting.test(text)&&!/\b(?:reports?|bericht\w*|analyse\w*|analyt\w*|trends?|over time|verlauf|compare|vergleich\w*)\b/.test(text))
    return grid||entry||/\b(?:tool|werkzeug|app|erfassung|stocktake editor|inventur(?:tool|app|maske|eingabe))\b/.test(text)
  // Assignment may change the displayed backlog or mention a stock
  // filter. Count editing needs a quantity as the object of the edit.
  if(/\b(?:orders?|shipments?|deliveries|tickets?|auftrage|auftrag|bestellung\w*|lieferung\w*|sendung\w*)\b/.test(text)&&manage.test(text)&&
    !/\b(?:stock counts?|enter quantities|count boxes|paste (?:\w+ ){0,2}counts?|stuckzahl\w*|mengen? (?:eintragen|erfassen|andern))\b/.test(text))return false
  return warehouse.test(text)&&entry&&(amounts.test(text)||grid||/\b(?:directly|in bulk|per warehouse|je filiale|pro standort)\b/.test(text))&&
    (grid||working||/\b(?:skus?|warehouse\w*|filial\w*|standort\w*)\b/.test(text))
}

// Compare additive amounts across matched periods. Reviewing a price list,
// a funnel rate or individual orders calls for a different surface.
function changeBreakdown(text,working){
  if(/\b(?:webseite|website|home ?page) (?:fur|for) (?:\w+ ){0,3}(?:tool|app|software|service|product)\b/.test(text))return false
  const reporting=/\b(?:dashboard\w*|report\w*|analytics|analyse\w*|insights|auswert\w*|umsatz(?:bericht|ubersicht|dashboard)\w*|ubersicht|vergleich\w*|bericht\w*)\b/.test(text)
  const chart=/\b(?:chart|diagramm|grafik)\b/.test(text)&&/\b(?:break (?:it )?down|breakdown|segment by|aufschlusseln)\b/.test(text)
  if(!working&&!reporting&&!chart)return false
  if(/\b(?:sales pitch|sales copy|sales team|point of sale|pos terminal|sales (?:reps?|representatives?)|forecast\w*|predic\w*|on sale|savings calculator|ticket sales page|sales funnel|vat|tax return|ausblick|prognose\w*|vorhersag\w*)\b/.test(text))return false
  const sales=/\b(?:sales|revenue|receipts|orders? (?:volume|count|per|by|trend)|units sold|costs per|kwh|power use|energy (?:use|used|consumption|usage)|page ?views|ticket volume|shipment volume|spending by|ad spend|expenses by|absatz\w*|(?:monats|wochen|jahres|gesamt|filial|tages|netto|brutto)?umsatz\w*|verkaufszahlen|stromverbrauch|energieverbrauch|kosten je|ausgaben nach|seitenaufrufe|bestellvolumen)\b/.test(text)
  const comparison=/\b(?:previous|vs|versus|compare\w*|earlier|change\w*|trends?|breakdown|break down|growth|drivers?|drove|period|month\w*|week\w*|quarter\w*|year\w*|last \d+ days|by (?:\w+ ){0,2}(?:team|source|store|channel|group|region|product|location|category|branch)|tracking|track|vorjahr\w*|vorwoche\w*|vormonat\w*|vorperiode|entwicklung|verander\w*|verlauf|vergleich\w*|jahr\w*|monat\w*|quartal\w*|woch\w*|differenz\w*|pro (?:standort|filiale|tag)|nach (?:standort|filiale|artikel|kategorie)|zeitraum|gegenuber)\b/.test(text)
  const salesSummary=/\b(?:(?:revenue|sales|umsatz\w*) (?:report\w*|analytics|dashboard\w*|auswertung)|umsatz(?:bericht|ubersicht|dashboard)\w*)\b/.test(text)
  return sales&&(comparison||salesSummary)
}

// An open opportunity has a next step. A contact list or a report on
// closed sales can mention the same people without changing a deal.
function salesPipeline(text,working){
  if(/\b(?:web ?site|webseite\w*|homepage|marketing|sales page|public site|portfolio\w*|landing ?page|product page|case stud\w*)\b/.test(text)&&
    !/\b(?:internal|intern\w*|admin\w*|intranet)\b/.test(text))return false
  if(/\b(?:read only|career\w*|recruit\w*|jobs?|schreibgeschutzt|grants?|funding|editorial|contribution|stellenausschreib\w*|forderung\w*|bewerbung\w*)\b/.test(text))return false
  const sales=/\b(?:crm|sales|clients?|vertrieb\w*|akquise\w*|verkaufschancen?)\b/.test(text)
  const deal=/\b(?:deals?|opportunit(?:y|ies)|leads?|prospects?|proposals?|angebote?|verkaufschancen?|vertriebschancen?|akquisechancen?)\b/.test(text)
  const stages=/\b(?:stages?|columns?|kanban|won|lost|close dates?|next steps?|follow\w* ups?|phasen?|angebotsphasen?|erstkontakt|wiedervorlagen?|gewonnen|verloren|nach(?:zu)?fass\w*)\b/.test(text)
  const progress=/\b(?:track\w*|move|manage\w*|advance|update|log|schieb\w*|verwalt\w*|begleit\w*|verfolg\w*)\b/.test(text)
  if(batch.test(text)&&manage.test(text))return false
  // A report may be a secondary view. Distinguish that from an analysis request.
  if(/\b(?:reports?|analytics|conversion\w*|funnel\w*|forecasts?|win rate|analyse\w*|bericht\w*|abschlussquote\w*|prognose\w*)\b/.test(text)&&
    !/\b(?:move|advance|manage|crm with open|track\w* (?:new |open )?sales opportunities|verschieb\w*|verwalten)\b/.test(text))return false
  if(/\b(?:sales pipelines?|deal (?:boards?|flows?|pipelines?|trackers?)|dealflow|vertriebs?pipeline\w*|verkaufspipeline\w*)\b/.test(text))return true
  if(/\b(?:erstkontakt|erstgesprach|anfrage)\b.*\bbis (?:zur?|zum) (?:zusage|auftrag|abschluss)\b/.test(text))return true
  if(stages&&deal&&(working||progress||/\bkanban\b/.test(text)))return true
  if(!sales)return false
  if(/\bcrm\b/.test(text)&&/\b(?:angebotsphasen?|erstkontakt|vertriebschancen?|verkaufschancen?|akquisechancen?)\b/.test(text))return true
  if(/\b(?:leads?|contacts?)\b/.test(text)&&!/\b(?:deals?|opportunit(?:y|ies)|proposals?)\b/.test(text))
    return /\b(?:lead tracker|track\w* sales leads?)\b/.test(text)
  return deal&&(progress||/\b(?:board|open deals|sales opportunities|offene\w* angebote)\b/.test(text))
}

// An HTTP request is a measurement here. Ownership, ticket triage and
// single-trace dependency views still have their own interactions.
function apiReadings(text,working){
  if(/\b(?:website for (?:a|our|my|an|the)|(?:corporate|company|agency|studio) (?:web ?site|homepage)|homepage|webseite fur|webauftritt|firmenwebsite)\b/.test(text))return false
  const domain=/\b(?:apis?|api gateway|api\w*(?:latenz\w*|fehler\w*|monitoring)|http\w*|5xx\w*|server\w*|web services?|endpoints?|endpunkt\w*|backend\w*|microservices?|routes?|request duration|request time\w*|request latency|antwortzeit\w*|schnittstelle\w*)\b/.test(text)
  const timing=/\b(?:latenc\w*|response times?|response durations?|request (?:latency|duration|times?)|p(?:50|90|95|99)|[59]\dth percentiles?|api\w*latenz\w*|latenz\w*|antwortzeit\w*|laufzeit\w*|reaktionszeit\w*)\b/.test(text)
  const failures=/\b(?:errors?|error rates?|failures?|failure rates?|failed requests?|timeouts?|5xx\w*|fehlerrat\w*|fehlerquote\w*|fehler\w*|ausfall\w*|fehlgeschlagene\w* anfragen)\b/.test(text)
  const observing=/\b(?:monitor\w*|observability|telemetry|health|on call|performance|spikes?|per minute|over time|telemetrie|uberwach\w*|leistung\w*|pro minute|zeitverlauf)\b/.test(text)
  if(!domain||!(timing||failures))return false
  if(/\b(?:waterfalls?|parallel (?:calls?|requests?)|critical path|dependency trace|single trace|wasserfall\w*|kritische\w* pfad)\b/.test(text))return false
  if(/\b(?:assign\w*|reassign\w*|dispatch\w*|bulk|hand off|zuweis\w*|zuteilen|ubergeb\w*)\b/.test(text)&&records.test(text))return false
  if(/\b(?:support (?:requests?|tickets?)|help ?desk|return labels?|medical|customer (?:issues?|requests?)|shipping routes?|delivery routes?|parcel routes?|flight routes?|lieferroute\w*|kundenanfragen|kundendienst)\b/.test(text))return false
  if(/\b(?:configure|build|create|implement|set up|konfigur\w*|erstell\w*) (?:an? |the |our |einen? )?(?:api|endpoint|server|backend|schnittstelle) (?:to |for |that |fur |zum |der |die )/.test(text))return false
  const windows=/\b(?:charts?|time ?series|history|trends?|throughput|rate\w*|percentiles?|per second|metrics?|rps|diagramm\w*|zeitreih\w*|verlauf|durchsatz|messwerte|perzentil\w*|metriken)\b/.test(text)
  if(!timing&&!observing&&!windows&&!/\b(?:5xx|error rates?|failure rates?|fehlerquot\w*|fehlerrat\w*)\b/.test(text))return false
  return working||observing
}

// Route actual time entry separately from staffing plans, timers and
// manager reports. A studio can be the employer as well as a public brand.
function personalHours(text,working,staff=false){
  const sheet=/\b(?:time ?sheets?|stundenzettel|stundenliste\w*|(?:stunden|arbeitszeit|zeit)nachweis\w*|wochenrapport\w*)\b/.test(text)
  const tracker=/\b(?:(?:arbeitszeit|projektzeit|stunden|zeit)erfassung\w*|time tracking|hours? log|stundenbuch\w*|projektzeiten?|time tracker\w*)\b/.test(text)
  const hours=/\b(?:hours?|time entr(?:y|ies)|time spent|my time|(?:projekt|arbeits|wochen)?stunden|arbeitszeit\w*|zeit(?:en)?|(?:track|log|enter|record|book) time)\b/.test(text)
  if(!sheet&&!tracker&&!hours)return false
  if(/\b(?:landing ?page|product site|marketing|promote|trial signups?|pricing|feature tour|bewerben|vermarkten|preis\w*|explainer|how does|case study|product tour|translate|web ?site for (?:a |an |our )?(?:time ?sheet|time track\w*))\b/.test(text))return false
  if(!staff&&/\b(?:home ?page|web ?site|webseite)\b/.test(text))return false
  const byJob=/\b(?:projects?|clients?|jobs?|tasks?|cost codes?|\w*projekt\w*|kunde\w*|aufgaben|tatigkeiten|auftrage|auftrag|kostenstellen?)\b/.test(text)
  const week=/\b(?:daily|days?|weekly|week|weekdays?|monday|friday|taglich|tage?|woche\w*|montag|freitag)\b/.test(text)
  const submit=/\b(?:submit(?:ting)?|turn in|send for approval|abschick\w*|einreich\w*|abgeb\w*|abgabe)\b/.test(text)
  const entry=submit||/\b(?:book time|log(?:ging)?|track(?:ing)?|record(?:ing)?|enter(?:ing)?|fill(?:ing)?|add|edit|correct|paste|eintrag\w*|protokollier\w*|erfass\w*|buchen|einbuch\w*|nachtrag\w*|andern|korrigier\w*)\b/.test(text)
  if(!submit&&/\b(?:approve|reject|approval queue|freigeben|freigabe|genehmig\w*|report\w*|analytic\w*|statistik\w*|analyse\w*|auswertung\w*|trends?|utilization|auslastung|clock (?:in|out)|stempel\w*|stopwatch|stoppuhr|timer|shift plan\w*|dienstplan\w*|schichtplan\w*|forecast\w*|schedule\w*|verplan\w*)\b/.test(text))return false
  if(sheet)return !/\b(?:pending|missing|who|overdue|ausstehend\w*|wer|fehlend\w*)\b/.test(text)||entry
  if(tracker)return week||byJob||working||/\b(?:my|mein\w*|team|studio|agency|agentur|build|make|bau\w*|erstell\w*)\b/.test(text)
  if(/\b(?:opening hours|hours of operation|business hours|office hours|store hours|offnungszeiten|lieferzeiten|response times?|service hours|arrival times?|wartezeiten|abfahrten|until|deadline|liefertermin\w*|freie\w* zeiten|lunch time|lead time|wait time|year over year|processing time|response time|time zones?|time to (?:first|close|resolution)|time left)\b/.test(text))return false
  if(/\btime entr(?:y|ies)\b/.test(text)&&(working||week||byJob))return true
  const record=week&&/\b(?:employee|work|billable|arbeitsstunden|wochenstunden|(?:weekly|daily|my) hours)\b/.test(text)
  return entry&&(byJob||submit&&week||record&&!/\bhours of\b/.test(text))
}

// An operator inspecting sites on a map has a different task from
// finding a shop, plotting a route or editing counts in a sheet.
function mappedSites(text,working){
  const desk=/\b(?:leitstand|leitstelle\w*|einsatzzentrale|betriebszentrale|control room|control cent(?:re|er)|operations? (?:team|desk|cent(?:re|er))|dispatch\w*|network operations|field ops|fleet ops)\b/.test(text)
  // A card per branch, mapping IDs and pinning a row aren't spatial tasks.
  const cards=/\b(?:karte[n]? (?:je|pro|fur jede\w*)|(?:status|info|kpi|umsatz)karten?|karten fur (?:die |unsere |alle )?(?:filialen|stationen|standorte))\b/.test(text)
  const transform=/\bmap (?:the |our |from |each |all )?\w+\b.*\b(?:workflow|ids?|steps|to an? export|to (?:the |a |an )?\w+ names?|in (?:an? |the )?(?:data )?(?:timeline|table|spreadsheet))\b/.test(text)
  const explicit=/\b(?:on (?:a |the )?map|maps? (?:of|and|with|view)|auf (?:einer |der )?karte|(?:stadt|land|standort|ubersichts)karte|kartenansicht|coordinates|koordinaten)\b/.test(text)
  if((cards||transform)&&!explicit)return false
  const map=/\b(?:maps?|mapped|pins|markers?|geographical|geographic|geospatial|geo ?map|kart(?:e|en|enansicht|enausschnitt)|(?:einsatz|stadt|netz|standort|betriebs|flotten|stations|land|ubersichts)karte[n]?|markierungen?|geografisch\w*)\b/.test(text)
  const source=/\b(?:stations?|sites|depots?|hubs?|branch(?:es)?|stores?|warehouses?|locations?|outlets?|lockers?|abholfach\w*|kiosks?|docks?|chargers?|charging (?:points?|sites?)|bike share|bikeshare|fleet|vehicles?|vending machines?|standort\w*|filiale\w*|(?:\w+)?station(?:en)?|ladepunkt\w*|ladesaulen?|automaten|fahrzeuge?|verleihstellen?|werke|niederlassungen|schliessfach\w*|flotte\w*)\b/.test(text)
  if(!source||(!map&&!desk)||/\b(?:store locator|near me|nearest|closest|offnungszeiten|in der nahe|nachstgelegen\w*|besucher\w*|trip planner|route planner|tourist\w*|anschluss|fahrplan\w*|radreise\w*|reiseplan\w*|reiseroute\w*|stations? along|indoor|floor ?plan|hallenplan|sitzplan|heat ?map|mind map|road ?map|site ?map|(?:music|radio|tv) stations?|customer journey|process map|credit card|gift card)\b/.test(text))return false
  const restock=/\b(?:refill\w*|replenish\w*|restock\w*|rebalanc\w*|auffull\w*|aufzufull\w*|nachfull\w*|befull\w*|umverteil\w*|nachlief\w*|nachschub)\b/.test(text)
  const readiness=/\b(?:monitor\w*|status\w*|prioriti\w*|conditions?|rank\w*|urgent\w*|outages?|fault\w*|maintenance|operational|offline|open issues|broken|alerts?|readings?|shortages?|remaining|stock|empty|occupancy|capacity|availability|storung\w*|wartung\w*|uberwach\w*|stationsnetz\w*|kapazitat\w*|auslastung\w*|belegung\w*|knapp\w*|fullstand\w*|fullstanden|verfugbarkeit\w*|engpass\w*|engpasse|bestand\w*|bestande\w*|dringend\w*|leer\w*|defekt\w*|ausfall\w*|ausfalle|pruf\w*|priorisier\w*|prioritat\w*)\b/.test(text)
  const linked=/\b(?:list|rows?|table|side ?bar|markers?|pins?|select\w*|liste[nr]?|tabelle\w*|zeile\w*|auswahl|auswahlen|markierung\w*)\b/.test(text)
  if(!map && /\b(?:lists?|tables?|rows?|grid|spreadsheet|tabelle\w*|liste\w*|zeile\w*)\b/.test(text))return false
  return desk&&(map||restock||readiness)||map&&(restock||working&&(readiness||linked))
}

function deskPattern(text,working){
  if(mappedSites(text,working))return 'locations'
  if(personalHours(text,working))return 'timesheet'
  if(countingTask(text,working))return 'worksheet'
  if (mail.test(text) && response.test(text) && (!batch.test(text)||composer.test(text))) return 'inbox'
  if (working && correspondence.test(text) && composer.test(text) && !batch.test(text)) return 'inbox'
  if (mail.test(text) && /\b(?:support inbox|shared inbox|shared mailbox|helpdesk|supportpostfach|sammelpostfach|gemeinsame\w* postfach)\b/.test(text) &&
      !batch.test(text) && !/\b(?:table|analytics|metrics|report\w*|tabelle|auswert\w*)\b/.test(text)) return 'inbox'
  if (/\b(?:allocate|schedule|reschedule|assign)\b(?: \w+){0,4} (?:rooms|crews|shared equipment|shifts|studios|vehicles)\b/.test(text)) return 'capacity'
  if (internalPlan.test(text) && (working||booked.test(text)||resources.test(text))) return 'capacity'
  // A trailing "without double booking" may already have been removed
  // as a negative. A shared room plus gear still defines a schedule.
  const joint=/\b(?:raume?|raumen|rooms?|studios?)\b/.test(text)&&/\b(?:equipment|gear|technik|gerate\w*)\b/.test(text)
  if (schedule.test(text) && resources.test(text) && (working||booked.test(text)||joint)) return 'capacity'
  if (working && resources.test(text) && /\b(?:double book\w*|doppelbuch\w*)\b/.test(text)) return 'capacity'
}

// A website can be the document under review. Require location-specific
// feedback before interpreting an otherwise public page request as a tool.
const pageCapture=/\b(?:screenshots?|web ?sites?|web ?pages?|bildschirmfotos?|webseit\w*|\w*oberflach\w*|seitenentwurfe?|seitenansicht\w*)\b/
const pinpoint=/\b(?:annotat\w*|pins?|pinned|mark up|mark (?:an? |the )?(?:area|spot|section)s?|draw (?:a )?(?:box|rectangle)|stellen? markieren|bereiche? markieren|markierungen? (?:setzen|hinzufugen)|anheften|annotier\w*)\b/
export function workspaceTask(text,known=false){
  // A page on which staff actually file time is a task. Keep a public
  // description of the same software on the site path.
  const staff=/\b(?:where|let) (?:our |internal )?(?:staff|employees|freelancers) (?:can )?(?:submit|log|enter)\b/.test(text)
  if(staff&&!/\b(?:portfolio|article|blog|tutorial|pricing page|case study)\b/.test(text)&&personalHours(text,true,true))return 'timesheet'
  if(!known&&wrapper.test(text))return
  if(pageCapture.test(text)&&pinpoint.test(text)&&approval.test(text)&&
     !/\b(?:code review|source code|tourist\w*|map|karte|feedback from customers|kundenbewertungen)\b/.test(text))return 'proofing'
  if(!known&&/\b(?:marketing|marketingseite|webseite|website|home ?page)\b/.test(text)&&!screen.test(text))return
  const working=known||screen.test(text)
  const desk=deskPattern(text,working)
  if(desk)return desk
  if(!/\b(?:source code|code review|the code|git commit|diffs?|pull request)\b/.test(text)&&editorial.test(text)&&approval.test(text)&&(working||/\b(?:compare|review|mark up|vergleich\w*|pruf\w*|druckfreigabe)\b/.test(text)))return 'proofing'
  if(salesPipeline(text,working))return 'pipeline'
  if(apiReadings(text,working))return 'monitor'
  if(working&&audience.test(text)&&compare.test(text))return 'cohort'
  if(changeBreakdown(text,working)&&!(records.test(text)&&manage.test(text)))return 'breakdown'
  if(records.test(text)&&(manage.test(text)&&(working||/\b(?:team|assign\w*|bulk|reassign\w*|hand ?off|zuweis\w*|ubergeb\w*|mehre\w*|zustandig\w*)\b/.test(text))||working&&inspect.test(text)))return 'queue'
}

export function operationalRequest(clean,kind) {
  if(kind&&kind!=='dashboard')return
  const route=workspaceTask(clean,kind==='dashboard')
  if(!route)return
  return {kind:'dashboard',basis:'action',topic:{kind:'dashboard',route,focus:workspaces[route].focus}}
}

export const workspaces={
  locations:{
    focus:'map',
    subject:'Operating status by physical location',
    instructions:'Put an attributed map beside a short ranked list with the same IDs and time. State how urgency is measured. Select in either view. Keep the list available without tiles, and distinguish unplaced, old and missing readings from a known zero.',
    test:'Select two sites at one position by keyboard. Keep the chosen ID during a resize and a refresh. Remove that ID and check the state. Compare the first priority to the source records, including a tie and a stale value.'
  },
  timesheet:{
    focus:'reconcile',
    subject:'Hours entered by project and work date',
    instructions:'Put the person and dated week over a single project grid. Keep the active date, project, day total and week total visible while editing. Use integer minutes and name the input format. Separate a draft, a local export and a confirmed submission.',
    test:'Enter 1:30, paste two dates and correct one mistake. Reconcile project and day totals to the same minute. Try an invalid and a locked date. Keep the draft after a rejected handoff and require a matching receipt before showing success.'
  },
  monitor:{
    focus:'live',
    subject:'Service latency and failures in the same interval',
    instructions:'Keep one time cursor across response time, server error rate and route counts. Label the unit, percentile, time zone, interval and data age. Preserve the selected instant on refresh. Mark missing coverage and idle intervals separately.',
    test:'Recompute the selected rate from failed and total requests. Pool the underlying latency distribution before taking the percentile. Check the same interval by touch and keyboard. Refresh with a missing route and check the gap.'
  },
  pipeline:{
    focus:'relationships',
    subject:'A sales pipeline with one record per opportunity',
    instructions:'Keep the account, scope, owner and next contact together. Use a board to move work between stages or a list to compare due dates. Total only known fees in the same currency. Separate active work from wins and losses.',
    test:'Move one of two opportunities for the same client. Verify its ID, both stage totals, the outstanding fees and the follow-up order after filtering and undo. Repeat with a keyboard and a narrow screen.'
  },
  breakdown:{
    focus:'investigate',
    subject:'A change explained by the groups behind it',
    instructions:'Keep the current period, comparison dates and unit together. Pair comparable observations. Show the prior value and current value beside each signed difference, and connect the total to the groups that make it up. Label partial coverage.',
    test:'Reconcile the group differences with the headline. Test a new group with a zero base, a missing sample, a negative reversal and a partial period. Confirm that a filter or date change updates both the total and its evidence.'
  },
  worksheet:{
    focus:'scope',
    subject:'An editable count by item and location',
    instructions:'Anchor the record key and column units while editing. Keep each location in the same column. Distinguish an unmeasured cell, a zero and a locked count. Show changes against the last accepted values before saving.',
    test:'Paste a rectangle after sorting and hiding one column. Check a locked cell and a missing value. Undo once, revisit the original order and reconcile the changed IDs against a second edit.'
  },
  capacity:{
    focus:'resource',
    subject:'A schedule for shared resources',
    instructions:'Keep day and resource labels aligned with their bookings. Editing one reservation must preview conflicts across all its resources, with exact times and a feasible alternative when available. Preserve the original until the edit is valid and confirmed.',
    test:'Try touching intervals, a resource in use on another row, an unavailable whole day and editing an existing reservation. Verify the proposed slot and check again at commit time. Confirm undo covers every linked resource.'
  },
  inbox:{
    focus:'detail',
    subject:'A conversation and a private draft',
    instructions:'Keep the list, open message and response in reading order. Show the recipient and case ID in the composer. Keep replies separate from internal notes. Let the actual evidence inform the next action. Use one view at a time on narrow screens.',
    test:'Use two customers with the same name. Start a reply, switch threads, filter the list and return. Confirm recipient, attachment, status and text. Check copy, recovery and clearing. Never claim delivery without an actual send.'
  },
  queue:{
    focus:'scope',
    subject:'A working list with scoped selection',
    instructions:'Start with the rows people must inspect. Align comparable fields on a fixed grid. Keep the identifier and the exception visible together. Place search and filters above the rows. Replace the toolbar in place only when there is a relevant batch action.',
    test:'Filter twice, sort, select across pages and change the filter. Verify every affected ID, the visible count, the downloaded rows and focus after undo. Test a read-only record and a repeated name.'
  },
  cohort:{
    focus:'investigate',
    subject:'A measured trend linked to its records',
    instructions:'Lead with the question the chart answers. Label the unit, observation window and eligible population together. A selected time or row must explain its contribution. Keep a second period or group directly comparable at the same scale.',
    test:'Recompute a point from the linked rows. Check a large group against a small one, a measured zero, a missing sample and an incomplete period. Try the same selection by keyboard.'
  },
  proofing:{
    focus:'review',
    subject:'A versioned canvas and review thread',
    instructions:'Give the work the largest continuous surface. Register revisions at a common scale. Link a numbered point to the matching comment and version. Keep the current decision and the next valid action in view.',
    test:'Switch version, resize, open a comment from each side and return focus. Check that the mark still indicates the same source point. Confirm that approving one version leaves every other version untouched.'
  }
}

export function workspaceFor(brief) {
  if(brief.kind!=='dashboard')return
  const head=[brief.offer,brief.proof,brief.action].map(s=>words(intent(s||''))).join(' ')
  const name=workspaceTask(head,true)||workspaceTask([head,...brief.parts
    .filter(t=>t.role!=='help'&&t.role!=='end').map(t=>words(intent(t.goal)))].join(' '),true)
  if(!name)return
  const index=brief.parts.findIndex(t=>['work','data','ui','photo'].includes(t.source)&&!['help','end'].includes(t.role))
  if(index<0)return
  return {name,index,...workspaces[name]}
}
