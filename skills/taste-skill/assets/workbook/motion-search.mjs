import { trackSource } from './track-source.mjs'
// Explicit search broadens what an agent can discover without allowing
// a loose match to put an animation in a generated page.
import { readFileSync } from 'node:fs'
import { catalog, inspect } from './catalog.mjs'
import { needs } from './intent.mjs'
import { compileMotion } from './timeline.mjs'
import { writeNew } from '../../scripts/lib/files.mjs'
import { reserve } from '../../scripts/lib/style-folders.mjs'

const source=file=>readFileSync(new URL(file,import.meta.url),'utf8')
const words=text=>text.normalize('NFC').toLowerCase().replace(/[^\p{L}\d]+/gu,' ').trim()
let dictionary
export function phrases() {
  if(dictionary)return dictionary
  const extra=JSON.parse(source('search-terms.json'))
  dictionary=Object.fromEntries(Object.entries(needs()).map(([id,groups])=>[
    id,[...new Set([...groups.flat(),...(extra[id]??[]).flat()].map(words))]
  ]))
  return dictionary
}

export function search(input,event) {
  if(typeof input!=='string'||input.length>180||!words(input))throw Error('Use a short description of the interaction.')
  if(event!==undefined&&!['toggle','act','hover','scrub','enter','swap'].includes(event))
    throw Error('Use --event toggle, act, hover, scrub, enter or swap.')
  const lookup=phrases(),query=words(input)
  const terms=[...new Set(query.split(' '))]
  const exactId=input.trim().toLowerCase()
  const matches=[]
  for(const [family,items] of Object.entries(catalog().motion))for(const item of items){
    if(event&&item.event!==event)continue
    const {id,job,actors,detail}=item
    if(exactId===id)return [{id,event:item.event,family,total:compileMotion(item).total,job,actors,detail}]
    // Do not match on family prefixes. A search for "link" must
    // not return every recipe for regrouping items.
    const title=words(id.slice(id.indexOf('-')+1)+' '+job)
    const hints=lookup[id]??[]
    const available=new Set([title,...hints].join(' ').split(' '))
    const exact=words(id)===query
    if(!exact&&!terms.every(t=>available.has(t)))continue
    const score=Number(exact)*100+Number(hints.includes(query))*12+
      Number((' '+title+' ').includes(' '+query+' '))*4+
      terms.filter(t=>title.split(' ').includes(t)).length
    const {total}=compileMotion(item)
    matches.push({score,result:{id,event:item.event,family,total,job,actors,detail}})
  }
  return matches.sort((a,b)=>b.score-a.score||a.result.id.localeCompare(b.result.id)).slice(0,3).map(r=>r.result)
}

export function describe(list) {
  if(!list.length)return 'No match. Try fewer words or keep the current interaction.'
  return list.map(r=>[
    r.id+'   '+r.event+'   '+r.total+' ms',
    r.job,...Object.entries(r.actors).map(([name,value])=>'  '+name+' = '+value),r.detail
  ].join('\n')).join('\n\n')
}

export function exportTrack(id) {
  const match=inspect(id)
  if(match.area!=='motion')throw Error('Use the ID of a motion timeline.')
  const track=match.item
  compileMotion(track)
  const module=trackSource(track,source('timeline.mjs'),source('mount.txt'))
  const folder=reserve('.taste-skill/motion')
  writeNew(folder+'/'+track.id+'.mjs',module)
  writeNew(folder+'/'+track.id+'.d.mts',source('timeline.d.mts')+'\n'+source('mount.d.mts'))
  return folder+'/'+track.id+'.mjs'
}
