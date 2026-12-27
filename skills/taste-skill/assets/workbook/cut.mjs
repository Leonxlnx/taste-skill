import {section} from './sections.mjs'
// Fit around the materials available for this chapter. A missing input,
// second photograph or chart removes its seat. Never invent filler.
import {order,part,opposing,silhouette,slots,footerSlots} from './grid.mjs'

const transpose = rows => [...rows[0]].map((_,x)=>rows.map(s=>s[x]).join(''))
const clean = rows=>rows.filter(s=>!/^\.+$/.test(s))

// Eliminate empty tracks, then give remaining holes to full adjacent
// rectangles. A template that cannot be reduced cleanly is ineligible.
function trim(source,kept) {
  let rows=clean(source.split('/').map(s=>[...s].map(k=>kept.has(k)?k:'.').join('')))
  if(!rows.length)return
  rows=transpose(clean(transpose(rows)))
  let grid=rows.map(s=>[...s])
  for(let turn=0;turn<20;turn++){
    if(!grid.some(row=>row.includes('.')))return grid.map(row=>row.join('')).join('/')
    let best
    for(const k of kept){
      let x0=99,x1=-1,y0=99,y1=-1
      grid.forEach((row,y)=>row.forEach((v,x)=>{
        if(v!==k)return
        x0=Math.min(x,x0);x1=Math.max(x,x1)
        y0=Math.min(y,y0);y1=Math.max(y,y1)
      }))
      if(x1<0)continue
      for(const [a,b,c,d] of [[x0,x1,y1+1,y1+1],[x0,x1,y0-1,y0-1],[x1+1,x1+1,y0,y1],[x0-1,x0-1,y0,y1]]){
        let size=(b-a+1)*(d-c+1)
        if(best&&size<=best.size)continue
        let valid=true
        for(let i=c;i<=d;i++)for(let j=a;j<=b;j++)if(grid[i]?.[j]!=='.')valid=false
        if(valid)best={k,a,b,c,d,size}
      }
    }
    if(!best)return
    for(let i=best.c;i<=best.d;i++)for(let j=best.a;j<=best.b;j++)grid[i][j]=best.k
  }
}

const capabilities={
  f:/\b(register|enrol|sign up|contact|inquire|enquir\w+|lookup|search|check availability|booking|reserve|check ?out|enter|join|form|input|filter|prompt|apply for|submit|export form|request access|anmeld\w*|anfrag\w*|nachricht|eingabe|reservier\w*|buch\w*|such\w*|formular)\b/i,
  r:/\b(total|amount|price|rate|charge|capacity|seats|quantity|duration|dates?|hours?|fee|opening|cost|distance|time|tarif|preis\w*|kosten\w*|platz|dauer|termin|strecke|zeit|uhr)\b|[$€£¥\d]/i,
  t:/\b(report|metrics?|plans?|columns?|prices?|events?|roster|schedule|statistics|history|runs|features|table|specs?|breakdown|comparison|verlauf|vergleich\w*|tarife|stundenplan|daten|veranstaltungen|preise|termine|tabelle)\b/i,
  l:/\b(inbox|archive|team|tracks?|tabs|files|jobs|list|detail|updates|entries|changes|locations?|events?|dates?|rooms?|projects?|collection|records|sources|results?|catalog\w*|schedule|order|options|examples|work|models?|tasks|steps|projects|friends|teile|liste|zimmer|fragen|eintr\w*|modelle|quellen|ergebnisse|arbeiten|termine|projekte|sammlung|verlauf|beispiele)\b/i,
  c:/\b(review|choose|switch|filter|select|compare|correct|edit|play|replace|configure|inspect|listen|control|interact\w*|drag|run|try|test|search|pick|change|swap|prüfen|vergleich\w*|wechsel\w*|auswahl\w*|wähl\w*|testen|abspielen|bearbeit\w*|änder\w*|such\w*)\b/i
}
const headers=new Set(['i','h'])
const min={h:.43,i:.43,a:.19,p:.30,l:.36,c:.30,t:.55,f:.36}

