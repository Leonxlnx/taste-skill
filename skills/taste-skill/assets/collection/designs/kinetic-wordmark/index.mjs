// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "text": "SOUND\nCLUB*",
  "font": "\"Archivo\", Arial, sans-serif",
  "weight": 900,
  "paper": "#2138c3",
  "transparent": false,
  "colors": [
    "#e9ff48",
    "#fff8e6",
    "#ff81ad"
  ],
  "colorBy": "row",
  "token": "*",
  "image": "",
  "path": "",
  "tint": false,
  "markSize": 0.91,
  "angle": 11,
  "variation": 0.085,
  "gap": 0.024,
  "wordSpace": 0.29,
  "baseline": 0.96,
  "safeTop": 0.025,
  "inset": 0.027,
  "scale": 1,
  "fit": "display",
  "seed": 214,
  "strength": 1,
  "speed": 0.23,
  "lift": 0.17,
  "interactive": true,
  "label": ""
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
  const limits={"scale":[0.55,2.6,0.01],"strength":[0.08,1.7,0.01],"speed":[0,4,0.01],"seed":[0,4294967295,1],"angle":[-180,180,1],"weight":[300,900,10],"markSize":[0.3,1.8,0.01],"variation":[0,0.35,0.005],"gap":[0,0.18,0.002],"wordSpace":[0.04,0.8,0.01],"baseline":[0.25,1,0.005],"safeTop":[0,0.7,0.005],"inset":[0,0.35,0.001],"lift":[0,0.6,0.01]}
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
  const host=element('div',root,'view-kinetic-wordmark')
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
     if(!src)return null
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
    function corner(x,y,w,h,r=0,context=ctx){
     context.beginPath()
     if(r>0)context.roundRect(x,y,w,h,min(r,w*.5,h*.5))
     else context.rect(x,y,w,h)
    }
    function crop(image,x,y,w,h,r=0,fit='cover',posX=.5,posY=.5){
     if(!(w>0&&h>0))return
     ctx.save();corner(x,y,w,h,r);ctx.clip();show(image,x,y,w,h,fit,posX,posY);ctx.restore()
    }
    // Browsers can expose dimensions before the pixels are available.
    function decodedPixels(img) {
      let available=false
      const mark=()=>{if(alive&&img.complete&&img.naturalWidth&&img.naturalHeight){available=true;request()}}
      if(img) {
        if(typeof img.decode==='function')img.decode().then(mark,()=>{if(img.complete)mark();else if(alive)on(img,'load',mark,{once:true})})
        else if(img.complete)mark()
        else on(img,'load',mark,{once:true})
      }
      return ()=>available
    }

    const values=(key,n,minSize=1)=>(Array.isArray(o[key])&&o[key].length>=minSize?o[key]:defaults[key]).slice(0,n)
    const colorset=values('colors',12,1),color=i=>colorset[mod(i,colorset.length)]
    const segmenter=win.Intl?.Segmenter?new win.Intl.Segmenter(undefined,{granularity:'grapheme'}):null
    const split=s=>segmenter?Array.from(segmenter.segment(s),q=>q.segment):Array.from(s)
    const lines=String(o.text||'').split(/\r?\n/).map(s=>s.trim()).filter(Boolean).slice(0,6)
    const token=split(String(o.token||''))[0]||''
    const img=load(o.image),ready=decodedPixels(img)
    const scratch=element('canvas'),g=scratch.getContext('2d',{willReadFrequently:true})
    const D=320,M=D/2
    scratch.width=scratch.height=D
    const font=o.weight+' 140px '+o.font
    let stamp=null,mark=null,cacheKey='',layout=null,pose=0
    let loaded=false
    try{doc.fonts?.load(font,lines.join('').slice(0,80)||'A').then(()=>{if(alive){loaded=true;request()}},()=>{})}catch{}
    dispose(()=>{
     for(const image of images.values())image.removeAttribute('src')
     images.clear();scratch.width=scratch.height=1
     if(stamp)stamp.width=stamp.height=1
     layout=mark=stamp=null
    })
    function bounds(pixels){
     let l=D,r=-1,t=D,b=-1
     for(let y=0;y<D;y++)for(let x=0;x<D;x++)if(pixels[(y*D+x)*4+3]>8){
      l=min(l,x);r=max(r,x);t=min(t,y);b=max(b,y)
     }
     return r<0?null:{l,r,t,b,w:r-l+1,h:b-t+1}
    }
    function clean(){
     g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,D,D)
     g.fillStyle='#111111'
    }
    function asset(){
     let art=null
     if(ready()){
      art=img
      if(o.tint){
       if(!stamp){
        stamp=element('canvas')
        const k=min(1,1800/max(img.naturalWidth,img.naturalHeight))
        stamp.width=max(1,round(img.naturalWidth*k));stamp.height=max(1,round(img.naturalHeight*k))
        const c=stamp.getContext('2d')
        c.drawImage(img,0,0,stamp.width,stamp.height)
        c.globalCompositeOperation='source-in';c.fillStyle=color(2);c.fillRect(0,0,stamp.width,stamp.height)
       }
       art=stamp
      }
      const k=280/max(img.naturalWidth,img.naturalHeight)
      const W=img.naturalWidth*k,H=img.naturalHeight*k
      art={draw:c=>c.drawImage(stamp||img,(D-W)*.5,(D-H)*.5,W,H)}
     }else if(o.path?.trim())try{
      const path=new win.Path2D(o.path)
      art={draw:c=>{c.save();c.translate(20,20);c.scale(2.8,2.8);c.fill(path);c.restore()}}
     }catch{}
     if(!art)return null
     clean();art.draw(g)
     const b=bounds(g.getImageData(0,0,D,D).data)
     if(!b)return null
     const scale=100*o.markSize/max(b.w,b.h)
     return c=>{c.scale(scale,scale);c.translate(-b.l-b.w*.5,-b.t-b.h*.5);art.draw(c)}
    }
    function glyph(ch,isMark){
     if(isMark&&mark)return mark
     g.font=font;g.textAlign='left';g.textBaseline='alphabetic'
     const m=g.measureText(ch),cap=g.measureText('H')
     const W=m.actualBoundingBoxLeft+m.actualBoundingBoxRight,H=m.actualBoundingBoxAscent+m.actualBoundingBoxDescent
     if(!W||!H)return null
     const k=isMark?o.markSize*100/max(W,H):min(100/max(1,cap.actualBoundingBoxAscent),178/max(W,H))
     return c=>{
      c.font=font;c.textAlign='left';c.textBaseline='alphabetic';c.scale(k,k)
      c.fillText(ch,(m.actualBoundingBoxLeft-m.actualBoundingBoxRight)*.5,(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)*.5)
     }
    }
    // Scan the painted pixels after rotation. All profiles use the same local
    // coordinate system. The original drawing is replayed at output resolution.
    function profile(ch,isMark,theta,scale,fill){
     const art=glyph(ch,isMark)
     if(!art)return null
     const draw=c=>{c.save();c.rotate(theta);c.scale(scale,scale);art(c);c.restore()}
     clean();g.translate(M,M);draw(g)
     const pixels=g.getImageData(0,0,D,D).data,b=bounds(pixels)
     if(!b)return null
     const left=new Int16Array(b.h).fill(D),right=new Int16Array(b.h).fill(-1)
     const top=new Int16Array(b.w).fill(D),bottom=new Int16Array(b.w).fill(-1)
     for(let y=0;y<b.h;y++)for(let x=0;x<b.w;x++)if(pixels[4*((y+b.t)*D+x+b.l)+3]>8){
      left[y]=min(left[y],x);right[y]=max(right[y],x+1)
      top[x]=min(top[x],y);bottom[x]=max(bottom[x],y+1)
     }
     return {...b,fill,draw,left,right,top,bottom}
    }
    function compose(){
     mark=asset()
     const rand=random((o.seed+pose*17971)>>>0)
     const gap=1+round(100*o.gap/max(1,o.scale)),jump=o.lift*100
     const stacks=[]
     let longest=0,index=0
     for(const [j,text] of lines.entries()){
      const pieces=[]
      let total=0,space=0
      // Leave enough side clearance for differences in vertical travel.
      const clearance=ceil(jump+17)
      const wall=new Float32Array(2*D).fill(-1)
      for(const ch of split(text).slice(0,40)){
       if(!ch.trim()){space+=o.wordSpace*100;continue}
       const chosen=ch===token,angle=clamp(o.angle,-39,39)*(2*rand()-1)*rad
       const dye=chosen?color(2):color(o.colorBy==='letter'?index:o.colorBy==='row'?j:0)
       const size=1-o.variation*rand()/max(1,o.scale)
       const p=profile(ch,chosen,angle,size,dye)
       if(!p)continue
       p.isArt=chosen&&!!mark
       if(p.isArt&&o.fit!=='original'){
        // The true mark stays isotropic inside its footprint when letters stretch.
        p.left.fill(0);p.right.fill(p.w);p.top.fill(0);p.bottom.fill(p.h)
       }
       let x=max(0,total-p.w*.34)
       for(let y=0;y<p.h;y++){
        const edge=wall[D+y-p.h]
        if(edge>=0&&p.left[y]<D)x=max(x,edge+gap-p.left[y])
       }
       if(pieces.length)x+=space
       space=0;p.x=x
       for(let y=0;y<p.h;y++){
        if(p.right[y]<0)continue
        for(let d=-clearance;d<=clearance;d++){
         const a=D+y-p.h+d
         if(a>=0&&a<wall.length)wall[a]=max(wall[a],x+p.right[y])
        }
       }
       total=max(total,x+p.w);pieces.push(p);index++
      }
      if(pieces.length){stacks.push({pieces,total});longest=max(longest,total)}
     }
     const arranged=[]
     let upper=0
     for(const [level,row] of stacks.reverse().entries()){
      const scale=o.fit==='original'?1:min(1.48,longest/row.total)
      const margin=(longest-row.total*scale)*.5
      let rowTop=0
      for(const p of row.pieces){
       p.x=margin+p.x*scale;p.sx=scale
       p.links=[]
       let y=level?upper+min(15,p.h*.18)-p.h:-p.h
       for(const base of arranged){
        const l=max(p.x,base.x),r=min(p.x+p.w*p.sx,base.x+base.w*base.sx)
        if(r<=l)continue
        let ceiling=Infinity
        for(let a=l;a<r;a+=.5){
         const x=clamp(floor((a-p.x)/p.sx),0,p.w-1)
         const u=clamp(floor((a-base.x)/base.sx),0,base.w-1)
         if(p.bottom[x]>=0&&base.top[u]<D)ceiling=min(ceiling,base.y+base.top[u]-p.bottom[x]-gap)
        }
        if(!Number.isFinite(ceiling))continue
        y=min(y,ceiling)
        p.links.push({base,ceiling})
       }
       p.y=y;p.pos=(p.x+p.w*scale*.5)/longest
       rowTop=min(rowTop,y)
      }
      upper=rowTop;arranged.push(...row.pieces)
     }
     return {pieces:arranged,width:max(1,longest),height:max(1,-upper),jump}
    }
    let pulse=null
    function play(x){
     if(reduced){pose++;layout=null}
     else pulse={age:0,x:clamp(x)}
     request()
    }
    if(o.interactive){
     const rate=o.speed
     host.setAttribute('aria-keyshortcuts','Enter Space ArrowLeft ArrowRight')
     const describe=()=>host.setAttribute('aria-description',!rate?'Activate to move the letters.':'Press Enter for a wave or Space to '+(o.speed?'pause.':'resume.'))
     describe()
     host.tabIndex=0;host.setAttribute('role','button')
     host.style.cursor='pointer';host.style.touchAction='manipulation'
     on(host,'pointerdown',e=>{host.toggleAttribute('data-touch',e.pointerType==='touch')})
     on(host,'click',e=>play(e.detail?point(e)[0]/w:.5))
     on(host,'keydown',e=>{
      if(e.ctrlKey||e.altKey||e.metaKey||![' ','Enter','ArrowLeft','ArrowRight'].includes(e.key))return
      e.preventDefault();host.removeAttribute('data-touch')
      if(e.key===' '&&rate&&!reduced){
       if(!e.repeat){o.speed=o.speed?0:rate;pulse=null;describe();request()}
       return
      }
      if(!e.repeat)play(e.key==='ArrowLeft'?1:e.key==='ArrowRight'?0:.5)
     })
     on(host,'blur',()=>host.removeAttribute('data-touch'))
    }else{
     host.setAttribute('role','img');host.style.pointerEvents='none'
    }
    host.setAttribute('aria-label',o.label?.trim()||lines.join(' ')||o.token||'Wordmark')
    function bounce(t){
     if(t<=0||t>=1)return 0
     if(t<=.76){const u=t/.76;return 4*u*(1-u)}
     const u=(t-.76)/.24
     return .105*4*u*(1-u)
    }
    return(w,h,t,dt)=>{
     const key=Number(loaded)+'/'+Number(ready())
     if(!layout||cacheKey!==key){layout=compose();cacheKey=key}
     const {pieces,width,height,jump}=layout
     if(!o.transparent){ctx.fillStyle=o.paper;ctx.fillRect(0,0,w,h)}
     if(!pieces.length)return
     const baseline=h*o.baseline,safe=h*min(o.safeTop,o.baseline-.08)
     const available=baseline-safe
     const span=w*(1-o.inset*2)
     const fit=min(1,o.scale)
     const sy=available*fit/(height+jump+2),sx=span*fit/(width+2)
     const xScale=o.fit==='original'?min(sx,sy):min(sx,sy*min(2.4,1.7*max(1,o.scale)))
     const yScale=o.fit==='original'?min(sx,sy):min(sy,sx*min(2.5,2*max(1,o.scale)))
     if(pulse){
      pulse.age+=dt
      if(pulse.age>1.18||reduced)pulse=null
      else animate()
     }
     const cycle=fract(t)
     ctx.save()
     ctx.beginPath();ctx.rect(0,safe,w,available+.5);ctx.clip()
     ctx.translate((w-width*xScale)*.5,baseline)
     ctx.scale(xScale,yScale)
     ctx.globalAlpha=min(1,o.strength)
     for(const p of pieces){
      const traveling=!reduced&&o.speed?bounce((cycle-p.pos*.41)/.36):0
      const touch=pulse?bounce((pulse.age-abs(p.pos-pulse.x)*.46)/.67):0
      p.rise=jump*max(touch,traveling*.71)
      for(const {base,ceiling} of p.links)p.rise=max(p.rise,base.rise-(ceiling-p.y))
      ctx.save()
      ctx.translate(p.x,p.y-p.rise)
      ctx.scale(p.sx,1)
      if(p.isArt){
       const factor=min(xScale*p.sx,yScale)
       const kx=factor/(xScale*p.sx),ky=factor/yScale
       ctx.translate(p.w*(1-kx)*.5,p.h*(1-ky));ctx.scale(kx,ky)
      }
      ctx.translate(M-p.l,M-p.t)
      ctx.fillStyle=o.strength<=1?p.fill:mix(p.fill,'#000000',(o.strength-1)*.27)
      p.draw(ctx);ctx.restore()
     }
     ctx.restore()
    }
  }
}
