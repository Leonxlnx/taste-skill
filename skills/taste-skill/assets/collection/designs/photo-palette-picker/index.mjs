// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "items": [
    {
      "name": "Skatepark at dusk",
      "src": "media/cuts/sunset.webp"
    },
    {
      "name": "Terminal apron",
      "src": "media/scenes/airfield.webp"
    },
    {
      "name": "Window seats",
      "src": "media/scenes/chairs.webp"
    },
    {
      "name": "Sunlit stair",
      "src": "media/form/flight.webp"
    },
    {
      "name": "Reef",
      "src": "media/scenes/island.webp"
    }
  ],
  "swatches": 6,
  "order": "Light",
  "first": 1,
  "photoFit": "cover",
  "cropX": 0.5,
  "cropY": 0.5,
  "edge": 0.034,
  "paper": "#f8f7f3",
  "ink": "#201f1d",
  "font": "\"Inter Tight\", Arial, sans-serif",
  "captionFont": "\"IBM Plex Mono\", monospace",
  "copyLabel": "Copy palette",
  "fontWeight": 0
}
const { PI, sin, cos, tan, asin, atan2, pow, exp, floor, ceil, round, abs, min, max, sqrt, hypot, log } = Math
const tau=2*PI, rad=PI/180
const clamp=(x,lo=0,hi=1)=>max(lo,min(hi,x))
const lerp=(a,b,t)=>a+(b-a)*t
const fract=x=>x-floor(x)
const mod=(n,d)=>(n%d+d)%d
const smooth=(a,b,x)=>{const u=clamp((x-a)/(b-a));return u*u*(3-2*u)}
const range=(n,fn)=>Array.from({length:n},(_,i)=>fn(i))
function random(seed){
  let s=seed|0
  return ()=>{s=(Math.imul(s,1664525)+1013904223)|0;return (s>>>0)/4294967296}
}
const rgb=hex=>[1,3,5].map(i=>parseInt(String(hex).slice(i,i+2),16)||0)
const hex=v=>'#'+v.map(x=>round(clamp(x,0,255)).toString(16).padStart(2,'0')).join('')
const mix=(from,to,n)=>{
  const a=rgb(from),b=rgb(to)
  return hex(a.map((x,i)=>lerp(x,b[i],clamp(n))))
}
const rgba=(color,alpha)=>'rgba('+rgb(color).join(',')+','+clamp(alpha)+')'
function colors(o,defaults){
  const valid=s=>typeof s==='string'&&/^#[a-f0-9]{6}$/i.test(s)
  const pal=Array.isArray(o.colors)?o.colors.filter(valid):[]
  const seq=pal.length?pal:defaults.colors
  return i=>seq[mod(i,seq.length)]
}
function stops(paint,list){
  for(let i=0;i<list.length;i++){
    const a=list[i]
    if(typeof a==='string')paint.addColorStop(i/max(list.length-1,1),a)
    else paint.addColorStop(clamp(a[0]),a[1])
  }
  return paint
}
function circle(ctx,x,y,r,fill){
  if(!(r>0))return
  ctx.beginPath();ctx.arc(x,y,r,0,tau)
  ctx.fillStyle=fill;ctx.fill()
}
export function mount(root, options = {}) {
  const doc=root.ownerDocument, win=doc.defaultView
  const o={...defaults,...options}
  const limits={"first":[1,36,1],"swatches":[2,8,1],"cropX":[0,1,0.01],"cropY":[0,1,0.01],"edge":[0,0.13,0.001],"fontWeight":[0,900,1]}
  for(const [key,[lo,hi,step]] of Object.entries(limits)){
    let n=Number(o[key])
    if(!Number.isFinite(n))n=defaults[key]
    o[key]=clamp(step===1?round(n):n,lo,hi)
  }
  const element=(tag,parent,name)=>{
    const node=doc.createElement(tag)
    if(name)node.className=name
    if(parent)parent.append(node)
    return node
  }
  const host=element('div',root,'view-photo-palette-picker')
  const canvas=element('canvas',host),ctx=canvas.getContext('2d')
  canvas.setAttribute('aria-hidden','true')
  const off=[],dispose=fn=>off.push(fn)
  const on=(node,type,fn,opts)=>{node.addEventListener(type,fn,opts);dispose(()=>node.removeEventListener(type,fn,opts))}
  const query=win.matchMedia('(prefers-reduced-motion: reduce)')
  const description=s=>{if(s){canvas.setAttribute('role','img');canvas.setAttribute('aria-label',s);canvas.removeAttribute('aria-hidden')}}
  const point=ev=>{
    const box=host.getBoundingClientRect()
    return [(ev.clientX-box.left)*w/max(box.width,.01),(ev.clientY-box.top)*h/max(box.height,.01)]
  }
  let w=1,h=1,ratio=1,reduced=query.matches,alive=true,visible=true,frame=0,last=0,wall=0,t=0
  let dirty=true,again=false,drawing=false
  const speed=()=>reduced?0:clamp(Number(o.speed)||0,0,6)
  // A decoded image or font can arrive after the host leaves the viewport.
  // Allow one static repaint. Never drive animation from an offscreen draw.
  const schedule=()=>{if(alive&&(visible||dirty&&!drawing)&&!doc.hidden&&!frame)frame=win.requestAnimationFrame(update)}
  const request=()=>{dirty=true;schedule()}
  const animate=()=>{if(!reduced){again=true;schedule()}else request()}
  function update(now){
    frame=0
    if(!alive||doc.hidden)return
    if(!visible){if(dirty)paint(0);return}
    if(!dirty&&!again&&!speed())return
    const dt=last?clamp((now-last)/1000,0,.06):0
    if(last&&!dirty&&!again&&dt<1/54){schedule();return}
    t+=dt*speed();wall+=dt;last=now
    paint(dt)
    if(speed()||again||dirty)schedule()
  }
  function paint(dt){
    again=false;dirty=false
    ctx.setTransform(ratio,0,0,ratio,0,0)
    ctx.clearRect(0,0,w,h)
    ctx.save()
    drawing=true
    try{draw(w,h,t,dt,ratio)}finally{drawing=false;ctx.restore()}
  }
  const draw=initialize()
  const resize=()=>{
    if(!alive)return
    const x=max(1,host.clientWidth),y=max(1,host.clientHeight)
    const r=min(2,win.devicePixelRatio||1,sqrt(4800000/(x*y)))
    if(x===w&&y===h&&r===ratio&&canvas.width===round(w*r))return
    w=x;h=y;ratio=r
    canvas.width=max(1,round(w*r));canvas.height=max(1,round(h*r))
    paint(0)
    if(speed()||again)schedule()
  }
  const observer=new win.ResizeObserver(resize)
  observer.observe(host)
  if(win.IntersectionObserver){
    const io=new win.IntersectionObserver(entries=>{
      visible=entries.at(-1)?.isIntersecting??true
      last=0
      if(visible&&(dirty||again||speed()))schedule()
    })
    io.observe(host)
    dispose(()=>io.disconnect())
  }
  on(query,'change',()=>{reduced=query.matches;last=0;request()})
  on(doc,'visibilitychange',()=>{last=0;if(!doc.hidden&&(dirty||again||speed()))schedule()})
  resize()
  return ()=>{
    if(!alive)return
    alive=false
    if(frame)win.cancelAnimationFrame(frame)
    observer.disconnect()
    for(const fn of off.reverse())fn()
    host.remove()
    canvas.width=canvas.height=1
  }
  function initialize(){
    const values=(key,n,minSize)=>(Array.isArray(o[key])&&o[key].length>=minSize?o[key]:defaults[key]).slice(0,n)
    const items=values('items',36,1).map(item=>({name:String(item?.name||''),src:item?.src}))
    let index=clamp(o.first-1,0,items.length-1)
    let selected=0,probes=[],points=[],frameData,box,previous='',drag=null,feedback=0,copyToken=0
    let lastDispatch='',samples=[],edited=false,ready=false,pressTimer=0,held=null
    const css=(node,values)=>Object.assign(node.style,values)
    const px=n=>n+'px'
    const locate=(node,x,y)=>css(node,{left:px(x),top:px(y)})
    const dimensions=(node,x,y,width,height)=>{locate(node,x,y);css(node,{width:px(width),height:px(height)})}
    function button(parent,className,label){
     const node=element('button',parent,className)
     node.type='button'
     node.setAttribute('aria-label',label)
     node.title=label
     return node
    }
    css(host,{fontFamily:o.font,backgroundColor:o.paper,color:o.ink})
    if(o.fontWeight>0)host.style.setProperty('--swatch-weight',String(clamp(o.fontWeight,100,900)))
    on(root,'palette:seek',e=>{
     const target=e.detail?.index
     if(!Number.isFinite(target))return
     const i=clamp(Math.round(target),0,items.length-1)
     if(i!==index)go(i-index)
    })
    on(root,'palette:select',e=>{
     const target=e.detail?.swatch
     if(Number.isFinite(target)&&ready)select(clamp(Math.round(target),0,probes.length-1))
    })
    host.style.setProperty('--ink',o.ink)
    host.style.setProperty('--paper',o.paper)
    host.style.setProperty('--mono',o.captionFont)
    host.setAttribute('role','group')
    host.setAttribute('aria-label','Photograph and sampled colors')
    const surface=element('div',host,'surface')
    const proof=element('canvas',surface,'proof')
    proof.setAttribute('aria-hidden','true')
    proof.hidden=true
    const probe=element('span',surface,'probe')
    probe.setAttribute('aria-hidden','true')
    const bar=element('div',host,'bar')
    const group=element('div',bar,'group')
    const prev=button(group,'to prev','Previous photograph')
    const next=button(group,'to next','Next photograph')
    const name=element('span',group,'name')
    const tray=element('div',bar,'tray')
    tray.setAttribute('role','radiogroup')
    tray.setAttribute('aria-label','Sampled colors. Use arrows to select, Shift and arrows to sample nearby pixels, hold Space to preview the palette, Escape to reset.')
    const buttons=range(o.swatches,i=>{
     const sw=button(tray,'swatch','Color '+(i+1))
     sw.setAttribute('role','radio')
     on(sw,'click',()=>select(i,true))
     on(sw,'pointerdown',e=>{
       if(!e.isPrimary||e.button!==0||!ready)return
       sw.setPointerCapture(e.pointerId)
       select(i,true)
       beginProof(sw)
     })
     on(sw,'keydown',e=>{if(e.key===' '&&!e.repeat)beginProof(sw)})
     on(sw,'keyup',e=>{if(e.key===' ')endProof()})
     for(const event of ['pointerup','pointercancel','lostpointercapture','blur'])on(sw,event,()=>{if(sw===held)endProof()})
     return sw
    })
    const label=button(host,'readout','Copy selected color')
    const code=element('span',label,'value')
    element('span',label,'copyicon').setAttribute('aria-hidden','true')
    const share=element('span',label,'share')
    const actions=element('div',bar,'actions')
    const reset=button(actions,'reset','Restore extracted palette')
    reset.textContent='↶'
    const all=button(actions,'all',o.copyLabel||'Copy palette')
    element('span',all,'copyicon').setAttribute('aria-hidden','true')
    element('span',all,'copytext').textContent=o.copyLabel
    const notice=element('span',host,'notice')
    notice.setAttribute('role','status')
    const status=element('span',host,'feedback')
    status.setAttribute('aria-live','polite')
    const manual=element('input',host,'manual')
    manual.setAttribute('aria-label','Press Control or Command and C to copy. Escape closes the field.')
    manual.readOnly=true
    manual.hidden=true
    on(manual,'blur',()=>{manual.hidden=true})
    prev.hidden=next.hidden=items.length===1
    function message(text,brief=true){
     win.clearTimeout(feedback)
     notice.textContent=text
     if(brief&&text)feedback=win.setTimeout(()=>{notice.textContent=''},1200)
    }
    async function copy(value,success){
     const token=++copyToken
     try{
      await win.navigator.clipboard.writeText(value)
      if(alive&&token===copyToken)message(success)
     }catch{
      if(!alive||token!==copyToken)return
      manual.value=value
      manual.hidden=false
      manual.focus({preventScroll:true})
      manual.select()
     }
    }
    on(label,'click',()=>{if(probes[selected])copy(probes[selected].hex,'Copied '+probes[selected].hex)})
    on(all,'click',()=>{if(probes.length)copy(probes.map(p=>p.hex).join(', '),'Palette copied')})
    on(reset,'click',()=>restore())
    on(prev,'click',()=>go(-1))
    on(next,'click',()=>go(1))

    // Keep decoded media local to the current photo and its immediate neighbors.
    const loaded=new Map()
    const sampler=element('canvas')
    const source=sampler.getContext('2d',{willReadFrequently:true})
    let pixels=null
    function load(item){
     if(loaded.has(item.src))return loaded.get(item.src)
     const img=element('img')
     img.crossOrigin='anonymous'
     img.decoding='async'
     img.onload=img.onerror=()=>{if(alive&&item.src===items[index].src)request()}
     if(typeof item.src==='string'&&item.src.trim())img.src=item.src
     loaded.set(item.src,img)
     return img
    }
    function release(img){
     img.onload=img.onerror=null
     img.removeAttribute('src')
    }
    function go(by){
     if(items.length<2)return
     stop()
     if(edited)items[index].saved={key:previous,selected,probes:probes.slice()}
     index=mod(index+by,items.length)
     const keep=[-1,0,1].map(n=>items[mod(index+n,items.length)].src)
     for(const [src,img] of loaded)if(!keep.includes(src)){release(img);loaded.delete(src)}
     previous=''
     cancelRead()
     request()
    }
    function cancelRead(){
     endProof()
     ready=false;edited=false;copyToken++
     frameData=pixels=null;points=[];samples=[];probes=[]
     manual.hidden=true
     message('')
     surface.hidden=label.hidden=reset.hidden=all.hidden=tray.hidden=true
    }
    dispose(()=>{
     stop()
     endProof()
     win.clearTimeout(feedback)
     for(const img of loaded.values())release(img)
     loaded.clear()
     sampler.width=sampler.height=1
     frameData=pixels=null
     points=[];probes=[];samples=[]
    })
    cancelRead()

    // Each sample is a displayed sRGB pixel. K-means centers guide the search but never become swatches.
    const linear=range(256,i=>{const x=i/255;return x<=.04045?x/12.92:((x+.055)/1.055)**2.4})
    function read(x,y){
     const i=4*(y*box.nx+x),data=frameData
     if(!data||data[i+3]<128)return null
     const r=linear[data[i]],g=linear[data[i+1]],b=linear[data[i+2]]
     const l=Math.cbrt(.41222*r+.53633*g+.05145*b),m=Math.cbrt(.2119*r+.6807*g+.1074*b),s=Math.cbrt(.0883*r+.28172*g+.62998*b)
     const L=.21045*l+.79362*m-.00407*s,A=1.978*l-2.42859*m+.45059*s,B=.0259*l+.7828*m-.8087*s
     return {x,y,L,A,B,r:data[i],g:data[i+1],b:data[i+2]}
    }
    function swatch(p){
     return {...p,hex:hex([p.r,p.g,p.b]).toUpperCase(),chroma:hypot(p.A,p.B),hue:atan2(p.B,p.A)}
    }
    const distance=(p,q)=>(p.L-q.L)**2*.69+(p.A-q.A)**2+(p.B-q.B)**2
    function nearest(p,centers){
     let best=0,d=Infinity
     for(let i=0;i<centers.length;i++){
      const k=distance(p,centers[i])
      if(k<d){best=i;d=k}
     }
     return best
    }
    function measure(){
     const counts=probes.map(()=>0)
     for(const pt of points)counts[nearest(pt,probes)]++
     probes.forEach((v,i)=>{
      const same=probes.filter(p=>p.hex===v.hex).length
      const n=counts[probes.findIndex(p=>p.hex===v.hex)]
      v.share=n/(same*points.length)
      v.percent=v.share>0&&v.share<.001?'<0.1%':(100*v.share).toFixed(1)+'%'
     })
    }
    // Press a color for a temporary proof, remapping the photograph to the selected palette.
    function beginProof(sw){
     endProof()
     message('')
     held=sw
     pressTimer=win.setTimeout(()=>{
       if(!alive||!ready||held!==sw)return
       const {nx,ny}=box
       const rate=min(1,sqrt(480000/(nx*ny)))
       const W=proof.width=max(1,round(nx*rate)),H=proof.height=max(1,round(ny*rate))
       const painter=proof.getContext('2d')
       const pixels=painter.createImageData(W,H),d=pixels.data
       for(let j=0;j<H;j++)for(let i=0;i<W;i++){
         const v=read(floor((i+.5)*nx/W),floor((j+.5)*ny/H))
         if(!v)continue
         const p=probes[nearest(v,probes)],k=(i+j*W)*4
         d[k]=p.r;d[k+1]=p.g;d[k+2]=p.b;d[k+3]=255
       }
       painter.putImageData(pixels,0,0)
       host.classList.add('showing')
       proof.hidden=false
       status.textContent='Photo reduced to '+probes.length+' colors'
     },270)
    }
    function endProof(){
     win.clearTimeout(pressTimer);held=null
     if(!proof.hidden){
      proof.hidden=true;proof.width=proof.height=1
      host.classList.remove('showing')
      status.textContent='Original photograph'
     }
    }
    function analyze(){
     const {nx,ny}=box
     const step=max(1,sqrt(nx*ny/9800))
     const gx=max(1,round(nx/step)),gy=max(1,round(ny/step))
     points=[]
     for(let j=0;j<gy;j++)for(let i=0;i<gx;i++){
      const pt=read(floor((i+.5)*nx/gx),floor((j+.5)*ny/gy))
      if(pt){pt.best=Infinity;points.push(pt)}
     }
     if(!points.length)return
     // Weight chroma during initialization to retain small accents.
     let seed=points[floor(points.length*.421)]
     const centers=[]
     while(seed&&centers.length<o.swatches){
      centers.push({...seed})
      let score=.0008,next=null
      for(const pt of points){
       pt.best=min(pt.best,distance(pt,seed))
       const rank=pt.best*(1+5*hypot(pt.A,pt.B))
       if(rank>score){score=rank;next=pt}
      }
      seed=next
     }
     for(let turn=0;turn<8;turn++){
      const sums=centers.map(()=>({L:0,A:0,B:0,count:0}))
      for(const pt of points){
       const sum=sums[nearest(pt,centers)]
       sum.count++;sum.L+=pt.L;sum.A+=pt.A;sum.B+=pt.B
      }
      sums.forEach((sum,i)=>{
        if(sum.count)centers[i]={L:sum.L/sum.count,A:sum.A/sum.count,B:sum.B/sum.count}
      })
     }
     probes=[]
     for(const [i,center] of centers.entries()){
      let best=null,score=Infinity
      for(const p of points){
       if(nearest(p,centers)!==i)continue
       const x=(p.x+.5)/nx,y=(p.y+.5)/ny
       const inset=min(x,1-x,y,1-y)
       const f=distance(p,center)+.003*max(0,1-inset/.14)**2+.00008*((x-.5)**2+(y-.5)**2)
       if(f<score){score=f;best=p}
      }
      if(best)probes.push(swatch(best))
     }
     measure()
     if(o.order==='Light')probes.sort((a,b)=>a.L-b.L)
     if(o.order==='Hue')probes.sort((a,b)=>a.hue-b.hue)
     if(o.order==='Share')probes.sort((a,b)=>b.share-a.share)
     samples=probes.map(p=>({...p}))
     selected=probes.reduce((k,p,i)=>p.chroma*(.65+p.share)>probes[k].chroma*(.65+probes[k].share)?i:k,0)
     const saved=items[index].saved
     if(saved?.key===previous&&saved.probes.length===probes.length){
       probes=saved.probes.slice();selected=saved.selected;edited=true
     }
    }
    function select(i,focus=false){
     if(!ready||!probes[i])return
     selected=i;display()
     if(focus)buttons[i].focus({preventScroll:true})
    }
    function restore(){
     if(!ready)return
     probes=samples.map(p=>({...p}));edited=false
     delete items[index].saved
     select(selected,true)
     status.textContent='Restored extracted palette'
    }
    // Prefer a quiet patch near the sample. During a drag keep the readout above the moving finger.
    function placeLabel(u,v){
     const {x,y,width,height,nx,ny}=box
     const a=label.offsetWidth,b=label.offsetHeight
     const gap=clamp(w*.026,20,33)+(drag?.touch?27:0)
     const X=x+u,Y=y+v
     const fitX=t=>width>=a+10?clamp(t,x+5,x+width-5-a):clamp(t,4,max(4,w-4-a))
     const fitY=t=>height>=b+10?clamp(t,y+5,y+height-5-b):clamp(t,4,max(4,h-4-b))
     const top=Y-gap-b,bottom=Y+gap
     let best=[fitX(X-a*.5),fitY(top>=y+4||bottom+b>y+height-4?top:bottom)]
     if(!drag&&width>a+10&&height>b+10){
       let score=Infinity
       for(const [left,row,penalty] of [[X-a/2,top,0],[X-a/2,bottom,.007],[X+gap,Y-b/2,.017],[X-a-gap,Y-b/2,.017]]){
        const tx=fitX(left),ty=fitY(row)
        if(X>tx-gap+1&&X<tx+a+gap-1&&Y>ty-gap+1&&Y<ty+b+gap-1)continue
        let sum=0,squares=0
        for(let i=0;i<15;i++)for(let j=0;j<5;j++){
          const rx=floor((tx+(i+.5)*a/15-x)/width*nx)
          const ry=floor((ty+(j+.5)*b/5-y)/height*ny)
          const k=(rx+ry*nx)*4
          const l=(frameData[k]*.2126+frameData[k+1]*.7152+frameData[k+2]*.0722)/255
          sum+=l;squares+=l*l
        }
        const cost=sqrt(max(0,squares/75-(sum/75)**2))+penalty
        if(cost<score){score=cost;best=[tx,ty]}
       }
     }
     locate(label,...best)
    }
    function display(){
     const p=probes[selected]
     if(!p||!box)return
     surface.hidden=tray.hidden=label.hidden=all.hidden=false
     reset.hidden=!edited
     const {width,height,nx,ny}=box
     const u=(p.x+.5)/nx*width,v=(p.y+.5)/ny*height
     locate(probe,u,v)
     probe.style.setProperty('--sample',p.hex)
     code.textContent=p.hex
     share.textContent=p.percent
     const text=p.hex+', '+p.percent+' of the visible photo'
     label.setAttribute('aria-label','Copy '+text)
     label.title='Copy '+p.hex
     buttons.forEach((sw,i)=>{
      const item=probes[i]
      sw.hidden=!item
      if(!item)return
      sw.style.setProperty('--sample',item.hex)
      sw.setAttribute('aria-checked',String(i===selected))
      sw.setAttribute('aria-label',item.hex+', '+item.percent)
      sw.title=item.hex+' · '+item.percent+' · Hold to preview the palette'
      sw.tabIndex=i===selected?0:-1
     })
     placeLabel(u,v)
     const detail={image:index,selected,hex:p.hex,x:(p.x+.5)/nx,y:(p.y+.5)/ny,colors:probes.map(q=>q.hex),shares:probes.map(q=>q.share),coordinates:probes.map(q=>[(q.x+.5)/nx,(q.y+.5)/ny])}
     const fingerprint=JSON.stringify(detail)
     if(lastDispatch!==fingerprint){
       lastDispatch=fingerprint
       host.dispatchEvent(new win.CustomEvent('palettechange',{bubbles:true,detail}))
     }
    }
    function replace(x,y){
     const p=read(clamp(round(x),0,box.nx-1),clamp(round(y),0,box.ny-1))
     if(!p)return
     probes[selected]=swatch(p)
     edited=true
     measure();display()
    }
    function sampleAt(e){
     const [x,y]=point(e)
     replace((x-box.x)/box.width*box.nx-.5,(y-box.y)/box.height*box.ny-.5)
    }
    function stop(){
     const id=drag?.id
     drag=null
     probe.classList.remove('moving')
     if(id!=null&&surface.hasPointerCapture(id))surface.releasePointerCapture(id)
    }
    on(surface,'pointerdown',e=>{
     if(!ready||held||!e.isPrimary||e.button!==0)return
     const touch=e.pointerType==='touch',pin=e.target===probe
     drag={id:e.pointerId,x:e.clientX,y:e.clientY,touch,pin,moved:false}
     surface.setPointerCapture(e.pointerId)
    })
    on(surface,'pointermove',e=>{
     if(!ready||drag?.id!==e.pointerId)return
     if(!drag.moved&&hypot(e.clientX-drag.x,e.clientY-drag.y)<3)return
     drag.moved=true
     if(drag.touch&&!drag.pin)return
     probe.classList.add('moving')
     sampleAt(e)
    })
    on(surface,'pointerup',e=>{
     if(!ready||drag?.id!==e.pointerId)return
     if((drag.moved&&(!drag.touch||drag.pin))||(!drag.moved&&!drag.pin))sampleAt(e)
     stop();display()
    })
    on(surface,'pointercancel',()=>{stop();if(ready)display()})
    on(surface,'lostpointercapture',()=>{if(drag){stop();if(ready)display()}})
    on(host,'keydown',e=>{
     if(e.altKey||e.ctrlKey||e.metaKey)return
     if(e.target===manual){
       if(e.key==='Escape'){manual.hidden=true;all.focus({preventScroll:true});e.preventDefault()}
       return
     }
     const dx=Number(e.key==='ArrowRight')-Number(e.key==='ArrowLeft')
     const dy=Number(e.key==='ArrowDown')-Number(e.key==='ArrowUp')
     if(e.key==='Escape'&&held)endProof()
     else if(e.key==='PageUp'||e.key==='PageDown')go(e.key==='PageUp'?-1:1)
     else if(!ready)return
     else if(e.key==='Escape'&&edited)restore()
     else if(tray.contains(e.target)){
       if(e.key==='Home'||e.key==='End')select(e.key==='Home'?0:probes.length-1,true)
       else if(dx||dy){
        if(e.shiftKey){
           const p=probes[selected]
           replace(p.x+dx*max(1,round(ratio)),p.y+dy*max(1,round(ratio)))
           status.textContent=probes[selected].hex+', '+probes[selected].percent
        }else select(mod(selected+dx+dy,probes.length),true)
       }else return
     }else return
     e.preventDefault()
    })

    return(w,h,t,dt,ratio)=>{
     const item=items[index],img=load(item)
     const padX=round(min(w,h)*o.edge),padY=padX
     const barH=clamp(h*.132,50,91)
     const areaW=max(1,w-2*padX),areaH=max(1,h-padY-barH)
     const compact=areaW<max(610,326+o.swatches*47)
     const inset=max(8,compact?min(padX,(w-o.swatches*25-106)/2):padX)
     const barW=max(1,w-2*inset)
     host.classList.toggle('compact',compact)
     host.classList.toggle('narrow',barW<max(260,o.swatches*24+130))
     dimensions(bar,inset,h-barH,barW,barH)
     name.textContent=item.name
     name.title=item.name
     description((item.name||'Photograph')+' · '+(index+1)+' of '+items.length)
     if(!(img.naturalWidth&&img.naturalHeight)){
      cancelRead()
      if(img.complete||!item.src)message('Photo unavailable',false)
      return
     }
     const k=(o.photoFit==='contain'?min:max)(areaW/img.naturalWidth,areaH/img.naturalHeight)
     const width=min(areaW,img.naturalWidth*k),height=min(areaH,img.naturalHeight*k)
     const x=padX+(areaW-width)*o.cropX,y=padY+(areaH-height)*o.cropY
     const sx=(img.naturalWidth-width/k)*o.cropX,sy=(img.naturalHeight-height/k)*o.cropY
     const left=round(x*ratio),top=round(y*ratio),nx=max(1,round(width*ratio)),ny=max(1,round(height*ratio))
     const key=[index,left,top,nx,ny,ratio].join('/')
     if(key!==previous){
      stop();cancelRead()
      previous=key
      box={x:left/ratio,y:top/ratio,width:nx/ratio,height:ny/ratio,nx,ny}
      dimensions(surface,box.x,box.y,box.width,box.height)
      // Use one readback-oriented canvas for both analysis and display. Repeated reads must not switch resampling paths.
      sampler.width=nx;sampler.height=ny
      source.imageSmoothingQuality='high'
      source.drawImage(img,sx,sy,width/k,height/k,0,0,nx,ny)
      try{pixels=source.getImageData(0,0,nx,ny);frameData=pixels.data}
      catch{message('This photo cannot be sampled',false);return}
      sampler.width=sampler.height=1
      analyze()
      if(!points.length){message('No opaque colors found',false);return}
      ready=true
      status.textContent=(item.name||'Photo')+', '+(index+1)+' of '+items.length
     }
     if(pixels)ctx.putImageData(pixels,left,top)
     if(ready)display()
    }
  }
}
