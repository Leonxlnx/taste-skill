// node tests/workbook-library.mjs
// Test structure, fit and the Web Animation data without a browser or install.
import assert from 'node:assert/strict'
import {catalog,inspect} from '../skills/taste-skill/assets/workbook/catalog.mjs'
import {silhouette,layoutCSS,template,order,part,slots} from '../skills/taste-skill/assets/workbook/grid.mjs'
import {typeProof,faces,ground} from '../skills/taste-skill/assets/workbook/type.mjs'
import {compileMotion,timeline} from '../skills/taste-skill/assets/workbook/timeline.mjs'
const {layouts,motion,type}=catalog()
const ids = new Set(), strokes=new Set(), fonts=new Set(), vectors=new Set(), families=new Set()
let blocks=0,tracks=0
function record(row,area,fields){
  assert.match(row.id,/^[a-z][a-z0-9]*(?:-[a-z0-9]+)+$/)
  assert(row.id.length<=46&&!ids.has(row.id),row.id)
  ids.add(row.id)
  assert.equal(inspect(row.id).area,area)
  for(const name of fields){
    assert(row[name] && typeof row[name]==='string' && row[name].trim()===row[name],row.id+' '+name)
    assert(!/[<>;:\n\r—]/.test(row[name]),row.id+' '+name)
  }
}
function grid(r,k){
  const rows=r[k].split('/'), width=rows[0].length
  assert(width<=12&&rows.length<=10&&rows.every(s=>s.length===width))
  const free=new Set(Object.keys(r.slots))
  if(r.back)assert.equal(r.back,'m')
  if(r.back)assert(free.delete(r.back))
  for(let y=0;y<rows.length;y++)for(let x=0;x<width;x++){
    let letter=rows[y][x]
    assert(Object.hasOwn(slots,letter))
    free.delete(letter)
    // Every pair of cells bearing this letter must enclose a solid rectangle.
    for(let i=y;i<rows.length;i++)for(let j=0;j<width;j++)if(rows[i][j]===letter){
      for(let v=y;v<=i;v++)for(let u=Math.min(x,j);u<=Math.max(x,j);u++)assert.equal(rows[v][u],letter,r.id)
    }
    let count=rows[y].split(letter).length-1
    if(k==='phone'&&!'mnoq'.includes(letter))assert.equal(count,width,r.id)
    if(k==='wide')assert(part(r,letter)>=({h:.43,i:.43,a:.19,p:.30,l:.36,c:.30,t:.55,f:.36}[letter]??.20),r.id)
  }
  assert.equal(free.size,0,r.id)
}
for(const [role,list] of Object.entries(layouts)){
  const shapes=new Set(),groups=new Set()
  assert(list.length>=(role==='feature'?100:50))
  if(role!=='feature'&&role!=='hero')blocks+=list.length
  for(const r of list){
    record(r,'layouts',['name','job','detail'])
    assert(r.fit.length && r.fit.every(s=>['software','site','product','place','portfolio','dashboard'].includes(s)))
    assert(r.media.length&&r.media.every(s=>['data','type','work','photo','film','ui','model'].includes(s)))
    grid(r,'wide')
    grid(r,'phone')
    if(role==='hero')assert.equal(Number('h' in r.slots)+Number('i' in r.slots),1)
    assert(!shapes.has(silhouette(r)),r.id)
    shapes.add(silhouette(r))
    groups.add(r.family)
    const markup=template(r)
    assert.equal([...markup.matchAll(/data-slot="(.)"/g)].map(t=>t[1]).join(''),order(r).join(''))
    assert(!markup.includes(r.job))
    assert(!/[<>\n\r]/.test(Object.values(r.slots).join(' ')))
  }
  assert(groups.size>=7,role)
  assert(layoutCSS(list).includes('@container wb'))
}
assert(blocks>=500)
assert(layouts.hero.filter(t=>t.paired).length<=5)
assert.equal(silhouette({wide:'hhmm/hhpp'}),silhouette({wide:'pi/mi'}))
assert.throws(()=>inspect('../../foo'))
const roles=new Set()
for(const r of Object.values(motion).flat()){
  record(r,'motion',['job','detail'])
  assert(!/[<>\n\r]/.test(Object.values(r.actors).join(' ')))
  const data=compileMotion(r)
  tracks+=data.tracks.length
  const path=data.tracks.map(t=>JSON.stringify(t.frames)).sort().join('|')
  assert(!strokes.has(path),r.id)
  strokes.add(path)
  roles.add(r.event)
}
assert(strokes.size>=500&&tracks>=1000)
assert.equal(roles.size,6)
const demo=motion.marks[0], invalid=structuredClone(demo)
invalid.cues[0][4]='x10;url()'
assert.throws(()=>compileMotion(invalid))
let player=timeline(demo,{})
assert(!player.ready)
player.play();player.seek(1);player.destroy()
for(const r of Object.values(type).flat()){
  record(r,'type',['job','move'])
  for(const key of [r.title[0],r.text[0]]){
    assert(Object.hasOwn(faces,key))
    families.add(key)
  }
  const [head,w,stretch,l,spacing,px]=r.title, [text,weight,size,line,width]=r.text
  assert(w>=320&&w<=1000&&stretch>=88&&stretch<=112&&l>=.97&&l<=1.24&&spacing>=-.045&&spacing<=.03&&px>=30&&px<=122,r.id)
  assert(weight>=380&&weight<=520&&size>=16&&size<=21&&line>=1.4&&line<=1.75&&width>=40&&width<=76)
  assert(r.sub[1]<px&&r.control[1]>=15)
  const vector=JSON.stringify([r.title,r.text,r.control,r.sub])
  assert(!vectors.has(vector))
  vectors.add(vector)
  fonts.add(head+' '+text)
  const trial=typeProof(r,'Räume und Preise')
  assert(!trial.fit.fallback && trial.fit.size>0,r.id)
  assert(trial.fonts.includes('@font-face')&&trial.license.length>3000)
  assert(!trial.css.includes('nowrap')&&!trial.css.includes('NaN'))
}
assert.equal(families.size,14)
assert(fonts.size>60&&vectors.size>=200)
assert(ground({paper:'#eee',accent:'#3d2e36'}).base.paper==='#eeeeee')
console.log('Verified',layouts.hero.length,'openings,',layouts.feature.length,'features,',blocks,'other blocks,',strokes.size,'timelines,',tracks,'tracks,',vectors.size,'type studies,',fonts.size,'font pairings.')
