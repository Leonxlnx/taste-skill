// node tests/workbook-components.mjs
// A library item has to exist as code, run independently of a project
// and stay out of an unrelated project. Browser checks live separately.
import assert from 'node:assert/strict'
import { mkdtempSync, readFileSync, readdirSync, rmSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { components, identify, recommend } from '../skills/taste-skill/assets/workbook/components.mjs'
import { liveExamples, standalone } from '../skills/taste-skill/assets/workbook/examples.mjs'

const items=components()
const ids=items.map(x=>x.name).sort()
assert.equal(ids.length,50)
assert.equal(new Set(ids).size,ids.length)
const examples=liveExamples()
assert.deepEqual(examples.map(x=>x.id).sort(),ids)
for(const {id,html,photo}of examples){
  assert.match(photo,/^data:image\/webp;base64,UklGR/)
  assert.match(html,/default-src 'none'/,id)
  assert.match(html,/form-action 'none'/,id)
  assert.doesNotMatch(html,/<script[^>]+src=|<link[^>]+rel=["']?stylesheet|import\s*\{\s*(mount|disclosures)/i,id)
  const stem=identify(id)
  const types=readFileSync(new URL('../skills/taste-skill/assets/workbook/'+id+'/'+stem+'.d.mts',import.meta.url),'utf8')
  assert.match(types,/export (?:declare )?function (?:mount|disclosures)\b/,id)
  assert.doesNotMatch(types.replace(/\/\*[\s\S]*?\*\//g,''),/\bany\b|\bfrom ['"]\.\./,id)
  assert.equal(standalone(id),html)
  assert.match(html,/<style>[\s\S]+?<\/style>/)
}
for(const name of ['..','../press','subtitle/foo','unknown','constructor','prototype','__proto__','',null]){
  assert.throws(()=>identify(name))
  assert.throws(()=>standalone(name))
}
const sample={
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
  stock:'Check which sizes are still available in this fabric',
  press:'Zwei Druckfarben mischen',
  edition:'Choose inks before adding to cart',
  merge:'Combine alternate routes',
  isolate:'Explore the anatomy of a leaf',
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
  assert.equal(run(['--components']).split('\n').length,items.length)
  run(['--component','../press'],false)
  run(['--component','unknown'],false)
  run(['--component','press','--json'],false)
  assert.deepEqual(readdirSync(temp),[])
  const demo=run(['--component','press'])
  assert.equal(demo,'.taste-skill/press/demo.html')
  assert.equal(readFileSync(join(temp,demo),'utf8'),standalone('press'))
  assert.deepEqual(readdirSync(join(temp,'.taste-skill','press')).sort(),['README.md','demo.html','press.css','press.d.mts','press.mjs'])
  assert.equal(run(['--component','press']),'.taste-skill/press-2/demo.html')
  assert.equal(run(['--component','budget']),'.taste-skill/budget/demo.html')
  const folder=join(temp,'.taste-skill','budget')
  assert.deepEqual(readdirSync(folder).sort(),['README.md','budget.css','budget.d.mts','budget.mjs','demo.html'])
  const types=new URL('../skills/taste-skill/assets/workbook/budget/budget.d.mts',import.meta.url)
  assert.equal(readFileSync(join(folder,'budget.d.mts'),'utf8'),readFileSync(types,'utf8'))
  assert.equal(readFileSync(join(folder,'demo.html'),'utf8'),standalone('budget'))
} finally {rmSync(temp,{recursive:true,force:true})}
console.log('Workbook components, offline exports, isolation, recommendation limits and opt-outs OK')
