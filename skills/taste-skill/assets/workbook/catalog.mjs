// Load plain data from the installed kit. User input never becomes a path.
import { readFileSync } from 'node:fs'
import { sectionNames } from './sections.mjs'
import { order, paired, silhouette } from './grid.mjs'

const packets = {
  layouts:'hero-tech hero-scene feature-product feature-life proof gallery process help visit pricing workspace action people end '+sectionNames.join(' '),
  motion:'marks response disclose state data compare gallery group scene type',
  type:'apps service material culture'
}
const collections=new Map()
function read(area) {
  if (!Object.hasOwn(packets,area)) throw Error('Unknown collection')
  if(!collections.has(area)){
    const groups={}
    for(const file of packets[area].split(' ')){
      const members=JSON.parse(readFileSync(new URL(area+'/'+file+'.json',import.meta.url),'utf8'))
      const target = file.split('-')[0]
      const rows = groups[target]??=[]
      for (const row of members) {
        if(area==='layouts'){
          const sequence=order(row)
          rows.push({...row,shape:silhouette(row), paired:paired(row), order:sequence.join(''),
            pictures:sequence.filter(s=>'mnoq'.includes(s)).length})
        }else rows.push(row)
      }
    }
    collections.set(area,groups)
  }
  return collections.get(area)
}
export function catalog() {
  return {layouts:read('layouts'),motion:read('motion'),type:read('type')}
}
export function inspect(id) {
  for(const [area,packets] of Object.entries(catalog())){
    for(const [role,rows] of Object.entries(packets)){
      const item=rows.find(t=>t.id===id)
      if(item)return {area,role,item}
    }
  }
  throw Error('Unknown workbook entry. Use an ID from the local library.')
}
