// One vote per image. Keep the samples local and put only the role ID on the ticket.
import {paintTools} from '../../scripts/lib/paint-engine.mjs'

const paint=paintTools()
const ratio=paint.contrast
const white='#ffffff',black='#000000'
const darker=c=>ratio(c,white)>ratio(c,black)
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x))
const best=(values,score)=>values.reduce((p,q)=>!p||score(q)>score(p)?q:p,undefined)
const median=list=>{
  const a=list.sort((x,y)=>x-y),i=Math.floor(a.length/2)
  return (a[i]+a[a.length-1-i])/2
}
const chip=color=>{
  const [L,a,b]=paint.lab(paint.decode(color))
  return {color,L,a,b,C:Math.hypot(a,b)}
}
export function parchment(color) {
  if(!color)return false
  const [r,g,b]=paint.decode(color)
  const {L,C}=chip(color)
  return L>.855&&C>=.008&&C<=.09&&r>=g-1&&g>b&&r-b>=9
}
function tone(p,L,limit) {
  // Gamut-map along the measured hue. A nearly grey pixel has no useful hue.
  const k=p.C<.009?0:Math.min(1,limit/p.C)
  return paint.display([L,p.a*k,p.b*k])
}
const related=(p,q)=>Math.max(0,((p.a*q.a+p.b*q.b)/(p.C*q.C||1)-.84)/.16)

// Compare a color with its own image's cast. A spread-out repeated color
// can beat a large frame of aged paper or a single specular highlight.
function material(samples) {
  if(!Array.isArray(samples)||!samples.length)throw Error('Use an image with visible pixels.')
  const sets=Array.isArray(samples[0])?samples:[samples]
  if(sets.length>8)throw Error('Use one to eight local images.')
  const unique=new Map()
  for(const set of sets){
    if(!Array.isArray(set)||!set.length)throw Error('Use an image with visible pixels.')
    const points=set.map(({color,share,reach=1,edge=0})=>({...chip(color),share,reach,edge}))
      .sort((p,q)=>p.color.localeCompare(q.color))
    if(points.some(p=>![p.share,p.reach,p.edge].every(n=>Number.isFinite(n)&&n>=0&&n<=1)||!p.share))
      throw Error('Use valid image samples.')
    unique.set(JSON.stringify(points),points)
  }
  const views=[...unique.keys()].sort().map(k=>unique.get(k))
  const levels=views.map(points=>{
    const total=points.reduce((s,p)=>s+p.share,0)
    const average=k=>points.reduce((s,p)=>s+p[k]*p.share,0)/total
    const a=average('a'),b=average('b')
    for(const p of points){
      p.area=Math.min(1,Math.sqrt(p.share*p.reach/.016),p.share/.055)
      p.signal=(.4*p.C+Math.hypot(p.a-a,p.b-b))*(1-.65*p.edge)*p.area*
        clamp((p.L-.12)/.22,0,1)*clamp((.98-p.L)/.2,0,1)
    }
    return average('L')
  })
  // Each image has at most one vote, regardless of resolution or the
  // number of quantized chips of the same pigment.
  for(const points of views)for(const p of points){
    const similarity=q=>related(p,q)*Math.min(1,q.C/Math.max(.045,p.C*.65))
    p.support=views.reduce((sum,v)=>sum+Math.max(...v.map(q=>
      similarity(q)*Math.min(q.area,q.signal/.055))),0)/views.length
    // A hue present at several exposures can safely become a shadow or
    // tint. A single patch, even a saturated one, is better as an accent.
    p.range=Math.min(1,points.reduce((s,q)=>s+q.share*similarity(q)*
      Math.min(1,Math.abs(p.L-q.L)/.18),0)/.18)
  }
  return {points:views.flat(),level:median(levels),count:views.length}
}

