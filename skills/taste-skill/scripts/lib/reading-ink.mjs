// Sample the rendered backdrop immediately under visible glyphs in a trusted
// local preview. The invisible, black and white passes use the same typography.
// Results are visual review hints, never a certification of accessibility.
export const readingTargets='[data-purpose],[data-primary],[data-read],header a,header button,nav a,nav button,h1'
export async function captureInk({evaluate,image},selector=readingTargets) {
 const samples=await evaluate((selector)=>{
   const previous=window.__lookInkTest
   if(previous)previous.restore()
   const found=[],values=[],paint=new Map()
   const rects=n=>{
     const range=document.createRange()
     range.selectNodeContents(n)
     return [...range.getClientRects()].filter(b=>b.width>1&&b.height>1&&b.bottom>0&&b.top<innerHeight&&b.right>0&&b.left<innerWidth)
       .map(b=>[Math.max(0,Math.floor(b.left)),Math.max(0,Math.floor(b.top)),Math.min(innerWidth,Math.ceil(b.right)),Math.min(innerHeight,Math.ceil(b.bottom))])
   }
   const walked=new WeakSet()
   const canvas=document.createElement('canvas'),g=canvas.getContext('2d',{willReadFrequently:true})
   canvas.width=canvas.height=1
   const animations=document.getAnimations().filter(a=>a.playState==='running')
   for(const a of animations)try{a.pause()}catch{}
   for(const node of document.querySelectorAll(selector)){
     if(!node.getClientRects().length||node.closest('template,script,style,[hidden]'))continue
     const w=document.createTreeWalker(node,NodeFilter.SHOW_TEXT)
     while(w.nextNode()){
       const n=w.currentNode,el=n.parentElement,text=n.nodeValue.trim()
       if(!text||walked.has(n)||el.closest('script,style,svg,[aria-hidden="true"]'))continue
       const closed=el.closest('details:not([open])')
       if(closed&&!closed.querySelector(':scope > summary')?.contains(el))continue
       const boxes=rects(n)
       if(!boxes.length)continue
       const s=getComputedStyle(el)
       if(s.visibility==='hidden')continue
       let opacity=1,blend=false
       for(let ancestor=el;ancestor;ancestor=ancestor.parentElement){
         const cs=getComputedStyle(ancestor)
         // The one-pixel, fully clipped text used for assistive naming has no
         // visible pixels. Range.getClientRects() can still expose a whole line.
         if(cs.clipPath==='inset(50%)'&&cs.overflow==='hidden'&&ancestor.clientWidth<=1&&ancestor.clientHeight<=1){
           opacity=0
           break
         }
         opacity*=Number(cs.opacity)
         if(cs.mixBlendMode!=='normal'||cs.backgroundClip==='text')blend=true
       }
       if(opacity<.12)continue
       g.clearRect(0,0,1,1)
       g.fillStyle=s.webkitTextFillColor||s.color
       g.fillRect(0,0,1,1)
       const rgba=[...g.getImageData(0,0,1,1).data]
       rgba[3]=rgba[3]/255*opacity
       const px=parseFloat(s.fontSize),weight=parseInt(s.fontWeight)
       const role=node.matches('[data-purpose]')?'purpose':node.matches('[data-primary]')?'action':node.id||node.tagName.toLowerCase()
       values.push({role,text:text.replace(/\s+/g,' ').slice(0,92),rgba,blend,px:Math.round(px*10)/10,min:px>=24||(px>=18.667&&weight>=700)?3:4.5,boxes})
       walked.add(n)
       if(!paint.has(el))paint.set(el,el.getAttribute('style'))
     }
   }
   const set=color=>{
     for(const el of paint.keys()){
       el.style.setProperty('transition','none','important')
       el.style.setProperty('-webkit-text-fill-color',color,'important')
       el.style.setProperty('text-shadow','none','important')
       el.style.setProperty('caret-color','transparent','important')
     }
   }
   const restore=()=>{
     for(const [el,css] of paint)css==null?el.removeAttribute('style'):el.setAttribute('style',css)
     for(const a of animations)try{a.play()}catch{}
     delete window.__lookInkTest
   }
   window.__lookInkTest={set,restore}
   return values
 },selector)
 const pictures=[]
 try{
   if(!samples.length)return []
   for(const color of ['transparent','#000','#fff']){
     await evaluate(async v=>{
       window.__lookInkTest.set(v)
       await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve())))
     },color)
     pictures.push(await image())
   }
 }finally{await evaluate(()=>window.__lookInkTest?.restore())}
 return evaluate(async({samples,pictures})=>{
    const canvas=document.createElement('canvas')
    const g=canvas.getContext('2d',{willReadFrequently:true})
    const frames=[]
    for(const text of pictures){
      const str=atob(text),bytes=new Uint8Array(str.length)
      for(let i=0;i<bytes.length;i++)bytes[i]=str.charCodeAt(i)
      const photo=await createImageBitmap(new Blob([bytes],{type:'image/png'}))
      canvas.width=photo.width;canvas.height=photo.height
      g.drawImage(photo,0,0);photo.close()
      frames.push(g.getImageData(0,0,canvas.width,canvas.height).data)
    }
    const [bg,black,white]=frames,sx=canvas.width/innerWidth,sy=canvas.height/innerHeight
    const toLum=Array.from({length:256},(_,i)=>i/255<=.04045?i/3294.6:((i/255+.055)/1.055)**2.4)
    const luminance=(r,g,b)=>.2126*toLum[Math.round(r)]+.7152*toLum[Math.round(g)]+.0722*toLum[Math.round(b)]
    const results=[]
    for(const {text,role,rgba,px,min,blend,boxes} of samples){
       const [r,g,b,alpha]=rgba
       const report={role,text,px,min,points:0}
       if(blend||!alpha){report.manual='Inspect text blending';results.push(report);continue}
       const ratios=[]
       let lowest=100
       for(const rect of boxes){
         const [x0,y0,x1,y1]=rect
         for(let y=Math.floor(y0*sy);y<Math.ceil(y1*sy);y++)for(let x=Math.floor(x0*sx);x<Math.ceil(x1*sx);x++){
           const p=(y*canvas.width+x)*4
           if(Math.min(white[p]-black[p],white[p+1]-black[p+1],white[p+2]-black[p+2])<110*alpha)continue
           const L=luminance(bg[p],bg[p+1],bg[p+2])
           const ink=luminance(r*alpha+bg[p]*(1-alpha),g*alpha+bg[p+1]*(1-alpha),b*alpha+bg[p+2]*(1-alpha))
           const ratio=(Math.max(L,ink)+.05)/(Math.min(L,ink)+.05)
           if(ratio<lowest){lowest=ratio;report.at=[Math.floor(x/sx),Math.floor(y/sy)]}
           ratios.push(ratio)
         }
       }
       report.points=ratios.length
       if(!report.points){report.manual='No stable glyphs detected';results.push(report);continue}
       ratios.sort((a,b)=>a-b)
       report.low=+ratios[0].toFixed(2)
       report.p05=+ratios[Math.floor(.05*report.points)].toFixed(2)
       report.below=ratios.filter(r=>r<min).length
       results.push(report)
    }
    return results
 },{samples,pictures})
}
