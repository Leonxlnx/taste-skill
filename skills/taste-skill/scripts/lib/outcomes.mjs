// Check independently observed results from a local UI test. A click alone
// cannot establish receipt, a saved record or a correct recommendation.
// Retain case numbers and fixed diagnostics only. Never return the input.
const key=x=>typeof x==='string'&&x.trim()===x&&x.length>0&&x.length<=160
const record=x=>x!==null&&typeof x==='object'&&!Array.isArray(x)
const bool=x=>typeof x==='boolean'
const targets=new Set(['calendar','file','storage','message','order','booking','other'])
function checkRank(sample,require){
  const {order,picked,rows}=sample
  require(order==='max'||order==='min','Set order to min or max.')
  require(picked===null||key(picked),'Use a picked ID or null for no result.')
  require(Array.isArray(rows)&&rows.length<=25000,'Provide all rows, up to 25,000 per case.')
  const ids=new Set()
  let eligible=0,best=0,displayValue,missing=false
  for(const row of rows){
    require(record(row)&&key(row.id)&&!ids.has(row.id),'Use a unique string ID for each row.')
    ids.add(row.id)
    require(bool(row.eligible),'Determine eligibility for every row independently.')
    if(!row.eligible)continue
    require(row.value===null||Number.isFinite(row.value),'Use one finite number per eligible row, or null if unknown.')
    if(row.value===null){missing=true;continue}
    if(!eligible||(order==='min'?row.value<best:row.value>best))best=row.value
    if(row.id===picked)displayValue=row.value
    eligible++
  }
  if(missing)return ['An eligible value is unknown. Qualify or remove the ranking claim.']
  if(!eligible)return picked===null?[]:['The chosen result survives an empty filter.']
  if(picked===null)return ['A valid option exists but the page reports no match.']
  if(displayValue===undefined)return ['The chosen ID is missing or fails a constraint.']
  return displayValue===best?[]:['A different eligible row beats the displayed result. Compare the entire set in the stated unit.']
}
function checkEffect(sample,require){
  const {target,requested,confirmed,success,discarded=false}=sample
  require(targets.has(target),'Name a supported destination.')
  require(key(requested)&&(confirmed===null||key(confirmed)),'Use a choice ID and a verified receipt ID, or null when unconfirmed.')
  require(bool(success)&&bool(discarded),'Set success and any discarded flag from the visible state.')
  const issues=[]
  if(confirmed!==null&&confirmed!==requested)issues.push('The destination reflects a different selection or revision.')
  if(confirmed!==requested&&success)issues.push(target==='calendar'?
    'Calendar import is unconfirmed. Describe the file or calendar link actually available.':
    'The screen announces completion without confirmation from the requested destination.')
  if(confirmed!==requested&&discarded)issues.push('Restore the original work on failure. Keep the unconfirmed choice available for retry.')
  if(confirmed===requested&&!success)issues.push('The destination accepted this choice but the visible result does not reflect it.')
  return issues
}
export function checkOutcomes(cases){
  if(!Array.isArray(cases)||!cases.length||cases.length>200)
    throw Error('Provide 1 to 200 independent outcome cases.')
  const findings=[]
  let ranks=0,effects=0,failed=0
  for(let i=0;i<cases.length;i++){
    const sample=cases[i]
    const require=(ok,message)=>{if(!ok)throw Error('Outcome '+(i+1)+'. '+message)}
    require(record(sample)&&(sample.type==='rank'||sample.type==='effect'),'Use type rank or effect.')
    const rank=sample.type==='rank'
    if(rank)ranks++
    else effects++
    const issues=rank?checkRank(sample,require):checkEffect(sample,require)
    if(issues.length)failed++
    for(const text of issues)findings.push({index:i+1,text})
  }
  return {ranks,effects,failed,findings}
}
