// A detail can change function without changing identity. This is a
// relationship between real decisions. Never synthesize steps for length.
export function sequence(brief) {
  const {carry,parts}=brief
  if(!carry)return []
  const {rows}=carry
  const path=[]
  for(const [j,i] of rows.entries()){
    const current=parts[i],prev=parts[rows[j-1]]
    const adjacent=!!j && rows[j-1]+1===i
    const end=j===rows.length-1
    // A close pair shares space. Never pull a later section into the cover.
    const joined=adjacent&&i>1&&brief.kind!=='dashboard'
    const intro=!j
    const role=current.role
    const image=['photo','work','film','model'].includes(current.source)
    const phase=intro?'start':end?'result':'follow'
    let move
    if(intro){
      move=image?'Show the whole subject. Make one identifying detail easy to find.':
        'Use one recognizable example. Put the first action on the object it changes.'
    }else if(role==='pricing'){
      move='Derive the amount from that choice. Show the rate, units and quantity with the total. Keep assumptions and extra charges in view.'
    }else if(role==='action'){
      move='Keep the actual result and its conditions in reach of the action. Match the confirmation or file to the last change.'
    }else if(role==='visit'){
      move='Make times and prices comparable before selecting. Keep directions with that visit.'
    }else if(end&&!image){
      move='Keep the actual result and its conditions in reach. Verify the last change through this step.'
    }else if(image){
      move=prev.source===current.source?'Keep the subject recognizable. Move in to a new detail or out to its context. Do not repeat the opening crop.':
        'Show exactly where that choice matters in the real image. Keep the deciding detail legible on a phone.'
    }else if(current.source==='data'){
      move='Follow the same record into its comparison. Keep units and reference scale stable when a value changes.'
    }else if(current.source==='ui'){
      move='Show the selected state doing the next job at reading size. Bring the changed part forward and drop the earlier chrome.'
    }else{
      move='Answer the next doubt about that selection. Keep the answer next to the evidence.'
    }
    const link=joined?'Share the preceding frame. Skip another big introduction. ':
      !intro&&!adjacent?'Restore just enough context to recognize it. ':''
    path[i]={phase,joined,step:j+1,note:link+move}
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
