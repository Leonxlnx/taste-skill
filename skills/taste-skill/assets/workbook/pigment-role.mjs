// When there is one reference swatch we can vary the amount of color
// without picking new hues. Approved brand palettes never enter this draw.
import {paintTools} from '../../scripts/lib/paint-engine.mjs'
import {hash,repeated} from './record.mjs'
import {parchment} from './surface.mjs'

const paint=paintTools()
const black='#000000', white='#ffffff'
const ratio=paint.contrast
const dark=c=>ratio(c,white)>ratio(c,black)

export function studies(brief){
  if(!brief.brand&&brief.basis&&brief.studies)return brief.studies
  const key=brief.swatch
  if(!key||brief.brand)return []
  const [L,a,b]=paint.lab(paint.decode(key)),c=Math.hypot(a,b)
  const dye=(t,limit)=>{
    const portion=c<.008?0:Math.min(1,limit/c)
    return paint.display([t,a*portion,b*portion])
  }
  const high=dye(.986,.006),deep=dye(.169,.026)
  const desk=brief.kind==='dashboard',quiet=brief.voice==='quiet'
  const technical=brief.kind==='software'||brief.voice==='technical'
  const large=!desk&&!quiet&&(!technical||brief.motion==='showcase')
  const history=[]
  function add(name,paper,ink,hit,note){
    if(brief.colors.dark!==undefined&&dark(paper)!==brief.colors.dark)return
    if(parchment(paper)||history.some(s=>s.colors.paper===paper))return
    if(ratio(ink,paper)<9)ink=paint.ink(paper,ink,10,.065)
    if(ratio(ink,paper)<7)return
    // Preserve legible controls when the mark is close to the ground.
    const accent=ratio(hit,paper)>=3?hit:ink
    history.push({name,colors:{paper,ink,accent},note})
  }
  // Alternate which part of the subject carries identity. The surface
  // stays continuous even as the scale and density of the work change.
  add('print',white,deep,key,'Let the changing detail carry color. Keep the open ground white.')
  add('low',dye(L<.4?.21:.255,desk?.018:.045),high,key,'Carry the shadow color of the work to the edges. Keep quiet controls readable against it.')
  if(c>=.035&&!desk){
    if(!technical||!quiet){
      const onPaper=paint.ink(high,key,9,.22)
      if(Math.hypot(...paint.lab(paint.decode(onPaper)).slice(1))>=.05)
        add('letter',high,onPaper,onPaper,'Let the words and controls carry the pigment. Keep it through the closing view.')
    }
    const tone=dye(large?.845:.903,large?.112:.06)
    add('tint',tone,deep,deep,'Use the lighter tint as the page itself. Work directly on it with dark type and controls.')
    if(large){
      const shade=dye(L<.395?Math.max(.285,L):.435,.185)
      const bright=dye(L>.81?Math.min(.92,L):.81,.22)
      const use=L<.585?shade:bright
      add('field',use,dark(use)?high:deep,dark(use)?high:deep,
        'Carry a full color field through the page. Cut the work out against it. Reserve the opposite ink for action and type.')
    }
  }
  return history
}

export function assign(brief,seed,recent,exact){
  const pool=studies(brief)
  if(exact!==undefined){
    const same=pool.find(x=>x.name===exact)
    if(!same)throw Error('The saved color role no longer fits. Start a new workbook.')
    return same
  }
  let choices=pool
  for(const n of [1,2,3]){
    const fresh=choices.filter(t=>!repeated(recent,'surface/'+t.name,n))
    if(fresh.length)choices=fresh
  }
  if(brief.basis)return choices[0]
  const score=t=>hash(seed+'/surface/'+t.name)
  return choices.sort((a,b)=>score(b)-score(a))[0]
}
