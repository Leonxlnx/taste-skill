import {section} from './sections.mjs'
import {middle,redraw} from './middle.mjs'
import {sequence} from './sequence.mjs'
// Fit first, then draw. Select one representative per silhouette before
// randomizing, so a common family gains no extra votes from its catalog size.
import {assign} from './pigment-role.mjs'
import {catalog} from './catalog.mjs'
import {intent,modeAllows,directControl} from './intent.mjs'
import {openings,relationship,openingWeight} from './opening.mjs'
import {fitBlock} from './cut.mjs'
import {question} from './match.mjs'
import {hash,repeated} from './record.mjs'
import {silhouette,slots} from './grid.mjs'
import {fitting,titleStudy} from './type.mjs'

const jitter=(seed,id)=>(hash(seed+'/'+id)+.5)/4294967296
const fresh=(list,predicate)=>{
  const keep=list.filter(predicate)
  return keep.length?keep:list
}
function distinct(list,key){
  const found=new Set()
  return list.filter(x=>{
    const v=key(x)
    if(found.has(v))return false
    found.add(v)
    return true
  })
}
function draw(list,seed,key,score){
  if(!list.length)throw Error('No matching workbook material.')
  return list.map(item=>{
    const ticket=jitter(seed,key(item))
    return {item,score:score(item)-Math.log(-Math.log(ticket))}
  }).sort((a,b)=>b.score-a.score).map(t=>t.item)
}

