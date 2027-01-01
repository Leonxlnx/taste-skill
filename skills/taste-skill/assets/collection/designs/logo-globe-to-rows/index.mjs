// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "items": [
    {
      "name": "Figma",
      "src": "media/devicon/figma.png",
      "category": "Interface design",
      "scale": 1
    },
    {
      "name": "Docker",
      "src": "media/devicon/docker.png",
      "category": "Containers",
      "scale": 1.09
    },
    {
      "name": "Vue",
      "src": "media/devicon/vuejs.png",
      "category": "Web framework",
      "scale": 1
    },
    {
      "name": "Git",
      "src": "media/devicon/git.png",
      "category": "Version control",
      "scale": 1
    },
    {
      "name": "TypeScript",
      "src": "media/devicon/typescript.png",
      "category": "Programming language",
      "scale": 1
    },
    {
      "name": "Blender",
      "src": "media/devicon/blender.png",
      "category": "3D creation",
      "scale": 1
    },
    {
      "name": "Python",
      "src": "media/devicon/python.png",
      "category": "Programming language",
      "scale": 1
    },
    {
      "name": "Svelte",
      "src": "media/devicon/svelte.png",
      "category": "Web framework",
      "scale": 1
    },
    {
      "name": "Vite",
      "src": "media/devicon/vitejs.png",
      "category": "Build tools",
      "scale": 1
    },
    {
      "name": "Kotlin",
      "src": "media/devicon/kotlin.png",
      "category": "Programming language",
      "scale": 1
    },
    {
      "name": "Swift",
      "src": "media/devicon/swift.png",
      "category": "Programming language",
      "scale": 0.93
    },
    {
      "name": "VS Code",
      "src": "media/devicon/vscode.png",
      "category": "Code editor",
      "scale": 1
    },
    {
      "name": "Rust",
      "src": "media/devicon/rust.png",
      "category": "Programming language",
      "scale": 1
    },
    {
      "name": "Flutter",
      "src": "media/devicon/flutter.png",
      "category": "App development",
      "scale": 1
    },
    {
      "name": "Node.js",
      "src": "media/devicon/nodejs.png",
      "category": "JavaScript runtime",
      "scale": 1
    }
  ],
  "label": "Development and design tools",
  "first": 9,
  "view": "globe",
  "rowLabel": "View all",
  "globeLabel": "Globe",
  "font": "\"Inter Tight\", Arial, sans-serif",
  "captionFont": "\"Inter Tight\", Arial, sans-serif",
  "paper": "#f2f6f7",
  "ink": "#152025",
  "sphere": "#c2dfe9",
  "accent": "#035b88",
  "size": 0.935,
  "depth": 0.79,
  "dots": 0.63,
  "duration": 0.72,
  "turn": 0.89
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
  const limits={"first":[1,36,1],"size":[0.6,1.25,0.01],"depth":[0,1,0.01],"dots":[0,1,0.01],"duration":[0,1.8,0.01],"turn":[0.3,1.6,0.01]}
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
  const host=element('div',root,'view-logo-globe-to-rows')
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
    const images=new Map()
    function load(input){
     const src=typeof input==='string'?input:input?.src
     if(typeof src!=='string'||!src.trim())return null
     if(images.has(src))return images.get(src)
     const picture=element('img')
     if(/^https?:\/\//i.test(src))picture.crossOrigin='anonymous'
     picture.decoding='async'
     on(picture,'load',request);on(picture,'error',request)
     images.set(src,picture)
     picture.src=src
     return picture
    }
    function show(image,x,y,w,h,fit='cover',posX=.5,posY=.5,context=ctx){
     if(!(image?.naturalWidth&&image.naturalHeight&&w>0&&h>0))return false
     const iw=image.naturalWidth,ih=image.naturalHeight
     const k=(fit==='contain'?min:max)(w/iw,h/ih)
     const a=min(w/k,iw),b=min(h/k,ih)
     context.drawImage(image,(iw-a)*posX,(ih-b)*posY,a,b,x+(w-a*k)*posX,y+(h-b*k)*posY,a*k,b*k)
     return true
    }
    const {width,txt,rect,line,arc,poly,ink}=lettering(ctx,o)
    const face=o.font,small=o.captionFont||face
    const copy=v=>String(v??'').trim()
    const glyphs=typeof win.Intl?.Segmenter==='function'?new win.Intl.Segmenter(undefined,{granularity:'grapheme'}):null
    const units=t=>glyphs?Array.from(glyphs.segment(t),v=>v.segment):Array.from(t)
    const cache=new Map()
    if(doc.fonts)on(doc.fonts,'loadingdone',()=>{cache.clear();request()})
    // Fit whole words at a shared size. Split an unbroken run only as a last resort.
    function fit(text,W,H,top,weight,font=face,spacing=-.035,leading=1.07){
     text=copy(text)
     W=max(W,.1);H=max(H,.1)
     const key=JSON.stringify([text,W,H,top,weight,font,spacing,leading])
     if(cache.has(key))return cache.get(key)
     const lines=text.split(/\r?\n/).map(x=>x.trim().split(/\s+/))
     const lengths=new Map()
     const measure=s=>{
        if(!lengths.has(s))lengths.set(s,width(s,100,weight,font,spacing)/100)
        return lengths.get(s)
     }
     function wrap(size,split){
        const limit=W/size,rows=[]
        for(const words of lines){
          let row=''
          for(const token of words){
            const full=row?row+' '+token:token
            if(measure(full)<=limit){row=full;continue}
            if(row)rows.push(row)
            row=token
            if(measure(row)>limit){
               if(!split)return
               row=''
               for(const c of units(token)){
                 if(row&&measure(row+c)>limit){rows.push(row);row=''}
                 row+=c
               }
            }
          }
          rows.push(row)
        }
        const height=(1+(rows.length-1)*leading)*size
        if(height<=H+.001)return {rows,size,height,step:leading*size}
     }
     function choose(split){
        let lo=0,hi=min(H,top),result
        for(let i=0;i<11;i++){
          const n=i?(lo+hi)*.5:hi
          const next=wrap(n,split)
          if(next){lo=n;result=next;if(!i)break}
          else hi=n
        }
        return result
     }
     let result=choose(false)
     if(!result||result.size<min(top*.62,H*.4)){
       const alt=choose(true)
       if(alt&&(!result||alt.size>result.size*1.35))result=alt
     }
     if(!result)result={rows:[],height:0,size:0,step:0}
     if(cache.size>240)cache.clear()
     cache.set(key,result)
     return result
    }
    function block(text,x,y,W,H,top,color,weight=600,font=face,spacing=-.035,leading=1.07,align='left'){
     if(!text||W<=0||H<=0)return
     const {rows,size,step}=fit(text,W,H,top,weight,font,spacing,leading)
     rows.forEach((v,i)=>txt(v,x,y+(i-(rows.length-1)/2)*step,size,color,weight,align,W,font,spacing))
    }
    const values=(key,n,m)=>Array.isArray(o[key])&&o[key].length>=m?o[key].slice(0,n):defaults[key]
    const named=k=>copy(o[k])||defaults[k]
    function setBox(button,x,y,W,H,z){
      const key=[round(x),round(y),round(W),round(H),z].join('/')
      if(button.dataset.box===key)return
      button.dataset.box=key
      Object.assign(button.style,{left:round(x)+'px',top:round(y)+'px',width:round(W)+'px',height:round(H)+'px',zIndex:String(z)})
    }
    function fitMark(item,x,y,W,H,color){
      const k=item.scale,art=item.art
      const w=W*k,h=H*k
      if(!show(art,x-w*.5,y-h*.5,w,h,'contain')){
         const letters=item.name.split(/\s+/).slice(0,2).map(s=>units(s)[0]||'').join('').toUpperCase()
         txt(letters,x,y,min(w,h)*.687,color,700,'center',w*.96,face,-.055)
      }
    }
    function itemData(value,i){
      return {i,name:copy(value?.name)||String(i+1),art:load(value),scale:Number.isFinite(value?.scale)?clamp(value.scale,.4,1.17):1}
    }
    host.setAttribute('role','group');host.setAttribute('aria-label',named('label'))
    host.style.color=o.ink
    const status=element('div',host,'sr')
    status.setAttribute('aria-live','polite');status.setAttribute('aria-atomic','true')
    dispose(()=>{for(const image of images.values())image.removeAttribute('src');images.clear();cache.clear()})
    const items=values('items',36,2).map((v,i)=>({...itemData(v,i),category:copy(v?.category)}))
    const N=items.length
    // Equal-area latitude samples. Each mark keeps its own coordinates in both views.
    function spherePoint(i,n){
      const y=1-2*(i+.5)/n
      const a=i*2.39996323,r=sqrt(max(0,1-y*y))
      return {x:r*cos(a),z:r*sin(a),y}
    }
    const coords=range(N,i=>spherePoint(i,N))
    const cloud=range(1500,i=>spherePoint(i,1500))
    const area=element('div',host,'area'),track=element('div',area,'marks')
    track.setAttribute('role','group');track.setAttribute('aria-label',named('label'))
    const toggle=element('button',host)
    toggle.type='button';toggle.style.color=o.ink
    let index=clamp(o.first-1,0,N-1),rows=o.view==='rows',morph=+rows
    let rotation=[0,0,0,1],drag=null,turn=null
    let colCount=1,highlight=-1,reveal=true,reflow='',over=false
    // Compose screen-space rotations so a horizontal drag works equally well at the poles.
    function rotate(q,x,y,theta){
      const [a,b,c,d]=q,s=sin(theta*.5),v=cos(theta*.5)
      const X=x*s,Y=y*s
      const out=[v*a+X*d+Y*c,v*b+Y*d-X*c,v*c+X*b-Y*a,v*d-X*a-Y*b]
      const k=1/hypot(...out)
      return out.map(n=>n*k)
    }
    function orient(p){
       const [a,b,c,d]=rotation
       const x=2*(b*p.z-c*p.y),y=2*(c*p.x-a*p.z),z=2*(a*p.y-b*p.x)
       return {x:p.x+d*x+b*z-c*y,y:p.y+d*y+c*x-a*z,z:p.z+d*z+a*y-b*x}
    }
    const start=coords[index]
    rotation=rotate(rotation,0,1,2.39996323*index-PI/2)
    rotation=rotate(rotation,1,0,asin(start.y))
    function report(event){
      const {name,category}=items[index]
      status.textContent=[name,category].filter(Boolean).join(', ')
      toggle.setAttribute('aria-label',named(rows?'globeLabel':'rowLabel'))
      for(const s of items){
        s.button.setAttribute('aria-pressed',String(index===s.i))
        if(index===s.i)s.button.setAttribute('aria-description',named(rows?'globeLabel':'rowLabel'))
        else s.button.removeAttribute('aria-description')
        s.button.tabIndex=index===s.i?0:-1
      }
      if(event)host.dispatchEvent(new win.CustomEvent(event,{bubbles:true,detail:{index,name,category,view:rows?'rows':'globe'}}))
    }
    function center(i){
      const p=orient(coords[i]),n=hypot(p.x,p.y)
      const x=n>.00001?p.y/n:0,y=n>.00001?-p.x/n:1,angle=atan2(n,p.z)
      if(rows||reduced||!o.duration||angle<.0001){rotation=rotate(rotation,x,y,angle);turn=null;return}
      turn={start:rotation,x,y,angle,time:0}
    }
    function select(i,focus=false){
      i=clamp(i,0,N-1)
      const changed=index!==i
      index=i;highlight=-1;center(i);reveal=true
      report(changed?'logochange':'')
      if(focus)items[i].button.focus({preventScroll:true})
      request()
    }
    function switchView(){
      if(drag&&track.hasPointerCapture(drag.id))track.releasePointerCapture(drag.id)
      rows=!rows;highlight=-1;drag=null
      track.classList.remove('dragging')
      reveal=true;report('layoutchange');request()
    }
    on(toggle,'click',switchView)
    on(toggle,'pointerenter',e=>{over=e.pointerType!=='touch';request()})
    on(toggle,'pointerleave',()=>{over=false;request()})
    for(const s of items){
       const b=element('button',track)
       b.type='button';b.style.color=o.accent
       b.setAttribute('aria-label',[s.name,s.category].filter(Boolean).join(', '))
       s.button=b
       on(b,'click',()=>s.i===index?switchView():select(s.i))
       on(b,'pointerenter',e=>{if(e.pointerType!=='touch'&&!drag&&!turn&&morph===+rows){highlight=s.i;request()}})
       on(b,'pointerleave',()=>{if(highlight===s.i){highlight=-1;request()}})
       on(b,'keydown',e=>{
          if(e.altKey||e.ctrlKey||e.metaKey)return
          const delta=rows?colCount:1
          const keys={ArrowLeft:s.i-1,ArrowRight:s.i+1,ArrowUp:s.i-delta,ArrowDown:s.i+delta,Home:0,End:N-1}
          if(!Object.hasOwn(keys,e.key))return
          e.preventDefault();highlight=-1;select(keys[e.key],true)
       })
    }
    report('')
    on(area,'scroll',request,{passive:true})
    on(track,'pointerdown',e=>{
       if(rows||e.button!==0||!e.isPrimary||drag)return
       const [x,y]=point(e)
       drag={id:e.pointerId,x,y,rotation,grabbing:false}
    })
    on(win,'pointermove',e=>{
       if(!drag||drag.id!==e.pointerId)return
       const [x,y]=point(e),dx=x-drag.x,dy=y-drag.y
       if(!drag.grabbing&&hypot(dx,dy)<6)return
       if(!drag.grabbing){
         if(!track.hasPointerCapture(e.pointerId))track.setPointerCapture(e.pointerId)
         track.classList.add('dragging');drag.grabbing=true
       }
       const k=o.turn*PI/max(1,min(w,h)*.79)
       turn=null;highlight=-1
       const d=hypot(dx,dy)
       rotation=d?rotate(drag.rotation,-dy/d,dx/d,d*k):drag.rotation
       request()
    })
    function release(e){
       if(!drag||drag.id!==e.pointerId)return
       const moved=drag.grabbing;drag=null;track.classList.remove('dragging')
       if(!moved)return
       let near=0
       coords.forEach((v,i)=>{if(orient(v).z>orient(coords[near]).z)near=i})
       select(near,track.contains(doc.activeElement))
    }
    on(win,'pointerup',release)
    on(win,'pointercancel',release)
    on(track,'lostpointercapture',e=>{if(e.target===track)release(e)})
    on(track,'touchmove',e=>{
       if(drag?.grabbing&&e.cancelable&&e.touches.length===1)e.preventDefault()
    },{passive:false})
    dispose(()=>{if(drag&&track.hasPointerCapture(drag.id))track.releasePointerCapture(drag.id);drag=null})
    function motion(dt){
      if(turn){
        turn.time=reduced||!o.duration?1:min(1,turn.time+dt/(o.duration*.81))
        const q=smooth(0,1,turn.time)
        rotation=rotate(turn.start,turn.x,turn.y,turn.angle*q)
        if(turn.time===1)turn=null
        else animate()
      }
      if(reduced||!o.duration)morph=+rows
      else morph+=clamp(+rows-morph,-dt/o.duration,dt/o.duration)
      if(morph!==+rows)animate()
    }
    function limitsFor(w,h){
       const caption=clamp(min(h*.146,w*.21),60,102)
       const A=max(1,h-caption),S=max(1,min(A,w))
       const R=S*.393
       const W=min(w*.936,1240)
       const desired=clamp(w*.159,74,126)
       const columns=max(1,min(N,floor(W/desired)))
       const count=ceil(N/columns)
       colCount=ceil(N/count)
       const C=min(W/colCount,188)
       const B=clamp((A-8)/count,min(81,max(N<=16?52:74,C*.672)),min(183,max(95,C*1.35)))
       const T=max(A,count*B+8),Y=(T-count*B)*.5
       const span=B*count
       const scroll=clamp(Y+(floor(index/colCount)+.5)*B-A*.5,0,T-A)
       const tag=[w,h,rows,round(T),morph===0,morph===1].join()
       if(tag!==reflow){
         area.style.height=A+'px'
         area.style.overflowY=rows&&morph===1&&T>A+.75?'auto':'hidden'
         track.style.height=(morph>0||rows?T:A)+'px'
         track.style.cursor=rows?'default':'grab'
         reflow=tag;reveal=true
       }
       if(reveal&&rows){
         const top=Y+floor(index/colCount)*B
         if(top<area.scrollTop||top+B>area.scrollTop+A)area.scrollTop=scroll
       }
       if(!morph&&!rows)area.scrollTop=0
       reveal=false
       return {A,S,R,C,B,T,Y,span,offset:area.scrollTop,caption}
    }
    function foreground(X,Y,R,ratio,u){
     if(u>=1)return
     ctx.save();ctx.translate(X,Y)
     ctx.globalAlpha=1-u
     ctx.scale(1+u*.36,1-u*.77)
     // The quiet rim and dots describe the same rotated surface as the logos.
     const shade=ctx.createRadialGradient(-R*.29,-R*.39,R*.05,0,0,R)
     const tone=o.sphere
     stops(shade,[[0,'#ffffff'],[.47,mix('#ffffff',tone,.163)],[.85,mix('#ffffff',tone,.53)],[.978,mix('#ffffff',tone,.84)],[1,mix('#ffffff',tone,.42)]])
     ctx.save();ctx.shadowBlur=R*.183*ratio;ctx.shadowOffsetY=R*.119*ratio
     ctx.shadowColor=rgba(mix(o.ink,tone,.25),.123)
     circle(ctx,0,0,R,shade)
     ctx.restore()
     if(o.dots){
       ctx.beginPath()
       for(const p of cloud){
         const {x,y,z}=orient(p)
         if(z<0)continue
         const r=max(.56,R*.005)*(.65+.35*z)
         ctx.moveTo(x*R+r,y*R);ctx.arc(x*R,y*R,r,0,tau)
       }
       ctx.fillStyle=rgba(o.accent,o.dots*.43)
       ctx.fill()
     }
     ctx.restore()
    }
    function project(R){
     const base=min(R*.687,R*1.65/sqrt(N))*o.size
     const ps=coords.map((v,i)=>{
        const {x,y,z}=orient(v)
        const r=R*(1-z*.072)
        const D=base*(.866+.364*z*o.depth)
        return {i,x:x*r,y:y*r,z,d:D,b:D*items[i].scale}
     })
     // Spread coincident projections without changing their identity or depth.
     for(let k=0;k<18;k++){
       for(let i=0;i<N;i++){
         const a=ps[i]
         for(let j=i+1;j<N;j++){
           const b=ps[j],dx=b.x-a.x,dy=b.y-a.y
           const gap=(a.b+b.b)*.574,dist=max(abs(dx),abs(dy))
           if(dist>=gap)continue
           const fx=dist?dx/dist:1,fy=dist?dy/dist:0
           const push=(gap-dist)*.935,t=clamp(.5+(a.z-b.z)*.193,.11,.89)
           a.x-=fx*push*(1-t);a.y-=fy*push*(1-t)
           b.x+=fx*push*t;b.y+=fy*push*t
         }
       }
       for(const p of ps){
         const edge=min(R*1.03,R*1.211-p.b*.585)
         const q=max(1,hypot(p.x,p.y)/max(1,edge))
         p.x/=q;p.y/=q
       }
     }
     return ps
    }
    function action(x,y,W,H,active){
     const fg=over?o.paper:o.ink
     const size=clamp(H*.377,12,19),icon=size*1.01
     rect(x,y,W,H,over?o.ink:o.paper,H*.5,o.ink,1.05)
     const label=named(active?'globeLabel':'rowLabel')
     const tw=min(width(label,size,565,small),W-icon-1.6*size)
     const X=x+(W-tw-icon-size*.48)/2,Y=y+H*.5
     if(active){
       arc(X+icon*.5,Y,icon*.442,0,tau,fg,1.25)
       line(X+icon*.076,Y,X+icon*.924,Y,fg,1.1)
       ctx.beginPath();ctx.ellipse(X+icon*.5,Y,icon*.204,icon*.44,0,0,tau);ink(fg,1.1)
     }else{
       for(let j=0;j<4;j++)rect(X+icon*(j%2)*.547,Y+icon*(floor(j/2)*.547-.472),icon*.387,icon*.387,fg,icon*.062)
     }
     txt(label,X+icon+size*.48,Y,size,fg,565,'left',tw,small)
     setBox(toggle,x,y-(max(H,44)-H)*.5,W,max(H,44),3)
    }
    function footer(w,h,{A,caption,R}){
      const current=items[index]
      const W=clamp(max(R*2.35,w*.52),min(w*.883,432),w*.899)
      const X=(w-W)*.5,Y=A+caption*.44
      const H=clamp(caption*.526,37,51),fs=clamp(H*.377,12,19)
      const field=clamp(max(width(named('rowLabel'),fs,565,small),width(named('globeLabel'),fs,565,small))+fs*3.67,92,W*.396)
      const L=W-field-min(30,W*.056)
      if(current.category){
        block(current.name,X,Y-caption*.134,L,caption*.477,min(33,caption*.347),o.ink,655,face,-.037,.98)
        block(current.category,X,Y+caption*.198,L,caption*.268,min(18,caption*.209),mix(o.ink,o.paper,.277),480,small,-.012)
      }else block(current.name,X,Y,L,caption*.754,min(36,caption*.429),o.ink,655)
      action(X+W-field,Y-H*.5,field,H,rows)
    }
    return(w,h,t,dt,ratio)=>{
     motion(dt)
     const geometry=limitsFor(w,h)
     const {A,R,S,B,C,Y,offset}=geometry
     const X=w*.5,mid=A*.49,u=smooth(0,1,morph)
     rect(0,0,w,h,o.paper)
     ctx.save();ctx.beginPath();ctx.rect(0,0,w,A);ctx.clip()
     foreground(X,mid,R,ratio,u)
     const projected=morph===1?items.map(s=>({i:s.i,x:0,y:0,d:0,z:0})):project(R)
     const gridSize=min(C*.548,B*.442,80)*min(1.1,o.size)
     const positions=projected.map(p=>{
        const i=p.i,j=floor(i/colCount)
        const count=min(colCount,N-j*colCount)
        const goalX=X+(i%colCount-(count-1)*.5)*C,goalY=Y+(j+.386)*B-offset
        const delay=(i/max(1,N-1))*.13
        const q=smooth(delay,.87+delay,morph)
        return {...p,x:lerp(X+p.x,goalX,q),y:lerp(mid+p.y,goalY,q),d:lerp(p.d,gridSize,q)*(1-.224*sin(PI*q)),q}
     }).sort((a,b)=>a.z-b.z)
     if(morph>0&&morph<1){
        // Leave room between crossing trajectories until the names settle.
        for(let k=0;k<8;k++){
          for(let i=0;i<N;i++)for(let j=i+1;j<N;j++){
            const a=positions[i],b=positions[j],dx=b.x-a.x,dy=b.y-a.y
            const gap=(a.d*items[a.i].scale+b.d*items[b.i].scale)*.548
            const dist=max(abs(dx),abs(dy))
            if(dist>=gap)continue
            const s=(gap-dist)*.492/max(dist,.001)
            a.x-=dx*s;a.y-=dy*s;b.x+=dx*s;b.y+=dy*s
          }
          for(const p of positions){
             p.x=clamp(p.x,p.d*.55,w-p.d*.55)
             if(geometry.T<=A+1)p.y=clamp(p.y,p.d*.55,A-p.d*.55)
          }
        }
     }
     for(const p of positions){
        const s=items[p.i],hot=p.i===highlight,chosen=index===p.i
        const k=hot?1.059:1
        const cellW=lerp(max(31,p.d*1.045),C*.935,p.q)
        const cellH=lerp(max(31,p.d*1.045),B*.932,p.q)
        setBox(s.button,p.x-cellW*.5,p.y+offset-cellH*.5+p.q*B*.114,cellW,cellH,round((p.z+1)*45)+1)
        if(p.y+B<0||p.y-B>A)continue
        ctx.save()
        if(u<1){
          ctx.shadowBlur=p.d*.133*ratio*(1-u)
          ctx.shadowOffsetY=p.d*.094*ratio*(1-u)
          ctx.shadowColor=rgba(o.ink,.152)
          ctx.globalAlpha=lerp(.98-.224*o.depth*(1-p.z),1,p.q)
        }
        fitMark(s,p.x,p.y,p.d*k*lerp(1,1.34,p.q),p.d*k,o.ink)
        ctx.restore()
        if(p.q>.82&&morph>.871){
          ctx.save()
          ctx.globalAlpha=smooth(.871,1,morph)
          const fs=clamp(min(B*.16,C*.139),11.2,19),color=chosen||hot?o.accent:o.ink
          block(s.name,p.x,p.y+B*.355,C*.926,B*.288,fs,color,chosen?655:520,small,-.013,1.033,'center')
          if(chosen)line(p.x-C*.086,p.y+B*.527,p.x+C*.086,p.y+B*.527,color,max(1.65,fs*.122))
          ctx.restore()
        }
     }
     ctx.restore()
     footer(w,h,geometry)
    }
  }
}
