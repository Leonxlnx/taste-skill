export { inspectInk } from './ink-probe.mjs'
import { labelScan } from './labels.mjs'
import { chapterScan, chapterReview } from './chapters.mjs'
import { photoScan } from './photos.mjs'
import { frameScan } from './shape.mjs'

// Supplemental review in look.mjs. Never capture words or element IDs.
// One marked location per finding in the report, with a count for repeats.
// A composition is a fact to review in context, never a quality score.
export async function reviewer(run,view,previous,typesetOnly=false) {
  const seen=new Set()
  const wide=view.width>=960
  const mark=(code,where,what)=>{
    const total=view.counts[code]=(view.counts[code]??0)+1
    if(total===1)view.findings.push({level:['collapsed-copy','eyebrow','display-label','italic-title'].includes(code)?'fix':'review',code,where,what})
  }
  if(wide&&!typesetOnly){
    const first=await run(frameScan,{})
    view.opening=first
    const repeat=await run(chapterScan,{})
    const issue=chapterReview(repeat,view.height)
    if(issue)mark('section-repeat',issue.where,issue.what)
    const image=await run(photoScan,{})
    if(image?.where&&image.what){
      const prior=view.findings.find(f=>f.code==='photo-reuse')
      if(prior)Object.assign(prior,image)
      else mark('photo-reuse',image.where,image.what)
    }
    const old=previous?.views.find(v=>v?.width===view.width)?.opening
    const stacked=f=>['header-demo','demo-header'].includes(f?.family)&&f.confidence>=.7
    if(stacked(first)&&stacked(old))
      mark('repeat-stack','opening','A separate heading and wide preview repeat across pages. Reversing their order keeps the same composition. Test a closer view of the actual subject, with room for its action.')
    if(first.pair && (old?.pair||first.body.some(s=>s.pair)))
      mark('repeat-split','opening','Copy and work sit side by side again. Compare the subjects at thumbnail size. Moving the words to the other edge repeats the same opening.')
    else if(first.pair)
      mark('split','opening','Two columns carry the first view. Could the work lead the whole frame? Check that a narrow heading or an empty half did not force the choice.')
  }
  return async()=>{
    const found=await run(labelScan,{typesetOnly})
    for(const result of found) {
      const key=result.check+' '+result.selector
      if(seen.has(key))continue
      seen.add(key)
      mark(result.check,'scroll '+Math.max(0,result.y)+'px',result.message)
    }
  }
}

// A task can restore the original state before the final screenshot.
// Keep the first mismatch per completed checkpoint, without its selector.
export async function checkStep(run,view,step) {
  const [issue]=await run(labelScan,{bindingsOnly:true})
  if(!issue)return
  const code='state-mismatch'
  view.counts[code]=(view.counts[code]??0)+1
  const where='step '+step+' scroll '+Math.max(0,issue.y)+'px'
  view.findings.push({level:'review',code,where,what:issue.message})
}