// A body section can use the same structure as a different chapter.
// It cannot borrow its content or move an unrelated prop into the story.
function choices(brief,spec,index,seed,recent,chosen,exact,path){
  const {kind}=brief,{role,source,goal}=spec
  // Common details belong beside a decision. A word like "booking" in a
  // condition cannot establish the need for a form or a list of questions.
  if(role==='help'&&!spec.faq&&source==='type'&&(!exact||exact.id==='flow-p'&&!exact.reading)){
    return [{id:'flow-p',layoutId:'flow-p',wide:'p',phone:'p',order:'p',role,
      family:'column',form:'type',paired:false,shape:silhouette({wide:'p'}),
      seats:{p:'inline detail'},removed:0,rank:0,basic:true,inline:true}]
  }
  const head=!index
  const match=question((head?brief.offer+' ':'')+goal)
  const {layouts}=catalog()
  let pool=layouts[role].map(row=>{
    const result=fitBlock(row,spec,brief)
    if(!result)return
    const relevance=match(row)
    const subject=row.fit.includes(kind)
    const material=row.media.includes(source)
    // An operation or claim from a different domain can never be an instruction.
    return {...result,rank:(subject?1.8:0)+(material?1.7:0)+Math.min(relevance*.7,3.8)-
      .38*result.removed-(result.order.length>5?.7:0)}
  }).filter(Boolean)
  if(!pool.length){
    // No suitable supplied evidence. Give the agent a truthful single
    // working area rather than guessing another material or adding imagery.
    const minimal=section(role)
    const area=minimal?(spec.views?(['ui','data','model'].includes(source)?'d':'m'):
      minimal.keep.includes('l')?'l':minimal.keep.includes('f')?'f':minimal.keep.includes('t')?'t':'i'):({people:'l',gallery:'l',help:'l',workspace:'d',pricing:'t'})[role]||'i'
    pool=[{id:'flow-'+area,layoutId:'flow-'+area,wide:area,phone:area,order:area,role,
      family:'column',form:area==='i'?'type':'surface',paired:false,shape:silhouette({wide:area}),
      seats:{[area]:slots[area]},removed:0,rank:0,basic:true}]
  }
  const cover=head&&role==='hero'
  if(cover)pool=openings(pool,spec,brief)
  if(exact){
    if(exact.reading&&!head&&brief.kind!=='dashboard')pool=pool.flatMap(t=>redraw(t,spec))
    const same=pool.find(c=>c.id===exact.id&&(!exact.reading||exact.reading===(c.reading||c.drawing)))
    if(!same)throw Error('The saved selection no longer fits. Start a new workbook.')
    return [same]
  }
  if(!head&&spec.views){
    // Grounds and controls can vary. The two sides of an actual comparison
    // must survive the draw before we start optimizing for novelty.
    const visible=t=>t.order.match(/[mnoqd]/g)?.length??0
    if(role==='compare'&&spec.views>=2&&source!=='data')
      pool=fresh(pool,t=>!t.back&&visible(t)===2)
    if(['demo','casework','compare','integration','configurator','collection','proof','feature','usecase','story','gallery'].includes(role))
      pool=fresh(pool,t=>visible(t)>0||source==='data'&&t.order.includes('t'))
  }
  // Opposite edges still make one split. The allowance belongs to the
  // whole page, and recent *visual forms* count even if seeds change.
  const allowPair=!chosen.some(r=>r.paired)&&!repeated(recent,'pair',7,1)&&
    (head?jitter(seed,'pair')<.07:chosen.length>1&&jitter(seed,'opposite')<.14)
  if(!allowPair)pool=fresh(pool,t=>!t.paired)
  pool=fresh(pool,t=>!chosen.some(old=>old.layoutId===t.layoutId))
  if(head) {
    // Prevent a repeating introductory band even when underlying area
    // names, number of product states, control counts and crops differ.
    const limited=cover&&spec.views<=1
    if(!limited)pool=fresh(pool,t=>!repeated(recent,t.shape,4,0))
    if(cover){
      pool=fresh(pool,t=>!repeated(recent,'space/'+relationship(t),1))
      pool=fresh(pool,t=>t.reading!=='top'||!repeated(recent,'read/top',3))
      for(const depth of [1,2,3])
        pool=fresh(pool,t=>!repeated(recent,'read/'+t.reading,depth))
      if(limited)pool=fresh(pool,t=>!repeated(recent,t.shape,4,0))
    }else pool=fresh(pool,t=>!repeated(recent,t.form,1,1))
    pool=fresh(pool,t=>!repeated(recent,t.layoutId,6,2))
  }else{
    if(spec.finish){
      // Use the substance declared for the ending before optimizing rhythm.
      // Prefer a real result or useful details over a solitary headline.
      if(['ui','data','model'].includes(source))
        pool=fresh(pool,t=>/[dt]/.test(t.order))
      else if(spec.views>1)
        pool=fresh(pool,t=>(t.order.match(/[mnoq]/g)||[]).length===spec.views)
      if(!spec.views)pool=fresh(pool,t=>/[tflr]/.test(t.order))
    }
    pool=middle(pool,brief,spec,chosen,path)
    pool=fresh(pool,t=>!chosen.slice(-4).some(o=>o.shape===t.shape))
    pool=fresh(pool,t=>t.form!==chosen.at(-1)?.form)
    pool=fresh(pool,t=>!repeated(recent,t.layoutId,3))
  }
  if(cover){
    const ranked=draw(pool,seed+'-role',x=>x.layoutId+'/'+x.reading,x=>x.rank*.8)
    // Draw the family before limiting the shortlist. A family with one
    // drawing should not lose to five copies of another in the first round.
    const options=distinct(ranked,relationship)
    return draw(options,seed+'-opening',relationship,x=>x.rank*.14+Math.log(openingWeight(x,spec))).slice(0,5)
  }
  const byUse=draw(pool,seed+'-content',x=>x.id,x=>x.rank*.95)
  const profiles=distinct(byUse,x=>x.shape)
  // Rank content once at full strength. Let geometry count on the final draw.
  const weight=!head&&kind!=='dashboard'&&spec.views&&!['end','help'].includes(role)&&
    !path[index]?.joined&&!path[index+1]?.joined?0.5:1
  const byShape=draw(profiles,seed+'-shape',x=>x.shape,x=>x.rank*.52*weight)
  const reps=distinct(byShape,x=>x.form)
  const finalists=distinct([...reps,...byShape],x=>x.shape).slice(0,5)
  return draw(finalists,seed+'-final',x=>x.shape,x=>x.rank*.32*weight)
}

