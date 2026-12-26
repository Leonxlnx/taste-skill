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
  // Responses animate a specific operation. A separate call to action, a
  // negative instruction or an unrelated sentence cannot supply half of it.
  const scope=part.role==='workspace'&&['ui','data'].includes(part.source)
    ?part.goal.split(/[.!?;\n]+/).map(clear).filter(s=>
      !/ (?:no|not|never|avoid|skip|omit|without|don t|doesn t|can t|cannot|mustn t|shouldn t|nicht|nie|kein[enmrs]*|ohne|vermeid\w*) /.test(s))
    :null
  const fits=(id,line)=>rules[id].every(group=>group.some(phrase=>line.includes(' '+phrase+' ')))
  return id=>(id!=='show-faq-minus'||faq)&&Object.hasOwn(rules,id)&&(
    scope&&id.startsWith('respond-')?scope.some(line=>fits(id,line)):fits(id,text))
}
