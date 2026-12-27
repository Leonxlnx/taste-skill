// node tests/workbook-color.mjs
import assert from 'node:assert/strict'
import {readBrief} from '../skills/taste-skill/assets/workbook/brief.mjs'
import {studies,assign} from '../skills/taste-skill/assets/workbook/pigment-role.mjs'
import {parchment,fromPicture,withSamples,imageStudies,neutralProof} from '../skills/taste-skill/assets/workbook/surface.mjs'
import {plan} from '../skills/taste-skill/assets/workbook/plan.mjs'
import {blueprint} from '../skills/taste-skill/assets/workbook/guide.mjs'
import {ground} from '../skills/taste-skill/assets/workbook/type.mjs'
import {trace} from '../skills/taste-skill/assets/workbook/record.mjs'
import {paintTools} from '../skills/taste-skill/scripts/lib/paint-engine.mjs'

const paint=paintTools()
const ratio=paint.contrast
const project={offer:'Public print library',reader:'Collectors',action:'View the print',proof:'Enlarge one detail',
  media:'work',views:1,motion:'showcase'}
const read=(swatch,fields={},kind='site')=>readBrief(kind,{...project,swatch,...fields})
const keys=['#000000','#ffffff','#111111','#efeee3','#c8b491','#8d877f','#f3c364','#ff3c09',
  '#ea00ff','#c06afe','#1216b0','#004af3','#0e7770','#00eeff','#328812','#ffee00','#0a1512']
let count=0
for(const key of keys){
  for(const kind of ['site','software','dashboard','product']){
    for(const dark of [true,false,undefined]){
      const brief=read(key,dark===undefined?{}:{colors:{dark}},kind)
      const list=studies(brief)
      assert(list.length>0)
      assert.equal(new Set(list.map(s=>s.colors.paper)).size,list.length)
      for(const row of list){
        const {base:t}=ground(row.colors)
        assert(!parchment(t.paper))
        if(dark!==undefined)assert.equal(ratio(t.paper,'#ffffff')>ratio(t.paper,'#000000'),dark)
        if(kind==='dashboard')assert(['print','low'].includes(row.name))
        assert(ratio(t.ink,t.paper)>=7)
        for(const target of ['action','hover','active'])assert(ratio(t.label,t[target])>=4.5)
        for(const target of ['focus','edge'])assert(ratio(t.paper,t[target])>=3)
        assert(ratio(t.paper,t.link)>=4.5)
        count++
      }
    }
  }
}
const recent=[],pins=[],brief=read('#12e')
assert.equal(brief.swatch,'#1122ee')
for(let seed=0;seed<12;seed++){
  const choice=plan(brief,{seed,recent}),sample=blueprint(brief,choice)
  assert(!JSON.stringify(choice.ticket).includes(brief.swatch))
  assert.equal(choice.ticket.surface,choice.paint.name)
  assert.equal(choice.paint.colors.paper,sample.palette.paper)
  assert.deepEqual(plan(brief,{replay:choice.ticket}),choice)
  const name=choice.ticket.surface
  assert(!pins.slice(-2).includes(name))
  pins.push(name)
  recent.push(trace(choice.entries,choice.type))
}
assert(new Set(pins).size>=4)
for(const fields of [{brand:true},{colors:{paper:'#fff'}},{colors:{accent:'#eef'}},{colors:{ink:'#445'}}])
  assert.throws(()=>read('#abcdef',fields))
for(const key of ['#1234','#12345678','#orange',null,7,['#888'],'var(--site)'])assert.throws(()=>read(key))
assert.throws(()=>assign(brief,7,[],'unlisted'))
assert.deepEqual(studies(read(undefined)),[])
assert.deepEqual(studies(read(undefined,{brand:true})),[])
await assert.rejects(()=>fromPicture(brief,'some.png'),/supplied brand or colors|swatch/)
// Photos are evidence. Reordering them, or repeating one, must not change the result.
const chips=(paper,mark,detail)=>[
  {color:paper,share:.62,reach:.94,edge:.65},
  {color:mark,share:.32,reach:.61,edge:.29},
  {color:detail,share:.06,reach:.18,edge:.06}]
