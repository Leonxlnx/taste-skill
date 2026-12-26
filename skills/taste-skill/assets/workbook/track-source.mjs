// Both export paths use the same installed source and an approved recipe.
// Only data from the catalog is serialized. Never splice in a search query.
export function trackSource(item,runtime,adapter) {
  const {id,job,event,actors,cues,origin,detail}=item
  const data=JSON.stringify({id,job,event,actors,cues,origin,detail},null,2).replaceAll('<','\\u003c')
  return runtime.trimEnd()+'\n\nexport const recipe = '+data+'\n\n'+adapter
}
