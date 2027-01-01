// Render desktop motion and a narrow reduced-motion preview. A blank frame
// can be an intentional introduction, so take a second look after it plays.
import { require, batch, filesFor, setup, launch, wait, open } from './harness.mjs'
const sharp=require('sharp')
const {rows:list,engine,save,images}=batch('preview','N28,M13,R196,L05,T052,V001,R292,T017,T068,N47,R267,N30,N34,A01,M04,C24,R304,R381')
const results=[],missing=[],start=Date.now()
async function smallFrame(p,width){
  const small=await sharp(await p.screenshot({type:'png',timeout:8500})).resize(width>700?416:207).removeAlpha().webp({quality:79}).toBuffer()
  const stats=await sharp(small).stats()
  const range=Math.max(...stats.channels.map(c=>c.max-c.min))
  const sd=+Math.max(...stats.channels.map(c=>c.stdev)).toFixed(2)
  return {small,range,sd}
}
let current
try{
 for(let i=0;i<list.length;i++){
  const row=list[i],src=await filesFor(row.code),info={id:row.code,name:row.name,group:row.group,type:row.type,views:[],files:src.size}
  if(!current||i%40===0){await current?.close().catch(()=>{});current=await launch(engine)}
  for(const [w,h,file,motion] of [[1152,702,'preview.html',true],[360,780,row.type==='text'?'preview.html':'index.html',false]]){
   const errors=[],view={w,h,file,errors}
   try {
    let p
    if(!current.isConnected())current=await launch(engine)
    p=await setup(current,w,h,!motion,errors,'')
    p.setDefaultTimeout(10800)
    try{
     await open(p,src,errors,file)
     await p.evaluate(async()=>{ await document.fonts.ready; await Promise.race([Promise.all([...document.images].map(t=>t.decode().catch(()=>{}))),new Promise(r=>setTimeout(r,1400))])})
     await wait(motion?310:90)
     let frame=await smallFrame(p,w)
     if(frame.sd<=1){
       view.delayed=true
       await wait(1670)
       frame=await smallFrame(p,w)
     }
     Object.assign(view,await p.evaluate(()=>{
      const main=document.querySelector('main')||document.body
      return {elements:main.querySelectorAll('*').length, overflow:Math.max(0,document.documentElement.scrollWidth-innerWidth),
        name:document.title.slice(0,65),dark:document.documentElement.getAttribute('class')||'',
        broken:[...main.querySelectorAll('img')].filter(el=>el.currentSrc&&el.complete&&!el.naturalWidth).map(el=>el.currentSrc.slice(0,70)),
        canvas:main.querySelectorAll('canvas').length,controls:main.querySelectorAll('button,a,input').length,sliders:main.querySelectorAll('input[type=range]').length }
     }))
     Object.assign(view,{range:frame.range,sd:frame.sd})
     if(images)save(frame.small,row.code+'-'+w+'.webp')
    }finally{await p?.context().close().catch(()=>{})}
   }catch(e){errors.push(String(e).slice(0,275))}
   info.views.push(view)
  }
  if(info.views.some(v=>v.errors.length||v.broken?.length||v.overflow>1||!v.elements||v.sd<=1))missing.push(info.id)
  results.push(info)
  if(i%100===0||i===list.length-1)console.log(i+1+'/'+list.length,Math.round((Date.now()-start)/1000)+'s',missing.length+' flagged')
 }
}finally{
 save(results)
 await current?.close()
}
if(missing.length){console.error(missing.join(' '));process.exitCode=1}
