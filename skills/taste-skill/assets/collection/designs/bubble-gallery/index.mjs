// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "mode": "Picture",
  "image": "media/scenes/shoal.webp",
  "label": "Sea turtle swimming over a reef",
  "focusX": 0.55,
  "focusY": 0.48,
  "items": [
    {
      "name": "Turtle on the reef",
      "src": "media/scenes/shoal.webp",
      "x": 0.5,
      "y": 0.5
    },
    {
      "name": "Looking down from a boat",
      "src": "media/scenes/surface.webp",
      "x": 0.5,
      "y": 0.5
    },
    {
      "name": "Sail in a still bay",
      "src": "media/scenes/cat.webp",
      "x": 0.5,
      "y": 0.5
    },
    {
      "name": "A forest at the edge of the sea",
      "src": "media/scenes/island.webp",
      "x": 0.5,
      "y": 0.5
    },
    {
      "name": "Looking through an arch",
      "src": "media/scenes/seaarch.webp",
      "x": 0.5,
      "y": 0.5
    },
    {
      "name": "Sea beyond the white walls",
      "src": "media/scenes/sparkle.webp",
      "x": 0.5,
      "y": 0.5
    }
  ],
  "marks": [
    {
      "src": "media/fluent-reef/shark.png",
      "angle": 22
    },
    {
      "src": "media/fluent-reef/crab.png",
      "angle": -9
    },
    {
      "src": "media/fluent-reef/jellyfish.png",
      "angle": 16
    },
    {
      "src": "media/fluent-reef/tropical-fish.png",
      "angle": -14
    },
    {
      "src": "media/fluent-reef/spiral-shell.png",
      "angle": -32
    }
  ],
  "paper": "#edf3dc",
  "ink": "#083687",
  "transparent": false,
  "original": false,
  "count": 9,
  "prints": 8,
  "gap": 0.014,
  "largest": 0.39,
  "markSize": 0.95,
  "centerX": 0.54,
  "centerY": 0.48,
  "bleed": 0.09,
  "zoom": 1,
  "interactive": true,
  "duration": 0.65,
  "action": "View",
  "close": "Close"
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
  const limits={"count":[1,36,1],"prints":[0,48,1],"gap":[0,0.12,0.001],"largest":[0.12,0.5,0.005],"markSize":[0.12,1,0.005],"centerX":[0,1,0.005],"centerY":[0,1,0.005],"bleed":[0,0.4,0.005],"focusX":[0,1,0.005],"focusY":[0,1,0.005],"zoom":[1,3,0.01],"duration":[0,1.8,0.01]}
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
  const host=element('div',root,'view-bubble-gallery')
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
    const items=values('items',16),album=o.mode==='Album'
    const pile=album?items:[{name:o.label,src:o.image,x:o.focusX,y:o.focusY}]
    const art=item=>{
      const image=load(item?.src)
      return {...item,image,ready:decodedPixels(image)}
    }
    const pages=pile.map(art),logos=values('marks',24,0).map(art)
    const count=album?pages.length:o.count,buttons=[]
    let dims='',dots=[],emblems=[],index=0,expanded=false,progress=0,origin=null,buttonUpdate=true
    const focal=n=>Number.isFinite(+n)?clamp(+n):.5
    // Fit a disc inside the closest edges of its neighbors. The initial search
    // covers the whole rectangle. Local refinements resolve the tangent points.
    function arrange(){
      const m=min(w,h),gap=min(o.gap*m,sqrt(w*h/(PI*count))*.31)
      const margin=album?0:m*o.bleed
      const pad=album?min(.027*m,max(1,gap)):-margin
      const placed=[]
      const distance=(x,y,border,air)=>{
        let v=min(x-border,y-border,w-border-x,h-border-y)
        for(const a of placed){
          const dx=a.x-x,dy=a.y-y
          if(dx*dx+dy*dy<(a.r+air+v)**2)v=min(v,sqrt(dx*dx+dy*dy)-a.r-air)
          if(v<0)return -1
        }
        return v
      }
      function fit(border,air,forced){
        const W=w-border*2,H=h-border*2
        let best={x:w*.5,y:h*.5,r:-1}
        const test=(x,y)=>{
          if(x<border||x>w-border||y<border||y>h-border)return
          const r=distance(x,y,border,air)
          if(r>best.r)best={x,y,r}
        }
        if(forced){
          const r=min(forced.r,W/2,H/2),x=clamp(forced.x,border+r,w-border-r),y=clamp(forced.y,border+r,h-border-r)
          return {x,y,r}
        }
        const nx=clamp(round(35*sqrt(W/H)),12,98),ny=clamp(round(35*sqrt(H/W)),12,98)
        for(let i=0;i<ny;i++)for(let j=0;j<nx;j++)test(border+(j+.5)*W/nx,border+(i+.5)*H/ny)
        let step=max(W/nx,H/ny)
        for(let pass=0;pass<8;pass++){
          const {x,y}=best
          for(let j=-1;j<=1;j++)for(let k=-1;k<=1;k++)test(x+j*step,y+k*step)
          step*=.59
        }
        return best
      }
      dots=[];emblems=[]
      for(let i=0;i<count;i++){
        const r=album?min(o.largest*m,sqrt(w*h/count)*.79):o.largest*m
        const cap=sqrt(w*h/count)*.665
        const dot=fit(pad,gap,i===0?{x:o.centerX*w,y:o.centerY*h,r}:null)
        if(i>0)dot.r=min(dot.r,cap)
        if(dot.r<1)break
        placed.push(dot);dots.push(dot)
      }
      // An album needs one target for every photo, even at extreme aspect ratios.
      const finger=min(23,.41*min(w,h)/sqrt(count))
      if(album&&(dots.length<count||dots.some(a=>a.r<finger))){
        const across=clamp(round(sqrt(count*w/h)),1,count),rows=ceil(count/across)
        const stride=min(w/across,h/rows)
        dots=range(count,i=>{
          const row=floor(i/across),cols=min(across,count-row*across)
          return {x:w/2+(i%across-(cols-1)/2)*stride,y:h/2+(row-(rows-1)/2)*stride,r:max(1,min(22,stride*.495),stride*.495-min(gap*.5,stride*.09))}
        })
        placed.splice(0,placed.length,...dots)
      }
      if(logos.length)for(let i=0;i<o.prints;i++){
        const v=fit(.022*m,max(.008*m,gap*.38),null)
        if(v.r<max(.021*m,8))break
        v.r=min(v.r,.121*m)
        placed.push(v)
        emblems.push({...v,angle:(Number(logos[i%logos.length].angle)||0)*rad})
      }
      buttonUpdate=true
    }
    function vignette(img) {
      if(!img.ready())return
      if(img.cut)return img.cut
      const d=element('canvas'),s=330
      d.width=d.height=s;const g=d.getContext('2d')
      show(img.image,0,0,s,s,'contain',.5,.5,g)
      if(!o.original){
        g.globalCompositeOperation='source-in';g.fillStyle=o.ink;g.fillRect(0,0,s,s)
      }
      img.cut=d;return d
    }
    function stamp(target,x,y,width,height,zoom=1){
      if(!target?.ready()){
        const img=target?.image
        if(!img||img.complete&&!img.naturalWidth){
          const d=dots[0]||{x:w/2,y:h/2,r:min(w,h)/2}
          ctx.fillStyle=o.ink;ctx.fillRect(0,0,w,h)
          ctx.fillStyle=o.paper;ctx.font='600 '+max(11,d.r*.14)+'px Arial, sans-serif'
          ctx.textAlign='center';ctx.textBaseline='middle'
          ctx.fillText(String(o.label),clamp(d.x,0,w),clamp(d.y,0,h),1.6*d.r)
        }
        return
      }
      const a=target.image,k=max(width/a.naturalWidth,height/a.naturalHeight)*zoom
      const W=a.naturalWidth*k,H=a.naturalHeight*k
      ctx.drawImage(a,x+(width-W)*focal(target.x),y+(height-H)*focal(target.y),W,H)
    }
    function notify(){
      const item=pages[index]
      host.dispatchEvent(new win.CustomEvent('gallerypick',{bubbles:true,detail:{index,name:item.name,open:expanded}}))
    }
    function move(id,button){
      const wasOpen=expanded
      if(expanded&&id===index)expanded=false
      else{
        expanded=true;index=id
        if(!wasOpen&&(!progress||!origin))origin=button||null
      }
      if(reduced||o.duration===0||wasOpen&&expanded)progress=expanded?1:0
      buttonUpdate=true
      notify();request()
    }
    function place(){
      const focus=buttons.includes(doc.activeElement)
      for(const [i,b] of buttons.entries()){
        const single=!album||expanded
        const a=single?null:dots[i]
        b.hidden=expanded&&index!==i
        b.style.width=(single?w:a.r*2)+'px';b.style.height=(single?h:a.r*2)+'px'
        b.style.borderRadius=single?'0':'50%'
        b.style.transform=single?'none':'translate('+(a.x-a.r)+'px,'+(a.y-a.r)+'px)'
        b.setAttribute('aria-expanded',String(expanded&&i===index))
        b.setAttribute('aria-label',(expanded?o.close:o.action)+' '+String(pages[i]?.name||i+1))
      }
      if(focus&&buttons[index]&&buttons[index]!==doc.activeElement)buttons[index].focus({preventScroll:true})
      buttonUpdate=false
    }
    if(o.interactive){
      // A host can link the pictures to real captions and external controls.
      on(root,'setgallery',e=>{
        const v=e.detail||{},i=v.index??index
        if(!Number.isInteger(i)||i<0||i>=pages.length)return
        if(v.open===false){if(expanded)move(index);return}
        if(!expanded||i!==index)move(i,{x:o.centerX,y:o.centerY})
      })
      host.setAttribute('role','group');host.setAttribute('aria-label',o.label)
      for(const [i,page] of pages.entries()){
        const b=element('button',host,'portal')
        buttons.push(b);b.type='button'
        on(b,'click',e=>{
          const [x,y]=e.detail?point(e):[w*o.centerX,h*o.centerY]
          move(i,{x:x/w,y:y/h})
        })
        on(b,'keydown',e=>{
          if(e.key==='Escape'){
            if(expanded){e.stopPropagation();e.preventDefault();move(index)}
            return
          }
          if(!album||e.ctrlKey||e.altKey||e.metaKey||!['ArrowLeft','ArrowUp','ArrowDown','ArrowRight','Home','End'].includes(e.key))return
          e.preventDefault()
          const v=e.key==='Home'?0:e.key==='End'?pages.length-1:mod(i+(e.key==='ArrowRight'||e.key==='ArrowDown'?1:-1),pages.length)
          if(!expanded){buttons[v].focus({preventScroll:true});return}
          if(v!==index){index=v;buttonUpdate=true;notify();request()}
        })
      }
    }else description(o.label)
    function disk(d){
      ctx.moveTo(d.x+d.r,d.y)
      ctx.arc(d.x,d.y,d.r,0,tau)
    }
    function printAlbum(i,m=0){
      const d=dots[i],picture=pages[i]
      const x=lerp(d.x-d.r,0,m),y=lerp(d.y-d.r,0,m)
      const width=lerp(d.r*2,w,m),height=lerp(d.r*2,h,m)
      const tx=x+width/2,ty=y+height/2,r=lerp(d.r,hypot(w/2,h/2)+3,m)
      ctx.save();ctx.beginPath();disk({x:tx,y:ty,r});ctx.clip()
      if(picture.ready()){
        const img=picture.image,k1=max(2*d.r/img.naturalWidth,2*d.r/img.naturalHeight)*o.zoom,k2=max(w/img.naturalWidth,h/img.naturalHeight)*o.zoom
        const W=img.naturalWidth*lerp(k1,k2,m),H=img.naturalHeight*lerp(k1,k2,m)
        ctx.drawImage(img,x+(width-W)*focal(picture.x),y+(height-H)*focal(picture.y),W,H)
      }else{
        ctx.fillStyle=o.ink;ctx.fillRect(0,0,w,h)
        ctx.fillStyle=o.paper;ctx.font='600 '+max(10,r*.29)+'px Arial, sans-serif';ctx.textAlign='center';ctx.textBaseline='middle'
        ctx.fillText(String(i+1),tx,ty)
      }
      ctx.restore()
    }
    dispose(()=>{for(const t of logos)if(t.cut)t.cut.width=t.cut.height=1})
    return (W,H,t,dt,ratio)=>{
      if(dims!==w+'-'+h){dims=w+'-'+h;arrange()}
      if(buttonUpdate)place()
      const target=expanded?1:0
      if(progress!==target){
        progress=reduced||!o.duration?target:clamp(progress+(expanded?1:-1)*dt/o.duration)
        if(progress!==target)animate()
      }
      const m=progress*progress*(3-2*progress)
      if(!o.transparent){ctx.fillStyle=o.paper;ctx.fillRect(0,0,w,h)}
      if(m<1)for(let i=0;i<emblems.length;i++){
        const q=emblems[i],art=vignette(logos[i%logos.length])
        if(!art)continue
        ctx.save();ctx.translate(q.x,q.y);ctx.rotate(q.angle+m*.68)
        const r=q.r*o.markSize*(1-m)
        ctx.drawImage(art,-r,-r,r*2,r*2);ctx.restore()
      }
      if(album){
        if(m<1)for(let i=0;i<dots.length;i++)if(i!==index)printAlbum(i)
        printAlbum(index,m)
      }else{
        ctx.save();ctx.beginPath()
        for(const d of dots)disk(d)
        if(m&&origin){
          const x=origin.x*w,y=origin.y*h
          disk({x,y,r:hypot(max(w-x,x),max(h-y,y))*m+1})
        }
        ctx.clip();stamp(pages[0],0,0,w,h,o.zoom);ctx.restore()
      }
    }
  }
}