// Determine what a layout means at thumbnail size, after removing extras.
export function formOf(row) {
  if(row.paired)return 'pair'
  if(row.back)return 'field'
  const lines=row.wide.split('/')
  const title=lines.findIndex(s=>/[hi]/.test(s))
  const work=lines.findIndex(s=>/[mnoqdtfcl]/.test(s))
  if(lines.some(s=>/[mnoqd]+[hi]+[mnoqd]+/.test(s)))return 'flank'
  if(title<0)return 'surface'
  if(work<0)return 'type'
  if(work===title)return 'integrated'
  if(work<title)return 'work-first'
  if(lines.some(s=>new Set(s.match(/[mnoqdtfl]/g)).size>=2))return 'collection'
  return 'title-first'
}

export function fitBlock(row, partSpec, brief) {
  const {role,goal,source,views}=partSpec
  const extra=section(role)
  const opening=role==='hero', ending=role==='end'
  const finish=!!partSpec.finish
  const local=goal+' '+(opening?brief.action:'')
  const interactive=['ui','data','model'].includes(source)
  const wall=source==='photo'||source==='work'||source==='film'
  const title=!!(row.slots.i||row.slots.h)
  const keys=new Set(order(row))
  const del=k=>keys.delete(k)
  if(row.back && !wall)return
  if(!views&&row.pictures&&role!=='people'&&role!=='gallery')return
  const need=key=>capabilities[key].test(local)
  const wantsForm=ending&&/\b(newsletter|contact form|subscribe|email address|signup|sign up|buchungsformular|anmeldeformular|anfrageformular|registrier\w*)\b/i.test(local)
  const practical=role==='pricing'||role==='visit'
  for(const key of ['f','r','t','c','l']){
    if(!keys.has(key))continue
    if(extra?.keep.includes(key))continue
    if(key==='f'&&wantsForm)continue
    if(key==='t'&&(role==='pricing'||role==='workspace'))continue
    if(key==='r'&&practical)continue
    if(key==='l'&&ending&&!finish)continue
    if(key==='l'&&['help','people','workspace','gallery'].includes(role))continue
    if(key==='c'&&role==='gallery'&&views>1)continue
    if(!need(key))del(key)
  }
  if(!interactive)del('d')
  if(role==='help'){del('t');del('r')}
  // Keep the explanation with the title. Do not lose the action when
  // removing an unrelated seat later in the cut.
  const adjacent=(a,b)=>row.wide.split('/').some(s=>s.includes(a)&&s.includes(b))
  if(keys.has('p')&&(keys.has('i')||keys.has('h')&&adjacent('h','p')))del('p')
  if(ending&&!wantsForm)del('f')
  if(!opening&&!ending&&!extra?.keep.includes('a')&&!['action','visit','pricing'].includes(role)&&!need('f')&&!need('c'))del('a')
  if(keys.has('f')&&!wantsForm&&!extra?.keep.includes('f')&&role!=='action'&&role!=='workspace'&&!need('f'))del('f')

  // When the product is the interface, a filmstrip or a single picture
  // seat can host that product. A second seat must add a second state.
  if(interactive&&keys.has('d')&&role!=='compare'&&!/\b(?:compare|second|another|before|after|views|devices|changes|different|two|three|parallel|zwei|wechseln|nebeneinander|verschiedene|vorher|nachher|vergleich|vergleichen)\b/i.test(local)){
    for(const k of ['m','n','o','q'])del(k)
  }
  let room=views-(keys.has('d')?1:0)
  for(const k of ['m','n','o','q'])if(keys.has(k)&&room--<=0)del(k)
  if(row.back && !keys.has('m'))return
  // Large controls belong to a real surface. They cannot fill a column
  // on the basis of an ordinary verb like “try” or “inspect”.
  if(keys.has('c')&&(keys.has('d')||interactive&&keys.has('m'))&&role!=='workspace'&&!extra?.keep.includes('c')&&
    !/\b(filter|filtering|sort|configure|settings|customize|sliders?|filters?|dimensions|parameters?|fields|einstellungen|filtern|sortieren|regler)\b/i.test(local)){
    // A cut can bring previously separated cells together. A single
    // action belongs inside its working view even after that reflow.
    if(!opening||adjacent('c','d')||adjacent('c','i')||adjacent('c','h')||adjacent('c','m'))del('c')
  }
  const have=group=>[...keys].some(k=>group.includes(k))
  if(opening){
    if(!have('ih'))return
    if(have('mnodq')&&keys.has('c')&&!/\b(try|change|choose|switch|filter|select|compare|play|replace|configure|listen|drag|run|search|pick|swap|wechseln|auswählen|vergleichen|testen|abspielen|ändern)\b/i.test(local))del('c')
    if(source!=='type'&&!have('mdoqn')&&!(source==='data'&&have('tl')))return
    if(have('mdt')){
      // One action group. Cut isolated annotations, per-stage captions
      // and duplicate control clusters rather than trying to fill cells.
      del('r')
      if(keys.has('d')){del('t');del('f');del('l')}
      if(have('cnoflt'))del('a')
      if(have('htcl')&&have('mnd'))del('l')
      if(keys.has('n')&&keys.has('c'))del('c')
      if(keys.has('m')&&keys.has('t')&&source!=='data')del('t')
    }
    if(keys.has('i')){del('a');del('p')}
  }
  if(finish){
    // A credit or a schedule can be complete in its own right. Conversely
    // a final working result cannot silently become another title.
    if(!have('iafdltm'))return
    if(interactive&&!have('dm')&&!(source==='data'&&have('tl')))return
    if(wall&&!have('m'))return
    if(wantsForm&&!have('f')&&source==='type')return
    if(source==='type'&&keys.size===1&&!keys.has('i'))return
  }else if(ending&&(!have('iaf')||!have('ihlmn')))return
  if(extra&&!have(extra.pieces))return
  if(role==='pricing'&&!have('ftrld'))return
  if(role==='help'&&!have('l'))return
  if(role==='action'&&!have('fia'))return
  if(role==='gallery'&&!have(views?'m':'l'))return
  if(role==='workspace'&&!have('dtlf'))return
  if(!extra&&!['end','hero','help','action'].includes(role)&&!have('mdlftnr')&&!(source==='type'&&keys.has('p')&&title))return
  if(!keys.size)return
  if(extra&&keys.size===1&&have('rac'))return
  if(keys.size===1&&headers.has([...keys][0])&&!['type'].includes(source)&&!ending)return
  const wide=trim(row.wide,keys), phone=trim(row.phone,keys)
  if(!wide||!phone)return
  // The missing seat must not silently turn an inline switch, single
  // number or CTA into a giant neighbouring panel.
  if(role!=='workspace'&&wide.split('/').some(s=>/[hi]/.test(s)&&
    ['a','c','r'].some(k=>s.split(k).length-1>(finish&&k==='r'?.43:.35)*s.length)))return
  if(role!=='workspace'&&wide.split('/').some(s=>/[hi]/.test(s)&&s.includes('p')))return
  const projected={id:row.id,wide,phone,...row.back&&{back:row.back},...row.anchor&&{anchor:row.anchor}}
  if([...keys].some(k=>part(projected,k)<(min[k]??.19)))return
  const stack=order(projected).join('')
  if(opening&&[...stack].filter(k=>!('mnoq'.includes(k))).length>4)return
  if(opening&&wall&&stack.includes('d'))return
  if(opening&&stack.includes('h')&&/^p/.test(stack))return
  if(opening&&/^[ca]/.test(stack))return
  const pair=opposing({...projected,family:row.family==='split'&&keys.size===row.order.length?'split':null})
  const base={...projected,order:stack,paired:pair,shape:silhouette(projected)}
  const names=ending&&!finish?footerSlots:slots
  return {...base,form:formOf(base),layoutId:row.id,role,
    removed:row.order.length-stack.length,family:row.family,
    seats:Object.fromEntries([...stack].map(k=>[k,'mnoq'.includes(k)&&interactive?'product view':names[k]]))}
}
