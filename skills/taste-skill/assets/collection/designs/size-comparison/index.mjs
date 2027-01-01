// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "items": [
    {
      "name": "Mini",
      "size": 5,
      "appearance": "Record",
      "src": "media/retail/sunshower.webp",
      "alt": "Bridge print on a pale green record",
      "tint": "#a4c4a4",
      "artSize": 0.49,
      "focusX": 0.5,
      "focusY": 0.63
    },
    {
      "name": "Single",
      "size": 7,
      "appearance": "Record",
      "src": "media/retail/kingfisher.webp",
      "alt": "Kingfisher print on a vermilion record",
      "tint": "#d1401e",
      "artSize": 0.425,
      "focusX": 0.52,
      "focusY": 0.21
    },
    {
      "name": "Album",
      "size": 12,
      "appearance": "Record",
      "src": "media/retail/mallows.webp",
      "alt": "Flowers and a bird on black vinyl",
      "tint": "#232327",
      "artSize": 0.37,
      "focusX": 0.51,
      "focusY": 0.44
    },
    {
      "name": "EP",
      "size": 10,
      "appearance": "Record",
      "src": "media/retail/moon.webp",
      "alt": "Moonlit bridge on a blue record",
      "tint": "#315875",
      "artSize": 0.4,
      "focusX": 0.51,
      "focusY": 0.37
    }
  ],
  "label": "Compare nominal record diameters",
  "unit": "in",
  "reference": "Reference",
  "same": "Same size",
  "missing": "No size",
  "empty": "No items",
  "first": 2,
  "font": "\"Inter Tight\", Arial, sans-serif",
  "captionFont": "\"IBM Plex Mono\", monospace",
  "paper": "#100f11",
  "ink": "#f7f4ed",
  "accent": "#ffb36b",
  "lightColor": "#ffe4c1",
  "exposure": 1,
  "light": -29,
  "shine": 0.82,
  "grain": 0.022,
  "gaps": 0.045,
  "duration": 320,
  "precision": 2,
  "follow": false,
  "guides": true,
  "layout": "Objects",
  "spanWeight": 500,
  "origin": 0.17,
  "extent": 0.66,
  "level": 0.58,
  "stagger": 0.26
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
function lettering(ctx,o){
 const family=o.font||'Inter Tight, sans-serif',face=o.captionFont||family
 function set(size,weight=500,font=family,spacing=-.018){
   ctx.font=weight+' '+max(size,.1)+'px '+font
   ctx.letterSpacing=(size*spacing)+'px'
 }
 function width(str,size,weight,font,spacing){
   set(size,weight,font,spacing)
   return ctx.measureText(String(str)).width
 }
 function txt(str,x,y,size,color,weight=500,align='center',limit=Infinity,font=family,spacing=-.018){
   if(!(size>0&&limit>0)||str==null)return
   const value=String(str)
   set(size,weight,font,spacing)
   if(limit<1e6){
     const n=ctx.measureText(value).width
     if(n>limit)set(size*limit/n,weight,font,spacing)
   }
   ctx.textAlign=align
   ctx.textBaseline='middle'
   ctx.fillStyle=color
   ctx.fillText(value,x,y+size*.012)
   ctx.letterSpacing='0px'
 }
 const cap=(str,x,y,size,color,align='center',limit=Infinity)=>txt(str,x,y,size,color,500,align,limit,face,.012)
 function rect(x,y,w,h,fill,r=0,stroke='',lw=1){
    if(!(w>0&&h>0))return
    ctx.beginPath()
    if(r>0)ctx.roundRect(x,y,w,h,min(r,w*.5,h*.5))
    else ctx.rect(x,y,w,h)
    if(fill){ctx.fillStyle=fill;ctx.fill()}
    if(stroke&&lw>0){ctx.strokeStyle=stroke;ctx.lineWidth=lw;ctx.stroke()}
 }
 const ink=(color,lw=1,end='round')=>{
   if(color&&lw>0){ctx.strokeStyle=color;ctx.lineWidth=lw;ctx.lineCap=end;ctx.lineJoin='round';ctx.stroke()}
 }
 const line=(x,y,X,Y,color,lw=1,end='round')=>{
   ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(X,Y);ink(color,lw,end)
 }
 const poly=(points,fill='',color='',lw=1,close=!!fill)=>{
   ctx.beginPath()
   for(const [x,y] of points)ctx.lineTo(x,y)
   if(close)ctx.closePath()
   if(fill){ctx.fillStyle=fill;ctx.fill()}
   if(color)ink(color,lw)
 }
 const arc=(x,y,r,start,finish,color,lw=1,end='butt')=>{
   if(!(r>0&&abs(finish-start)>.00001))return
   ctx.beginPath();ctx.arc(x,y,r,start,finish,finish<start);ink(color,lw,end)
 }
 return {txt,cap,width,rect,line,poly,ink,arc}
}
export function mount(root, options = {}) {
  const doc=root.ownerDocument, win=doc.defaultView
  const o={...defaults,...options}
  const limits={"grain":[0,0.12,0.001],"first":[1,10,1],"exposure":[0.55,1.55,0.01],"light":[-80,80,1],"shine":[0,1.5,0.01],"gaps":[0.012,0.12,0.001],"duration":[0,1400,10],"precision":[0,5,1],"spanWeight":[300,900,10],"origin":[0,0.75,0.005],"extent":[0.16,1,0.005],"level":[0.1,0.9,0.005],"stagger":[0,1,0.01]}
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
  const host=element('div',root,'view-size-comparison')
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
    const valid=v=>v!=null&&v!==''&&Number.isFinite(+v)&&+v>=0
    const items=values('items',10,0).map((obj,i)=>({...obj,name:String(obj?.name||i+1),size:valid(obj?.size)?+obj.size:null,aspect:1}))
    const num=(v,f)=>Number.isFinite(+v)?+v:f
    const unit=o.unit?' '+o.unit:''
    function number(v){
     const str=Number(v.toFixed(o.precision))
     return str>0||v===0?String(str):'<'+10**(-o.precision)
    }
    const unitText=v=>v==null?o.missing:number(v)+unit
    const n=items.length
    const light=rgb(o.lightColor)
    const figure=element('figure',host)
    figure.dataset.picture=''
    figure.setAttribute('aria-label',o.label)
    host.style.background=o.paper
    host.style.fontFamily=o.font
    host.style.color=o.ink
    host.style.setProperty('--quiet',mix(o.paper,o.ink,.78))
    host.style.setProperty('--accent',o.accent)
    host.style.setProperty('--mono',o.captionFont)
    if(!n){
     figure.className='empty'
     figure.textContent=o.empty
     return ()=>{}
    }
    // A row is calibrated by two points at the same height in its source image.
    // Only the distance between those points is proportional. Perspective remains.
    if(o.layout==='Spans'){
     figure.remove()
     const {txt,line,rect}=lettering(ctx,o)
     const longest=max(1e-8,...items.map(s=>s.size||0))
     host.setAttribute('role','img')
     host.setAttribute('aria-label',[o.label,...items.map(s=>s.name+' '+unitText(s.size)+(s.alt?', '+s.alt:''))].join('. '))
     for(const f of new Set([o.font,o.captionFont].filter(Boolean))){
       try{doc.fonts?.load(o.spanWeight+' 16px '+f).then(request,()=>{})}catch{}
     }
     for(const s of items){
       const image=s.photo=element('img')
       if(s.src){
         if(/^https?:\/\//i.test(s.src))image.crossOrigin='anonymous'
         image.decoding='async'
         on(image,'load',request);on(image,'error',request)
         image.src=s.src
       }
     }
     let elapsed=0,external=null
     on(host,'compare:measure',ev=>{
       const value=ev.detail?.progress
       external=Number.isFinite(value)?clamp(value):null
       request()
     })
     return(w,h,t,dt)=>{
        const row=h/n
        if(min(row,w)<1)return
        rect(0,0,w,h,o.paper)
        if(external===null&&!reduced&&o.duration)elapsed=clamp(elapsed+1000*dt/o.duration)
        else elapsed=1
        if(elapsed<1)animate()
        const progress=reduced?1:external??elapsed
        const caption=min(.41*row,clamp(min(row*.16,w*.105),24,72))
        const strip=row-caption
        const a=clamp(o.origin,0,1-o.extent)*w,stroke=clamp(w/520,.9,2.4)
        for(const [i,s]of items.entries()){
           const top=row*i,baseline=top+strip,cy=baseline+caption*.5
           const img=s.photo,x0=clamp(num(s.start,.2)),x1=clamp(num(s.end,.8))
           const y=clamp(num(s.axis,.5))
           const span=s.size==null?0:o.extent*w*(s.size/longest)
           const b=a+span
           const amount=smooth(0,1,clamp(progress*(1+o.stagger)-o.stagger*i/max(1,n-1)))
           const axis=top+strip*o.level
           const can=span>0&&x1-x0>1e-6&&img.naturalWidth&&img.naturalHeight
           if(can){
             const W=span/(x1-x0),H=W*img.naturalHeight/img.naturalWidth
             ctx.save()
             ctx.beginPath();ctx.rect(0,top,w,strip);ctx.clip()
             ctx.globalAlpha=min(1,o.exposure)
             ctx.drawImage(img,a-x0*W,axis-y*H,W,H)
             ctx.restore()
           }
           const label=min(w*.049,caption*.49,30)
           const prefix=s.name+'   '+unitText(s.size)
           const space=max(label*1.1*(1+prefix.length*.276),w*.125)
           const half=min((b-a)*.49,space),middle=(a+b)*.5
           if(o.guides&&span>=w*.33&&amount>0){
             ctx.save()
             ctx.globalAlpha=min(1,amount*3)
             if(can)for(const x of [a,b]){
                line(x,axis,x,cy,rgba('#000000',.64),stroke*2)
                line(x,axis,x,cy,o.accent,stroke)
                for(const [scale,color] of [[4.5,'#121315'],[3.4,o.accent],[1.5,o.paper]]){
                  ctx.beginPath();ctx.arc(x,axis,stroke*scale,0,tau);ctx.fillStyle=color;ctx.fill()
                }
             }
             const d=caption*.17
             ctx.save()
             ctx.beginPath();ctx.rect(a-stroke,baseline,w*amount+2*stroke,caption);ctx.clip()
             for(const x of [a,b])line(x,cy-d,x,cy+d,o.accent,stroke)
             line(a,cy,middle-half,cy,o.accent,stroke)
             line(middle+half,cy,b,cy,o.accent,stroke)
             ctx.restore();ctx.restore()
           }
           txt(prefix,span<w*.33?w*.5:middle,cy,label,o.ink,o.spanWeight,'center',span<w*.33?w*.92:half*1.8,o.captionFont||o.font,-.022)
        }
     }
    }
    const row=element('div',figure,'row')
    row.setAttribute('role','radiogroup')
    row.setAttribute('aria-label',o.label)
    const announce=element('span',figure,'status')
    announce.setAttribute('role','status')
    let active=-1,layout=null,time=1,from=0,now=0
    const invalidate=()=>{layout=null;request()}
    for(const f of new Set([o.font,o.captionFont].filter(Boolean))){
     try{doc.fonts?.load('500 16px '+f).then(invalidate,()=>{})}catch{}
    }
    const base=doc.createElement('canvas'),g=base.getContext('2d',{willReadFrequently:true})
    dispose(()=>{base.width=base.height=1})
    // Normalize the opaque bounds once. Transparent margins never affect a measured height.
    function source(item,image){
     const W=image.naturalWidth,H=image.naturalHeight
     const ratio=min(1,1100/max(W,H))
     const w=base.width=max(1,round(W*ratio)),h=base.height=max(1,round(H*ratio))
     g.drawImage(image,0,0,w,h)
     let left=0,right=w-1,top=0,bottom=h-1
     try{
        const pixels=g.getImageData(0,0,w,h).data
        left=w;right=-1;top=h;bottom=-1
        for(let i=3;i<pixels.length;i+=4){
           if(pixels[i]<16)continue
           const x=(i>>2)%w,y=floor((i>>2)/w)
           left=min(x,left);right=max(x,right);top=min(y,top);bottom=max(y,bottom)
        }
     }catch{return}
     if(right<left||bottom<top)return
     item.bounds=[left/w*W,top/h*H,(right-left+1)/w*W,(bottom-top+1)/h*H]
     item.aspect=item.bounds[2]/item.bounds[3]
    }
    function sprite(item,targetW,targetH,ratio){
     const el=item.canvas,isDisc=item.appearance==='Record'
     if(!item.size||!isDisc&&!item.bounds){
        el.hidden=true
        el.style.display='none'
        return
     }
     el.hidden=false;el.style.display=''
     el.style.width=targetW+'px';el.style.height=targetH+'px'
     const scale=min(2,max(1.45,ratio),1050/max(targetW,targetH))
     const w=max(1,round(scale*targetW)),h=max(1,round(scale*targetH))
     const key=w+' '+h+' '+Boolean(item.image)
     if(item.key===key)return
     item.key=key
     el.width=w;el.height=h
     const paint=el.getContext('2d',{willReadFrequently:true})
     paint.imageSmoothingQuality='high'
     if(!isDisc){
        paint.drawImage(item.image,...item.bounds,0,0,w,h)
        const raw=paint.getImageData(0,0,w,h),a=raw.data
        const theta=o.light*rad
        for(let y=0,k=0;y<h;y++)for(let x=0;x<w;x++,k+=4){
           if(!a[k+3])continue
           const lum=(.5-x/w)*cos(theta)+(.5-y/h)*sin(-theta)
           for(let j=0;j<3;j++){
              const tint=1+o.shine*(.52*lum+.12*(light[j]/255-1))
              a[k+j]=o.exposure*a[k+j]*tint
           }
        }
        paint.putImageData(raw,0,0)
        return
     }
     // A grooved material reflects a strip light along the tangent of each track.
     const tint=rgb(item.tint||o.ink),art=clamp(num(item.artSize,.39),.16,.83)
     const seed=random(193)
     const offset=o.light*rad
     const dx=cos(offset),dy=sin(offset)
     if(item.image){
        const W=item.image.naturalWidth,H=item.image.naturalHeight,L=min(W,H)
        const sx=clamp(num(item.focusX,.5)*W-L*.5,0,W-L)
        const sy=clamp(num(item.focusY,.5)*H-L*.5,0,H-L)
        const left=(1-art)*.5
        paint.drawImage(item.image,sx,sy,L,L,w*left,h*left,w*art,h*art)
     }
     const raw=paint.getImageData(0,0,w,h),a=raw.data
     const density=clamp(targetH/4.55,5,118)
     const pitch=.032
     const lanes=round(clamp(item.size*.43,1,7))
     for(let y=0,k=0;y<h;y++)for(let x=0;x<w;x++,k+=4){
        const u=(x+.5)/w*2-1,v=(y+.5)/h*2-1,r=sqrt(u*u+v*v)
        if(r>1||r<pitch){a[k+3]=0;continue}
        const noise=(seed()-.5)*o.grain*255
        const lx=-u*dx+v*dy
        const view=lx/max(r,.001)
        if(r<art&&a[k+3]>8){
           const cut=1-.19*exp(-abs(r-art)/.005)+.12*exp(-abs(r-art+.015)/.006)
           for(let j=0;j<3;j++)a[k+j]=(a[k+j]*(1+lx*.16)+noise)*o.exposure*cut
        }else{
           const p=(r-art)/(1-art)
           const lane=fract((p-.087)*lanes*1.14)
           const raised=lane<.016||p<.079||p>.965
           const press=sin(r*density*tau*1.03+.25*sin(47*r))
           const line=sin(r*density*tau*.62)
           const track=raised?.4:.9+.11*press+.075*line+.065*sin(r*177+.27*cos(33*r))
           const hit=abs(view)
           const shine=(.21*pow(hit,7)+.39*pow(hit,38)+.12*pow(hit,210))*(1+.35*view)
           const body=(.75+.22*lx+.09*sin(r*27))*track
           const rim=exp(-abs(1-r-.005)*240)*(.38+.12*view)
           const stamp=r<art||abs(r-pitch)<.008
           const glossy=o.shine*(shine*(raised?.36:1)*(.72+.18*line+.2*press)+rim)
           for(let j=0;j<3;j++){
              let value=stamp?light[j]*.73:tint[j]*body+(255-tint[j]*.58)*glossy*(light[j]/255)
              a[k+j]=(value+noise)*o.exposure
           }
        }
        a[k+3]=255*clamp((1-r)*h*.5)*clamp((r-pitch)*h*.5)
     }
     paint.putImageData(raw,0,0)
    }
    function difference(i,reference=active){
     const s=items[i]
     if(s.size===null||reference<0)return ''
     if(i===reference)return o.reference
     const d=s.size-items[reference].size
     return abs(d)<1e-10?o.same:(d>0?'+':'−')+unitText(abs(d))
    }
    function reveal(i){
     const cur=items[i]
     if(!layout||!cur)return
     const x=figure.scrollLeft,W=figure.clientWidth
     if(cur.left<x||cur.left+cur.width>x+W)figure.scrollLeft=cur.center-W*.5
    }
    function pick(i,focus=false){
     if(!items[i]||items[i].size===null)return
     if(active!==i){
       const old=active
       active=i
       for(const [j,obj]of items.entries()){
          obj.el.setAttribute('aria-checked',String(j===i))
          obj.el.tabIndex=j===i?0:-1
          obj.diff.textContent=difference(j)
          obj.el.setAttribute('aria-label',[obj.name,unitText(obj.size),difference(j),obj.alt].filter(Boolean).join('. '))
       }
       announce.textContent=[items[i].name,o.reference,...items.filter((s,j)=>j!==i).map(s=>s.name+' '+s.diff.textContent)].join('. ')
       time=old<0||reduced||!o.duration?1:0
       from=now
       if(layout)reveal(i)
       request()
     }
     if(focus)items[i].el.focus({preventScroll:true})
    }
    for(const [i,s]of items.entries()){
     const el=element('button',row)
     el.type='button';el.setAttribute('role','radio')
     el.setAttribute('aria-checked','false');el.tabIndex=-1
     el.disabled=s.size===null
     const art=element('canvas',el,'object')
     art.setAttribute('aria-hidden','true')
     const copy=element('span',el,'copy')
     const name=element('span',copy,'name')
     name.textContent=s.name
     const dim=element('span',copy,'size')
     dim.textContent=unitText(s.size)
     const diff=element('span',copy,'diff')
     Object.assign(s,{el,canvas:art,diff,copy,nameEl:name,dim})
     if(s.src){
        const img=new win.Image()
        if(/^https?:/i.test(s.src))img.crossOrigin='anonymous'
        img.onload=()=>{
           if(!alive)return
           s.image=img
           if(s.appearance!=='Record')source(s,img)
           invalidate()
        }
        img.src=s.src
        dispose(()=>{img.onload=null;img.removeAttribute('src')})
     }
     dispose(()=>{art.width=art.height=1})
     on(el,'click',()=>pick(i))
     if(o.follow)on(el,'pointerenter',ev=>{if(ev.pointerType==='mouse')pick(i)})
     on(el,'keydown',ev=>{
       if(ev.altKey||ev.ctrlKey||ev.metaKey)return
       const candidates=items.map((s,k)=>s.size!==null?k:null).filter(k=>k!==null)
       const pos=candidates.indexOf(i)
       const keys={Home:0,End:candidates.length-1,ArrowRight:pos+1,ArrowDown:pos+1,ArrowLeft:pos-1,ArrowUp:pos-1}
       if(!Object.hasOwn(keys,ev.key))return
       ev.preventDefault();pick(candidates[mod(keys[ev.key],candidates.length)],true)
     })
    }
    const first=min(o.first,n)-1
    pick(items[first].size!==null?first:items.findIndex(s=>s.size!==null))
    on(figure,'scroll',request,{passive:true})
    function arrange(w,h,ratio){
     const name=clamp(min(h*.044,w/max(n,4)*.105),14,24)
     const amount=clamp(min(h*.081,w/max(n,4)*.23),20,48)
     const small=clamp(min(h*.031,w/max(n,4)*.08),12.8,18)
     const gap=clamp(h*o.gaps,10,66)
     const pad=clamp(h*.062,12,35)
     const space=clamp(h*.011,3,7)
     for(const [key,value]of Object.entries({name,value:amount,small,pad,space}))host.style.setProperty('--'+key,value+'px')
     const ch=ceil(name*1.2+amount*1.14+small*1.28+space*2)
     const axis=(h-ch-pad)*.5
     host.style.setProperty('--axis',axis+'px')
     const maxSize=max(1e-8,...items.map(s=>s.size||0))
     const height=max(1,axis*2-pad*1.25)
     for(const [i,s]of items.entries()){
        if(!s.size&&s.size!==0){
           s.dim.style.fontSize=name+'px'
        }
        const width=el=>{
           const style=win.getComputedStyle(el)
           ctx.font=style.fontWeight+' '+style.fontSize+' '+style.fontFamily
           return text=>ctx.measureText(text).width
        }
        const nm=width(s.nameEl)(s.name),sz=width(s.dim)(s.dim.textContent)
        let extra=0
        const calc=width(s.diff)
        for(let k=0;k<n;k++){
           if(items[k].size===null)continue
           extra=max(extra,calc(difference(i,k)))
        }
        s.minimum=max(53,ceil(max(nm,sz,extra))+6)
     }
     const extent=(s,r)=>max(s.minimum,s.size*s.aspect*r+gap)
     const length=r=>items.reduce((sum,s)=>sum+extent(s,r),0)
     let lo=0,hi=height/maxSize
     const safe=max(w,length(0),min(length(hi*.55),w*max(1,n/4)))
     for(let j=0;j<20;j++){
        const t=.5*(lo+hi)
        if(length(t)>safe)hi=t
        else lo=t
     }
     let scale=lo
     if(scale<.15*height/maxSize)scale=min(height/maxSize,max(scale,.15*height/maxSize))
     const surplus=max(0,(w-length(scale))/n)
     let left=0
     for(const s of items){
        const tall=(s.size||0)*scale,wide=tall*s.aspect
        const width=extent(s,scale)+surplus
        Object.assign(s,{left,center:left+width*.5,width,tall,wide})
        s.el.style.left=left+'px'
        s.el.style.width=width+'px'
        sprite(s,wide,tall,ratio)
        left+=width
     }
     row.style.width=left+'px'
     time=1
     return {w,h,axis,ratio}
    }
    return (w,h,t,dt,ratio)=>{
     if(!layout||layout.w!==w||layout.h!==h||layout.ratio!==ratio){
        layout=arrange(w,h,ratio)
        reveal(active)
     }
     if(active<0||!o.guides)return
     const sel=items[active],dest=sel.tall,mid=layout.axis
     if(time<1&&!reduced)time=min(1,time+dt*1000/o.duration)
     else time=1
     now=lerp(from,dest,smooth(0,1,time))
     if(time<1)animate()
     const ruler=sel.center-figure.scrollLeft-.5*sel.wide-clamp(h*.019,4,12)
     const y0=mid-now*.5,y1=mid+now*.5
     ctx.beginPath()
     ctx.setLineDash([2,4])
     ctx.strokeStyle=rgba(o.accent,.49);ctx.lineWidth=1
     for(const y of [y0,y1]){ctx.moveTo(0,y);ctx.lineTo(w,y)}
     ctx.stroke()
     ctx.setLineDash([])
     ctx.strokeStyle=o.accent;ctx.lineWidth=1.5
     ctx.beginPath()
     ctx.moveTo(ruler,y0);ctx.lineTo(ruler,y1)
     for(const y of [y0,y1]){ctx.moveTo(ruler-3,y);ctx.lineTo(ruler+3,y)}
     ctx.stroke()
    }
  }
}
