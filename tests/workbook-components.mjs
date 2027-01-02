// node tests/workbook-components.mjs
// Check application behavior contracts and prevent retired export paths from returning.
import assert from 'node:assert/strict'
import { mkdtempSync, readFileSync, readdirSync, rmSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { bindings, identify, recommend } from '../skills/taste-skill/assets/workbook/bindings.mjs'

const items=bindings()
const ids=items.map(x=>x.name).sort()
assert.equal(ids.length,63)
assert.equal(new Set(ids).size,ids.length)
for(const id of ids){
  const stem=identify(id)
  const folder=new URL('../skills/taste-skill/assets/workbook/'+id+'/',import.meta.url)
  assert(!readdirSync(folder).some(file=>/^(demo\.html|thumb\.webp)$/.test(file)))
  assert.doesNotMatch(readFileSync(new URL('README.md',folder),'utf8'),/demo\.html|thumb\.webp|--component |--scene /)
  const types=readFileSync(new URL('../skills/taste-skill/assets/workbook/'+id+'/'+stem+'.d.mts',import.meta.url),'utf8')
  assert.match(types,/export (?:declare )?function (?:mount|disclosures)\b/,id)
  assert.doesNotMatch(types.replace(/\/\*[\s\S]*?\*\//g,''),/\bany\b|\bfrom ['"]\.\./,id)
}
for(const name of ['..','../press','subtitle/foo','unknown','constructor','prototype','__proto__','',null]){
  assert.throws(()=>identify(name))
}
const sample={
  locations:'Inspect a depot map',
  timesheet:'Enter weekly project hours',
  monitor:'Monitor API latency and server errors over time',
  pipeline:'Move a deal through the sales pipeline',
  breakdown:'Explain the sales change across the previous four weeks',
  worksheet:'Paste inventory counts by location',
  capacity:'Reschedule shared resources',
  inbox:'Draft a reply to a support thread',
  queue:'Reassign the selected deliveries',
  proofing:'Annotate packaging revisions',
  cohort:'Compare retention across episodes',
  sorting:'Sort the table while keeping the selected row',
  runbook:'Retry a failed job in the pipeline',
  palette:'Format this paragraph through the command palette',
  passage:'Save the selected passage with a reading note',
  interval:'Zoom in on a specific date in the chart',
  lens:'Inspect one artwork with a loupe',
  specimenbook:'Page through the books on the shelf',
  fieldwork:'Regroup observations by habitat',
  weave:'Personalise a poster with your own words',
  spread:'Choose three bars for a gift box',
  handoff:'Startnummer für den Lauf wählen',
  procession:'Choose festival gigs for my night',
  register:'Inspect a woven fabric up close',
  cutlist:'Trim three typographic clips',
  thread:'Reply to a comment on a passage',
  redact:'Redact private names in a document',
  context:'Choose the files that fit in the context budget',
  difference:'Compare layout changes between revisions',
  retry:'Retry saving the remaining failed rows',
  branches:'Compare two implementations of a function',
  budget:'Estimate the monthly bill for 500 requests',
  seating:'Choose concert seats in a theatre',
  timetable:'Check the transfer when my train leaves',
  reserve:'Drei Nächte im Hotel buchen',
  replay:'Jump to a failed request in a session recording',
  atlas:'Wo finde ich dieses Sternbild?',
  hinge:'Durchgangsbreite der Faltwand anpassen',
  sync:'Synchronize two live previews',
  reframe:'Switch between desktop and phone',
  measure:'Change the grid gap',
  revision:'Apply the proposed edit',
  subtitle:'Untertitel in der Szene bearbeiten',
  records:'Extract three fields from receipts',
  excerpt:'Compare two claims with conflicting sources',
  evidence:'Open a citation in the report',
  waterfall:'Compare the latency of parallel requests',
  compare:'Inspect two scans with the loupe',
  cutout:'Bend the headline over the cutout',
  specimen:'Enter your own text in the typeface',
  imprint:'Wortmarke mit dem Menü verbinden',
  signet:'Let the logo animate on focus',
  basket:'Edit quantities in the shopping bag and verify the subtotal',
  stock:'Check which sizes are still available in this fabric',
  press:'Zwei Druckfarben mischen',
  edition:'Choose inks before adding to cart',
  merge:'Combine alternate routes',
  isolate:'Explore the anatomy of a leaf',
  calendar:'Save a screening to the calendar',
  programme:'Choose a concert from the programme',
  route:'Return to a chapter from the index',
  folio:'Open project details from the portfolio'
}
const actions=(goals,motion='normal',role='feature')=>
  recommend({motion,parts:goals.map(goal=>({goal,role}))}).map(t=>t.name)
assert.deepEqual(Object.keys(sample).sort(),ids.filter(s=>s!=='disclose'))
for(const [id,title] of Object.entries(sample)) {
  assert.deepEqual(actions([title]),[id],title)
  assert.deepEqual(actions(['Avoid this action '+title]),[],title)
  assert.deepEqual(actions([title],'still'),[])
  assert.deepEqual(actions([title],'normal','end'),[])
}
for(const goal of [
  'Check out the book catalogue', 'Price a volume order', 'Book tickets for a concert tonight',
  'Price seats at the theatre', 'Check the field observations for the lake',
  'Use personal lettering for a festival sign', 'Pick the two versions of an invoice', 'Price the first volume of the book',
  'Open a popover', 'Choose gift cards', 'Select a book title', 'Buy a poster',
  'Pick a shipping box', 'Filter data', 'Magnify text on screen',
  'Choose a festival ticket', 'Comment on this version of the code',
  'Pick a size for the trousers', 'Edit the chart title', 'Compare layout options',
  'Show the price of an API request','Compare external links','Choose quick links',
  'Which ink cartridge is compatible?', 'Test whether this phone runs the app',
  'Select an item located between chapters', 'Undo one preview without changing the others',
  'View resources','Browse the food index','Compare pink paper with green paper',
  "Don't animate the logo on hover", 'Skip the font preview', 'Das Wort bitte nicht auf eine Grundlinie biegen',
  'Logo ohne Animation','Try an example','Show the forecast and open the FAQ'
])assert.deepEqual(actions([goal]),[],goal)

assert.deepEqual(actions(['See a valid length of stay before asking for a quote']),[])
assert.deepEqual(actions(['Reserve a hotel room for three nights']),['reserve'])
assert.deepEqual(actions(['Estimate monthly volume pricing']),['budget'])
for(const data of [
  ['Preview the screen at different sizes','reframe'],
  ['Compare a website at three sizes','reframe'],
  ['Preview individual edits at three sizes in Design Mode','reframe'],
  ['Vorschau für verschiedene Bildschirmgrößen','reframe'],
  ['Estimate monthly costs for API calls','budget'],
  ['Show how many additional blocks of API usage are billed', 'budget'],
  ['Check the monthly billable usage', 'budget'],
  ['Pick a screening and add it to my calendar','calendar'],
  ['Vorstellung in den Kalender übernehmen','calendar'],
  ['Einen Termin als ICS herunterladen','calendar'],
  ['Open a sample lineup of artists','programme'],
  ['Open the concert details','programme'],
  ['Browse the festival lineup','programme'],
  ['Einen Film aus dem Programm auswählen','programme'],
  ['Recompose the poster with new lettering','weave'],
  ['Find the smallest hidden details in the chosen poster','lens'],
  ['Follow the lettering of a poster into the fibres of the paper, then return to the whole sheet.','lens'],
  ['Reject changes to the report','revision'],
  ['Review the proposed edits before applying them','revision'],
  ['Apply only the booking fix','revision'],
  ['Check each extracted field against its invoice','records'],
  ['Inspect a JSON record','records'],
  ['The review cites the deciding entry and gives wording the evidence supports.','evidence'],
  ['Eine Quelle öffnen und die Aussage prüfen','evidence']
])assert.deepEqual(actions([data[0]]),[data[1]],data[0])
for(const goal of [
  'Find a changed location in two editions of the same exhibition programme',
  'When a wide stage view shows more of the concert than a portrait',
  'See the artist at the beginning of a short film',
  'Inspect the lettering of the artist’s poster',
  'Compare the poster title. Change the tour time.',
  'Find the free programming tool',
  'See the lettering of a poster in a new edition',
  'Recognize a poster title in the designer’s portfolio',
  'See where the artist was born',
  'Wähle die Konzertfotografie aus',
  'Check the title of a film in a poster',
  'Try a pull request about a zero price',
  'Open a merge request about plan prices',
  'Preview a proposed edit to the report',
  'Review image credits',
  'Check authorship and source details for these sample images',
  'Check photo sources and credits',
  'Open the source for this photograph',
  'Prüfe Bildquelle und Urheber',
  'Change the frame to isolate the light. The subject follows into the application review.',
  'Change the subject and review the application',
  'See wording from the review',
  'Check the approach of this field school against existing camera skills',
  'Pick a record from the shop',
  'Check which fields are open for sports',
  'Open the source code',
  'Check the open source license',
  'Show the data source',
  'Check the source of the condition in the editor',
  'Find the source of the broken build',
  'Compare three sizes of canvas print',
  'Add a bookmark. Show the calendar',
  'Show calendar with a download button',
  'Download a concert poster. See next month’s calendar',
  'Save a price increase to the calendar'
])assert.deepEqual(actions([goal]),[],goal)
assert.deepEqual(actions(['Toggle both ink plates']),['press'])
assert.deepEqual(actions(['See which paragraph is cited and check the original sentence']),['evidence'])
assert.deepEqual(actions(['Try two live previews and keep the code from one']),['branches'])
assert.deepEqual(actions(['Open a quote from the article']),['evidence'])
assert.deepEqual(actions([sample.signet,sample.signet,sample.records]),['signet','records'])
for(const [motion,n] of Object.entries({still:0,calm:1,normal:2,showcase:3}))
  assert.equal(actions(Object.values(sample),motion).length,n)
const temp=mkdtempSync(join(process.env.TASTE_SKILL_TMP||tmpdir(),'book-parts-'))
const cli=fileURLToPath(new URL('../skills/taste-skill/scripts/workbook.mjs',import.meta.url))
const run=(args,success=true)=>{
  const p=spawnSync(process.execPath,[cli,...args],{cwd:temp,windowsHide:true,encoding:'utf8',timeout:120000})
  if(p.error)throw p.error
  assert.equal(p.status,success?0:1,p.stderr||p.stdout?.slice(0,200))
  return p.stdout.trim()
}
try {
  assert.doesNotMatch(run(['--help']),/--components?\b/)
  for(const args of [['--components'],['--component','../press'],['--component','press'],['--component','press','--json']])
    run(args,false)
  assert.deepEqual(readdirSync(temp),[])
} finally {rmSync(temp,{recursive:true,force:true})}
console.log('Application bindings and CLI isolation OK')