function chooseSheet(brief,recent,seed,exact) {
  if(brief.brand)return null
  const {type}=catalog()
  const all=Object.values(type).flat()
  if(exact){
    const sheet=all.find(s=>s.id===exact)
    if(!sheet)throw Error('This edition has no matching type study.')
    return titleStudy(sheet,brief.title)
  }
  const match=question([brief.offer,brief.reader,brief.proof].join(' '))
  let pool=fresh(all,s=>s.fit.includes(brief.kind))
  if(brief.voice)pool=fresh(pool,s=>s.voice===brief.voice)
  else if(['software','dashboard'].includes(brief.kind))pool=fresh(pool,s=>s.voice!=='printed')
  // Use one clear working family across chrome, records and actions.
  // Deliberate voice and supplied type still take precedence.
  if(brief.kind==='dashboard'){
    pool=fresh(pool,s=>s.title[0]===s.text[0]&&['public','figtree','mona','instrument','hubot'].includes(s.text[0]))
  }
  pool=fresh(pool,s=>!repeated(recent,s.id,10,4))
  pool=fresh(pool,s=>!repeated(recent,s.title[0],3,3))
  const options=distinct(draw(pool,seed+'-type',s=>s.id,s=>match(s)*.7),s=>s.title[0]).slice(0,5)
  // Keep the draw order. Only pass over a cut when another finalist fits.
  let first
  for(const s of draw(options,seed+'-font',s=>s.id,s=>match(s)*.38)){
    const sheet=titleStudy(s,brief.title)
    first??=sheet
    if(!fitting(brief.title,sheet.title,284).check)return sheet
  }
  return first
}

function effectRequest(brief,spec,slot,index,used) {
  const {role,source,goal}=spec
  const has=key=>slot.order.includes(key)
  const field=['photo','work','film'].includes(source)
  const layers=slot.order.match(/[mnoq]/g)?.length??0
  if(role==='help')return spec.faq?['disclose']:[]
  if(role==='compare')return ['compare','data']
  if(role==='metrics')return ['data','state']
  if(role==='event'||role==='booking')return ['response','state']
  if(role==='pricing')return has('t')?['data','compare']:['response','compare']
  if(role==='action'||has('f'))return ['response']
  if(role==='gallery'&&field)return ['gallery']
  if(role==='workspace')return source==='data'?['data','state']:['state','group']
  if(role==='end')return has('a')||has('f')?['response']:['marks']
  if(has('t'))return ['data']
  if(/compar|before and after|unterschied|vergleich/i.test(goal))return ['compare']
  if(field&&layers>1)return ['gallery','group']
  if(has('l')&&!has('d'))return ['group']
  if(source==='data')return ['data','state']
  if(source==='ui')return ['state','compare']
  if(field&&layers)return ['gallery']
  if(!index&&!used.has('marks'))return ['marks']
  return ['type']
}

function choreography(brief,entries,recent,seed,record){
  const {motion}=catalog()
  const used=new Set(), packets=new Set()
  const levels={still:0,calm:2,normal:5,showcase:14}
  const limit=levels[brief.motion]
  const count=entries.length
  const all=Object.values(motion).flat()
  const allowed=entries.map((_,i)=>intent(brief,i))
  for(let i=0;i<count;i++){
    entries[i].effects=[]
    if(!record)continue
    for(const id of record[i]?.effects??[]){
      const value=all.find(m=>m.id===id)
      if(!value||!modeAllows(brief.motion,value)||!allowed[i](id)||!limit||used.has(id)||used.size>=limit)
        throw Error('A saved motion no longer fits the task. Draw again.')
      used.add(id)
      entries[i].effects.push(value)
    }
  }
  if(record||!limit)return
  function add(i,groups,explicit=false) {
    if(used.size>=limit||entries[i].effects.length>=2)return
    let ask=question(brief.parts[i].goal+' '+(i===0?brief.offer:''))
    let bag=groups.flatMap(g=>motion[g].map(e=>({group:g,e}))).filter(x=>!used.has(x.e.id)&&allowed[i](x.e.id))
    bag=bag.filter(x=>modeAllows(brief.motion,x.e))
    if(groups.includes('marks'))bag=bag.filter(x=>x.e.event==='hover')
    if(groups.includes('disclose'))bag=bag.filter(x=>x.e.event==='toggle')
    // A row, pair or column is an action target even when it is not in
    // a form. Give one unambiguous operation a chance after the primary
    // workspace family. Never use this for decorative or extra passes.
    const part=brief.parts[i]
    if(!bag.length&&explicit&&part.role==='workspace'&&groups.includes('state')&&
      (part.source==='ui'||part.source==='data')){
      const direct=motion.response.filter(e=>(e.event==='act'||e.event==='toggle')&&allowed[i](e.id))
      if(direct.length===1&&!used.has(direct[0].id))bag.push({group:'response',e:direct[0]})
    }
    if(!bag.length&&!groups.includes('scene')&&!groups.includes('marks')&&!entries[i].effects.length)
      bag=directControl(part,motion,allowed[i],used,brief.motion)
    if(!bag.length)return
    if(!explicit)bag=fresh(bag,x=>!repeated(recent,x.e.id,3))
    const {group,e}=draw(bag,seed+'-track-'+i+'-'+used.size,x=>x.e.id,x=>{
      const fit=ask(x.e)
      const purposeful=x.e.id==='show-faq-minus'&&brief.parts[i].faq===true
      return fit+Number(!packets.has(x.group))*.75+Number(purposeful)*8
    })[0]
    entries[i].effects.push(e)
    used.add(e.id)
    packets.add(group)
  }
  const order=entries.map((_,i)=>i)
  const priority=['help','action','workspace']
  const actions=order.filter(i=>priority.includes(entries[i].role))
  const content=order.filter(i=>!priority.includes(entries[i].role))
  // Keep the response to a direct operation. An evidenced transition
  // gets the next slot wherever its subject occurs. A reading paragraph
  // before that subject must not make its interaction disappear.
  for(const i of actions)add(i,effectRequest(brief,brief.parts[i],entries[i],i,packets),true)
  if(brief.motion!=='calm'&&brief.kind!=='dashboard') {
    for(const i of order)add(i,['scene'],true)
    add(0,['marks'])
  }
  for(const i of content)if(!entries[i].effects.some(e=>e.id.startsWith('pass-')))
    add(i,effectRequest(brief,brief.parts[i],entries[i],i,packets))
}

