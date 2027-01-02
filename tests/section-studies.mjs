// Deterministic fixtures for the workbook reader and the exported local board.
// A known-prompt regression suite is not a measure of unseen-prompt quality.
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { boardFor, selection } from '../skills/taste-skill/scripts/lib/board.mjs'
import { studiesFor, formatStudies } from '../skills/taste-skill/scripts/lib/section-studies.mjs'
import { readLocal, filesFor } from '../skills/taste-skill/scripts/lib/part-files.mjs'
import { entry } from '../skills/taste-skill/scripts/lib/collection.mjs'

const examples=[
  ["product","feature","model",55,"Das Gehäuse der Uhr in einer Explosionsansicht öffnen.","V002"],
  ["product","story","photo",12,"The case opens on one hinge, followed across aligned frames.","V002"],
  ["portfolio","proof","work",4,"Open the hinged lid using the four available positions.","V002"],
  ["product","feature","model",3,"Beim Öffnen der Hülle sieht man drei Schichten und die beiden Schrauben.","V002"],
  ["product","feature","model",1,"Explain the exploded view of this speaker from one photograph.","!V002"],
  ["site","feature","photo",4,"Opening hours for different galleries.","!V002"],
  ["place","event","photo",3,"Our doors open before each screening.","!V002"],
  ["software","feature","ui",4,"Opening a layer in a vector app.","!V002"],
  ["product","feature","photo",2,"Two unrelated photos of the watch case and its open lid.","!V002"],
  ["site","gallery","photo",5,"Choose photos of a metal sculpture from the annual open studio.","!V002"],
  ["product","configurator","model",9,"Choose two layers and adjust each individually.","V001"],
  ["site","proof","photo",1,"Zoom into the woven texture of the original jacket.","R214"],
  ["product","feature","photo",1,"Examine the stitching around the cuff with a magnifying glass.","R214"],
  ["portfolio","proof","work",1,"Die Papierfasern am Rand der Radierung im Detail betrachten.","R214"],
  ["place","proof","photo",1,"Woran erkenne ich reife Erdbeeren? Farbe und Blätter prüfen.","R214"],
  ["place","proof","photo",1,"How to tell a ripe pear by its skin and stem.","R214"],
  ["place","proof","photo",1,"Woran erkenne ich frische Tulpen? Blütenfarbe an der Knospe prüfen.","R214"],
  ["product","proof","photo",1,"Identify the maker’s hallmark by the three tiny notches.","R214"],
  ["place","demo","work",4,"Im Hallenplan ablesen, welcher Sektor während des Besuchs neu geschraubt wird","R193"],
  ["place","demo","photo",1,"Use the museum map to locate the three galleries by name.","R193"],
  ["place","proof","work",1,"Find each booth on the exhibition plan.","R193"],
  ["place","demo","work",1,"Hallenplan herunterladen","!R193"],
  ["place","demo","type",0,"Die Bereiche im Hallenplan suchen","!R193"],
  ["place","compare","photo",2,"Am selben gelben Boulder den Tritt rechts außen ohne und mit Kletterer sehen","R272"],
  ["place","compare","photo",2,"See the same wall with and without a climber.","R272"],
  ["place","compare","photo",2,"Show the same wall from different angles with and without scaffolding.","!R272"],
  ["product","compare","photo",2,"The same plans with and without renewals.","!R272"],
  ["place","compare","photo",1,"See the same wall with and without a climber.","!R272"],
  ["place","compare","photo",2,"Do not show the same wall with and without a climber.","!R272"],
  ["place","compare","photo",2,"Zeige zwei Wände mit und ohne Kletterer","!R272"],
  ["software","demo","ui",1,"Hear how the podcast editor trims long pauses","R405"],
  ["software","compare","data",2,"Hören, wie der Podcast-Editor Stille entfernt","R405"],
  ["software","demo","ui",1,"Compare the recording files by size after removing pauses","!R405"],
  ["software","demo","ui",1,"Read a transcript of the podcast. No listening. Remove long pauses.","!R405"],
  ["site","feature","photo",1,"Use a lens to check the grain in this photograph.","R214"],
  ["site","proof","photo",1,"Check the date of our next company event.","-"],
  ["site","resource","photo",1,"Read annual growth figures. No magnifying glass or zoom.","-"],
  ["site","proof","work",1,"These are the finest details of our routing system.","!R214"],
  ["site","feature","photo",1,"A new camera lens and its release date.","!R214"],
  ["site","proof","type",0,"Zoom into the woven texture of the original jacket.","-"],
  ["software","feature","ui",1,"Inspect the metrics in a zoom meeting.","!R214"],
  ["place","proof","photo",1,"Wie erkenne ich den Eingang zur Markthalle?","!R214"],
  ["site","process","photo",1,"So prüfst du den richtigen Preis für deinen Einkauf.","!R214"],
  ["place","service","photo",1,"Write a personal greeting to print with the gift.","R170"],
  ["site","resource","work",1,"Print a postcard carrying the chosen photograph and a short message.","R170"],
  ["site","end","photo",1,"A postage stamp from the selected photo closes the page.","R170"],
  ["place","service","photo",1,"Geschenk einpacken und einen Gruß als Wunsch auf den Zettel schreiben.","R170"],
  ["site","feature","work",1,"Eine Grußkarte mit dem eigenen Bild ausdrucken.","R170"],
  ["place","service","photo",1,"Eine Karte zum Geburtstag beschriften und dem Geschenk beilegen.","R170"],
  ["product","configurator","photo",1,"Personalise the printed gift tag with a name.","N32"],
  ["product","service","photo",2,"Wähle ein Etikett für das Geschenk und ergänze den Namen.","N32"],
  ["site","feature","work",1,"Stamp the day of our visit onto the souvenir picture.","N32"],
  ["place","service","photo",1,"Weg zum Stand auf der Karte ansehen.","!R170"],
  ["site","service","photo",1,"We accept gift cards at the door.","-"],
  ["site","feature","ui",1,"Send a team message to the gift team in the inbox.","!R170"],
  ["product","service","type",0,"Gift wrap or handwritten message on a card.","-"],
  ["site","end","photo",1,"Store opening hours and a newsletter sign-up.","-"],
  ["site","end","photo",3,"Offer a contact form below some standing photos.","-"],
  ["site","end","photo",3,"Download a stack of my favourite prints.","N39"],
  ["portfolio","end","work",5,"Take away the photos I selected as a contact sheet.","N39"],
  ["place","end","photo",3,"Die gemerkten Fotos als meine persönliche Auswahl speichern.","N39"],
  ["site","end","type",0,"Take my selected photos with me.","-"],
  ["site","end","ui",1,"Take my selected photos with me.","-"],
  ["site","end","photo",1,"Take my selected photos with me.","-"],
  ["site","end","photo",3,"A shopping list of text only. No pictures needed.","-"],
  ["place","collection","photo",3,"Wie unterscheiden sich die Sträuße in Größe, Einheit und Preis?","R326"],
  ["place","collection","photo",4,"What is included in each bundle and how much does it cost?","R326"],
  ["place","collection","photo",3,"Welche Keramik ist im Set und was kostet sie?","R326"],
  ["product","collection","photo",3,"Compare the three sizes with prices per set.","R326"],
  ["site","collection","photo",3,"Read about a design award and the cost of the new building.","!R326"],
  ["place","pricing","photo",3,"Ein Preis für jede Größe.","-"],
  ["product","collection","photo",3,"A regional award ceremony. Unsere Preise und Auszeichnungen.","!R326"],
  ["place","configurator","ui",1,"Choose the number of people and see the total price.","-"],
  ["place","configurator","ui",1,"Mehrere Bunde auswählen und den Gesamtpreis sehen.","-"],
  ["site","configurator","ui",1,"Calculate the price by selecting a quantity.","-"],
  ["place","gallery","photo",4,"Which cut flowers are available each month on the market?","M19"],
  ["place","gallery","photo",4,"Welche Schnittblumen gibt es zu welcher Jahreszeit?","M19"],
  ["place","gallery","photo",4,"Welche Beeren gibt es in den einzelnen Monaten gleich vom Feld?","M19"],
  ["place","gallery","photo",4,"Welche Teller gibt es im Dezember?","!R171"],
  ["site","end","photo",3,"Use the actual annual marks as the closing logo.","-"],
  ["site","resource","work",1,"Download the credit card terms as a PDF.","-"],
  ["place","service","photo",1,"Give a voucher for a wellness visit.","-"],
  ["site","feature","photo",1,"Keep the photo still without a magnifying glass.","!R214"],
  ["site","service","photo",1,"Schick eine Nachricht an das Unternehmen.","-"],
  ["site","gallery","photo",7,"An archive of magazine covers to choose from","R319,N33,R033"],
  ["product","compare","photo",3,"Use the actual diameters to compare the size of three lamp shades.","R234"],
  ["site","resource","photo",1,"Save my screening ticket and the show time.","R211"],
  ["place","event","photo",1,"Der Programmzettel mit Termin und Einlass zum Speichern.","R211"],
  ["portfolio","collection","work",10,"Zehn Plakate im Archiv zeigen.","R319,N33"],
  ["portfolio","gallery","photo",8,"A gallery of commissioned projects, with the selected project retained.","N69,N27"],
  ["place","process","photo",4,"Saat und Ernte im Lebenszyklus einer Pflanze zeigen.","N31"],
  ["place","resource","photo",4,"Das Rezept und seine Zutaten mitnehmen.","R231"],
  ["place","visit","photo",2,"A photo tells me which entrance to use at the station.","R146"],
  ["place","visit","photo",2,"Zeige mir den südlichen Eingang und die Adresse des Gebäudes.","R146"],
  ["place","visit","photo",2,"See the floor plan and locate my room.","R193"],
  ["portfolio","story","photo",2,"Wie führen die architektonischen Zeichnungen zur gebauten Fassade?","R163,R214"],
  ["site","process","photo",3,"View each screenprinting ink pass and overprint.","R081,R074"],
  ["product","feature","model",1,"Locate the arrow keys on the compact keyboard.","R143"],
  ["product","usecase","ui",1,"Try a physical key and see its function.","N46"],
  ["product","feature","photo",1,"Die Lage der Maustasten prüfen.","R143"],
  ["product","service","type",0,"Press the key and sign the form.","!N46"],
  ["software","feature","ui",1,"Trigger a keyboard shortcut to insert a selection.","N46"],
  ["software","workspace","ui",1,"Die Tasten zeigen den kompletten Tastaturbefehl.","N46"],
  ["software","demo","ui",2,"Take meeting notes and distribute annotated documents.","N30,R217"],
  ["software","integration","ui",1,"See which tools connect to the three platform groups.","R115,M04"],
  ["software","integration","type",0,"Find the supported tools and services.","R069,C05"],
  ["software","process","ui",2,"Ordne die App und den Quelltext einander zu und übertrage das Ergebnis.","C06"],
  ["software","feature","ui",1,"Search files and select the chosen result in the toolbar.","N68"],
  ["product","feature","model",6,"Das Stativ drehen und von allen Seiten prüfen.","R359"],
  ["product","configurator","work",4,"Change both layers and share the combination.","V001"],
  ["product","compare","photo",4,"Vergleiche die Materialien und Oberflächen der Papiere.","R168,R075"],
  ["product","collection","photo",2,"Vergleiche die beiden Produkte nebeneinander.","R426"],
  ["product","feature","photo",1,"Inspect the construction with detailed hotspots.","R143"],
  ["site","integration","work",17,"A gallery of glyphs, each one associated with a real icon action.","N28"],
  ["site","collection","work",16,"144 Symbole in zwölf Gruppen durchsuchen.","R196,N28"],
  ["site","compare","work",2,"See the mark with outlined and filled icons.","R117"],
  ["site","resource","data",1,"Play a podcast recording and jump to a chapter.","R393"],
  ["site","compare","data",2,"Switch between two matched audio samples while listening.","R405"],
  ["site","demo","photo",6,"Alben mit ihren Covern auswählen und abspielen.","R325"],
  ["site","story","photo",2,"Stars above the dome of the observatory.","N64,R391"],
  ["site","customers","work",6,"Partner und ihre freigegebenen Logos.","M12,N66"],
  ["site","customers","work",6,"Partner und die Projekte dazu.","R136,R213"],
  ["site","people","photo",5,"Meet each person and see their responsibilities.","R206"],
  ["site","testimonial","photo",4,"Meet customers and read a verified quote from each.","C01"],
  ["site","compare","photo",2,"Compare before and after the retouch.","R214,R272"],
  ["site","gallery","film",6,"Pick a film still and see the scene.","R204"],
  ["site","gallery","photo",6,"Ein Panorama mit durchgehender Horizontlinie.","R044,R428"],
  ["site","metrics","data",1,"Outliers on an hourly volume series.","R338"],
  ["dashboard","metrics","data",2,"Show the trend and projected forecast.","R320"],
  ["dashboard","metrics","data",1,"Wähle einen Tag im Kalender und lies die Anzahl der Besuche ab.","R085"],
  ["dashboard","metrics","data",1,"Vergleiche die Maße von Bildschirmen anhand von Höhe und Breite.","A03"],
  ["dashboard","metrics","data",1,"Compare two different annual series over time.","R110,N38"],
  ["dashboard","metrics","data",1,"The percentage breakdown of a real total.","R022,R172"],
  ["dashboard","metrics","data",2,"Find a changing rank across three seasons.","R066"],
  ["site","faq","photo",5,"Keyboard shortcuts, names and the ticket gallery.","-"],
  ["site","newsletter","photo",5,"See the cover gallery of magazine issues before subscribing.","-"],
  ["product","pricing","photo",3,"The prices for every material and finish are on this list.","-"],
  ["site","story","type",0,"Three old photos of the area, no images available.","-"],
  ["site","demo","type",0,"We have no actual recording to play.","-"],
  ["site","feature","ui",1,"An email inbox without keyboard shortcuts.","-"],
  ["place","visit","photo",3,"Open today and tomorrow. No entrance photo or map.","-"],
  ["place","visit","type",0,"Wann ist am Sonntag geöffnet?","-"],
  ["site","feature","photo",2,"Zeige die Landschaft ohne animierte Effekte.","-"],
  ["site","feature","photo",1,"An address for tax forms.","-"],
  ["site","feature","photo",1,"We package a daily issue at the desk.","-"],
  ["site","gallery","photo",1,"Just one headshot is available.","-"],
  ["product","compare","photo",1,"There is only one item. Do not compare it.","-"],
  ["site","action","work",4,"See where I can buy an admission pass or tickets.","-"],
  ["site","help","photo",2,"Show how to get a ticket from a scanner.","-"],
  ["site","contact","ui",3,"Get a response about a product price.","-"],
  ["site","collection","type",0,"Write only, with no album covers or photographs.","-"],
  ["site","story","photo",1,"A portrait. Ohne Sterne und keine künstliche Deko.","-"],
  ["place","booking","photo",1,"Book seats for a show or buy a ticket here.","-"],
  ["site","collection","work",6,"Please show plain text only for every group of pictograms.","-"],
  ["product","compare","photo",2,"Keine Animation. Zeige die Oberflächen im Vergleich.","-"],
  ["dashboard","gallery","photo",10,"A wall of product covers for internal use.","-"],
  ["dashboard","workspace","ui",2,"Keyboard shortcuts for editing content.","-"],
  ["dashboard","metrics","type",0,"No data is available. These are instructions for a measurement.","-"],
  ["software","feature","ui",1,"Find our next company event and buy a ticket.","-"],
  ["site","resource","photo",1,"Save a ticket from the support desk.","-"],
  ["software","feature","ui",1,"Eine Aufnahme des neuen Posteingangs.","-"],
  ["site","story","photo",2,"A credit goes to the film editor.","-"],
  ["site","collection","photo",3,"The programme shows price points in the supply chain.","!R204"],
  ["product","collection","photo",3,"This shot shows all our new products.","!R204"],
  ["portfolio","gallery","work",3,"The collection shows identities from local partners.","!R204"],
  ["place","story","photo",2,"Portraits of our star employees.","!N64"],
  ["site","collection","photo",3,"See our bug tickets and their progress.","!R204"],
  ["software","resource","work",1,"A support ticket to save for the developer tool.","!R211"],
  ["site","feature","work",1,"A package design for a kitchen mixer.","!R231"],
  ["product","feature","photo",2,"Discover the details of the packaging design before purchase.","!R214"],
  ["product","feature","photo",2,"No tools required for setup. Show the real object from two sides.","!R405"],
  ["site","collection","photo",2,"Zwei Eisenbahnlinien von verschiedenen Jahren vergleichen.","!R231"],
  ["site","demo","photo",2,"One portrait shows a closed book and a pencil.","!R204"],
  ["place","story","photo",2,"A growth mindset in a solar power plant.","!R178"],
  ["portfolio","feature","photo",2,"Ein Konzertfoto zeigt die Sängerin in zwei Einstellungen.","!R204"]
]
const codeFile=fileURLToPath(new URL('../skills/taste-skill/scripts/parts.mjs',import.meta.url))
const run=(...args)=>spawnSync(process.execPath,[codeFile,...args],{encoding:'utf8',timeout:45000,windowsHide:true})
const controlled='PrivateMarker9545'
const minimal={offer:'Independent project '+controlled,reader:'Returning visitor',proof:'A small object',action:'Learn about the offer',media:'type',views:0}
for(const [kind,role,material,n,phrase,codes] of examples) {
  const x={...minimal,sections:[[role,phrase,material,n]]}
  const out=studiesFor(kind,x)
  const row=out.sections[1],code=row.study?.code||'-'
  if(codes.startsWith('!'))assert.notEqual(code,codes.slice(1),phrase)
  else assert.ok(codes.split(',').includes(code),phrase+' -> '+code)
  assert.ok(!JSON.stringify(out).includes(controlled)&&!formatStudies(out).includes(controlled))
  assert.equal(row.views,n)
  if(row.study) {
    assert.equal(row.study.type,'component')
    assert.ok(row.study.source.startsWith('https://'))
    assert.ok(row.reason)
  } else assert.ok(row.skip)
  const reduced=studiesFor(kind,{...x,motion:'still'})
  assert.ok(reduced.sections.every(t=>!t.text))
}
const briefs=[
  ['one-sentence','place','V001'],['holdout','place','N31'],
  ['english','place','R211'],['icons','site','R196']
]
for(const [key,kind,code] of briefs) {
  const b=JSON.parse(readFileSync(new URL('./fixtures/briefs/'+key+'/brief.json',import.meta.url)))
  const expected=JSON.stringify(b),plan=studiesFor(kind,b)
  assert.ok(plan.board.includes(code))
  assert.deepEqual(plan.sections.filter(r=>r.linked).map(r=>r.index),b.carry.slice(1))
  assert.equal(new Set(plan.board).size,plan.board.length)
  assert.ok(plan.board.length<=12)
  assert.ok(plan.sections.filter(r=>r.layout).length<=1)
  assert.ok(plan.sections.filter(r=>r.text).length<=2)
  assert.equal(JSON.stringify(b),expected)
  const dense={...b,sections:b.sections.slice(0,-1).concat(b.sections.slice(0,-1),b.sections)}
  const many=studiesFor(kind,dense)
  assert.equal(many.sections.length,dense.sections.length+1)
  assert.equal(new Set(many.board).size,many.board.length)
  assert.equal(many.sections.at(-1).study,undefined)
}
// Same type of project, different evidence. A link to an earlier collection
// can supply a still for each selection. A copy-only closing row, a single
// still or membership in the same project cannot do so.
const visit={...minimal,offer:'An independent ceramic shop',proof:'Shop hours on Wednesdays and Saturdays',media:'photo',views:2,motion:'normal',
  sections:[['collection','What is included in each set and how much does each cost?','photo',3],
            ['service','Write a greeting to go inside the parcel.','photo',1],
            ['end','Save my selected pieces to take away.','ui',1]],
  carry:['chosen pieces',0,1,3]}
