// A match can justify a treatment. A shape alone must not smuggle the
// subject, copy, colors or hypothetical UI of a different company into a site.
const concepts=[
  'code coding developer editor programming git devtool entwickler quellcode programmier',
  'agent agents assistant copilot agenten assistent',
  'version diff revisions compare comparison vergleich vergleichen änderungen changes edits revision',
  'request api endpoint latency trace profiler timing webhooks webhook anfrage laufzeit fehler',
  'search source sources retrieval evidence answer query citation browser references suche quelle quellen zitieren',
  'data records dataset reporting summary metric report analytics zahlen daten bericht statistik',
  'inference model tokens serving compute gpu modell rechenzeit',
  'monitor cron job incident failures alert outage alarms alarm überwachung ausfall fehler',
  'team collaboration share teams teammate colleagues mitglieder einladen teilen',
  'mail email message reply inbox nachricht post antwort',
  'cloud storage files download upload export formats datei download dateien',
  'room rooms booking stay accommodation checkin hotel guest villa zimmer übernachtung gäste buchen aufenthalt',
  'visit opening hours entry access venue accessibility arrival besuch geöffnet zugang anfahrt',
  'photos photography photographer pictures portraits photograph lens fotos fotograf fotografie aufnahmen bild',
  'house property plans building architecture housing architect haus architektur grundriss',
  'studio portfolio project work projects auftrag arbeiten projekte',
  'film sound music track audio podcast playback listening rehearsal ton musik aufnahme klang anhören',
  'event dates concert tickets festival stage show lineup programme concert performance gigs live konzerte bühne spielplan programm termin',
  'shop cart store buy delivery order shipping goods produkt kauf bestellung kaufen lieferung versand',
  'contact call appointment book consultation enquiry anfrage telefon kontakt beratung reservieren',
  'font letters lettering typography specimen typeface book publishing schrift schriftart buch typografie',
  'paper print proof press poster illustration art ink papier druck plakat kunst',
  'price costs rate plan subscription credits usage pricing abo kosten preis tarife',
  'checkout payment subscription renew billing invoice zahlen rechnung abrechnung',
  'schedule date day calendar verfügbarkeit termin kalender datum',
  'map distance route address location directions karte weg standort adresse',
  'details answers help support disclosure faq expand question hilfe fragen antwort',
  'repair parts warranty service maintenance reparatur ersatzteile garantie',
  'food ingredients menu bakery kitchen restaurant bread cafe coffee roast kaffeerösterei bäckerei kaffee küche speisekarte',
  'research experiment perception robot robotic lab studies science studie forschung roboter labor',
  'gallery collection museum archive exhibition sammlung ausstellung archiv',
  'changes change swap edit update choose switch state select wählen ändern zustand auswahl',
  'grid list arrange filter sort group order liste gruppieren filtern sortieren',
  'record clip cut video timeline edit film clip schnitt',
  'join apply register account signup trial invite beta anmelden registrieren konto testen'
]
const stop=new Set(('a i to for what who add put get you as more see how open off on or at of the from one their this your with and all any are set use show each only its then into before after when page make keep same first next there every real ein von auf der die und den ein zu des sich was aus zum als oder wird pro das ist beim für').split(' '))
const normalize=s=>s.toLowerCase().normalize('NFC').replace(/([a-z])(?:ies|es|s)$/,'$1')
const acts=new Map()
for(const [i,line] of concepts.entries())for(const term of line.split(' ')){
  const key=normalize(term)
  if(!acts.has(key))acts.set(key,[])
  acts.get(key).push(i)
}
function terms(input) {
  const tokens=new Set(), links=new Set()
  for(let item of input.toLowerCase().match(/[\p{L}\d]+/gu)??[]){
    if(item.length<3||stop.has(item)||/^\d+$/.test(item))continue
    item=normalize(item)
    tokens.add(item)
    for(const i of acts.get(item)??[])links.add(i)
  }
  return {tokens,links}
}
const memory=new WeakMap()
const matches=(a,b)=>{let n=0; for(const t of a)if(b.has(t))n++;return n}
export function question(text) {
  const ask=terms(text)
  return row=>{
    if(!memory.has(row))memory.set(row,terms([row.job, ...Object.values(row.slots??{}), ...Object.values(row.actors??{})].join(' ')))
    const source=memory.get(row)
    const overlap=matches(ask.tokens,source.tokens)
    const related=matches(ask.links,source.links)
    return Math.min(8,overlap*1.6+Math.min(related,3)*.95)
  }
}
