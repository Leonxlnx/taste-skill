// node tests/workbook-color.mjs
import assert from 'node:assert/strict'
import {readBrief} from '../skills/taste-skill/assets/workbook/brief.mjs'
import {studies,assign} from '../skills/taste-skill/assets/workbook/pigment-role.mjs'
import {parchment,fromPicture} from '../skills/taste-skill/assets/workbook/surface.mjs'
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
console.log(count+' pigment roles, constraints, contrast, recent roles and replay OK')