const stack=[chips('#201722','#8a2575','#c764b4'),chips('#191020','#702892','#ad5ede'),
  chips('#121a29','#92328a','#ed92c8'),chips('#fee405','#901814','#290301')]
const task=read(undefined)
const study=withSamples(task,stack)
assert.deepEqual(withSamples(task,[...stack].reverse()),study)
assert.deepEqual(withSamples(task,[...stack,stack[3]]),study)
assert.deepEqual(imageStudies(stack[0],task),imageStudies([stack[0]],task))
const papers=new Set(stack.flat().map(p=>p.color))
const paperTrail=[]
for(let j=0;j<7;j++){
  const proposal=plan(study,{seed:j,recent:paperTrail})
  assert.deepEqual(plan(study,{replay:proposal.ticket}),proposal)
  assert.ok(!JSON.stringify(proposal.ticket).includes('#'))
  assert.equal(blueprint(study,proposal).palette.paper,proposal.paint.colors.paper)
  assert.doesNotMatch(blueprint(study,proposal).response,/undefined/)
  assert.equal(proposal.ticket.surface,proposal.paint.name)
  for(const key of ['sample','ink','accent'])assert.ok(papers.has(proposal.paint.basis[key]))
  paperTrail.push(trace(proposal.entries,proposal.type))
}
const quiet=[chips('#fbfbfb','#111111','#626262'),chips('#fafafa','#101010','#636363'),
  chips('#eaeaea','#232323','#585858'),chips('#ffffff','#121212','#404040'),stack[3]]
assert.ok(!imageStudies(quiet,task).some(t=>['field','tint'].includes(t.name)),'One stray frame cannot dictate the surface')
let measured=0
for(const kind of ['software','dashboard','product','portfolio','site','place']){
  for(const dark of [true,false,undefined]){
    const b=read(undefined,dark===undefined?{}:{colors:{dark}},kind)
    const known=neutralProof(b)
    if(dark!==undefined)assert.equal(ratio(known.paper,'#ffffff')>ratio(known.paper,'#000000'),dark)
    assert.equal(new Set(paint.decode(known.paper)).size,1)
    for(const row of [stack,quiet,...keys.map(k=>[{color:k,share:1,edge:1,reach:1}])]){
      const list=imageStudies(row,b)
      assert.ok(list.length)
      for(const {colors,name}of list){
        assert.ok(!parchment(colors.paper))
        const base=ground(colors).base
        if(dark!==undefined)assert.equal(ratio(base.paper,'#ffffff')>ratio(base.paper,'#000000'),dark)
        if(['dashboard','software'].includes(kind))assert.ok(!['field','tint'].includes(name))
        assert.ok(ratio(base.ink,base.paper)>=7)
        for(const target of ['action','hover','active'])assert.ok(ratio(base.label,base[target])>=4.5)
        for(const target of ['focus','edge'])assert.ok(ratio(base.paper,base[target])>=3)
        assert.ok(ratio(base.paper,base.link)>=4.5)
        measured++
      }
    }
  }
}
for(const bad of [[],[[]],Array(9).fill(stack[0]),[{color:'#bb5533',share:1.5}],[{color:'#bb5533',share:0}]])
  assert.throws(()=>imageStudies(bad,task))
for(const bad of [[],Array(9).fill('image.png'),['//host/img.png'],['photo.webp','https://invalid/img.webp']])
  await assert.rejects(()=>fromPicture(task,bad),/local pictures/)
assert.throws(()=>withSamples(brief,stack))
for(const fields of [{brand:true},{colors:{paper:'#ffffff'}},{colors:{accent:'#eef'}},{colors:{ink:'#445'}}]){
  const original=read(undefined,fields)
  assert.deepEqual(neutralProof(original),original.colors)
  assert.throws(()=>withSamples(original,stack))
}
console.log(measured+' photo-based roles, repeatability, outliers, contrast and overrides OK')
console.log(count+' pigment roles, constraints, contrast, recent roles and replay OK')
