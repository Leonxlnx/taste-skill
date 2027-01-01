// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "left": [
    {
      "name": "M / 06 Mixer",
      "src": "media/racks/console-0.webp",
      "alt": "A charcoal six-channel mixer with a red knob and a level meter.",
      "x": 0.5,
      "y": 0.5,
      "size": 0.99,
      "angle": -5,
      "exposure": 1
    },
    {
      "name": "M / 06 Silver",
      "src": "media/racks/console-8.webp",
      "alt": "A silver six-channel mixer with dark knobs and a coral dial.",
      "x": 0.5,
      "y": 0.5,
      "size": 0.99,
      "angle": -9,
      "exposure": 1
    }
  ],
  "right": [
    {
      "name": "D / 08 Sampler",
      "src": "media/racks/console-9.webp",
      "alt": "An ivory sampler with a bank of square drum pads and two orange controls.",
      "x": 0.5,
      "y": 0.5,
      "size": 0.93,
      "angle": 12,
      "exposure": 1
    },
    {
      "name": "Cassette player",
      "src": "media/receiver/boombox.webp",
      "alt": "A portable stereo cassette player with the aerial raised.",
      "x": 0.5,
      "y": 0.5,
      "size": 0.98,
      "angle": -5,
      "exposure": 1
    }
  ],
  "initialLeft": 0,
  "initialRight": 0,
  "leftLabel": "First product",
  "rightLabel": "Second product",
  "showNames": true,
  "label": "Position the studio light",
  "font": "\"Inter Tight\", Arial, sans-serif",
  "weight": 530,
  "paper": "#08090C",
  "ink": "#FDF9F4",
  "leftLight": "#597EFF",
  "rightLight": "#FF5629",
  "keyLight": "#FFF8F1",
  "match": 0.37,
  "intensity": 1,
  "rim": 0.78,
  "gloss": 0.61,
  "reflection": 0.44,
  "shadow": 0.85,
  "spread": 0.94,
  "size": 0.91,
  "clearance": 0.07,
  "follow": true,
  "returnHome": true,
  "pointerX": 0.39,
  "pointerY": 0.2,
  "lag": 0.115,
  "duration": 0.52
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
  const limits={"initialLeft":[0,7,1],"initialRight":[0,7,1],"weight":[350,850,1],"match":[0,1,0.005],"intensity":[0,1.35,0.005],"rim":[0,1,0.005],"gloss":[0,1,0.005],"reflection":[0,1,0.005],"shadow":[0,1,0.005],"spread":[0.45,1.55,0.005],"size":[0.5,0.99,0.005],"clearance":[0,0.22,0.005],"pointerX":[0,1,0.005],"pointerY":[0,1,0.005],"lag":[0,0.8,0.005],"duration":[0,1.2,0.005]}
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
  const host=element('div',root,'view-product-pairing')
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
    const values=(key,n,minSize=1)=>(Array.isArray(o[key])&&o[key].length>=minSize?o[key]:defaults[key]).slice(0,n)
    const str=(s,d='')=>typeof s==='string'&&s.trim()||d
    const num=(n,d=0)=>Number.isFinite(Number(n))?Number(n):d
    const length=(n,d,lo,hi)=>clamp(num(n,d),lo,hi)
    const set=(el,text)=>{el.textContent=text;return el}
    const btn=(parent,cls,label)=>{
     const el=element('button',parent,cls)
     el.type='button';el.setAttribute('aria-label',label)
     return el
    }
    const focus=el=>el.focus({preventScroll:true})
    const color=(s,d)=>/^#[\da-fA-F]{6}$/.test(s)?s:d
    const pictureCache=new Map()
    let pending=0,dirty=true
    function surface(w,h){
     const code=element('canvas')
     code.width=max(1,round(w));code.height=max(1,round(h))
     return code
    }
    const release=el=>{el.width=el.height=1}
    const own=el=>{dispose(()=>release(el));return el}
    function load(src){
     if(!src)return {}
     if(pictureCache.has(src))return pictureCache.get(src)
     const img=new win.Image(),shape={img,src}
     pictureCache.set(src,shape)
     pending++;host.setAttribute('aria-busy','true')
     const ready=()=>{
       if(!alive||shape.ready)return
       shape.ready=true
       if(img.naturalWidth)prepare(shape)
       if(--pending===0)host.removeAttribute('aria-busy')
       dirty=true;request()
     }
     on(img,'load',ready);on(img,'error',ready)
     dispose(()=>img.removeAttribute('src'))
     img.src=src
     return shape
    }
    // Ignore transparent margins. Never trace a rectangle around an opaque photograph.
    function prepare(shape){
     const src=shape.src,img=shape.img
     let raw=img,sw=img.naturalWidth,sh=img.naturalHeight
     
     const scale=min(1,320/max(sw,sh))
     const sample=surface(sw*scale,sh*scale),g=sample.getContext('2d',{willReadFrequently:true})
     const W=sample.width,H=sample.height
     g.drawImage(raw,0,0,W,H)
     let x0=W,y0=H,x1=0,y1=0,count=0
     try{
        const pixels=g.getImageData(0,0,W,H).data
        for(let i=0;i<W*H;i++)if(pixels[i*4+3]>35){
          const x=i%W,y=floor(i/W)
          x0=min(x0,x);y0=min(y0,y);x1=max(x1,x+1);y1=max(y1,y+1);count++
        }
        // Weight colored midtones more than white highlights or black padding.
        const bins=Array.from({length:18},()=>[0,0,0,0])
        let opaque=0
        for(let i=0;i<pixels.length;i+=4){
          if(pixels[i+3]<114)continue
          opaque++
          const r=pixels[i],g=pixels[i+1],b=pixels[i+2],hi=max(r,g,b),lo=min(r,g,b)
          const chroma=hi-lo
          if(chroma<9||hi<27)continue
          const hue=hi===r?(g-b)/chroma:hi===g?(b-r)/chroma+2:(r-g)/chroma+4
          const weight=(chroma/255)**1.4*smooth(25,114,hi)
          const bin=bins[mod(round(hue*3),18)]
          bin[0]+=r*weight;bin[1]+=g*weight;bin[2]+=b*weight;bin[3]+=weight
        }
        const best=bins.reduce((a,b)=>a[3]>b[3]?a:b)
        if(best[3]>.0001){
          const triplet=best.slice(0,3).map(n=>n/best[3])
          const scale=min(2.5,238/max(...triplet))
          shape.hue=hex(triplet.map(n=>n*scale))
          shape.confidence=clamp(sqrt(best[3]/max(opaque,1)*18),.18,1)
        }
        shape.transparent=opaque<W*H*.987
     }catch{x0=y0=0;x1=W;y1=H;count=W*H}
     release(sample)
     if(count===0)return
     const cut=count<(x1-x0)*(y1-y0)*.979
     x0=max(0,x0-1);y0=max(0,y0-1);x1=min(W,x1+1);y1=min(H,y1+1)
     const left=x0*sw/W,top=y0*sh/H,aw=(x1-x0)*sw/W,ah=(y1-y0)*sh/H
     Object.assign(shape,{aspect:aw/ah,cut,width:aw,height:ah,
      draw(context,x,y,w,h){if(w>0&&h>0)context.drawImage(raw,left,top,aw,ah,x,y,w,h)}
     })
    }
    function shadow(x,y,rx,ry,c,alpha,offset=0){
     if(!(rx>0&&ry>0&&alpha>0))return
     ctx.save();ctx.translate(x,y);ctx.scale(rx,ry);ctx.transform(1,0,offset,1,0,0)
     const g=stops(ctx.createRadialGradient(0,0,0,0,0,1),[[0,rgba(c,alpha)],[.32,rgba(c,alpha*.57)],[.72,rgba(c,alpha*.095)],[1,rgba(c,0)]])
     ctx.fillStyle=g;ctx.fillRect(-1,-1,2,2);ctx.restore()
    }
    const paper=color(o.paper,defaults.paper),ink=color(o.ink,defaults.ink),key=color(o.keyLight,defaults.keyLight)
    host.style.backgroundColor=paper;host.style.color=ink;host.style.fontFamily=str(o.font,defaults.font)
    host.style.setProperty('--weight',String(o.weight))
    const aim=[o.pointerX,o.pointerY],light=aim.slice()
    const stage=element('div',host,'light')
    if(o.follow){
     stage.tabIndex=0;stage.setAttribute('role','slider');stage.setAttribute('aria-label',str(o.label,defaults.label))
     stage.setAttribute('aria-valuemin','0');stage.setAttribute('aria-valuemax','100')
     stage.setAttribute('aria-description','Use the arrow keys to move the light. Home returns it to its original position.')
    }
    let drag=null,boxW=0,boxH=0,sideBySide=true
    const views=['left','right'].map((side,i)=>{
     const items=values(side,8).map((v,j)=>({
        name:str(v?.name,'Item '+(j+1)),art:load(str(v?.src)),alt:str(v?.alt),
        x:length(v?.x,.5,0,1),y:length(v?.y,.5,0,1),angle:length(v?.angle,0,-180,180)*rad,
        size:length(v?.size,1,.25,1.35),gain:length(v?.exposure,1,.28,2.4)
     }))
     const selected=clamp(i?o.initialRight:o.initialLeft,0,items.length-1)
     const bar=element('div',host,'picker '+side),label=str(o[side+'Label'],defaults[side+'Label'])
     bar.setAttribute('role','group');bar.setAttribute('aria-label',label)
     const back=btn(bar,'previous','Previous · '+label)
     const caption=element('span',bar,'caption')
     caption.setAttribute('role','status')
     const next=btn(bar,'next','Next · '+label)
     for(const [el,d] of [[back,-1],[next,1]]){
       on(el,'click',()=>select(i,d))
       on(el,'keydown',e=>{
          if(e.altKey||e.ctrlKey||e.metaKey||e.shiftKey)return
          if(e.key==='Home')select(i,-views[i].selected)
          else if(e.key==='End')select(i,items.length-1-views[i].selected)
          else if(e.key==='ArrowRight'||e.key==='ArrowDown')select(i,1)
          else if(e.key==='ArrowLeft'||e.key==='ArrowUp')select(i,-1)
          else return
          e.preventDefault()
       })
     }
     const base=color(o[side+'Light'],defaults[side+'Light'])
     return {side,items,bar,back,next,caption,selected,base,index:i,transition:null,box:null}
    })
    function announce(){
     if(!o.follow)return
     const x=round(aim[0]*100),y=round(aim[1]*100)
     stage.setAttribute('aria-valuenow',String(x));stage.setAttribute('aria-valuetext',x+'% across, '+y+'% down')
    }
    function pointLight(x,y){
     if(!o.follow)return
     aim[0]=clamp(x);aim[1]=clamp(y)
     announce();request()
    }
    function restore(){pointLight(o.pointerX,o.pointerY)}
    function available(view){return view.items.filter(item=>item.art.draw).length}
    function caption(view){
     const {items,selected,caption:word}=view,active=items[selected]
     const many=available(view)>1
     view.next.hidden=view.back.hidden=!many
     view.bar.classList.toggle('quiet',!many&&!o.showNames&&!!active.art.draw)
     set(word,active.name)
     word.title=active.name
     word.setAttribute('aria-label',[active.name,active.alt,selected+1+' / '+items.length].filter(Boolean).join(' · '))
     word.classList.toggle('silent',!o.showNames&&!!active.art.draw)
     view.bar.classList.toggle('missing',!active.art.draw)
     if(!active.art.draw&&!pending)set(word,active.name+' · Image unavailable')
    }
    function select(i,step){
     const view=views[i],count=available(view)
     if(count<2||!step||pending&&!view.items[view.selected].art.draw)return
     const old=view.selected
     let next=mod(old+step,view.items.length)
     while(!view.items[next].art.draw)next=mod(next+Math.sign(step),view.items.length)
     if(next===old)return
     view.selected=next;caption(view)
     view.transition=reduced||!o.duration?null:{old,dir:Math.sign(step),at:0}
     const item=view.items[next]
     host.dispatchEvent(new win.CustomEvent('pairchange',{bubbles:true,detail:{
       side:view.side,index:next,name:item.name,left:views[0].selected,right:views[1].selected
     }}))
     request()
    }
    function trace(e){
     const [x,y]=point(e)
     pointLight(x/w,y/h)
    }
    function hit(x,y){
     return views.findIndex(({box})=>{
       if(!box)return false
       const {cx,cy,width,height,angle}=box,u=x-cx,v=y-cy
       const a=cos(angle),b=sin(angle)
       return abs(a*u+b*v)<=width*.5+3&&abs(a*v-b*u)<=height*.5+3
     })
    }
    on(stage,'pointerdown',e=>{
     if(e.button!==0||!e.isPrimary||drag)return
     const [x,y]=point(e)
     drag={x,y,id:e.pointerId,item:hit(x,y),start:aim.slice()}
     stage.setPointerCapture(e.pointerId)
     trace(e)
    })
    on(stage,'pointermove',e=>{
     if(!e.isPrimary||e.pointerType==='touch'&&!drag)return
     const [x,y]=point(e),target=hit(x,y)
     stage.style.cursor=target>=0&&available(views[target])>1?'pointer':o.follow?'crosshair':'default'
     trace(e)
    })
    on(stage,'pointerup',e=>{
     if(drag?.id!==e.pointerId)return
     const [x,y]=point(e),dx=x-drag.x,dy=y-drag.y,target=drag.item
     drag=null
     if(target>=0){
        if(hypot(dx,dy)<8)select(target,1)
        else if(e.pointerType==='touch'&&abs(dx)>max(42,w*.115)&&abs(dx)>1.6*abs(dy))select(target,dx<0?1:-1)
     }
     if(o.returnHome&&(e.pointerType==='touch'||x<0||y<0||x>w||y>h))restore()
    })
    for(const type of ['pointercancel','lostpointercapture'])on(stage,type,e=>{
     if(drag?.id!==e.pointerId)return
     pointLight(...drag.start);drag=null
    })
    on(stage,'pointerleave',()=>{if(!drag&&o.returnHome)restore()})
    on(stage,'keydown',e=>{
     if(!o.follow||e.altKey||e.ctrlKey||e.metaKey)return
     const step=e.shiftKey?.025:.12
     if(e.key==='Home'||e.key==='Escape')restore()
     else if(e.key==='End')pointLight(1,aim[1])
     else if(e.key==='ArrowRight')pointLight(aim[0]+step,aim[1])
     else if(e.key==='ArrowLeft')pointLight(aim[0]-step,aim[1])
     else if(e.key==='ArrowUp')pointLight(aim[0],aim[1]-step)
     else if(e.key==='ArrowDown')pointLight(aim[0],aim[1]+step)
     else return
     e.preventDefault()
    })
    announce()
    const prepared=new Map(),keyRGB=rgb(key)
    function disposeLayer(layer){release(layer.texture);release(layer.silhouette);if(layer.highlight)release(layer.highlight)}
    dispose(()=>{for(const layer of prepared.values())disposeLayer(layer);prepared.clear()})
    function gel(view,item){
     const pic=item.art
     return pic.hue?mix(view.base,pic.hue,o.match*lerp(pic.confidence,1,o.match)):view.base
    }
    // Cache only the visible side, its counterpart and two recent choices.
    function material(view,item){
     if(prepared.has(item)){
       const layer=prepared.get(item)
       prepared.delete(item);prepared.set(item,layer)
       return layer
     }
     const art=item.art,scale=min(1,1240/max(art.width,art.height),sqrt(755000/(art.width*art.height)))
     const texture=surface(art.width*scale,art.height*scale)
     const c=texture.getContext('2d',{willReadFrequently:true})
     const W=texture.width,H=texture.height
     art.draw(c,0,0,W,H)
     // Project the actual shape into a soft footprint, including its rotation.
     const silhouette=surface(224,112),s=silhouette.getContext('2d')
     const a=abs(cos(item.angle)),b=abs(sin(item.angle))
     s.save();s.filter='blur(12px)'
     s.translate(112,56);s.scale(160/(a*W+b*H),54/(b*W+a*H));s.rotate(item.angle)
     s.drawImage(texture,-W/2,-H/2);s.restore()
     s.globalCompositeOperation='source-in';s.fillStyle='#080811';s.fillRect(0,0,224,112)
     const layer={texture,silhouette,accent:gel(view,item),rich:art.transparent}
     prepared.set(item,layer)
     if(prepared.size>4){
       const oldest=prepared.keys().next().value
       disposeLayer(prepared.get(oldest));prepared.delete(oldest)
     }
     let pixels
     try{pixels=c.getImageData(0,0,W,H)}catch{return layer}
     const color=rgb(layer.accent),p=pixels.data
     const response=c.createImageData(W,H),q=response.data
     const r=max(1,round(min(W,H)*.004))
     const {angle}=item,co=cos(angle),si=sin(angle),rise=abs(si)*W+abs(co)*H
     const intensity=o.intensity*(layer.rich?1:.52)
     for(let y=0;y<H;y++){
       const row=(co*(y-H*.5)-si*W*.5)/rise+.5
       for(let x=0;x<W;x++){
         const i=(y*W+x)*4
         if(!p[i+3])continue
         const u=row+x*si/rise
         const L=(p[i]*.26+p[i+1]*.6+p[i+2]*.14)/255
         const down=y+r>=H?0:p[i+r*W*4+3]
         const up=y-r<0?0:p[i-r*W*4+3]
         const left=x-r<0?0:p[i-r*4+3],right=x+r>=W?0:p[i+r*4+3]
         const rim=layer.rich?o.rim*(1-min(down,up,left,right)/255):0
         const fromBelow=clamp(.5+(up-down)*co/510+(left-right)*si/510)
         const bounce=smooth(.38,1,u)
         const gain=item.gain*(1-.12*intensity+.09*intensity*L)
         const edge=rim*(.25+.75*fromBelow)
         const lift=intensity*(bounce*bounce*(.39+.22*L)+edge*(.54+.4*bounce))
         const cool=intensity*(rim*(1-fromBelow)*.5+(1-u)**3*.105)*(1-L*.47)
         for(let j=0;j<3;j++){
           const base=p[i+j]*gain
           const reflected=lerp(base,color[j],clamp(lift*.67))+(1-base/255)*color[j]*lift*.68
           p[i+j]=reflected+keyRGB[j]*cool*(1-base/255)
         }
         q[i]=q[i+1]=q[i+2]=255
         q[i+3]=p[i+3]*clamp((.15+.63*L+.21*rim+.25*sqrt(max(0,L*(1-L))))*(layer.rich?1:.56))
       }
     }
     c.putImageData(pixels,0,0)
     const mask=surface(W,H)
     mask.getContext('2d').putImageData(response,0,0)
     layer.highlight=mask
     return layer
    }
    const gleam=own(surface(2,2)),mirror=own(surface(2,2))
    function beam(layer,side,x,y,w,h,angle){
     if(!layer.highlight||!o.intensity||!o.gloss)return
     const factor=min(1,780/max(layer.texture.width,layer.texture.height))
     const w0=max(1,round(layer.texture.width*factor)),h0=max(1,round(layer.texture.height*factor))
     if(gleam.width<w0)gleam.width=w0
     if(gleam.height<h0)gleam.height=h0
     const c=gleam.getContext('2d')
     c.clearRect(0,0,w0,h0);c.drawImage(layer.highlight,0,0,w0,h0)
     const bias=side===1?.06:-.06
     const rx=(.5+bias+(light[0]-.5)*1.38)*w0,ry=(light[1]*.97-.11)*h0
     const radius=max(w0,h0)*.62
     c.save();c.globalCompositeOperation='source-in'
     const g=stops(c.createRadialGradient(rx,ry,0,rx,ry,radius),[
       [0,rgba(key,.85)],[.3,rgba(key,.48)],[.67,rgba(key,.12)],[1,rgba(key,0)]
     ])
     c.fillStyle=g;c.fillRect(0,0,w0,h0);c.restore()
     ctx.save();ctx.globalCompositeOperation='screen';ctx.globalAlpha*=clamp(o.gloss*o.intensity)
     ctx.drawImage(gleam,0,0,w0,h0,x,y,w,h);ctx.restore()
    }
    function reflection(layer,box){
     if(!o.reflection)return
     const {x,y,width,height,angle,extent,foot,cx,cy}=box
     const rise=foot-cy
     const w0=ceil(extent*.68),h0=ceil(rise*.42)
     if(w0<1||h0<1)return
     if(mirror.width<w0)mirror.width=w0
     if(mirror.height<h0)mirror.height=h0
     const c=mirror.getContext('2d')
     c.clearRect(0,0,w0,h0)
     c.save()
     c.translate(w0*.5,0);c.scale(w0/extent,-w0/extent)
     c.translate(0,-rise);c.rotate(angle)
     c.drawImage(layer.texture,-width*.5,-height*.5,width,height);c.restore()
     c.save();c.globalCompositeOperation='destination-in'
     c.fillStyle=stops(c.createLinearGradient(0,0,0,h0),[rgba(key,.7),rgba(key,.18),rgba(key,0)])
     c.fillRect(0,0,w0,h0);c.restore()
     ctx.save();ctx.globalAlpha*=o.reflection
     ctx.drawImage(mirror,0,0,w0,h0,cx-extent/2,foot,extent,rise*.46)
     ctx.restore()
    }
    function layout(W,H){
     dirty=false;boxW=W;boxH=H
     sideBySide=W>=H*.94&&W>=485
     const compact=!sideBySide&&H<505
     for(const view of views){
       if(!view.items[view.selected].art.draw&&!pending){
          const fallback=view.items.findIndex(item=>item.art.draw)
          if(fallback!==-1)view.selected=fallback
       }
       caption(view)
       const {bar,index}=view
       const aside=compact&&views.some(v=>available(v)!==1||o.showNames)
       const width=sideBySide?W/2:aside?W*.587:W,height=sideBySide?H:H/2
       const x=sideBySide?index*width:0,y=sideBySide?0:index*height
       const r=min(width,height)
       const barHeight=bar.classList.contains('quiet')?0:44
       const padding=barHeight?max(3,min(36,height*.052)):0
       const usable=height-(aside?0:barHeight+padding)
       const room=min(usable,width*1.15),start=y+(usable-room)*.5
       bar.classList.toggle('compact',aside)
       const size=clamp(r*.032,14,24)
       const floor=start+room*.84,top=start+room*.065
       view.slot={x,y,width,height,usable:room,floor,top,start,aside}
       const right=W-width
       Object.assign(bar.style,{
         left:(aside?width+right*.5:x+width*.5)+'px',top:(aside?y+height*.5:y+height-padding-barHeight)+'px',
         maxWidth:max(1,(aside?right:width)-8)+'px',fontSize:size+'px'
       })
     }
    }
    function framing(view,item){
     const {width:W,usable:H,x,y,top,floor}=view.slot
     const {angle,art}=item,aspect=art.aspect||1
     const a=abs(cos(angle)),b=abs(sin(angle))
     const bw=aspect*a+b,bh=aspect*b+a
     const A=W*.96,B=(floor-top)*(1-o.clearance)
     const scale=min(A/bw,B/bh)*min(1,o.size*item.size)
     const width=scale*aspect,height=scale
     const extent=scale*bw,rise=scale*bh
     const cx=x+clamp(item.x*W,(W-A+extent)*.5,(W+A-extent)*.5)
     const cy=clamp(top+item.y*B,top+rise*.5,floor-(rise*.5+o.clearance*H*.5))
     const foot=cy+rise*.5+o.clearance*H*.53
     return {cx,cy,width,height,extent,rise,angle,foot}
    }
    function illumination(view,accent){
     const {x,start:y,width:W,usable:H,floor:F,usable:U}=view.slot
     const px=x+W*(.5+(light[0]-.5)*.51),py=y+U*(.36+light[1]*.47)
     const intensity=o.intensity
     if(!intensity)return
     const spread=o.spread
     // Both pools are painted on one backdrop. Their edges cross the center line.
     ctx.save();ctx.globalCompositeOperation='screen'
     shadow(x+W*.5,y+H*.47,W*.92*spread,H*.7*spread,accent,.4*intensity)
     shadow(px,py,W*.54*spread,U*.51*spread,accent,.38*intensity)
     shadow(x+W*.5,F-U*.043,W*.86*spread,H*.277*spread,accent,.85*intensity)
     shadow(px,F-U*.016,W*.52*spread,U*.124*spread,mix(accent,key,.30),.48*intensity)
     shadow(px,y+U*.242,W*.33*spread,U*.39*spread,key,.089*intensity)
     ctx.restore()
    }
    function place(view,item,f,old){
     if(!item.art.draw||f<=0)return null
     const {slot}=view
     const base=framing(view,item)
     const {width,height,extent,rise,angle}=base
     const {dir=1}=view.transition||{}
     const advance=(old?-dir:dir)*(1-f)
     const cx=clamp(base.cx+advance*min(slot.width*.105,width*.26),slot.x+extent*.5,slot.x+slot.width-extent*.5)
     const cy=min(base.cy+(1-f)*rise*.085,slot.floor-rise*.5)
     const box={...base,cx,cy}
     const layer=material(view,item)
     ctx.save()
     ctx.globalAlpha=f
     if(o.shadow){
        const fx=cx-(light[0]-.5)*extent*.36
        const depth=max(3,slot.usable*.043)
        const dark='#080810'
        shadow(fx,box.foot,extent*.72,depth*2.7,dark,o.shadow*.38)
        const width=extent*(1.12+.25*light[1]),height=depth*(2.5+light[1]*.6)
        ctx.save();ctx.globalAlpha*=o.shadow*.63
        ctx.drawImage(layer.silhouette,fx-width*.5,box.foot-height*.5,width,height);ctx.restore()
     }
     reflection(layer,box)
     ctx.translate(cx,cy);ctx.rotate(angle)
     ctx.drawImage(layer.texture,-width/2,-height/2,width,height)
     beam(layer,view.index,-width/2,-height/2,width,height,angle)
     ctx.restore()
     return box
    }
    return(W,H,t,dt,ratio)=>{
     if(pending&&views.every(view=>!available(view)))return
     if(W!==boxW||H!==boxH||dirty)layout(W,H)
     if(reduced)for(const view of views)view.transition=null
     const step=reduced||!o.lag?1:1-exp(-max(.008,dt)/o.lag)
     for(let j=0;j<2;j++)light[j]=lerp(light[j],aim[j],step)
     let active=abs(light[0]-aim[0])+abs(light[1]-aim[1])>.0003
     ctx.fillStyle=paper;ctx.fillRect(0,0,W,H)
     for(const view of views){
       const {transition:m,items,selected}=view
       if(m){
         m.at+=dt
         if(m.at>=o.duration)view.transition=null
         else active=true
       }
       const accent=gel(view,items[selected])
       const k=view.transition?smooth(0,1,m.at/o.duration):1
       illumination(view,k===1?accent:mix(gel(view,items[m.old]),accent,k))
     }
     for(const view of views){
       const {transition:m,items,selected}=view
       if(m)place(view,items[m.old],1-smooth(0,.63,m.at/o.duration),true)
       view.box=place(view,items[selected],m?smooth(.14,1,m.at/o.duration):1,false)
     }
     if(active&&!reduced)animate()
    }
  }
}
