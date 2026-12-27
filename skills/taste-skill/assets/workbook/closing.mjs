// The last view resolves the reader's job. Never introduce a second
// contact form, fictitious route or change of palette to fill the page.
export function finishNote(row,spec,turn) {
  if(row.role!=='end')return ''
  if(!spec.finish)return 'Give the identity and routes room. Let a detail from the work lead back to it. No new task.'
  const has=k=>[...k].some(c=>row.order.includes(c))
  if(turn&&/^(ui|data|model)$/.test(row.source))
    return 'Show the current result. Keep it beside its action on phones. Let the reader revise it without losing their other choices.'
  if(has('d')||has('t')&&row.source==='data')
    return 'Finish on the real output. Keep the deciding detail and the action in one glance. Verify the result after an edit.'
  if(has('m')&&['work','photo','film'].includes(row.source)){
    if(has('n'))return 'Finish on the relationship between the views. Carry a recognizable detail across them. Keep their order on phones.'
    if(row.back)return 'Let the final view reach the page edge. Keep its subject clear of the useful links. Move text below on a tight crop.'
    return 'Let the final view set the scale. Show what could only be seen after the earlier choice. Keep credit or destination with the work.'
  }
  if(has('f'))return 'End on the real form. Keep conditions, feedback and a retry in its space. If the form exists above, use it once.'
  if(has('tlnr'))return 'Make the information needed to act easy to find here. Keep necessary times, costs or credits with their destination.'
  if(turn)return 'Bring the actual selection and terms into the next step. Preserve them on return.'
  return 'Finish with the useful destination in the page’s own typography. Merge it with the last action if they would repeat.'
}

// Find the consequence where the author put it. A page may continue
// with unrelated pricing, credits or reading after a complete task.
export function resultNote(brief,index) {
  const {carry,parts,kind}=brief
  if(!carry||kind==='dashboard'||index!==carry.rows.at(-1))return ''
  const {role,source}=parts[index]
  if(['end','help','newsletter','careers','trust'].includes(role))return ''
  const art=carry.rows.some(i=>['work','photo','film'].includes(parts[i].source))
  if(role==='contact'||role==='booking'){
    if(art)return 'Place the actual chosen work beside the enquiry. Preserve the choice and editable details on return.'
    return 'Keep the chosen option and any cost in the confirmation. Let the visitor correct one field without retyping the rest.'
  }
  if(role==='pricing')return 'Use the actual quantity or option in the calculation. Check how a second choice affects the total.'
  if(role==='action'||role==='configurator')
    return 'Use the chosen version here. Make its distinguishing detail visible before the visitor commits.'
  if(role==='visit'||role==='event')return 'Keep the relevant place or event with its date and practical details when the selection changes.'
  if(role==='resource')return 'Open at the exact source behind the current choice if one exists. Keep a way back to that choice.'
  if(role==='metrics')return 'Let the reader trace an aggregate back to a contributing example. Preserve the comparison basis after edits.'
  if(role==='compare')return 'Compare against the current choice. Hold the shared features still so the difference is obvious.'
  if(['ui','data','model'].includes(source))
    return 'Show which part of the actual result changed. Keep unaffected details stable when the visitor tries again.'
  if(art&&source!=='type')return 'Return to that exact subject at a revealing distance. Keep the distinguishing detail on phones.'
  return ''
}
