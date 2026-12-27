// Transfer motion around the work the caller already has. Never copy demo assets.
import { readFileSync } from 'node:fs'
import { reserve } from '../../scripts/lib/style-folders.mjs'
import { writeNew } from '../../scripts/lib/files.mjs'

const options=[
  ['crossing','Follow a detail from one section into its neighbour on scroll.','Two visible anchors on the same subject and a clear path between them.','crossing.mjs crossing.d.mts crossing.css'],
  ['focus','Open a crop into the whole photograph and return through the same crop.','One image per item with a reason to reveal the surroundings.','carry-detail.mjs carry-detail.d.mts carry-detail.css geometry.mjs'],
  ['preview','Show two real edits once. Let the visitor take over at any moment.','An editable local example with no side effects or saved user input.','live-result.mjs live-result.d.mts'],
  ['emphasis','Move the stress in a line to change its meaning.','A short phrase and a distinct interpretation for each selectable word.','emphasis.mjs emphasis.d.mts emphasis.css']
]

export function transitions(){
  return options.map(([name,action,needs])=>({name,action,needs}))
}

export function exportTransition(name){
  const entry=options.find(([id])=>name===id)
  if(!entry)throw Error('Choose a transition from --transitions.')
  const dir=new URL('./transitions/'+name+'/',import.meta.url)
  const sources=['README.md',...entry[3].split(' ')].map(file=>[file,readFileSync(new URL(file,dir))])
  const folder=reserve('.taste-skill/transition-'+name)
  for(const [file,data]of sources)writeNew(folder+'/'+file,data)
  return folder+'/README.md'
}

export function handoff(brief){
  if(!brief.carry||!['normal','showcase'].includes(brief.motion)||brief.kind==='dashboard')return ''
  const {rows}=brief.carry
  for(let i=1;i<rows.length;i++){
    const a=rows[i-1],b=rows[i]
    if(b!==a+1)continue
    if([a,b].every(n=>['photo','work'].includes(brief.parts[n].source)))
      return 'If a detail in line '+(a+1)+' explains line '+(b+1)+', track it between the two views with --transition crossing. Keep the route clear of words and controls.'
  }
  return ''
}
