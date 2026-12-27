// Rank complete groups of work before drawing the next shape. A different
// grid ID can still leave the same wide heading above every single image.
import {opposing,part,silhouette} from './grid.mjs'
import {formOf} from './cut.mjs'

// A second desktop drawing of fitted seats, with the same phone order.
// Keep controls in sequence. Do not turn a single picture into two views.
export function redraw(r,spec){
  const focus=['ui','model','data'].includes(spec.source)?/[afctldmnoq]/g:/[afctld]/g
  const focusOrder=s=>[...new Set(s.match(focus))].join('')
  if(!r.phone||r.paired||r.back||!spec.views||r.inline||['end','help'].includes(spec.role))return []
  const works=views(r)
  const [heading,second]=r.order.match(/[hi]/g)||[]
  if(!works.length||works.length>4||!heading||second||spec.role==='compare'&&works.length!==2)return []
  const extra=r.order.replace(/[mnoqdhi]/g,'').split('')
  const result=[]
  const add=(drawing,lines)=>{
    const wide=lines.join('/'),shape=silhouette({wide})
    if(shape!==r.shape&&!opposing({wide})&&focusOrder(wide)===focusOrder(r.phone))
      result.push({...r,wide,shape,form:formOf({wide}),drawing})
  }
  const [a,b,o,q]=works
  if(b&&spec.role!=='compare'&&['photo','work','film'].includes(spec.source)&&!/[alrftc]/.test(r.order)){
    // Each print bridges two rows while the next occupies the other column.
    const lines=[a+heading,a+b]
    if(o)lines.push(o+b)
    if(q)lines.push(o+q)
    if(extra.length)lines.push('pp')
    add('mosaic',lines)
  }
  if(!o&&works.length===Math.min(spec.views,2)){
    // Keep a full-size result or two equal views before the caption.
    const lines=[a.repeat(3)+(b||a).repeat(3)]
    const take=k=>extra.splice(extra.indexOf(k),1)[0]
    const short=extra.find(k=>/[car]/.test(k))
    if(extra.join('')==='l')lines.push(heading.repeat(3)+take('l').repeat(3))
    else lines.push(short?heading.repeat(4)+take(short).repeat(2):heading.repeat(6))
    if(extra.includes('p')&&extra.includes('l'))lines.push(take('p').repeat(3)+take('l').repeat(3))
    if(extra.includes('p')&&extra.includes('a'))lines.push(take('p').repeat(4)+take('a').repeat(2))
    if(extra.length<=1&&!/[acr]/.test(extra.join(''))){
      if(extra[0])lines.push(extra[0].repeat(6))
      add('below',lines)
    }
  }
  return result
}

