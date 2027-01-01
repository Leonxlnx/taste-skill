// node tests/workbook.mjs
// Test material, not just the number of records. A successful draw must
// stay useful when given different input material or run on another site.
import assert from 'node:assert/strict'
import { readFileSync, mkdtempSync, lstatSync, writeFileSync, readdirSync, rmSync, symlinkSync, mkdirSync } from 'node:fs'
import { resolve, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { tmpdir } from 'node:os'
import { spawnSync } from 'node:child_process'
import { readBrief } from '../skills/taste-skill/assets/workbook/brief.mjs'
import { catalog } from '../skills/taste-skill/assets/workbook/catalog.mjs'
import { plan } from '../skills/taste-skill/assets/workbook/plan.mjs'
import { trace } from '../skills/taste-skill/assets/workbook/record.mjs'
import { intent, needs } from '../skills/taste-skill/assets/workbook/intent.mjs'
import { blueprint } from '../skills/taste-skill/assets/workbook/guide.mjs'
import { sampleColors, parchment } from '../skills/taste-skill/assets/workbook/surface.mjs'
import { paintTools } from '../skills/taste-skill/scripts/lib/paint-engine.mjs'
import { part, opposing } from '../skills/taste-skill/assets/workbook/grid.mjs'

const task={
  reader:'Developers working on local projects',
  offer:'A desktop editor for coding agents',
  proof:'Apply one edit in a running local preview and compare two agents on the same project',
  action:'Get the beta for Mac or Windows',
  media:'ui',views:3,motion:'showcase',
  title:'Review edits before you merge',
  sections:[['feature','What will change when I apply one edit?'],['process','Review a mobile build'],
    ['workspace','Inspect parallel diffs in two files'],['proof','See which agent made the edit'],
    ['action','Choose my provider'],['pricing','What does it cost to use my own plans?'],
    ['faq','Which installer do I need?']]
}
const input=(base={})=>readBrief('software',{...task,...base})
const data=input()
assert.equal(data.parts.length,9)
for(const invalid of [{proof:''},{foo:1},{views:0},{media:'type'},{media:'something'},{media:'type',views:-1},
  {colors:{paper:'var(--bad)'}},{offer:'a\u0000x'},{offer:'x'.repeat(361)},{brand:'red'},{voice:42},
  {sections:[['feature','']]},{sections:[['help','Use','type',1]]},{sections:[['nothing','Use']]},
  {sections:Array(25).fill(['feature','Use'])},{sections:2},{sections:['just text']}])assert.throws(()=>input(invalid))
assert.throws(()=>readBrief('hero',task))
assert.throws(()=>plan(data,{seed:1.5}))
const all=Object.values(catalog().motion).flat()
const rules=needs()
assert.deepEqual(Object.keys(rules).sort(),all.map(a=>a.id).sort())
let probes=0
for(const [id,groups]of Object.entries(rules)){
  assert(groups.length>=1&&groups.length<=3,id)
  for(const g of groups){
    assert(new Set(g).size===g.length&&g.length>=2&&g.length<=9,id)
    for(const word of g)assert(/^[\p{L}\d]+(?: [\p{L}\d]+)*$/u.test(word)&&word===word.normalize('NFC').toLowerCase(),id)
  }
  const sample=groups.map(g=>g[0]).join(' / ')
  const mention=proof=>id==='show-faq-minus'
    ?intent(input({sections:[[proof===sample?'faq':'help',proof]]}),1)(id)
    :intent(input({proof}),0)(id)
  assert(mention(sample),id)
  assert(!mention('Use our software to take notes.'),id)
  assert(!mention('Install the desktop application on two computers.'),id)
  probes+=3
}
assert(intent(input({proof:'Das Zeichen mit dem Fuchs im Logo'}),0)('mark-fox-listens'))
assert(!intent(input({proof:'Install Firefox. Replace the logo.'}),0)('mark-fox-listens'))
assert(intent(input({proof:'Accept changes with tracked changes.'}),0)('pass-revision-spine'))
// Demonstrations belong to the action that needs them, including
// ordinary briefs with a scrub gesture or an even-numbered section.
{
  const situations=[
    ['pass-revision-spine','Accept changes with tracked changes','ui'],
    ['pass-aisle-stub','Move a seat from the seat map onto the ticket stub','ui'],
    ['pass-loom-repeat','Inspect the weave repeat at production width','work'],
    ['pass-lens-field','Check a photo crop in the print preview','photo'],
    ['pass-loom-repeat','Das Webmuster auf der Stoffbreite ansehen','work']
  ]
  const scenes=pick=>pick.entries.flatMap((e,i)=>e.effects.filter(x=>x.id.startsWith('pass-')).map(x=>[i,x.id]))
  for(const [id,goal,source] of situations) {
    for(const motion of ['normal','showcase','calm','still'])for(const lead of [[],[['proof','Read the terms','type']]]) {
      const brief=input({motion,sections:[...lead,['feature',goal,source,1],['action','Get a quote']]})
      const pick=plan(brief,{seed:421})
      assert.deepEqual(scenes(pick),['calm','still'].includes(motion)?[]:[[lead.length+1,id]],goal)
      assert.deepEqual(scenes(plan(brief,{replay:pick.ticket})),scenes(pick))
    }
    const prohibited=input({motion:'showcase',sections:[['feature','Avoid '+goal],['feature',goal,'type'],
      ['help',goal,source],['pricing',goal,source],['action',goal,source],['end',goal,source]]})
    assert.deepEqual(scenes(plan(prohibited,{seed:916})),[])
    assert(!intent(readBrief('dashboard',{...task,motion:'showcase',proof:goal}),0)(id))
  }
  const action='Print the ticket stub',proof='Show the seat map'
  assert(!intent(input({proof,action}),0)('pass-aisle-stub'))
  assert(!intent(input({proof:proof+'. '+action}),0)('pass-aisle-stub'))
  const ticket=plan(input({proof:proof+' beside the ticket stub'}),{seed:55}).ticket
  assert(ticket.rows[0].effects.includes('pass-aisle-stub'))
  assert.throws(()=>plan(input({proof,action}),{replay:ticket}),/motion/)
}
// Goal sentences must describe one proposed interaction. Existing
// negative states may be demonstrated. Negating the operation disallows it.
{
  const side='show-comment-context', menu='mark-bakers-score'
  const test=(proof,motion='normal')=>input({proof,motion,sections:[]})
  const yes=proof=>intent(test(proof),0)
  assert(yes('Open the comment sidebar next to the quoted text.')(side))
  assert(yes('Öffne die Kommentarspalte neben dem zitierten Text.')(side))
  assert(yes('Let me skip one recurring appointment.')('link-skip-one-occurrence'))
  assert(yes('If the address lookup returns no results found, offer manual entry.')('respond-manual-entry'))
  assert(!yes('Never let me skip one recurring appointment.')('link-skip-one-occurrence'))
  assert(!yes('Show the quoted text. Open the comment sidebar.')(side))
  assert(!yes('Do not open the comment sidebar next to the quoted text.')(side))
  assert(!yes('The bakery logo should remain unchanged. No motion.')(menu))
  assert(!yes('Read the source and destination. Swap columns.')('respond-reverse-pair'))
  assert(!intent(input({proof:'Visit the bakery',action:'Get the logo'}),0)(menu))
  const workspace=(goal,motion='normal')=>input({motion,sections:[['workspace',goal,'ui',1]]})
  const choices=b=>plan(b,{seed:7}).entries[1].effects.map(e=>e.id)
  assert(choices(workspace('Open the comment sidebar next to the quoted text.')).includes(side))
  assert(!choices(workspace('A screenshot of the quoted text and open comment sidebar.')).includes(side))
  assert(!choices(workspace('Open the comment sidebar next to the quoted text.','calm')).includes(side))
  const proof='Show a progress ring during file upload.'
  const submit=motion=>input({motion,sections:[['action',proof,'ui',1]]})
  const ticket=plan(submit('showcase'),{seed:7}).ticket
  assert(ticket.rows[1].effects.includes('respond-transfer-ring'))
  for(const mode of ['calm','normal'])assert.throws(()=>plan(submit(mode),{replay:ticket}),/motion/)
}
// A form in the empty half of a hero is still a split. Flanking
// work and a full-width header above a real tool read differently.
for (const wide of ['hhhhcccc/ddddcccc','hhhhfff/ttttfff','iiilll/mmnlll','tthh','hhhhpppp'])
  assert(opposing({wide}),wide)
for (const wide of ['mmhhhhnn/mmppppnn','hhhhhhhh/dddccccc','mmmm/hhhh','i/d/c'])
  assert(!opposing({wide}),wide)
// A support detail is neither a page of questions nor an excuse for a toggle.
for(const goal of ['See a minimum stay before booking','Which installer?','Find the address',
  'Where does the API token go?','No FAQ','Listen to a short excerpt','Häufige Fragen weglassen']) {
  const ordinary=input({sections:[['help',goal]]})
  assert(!intent(ordinary,1)('show-faq-minus'))
  const printed=blueprint(ordinary,plan(ordinary,{seed:12}))
  assert(!printed.disclosures)
  assert(!printed.effects.some(v=>v.id==='show-faq-minus'))
  assert.match(printed.response,/Keep this visible/)
  assert.doesNotMatch(printed.response,/disclosure\.mjs/)
}
assert(!intent(input({proof:'Do not build an FAQ'}),0)('show-faq-minus'))
assert(blueprint(data,plan(data,{seed:12})).disclosures)
const concert=readBrief('place',{...task,media:'photo',views:4,
  sections:[['feature','Get to the venue'],['pricing','Compare prices'],['help','Ticket changes'],
    ['gallery','See the view from each seat'],['action','Pick a show'],['proof','See both rooms','photo',2]]})
assert.deepEqual(concert.parts.map(s=>s.views),[4,1,0,0,4,0,2,1])
for(const motion of ['normal','still','calm']){
  const venue=readBrief('place',{...task,motion,media:'film',views:4,
    proof:'A film season in Berlin. Browse the festival lineup.',
    sections:[['event','Pick a screening and add it to my calendar','data',4]]})
  const result=blueprint(venue,plan(venue,{seed:12}))
  assert.deepEqual(result.pieces.map(t=>[t.name,t.index]),[['calendar',1]])
  assert.match(result.response,/calendar\/README\.md/)
}
assert.deepEqual(data.parts.map(s=>s.views),[3,1,1,1,1,0,0,0,0])
// Sample a mostly monochrome product with a repeated control. Ignore
// near-white frames and preserve real colors a user explicitly supplied.
assert(parchment('#eeede2')&&parchment('#fdf2d5'))
assert(!parchment('#f6f7fc')&&!parchment('#ff6d08')&&!parchment('#ffffff'))
const screen=[{color:'#101010',share:.83,edge:.92,reach:1},
  {color:'#d2d2d2',share:.155,edge:.08,reach:.68},
  {color:'#2ec79b',share:.015,edge:0,reach:.48}]
const subject=sampleColors(screen,'software')
assert.equal(subject.colors.paper,'#101010')
assert.equal(subject.colors.accent,'#2ec79b')
assert(paintTools().contrast(subject.colors.ink,subject.colors.paper)>=11.7)
const bw=sampleColors(screen.slice(0,2),'software')
assert.equal(bw.colors.ink,bw.colors.accent)
const warm=sampleColors([{color:'#fdf2d5',share:1,edge:1,reach:1}],'place')
assert(!parchment(warm.colors.paper))
const poster=sampleColors([{color:'#004ff5',share:.62,edge:.35,reach:.9},
  {color:'#fafafa',share:.38,edge:.65,reach:.7}], 'site',true)
assert.equal(poster.basis.role,'shadow')
const project=input({colors:{paper:'#eeede2'}})
assert.match(blueprint(project,plan(project,{seed:399})).response,/light cream/)
const identity=input({brand:true,colors:{paper:'#eeede2'}})
assert.doesNotMatch(blueprint(identity,plan(identity,{seed:399})).response,/light cream/)
const recent=[],forms=new Set(),faces=new Set(),seen=[]
let pages=0
for(let seed=7;seed<23;seed++){
  const result=plan(data,{seed,recent}),head=result.entries[0]
  assert(!seen.slice(-4).includes(head.shape),'repeat opening '+head.shape)
  forms.add(head.shape)
  faces.add(result.type.title[0])
  seen.push(head.shape)
  assert.equal(result.entries.filter(row=>row.paired).length<=1,true)
  for(const [i,row] of result.entries.entries()){
    const views=[...row.order].filter(s=>'mnoqd'.includes(s)).length
    assert(views<=data.parts[i].views)
    if(i===0)assert(/[ih]/.test(row.order)&&!row.back&&views)
    if(i===1)assert(!row.order.includes('f'),'applying an edit does not need a form')
    if(row.role==='help')assert(row.order.includes('l')&&!views)
    if(row.role==='end')assert(!row.order.includes('f')&&/[ai]/.test(row.order))
    assert(!row.wide.split('/').some(r=>/[hi]/.test(r)&&r.includes('p')))
    for(const k of row.order)assert(part(row,k)>.17)
    assert.deepEqual(row.effects.map(v=>v.id),row.role==='help'?['show-faq-minus']:[])
  }
  recent.push(trace(result.entries,result.type))
  recent.splice(0,Math.max(0,recent.length-10))
  assert(!JSON.stringify(recent).includes('editor'))
  assert(!JSON.stringify(result.ticket).includes(task.reader))
  if(seed===7)assert.deepEqual(plan(data,{recent,replay:result.ticket}),result)
  pages++
}
assert(forms.size>=5&&faces.size>=4)
// Projecting a large catalog onto a single usable view should not
// produce a routine of statement above screenshot on every draw.
for(const views of [1,3]){
  const brief=input({views})
  const history=[],appearances=[]
  for(let seed=1;seed<25;seed++){
    const draft=plan(brief,{seed,recent:history})
    const first=draft.entries[0]
    assert(first.reading)
    assert.equal(first.reading,draft.ticket.rows[0].reading)
    assert.deepEqual(plan(brief,{replay:draft.ticket}),draft)
    assert([...first.order].filter(k=>'mnoqd'.includes(k)).length<=views)
    const result=blueprint(brief,draft)
    assert(result.html.includes('data-opening="'+first.reading+'"'))
    assert(result.css.includes('[data-opening="'+first.reading+'"]'))
    appearances.push(first.reading)
    history.push(trace(draft.entries,draft.type))
  }
  assert(new Set(appearances).size>=(views===1?3:5),appearances.join(' '))
  assert(appearances.filter(k=>k==='top').length<=8,appearances.join(' '))
}
for (const carry of [{},null,[],['one',0],[' ',0,1],['x',1,1],['x',2,1],['x',-1,1],['x',0,8],['x',0,1.3],['x',0,'2']])
  assert.throws(()=>input({carry}))
// An explicit local edit survives projection onto a dashboard with no
// form. A project-level action never invents one inside a workspace.
{
  const board=(proof,extra={})=>readBrief('dashboard',{offer:'An editor',reader:'A team',proof,action:'Save',...extra})
  const selected=(brief,seed)=>plan(brief,{seed}).entries[0].effects.map(e=>e.id)
  for(const [proof,expected]of [
    ['Insert a row in the editable table','respond-insert-row'],
    ['Swap origin and destination','respond-reverse-pair'],
    ['Undo a merge of customer records','respond-unmerge-records'],
    ['Reset column widths in the editable grid','respond-restore-columns']
  ]){
    const sample=board(proof)
    for(let seed=0;seed<20;seed++)assert.deepEqual(selected(sample,seed),[expected],proof+' / '+seed)
    assert.deepEqual(selected(board(proof,{media:'data'}),7),[expected])
    assert.deepEqual(selected(board(proof,{motion:'still'}),7),[])
    const pick=plan(sample,{seed:7})
    assert.deepEqual(plan(sample,{replay:pick.ticket}),pick)
    assert.throws(()=>plan(board('Do not '+proof),{replay:pick.ticket}),/motion/)
  }
  for(const unrelated of [
    board('Do not swap origin and destination'),board('Never swap origin and destination'),
    board('Select origin and destination without swapping them'),board('Inspect origin and destination',{action:'Swap'}),
    board('Inspect origin and destination. Swap columns.'),board('Copy the JSON'),
    board('Add a row to the spreadsheet'),board('Source and destination',{action:'Swap'}),
    board('Swap origin and destination. Insert a row in the editable table.')
  ])assert.deepEqual(selected(unrelated,7),[])
}

const coherent=input({carry:['<private-selection>',0,1,2,6]})
const path=plan(coherent,{seed:7}),connected=blueprint(coherent,path)
assert.equal((connected.html.match(/data-journey=/g)??[]).length,4)
assert.equal((connected.html.match(/wb-follow/g)??[]).length,1)
assert.match(connected.response,/1 → 2 → 3 → 7/)
assert.match(connected.response,/rate, units/)
assert(!JSON.stringify([path.ticket,connected.css,connected.html]).includes('private-selection'))
assert.deepEqual(plan(coherent,{replay:path.ticket}),path)
assert(blueprint(coherent,path).travel)
for(const motion of ['calm','still']){
  const quietPath={...coherent,motion}
  assert(!blueprint(quietPath,plan(quietPath,{seed:7})).travel)
}
const board=readBrief('dashboard',{...task,carry:['Page',0,1,2]})
assert(!blueprint(board,plan(board,{seed:3})).html.includes('wb-follow'))
const prototype=blueprint(data,plan(data,{seed:7}))
assert(!prototype.html.includes('data-journey'))
assert(!prototype.css.includes('wb-follow'))
assert(prototype.html.startsWith('<div class="wb-page">'))
assert.equal(prototype.html.match(/<h1 /g)?.length,1)
assert.match(prototype.html,/class="wb-heading"><h1 class="wb-title">/)
assert.match(prototype.html,/<h2 class="wb-chapter">/)
assert.match(prototype.css,/\.wb-chapter\s*\{/)
assert(!prototype.css.includes('5cqi, 4.65rem'))
assert(!prototype.html.includes(task.title))
const primary=plan(data,{seed:7}),bad=structuredClone(primary.ticket)
bad.rows[1].effects.push('test-bent-flange')
assert.throws(()=>plan(data,{replay:bad}),/motion/)
assert.throws(()=>plan(data,{replay:{}}))
assert.throws(()=>plan(input({motion:'still'}),{replay:primary.ticket}),/motion/)
const other=readBrief('dashboard',{...task,sections:[]})
assert.deepEqual(other.parts.map(s=>s.role),['workspace'])
const simple=input({brand:true,sections:[],motion:'still'})
const quiet=blueprint(simple,plan(simple,{seed:99}))
assert(!quiet.proof&&!quiet.palette&&!quiet.effects.length&&!quiet.disclosures)
assert(!quiet.css.includes('font-family'))
const note=input({offer:'<img src=sample>',title:'<plain> & "quotes"',colors:{paper:'#0d1421',ink:'#fefefe',accent:'#55e1bd'}})
const typed=blueprint(note,plan(note,{seed:8}))
assert(!typed.html.includes('<img src=sample>')&&!typed.html.includes('<plain>'))
assert(!typed.css.includes('<plain>'))
assert(!typed.response.match(/paint sheen|flange|clock face|weft crossing|Firefox/i))
assert.match(typed.css,/\.wb-primary/)
assert.match(typed.css,/--wb-paper: #0d1421/i)
console.log(pages+' related site draws, '+forms.size+' geometry groups, '+faces.size+' display faces, '+probes+' intent checks')

if (!process.argv.includes('--core')) {
  const parent=mkdtempSync(join(process.env.TASTE_SKILL_TMP||tmpdir(),'book-test-'))
  const cli=fileURLToPath(new URL('../skills/taste-skill/scripts/workbook.mjs',import.meta.url))
  const run=(args,success=true)=>{
    const r=spawnSync(process.execPath,[cli,...args],{cwd:parent,encoding:'utf8',timeout:120000,
      windowsHide:true,env:{...process.env,TASTE_SKILL_RECENT:'on',TASTE_SKILL_TMP:parent}})
    if(r.error)throw r.error
    assert.equal(r.status,success?0:1,r.stderr||r.stdout?.slice(0,300))
    return r.stdout
  }
  const read=f=>readFileSync(resolve(parent,f),'utf8')
  try {
    assert.match(run(['--help']),/brief\.json/)
    assert.equal(readdirSync(parent).length,0)
    writeFileSync(join(parent,'task.json'),JSON.stringify(task))
    writeFileSync(join(parent,'long.json'),'x'.repeat(65537))
    run(['software','long.json'],false)
    run(['software','//remote/task.json'],false)
    run(['software','task.json','--image','//remote/test.png'],false)
    run(['software','task.json','--image','task.json'],false)
    run(['software','task.json','--seed','-8'],false)
    run(['software','task.json','--seed','Infinity'],false)
    run(['software','task.json','--replay','task.json','--seed','8'],false)
    assert.equal(JSON.parse(run(['--inspect','show-faq-minus'])).area,'motion')
    const preview=JSON.parse(run(['software','task.json','--seed','8','--json']))
    assert.equal(preview.ticket.seed,8)
    assert.deepEqual(readdirSync(parent).sort(),['long.json','task.json'])
    const first='.taste-skill/workbook',f=first+'/pick.json'
    const scratch=join(parent,'.taste-skill')
    const reserved=join(parent,'outside')
    mkdirSync(reserved)
    symlinkSync(reserved,scratch,process.platform==='win32'?'junction':'dir')
    try{
      run(['software','task.json','--seed','8'],false)
      assert(!readdirSync(reserved).length)
    }finally{
      if(lstatSync(scratch).isSymbolicLink())rmSync(scratch)
    }
    const summary=run(['software','task.json','--seed','8'])
    assert.match(summary,/revision\/README\.md/)
    assert(preview.pieces.some(d=>d.name==='revision'))
    assert.deepEqual(readdirSync(resolve(parent,first,'revision')).sort(),['README.md','revision.css','revision.d.mts','revision.mjs'])
    const ticket=JSON.parse(read(f))
    assert.equal(ticket.seed,8)
    const memory=readdirSync(parent).find(k=>k.startsWith('taste-book-'))
    const records=read(memory+'/site.json')
    assert(!records.includes('Mac')&&!records.includes('Windows')&&!records.includes('developer'))
    assert(JSON.parse(records).recent.flat().every(Number.isInteger))
    run(['software','task.json','--replay',f])
    for(const file of ['pick.json','plan.txt','page.css','OFL.txt','layout.html','timeline.mjs','timeline.d.mts','selected.json','disclosure.d.mts','disclosure.mjs','disclosure.css'])
      assert(read(first+'/'+file)===read(first+'-2/'+file),file)
    assert.equal(read(memory+'/site.json'),records)
    const p=run(['--library']).trim()
    const library=read(p)
    assert(!library.includes(task.reader))
    assert(!library.includes('<!-- local data -->'))
    assert.match(library,/show-faq-minus/)
    assert.match(library,/base64,/)
    console.log('Workbook CLI, memory, no-write preview, links, ticket replay and offline library OK')
  }finally{rmSync(parent,{recursive:true,force:true})}
}
