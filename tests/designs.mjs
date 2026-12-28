// node tests/designs.mjs
// Use only the installed files and fresh temporary directories.
import assert from 'node:assert/strict'
import {spawnSync} from 'node:child_process'
import {mkdtempSync,readFileSync,readdirSync,statSync,rmSync,writeFileSync,mkdirSync,existsSync,symlinkSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join,resolve,dirname} from 'node:path'
import {fileURLToPath,pathToFileURL} from 'node:url'
import {readDesigns} from '../skills/taste-skill/assets/designs/library.mjs'
import {findDesigns,describeDesign,kinds,roles} from '../skills/taste-skill/assets/designs/rank.mjs'
import {contrast,identity,readIdentity,fitIdentity} from '../skills/taste-skill/assets/designs/identity.mjs'
import {pairFor} from '../skills/taste-skill/assets/designs/play.mjs'
import {recommendDesigns} from '../skills/taste-skill/assets/designs/recommend.mjs'
import {openGallery} from '../skills/taste-skill/assets/designs/serve.mjs'

const kit=fileURLToPath(new URL('../skills/taste-skill/',import.meta.url))
const base=join(kit,'assets','designs')
const cli=join(kit,'scripts','designs.mjs')
const {items,media,priority}=readDesigns()
const named=new Map(items.map(item=>[item.id,item]))
const read=file=>readFileSync(file,'utf8')
assert.equal(named.size,items.length,'IDs are unique')
assert(priority.every(id=>named.has(id)))
const sample={paper:'#fffeea',ink:'#000000',accent:'#733a85',font:'DM Sans, Arial, sans-serif'}
assert.deepEqual(identity({palette:{...sample,accent:undefined,action:sample.accent}}),sample)
assert.deepEqual(identity({palette:{paper:'#aad0cd',action:'#cf4f28'}}),{paper:'#aad0cd',accent:'#cf4f28'})
assert.deepEqual(fitIdentity({ink:'#abcdef',font:'serif',duration:1},sample,false),{ink:'#000000'})
assert.deepEqual(readIdentity({...sample,duration:20,images:['image.webp']}),sample)
assert.equal(contrast('#ffffff','#000000'),21)
assert.equal(contrast('#ffffff','#fafafa')<1.1,true)
assert.equal(contrast('#ffffff','transparent'),null)
for(const v of [null,[],{},{paper:'#8af'},{ink:1},{font:'serif; color:red'},{font:'url(photo)'},{palette:[]}])assert.throws(()=>identity(v))
for(const row of items)assert.doesNotThrow(()=>readIdentity(row.defaults),row.id+' style')
for(const kind of kinds)assert(items.some(row=>row.kind===kind))
for(const row of items) {
  const {id,kind,url,still,parts}=row
  assert.match(id,/^[a-z][a-z0-9-]+$/)
  assert(kinds.includes(kind),id)
  assert(row.title&&row.use&&row.interaction&&row.tags.length&&row.ratio>0,id)
  assert.equal(url,(kind==='layout'?'layouts/':'pieces/')+row.family+'/'+id+'.mjs')
  assert.match(row.family,/^[a-z][a-z0-9-]+$/)
  assert.equal(still,'stills/'+id+'.webp')
  assert(statSync(join(base,still)).size>200,id+' cover')
  assert.equal(readFileSync(join(base,still)).toString('ascii',8,12),'WEBP')
  const mod=await import(pathToFileURL(join(base,url)))
  for(const [k,v] of Object.entries(mod.meta))assert.deepEqual(row[k],JSON.parse(JSON.stringify(v)),id+' '+k)
  assert.equal(typeof mod.mount,'function',id)
  if(kind==='layout'){
    assert(row.brand&&roles.includes(row.role)&&parts.length,id+' context')
    for(const key of parts)assert(named.has(key)&&named.get(key).kind!=='layout',id+' dependency '+key)
    const referenced=Array.from(read(join(base,url)).matchAll(/api\.(?:part|transition)\(\s*['"]([a-z0-9-]+)['"]/g),m=>m[1])
    assert(referenced.every(k=>parts.includes(k)),id+' undeclared part')
  }else if(kind==='text')assert.equal(typeof row.defaults.text,'string',id)
  else if(kind==='transition')assert(pairFor(row).length===2&&pairFor(row).every(v=>Object.hasOwn(media,v)),id)
  for(const [,name] of JSON.stringify(row.defaults).matchAll(/"(@[a-z0-9-]+\/\d+)"/g))assert(Object.hasOwn(media,name),id+' media '+name)
}
for(const [alias,path] of Object.entries(media)){
  assert.match(alias,/^@[a-z-]+\/\d+$/)
  assert.match(path,/^\.\/media\/[a-z-]+\/\d+\.(?:webp|svg|jpg)$/)
  assert(statSync(resolve(base,path)).isFile())
  assert(read(join(dirname(resolve(base,path)),'credits.md')).includes('https://'),path)
}
assert.deepEqual(findDesigns(items,{find:'qzxwvabcxyz'}),[])
assert.equal(findDesigns(items,{find:'radial-proofbook'})[0]?.id,'radial-proofbook')
assert(findDesigns(items,{find:'3D photo carousel',kind:'layout',priority}).some(m=>m.id==='half-turn'))
assert(findDesigns(items,{find:'Bild Karussell',kind:'component',priority}).some(m=>m.id==='radial-proofbook'))
assert(describeDesign(items,'radial-proofbook').layouts.some(m=>m.id==='half-turn'))
const edition=describeDesign(items,'half-turn')
assert.equal(edition.siblings.length,items.filter(p=>p.brand===edition.brand&&p.kind==='layout').length-1)
assert(edition.siblings.every(item=>item.id!==edition.id))
assert.throws(()=>describeDesign(items,'../example'))
// The same vocabulary drives both the agent search and the gallery.
for(const [kind,find,id] of [
  ['component','Bilderkarussell','radial-proofbook'],
  ['component','Fotos schweben','paper-updraft'],
  ['component','typografie hinter fotos','longest-day-june'],
  ['transition','Kreise von unten','sprout-spectrum'],
  ['transition','gestapelte Rechtecke','foliage-register'],
  ['text','Schrift falten','folio-concertina'],
  ['layout','Sonnenbrille','doppel-sun'],
  ['layout','Segeln','ninewind-open-water'],
  ['component','Fahrradreifen','rainline-rubber'],
  ['component','Vektoreditor','indigo-swashes'],
  ['component','Uhrwerk','pinion-hours'],
  ['component','Plakate im Kreis','gyre-of-posters'],
  ['layout','Pension am See','egli-still-water'],
  ['layout','Vögel zählen','flyby-tally'],
  ['layout','Armbanduhr','orve-cap-39'],
  ['layout','Fahrrad','vico-ponte'],
  ['layout','Gestaltungswerkzeuge','bend-width']
]){
  if(items.some(m=>m.id===id))assert(findDesigns(items,{kind,find,priority,limit:5}).some(m=>m.id===id),find)
}
assert.deepEqual(findDesigns(items,{kind:'layout',find:'half-turn',priority}).map(m=>m.id),['half-turn'])
const selected=findDesigns(items,{kind:'layout',find:'HaLf turn',priority,limit:50})
assert.equal(selected.length,items.filter(m=>m.brand==='Half Turn'&&m.kind==='layout').length)
assert.throws(()=>findDesigns(items,{kind:'button'}))
assert.throws(()=>findDesigns(items,{limit:NaN}))

const scratch=mkdtempSync(join(process.env.TASTE_SKILL_TMP||tmpdir(),'taste-designs-'))
function run(args,ok=true) {
  const p=spawnSync(process.execPath,[cli,...args],{cwd:scratch,encoding:'utf8',timeout:150000,windowsHide:true})
  if(p.error)throw p.error
  assert.equal(p.status,ok?0:1,JSON.stringify(args)+' '+p.stderr)
  return p.stdout.trim()
}
try {
  assert.match(run(['--help']),/--take/)
  const shortlist=JSON.parse(run(['--find','fold type','--kind','text','--limit','3','--json']))
  assert(shortlist.length&&shortlist.length<=3&&shortlist.every(m=>m.kind==='text'&&!m.defaults))
  assert.equal(JSON.parse(run(['--show','half-turn','--json'])).dependencies[0].id,'radial-proofbook')
  for(const entry of shortlist)assert.equal(statSync(entry.still).isFile(),true)
  const layoutHelp=run(['--show','half-turn'])
  assert(layoutHelp.includes(join(base,'stills','half-turn.webp')))
  assert.match(layoutHelp,/Same brand .*half-turn-.*\n/)
  assert.match(run(['--show','radial-proofbook']),/Used in .*half-turn/)
  assert.match(layoutHelp,/--take half-turn --series/)
  for(const args of [['--list','--brand','style.json'],['--list','--show','abc'],['--list','--kind','wat'],['--take','../a'],['--find',' x ','--limit','0'],['--gallery','--port','99999'],['--find',''],['--take','half-turn','--preset','missing.txt']])run(args,false)
  assert.deepEqual(readdirSync(scratch),[],'No writes on search or errors')
  const styleFile=join(scratch,'brand.json')
  writeFileSync(styleFile,JSON.stringify({palette:{ink:'unavailable'}}))
  run(['--take','half-turn','--brand',styleFile,'--to','invalid'],false)
  assert(!existsSync(join(scratch,'invalid')))
  writeFileSync(styleFile,JSON.stringify({brandName:'Papier & Licht',palette:{ink:'#022e60',paper:'#ffaaff',action:'#dd4433',font:'Archivo, sans-serif'}}))
  const images=join(scratch,'pictures')
  mkdirSync(images)
  const contents=readFileSync(join(base,media['@art/1']))
  writeFileSync(join(images,'one.webp'),contents)
  const target=join(scratch,'my prints')
  const preset=join(scratch,'print.json')
  writeFileSync(preset,JSON.stringify({id:'half-turn',props:{paper:'#feefa3'},overrides:{'radial-proofbook':{duration:860}}}))
  const args=['--take','half-turn','--brand',styleFile,'--images','pictures','--preset','print.json','--to','my prints','--json']
  const result=JSON.parse(run(args))
  assert.deepEqual(result.parts,['radial-proofbook'])
  const manifest=readdirSync(target)
  for(const k of ['LICENSE','Design.tsx','ScrollDesign.tsx','scroll.mjs','preview.html','index.html','index.mjs','index.d.mts','runtime.mjs','half-turn.mjs','radial-proofbook.mjs','README.md'])assert(manifest.includes(k),k)
  const first=read(join(target,'preview.html'))
  assert(first.includes('data:text/javascript;base64,')&&!first.includes("from './index.mjs'"))
  assert(!manifest.includes('folio-concertina.mjs'))
  assert.deepEqual(readdirSync(join(target,'media')),['input-0.webp'])
  assert.deepEqual(readFileSync(join(target,'media','input-0.webp')),contents)
  const entry=await import(pathToFileURL(join(target,'index.mjs')))
  assert.equal(entry.defaults.paper,'#feefa3')
  assert.equal(entry.defaults.ink,'#022e60')
  assert.equal(entry.defaults.accent,'#dd4433')
  assert.equal(entry.defaults.font,'Archivo, sans-serif')
  assert.equal(typeof entry.mountDesign,'function')
  assert.equal(typeof entry.bindScroll,'function')
  assert.equal(entry.defaults.brandName,'Papier & Licht')
  assert.deepEqual(entry.defaults.titles,['one'])
  assert.deepEqual(entry.defaults.credits,[''])
  assert.deepEqual(entry.defaults.workIds,['print-1'])
  assert.equal(result.images,1)
  assert(first.includes('id="use-scroll"'))
  const single=JSON.parse(read(join(target,'settings.json')))
  assert.deepEqual(single.props.images,['./media/input-0.webp'])
  assert.deepEqual(single.overrides['radial-proofbook'],{duration:860})
  assert(read(join(target,'index.d.mts')).includes('bindScroll'))
  assert(read(join(target,'ScrollDesign.tsx')).includes('bindScroll('))
  run(args,false)
  assert.equal(read(join(target,'preview.html')),first)
  const from=join(scratch,'other')
  mkdirSync(from)
  symlinkSync(from,join(scratch,'linked'),process.platform==='win32'?'junction':'dir')
  run(['--take','half-turn','--to','linked/out'],false)
  assert.deepEqual(readdirSync(from),[])
  assert.equal(result.settings,'settings.json')
  assert.deepEqual(JSON.parse(read(join(target,result.settings))).props.paper,'#feefa3')
  const complete=JSON.parse(run(['--take','half-turn','--series','--to','sequence','--preset','print.json','--brand',styleFile,'--json']))
  const order=['half-turn-air','half-turn','half-turn-register','half-turn-postcard']
  assert.deepEqual(complete.chapters,order)
  assert.equal(complete.react,'Series.tsx')
  assert.equal(complete.brand,'Half Turn')
  const seriesEntry=await import(pathToFileURL(join(complete.folder,complete.entry)))
  assert.deepEqual(seriesEntry.chapters.map(x=>x.id),order)
  assert.equal(typeof seriesEntry.mountChapter,'function')
  assert.equal(typeof seriesEntry.playOnEntry,'function')
  assert.equal(typeof seriesEntry.createPrintLink,'function')
  assert.equal(typeof seriesEntry.bindScroll,'function')
  const settings=join(complete.folder,complete.settings)
  const combined=JSON.parse(read(settings))
  assert.equal(combined.brand,complete.brand)
  assert.deepEqual(Object.keys(combined.chapters),order)
  assert.deepEqual(combined.order,order)
  for(const item of Object.values(combined.chapters))assert.equal(item.props.brandName,'Papier & Licht')
  assert.equal(combined.chapters['half-turn'].props.paper,'#feefa3')
  assert.equal(combined.chapters['half-turn'].overrides['radial-proofbook'].duration,860)
  assert.equal(combined.chapters['half-turn-air'].props.paper,'#ffaaff')
  assert(!read(join(complete.folder,complete.preview)).includes("from './index.mjs'"))
  assert(read(join(complete.folder,complete.react)).includes('export function Chapter'))
  assert(read(join(complete.folder,'index.d.mts')).includes("'half-turn-register':"))
  const replay=JSON.parse(run(['--take','half-turn-air','--series','--preset',settings,'--to','replay','--json']))
  assert.deepEqual(JSON.parse(read(join(replay.folder,replay.settings))),combined)
  run(['--take','radial-proofbook','--series','--to','parts-only'],false)
  assert(!existsSync(join(scratch,'parts-only')))
  run(['--take','half-turn','--preset',settings,'--to','wrong-kind'],false)
  assert(!existsSync(join(scratch,'wrong-kind')))
  // A subset is a real export. Only its dependencies and the supplied works
  // should ship. Reopening its settings must preserve the order and credits.
  const selection=['half-turn','half-turn-postcard']
  const choices={brand:'Half Turn',works:[
    {id:'water',image:'@prints/2',title:'At sea',credit:'Photograph by A. Lee',format:'20 × 32 cm'},
    {id:'sound',image:'@prints/9',title:'Stage left',alt:'A snare drum'}
  ]}
  const album=join(scratch,'album.json')
  writeFileSync(album,JSON.stringify(choices))
  const subset=JSON.parse(run(['--take','half-turn','--chapters',selection.join(','),'--preset',album,'--to','two','--json']))
  assert.deepEqual(subset.chapters,selection)
  assert.equal(subset.images,2)
  assert.deepEqual(subset.parts,['radial-proofbook','four-way-broadside'])
  assert(!existsSync(join(subset.folder,'half-turn-air.mjs')))
  assert(!existsSync(join(subset.folder,'spot-pull.mjs')))
  assert.equal(readdirSync(join(subset.folder,'media')).length,2)
  const twoFile=join(subset.folder,subset.settings)
  const small=JSON.parse(read(twoFile))
  assert.deepEqual(small.order,selection)
  for(const id of selection){
    const p=small.chapters[id].props
    assert.deepEqual(p.titles,['At sea','Stage left'])
    assert.deepEqual(p.workIds,['water','sound'])
    assert.deepEqual(p.credits,['Photograph by A. Lee',''])
    assert.deepEqual(p.formats,['20 × 32 cm',''])
  }
  const savedPair=JSON.parse(run(['--take','half-turn','--series','--preset',twoFile,'--to','two-again','--json']))
  assert.deepEqual(JSON.parse(read(join(savedPair.folder,savedPair.settings))),small)
  for(const choose of ['half-turn','half-turn,half-turn','half-turn,other','half-turn-air,half-turn-postcard']){
    run(['--take','half-turn','--chapters',choose,'--to','not-a-sequence'],false)
    assert(!existsSync(join(scratch,'not-a-sequence')))
  }
  for(const wrong of [
    {id:'half-turn',props:{titlee:'Typo'}},
    {id:'half-turn',props:{images:['https://example.invalid/test.png']}},
    {id:'half-turn',overrides:{'radial-proofbook':{duration:-1}}},
    {id:'half-turn',overrides:{unknown:{}}},
    {...choices,works:[choices.works[0],choices.works[0]]},
    {...choices,works:[{...choices.works[0],focusY:1.04}]}
  ]){
    writeFileSync(album,JSON.stringify(wrong))
    run(['--take','half-turn','--series','--preset',album,'--to','bad-preset'],false)
    assert(!existsSync(join(scratch,'bad-preset')))
  }
  const second=JSON.parse(run(['--take','sprout-spectrum','--json']))
  assert(read(join(second.folder,'Design.tsx')).includes('slot="to"'))
  assert(!read(join(second.folder,'Design.tsx')).includes('\\n  to:'))
  const third=JSON.parse(run(['--take','folio-concertina','--json']))
  assert.equal(third.images,0)
  assert(!existsSync(join(third.folder,'media')))
  for(const folder of [target,second.folder,third.folder]){
    const css=join(folder,'fonts.css')
    if(existsSync(css))for(const [,font] of read(css).matchAll(/url\(["']?(?:\.\/)?([^"')]+\.woff2)/g)){
      assert(statSync(join(folder,font)).size>0)
      assert(statSync(join(folder,dirname(font),'OFL.txt')).size>0)
    }
  }
}finally{rmSync(scratch,{recursive:true,force:true})}

const server=await openGallery(base)
const url='http://127.0.0.1:'+server.address().port
try{
  const catalog=await fetch(url+'/catalog.json')
  assert.equal((await catalog.json()).items.length,items.length)
  assert.equal((await fetch(url+'/')).status,200)
  assert.equal((await fetch(url+'/scripts/designs.mjs')).status,404)
  assert.equal((await fetch(url+'/catalog.json',{method:'POST'})).status,405)
  assert.equal((await fetch(url+'/'+named.get('radial-proofbook').url)).status,200)
  assert.equal((await fetch(url+'/'+named.get('half-turn').still)).status,200)
}finally{server.closeAllConnections();server.close()}
console.log('Catalog, artwork, discovery, four kinds, typed extraction and gallery OK')

// Test the specific briefs that can trigger workbook recommendations.
{
  // ID, material, minimum views, English, German, and a related goal to leave alone.
  const examples={
    layout:[
      ['offshoot-print-fair','work',3,'Open the print fair poster into the workshop schedule','Das Programm der Druckmesse aufklappen','Read the print fair venue address'],
      ['parallel-play','photo',4,'Pair photos for a magazine spread','Bilder für eine Doppelseite kombinieren','Crop the photos for the cover'],
      ['doppel-sun','photo',2,'Compare two pairs of sunglasses','Zwei Sonnenbrillen vergleichen','Compare the price of sunglasses'],
      ['kino-mira-matinees','film',4,'Browse short films and open the programme notes','Kurzfilme durchblättern und das Programmheft öffnen','List short films by director'],
      ['afterpaint-tearoff','work',3,'Copy CSS colours from the paintings','CSS Farben aus Gemälden kopieren','Read the captions of the paintings'],
      ['slow-flora','photo',3,'Follow the fragrance notes over time','Die Duftnoten im Parfum vergleichen','Read the ingredients of a perfume'],
      ['gauge-proof','type',0,'Compare glyphs at different font weights','Schriftschnitte der Buchstaben vergleichen','Change the size of the letters'],
      ['billet-doux','type',0,'Press initials into sealing wax','Initialen in Siegelwachs prägen','Write the initials next to a name'],
      ['ninewind-four-letters','type',0,'Spell a name with signal flags','Worte mit Signalflaggen buchstabieren','Read the history of signal flags'],
      ['hinge-fold-nine','ui',1,'Play a beat on the drum machine','Einen Takt auf dem Drumcomputer spielen','Compare drum machine prices'],
      ['sea-of-questions','photo',3,'Surround a question with small photos','Eine Frage mit Fotos umgeben','Answer questions about photo licensing'],
      ['half-turn','work',4,'Browse posters in a 3D carousel','Plakate im Karussell drehen','Browse the newest posters'],
      ['fold-paris','photo',1,'Unfold the facade at the street corner','Die Fassade an der Ecke aufklappen','Read about the building materials']
    ],
    transition:[
      ['deckle-break','work',2,'Tear the paper to reveal the next print','Das Papier aufreißen und das nächste Bild freilegen','Review a paper about print rights'],
      ['vellum-dogear','photo',2,'Reveal the next photo with a page curl','Übergang mit einem Eselsohr','Photograph the corner of the page'],
      ['risograph-drift','work',2,'Switch between prints with a risograph effect','Bildwechsel mit Farbversatz','Inspect the risograph print'],
      ['camellia-sails','film',2,'Use a fabric fan wipe between scenes','Szenenwechsel mit einem Seidenfächer','Choose a fabric fan for the scene'],
      ['correspondence-fold','ui',2,'Reveal the reply in a folded envelope','Beim Wechsel den Briefumschlag falten','Open the inbox and read a reply'],
      ['sprocket-advance','film',2,'Advance the filmstrip by one frame to reveal the next shot','Zum Bildwechsel den Filmstreifen weiterziehen','Scan the filmstrip at full size'],
      ['negative-carrier','photo',2,'Zoom through a film negative to reveal the next scene','Für den Übergang in das Filmnegativ hineinzoomen','Compare an original negative with its print'],
      ['gallery-elbow','work',2,'Turn the corner between gallery walls for the transition','Beim Bildwechsel um die Galerieecke drehen','Measure the distance between gallery walls'],
      ['night-mail-express','film',2,'Reveal the next city through a passing train','Szenenwechsel mit einem Nachtzug','Read the timetable of a night train'],
      ['sprout-spectrum','photo',2,'Reveal both views through concentric rings','Übergang mit bunten Kreisen','Compare two engagement rings'],
      ['foliage-register','ui',2,'Switch views through nested frames','Übergang mit gestapelten Rechtecken','Change a video frame']
    ],
    component:[
      ['rouge-repertoire','type',0,'Loop through the studio menu','Ein endloses Menü für die Galerie','Choose from the main menu'],
      ['ruler-index','type',0,'Open the vertical menu','Kapitel im Verzeichnis am Lineal auswählen','Open the menu list'],
      ['initial-offset','data',1,'Find contributors by first letter of surname','Mitwirkende nach Anfangsbuchstaben filtern','List contributors in order of appearance'],
      ['vault-contact','photo',6,'Explore a photo archive on a curved wall','Das Fotoarchiv als gebogene Bilderwand erkunden','View the latest photography archive'],
      ['rising-reel','photo',4,'Arrange a portrait portfolio on a rising helix','Fotos in einer aufsteigenden Spirale drehen','Show the latest portraits'],
      ['radial-proofbook','work',4,'Lift one print out of the ring to inspect it','Drucke aus dem Karussell herausziehen','Inspect the latest print'],
      ['column-bloom','photo',1,'Refit the headline as the column width changes','Die Überschrift an die Spaltenbreite anpassen','Read the travel column headline'],
      ['longest-day-june','work',3,'Layer a headline behind photographs','Schrift hinter den Fotos platzieren','Put the headline next to the photos'],
      ['concertina-folio','work',3,'Fold pictures into a concertina','Bilder als Leporello falten','List the pages in order'],
      ['paper-updraft','photo',3,'Send a trail of cards from the pointer','Plakate durch die Luft fliegen lassen','Sort the photo cards by date'],
      ['proof-table','work',4,'Lay the covers on a tilted grid','Alle Plakate im Raster anordnen','Browse our portfolio projects'],
      ['gyre-of-posters','photo',3,'Arrange the photos around a cylinder','Bilder im Kreis als 3D Galerie','Browse the family photos'],
      ['summer-drift','photo',3,'Scatter family photos across the field','Die Bilder frei schweben lassen','Share the family pictures'],
      ['dew-tally','data',1,'Count a fraction in filled dots','Anteil mit Punkten im Kreis darstellen','Count the total number of visitors'],
      ['parallax-print','work',2,'Interlace two photos as a lenticular print','Zwei Bilder als Wackelbild verschachteln','Compare two photos side by side'],
      ['crown-glass','photo',1,'Move a glass sphere over the photo to invert it','Eine Glaskugel über das Foto rollen','Move the photo up'],
      ['eventail-soie','work',1,'Print a portrait across a folding fan','Ein Porträt auf einem Handfächer entfalten','Print a portrait on a postcard'],
      ['soundings','photo',1,'Drag the waterline in a landscape photograph','Die Wasserlinie im Bild verschieben','Read today’s tide times'],
      ['ligne-optique','photo',1,'Try on glasses in a portrait','Brillen im Gesicht anprobieren','Count the people wearing glasses'],
      ['rostrum-pass','photo',1,'Plot a camera path through a still','Eine Kamerafahrt im Standbild planen','Read the original camera settings'],
      ['notes-from-the-swell','work',3,'Link each line to a photo and field note','Jede Zeile mit Foto und Randnotiz verbinden','Edit the field notes'],
      ['line-mend','ui',1,'Preview the proposed edit in context','Den Korrekturvorschlag im Kontext übernehmen','Edit a line of text'],
      ['phrase-splice','film',1,'Cut words from the transcript and audio together','Wörter aus Transkript und Tonspur ausschneiden','Read the transcript of a recording'],
      ['calendar-seam','data',1,'Find a shared slot in both calendars','Einen gemeinsamen Termin in zwei Kalendern finden','Find a free slot in my calendar'],
      ['signal-palette','ui',1,'Adjust the foreground colour to meet a contrast ratio','Die Farbe an den Zielkontrast anpassen','Pick a colour for the banner'],
      ['carriage-party','ui',1,'Find seats together on the train','Sitzplätze im Zug nebeneinander suchen','Compare prices on the train seating chart'],
      ['sliding-plan','model',1,'Slide a partition between rooms on the floor plan','Im Grundriss die Trennwand verschieben','Inspect the floor plan'],
      ['coiling-riser','model',1,'Wind a spiral staircase to change the landing angle','Die Wendeltreppe bis zum Podest drehen','Count the steps in the spiral staircase'],
      ['chapel-oculus','model',1,'Adjust the skylight to move the patch of sunlight','Das Oberlicht für den Lichtfleck verstellen','Locate the skylight in the chapel']
    ],
    text:[
      ['dawn-acrostic','type',0,'Collect the first letters of each line of a poem','Die Anfangsbuchstaben im Gedicht zusammenziehen','Read the poem line by line'],
      ['memory-in-parentheses','type',0,'Expand an aside in parentheses','Den Klammerzusatz aufklappen','Insert missing parentheses'],
      ['pencil-ovation','type',0,'Circle a pull quote with a pencil','Ein Zitat mit Bleistift einkreisen','Write a name in pencil'],
      ['ferrite-type','type',0,'Set letters in iron filings','Buchstaben aus Eisenspänen formen','Read about iron filings'],
      ['raster-torque','type',0,'Twist a dot matrix into a title','Das Punktraster zur Überschrift drehen','Set a title in a serif face'],
      ['silk-basting','type',0,'Weave silk thread through a wordmark','Einen Seidenfaden durch den Schriftzug ziehen','Read the text of the latest comment thread'],
      ['die-strike','type',0,'Emboss the wordmark in paper','Die Wortmarke prägen','Adjust the wordmark spacing'],
      ['weight-piston','type',0,'Send a compression wave through the title','Eine Druckwelle durch den Titel schicken','Center the title'],
      ['brass-flipdots','type',0,'Set the headline on a flip-dot display','Den Text mit Klappscheiben anzeigen','Open the display settings'],
      ['reed-projection','type',0,'Project the title through reeded glass','Den Titel durch Riffelglas werfen','Change the glass finish'],
      ['folio-concertina','type',0,'Unfold a concertina headline','Die Schrift wie ein Leporello falten','Edit the heading'],
      ['optic-cylinder','type',0,'Move a lens over the headline','Die Lupe über die Überschrift schieben','Read about lens compatibility']
    ]
  }

  const checked=new Set()
  function suggest(parts,motion='normal',kind='site'){
    return recommendDesigns({kind,motion,parts})
  }
  function row(goal,source,views){
    return {role:'feature',goal,source,views}
  }
  // Keep the explicit gallery brief from SKILL.md pointed at a wall, not a tilted sheet.
  for(const goal of ['Pan a curved wall of prints','Eine gebogene Plakatwand mit Plakaten erkunden']) {
    assert.equal(suggest([{role:'gallery',goal,source:'photo',views:8}])[0]?.id,'vault-contact',goal)
  }
  for(const [kind,cases] of Object.entries(examples))for(const [id,source,views,en,de,near] of cases){
    assert(!checked.has(id),'Duplicate fixture '+id)
    checked.add(id)
    const item=named.get(id)
    assert.equal(item?.kind,kind,id)
    if(kind==='layout')assert(item.brand&&item.parts?.length,id)
    for(const goal of [en,de]){
      const part=row(goal,source,views)
      const hints=suggest([part])
      assert.equal(hints.length,1,goal)
      const [hint]=hints
      assert.equal(hint.id,id,goal)
      assert.equal(hint.kind,kind,goal)
      assert.equal(hint.index,0,goal)
      assert.equal(hint.use,item.use,goal)
      assert.deepEqual(hint.parts,item.parts??[],goal)
      for(const key of hint.parts)assert(named.has(key),key)
      const parent=items.find(m=>m.kind==='layout'&&m.parts.includes(id))
      if(parent)assert(named.get(hint.layout)?.parts.includes(id),goal)
      else assert.equal(hint.layout,undefined,goal)
      for(const motion of ['still','calm','reduced'])assert.deepEqual(suggest([part],motion),[],goal)
      assert.deepEqual(suggest([part],'showcase','dashboard'),[],goal)
      for(const prefix of ['Avoid ','Kein ','Ohne ','Don’t '])assert.deepEqual(suggest([{...part,goal:prefix+goal}]),[],goal)
      const wrong=source==='model'?'film':'model'
      assert.deepEqual(suggest([row(goal,wrong,Math.max(1,views))]),[],goal)
      assert.deepEqual(suggest([row(goal,source,views?views-1:1)]),[],goal)
    }
    assert.deepEqual(suggest([row(near,source,views)]),[],near)
  }

  const spin=row('Rotate the posters in a carousel','work',4)
  const menu=row('Loop through the studio menu','type',0)
  const press=row('Emboss the wordmark','type',0)
  const project=[spin,spin,menu,press]
  assert.deepEqual(suggest(project).map(h=>h.id),['half-turn'])
  assert.deepEqual(suggest(project,'showcase').map(h=>[h.id,h.index]),[['half-turn',0],['rouge-repertoire',2]])
  for(const skipped of [{role:'help'},{role:'faq'},{faq:true},{role:'end'},{views:undefined}]){
    assert.deepEqual(suggest([{...spin,...skipped},menu]).map(h=>h.index),[1])
  }
  assert.equal(suggest([{...press,role:'end',finish:true}])[0]?.id,'die-strike')
  for(const part of [
    row('Browse the list of supported integrations','type',0),
    row('Wähle eine Rubrik aus der Liste','type',0),
    row('Show an interactive photo gallery','photo',12),
    row('Aim for an elegant animated title','type',0),
    row('Make the app feel more dynamic','ui',4),
    row('Two photos side by side','photo',2),
    row('Build a spiral photo carousel','photo',3),
    row('Browse a curved photo wall as a gallery','photo',4),
    row('Try two sunglasses in the photo carousel','photo',1),
    row('Transition between nested frames','ui',1),
    row('Show the cover photo of a wedding ring','photo',6),
    row('List photos of the spiral staircase','photo',6),
    row('Change the price of these rings','photo',3),
    row('Apply suggested changes to the price','ui',1),
    row('Use a static poster carousel','work',8),
    row('Posterkarussell mit reduzierter Bewegung','photo',8),
    row('Avoid a folding headline','type',0),
    row('Die Fotos nicht im Kreis anordnen','photo',12)
  ])assert.deepEqual(suggest([part]),[],part.goal)
  console.log(checked.size+' workbook hints verified in English and German')
}
