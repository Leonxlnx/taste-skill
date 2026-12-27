// Intent is local to a chapter. A noun on another part of the site must
// never bring an unrelated prop into this one. Fit all groups or abstain.
import { readFileSync } from 'node:fs'
let rules
export function needs() {
  return rules??=JSON.parse(readFileSync(new URL('triggers.json',import.meta.url),'utf8'))
}
const clear = s=>' '+s.normalize('NFC').toLowerCase().replace(/[^\p{L}\d]+/gu,' ').trim()+' '
export function intent(brief,index) {
  const part=brief.parts[index]
  const faq=part.faq===true
  // Only a visitor action or inspectable evidence can nominate a track.
  // Never score mention of a subject in the reader, title or category.
  const text=clear(part.goal+(index===0?' '+brief.action:'')+(faq?' FAQ':''))
  const rules=needs()
  // Bind an operation to one affirmative statement about this view. A
  // separate call to action cannot supply the other half of a scene.
  const scopes=part.goal.split(/[.!?;\n]+/).map(clear).filter(s=>
    !/ (?:no|not|never|avoid|skip|omit|without|don t|doesn t|can t|cannot|mustn t|shouldn t|nicht|nie|kein[enmrs]*|ohne|vermeid\w*) /.test(s))
  const workspace=part.role==='workspace'&&['ui','data'].includes(part.source)
  const scene=brief.kind!=='dashboard'&&['normal','showcase'].includes(brief.motion)&&
    part.views>0&&!['help','action','end','pricing'].includes(part.role)
  const fits=(id,line)=>rules[id].every(group=>group.some(phrase=>line.includes(' '+phrase+' ')))
  return id=>{
    if(!Object.hasOwn(rules,id)||(id==='show-faq-minus'&&!faq))return false
    if(id.startsWith('pass-'))return scene&&scopes.some(line=>fits(id,line))
    if(workspace&&id.startsWith('respond-'))return scopes.some(line=>fits(id,line))
    return fits(id,text)
  }
}
