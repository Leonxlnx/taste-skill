// Optional lookup by action, independent of automatic scene selection. A near
// match is a question for the author. Never mount or export an approximation.
import { readFileSync } from 'node:fs'
import { scenes } from './scenes.mjs'

const common=new Set(('the this next that those these their they then for from with still can does any where what will should could your have works into again after stay other keeps just only there using every same first when before like one see which you how show change made currently look create switching sometimes auch bei sehen zeigt statt dann soll sind einen eines einer ein eine einmal beim die mit kann wir ihm des zur aus den von immer vor auf das schaue zum jeder sich man nur unser neue dem und wie werden sein was dass bleibt uber mir etwas einem fur wenn durch jetzt oder nach deine').split(' '))
const normalize=s=>s.toLowerCase().normalize('NFKD').replace(/\p{M}/gu,'').replaceAll('ß','ss')
const tokens=s=>(normalize(s).match(/[a-z0-9]+/g)||[]).filter(t=>t.length>=3&&!common.has(t))

// Allow inflected words and compounds. Short fragments cannot outvote
// whole words. A term repeated in several fields counts only once per axis.
function match(a,b){
  if(a===b)return 1
  const n=Math.min(a.length,b.length)
  if(n<4)return 0
  if(a.startsWith(b)||b.startsWith(a))return n*1.6>=Math.max(a.length,b.length)?0.91:0.62
  if(n>=5&&(a.includes(b)||b.includes(a)))return 0.71
  let i=0
  while(i<n&&a[i]===b[i])i++
  return i>=Math.max(4,n-2)?0.72:0
}

let store
function vocabulary(){
  if(store)return store
  const cards=JSON.parse(readFileSync(new URL('scene-terms.json',import.meta.url),'utf8'))
  const facts=new Map(scenes().map(s=>[s.name,s.needs]))
  const counts=new Map()
  const records=cards.map(({id:name,question,material,operation,outcome,avoid})=>{
    if(!facts.has(name))throw Error('Missing matching scene.')
    const fields=[material,operation,outcome,avoid].map(s=>s.split('|').map(tokens))
    for(const word of new Set(fields.flat(2)))counts.set(word,(counts.get(word)||0)+1)
    return {name,question,needs:facts.get(name),fields}
  })
  return store={records,counts}
}
function rank(fields,matched){
  const words=new Map()
  const weights=fields.map((group,i)=>{
    const seen=new Map()
    let bonus=0
    for(const phrase of group){
      const ids=new Set()
      for(const term of phrase){
        const hit=matched.get(term)
        if(!hit)continue
        const {word,value}=hit
        ids.add(word)
        if(i!==3&&value>(words.get(word)||0))words.set(word,value)
        if(value>(seen.get(word)||0))seen.set(word,value)
      }
      if(phrase.length>=2&&ids.size===phrase.length)bonus=Math.max(bonus,ids.size-1)
    }
    const [a=0,b=0]=[...seen.values()].sort((a,b)=>b-a)
    return i===3?(bonus?2.45:a+0.6*b):Math.min(1.7,a+b*0.42+bonus*0.4)
  })
  if(words.size<2)return 0
  const strength=[...words.values()].sort((a,b)=>b-a).slice(0,6).reduce((a,b)=>a+b,0)
  return weights[0]*0.95+weights[1]*0.82+weights[2]*1.07+strength*0.62-weights[3]
}

export function findScenes(goal){
  if(typeof goal!=='string'||!goal.trim()||goal.length>360||/[\0-\x1f\x7f]/.test(goal))
    throw Error('Use a short description of the interaction, up to 360 characters.')
  const query=[...new Set(tokens(goal))]
  const {records,counts}=vocabulary()
  const matched=new Map()
  for(const [term,n]of counts){
    let best=0,word
    for(const q of query){
      const f=match(q,term)
      if(f>best){best=f;word=q}
    }
    if(word)matched.set(term,{word,value:best/Math.sqrt(n)})
  }
  return records.map(({fields,...suggestion})=>({suggestion,score:rank(fields,matched)}))
    .filter(r=>r.score>=2.6).sort((a,b)=>b.score-a.score).slice(0,3).map(r=>r.suggestion)
}

export function prompts(hits){
  return hits.length?['Only use an example when the answer is yes and the material exists.',
    ...hits.map(({name,question,needs})=>name+'   '+question+'\n  '+needs)].join('\n'):
    'No close example. Build the change the visitor needs using their own material.'
}