const pictures=study=>studiesFor('place',study).sections.map(s=>s.study?.code)
assert.deepEqual(pictures(visit),['N32','R326','R170','N39'])
assert.equal(studiesFor('place',visit).sections[0].text?.code,'T031')
assert.equal(studiesFor('place',{...visit,motion:'calm'}).sections[0].text,undefined)
assert.equal(pictures({...visit,carry:['chosen pieces',0,3]}).at(-1),undefined)
assert.equal(pictures({...visit,carry:['chosen pieces',0,1]}).at(-1),undefined)
for(const [row,material,views] of [[0,'data',3],[0,'photo',1],[0,'ui',2],[2,'type',0]]){
  const limited=structuredClone(visit)
  limited.sections[row].splice(2,2,material,views)
  assert.equal(pictures(limited).at(-1),undefined)
}
for(const final of ['Share the pickup time','Save an account','No printed list or selected pictures',
                    'Die gewählten Fotos speichern, aber nur Text anzeigen.']){
  const limited=structuredClone(visit)
  limited.sections[2][1]=final
  assert.equal(pictures(limited).at(-1),undefined)
}
const florist=JSON.parse(readFileSync(new URL('./fixtures/briefs/market/brief.json',import.meta.url)))
const marketPlan=studiesFor('place',florist)
for(const [index,code] of [[0,'N32'],[2,'M19'],[4,'R170'],[5,'R214'],[9,'N39']])
  assert.equal(marketPlan.sections[index].study?.code,code)
