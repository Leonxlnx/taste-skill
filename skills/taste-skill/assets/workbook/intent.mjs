// Intent is local to a chapter. A noun on another part of the site must
// never bring an unrelated prop into this one. Fit all groups or abstain.
import { readFileSync } from 'node:fs'
let rules
export function needs() {
  return rules??=JSON.parse(readFileSync(new URL('triggers.json',import.meta.url),'utf8'))
}
const clear = s=>' '+s.normalize('NFC').toLowerCase().replace(/[^\p{L}\d]+/gu,' ').trim()+' '
const staticRequest=/ (?:(?:avoid|skip|omit|disable|no|never|do not use|don t use) (?:animation\w*|motion|effects?|transitions?)|keep .{1,45} (?:still|static)|static only|nicht animieren|keine? (?:bewegung|animationen?)) /
const refused=/ (?:never|avoid|skip|omit|not|no|none|without|don t|doesn t|can t|cannot|mustn t|shouldn t|nicht|nie|kein[enmrs]*|ohne|vermeid\w*) /
const description=/ (?:static|still image|screenshots?|example image|image of|reference image|articles?|guide|tutorial|report|documentation|glossary|instructions|history of|explaining|describe|explain|labels|bildschirmfoto|beispielbild|anleitung|dokumentation|erklär\p{L}*) /u
const control=/ (?:open|close|expand|collapse|drag|focus|toggle|switch|change|update|reveal|restore|pin|hide|return|hover|öffne\p{L}*|zeige\p{L}*|klapp\p{L}*|zieh\p{L}*|wechsel\p{L}*|schließ\p{L}*) /u
export function modeAllows(level,e){
  if(level==='calm')return ['toggle','act'].includes(e.event)
  if(level==='normal')return e.id.startsWith('pass-')||['toggle','act','hover','swap'].includes(e.event)
  return level==='showcase'
}
// Excluding an action and describing an error state are different. The
// vocabulary includes phrases like “no results found” and “skip one”.
function affirmative(groups,s) {
  if(!groups.every(group=>group.some(phrase=>s.includes(' '+phrase+' '))))return false
  if(!refused.test(s))return true
  for(const group of groups)for(const phrase of group)
    if(refused.test(' '+phrase+' '))s=s.replaceAll(' '+phrase+' ',' ')
  return !refused.test(s)
}
export function intent(brief,index) {
  const part=brief.parts[index]
  const faq=part.faq===true
  const rules=needs()
  // The reader, offer, title and any other sentence cannot supply a missing actor.
  const statements=part.goal.split(/[.!?;\n]+/).map(clear)
  const scene=brief.kind!=='dashboard'&&['normal','showcase'].includes(brief.motion)&&
    part.views>0&&!['help','action','end','pricing'].includes(part.role)
  const still=staticRequest.test(clear(part.goal))
  const allowed=id=>{
    if(!Object.hasOwn(rules,id)||still)return false
    if(id==='show-faq-minus'||faq)return id==='show-faq-minus'&&faq
    if(id.startsWith('pass-')&&!scene)return false
    return statements.some(s=>affirmative(rules[id],s))
  }
  allowed.direct=e=>allowed(e.id)&&rules[e.id].length>1&&statements.some(s=>
    !description.test(s)&&control.test(s)&&affirmative(rules[e.id],s)&&
    (e.event!=='hover'||/ (?:hover|focus|fokus) /.test(s)))
  return allowed
}
// Require a single requested control. A layout alone never adds a new one.
export function directControl(row,motion,eligible,used,level){
  if(!['hero','workspace','demo','configurator'].includes(row.role)||!['ui','data'].includes(row.source)||!row.views)return []
  if(!['normal','showcase'].includes(level))return []
  const candidates=[]
  for(const group of ['disclose','marks','response']){
    for(const e of motion[group]){
      if(e.event!=='toggle'&&!(group==='response'&&e.event==='swap')&&!(group==='disclose'&&(e.event==='hover'||level==='showcase'&&e.event==='scrub')))continue
      if(eligible.direct(e))candidates.push({group,e})
    }
  }
  return candidates.length===1&&!used.has(candidates[0].e.id)?candidates:[]
}
