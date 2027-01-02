#!/usr/bin/env node
/*
  Create a contact sheet of a trusted local page’s first visible frames.
    node <skill>/scripts/arrival.mjs http://127.0.0.1:3000/ --out first-visit
    [--sizes 390x844,1440x900] [--title h1] [--action "[data-primary]"] [--subject "#picture"] [--reduce]
  Choose a new directory. Requires a local Chromium browser. Keep the sheets private.
*/
import './lib/help.mjs'
import {watchPage} from './lib/watch-page.mjs'
// Inspect a real first visit. Use rAF for geometry and the compositor for visible frames.
// No page styles are rewritten, no fake clock is installed, and no input is dispatched.
import {lockDir,writeNew} from './lib/files.mjs'
import path from 'node:path'
import {parseArgs} from 'node:util'
import {pathToFileURL} from 'node:url'
import {setTimeout as delay} from 'node:timers/promises'
import {localUrl} from './sequence.mjs'

const samples=[0,100,200,325,475,650,850,1050,1300,1600,1900,2250]
function install({title,action,subject,duration}){
 if(self!==top)return
 const report={frames:[],shifts:[],paints:[]}
 const started=performance.now()
 const observe=(type,callback)=>{
  if(window.PerformanceObserver?.supportedEntryTypes?.includes(type))new PerformanceObserver(list=>list.getEntries().forEach(callback)).observe({type,buffered:true})
 }
 observe('paint',e=>report.paints.push([e.name,Math.round(e.startTime)]))
 observe('layout-shift',e=>{if(!e.hadRecentInput)report.shifts.push([Math.round(e.startTime),e.value])})
 let last=-100,frame=0
 const rect=node=>{
   const r=node.getBoundingClientRect()
   return [r.left,r.top,r.right,r.bottom].map(Math.round)
 }
 function visibleArea(node){
   const [x,y,a,b]=rect(node)
   return Math.max(0,Math.min(innerWidth,a)-Math.max(0,x))*Math.max(0,Math.min(innerHeight,b)-Math.max(0,y))
 }
 function find(selector){
   let best=0,match
   for(const node of document.querySelectorAll(selector)){
     const area=visibleArea(node)
     if(area>best||!match){best=area;match=node}
   }
   return match
 }
 function box(node,button=false){
   if(!node)return null
   const r=rect(node),[x,y,a,b]=r
   let opacity=1
   for(let p=node;p&&opacity;p=p.parentElement){
     const s=getComputedStyle(p)
     if(s.visibility==='hidden'||s.display==='none')opacity=0
     else opacity*=Number(s.opacity)
   }
   const style=getComputedStyle(node)
   const hit=button?node.contains(document.elementFromPoint((x+a)/2,(y+b)/2)):undefined
   const disabled=button?!!node.closest(':disabled,[aria-disabled=true],[inert]'):undefined
   return {r,opacity:+opacity.toFixed(2),hit,disabled,ink:style.color,layer:node.querySelector('[data-motion]')?.dataset.motion}
 }
 let media
 const measure=t=>{
   if(t-last>44){
     last=t
     try{
       const label=find(title),button=find(action)
       if(!media||!media.isConnected||!visibleArea(media))media=subject?find(subject):
         find('img,video,canvas,[data-component],[data-arrival-subject]')
       if(label||button||media)report.frames.push({t:Math.round(t),h:box(label),a:box(button,true),m:media?rect(media):null})
     }catch(e){report.error=e.message;return}
   }
   if(t-started<duration+6000)frame=requestAnimationFrame(measure)
 }
 frame=requestAnimationFrame(measure)
 Object.defineProperty(window,Symbol.for('taste.arrival.read'),{value:()=>{
   cancelAnimationFrame(frame)
   return {...report,origin:performance.timeOrigin,title:document.title.slice(0,120),overflow:document.documentElement.scrollWidth-innerWidth}
 }})
}
// Decode screen captures in an isolated blank tab with the same browser.
// This keeps the browser driver, a Node runtime and the local folder sufficient.
async function exposures({photos,rects,width,height,mobile}){
 const w=mobile?225:360,h=Math.round(w*height/width),cols=mobile?6:4,rows=Math.ceil(photos.length/cols)
 const make=(w,h)=>{const a=document.createElement('canvas');a.width=w;a.height=h;return a}
 const sheet=make((w+8)*cols+8,(h+34)*rows+8),ctx=sheet.getContext('2d')
 ctx.fillStyle='#f0eee7';ctx.fillRect(0,0,sheet.width,sheet.height)
 ctx.fillStyle='#141417';ctx.font='13px monospace'
 const clip=make(84,46),c=clip.getContext('2d',{willReadFrequently:true})
 function ink(img,b){
   if(!b)return
   const l=Math.max(b[0],0),t=Math.max(b[1],0),w=Math.min(b[2],width)-l,h=Math.min(b[3],height)-t
   if(w<6||h<5)return
   const x=img.width/width,y=img.height/height
   c.drawImage(img,l*x,t*y,w*x,h*y,0,0,clip.width,clip.height)
   const data=c.getImageData(0,0,clip.width,clip.height).data
   let avg=0,ss=0,n=data.length/4
   for(let i=0;i<data.length;i+=4){const g=.3*data[i]+.59*data[i+1]+.11*data[i+2];avg+=g;ss+=g*g}
   return Math.round(Math.sqrt(Math.max(0,ss/n-(avg/n)**2)))
 }
 const stats=[]
 for(const [i,f] of photos.entries()){
   const img=new Image()
   img.src='data:image/jpeg;base64,'+f.data
   await img.decode()
   const x=(i%cols)*(w+8)+8,y=Math.floor(i/cols)*(h+34)+8
   ctx.drawImage(img,x,y,w,h)
   ctx.fillText('+'+f.t+' ms',x+2,y+h+18)
   const b=rects[i]||{}
   stats.push({at:f.t,capturedAt:f.capturedAt??f.t,title:ink(img,b.h?.r),action:ink(img,b.a?.r),subject:ink(img,b.m)})
 }
 return {sheet:sheet.toDataURL('image/jpeg',.91).split(',')[1],stats}
}