assert.equal(marketPlan.sections[3].study,undefined)
assert.ok(!marketPlan.board.includes('N68'))

const assembly=JSON.parse(readFileSync(new URL('./fixtures/briefs/one-sentence/brief.json',import.meta.url)))
assert.equal(studiesFor('place',assembly).sections[1].study?.code,'V002')
assert.equal(studiesFor('place',{...assembly,motion:'still'}).board.includes('V002'),false)
const calendar={...minimal,sections:[['event','The spectator can save the show and seat on a ticket.','photo',1],['faq','No images available.']]}
assert.deepEqual(studiesFor('place',calendar).board,['R211'])
assert.throws(()=>studiesFor('bad kind',calendar))
assert.throws(()=>studiesFor('portfolio',{...minimal,sections:[['feature','One product','photo',0]]}))
assert.throws(()=>readLocal('../../','README.md'))
assert.throws(()=>readLocal('collection','../README.md'))
for(const input of ['','L--<1>',' ,N28','N28,N028','N28,n28','N28,T999','../../x','component','__proto__',Array.from({length:13},(_,i)=>'T'+(i+1)).join(',')])assert.throws(()=>selection(input))
assert.deepEqual(selection(' T4, n28,L5 '),['T004','N28','L05'])
const mixed=['N28','T030','L07']
const {files}=await boardFor(mixed.join(','))
for(const c of mixed)for(const [key,value] of await filesFor(c))assert.deepEqual(files.get('parts/'+c+'/'+key),value)
const html=String(files.get('index.html'))
assert.ok(!html.includes('__STUDIES__')&&!html.includes('@@'))
assert.ok(!String(files.get('board.css')).includes('__ARCHIVO__'))
// Installed names are controlled, but a future entry can still include HTML syntax.
const test=entry('N28'),before=test.name
try {
  test.name='</script><img src=x onerror=alert(1)>'
  const result=await boardFor('N28')
  const index=String(result.files.get('index.html'))
  assert.ok(!index.includes(test.name))
  assert.equal(JSON.parse(index.split('id="data">')[1].split('</script>')[0])[0].name,test.name)
} finally { test.name=before }
const temp=mkdtempSync(join(tmpdir(),'taste-local-studies-'))
try {
  const filename=join(temp,'brief.json'),dest=join(temp,'studies')
  const params=['--brief','place','--file',filename,'--json']
  writeFileSync(filename,JSON.stringify(calendar))
  const parsed=run(...params)
  assert.equal(parsed.status,0,parsed.stderr)
  assert.equal(existsSync(dest),false)
  assert.ok(!parsed.stdout.includes(controlled)&&!parsed.stdout.includes(filename))
  const result=run(...params,'--out',dest)
  assert.equal(result.status,0,result.stderr)
  assert.deepEqual(JSON.parse(result.stdout).codes,['R211'])
  const original=readFileSync(join(dest,'index.html'),'utf8')
  assert.ok(!original.includes(controlled)&&!original.includes(filename))
  const other=join(temp,'unneeded')
  for(const args of [
    [...params,'--out',dest],['--board','N28','--out',dest],
    ['--board','N28','--type','text','--out',other],['--board','T015','--text','hello','--out',other],
    ['--board','T015'],['--list','--file',filename],['--take','N28','--board','N28','--out',other],
    ['--brief','site','--file',join(temp,controlled)],['--brief','place']
  ]){
    const failure=run(...args)
    assert.equal(failure.status,2,JSON.stringify(args))
    assert.ok(!failure.stderr.includes(controlled))
  }
  assert.equal(existsSync(other),false)
  assert.equal(readFileSync(join(dest,'index.html'),'utf8'),original)
  for(const text of ['{"a":','\uFFFD',' '.repeat(65537),'{"__proto__":{"unsafe":true}}']){
    writeFileSync(filename,text)
    assert.equal(run(...params).status,2)
  }
  writeFileSync(filename,JSON.stringify(minimal))
  const sparse=run(...params,'--out',other)
  assert.equal(sparse.status,0,sparse.stderr)
  assert.equal(existsSync(other),false)
  assert.deepEqual(JSON.parse(sparse.stdout).board,[])
  const explicit=run('--board','N28,T030,L07','--out',other,'--json')
  assert.equal(explicit.status,0,explicit.stderr)
  assert.deepEqual(JSON.parse(explicit.stdout).codes,mixed)
} finally {rmSync(temp,{recursive:true,force:true})}
console.log('ok - '+examples.length+' section cases, five real briefs, separate source packages, private board and output guards')
