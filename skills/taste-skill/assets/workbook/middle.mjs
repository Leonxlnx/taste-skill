// Rank complete groups of work before drawing the next shape. A different
// grid ID can still leave the same wide heading above every single image.
import {part} from './grid.mjs'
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
    pool=keep(pool,r=>views(r).length||source==='data'&&r.order.includes('t'))
    if(n===1)pool=keep(pool,r=>views(r).some(k=>part(r,k)>=.5)||source==='data'&&r.order.includes('t'))
    if(role==='compare'&&n>=2&&source!=='data'){
      pool=keep(pool,level)
      if(['photo','work'].includes(source))pool=preferRange(pool,r=>!/[lt]/.test(r.order))
    }
    if(n===2)pool=keep(pool,r=>views(r).every(k=>part(r,k)>=.30))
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
  if(stripe(last)&&(n||['people','pricing','event'].includes(role)))pool=keep(pool,r=>!stripe(r)&&
    (n||/[tlfr]/.test(r.order))&&!/^[hi]$/.test(r.order))
  return pool
}