// A replay ticket contains only catalog IDs and the draw seed. No client
// facts. A seed alone never waives recency or evidence requirements.
export function plan(brief,{seed,recent=[],replay}={}) {
  if(replay) {
    if(replay.v!==1||!Array.isArray(replay.rows)||replay.rows.length!==brief.parts.length||
      !replay.rows.every(r=>r&&typeof r.id==='string'&&(r.reading===undefined||typeof r.reading==='string')&&Array.isArray(r.effects)&&r.effects.length<=2&&r.effects.every(id=>typeof id==='string')))
      throw Error('This replay file does not describe the same number of chapters.')
    seed=replay.seed
  }
  if(!Number.isSafeInteger(seed)||seed<0||seed>0xffffffff)throw Error('Use an unsigned 32-bit seed.')
  const entries=[],path=sequence(brief)
  for(const [index,spec]of brief.parts.entries()){
    const pick=choices(brief,spec,index,seed+'-'+index,recent,entries,replay?.rows[index],path)[0]
    const {rank,id,layoutId,...item}=pick
    // Never pass a source-specific prop or metaphor through a class name.
    entries.push({...item,...item.reading&&{relationship:relationship(item)},id:'book-'+hash('shape/'+index+'/'+layoutId+'/'+pick.wide),layoutId,goal:spec.goal,source:spec.source})
  }
  const type=chooseSheet(brief,recent,seed,replay?.type)
  choreography(brief,entries,recent,seed,replay?.rows)
  const paint=assign(brief,seed,recent,replay?.surface)
  if(paint)entries[0].surface=paint.name
  const ticket={v:1,seed,...(paint?{surface:paint.name}:{}),type:type?.id??null,rows:entries.map(x=>({id:x.layoutId,...(x.reading||x.drawing)&&{reading:x.reading||x.drawing},effects:x.effects.map(e=>e.id)}))}
  return {seed,entries,type,ticket,...(paint?{paint}:{})}
}

// Compare real openings using one set of words and one identity. This is
// a second sketch only. It never advances history or draws new content.
// A spare split and a mere change of ordering are not counterproposals.
export function alternative(brief,selection) {
  const first=selection.entries[0]
  if(first.role!=='hero'||brief.parts[0].source==='type')return
  const contenders=choices(brief,brief.parts[0],0,selection.seed+'-alternate',[],[])
  const second=contenders.find(x=>!x.paired&&relationship(x)!==relationship(first)&&
    (x.shape!==first.shape||x.reading==='seam'||first.reading==='seam'))
  if(!second)return
  const {rank,id,layoutId,...item}=second
  return {...item,id:'book-'+hash('alternative/'+layoutId+'/'+item.wide),layoutId,relationship:relationship(item)}
}
