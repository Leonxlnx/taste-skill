// Realistic public prompts and their nearest working contexts. These are
// regression cases, not a held-out estimate of classification accuracy.
import { readFileSync, mkdtempSync, writeFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import assert from 'node:assert/strict'
import { fromRequest, formatPlan } from '../skills/taste-skill/scripts/lib/requests.mjs'
import { directions } from '../skills/taste-skill/scripts/direct.mjs'
import { entry, words } from '../skills/taste-skill/scripts/lib/collection.mjs'

const library = name => JSON.parse(readFileSync(new URL('../skills/taste-skill/library/'+name+'.json',import.meta.url),'utf8'))
const routes = new Map(library('requests').map(r=>[r.id,r]))
const subjects = library('subjects')
const terms = new Map()
for(const row of subjects) {
  const {kind,route,focus}=row
  assert.ok(routes.get(route)?.kinds.includes(kind),kind+'/'+route)
  assert.ok(directions[kind]?.some(d=>d.id===focus),kind+'/'+focus)
  for(const key of [...row.terms,...(row.compound||[])]) {
    assert.equal(words(key),key)
    assert.ok(!terms.has(key)||terms.get(key)===route,key)
    terms.set(key,route)
  }
  for(const code of routes.get(route).candidates)assert.ok(entry(code),code)
}

const examples=[
  ["Build a website for our new compact mechanical keyboard.","product","control-layout"],
  ["Wir bringen eine mechanische Tastatur auf den Markt. Erstell uns die Seite.","product","control-layout"],
  ["A product page for a split keyboard with a low profile.","product","control-layout"],
  ["Make a landing page for a programmable keypad.","product","control-layout"],
  ["Produktseite für unsere vertikale Maus.","product","control-layout"],
  ["An online store for mechanical keyboards.","product","collection"],
  ["A landing page for a split keyboard with a companion app.","product","control-layout"],
  ["A site for our new 65% keyboard.","product","control-layout"],
  ["Eine neue Seite für unsere kabellose Tastatur mit App.","product","control-layout"],
  ["A mechanical keyboard store.","product","collection"],
  ["A landing page for a split keyboard with a link to our app.","product","control-layout"],
  ["A site for a compact keyboard. Include reviews and a driver download.","product","control-layout"],
  ["Landingseite für unsere kompakte Tastatur. Verlinke die App für das Mapping.","product","control-layout"],
  ["A typing coach app with a virtual mechanical keyboard.","software","input"],
  ["An online store for a mechanical keyboard and a companion app.","product","collection"],
  ["MIDI keyboard lessons for beginners.","place","learning"],
  ["Keyboard shortcuts for people using a mechanical keyboard.","software","input"],
  ["Mach uns eine neue Homepage, wir reparieren E-Bikes in Graz.","place","service"],
  ["Website for a small watch repair shop in Norwich.","place","service"],
  ["Ich möchte eine schlichte Website für den Laden mit Vintage-Möbeln, alles vor Ort.","place","storefront"],
  ["A one pager for our independent bookshop near the river.","place","storefront"],
  ["Baue eine neue Startseite für unseren Vinyl-Laden.","place","listening-shop"],
  ["Website for my record shop. We do second-hand jazz and funk.","place","listening-shop"],
  ["Bau bitte eine Homepage für meine kleine Staudengärtnerei in Bochum.","place","seasonal"],
  ["Can you build the site for our family plant nursery in Coventry?","place","seasonal"],
  ["Website für den Hofladen mit Obst und Gemüse.","place","seasonal"],
  ["I run a community orchard and sell our fruit at a farmers market. Make us a website.","place","seasonal"],
  ["Wir betreiben eine Boulderhalle, mach uns mal eine gute Homepage.","place","learning"],
  ["A website for a dance school in our neighborhood.","place","learning"],
  ["Website für unseren Fahrradverleih in Potsdam am See.","place","rental"],
  ["Create a homepage for my camera rental shop in San Diego.","place","rental"],
  ["Eine Homepage für eine Espressobar mit Gebäck.","place","prepared-food"],
  ["A new site for our neighbourhood pastry shop.","place","prepared-food"],
  ["Ich brauche eine Webseite. Bin Dolmetscherin für Französisch.","site","professional"],
  ["Make a site for our translation company in Cardiff.","site","professional"],
  ["Website für unsere kleine Filmproduktion.","portfolio","showreel"],
  ["A portfolio for our animation studio.","portfolio","showreel"],
  ["Bitte eine Seite für mein Fotostudio.","portfolio","photography"],
  ["A web page for a week-long photography festival.","site","programme"],
  ["Website für unser Programmkino in Freiburg.","place","programme"],
  ["Eine Seite für unsere Manufaktur für Reisetaschen.","product","range"],
  ["We manufacture wooden furniture. Please set up our website.","product","range"],
  ["Build me a landing page for a backpack maker.","product","range"],
  ["Schlichte Seite für einen Online-Shop für Keramik.","product","collection"],
  ["Landing Page für unsere neue Kalender-App.","software","planning"],
  ["I need a site for a shared calendar for distributed teams.","software","planning"],
  ["Bau einen internen Kalender für die Schichten im Café.","dashboard","capacity"],
  ["Give me an inventory dashboard for a flower shop.","dashboard","inside"],
  ["I need the landing page for our warehouse dashboard.","software","software"],
  ["Mach mir eine Website für unsere Sammlung von Icons.","site","icon-library"],
  ["I need a home page for a private search engine.","software","input"],
  ["Erstelle eine Website für eine kleine Pension am Hafen.","place","opening"],
  ["Eine Seite für unseren Schneiderservice.","place","service"],
  ["Die neue EP meiner Band braucht eine Seite.","site","audio"],
  ["I need a portfolio for my graphic design practice.","portfolio","work"],
  ["Eine Website für unser Online-Magazin über Industriedesign.","site","reading"],
  ["A searchable archive of original travel posters.","site","archive"],
  ["Bitte eine Webseite für die Fähre auf dem Bodensee.","place","trip"],
  ["A website for my series of online photography courses.","site","learning"],
  ["Eine Website für das Forschungsprojekt über den Bodensee.","site","research"],
  ["Bitte eine Homepage für meinen kleinen Reparaturladen.","place","service"],
  ["Kleine Seite für die Buchhandlung meiner Eltern.","place","storefront"],
  ["Mach uns eine Seite für die Kommunikationsagentur.","site","service"],
  ["Website für einen KI Chatbot für Kundensupport.","software","input"],
  ["Make the homepage for a chatbot we are releasing next month.","software","input"],
  ["Make me a beautiful website.","site","open"],
  ["Kannst du für uns bitte eine Website machen?","site","open"],
  ["Gärtnerei in Düsseldorf, bitte keine Shop-Funktion","place","seasonal"],
  ["Einen Onlineshop für die Gärtnerei, Bestellungen werden verschickt.","product","collection"],
  ["Erstelle mir eine Website für einen Kalender fürs Team, kein Dashboard.","software","planning"],
  ["Ein Dashboard für unsere Eisdiele mit Inventur.","dashboard","inside"],
  ["Fotografie-Portfolio zum Thema Berghotels, kein Reiseportal.","portfolio","photography"],
  ["Kein Portfolio, ich möchte mein Hotel vorstellen.","place","opening"],
  ["Website für eine Software, die Hotels bei der Zimmerplanung hilft.","software","software"],
  ["Unsere Firma verleiht Möbel für Filmproduktionen. Mach die Website.","place","rental"],
  ["Unsere Firma stellt Schreibtische her. Mach die Website.","product","range"],
  ["Bau mir einen einfachen Blog über Zimmerpflanzen.","site","reading"],
  ["Eine Seite für ein Musikfestival im Museum.","site","programme"],
  ["Website für die Stadtbibliothek.","site","archive"],
  ["Homepage für einen Online-Shop für Bücher.","product","collection"],
  ["Homepage für unser Musikstudio.","site","audio"],
  ["Eine Webseite für meine Podcast-Produktion, mit Beispiel-Folgen.","site","audio"],
  ["Bau mir eine Website für einen rein digitalen Kurs in Portraitfotografie.","site","learning"],
  ["Build my pottery shop with online checkout and delivery","product","collection"],
  ["Kannst du bitte eine Seite für ein Restaurant bauen? Ich will keine Speisekarte.","place","opening"],
  ["Wir erzählen vom Urlaub in einer Bücherei.","site","archive"],
  ["Erstelle eine Website ohne Dashboard oder Portfolio.","site","open"],
  ["Mach mir eine Website für eine kleine Fahrradwerkstatt in Hamburg.","place","service"],
  ["Erstell mir eine Website für einen Kalender fürs Team.","software","planning"],
  ["Mach eine Homepage für meinen Keramikladen in Köln.","place","storefront"],
  ["Ich will eine Website für mein kleines Filmstudio.","portfolio","showreel"],
  ["Bau mir eine Website für einen Buchladen in Wien.","place","storefront"],
  ["Mach mir eine Seite für unsere Kletterhalle.","place","learning"],
  ["Erstell eine Website für einen Schallplattenladen in Leipzig.","place","listening-shop"],
  ["Bau mir eine Seite für unsere Gärtnerei in Düsseldorf.","place","seasonal"],
  ["Ich brauche eine Website für einen Kofferhersteller.","product","range"],
  ["Mach mal eine Homepage für mein Übersetzungsbüro.","site","professional"],
  ["Eine Website für unsere eigene Suchmaschine bitte.","software","input"],
  ["Kannst du eine Website für einen Möbelverleih machen?","place","rental"],
  ["Build a website for our planetarium.","place","programme"],
  ["Mach uns bitte eine Homepage für die Sternwarte.","place","programme"],
  ["A website for a local science centre.","place","programme"],
  ["Wir bieten Führungen durch unsere Werkstätten an. Dafür brauche ich eine Seite.","place","programme"],
  ["Our audience wants to see what’s on today and when the doors open.","place","programme"],
  ["I need a new site for our indoor aquarium.","place","opening"],
  ["Wir brauchen eine Website für unseren Botanischen Garten.","place","opening"],
  ["A homepage for our nature reserve in the hills.","place","opening"],
  ["Besucher möchten den Weg zu uns und die Öffnungszeiten sehen.","place","opening"],
  ["Ich möchte dass Besucher eine Veranstaltung auswählen und den Termin speichern können.","site","programme"],
  ["Let people choose a screening and see the start time.","place","programme"],
  ["We host live performances twice a week. Make a website.","place","programme"],
  ["Besucher sollen Fahrzeiten prüfen und eine Verbindung raussuchen.","place","trip"],
  ["People should see where their bus stops and when it departs.","place","trip"],
  ["Leute sollen herausfinden, wann das nächste Boot ablegt.","place","trip"],
  ["Leute sollen ihren Besuch mit einer Führung buchen können.","place","programme"],
  ["Build me a landing page for an app that helps planetariums schedule performances.","software","planning"],
  ["Ein internes Werkzeug für die Sternwarte zum Planen der Führungen.","dashboard","inside"],
  ["My portfolio as a photographer of observatories.","portfolio","photography"],
  ["We're launching an online store for prints of the night sky.","product","collection"],
  ["Website für ein Festival im Planetarium.","site","programme"],
  ["We're a film studio, our latest piece is for a planetarium.","portfolio","showreel"],
  ["Keine Live-Shows, nur die Öffnungszeiten und Anfahrt.","place","opening"],
  ["A landing page for our new developer platform. Users search by file name.","software","input"],
  ["Bau uns eine Website für die App, mit der man PDFs durchsuchen kann.","software","input"],
  ["Create a website where visitors can search this collection of scanned maps.","site","archive"],
  ["Ich will meine Sammlung von Tonaufnahmen durchsuchbar machen.","site","archive"],
  ["Die Leser sollen die neueste Ausgabe lesen und die älteren durchblättern.","site","reading"],
  ["Wir möchten Stücke von unserem neuen Album zum Anhören zeigen.","site","audio"],
  ["A site where fans can listen to new tracks and see production credits.","site","audio"],
  ["Ich will dass Leute ein Modell auswählen und die Maße vergleichen können.","product","range"],
  ["Compare the dimensions and finish of our models before buying.","product","range"],
  ["Site for our climbing centre; we offer classes at the weekend.","place","learning"],
  ["Let visitors find a course and sign up for a class.","site","learning"],
  ["Customers need to check rental dates and return the equipment.","place","rental"],
  ["Wir verkaufen Bücher nur im Laden, nicht im Onlineshop.","place","storefront"],
  ["A small website for a gallery that opens Saturday and Sunday.","place","opening"],
  ["Website für eine Ausstellung mit Eintrittspreisen und Öffnungszeiten.","place","opening"],
  ["Eine Homepage für eine Bäckerei, bitte kein Onlineshop.","place","prepared-food"],
  ["Im Museumsarchiv sollen Besucher alte Programmhefte finden.","site","archive"],
  ["Eine Seite für unsere Web-App, mit der man Fahrpläne vergleicht.","software","software"],
  ["Build a landing page for a podcast editor where I can hear how it trims long pauses.","software","sound-edit"],
  ["Build a guide to day trips by bike from Copenhagen where I can pick a route that fits my afternoon.","site","excursions"],
  ["A landing page for a web app that lets you hear a speech recording before and after removing pauses.","software","sound-edit"],
  ["Eine Landingpage für einen Podcast-Editor, der automatisch die Stille zwischen Sätzen kürzt. Man soll das direkt hören können.","software","sound-edit"],
  ["Mach eine Seite für Radtouren ab Köln. Welche Runde schaffe ich bis zum Abend?","site","excursions"],
  ["Show me hiking trails that fit in a three hour window.","site","excursions"],
  ["Make a guide to cycling routes with time and difficulty filters.","site","excursions"],
  ["A website for our ferry service with morning crossings and a return in the afternoon.","place","trip"],
  ["A landing page for an audio editor that can remove background noise from speech. Let visitors hear the difference.","software","sound-edit"],
  ["A selection of day hikes I photographed. Build a portfolio.","portfolio","work"],
  ["Make a podcast about travel with an episode on why the editor trims out silence.","site","audio"],
  ["Build a guide to walking routes that fit the time I have. No directions to a business.","site","excursions"],
  ["Website für einen Veranstalter von geführten Fahrradtouren. Termine der Führungen auswählen und Ticket kaufen.","place","programme"],
  ["Site for my podcast editing services. Hear how I trim the pauses on a client recording.","site","audio"],
  ["Make an online shop for licensed samples for podcast editors.","product","collection"],
  ["Eine Website für Radtouren im Harz mit Höhenprofil und Fahrdauer.","site","excursions"],
  ["Build a landing page for our app to plan self-guided day trips by bike.","software","software"],
  ["Build a page for a freelance podcast editor with a portfolio of shows.","portfolio","work"],
  ["We need an internal dashboard for a touring show.","dashboard","inside"]
]
for(const [request,kind,id] of examples) {
  const plan=fromRequest(request,{noImagegen:true})
  const normal=fromRequest(request)
  assert.equal(plan.kind,kind,request)
  assert.equal(plan.context,id,request)
  assert.equal(plan.kindSource,'suggested')
  assert.ok(plan.materials&&formatPlan(plan).includes(plan.materials))
  assert.ok(!normal.materials)
  assert.deepEqual(normal.candidates,plan.candidates)
  assert.ok(routes.get(id).kinds.includes(kind))
  assert.equal(plan.direction.kind,kind)
  assert.ok(!JSON.stringify(plan).includes(request),request)
}
for (const kind of Object.keys(directions)) {
  const plan=fromRequest('PrivateName472 · A website for my plant nursery',{kind,noImagegen:true})
  assert.equal(plan.kind,kind)
  assert.equal(plan.kindSource,'given')
  assert.ok(!JSON.stringify(plan).includes('PrivateName472'))
}
for(const request of [
  'Our app for mechanical keyboard layouts.',
  'Make a macro pad remapper for our team.',
  'A blog with mechanical keyboard reviews.',
  'Portfolio of a mechanical keyboard photographer.',
  'Landing page for keyboard shortcuts in our IDE.',
  'MIDI keyboard lessons for beginners.',
  'Tastenkombinationen für unsere App.',
  'An internal order dashboard for mechanical keyboards.',
  'We sell a book, not a mechanical keyboard.'
])assert.notEqual(fromRequest(request).context,'control-layout',request)
assert.equal(fromRequest('A compact keyboard.',{kind:'product'}).context,'control-layout')
assert.equal(fromRequest('A compact keyboard.',{kind:'software'}).kind,'software')
// Reviewed tasks, including counterexamples to overly broad suggestions.
// The first pass accepted generic software for scheduling performances.
// Keep the more useful scheduling route and protect the product scope.
// A museum shop remains a shop even when other parts of its venue have tours.
const facts=[
  ["A home page for North Quay","place","trip","A ferry has weekday departures from the pier. Day visitors need the return time."],
  ["Ich brauche eine Seite für die Neun.","place","programme","Mittwochs sind zwei Führungen buchbar. Die Karten sind vor dem Einlass an der Kasse erhältlich."],
  ["A website for Bay Seven","place","programme","Visitors choose a screening and pick up tickets at the door."],
  ["Gestalte eine Homepage für Haus Steg.","place","opening","Die Besucher brauchen die Öffnungszeiten, den barrierefreien Eingang und die Adresse."],
  ["I need a site for Table of Contents","site","reading","Subscribers read articles in back issues online."],
  ["Website für Analog Works","site","archive","Besucher können die Sammlung nach Jahr und Aufnahmeort durchsuchen."],
  ["Website for our museum store","place","storefront","Tours of our workshop, open to the public."],
  ["Mach eine Website für Sandkorn.","site","audio","Die Hörer wollen die Aufnahmen der neuen Stücke anhören."],
  ["Landing page for my software product","software","software","The product is used at an aquarium with weekend opening hours."],
  ["No tickets or performances. Make a website for a tea shop.","place","storefront","Visitors want to see the entrance and opening hours."],
  ["Website for my landscape photography portfolio","portfolio","photography","Public shows will have tickets next week."],
  ["Build an internal dashboard","dashboard","inside","The train departs twice daily, with changes for the return."],
  ["Eine Website für unsere Gärtnerei.","place","seasonal","Die Mitarbeiter können ausgedruckte Terminlisten abholen."],
  ["Make a website for an online shop","product","collection","Showing a selection of art at our studio. The exhibition has an admission fee."],
  ["A simple site for my independent bookshop.","place","storefront","A catalog of events at other venues includes shows and tickets."],
  ["Unsere neue Homepage","site","open","Keine Shows und keine Tickets."],
  ["Build a website for us","site","open","Opening draft for a release note."],
  ["Create a website for us","site","open","In 2026 we looked at three models."],
  ["A website for our new studio","site","service","No sign up for classes. No sales or business information at this stage."],
  ["Build a website","site","open","No doors open for performances, no tickets."]
]
for(const [title,kind,route,evidence] of facts){
  const supplied=evidence+'\nInternalMarker823'
  const result=fromRequest(title,{evidence:supplied})
  const view=formatPlan(result)
  assert.equal(result.kind,kind,title)
  assert.equal(result.context,route,title)
  assert.ok(!JSON.stringify(result).includes('InternalMarker823')&&!view.includes('InternalMarker823'))
}
const unknown='A homepage for North Quay'
assert.equal(fromRequest(unknown).basis,'general')
assert.equal(fromRequest(unknown,{evidence:facts[0][3]}).basis,'evidence')
assert.equal(fromRequest(unknown,{kind:'portfolio',evidence:facts[0][3]}).kind,'portfolio')
assert.equal(fromRequest('People come here to listen to tracks and download production credits.').basis,'action')
assert.throws(()=>fromRequest(unknown,{evidence:'x'.repeat(8001)}))
assert.throws(()=>fromRequest(unknown,{evidence:'\0'}))
assert.throws(()=>fromRequest(unknown,{evidence:{}}))
assert.equal(fromRequest('Make a site').basis,'general')
assert.ok(!['seasonal','listening-shop','storefront'].includes(fromRequest('Dateien im Browser herunterladen').context))
assert.throws(()=>fromRequest('A website for a tea shop',{kind:'example'}))
assert.throws(()=>fromRequest('A website for a tea shop',{media:'untrusted'}))
const file=fileURLToPath(new URL('../skills/taste-skill/scripts/request.mjs',import.meta.url))
const run=spawnSync(process.execPath,[file,'A site for a plant nursery','--no-imagegen','--json'],{encoding:'utf8',timeout:30000,windowsHide:true})
assert.equal(run.status,0,run.stderr)
const res=JSON.parse(run.stdout)
assert.equal(res.context,'seasonal')
assert.ok(res.materials)
const temp=mkdtempSync(join(tmpdir(),'taste-request-'))
try {
  const request=join(temp,'brief.txt')
  const evidence=join(temp,'details.txt')
  const invoke=(...argv)=>spawnSync(process.execPath,[file,'--file',request,'--evidence',evidence,'--json',...argv],{encoding:'utf8',timeout:30000,windowsHide:true})
  const absent=invoke()
  assert.equal(absent.status,2)
  assert.ok(!absent.stderr.includes(temp))
  writeFileSync(request,'\uFEFF'+facts[1][0])
  writeFileSync(evidence,facts[1][3]+'\nInternalMarker823')
  const ok=invoke()
  assert.equal(ok.status,0,ok.stderr)
  const answer=JSON.parse(ok.stdout)
  assert.equal(answer.basis,'evidence')
  assert.equal(answer.context,facts[1][2])
  assert.ok(!ok.stdout.includes('InternalMarker823')&&!ok.stdout.includes('Neun'))
  const override=invoke('--kind','dashboard')
  assert.equal(override.status,0,override.stderr)
  assert.equal(JSON.parse(override.stdout).kind,'dashboard')
  for(const invalid of ['  ', 'a'.repeat(8193), Buffer.from([255,0,3])]){
    writeFileSync(evidence,invalid)
    assert.equal(invoke().status,2)
  }
  assert.equal(readFileSync(request,'utf8'),'\uFEFF'+facts[1][0])
} finally { rmSync(temp,{recursive:true,force:true}) }
console.log('ok - '+examples.length+' short requests, '+facts.length+' with additional facts, '+subjects.length+' subject rules, explicit overrides and no-imagegen guidance')
