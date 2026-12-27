// node tests/workbook-middle.mjs
import assert from 'node:assert/strict'
import {readBrief} from '../skills/taste-skill/assets/workbook/brief.mjs'
import {plan} from '../skills/taste-skill/assets/workbook/plan.mjs'
import {middle,redraw} from '../skills/taste-skill/assets/workbook/middle.mjs'
import {part,silhouette} from '../skills/taste-skill/assets/workbook/grid.mjs'

const project={reader:'Visitors',offer:'Open archive',action:'View the work',proof:'A pair of prints',
  views:2,media:'work',motion:'showcase'}
const read=(sections,other={})=>readBrief('site',{...project,sections,...other})
const title=r=>/[hi]/.test(r.order)
const count=r=>r.order.match(/[mnoqd]/g)?.length||0
const row=wide=>({wide,order:[...new Set(wide.replaceAll('/',''))].join(''),shape:silhouette({wide})})
const band=row('hhh/mmm'),sheet=row('mmm/iii'),mask=row('ihh/mmn')
const words=row('iii/lll')
const free={views:2,role:'feature',source:'work'}
const page=read([['feature','View the print','work',2]])
const cut=(pool,spec=free,previous=band)=>middle(pool,page,spec,[previous],[])
assert.deepEqual(cut([band,mask,words]),[mask])
assert.deepEqual(cut([band,words]),[band])
assert.deepEqual(cut([words]),[words])
assert.deepEqual(cut([sheet,mask,words],{...free,role:'help'}),[sheet,mask,words])
assert.deepEqual(middle([band,words],{kind:'dashboard'},free,[band],[]),[band,words])
assert.deepEqual(cut([sheet,mask,words],{...free,role:'end'}),[sheet,mask,words])
assert.deepEqual(cut([band,sheet],free,{inline:true}),[band,sheet])

// Adding a new drawing must preserve subject count and phone order.
const steel={...row('hhh/mmm/nnn'),phone:'h/m/n'}
const variants=redraw(steel,free)
assert(variants.some(r=>r.drawing==='mosaic'))
assert(variants.some(r=>r.drawing==='below'))
const set=s=>[...new Set(s.replaceAll('/',''))].sort().join('')
for(const r of variants){
  assert.equal(r.phone,steel.phone)
  assert.equal(set(r.wide),set(r.phone))
  assert.equal(r.shape,silhouette(r))
  assert.notEqual(r.shape,steel.shape)
}
for(const option of [{paired:true},{back:'m'},{inline:true}])assert.deepEqual(redraw({...steel,...option},free),[])
assert.deepEqual(redraw(steel,{...free,views:0}),[])
assert(!redraw(steel,{...free,role:'compare'}).some(r=>r.drawing==='mosaic'))
const live={role:'demo',source:'ui',views:1}
const controlled=redraw({...steel,order:'dch',phone:'d/c/h'},live)
assert.equal(controlled.length,1)
assert.ok(controlled[0].wide.indexOf('d')<controlled[0].wide.indexOf('c'))
assert.deepEqual(redraw({...steel,order:'cdh',phone:'c/d/h'},live),[])
let changed=0
let rows=0,pairs=0
for(const material of ['photo','work','ui']){
  const job=read([
    ['gallery','Choose a work',material,4],
    ['proof','See that detail enlarged',material,1],
    ['compare','Compare versions',material,2],
    ['casework','Look at another example',material,2],
    ['feature','Choose a size',material,1],
    ['people','Meet the people',material,1],
    ['contact','Plan your visit','type',0]
  ],{carry:['print',1,2,4]})
  const shapes=new Set(),entire=new Set()
  for(let seed=1;seed<17;seed++){
    const proposal=plan(job,{seed})
    assert.deepEqual(plan(job,{replay:proposal.ticket}),proposal)
    const {entries}=proposal
    for(const [i,r]of entries.entries())if(r.drawing){
      changed++
      assert.equal(r.drawing,proposal.ticket.rows[i].reading)
      assert.equal(set(r.wide),set(r.phone))
      assert.equal(r.shape,silhouette(r))
    }
    const [opening,first,second,comparison]=entries
    assert.ok(opening && first && second)
    assert.equal(+title(first)+ +title(second),1)
    assert.equal(count(comparison),2)
    const [a,b]=comparison.order.match(/[mnoqd]/g)
    assert.equal(part(comparison,a),part(comparison,b))
    assert.ok(comparison.wide.split('/').some(s=>s.includes(a)&&s.includes(b)))
    for(const [i,p]of job.parts.entries()){
      if(!i||!p.views||p.role==='end')continue
      const r=entries[i],n=count(r)
      assert.ok(n>0&&n<=p.views,p.role+' '+r.wide)
      shapes.add(r.shape)
      rows++
    }
    entire.add(entries.slice(1,-1).map(r=>r.shape).join(' '))
    pairs++
  }
  assert.ok(shapes.size>=8)
  assert.ok(entire.size>=12)
}
assert.ok(changed>0)
console.log(rows,'body sections with material,',pairs,'equal comparisons, shared headings and exact replay OK')