export function imageStudies(samples,{kind,colors={},voice}={}) {
  const {points,level,count}=material(samples)
  const app=['dashboard','software'].includes(kind)
  const quiet=app||voice==='quiet'||voice==='technical'
  const broad=points.filter(p=>p.share>=.025&&p.reach>=.14)
  const area=broad.length?broad:points
  const rim=best(area,p=>p.edge)
  const repeat=points.filter(p=>p.C>=.035&&p.share>=(app?.006:.012)&&p.reach>=.1&&p.L>=.19&&p.L<=.92)
  const key=best(repeat,p=>p.signal*(.35+p.support)*(app?1/Math.max(.035,p.area):
    Math.sqrt(p.C)*(1+p.range)))
  const edge=count===1&&rim.edge>=.44&&rim.share>=.12&&!parchment(rim.color)&&
    rim.C<.045&&Math.max(ratio(rim.color,white),ratio(rim.color,black))>=12
  const family=repeat.filter(p=>p.C>=.11&&p.area>=.6&&related(p,key)>=.8)
  const field=!quiet&&key?.C>=.115&&family.some(p=>
    count===1?p.share>=.085&&p.reach>=.2:p.support>=.35)
  const dark=colors.dark??(edge&&app?darker(rim.color):field?key.L<.715:level<.49)
  const target=dark?clamp(.15+.28*level,.17,.285):clamp(.74+.16*level,.81,.9)
  const affinity=p=>key&&p.C>=.014?related(key,p):0
  const near=best(area,p=>Math.min(.05,p.C)+.035*p.area-Math.abs(p.L-target)+.18*affinity(p))
  const far=best(points.filter(p=>p.share>=.01&&p.reach>=.1),p=>
    -Math.abs(p.L-(dark?.94:.18))+.05*p.area+.15*affinity(p))||near
  const list=[]
  function add(name,p,paper,fg,mark,note,min=11.5){
    if(darker(paper)!==dark||parchment(paper)||list.some(t=>t.colors.paper===paper))return
    if(ratio(paper,dark?white:black)<min)return
    const ink=ratio(paper,fg.color)>=min?fg.color:paint.ink(paper,fg.color,min,.19)
    const accent=!mark?ink:ratio(paper,mark.color)>=3.1?mark.color:paint.ink(paper,mark.color,4.7,.24)
    const role=colors.dark===true?'shadow':colors.dark===false?'paper':name
    const basis={sample:p.color,ink:fg.color,accent:(mark||fg).color,role}
    list.push({name,colors:{paper,ink,accent},basis,note})
  }
  if(edge&&(app||!key)&&dark===darker(rim.color)){
    add('edge',rim,rim.color,far,key,'Continue the visible edge. Use the measured detail for controls.',12)
    if(list.length)return list
  }
  if(field){
    // Find a saturated, readable value directly on the sampled hue.
    const end=dark?white:black
    // Prefer a second impression of the same pigment already close to
    // the needed value. This keeps a luminous red from grading to brown.
    const base=best(family,p=>Math.min(9,ratio(end,p.color))+.6*p.area)
    // Reserve room for a colored ink. Right at black, one sRGB step
    // can shift a dark pigment's hue even when its contrast still passes.
    const paper=paint.ink(end,base.color,dark?9.45:10.5,.23)
    add('field',base,paper,far,null,'Use a broad field of the measured color. Keep actions in the opposite ink.',9)
  }
  if(dark){
    const p=!quiet&&key&&key.area>=.55&&key.C>=.05&&affinity(near)<.25?key:near
    const cap=quiet?.018:.057
    const paper=Math.abs(p.L-target)<.05&&p.C<=cap?p.color:tone(p,target,cap)
    add('low',p,paper,far,key,'Use one shadow from the work. Keep brighter details for actions.',12)
  }else if(key&&!quiet&&key.area>=.55&&(count===1||key.support>=.3)){
    // Prefer a real light of the same pigment over making a tint from
    // an unrelated highlight. Do not spread an aged border over the page.
    const light=best(area.filter(p=>p.C>=.032&&related(p,key)>.58&&p.L>.76&&p.L<.91&&
      ratio(p.color,black)>=10.6&&!parchment(p.color)),p=>p.C+.05*p.area-Math.abs(p.L-target))
    const p=light||key
    const paper=light?.color||tone(key,target,.115)
    if(!parchment(tone(p,.88,.08))||field)
      add('tint',p,paper,far,key,'Carry the light of the subject into the surface. Keep a deep detail for type.',9.5)
  }
  // With uncertain color evidence or dense controls, let the ink carry
  // the pigment. A tiny mark may influence a control but never the page.
  const p=dark?near:best(area,p=>p.L+.1*p.area)
  const paper=tone(p,dark?clamp(target-.06,.135,.21):clamp(.89+.09*level,.91,.979),quiet?.004:.006)
  const fg=!app&&key&&key.area>=.45?key:far
  add('letter',p,paper,fg,key,'Carry the measured color in lettering and controls on a quiet surface.',12)
  return list
}

export function sampleColors(samples,kind,dark){
  const [{colors,basis}]=imageStudies(samples,{kind,colors:{dark}})
  return {colors,basis}
}

export function neutralProof(brief){
  const {colors,brand,swatch,parts,voice,motion}=brief
  if(brand||swatch||colors.paper||colors.ink||colors.accent)return colors
  const first=parts[0],projected=first.source==='film'||
    (['photo','model','work'].includes(first.source)&&(motion==='showcase'||voice==='sharp'&&first.views>1))
  const dark=colors.dark??projected
  // No evidence means no hue. Allow an immersive proof for moving or
  // full-bleed work and leave reading-heavy pages on neutral paper.
  const coverage=parts.filter(p=>p.views>0&&['photo','film','work','model'].includes(p.source)).length/parts.length
  const paper=paint.display([dark?.235-.075*coverage:1-.055*coverage,0,0])
  const ink=paint.display([dark?.975:.19,0,0])
  return {paper,ink}
}

function check(brief){
  if(brief.swatch||brief.brand||['paper','ink','accent'].some(k=>brief.colors[k]))
    throw Error('Keep the supplied brand or colors. Use --image only to derive a new palette.')
}
export function withSamples(brief,samples){
  check(brief)
  const studies=imageStudies(samples,brief)
  const {colors,basis}=studies[0]
  return {...brief,colors,basis,studies}
}
export async function fromPicture(brief,name){
  check(brief)
  const names=Array.isArray(name)?name:[name]
  if(!names.length||names.length>8||names.some(n=>typeof n!=='string'||!n||/^[/\\]{2}|:(?![/\\])|:\/\//.test(n)))
    throw Error('Name one to eight local pictures for --image.')
  const {picture,pictureLab}=await import('../../scripts/lib/style-picture.mjs')
  const {inspectPaint}=await import('../../scripts/lib/paint-source.mjs')
  const files=new Set(names.map(n=>picture(n).file))
  const samples=await pictureLab(async(tab,read)=>{
    const rows=[]
    for(const file of files)rows.push((await inspectPaint(tab,read,file)).samples)
    return rows
  })
  return withSamples(brief,samples)
}
