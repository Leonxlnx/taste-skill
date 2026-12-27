// The last view resolves the reader's job. Never introduce a second
// contact form, fictitious route or change of palette to fill the page.
export function finishNote(row,spec,turn) {
  if(row.role!=='end')return ''
  if(!spec.finish)return 'Give the identity and existing routes room. Link back to a useful action if needed. No new task.'
  const has=k=>[...k].some(c=>row.order.includes(c))
  if(turn&&/^(ui|data|model)$/.test(row.source))
    return 'Keep the changed result here. Place its action next to it on phones. Reuse the live view if it already does that job.'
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
