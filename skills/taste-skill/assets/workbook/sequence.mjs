import { resultNote } from './closing.mjs'

// Following an object links state. Only a related decision shares space.
// When the next pair is stronger, keep the middle view with its result.
function affinity(a,b) {
  if(b.role==='help'&&!b.faq)return 5
  if(a.role==='help'||b.role==='help')return 0
  if(a.role==='configurator'&&['compare','pricing','proof','metrics'].includes(b.role))return 4
  if(['pricing','event','visit','collection'].includes(a.role)&&['booking','action','configurator'].includes(b.role))return 4
  if(['demo','workspace','process','feature','usecase','gallery'].includes(a.role)&&
    ['compare','proof','metrics'].includes(b.role))return 3
  if(['demo','feature','integration','workspace'].includes(a.role)&&b.role==='process')return 2
  if(b.role==='action'&&a.role!=='action')return 1
  return 0
}

export function sequence(brief) {
  const {carry,parts}=brief
  if(!carry)return []
  const {rows}=carry
  const path=[]
  const score=j=>{
    const i=rows[j]
    return brief.kind!=='dashboard'&&i>1&&rows[j-1]===i-1?affinity(parts[i-1],parts[i]):0
  }
  for(const [j,i] of rows.entries()){
    const current=parts[i],prev=parts[rows[j-1]]
    const end=j===rows.length-1
    const weight=score(j)
    const joined=weight>0&&!path[i-1]?.joined&&weight>=score(j+1)
    const phase=!j?'start':end?'result':'follow'
    const {role,source}=current
    let note=''
    if(role==='pricing'){
      note='Show the rate, units and any extras that apply. Use only billable quantities and options in the calculation.'
    }else if(role==='action'){
      note='Place the action beside the current result. Check the confirmation after an edit.'
    }else if(role==='visit'){
      note='Keep directions and opening times with the selected place.'
    }else if(role==='end'){
      // The closing view already has a material-specific instruction.
    }else if(!j){
      note=current.views?'Establish a detail the reader will recognize later.':'Keep the first choice easy to identify.'
    }else if(rows[j-1]+1!==i){
      note='Restore the selected item without restating the introduction.'
    }else if(['photo','work','film'].includes(source)&&role!=='compare'){
      note=prev.source===source?'Change scale. Show what the earlier crop left out.':
        'Show where the choice matters. Keep that detail legible on phones.'
    }else if(source==='ui'&&prev.source!=='ui'){
      note='Bring the selected item to its new control. Drop unrelated chrome.'
    }else if(source==='data'&&prev.source!=='data'&&role!=='metrics'){
      note='Keep the same record identifiable in the comparison.'
    }else if(end&&role!=='help'){
      note='Check that the last edit survives here.'
    }
    if(end){
      const resolution=resultNote(brief,i)
      if(resolution)note=role==='pricing'?note+' '+resolution:resolution
    }
    path[i]={phase,joined,step:j+1,note}
  }
  return path
}

export function linkHTML(html,turn) {
  if(!turn)return html
  const joined=turn.joined?' wb-follow':''
  return html.replace('class="wb-region"','class="wb-region'+joined+'" data-journey="'+turn.phase+'"')
}

export const linkCSS=[
  '/* Keep adjacent views of the same subject together. Both remain in reading order. */',
  '.wb-region:has(+ .wb-follow) > .wb-frame { padding-block-end: 0; }',
  '.wb-region.wb-follow > .wb-frame { padding-block-start: var(--wb-join, clamp(1.5rem, 3.5cqi, 4rem)); }',
  ''
].join('\n')