function assess(log){
 const {stats,trace}=log,notes=[]
 if(log.errors.length)notes.push('Inspect startup errors.')
 if(trace.overflow>2)notes.push('The page is wider than the viewport.')
 const used=trace.frames.filter(t=>t.t>=log.fcp-20)
 for(const [key,name] of [['a','The primary action'],['h','The heading']]){
   const shots=used.map(f=>f[key]).filter(Boolean)
   if(!shots.length){notes.push(name+' was not detected. Check the selector.');continue}
   // Initial data loading can keep a decision disabled. Check for opacity
   // drops once it becomes usable and flag controls that never become ready.
   const ready=shots.findIndex(t=>!t.disabled)
   if(ready===-1)notes.push(name+' remained disabled during startup. Check the first available action.')
   else if(shots.slice(ready).filter(t=>t.opacity<.65).length>=2)notes.push(name+' lost opacity during startup.')
   const {r}=shots.at(-1),d=t=>Math.max(...t.r.map((n,i)=>Math.abs(n-r[i])))
   if(shots.filter(t=>d(t)>Math.max(14,.05*(r[2]-r[0]))).length>=2)notes.push(name+' moved. Check the initial layout.')
   if(key==='a'&&!shots.at(-1).hit)notes.push('The center of the primary action was not reachable at rest.')
 }
 for(const key of ['title','action','subject']){
   const values=stats.map(t=>t[key]).filter(t=>t!=null),peak=Math.max(...values)
   if(peak>20&&values.slice(1,-1).some((t,i)=>t<=Math.max(4,peak*.16)&&values.slice(0,i+1).some(a=>a>peak*.65)))notes.push('Possible loss of '+key+' contrast. Review the sheet.')
 }
 if(!stats.length||log.first>180)notes.push('Late first frame. Repeat before judging the opening.')
 return notes
}
export async function inspectArrival(urls,opts={}){
 const safe=urls.map(localUrl)
 const {title='h1',action='[data-primary]',subject='',sizes=[[390,844],[1440,900]],reduce=false,save,driver}=opts
 const {startChrome,openTab}=driver||await import('./lib/browser.mjs')
 const browser=startChrome({args:['--mute-audio','--hide-scrollbars','--disable-extensions','--disable-background-networking']})
 const logs=[]
 try{
   await browser.ready
   await browser.call('Browser.setDownloadBehavior',{behavior:'deny'})
   for(const [index,url] of safe.entries())for(const [width,height] of sizes){
     const {browserContextId}=await browser.call('Target.createBrowserContext')
     const tab=await openTab(browser,browserContextId),{call,evaluate}=tab
     const guard=await watchPage(browser,tab,url,{motion:!reduce})
     const frames=[]
     const mobile=width<600,duration=samples.at(-1)
     let stamp=0
     const listener=browser.on(({method,params,sessionId})=>{
       if(sessionId!==tab.sessionId)return
       if(method==='Page.screencastFrame'){
         call('Page.screencastFrameAck',{sessionId:params.sessionId}).catch(()=>{})
         const at=params.metadata.timestamp*1000
         if(!Number.isFinite(at)||at-stamp<32)return
         stamp=at;frames.push([stamp,params.data])
         if(frames.length>170)frames.shift()
       }
     })
     try{
       await Promise.all([call('Page.enable'),call('Runtime.enable'),
         call('Emulation.setDeviceMetricsOverride',{width,height,mobile,deviceScaleFactor:1}),
         call('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:reduce?'reduce':'no-preference'}]})])
       await call('Page.bringToFront')
       await call('Network.setCacheDisabled',{cacheDisabled:true})
       await call('Network.setBypassServiceWorker',{bypass:true})
       await call('Page.addScriptToEvaluateOnNewDocument',{source:'('+install.toString()+')('+JSON.stringify({title,action,subject,duration})+')'})
       await call('Page.startScreencast',{format:'jpeg',quality:81,maxWidth:mobile?390:960,maxHeight:940,everyNthFrame:1})
       const nav=await call('Page.navigate',{url})
       if(nav.errorText)throw Error(nav.errorText)
       const end=Date.now()+35000
       let ready
       do{
         await delay(65)
         ready=await evaluate(expected=>location.origin===expected?performance.getEntriesByName('first-contentful-paint')[0]?.startTime:null,new URL(url).origin).catch(()=>null)
       }while(!Number.isFinite(ready)&&Date.now()<end)
       if(!Number.isFinite(ready)){
         const info=guard.report().problems
         throw Error(['No first contentful paint. Check '+url,...info].join(' · '))
       }
       const fcp=Math.round(ready)
       const elapsed=await evaluate(()=>performance.now())
       await delay(Math.max(0,duration+fcp+125-elapsed))
       await call('Page.stopScreencast')
       const trace=await evaluate(()=>window[Symbol.for('taste.arrival.read')]())
       if(trace.error)throw Error(trace.error)
       const captures=frames.map(([t,data])=>({t:Math.round(t-trace.origin-fcp),data}))
       // Chromium can tag the first compositor copy shortly before the paint timing entry.
       // Retain only the final candidate and inspect it for a solid initial surface.
       const candidate=captures.findLast(row=>row.t<0&&row.t>=-95)
       const source=captures.filter(row=>row.t>=0)
       if(candidate){
         const visible=await evaluate(async data=>{
           const img=new Image()
           img.src='data:image/jpeg;base64,'+data
           await img.decode()
           const thumb=document.createElement('canvas'),c=thumb.getContext('2d')
           thumb.width=40;thumb.height=40
           c.drawImage(img,0,0,40,40)
           const raw=c.getImageData(0,0,40,40).data
           for(let k=4;k<raw.length;k+=4){
             if(Math.abs(raw[k]-raw[0])+Math.abs(raw[k+1]-raw[1])+Math.abs(raw[k+2]-raw[2])>28)return true
           }
           return false
         },candidate.data).catch(()=>false)
         if(visible)source.unshift(candidate)
       }
       if(!source.length){
         const {data}=await call('Page.captureScreenshot',{format:'jpeg',quality:81})
         source.push({t:Math.round(await evaluate(()=>performance.now())-fcp),data})
       }
       const photos=samples.map(t=>{
         const entry=source.findLast(frame=>frame.t<=t+10)||source[0]
         if(t<entry.t-20)return null
         return {t:Math.max(entry.t,t),capturedAt:entry.t,data:entry.data}
       }).filter(Boolean)
       // In a stationary interval the last compositor frame stays on screen.
       if(!photos.length)photos.push(source[0])
       const rects=photos.map(({t})=>trace.frames.reduce((best,row)=>!best||Math.abs(row.t-fcp-t)<Math.abs(best.t-fcp-t)?row:best,null))
       const proof=await openTab(browser,browserContextId)
       let image
       try{image=await proof.evaluate(exposures,{photos,rects,width,height,mobile})}finally{await proof.close()}
       const {problems:errors,notes}=guard.report()
       const log={index,url,width,height,reduce,fcp,captured:source.length,first:source[0].t,errors,stats:image.stats,trace}
       log.notes=assess(log).concat(notes)
       logs.push(log)
       if(save)await save(log,Buffer.from(image.sheet,'base64'))
     } finally{
       listener()
       guard.stop()
       await tab.close().catch(()=>{})
       await browser.call('Target.disposeBrowserContext',{browserContextId}).catch(()=>{})
     }
   }
 }finally{try{await browser.close()}catch{browser.kill()}}
 return logs
}


async function cli(){
 const opts={}
 for(const name of ['title','action','subject','sizes','out'])opts[name]={type:'string'}
 opts.reduce={type:'boolean'};opts.help={type:'boolean'}
 const {positionals:sites,values:v}=parseArgs({options:opts,allowPositionals:true})
 if(v.help||!sites.length){
   console.log('node arrival.mjs http://127.0.0.1:3000/ --out first-visit [--sizes 390x844,1440x900] [--title h1] [--action "[data-primary]"] [--subject "#picture"] [--reduce]')
   return
 }
 const sizes=(v.sizes||'390x844,1440x900').split(',').map(k=>k.split('x').map(Number))
 if(sizes.length>15||sizes.some(pair=>pair.length!==2||pair.some(n=>!Number.isInteger(n)||n<270||n>3000)||pair[1]/pair[0]>3.9))throw Error('Use viewport sizes such as 390x844,1440x900.')
 if(!v.out)throw Error('Choose a new folder with --out. Each visit contains local screenshots.')
 const root=path.resolve(v.out)
 sites.forEach(localUrl)
 lockDir(root)
 await inspectArrival(sites,{...v,sizes,save(log,image){
    const base=path.join(root,String(log.index+1).padStart(2,'0')+'-'+log.width+'x'+log.height+(v.reduce?'-quiet':''))
    writeNew(base+'.jpg',image)
    writeNew(base+'.json',JSON.stringify(log,null,2)+'\n')
    const offset=log.first<0?(-log.first)+' ms before first contentful paint':log.first+' ms after first contentful paint'
    console.log(path.basename(base),'First capture at '+Math.max(0,log.fcp+log.first)+' ms ('+offset+').',log.captured+' frames.',log.notes.length?log.notes.join(' '):'Review the sheet.')
    if(log.errors.length){
      for(const line of log.errors)console.error('  ! '+line)
      process.exitCode=1
    }
 }})
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)cli().catch(error=>{console.error(error.message);process.exitCode=2})