const keep=(pool,f)=>{
  const left=pool.filter(f)
  return left.length?left:pool
}
function preferRange(pool,f){
  const options=pool.filter(f)
  return new Set(options.map(r=>r.shape)).size>1?options:pool
}
const views=r=>r.order.match(/[mnoqd]/g)||[]
const title=/[ih]/
const material=/[mnoqd]/
const stripe=r=>!r.back&&r.wide.split('/').every(s=>new Set(s).size===1)
const band=r=>{
  if(!r||r.back)return false
  const lines=r.wide.split('/')
  const h=lines.findIndex(s=>title.test(s))
  const subject=material.test(r.order)?material:/[tfl]/
  return h>=0&&h<lines.findIndex(s=>subject.test(s))
}
const spread=r=>{
  if(r.paired||r.back||/[alrftc]/.test(r.order))return false
  const lines=r.wide.split('/')
  return lines.some(s=>title.test(s)&&/[mnoq]/.test(s))&&
    lines.some(s=>!title.test(s)&&new Set(s.match(/[mnoq]/g)).size>=2)&&
    views(r).every(k=>part(r,k)>=(views(r).length===4?.25:.30))
}
function level(r){
  const [a,b]=views(r)
  return !r.back&&b&&part(r,a)===part(r,b)&&part(r,a)>=.4&&
    r.wide.split('/').some(s=>s.includes(a)&&s.includes(b))
}
const clean=r=>!r.back&&!r.paired&&!r.wide.split('/').some(s=>s.includes('l')&&/[mnoqd]/.test(s))
export function middle(pool,brief,spec,chosen,path) {
  const {role,source,views:n}=spec
  if(!chosen.length||brief.kind==='dashboard'||['end','help'].includes(role))return pool
  const last=chosen.findLast(r=>!r.inline),i=chosen.length
  const joined=j=>path[j]?.joined&&['proof','compare','process'].includes(brief.parts[j].role)
  if(!last)return pool
  if(n){
    // Leave the shape of an adjacent booking or action to that decision.
    if(![i,i+1].some(j=>path[j]?.joined&&!joined(j))){
      const seen=new Set(pool.map(r=>r.shape))
      const extra=pool.flatMap(r=>redraw(r,spec))
      pool=pool.concat(extra.filter(r=>!seen.has(r.shape)||joined(i+1)&&r.drawing==='below'))
    }
    pool=keep(pool,r=>views(r).length||source==='data'&&r.order.includes('t'))
    if(n===1)pool=keep(pool,r=>views(r).some(k=>part(r,k)>=.5)||source==='data'&&r.order.includes('t')&&!views(r).length)
    if(role==='compare'&&n>=2&&source!=='data'){
      pool=keep(pool,level)
      // Prefer the same vertical tracks too, without making one shape mandatory.
      pool=pool.map(r=>{
        const [a,b]=views(r)
        const same=b&&r.wide.split('/').every(s=>s.includes(a)===s.includes(b))
        return same&&r.rank!=null?{...r,rank:r.rank+2}:r
      })
      if(['photo','work'].includes(source))pool=preferRange(pool,r=>!/[lt]/.test(r.order))
    }
    if(n===2)pool=keep(pool,r=>views(r).every(k=>part(r,k)>=.30))
    if(n>1&&role==='demo')pool=keep(pool,r=>r.order.includes('c'))
    if(n===1&&role==='demo')pool=keep(pool,r=>!/[lf]/.test(r.order)&&r.order.includes('c'))
    if(joined(i+1))pool=keep(pool,r=>clean(r)&&title.test(r.order))
    if(joined(i)){
      // Preserve a name for the shared scene. Let its consequence follow directly.
      pool=keep(pool,r=>clean(r)&&title.test(r.order)!==title.test(last.order)&&
        !/[flrt]/.test(r.order)&&views(r).length===Math.min(n,2)&&views(r).every(k=>part(r,k)>=.33))
    }else if(n>=2&&['photo','work'].includes(source)&&
      ['process','casework','story','gallery','proof','feature','resource','service'].includes(role)&&
      (band(last)||last.role==='compare'||!title.test(last.order))&&!chosen.slice(-2).some(spread)){
      // One work crosses the heading. Another shares its row.
      pool=preferRange(pool,r=>spread(r)&&views(r).length===n)
    }
    if(band(last))pool=keep(pool,r=>!band(r))
  }
  // Retire recent silhouettes before asking for a different row structure.
  if(n)pool=keep(pool,r=>!chosen.slice(-4).some(o=>o.shape===r.shape))
  // A title alone does not count as a stack of evidence.
  if((last.role!=='hero'||last.source!=='type')&&stripe(last)&&(n||['people','pricing','event'].includes(role)))pool=keep(pool,r=>!stripe(r)&&
    (n||/[tlfr]/.test(r.order))&&!/^[hi]$/.test(r.order))
  if(!n&&band(last))pool=keep(pool,r=>!band(r)&&/[ltfr]/.test(r.order)&&!r.paired)
  pool=keep(pool,r=>r.shape!==last.shape)
  if(last.form==='work-first')pool=keep(pool,r=>r.form!=='work-first'&&r.form!=='flank')
  // A list can support a working view, but it need not compete with it.
  if(n)pool=pool.map(r=>r.order.includes('l')&&r.rank!=null?{...r,rank:r.rank-1}:r)
  return pool
}
