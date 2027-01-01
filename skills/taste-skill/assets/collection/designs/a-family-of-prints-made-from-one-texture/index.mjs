// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "font": "\"Inter Tight\", Arial, sans-serif",
  "captionFont": "\"IBM Plex Mono\", monospace",
  "paper": "#193939",
  "colors": [
    "#173832",
    "#f6efdb",
    "#d83b28",
    "#bdd7d3",
    "#eea558"
  ],
  "image": "media/fluent-reef/lobster.png",
  "name": "Le Homard",
  "subtitle": "MARCHÉ AUX POISSONS",
  "location": "Brest, Finistère",
  "edition": "22.08",
  "volume": "No. 06",
  "contact": "Quai de la Douane",
  "rotation": -13,
  "zoom": 1.027,
  "mask": "Alpha",
  "density": 6,
  "margin": 0.029,
  "inkDrop": 0.12,
  "first": 2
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
  const limits={"rotation":[-180,180,1],"zoom":[0.6,1.51,0.01],"inkDrop":[0,0.75,0.01],"density":[2,12,1],"margin":[0.008,0.073,0.001],"first":[1,6,1]}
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
  const host=element('div',root,'view-a-family-of-prints-made-from-one-texture')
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
    const c=colors(o,defaults),paper=o.paper
    const {txt,cap,width,rect,line,poly,ink,arc}=lettering(ctx,o)
    const num=(n,otherwise=0)=>Number.isFinite(Number(n))?Number(n):otherwise
    const values=(key,n=20,minSize=1)=>(Array.isArray(o[key])&&o[key].length>=minSize?o[key]:defaults[key]).slice(0,n)
    const format=(v,d=0)=>v.toLocaleString(o.locale||'en-US',{minimumFractionDigits:d,maximumFractionDigits:d})
    const face=o.font,smallFace=o.captionFont||face
    for(const f of new Set([face,smallFace].filter(Boolean))){
      try{doc.fonts?.load('500 16px '+f).then(request,()=>{})}catch{}
    }
    const imageCache=new Map()
    function load(input){
     const src=typeof input==='string'?input:input?.src
     if(!src)return null
     if(imageCache.has(src))return imageCache.get(src)
     const picture=element('img')
     if(/^https?:\/\//i.test(src))picture.crossOrigin='anonymous'
     picture.decoding='async'
     on(picture,'load',request);on(picture,'error',request)
     imageCache.set(src,picture)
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
    function corner(x,y,w,h,r=0,context=ctx){
     context.beginPath()
     if(r>0)context.roundRect(x,y,w,h,min(r,w*.5,h*.5))
     else context.rect(x,y,w,h)
    }
    function crop(image,x,y,w,h,r=0,fit='cover',posX=.5,posY=.5){
     if(!(w>0&&h>0))return
     ctx.save();corner(x,y,w,h,r);ctx.clip();show(image,x,y,w,h,fit,posX,posY);ctx.restore()
    }
    function cursor(size,initial,hit,label,options={}){
      let active=clamp(round(initial),0,size-1)
      const announce=()=>{
        host.setAttribute('aria-valuenow',String(active+1))
        host.setAttribute('aria-valuetext',label(active))
        options.changed?.(active)
        request()
      }
      const jump=i=>{
        const v=clamp(round(i),0,size-1)
        if(Number.isFinite(v)&&v!==active){active=v;announce()}
      }
      host.tabIndex=0
      host.style.touchAction=options.touch||'pan-y'
      host.setAttribute('role','slider')
      host.setAttribute('aria-label',options.name||'Choose a value')
      host.setAttribute('aria-valuemin','1')
      host.setAttribute('aria-valuemax',String(size))
      const use=e=>{
        const i=hit(...point(e))
        host.style.cursor=i>=0?'pointer':''
        if(i>=0)jump(i)
      }
      on(host,'pointermove',ev=>{if(!options.click||ev.buttons===1)use(ev)})
      on(host,'pointerdown',ev=>{if(ev.button===0)use(ev)})
      on(host,'keydown',e=>{
        if(e.ctrlKey||e.altKey||e.metaKey)return
        const keys={Home:0,End:size-1,ArrowRight:active+1,ArrowLeft:active-1,ArrowDown:active-1,ArrowUp:active+1}
        if(Object.hasOwn(keys,e.key)){e.preventDefault();jump(keys[e.key])}
      })
      announce()
      return Object.assign(()=>active,{jump})
    }
    const label=(v,x,y,sz,color,weight,align,maxWidth,font,spacing)=>{
     ctx.save();ctx.scale(.001,.001);txt(v,x*1000,y*1000,sz*1000,color,weight,align,1000*maxWidth,font,spacing);ctx.restore()
    }
    const fine=(v,x,y,sz,color,align,maxWidth)=>label(v,x,y,sz,color,550,align,maxWidth,smallFace,.015)
    const art=load(o.image),paint=new Map(),sample=360
    const titles=['Street poster','Entry ticket','Stoneware mug','Stitched program','Wrapping paper','Guest card']
    let areas=[]
    const pick=cursor(6,o.first-1,(x,y)=>areas.findIndex(b=>x>=b[0]&&y>=b[1]&&x<=b[0]+b[2]&&y<=b[1]+b[3]),i=>titles[i],{name:o.name})
    function tint(tone){
     if(paint.has(tone))return paint.get(tone)
     const a=element('canvas');a.width=a.height=sample
     const q=a.getContext('2d',{willReadFrequently:true});show(art,0,0,sample,sample,'contain',.5,.5,q)
     if(o.mask!=='Alpha'){
        const img=q.getImageData(0,0,sample,sample),p=img.data
        for(let i=0;i<p.length;i+=4){const l=.212*p[i]+.715*p[i+1]+.073*p[i+2];p[i+3]*=o.mask==='Dark'?smooth(188,49,l):smooth(49,188,l)}
        q.putImageData(img,0,0)
     }
     q.globalCompositeOperation='source-in';q.fillStyle=tone;q.fillRect(0,0,sample,sample)
     paint.set(tone,a);return a
    }
    function symbol(x,y,d,color,angle=0){
     ctx.save();ctx.translate(x,y);ctx.rotate((angle+o.rotation)*rad);ctx.drawImage(tint(color),-d/2,-d/2,d,d);ctx.restore()
    }
    const repeat=(x,y,W,H,n,fg,size,angle)=>{
     ctx.save();rect(x,y,W,H,'');ctx.clip()
     const tile=W/n,M=ceil(H/tile)
     for(let row=-1;row<=M;row++)for(let col=-1;col<=n;col++){
       const u=col+((row&1)?.5:0),v=row
       symbol(x+u*tile,y+v*tile,tile*size,fg,(row%2?-1:1)*angle)
     }
     ctx.restore()
    }
    function shadow(z,fn){
     ctx.save();ctx.shadowColor='rgba(20,19,14,.32)';ctx.shadowBlur=z*.78*ratio
     ctx.shadowOffsetX=z*.37*ratio;ctx.shadowOffsetY=z*.49*ratio;fn();ctx.restore()
    }
    return(w,h,t,dt,ratio)=>{
     rect(0,0,w,h,paper);if(!art?.naturalWidth||!art.complete)return
     const cols=w/h>1.12?3:2,rows=6/cols,gap=min(w,h)*o.margin
     const W=(w-(cols+1)*gap)/cols,H=(h-(rows+1)*gap)/rows
     areas=[]
     for(let i=0;i<6;i++){
        const x=gap+(W+gap)*(i%cols),y=gap+(H+gap)*floor(i/cols)
        areas.push([x,y,W,H])
        const selected=i===pick(),scale=selected?1.047:1,base=min(W,H*1.41),s=base*scale
        const a=c(0),b=c(1),red=c(2),ice=c(3),sun=c(4)
        ctx.save();ctx.translate(x+W/2,y+H/2)
        const area=[-W*.5,-H*.5,W,H]
        rect(...area,[b,ice,sun,red,ice,b][i],s*.016);ctx.clip()
        ctx.scale(s,s)
        if(i===0){
           symbol(.339,.055,.764*o.zoom,red,-19)
           label(o.name,-.422,-.192,.114,a,640,'left',.573)
           fine(o.subtitle,-.417,-.096,.025,a,'left',.431)
           fine(o.location,-.417,.217,.024,a,'left',.335)
           fine(o.edition,-.417,.161,.044,a,'left',.335)
        }else if(i===1){
           ctx.rotate(-.128)
           shadow(s*.042,()=>rect(-.394,-.193,.788,.386,b,.012))
           rect(.155,-.193,.239,.386,red)
           for(let j=0;j<=11;j++)circle(ctx,.155,(j-5.5)*.0339,.0067,ice)
           symbol(-.233,.008,.251*o.zoom,a,43)
           ctx.save();ctx.translate(.281,0);ctx.rotate(-PI*.5)
           label(o.edition,0,0,.098,b,640,'center',.31);ctx.restore()
           label(o.name,.019,-.096,.046,red,660,'center',.212)
           fine(o.volume,.015,.109,.032,a,'center',.206)
        }else if(i===2){
           ctx.translate(-.039,0);ctx.rotate(.165)
           const mug=stops(ctx.createLinearGradient(-.2,0,.206,0),[mix(b,a,.278),b,mix(b,'#ffffff',.626),b,mix(b,a,.302)])
           shadow(s*.054,()=>{
              ctx.beginPath();ctx.ellipse(.192,-.027,.105,.124,0,0,tau);ink(mix(b,a,.093),.048)
              rect(-.192,-.207,.384,.423,mug,.023)
           })
           rect(-.191,-.205,.382,.409,mug,.021)
           const p=tint(red),R=.183
           for(let k=0;k<52;k++){
              const l=k/52,r=(k+1)/52,left=sin(lerp(-1.419,1.419,l))*R,right=sin(lerp(-1.419,1.419,r))*R
              ctx.drawImage(p,l*sample,0,sample/52,sample,left,-.148,right-left+.00052,.275)
           }
           ctx.beginPath();ctx.ellipse(0,-.196,.189,.04,0,0,tau)
           ctx.fillStyle=stops(ctx.createLinearGradient(0,-.237,0,-.162),[mix(b,a,.58),mix(b,a,.115)]);ctx.fill()
           ink(b,.012);fine(o.name,0,.153,.028,a,'center',.283)
        }else if(i===3){
           ctx.rotate(.118);const L=.377,T=.223
           shadow(s*.067,()=>rect(-L,-T,2*L,2*T,mix(b,a,.2),.013))
           for(let j=3;j>=0;j--)rect(-L-j*.002,-T-j*.002,2*L,2*T,j%2?mix(b,a,.087):b,.004)
           repeat(-L,-T,L,2*T,max(2,round(o.density*.683)),a,.802,91)
           label(o.name,L*.496,-T*.556,.062,red,642,'center',L*.838)
           fine(o.subtitle,L*.496,-T*.245,.014,a,'center',L*.78)
           symbol(L*.5,T*.33,T*.847,red,25)
           const g=stops(ctx.createLinearGradient(-.08,0,.08,0),['#00000000','#00000018','#0000004b','#00000014','#00000000'])
           rect(-.08,-T,.16,T*2,g)
        }else if(i===4){
           ctx.scale(o.zoom,o.zoom);ctx.rotate(.073)
           repeat(-.924,-.895,1.848,1.79,round(o.density*1.92),a,.878,58)
           ctx.rotate(-.328)
           shadow(s*.013,()=>circle(ctx,0,0,.128,b))
           arc(0,0,.112,0,tau,a,.004)
           fine(o.edition,0,0,.044,red,'center',.187)
        }else{
           ctx.rotate(.061)
           shadow(s*.03,()=>rect(-.337,-.208,.674,.416,a))
           symbol(0,-.097,.144*o.zoom,b,19)
           label(o.name,0,.038,.113,b,630,'center',.557)
           fine(o.contact,0,.144,.022,sun,'center',.5)
        }
        const finish=stops(ctx.createLinearGradient(-.46,-.372,.37,.352),[rgba('#ffffff',o.inkDrop*.88),'#00000000',rgba('#121021',o.inkDrop*.75)])
        rect(-.98,-.923,1.96,1.846,finish)
        ctx.restore()
     }
    }
  }
}
