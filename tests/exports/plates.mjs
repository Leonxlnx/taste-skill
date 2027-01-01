// Contact sheets use unedited desktop frames of the installed templates. This
// optional developer step writes into a new directory, never the active package.
import { require, batch, filesFor, setup, launch, wait, open } from './harness.mjs'
const sharp=require('sharp')
const {rows,engine,save}=batch('plates','N28,N32,N46,N27,M04,M08,C24,V001,T001,T017,L04')
// The text previews use the public scrub API for the chosen contact frame.
// Keep the original module, fonts and settings intact.
const frameAt={
  T004:.7,T007:.82,T010:.82,T013:.29,T014:.57,T015:.95,T016:.15,T017:.57,
  T019:.29,T021:.7,T023:.43,T025:.7,T027:.15,T030:.43,T031:.57,T032:.7,
  T034:.43,T036:.43,T039:.29,T044:.7,T046:.29,T049:.7,T051:.7,T054:.57,
  T055:.43,T056:.7,T059:.82,T062:.57,T063:.43,T068:.7,T069:.82,T071:.43,
  T072:.7,T074:.57,T084:.57,T086:.29,T087:.82,T090:.7,T093:.29,T097:.29,
  T098:.7,T100:.82
}
const log=[],issues=[]
let browser
async function take(page) {
  const visual = await page.screenshot({type:'png',timeout:12000})
  const bytes = await sharp(visual).resize(576).removeAlpha().webp({quality:82}).toBuffer()
  const stats = await sharp(bytes).stats()
  const sd = +Math.max(...stats.channels.map(c=>c.stdev)).toFixed(2)
  return {bytes,sd}
}
try {
  for(const [n,row] of rows.entries()){
    if(!browser?.isConnected() || n%40===0){
      await browser?.close().catch(()=>{})
      browser=await launch(engine)
    }
    const pack=await filesFor(row.code)
    const errors=[]
    const page=await setup(browser,1152,702,false,errors,'')
    try{
      const phase=frameAt[row.code]
      if(phase){
        const html=new TextDecoder().decode(pack.get('preview.html'))
        if(!html.includes('const playback=mount'))throw Error('No timeline control for '+row.code)
        pack.set('preview.html',new TextEncoder().encode(html.replace('</script>','window.sample=playback.scrub;</script>')))
      }
      await open(page,pack,errors,'preview.html')
      await page.evaluate(async()=>{
        await document.fonts.ready
        // Offscreen portraits can stay lazy for the life of the page.
        const visible=[...document.images].filter(el=>el.loading!=='lazy'||el.complete)
        await Promise.race([Promise.all(visible.map(el=>el.decode().catch(()=>{}))),new Promise(r=>setTimeout(r,1400))])
      })
      const text=row.type==='text'
      const first=text?630:875
      if(phase){
        await wait(92)
        await page.evaluate(x=>window.sample(x),phase)
      }else await wait(first)
      let frame=await take(page),pass=1
      if(!phase&&(text||frame.sd<7)){
        await wait(835)
        const later=await take(page)
        if(later.sd>frame.sd*1.04){frame=later;pass=2}
      }
      if(!phase&&frame.sd<3){
        await wait(850)
        const last=await take(page)
        if(last.sd>frame.sd){frame=last;pass=3}
      }
      if(frame.sd<=1)errors.push('Inspect empty frame.')
      save(frame.bytes,row.code+'.webp')
      log.push({code:row.code,bytes:frame.bytes.length,sd:frame.sd,pass,phase})
    }catch(error){errors.push(String(error).slice(0,200))}
    finally{await page.context().close().catch(()=>{})}
    if(errors.length)issues.push({code:row.code,errors})
    if((n+1)%50===0)console.log(n+1+'/'+rows.length+' checked. '+issues.length+' flagged.')
  }
}finally{await browser?.close().catch(()=>{})}
save({engine,log,issues})
console.log(log.length+' frames, '+log.reduce((a,b)=>a+b.bytes,0)+' bytes.',JSON.stringify(issues).slice(0,500))
if(issues.length)process.exitCode=1
