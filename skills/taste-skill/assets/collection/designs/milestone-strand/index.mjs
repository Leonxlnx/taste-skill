// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "items": [
    {
      "name": "Light",
      "value": "8 min",
      "detail": "Find soft, even light beside a window.",
      "size": 1,
      "src": ""
    },
    {
      "name": "Focus",
      "value": "12 min",
      "detail": "Keep a moving subject sharp as it crosses the frame.",
      "size": 1,
      "src": ""
    },
    {
      "name": "Framing",
      "value": "18 min",
      "detail": "Use the edges of the frame to guide the eye.",
      "size": 1,
      "src": ""
    },
    {
      "name": "Color",
      "value": "10 min",
      "detail": "Balance warm and cool tones in the same scene.",
      "size": 1,
      "src": ""
    },
    {
      "name": "Editing",
      "value": "15 min",
      "detail": "Choose three photographs that tell a story together.",
      "size": 1,
      "src": ""
    }
  ],
  "first": 3,
  "completed": 2,
  "step": "Lesson",
  "of": "of",
  "complete": "Completed",
  "label": "Photography lessons",
  "previous": "Previous lesson",
  "next": "Next lesson",
  "empty": "No lessons",
  "font": "\"Inter Tight\", Arial, sans-serif",
  "captionFont": "\"IBM Plex Mono\", monospace",
  "paper": "#f8f6f1",
  "ink": "#142533",
  "accent": "#aa3319",
  "colors": [
    "#124864",
    "#ca3217",
    "#d3e2e4"
  ],
  "light": "#fffef9",
  "shade": "#162638",
  "link": "#b7ccce",
  "wire": "#bd863b",
  "finish": "pearl",
  "upcoming": "glass",
  "gloss": 0.91,
  "grain": 0.077,
  "seed": 55,
  "tilt": 0,
  "tension": 0.38,
  "load": 0.54,
  "spring": 0.52,
  "pitch": 0.208,
  "width": 0.173,
  "roundness": 0.27,
  "beadSize": 1,
  "names": true,
  "values": false,
  "checks": true,
  "marks": true,
  "arrows": false,
  "drag": true,
  "showCaption": false,
  "transparent": false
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
  const limits={"seed":[0,4294967295,1],"grain":[0,0.4,0.01],"first":[1,28,1],"completed":[0,28,1],"gloss":[0.02,1.45,0.01],"tilt":[-12,12,1],"tension":[0,1,0.01],"load":[0,1,0.01],"spring":[0,1,0.01],"pitch":[0.12,0.34,0.002],"width":[0.08,0.27,0.002],"roundness":[0.1,0.5,0.005],"beadSize":[0.55,1.35,0.01]}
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
  const host=element('div',root,'view-milestone-strand')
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
    const numeric=(n,otherwise)=>Number.isFinite(+n)?+n:otherwise
    const clean=s=>s==null?'':String(s)
    const data=values('items',28,0).map((obj,i)=>({
     name:clean(obj?.name),value:clean(obj?.value),detail:clean(obj?.detail),src:clean(obj?.src),
     size:clamp(numeric(obj?.size,1),.6,1.35),weight:0,speed:0
    }))
    const n=data.length,done=min(n,o.completed)
    const figure=element('figure',host)
    figure.dataset.picture=''
    figure.setAttribute('aria-label',o.label)
    host.style.background=o.transparent?'transparent':o.paper
    host.style.fontFamily=o.font
    host.style.color=o.ink
    host.style.setProperty('--mono',o.captionFont)
    host.style.setProperty('--accent',o.accent)
    if(!n){
     figure.className='empty'
     figure.textContent=o.empty
     return ()=>{}
    }
    const palette=defaults.colors.map((v,i)=>/^#[0-9a-f]{6}$/i.test(o.colors?.[i])?o.colors[i]:v)
    const story=element('figcaption',figure)
    const browse=element('div',story,'browse')
    const prev=element('button',browse)
    const step=element('span',browse)
    const next=element('button',browse)
    const title=element('strong',story)
    const detail=element('span',story,'detail')
    title.hidden=detail.hidden=!o.showCaption
    const strip=element('div',figure,'strand')
    strip.setAttribute('role','radiogroup')
    strip.setAttribute('aria-label',o.label)
    const fallback=element('span',figure,'selectedLabel')
    const compactText=s=>[o.names?s.name:'',o.values?s.value:''].filter(Boolean).join(' · ')
    const announce=element('span',figure,'status')
    announce.setAttribute('role','status')
    let active=min(n,o.first)-1,first=0,last=0,layout=null,drag=null
    const page=()=>data.slice(first,last)
    function windowFor(size){
     first=clamp(active-floor(size*.5),0,n-size)
     last=first+size
    }
    function message(i){
     const s=data[i]
     const count=[o.step,i+1,o.of,n].filter(Boolean).join(' ')
     return [count,s.name,s.value,s.detail,i<done?o.complete:''].filter(Boolean).join('. ')
    }
    function copy(i){
     const s=data[i]
     const meta=[o.step,i+1,o.of,n].filter(Boolean).join(' ')
     step.textContent=!o.showCaption?(i+1)+' / '+n:s.value?meta+' · '+s.value:meta
     title.textContent=s.name
     detail.textContent=s.detail
    }
    function refresh(){
     for(const [i,s]of data.entries()){
        s.b.hidden=i<first||i>=last
        s.b.tabIndex=i===active?0:-1
        s.b.setAttribute('aria-checked',String(i===active))
     }
     copy(active)
     fallback.textContent=compactText(data[active])
     fallback.scrollTop=0
     if(layout)detail.style.maxHeight=max(20,layout.budget-(data[active].head||0))+'px'
     detail.scrollTop=0
     prev.setAttribute('aria-disabled',String(active===0))
     next.setAttribute('aria-disabled',String(active===n-1))
     announce.textContent=message(active)
    }
    function select(i,focus=false){
     if(i<0||i>=n)return
     if(active!==i){
       active=i
       if(layout&&(active<first||active>=last)){
          if(active<first){first=active;last=active+layout.count}
          else{last=active+1;first=last-layout.count}
          resetWeights()
          placeButtons(layout)
       }
       refresh()
       request()
       const s=data[i]
       root.dispatchEvent(new win.CustomEvent('milestonechange',{bubbles:true,detail:{
         index:i,name:s.name,value:s.value,detail:s.detail,completed:i<done
       }}))
     }
     if(alive&&(focus||strip.contains(doc.activeElement)))data[i].b.focus({preventScroll:true})
    }
    for(const [el,label,offset]of [[prev,o.previous,-1],[next,o.next,1]]){
     el.type='button';el.setAttribute('aria-label',label)
     element('i',el,'arrow').setAttribute('aria-hidden','true')
     on(el,'click',()=>select(active+offset))
    }
    const cache=new Map()
    function load(src){
     if(!src)return null
     if(cache.has(src))return cache.get(src)
     const img=new win.Image()
     img.decoding='async'
     on(img,'load',request)
     on(img,'error',request)
     img.src=src
     cache.set(src,img)
     return img
    }
    dispose(()=>{for(const image of cache.values())image.removeAttribute('src');cache.clear()})
    for(const [i,s]of data.entries()){
     const b=element('button',strip,'node')
     b.type='button';b.setAttribute('role','radio')
     b.setAttribute('aria-label',message(i))
     const hit=element('span',b,'point')
     const tag=element('span',b,'tag')
     const name=element('span',tag,'name')
     const val=element('span',tag,'value')
     name.textContent=o.names?s.name:''
     val.textContent=o.values?s.value:''
     Object.assign(s,{b,hit,tag,label:name,number:val,img:load(s.src)})
     on(b,'click',()=>select(i))
     on(b,'keydown',ev=>{
       if(ev.altKey||ev.ctrlKey||ev.metaKey)return
       const keys={Home:0,End:n-1,ArrowRight:active+1,ArrowDown:active+1,ArrowLeft:active-1,ArrowUp:active-1}
       if(!Object.hasOwn(keys,ev.key))return
       ev.preventDefault();select(clamp(keys[ev.key],0,n-1),true)
     })
    }
    function trace(e){
     if(!layout)return
     const [x]=point(e)
     select(first+clamp(floor(x/layout.slot),0,layout.count-1))
    }
    if(o.drag){
     strip.style.touchAction='pan-y pinch-zoom'
     on(strip,'pointerdown',e=>{
       if(!e.isPrimary||e.button!==0)return
       drag=e.pointerId
       strip.setPointerCapture(drag)
       trace(e)
     })
     on(strip,'pointermove',e=>{if(e.pointerId===drag)trace(e)})
     for(const type of ['pointerup','pointercancel','lostpointercapture'])on(strip,type,e=>{if(drag===e.pointerId)drag=null})
    }
    for(const f of new Set([o.font,o.captionFont])){
     try{doc.fonts?.load('500 16px '+f).then(()=>{layout=null;request()},()=>{})}catch{}
    }
    function resetWeights(){
     for(const [i,s]of data.entries()){
        s.speed=0;s.weight=i===active?1:0
     }
    }
    function integrate(dt){
     if(reduced||o.spring===0){resetWeights();return}
     const rate=lerp(32,12,o.spring),damping=lerp(.88,.52,o.spring)
     const count=max(1,ceil(dt*120)),delta=dt/count
     let moving=false
     for(let i=first;i<last;i++){
       const s=data[i],dest=Number(i===active)
       for(let j=0;j<count;j++){
          const acc=rate*rate*(dest-s.weight)-2*damping*rate*s.speed
          s.speed+=acc*delta
          s.weight+=delta*s.speed
       }
       if(abs(s.weight-dest)>.001||abs(s.speed)>.03)moving=true
       else{s.weight=dest;s.speed=0}
     }
     if(moving)animate()
    }
    const pearlMaterials=new Map()
    // Share the lighting calculations across finishes. Keep a separate seeded texture stream per color.
    function preparePearls(items){
     const S=238,R=(S-3)/2,sky=rgb(o.light),shade=rgb(o.shade),spec=o.gloss,rough=o.grain
     const materials=[]
     for(const {base,finish} of items){
       const key=base+finish
       if(pearlMaterials.has(key))continue
       const tile=element('canvas');tile.width=tile.height=S
       const b=tile.getContext('2d'),mat=b.createImageData(S,S)
       pearlMaterials.set(key,tile)
       materials.push({b,mat,pixels:mat.data,dye:rgb(base),glass:finish==='glass',metal:finish==='metal',rand:random(o.seed+base.charCodeAt(1)*126)})
     }
     for(let j=0;j<S;j++)for(let i=0;i<S;i++){
       const x=(i+.5-S/2)/R,y=(j+.5-S/2)/R,r=x*x+y*y
       if(r>1)continue
       const z=sqrt(1-r),at=4*(j*S+i)
       const swirl=sin(10*y+4*x+z*13+2*cos(9*x+12*z))*sin(17*z+9*y+sin(5*x))*rough*.31
       const rim=pow(1-z,3),bounce=max(0,y),fres=pow(1-z,1.3)
       const rx=2*x*z,ry=2*y*z,rz=2*z*z-1
       const studio=exp(-6*pow((rx+.55)/.87,2)-8*pow((ry+.68)/.31,2))*smooth(.05,.45,rz)
       const pin=exp(-195*((rx+.43)**2+(ry+.51)**2))*smooth(.05,.55,rz)
       const broad=exp(-5*((rx+.38)**2+(ry+.52)**2))*smooth(-.1,.38,rz)
       const strip=exp(-45*pow(rx-.75,2)-3*pow(ry+.32,2))*smooth(.02,.58,rz)
       const reflection=(studio*.46+pin*.82+broad*.24+strip*.47)*spec
       const metalLight=lerp(.85,.67+.24*sin(5*ry+2*x)+.17*cos(ry*9),smooth(.05,.64,r))
       const band=exp(-48*pow(z-.55,2))*.31+exp(-91*pow(z-.36,2))*.52
       const refraction=(.34+.23*bounce)*smooth(.28,.92,z)+.46*exp(-45*pow(z-.46,2))*bounce
       for(const {pixels,dye,rand,glass,metal} of materials){
         const texture=rand()+rand()-1
         const nl=-.52*x-.73*y+.437*z+texture*rough*.22+swirl
         const d=clamp(.17+nl*.84),baseLight=metal?metalLight:.64+.62*d
         const environment=clamp(.02+.044*d+.09*pow(d,3)+.24*fres+.12*bounce*bounce)
         const highlight=clamp(reflection+(glass?.055:0)+rim*.56)
         for(let k=0;k<3;k++){
           let v=dye[k]*baseLight+shade[k]*(.19-.11*d)
           v=lerp(v,sky[k],environment)
           if(glass){v=lerp(v,shade[k],band*(.67+.55*d));v=lerp(v,sky[k],refraction)}
           pixels[at+k]=lerp(v,sky[k],highlight)+rough*texture*87+swirl*42
         }
         pixels[at+3]=255*clamp((1-r)*R*.6)*(glass?.92+.09*rim+.12*highlight:1)
       }
     }
     for(const {b,mat} of materials)b.putImageData(mat,0,0)
    }
    function bead(q){
     const {x,y,r,base,finish}=q
     if(!(r>0))return
     const image=pearlMaterials.get(base+finish)
     ctx.drawImage(image,x-r*1.012,y-r*1.012,r*2.024,r*2.024)
    }
    const materials=palette.map((base,i)=>({base,finish:i===2?o.upcoming:o.finish}))
    preparePearls(materials)
    dispose(()=>{for(const tile of pearlMaterials.values())tile.width=tile.height=1;pearlMaterials.clear()})

    const N=224
    function placeButtons(box){
     for(let i=first;i<last;i++){
       const s=data[i],col=i-first
       s.b.style.left=box.slot*col+'px';s.b.style.width=box.slot+'px'
       s.tag.hidden=!box.showTags
       s.number.hidden=!box.showValues
       s.label.hidden=!box.showNames
     }
    }
    // A suspended cord under its own weight and one movable point load.
    // The triangle term makes the change in slope proportional to the load at that point.
    function shape(box,index){
     const {count,load}=box
     const weights=range(count,j=>index===undefined?data[first+j].weight:Number(j===index))
     const f=new Float32Array(N+1)
     for(let j=1;j<N;j++){
        const u=j/N
        let force=0
        for(let k=0;k<count;k++){
           const at=(k+.5)/count
           force+=weights[k]*4*min(u,at)*(1-max(u,at))
        }
        f[j]=lerp(4*u*(1-u),force,load)
     }
     return f
    }
    function lengthAt(box,f,depth,points){
     const {leftY,angle,w}=box,dx=w/N
     let prev=leftY,total=0
     if(points)points.push({x:0,y:prev,d:0})
     for(let j=1;j<=N;j++){
        const y=leftY+angle*j/N+f[j]*depth
        total+=sqrt(dx*dx+(y-prev)**2)
        if(points)points.push({x:j*dx,y,d:total})
        prev=y
     }
     return total
    }
    function solve(box,f){
     let lo=0,hi=box.h*3
     for(let k=0;k<15;k++){
       const mid=.5*(lo+hi)
       if(lengthAt(box,f,mid)>box.length)hi=mid
       else lo=mid
     }
     const pts=[]
     lengthAt(box,f,lo,pts)
     function blend(i,t){
       const a=pts[i],b=pts[i+1]
       return {x:lerp(a.x,b.x,t),y:lerp(a.y,b.y,t),d:lerp(a.d,b.d,t)}
     }
     function atX(x){
        const j=clamp(x/box.w)*N,i=min(N-1,floor(j))
        return blend(i,j-i)
     }
     function at(d){
        let a=0,b=N
        while(b-a>1){
           const mid=(b+a)>>1
           if(pts[mid].d<d)a=mid
           else b=mid
        }
        return blend(a,clamp((d-pts[a].d)/(pts[b].d-pts[a].d)))
     }
     return {pts,atX,at,total:pts[N].d}
    }
    function setLength(box){
     const {count,goal,leftY,angle}=box
     let best=Infinity
     for(let i=0;i<count;i++){
        const f=shape(box,i)
        let depth=Infinity
        for(let j=1;j<N;j++)depth=min(depth,(goal-leftY-angle*j/N)/max(1e-6,f[j]))
        best=min(best,lengthAt(box,f,depth*.96))
     }
     box.length=best
    }
    function measure(text,size,font,weight){
     ctx.font=weight+' '+size+'px '+font
     return ctx.measureText(text).width
    }
    function arrange(w,h){
     const count=min(n,clamp(floor(w/57),1,9)),slot=w/count
     const small=w<590||h<380
     const arrows=n>1&&(o.arrows||count<n)
     prev.hidden=next.hidden=!arrows
     const bare=!o.showCaption
     story.hidden=bare&&!arrows
     windowFor(count);resetWeights();refresh()
     const broad=smooth(1.7,3.8,w/h)
     const font=clamp(min(h*(bare?.066:lerp(.038,.048,broad)),slot*.217),14,28)
     const info=clamp(min(w*.028,h*lerp(.038,.049,broad)),15,27)
     const mono=clamp(min(w*.027,h*(bare?.046:lerp(.031,.041,broad))),13,18)
     const tagSpace=clamp(h*.006,2,7)
     const space=clamp(h*.015,4,14)
     const wanted=max(...data.map(s=>measure(s.name,40,o.font,555)))
     const measureW=min(w*(small?.76:.55),max(w*.38,h*1.52))
     const large=clamp(min(h*lerp(.115,.145,broad),w*.126,measureW*40/max(1,wanted)),small?24:29,98)
     for(const [k,v]of Object.entries({name:font,body:info,small:mono,tagSpace,space,title:large,measure:measureW}))host.style.setProperty('--'+k,v+'px')
     const showNames=o.names&&data.some(s=>s.name)&&data.every(s=>measure(s.name,font,o.font,550)<slot-9)
     const showValues=o.values&&(!arrows||h>355)&&data.some(s=>s.value)&&data.every(s=>measure(s.value,mono,o.captionFont,450)<slot-8)
     const compact=bare&&(o.names&&!showNames&&data.some(s=>s.name)||o.values&&!showValues&&data.some(s=>s.value))
     const showTags=!compact&&(showNames||showValues)
     fallback.hidden=!compact
     let tagHeight=ceil((showNames?font*1.23:0)+(showValues?mono*1.26:0)+(showNames&&showValues?tagSpace:0))
     if(compact){
        tagHeight=0
        for(const s of data){
           fallback.textContent=compactText(s)
           tagHeight=max(tagHeight,fallback.offsetHeight)
        }
        fallback.textContent=compactText(data[active])
     }
     const gap=clamp(h*(bare?.034:.021),6,20)
     const pad=clamp(h*(bare?.09:.068),bare?8:13,74)
     fallback.style.bottom=pad*.75+'px'
     const d=clamp(min(slot*.65,h*(bare?.295:lerp(.167,.222,broad)))*o.beadSize,26,min(slot*.78,h*(bare?.36:.25),202))
     const limit=min(slot*.426,h*(bare?.19:.133),114)
     const radius=max(...data.map(s=>min(limit,d*s.size*.555)))
     const pitch=clamp(d*o.pitch,7.3,36),width=clamp(d*o.width,6,32)
     const goal=h-pad-tagHeight-gap-radius
     const angle=o.tilt/12*min(w,h)*.18
     const load=.53*o.load
     const high=bare?max(width*.55,abs(angle)*.5+3):clamp(h*(small?.25:.075),24,110)
     const lift=lerp(high,goal*.83,o.tension*.63)
     const usable=max(10,goal-abs(angle)*.5-15)
     const leftY=min(lift,usable)-angle*.5
     const box={w,h,count,slot,d,radius,limit,pitch,width,gap,tagHeight,goal,angle,load,leftY,showTags,showNames,showValues}
     // The title and each part of the curve have a protected space at every stop.
     if(story.hidden){
        setLength(box)
        box.budget=0
        placeButtons(box)
        return box
     }
     const extra=small?clamp(h*.022,5,10):clamp(h*.038,10,28)
     let copyH=0
     detail.style.maxHeight=''
     for(let i=0;i<n;i++){
        copy(i)
        data[i].head=story.offsetHeight-detail.offsetHeight
        copyH=max(copyH,story.offsetHeight)
     }
     copy(active)
     const need=copyH+extra*2
     let clearance=h
     for(let pass=0;pass<4;pass++){
        setLength(box)
        clearance=h
        for(let j=0;j<count;j++){
           const path=solve(box,shape(box,j))
           const edge=(w-measureW)*.5
           for(const p of path.pts)if(p.x>=edge-width&&p.x<=w-edge+width)clearance=min(clearance,p.y-width*.65)
           for(let k=0;k<count;k++){
              const x=(k+.5)*slot,rx=max(0,edge-x,x-(w-edge))
              if(rx<radius)clearance=min(clearance,path.atX(x).y-sqrt(radius*radius-rx*rx))
           }
        }
        const change=min((need-clearance)*1.6,goal-h*.137-box.leftY-max(0,angle))
        if(change<=.4||pass===3)break
        box.leftY+=change
     }
     box.budget=floor(clearance-extra*2)
     detail.style.maxHeight=max(20,box.budget-data[active].head)+'px'
     story.style.top=max(extra,(clearance-min(copyH,box.budget))*.5)+'px'
     box.clearance=clearance
     placeButtons(box)
     return box
    }

    const dim=mix(o.wire,o.shade,.55),shine=mix(o.wire,o.light,.44)
    function wire(path,width){
     ctx.lineCap=ctx.lineJoin='round'
     for(const [offset,weight,color]of [[0,1,dim],[-.12,.64,shine],[-.22,.19,o.light]]){
        ctx.beginPath()
        for(const [i,p]of path.pts.entries()){
           if(!i)ctx.moveTo(p.x,p.y+offset*width)
           else ctx.lineTo(p.x,p.y+offset*width)
        }
        ctx.lineWidth=weight*width;ctx.strokeStyle=color;ctx.stroke()
     }
    }
    function glass(p,q,diameter,metal=false){
     const len=hypot(q.x-p.x,q.y-p.y)*.949,r=diameter*.5
     if(len<.1)return
     const angle=atan2(q.y-p.y,q.x-p.x)
     ctx.save();ctx.translate((p.x+q.x)*.5,(p.y+q.y)*.5);ctx.rotate(angle)
     const side=cos(angle+.57)>=0?1:-1
     const base=metal?o.wire:o.link
     const gradient=stops(ctx.createLinearGradient(0,-side*r,0,side*r),[
        [0,mix(base,o.shade,.48)],[.085,mix(base,o.light,.83)],[.19,o.light],
        [.34,mix(base,o.light,metal?.29:.46)],[.53,rgba(base,metal?1:.86)],
        [.77,mix(base,o.shade,metal?.58:.41)],[.91,mix(base,o.light,.25)],
        [1,mix(base,o.shade,.52)]
     ])
     ctx.beginPath()
     ctx.roundRect(-len*.5,-r,len,diameter,min(len*.5,r,len*o.roundness))
     ctx.fillStyle=gradient;ctx.fill()
     const shine=stops(ctx.createLinearGradient(-len*.5,0,len*.5,0),[
        [0,rgba(o.shade,.45)],[.15,rgba(base,.08)],[.69,rgba(base,.03)],[.84,rgba(o.light,.47)],[1,rgba(o.shade,.24)]
     ])
     ctx.fillStyle=shine;ctx.fill()
     ctx.strokeStyle=rgba(o.shade,.25);ctx.lineWidth=.48;ctx.stroke()
     ctx.restore()
    }
    function joints(path,box,marks){
     const {width,pitch}=box
     wire(path,max(1.7,width*.37))
     const count=max(1,round(path.total/pitch)),gap=path.total/count
     for(let j=0;j<count;j++){
        const d=(j+.5)*gap
        if(marks.some(p=>abs(p.d-d)<p.r+width*.29))continue
        glass(path.at(j*gap),path.at((j+1)*gap),width)
     }
     for(const p of marks){
        for(const dir of [-1,1]){
           const end=p.d+dir*p.r
           glass(path.at(end-dir*width*.17),path.at(end+dir*width*.32),width*1.1,true)
        }
     }
    }
    function stamp(q,s,i){
     const {x,y,r}=q
     if(s.img?.naturalWidth){
        const W=s.img.naturalWidth,H=s.img.naturalHeight
        const scale=1.38*r/max(W,H)
        ctx.save();ctx.beginPath();ctx.arc(x,y,r*.744,0,tau);ctx.clip()
        ctx.drawImage(s.img,x-W*scale*.5,y-H*scale*.5,W*scale,H*scale)
        ctx.restore()
        return
     }
     if(!o.marks)return
     const before=i<done
     const base=rgb(q.base)
     const dark=(base[0]*.299+base[1]*.587+base[2]*.114)<145&&q.finish!=='glass'
     const color=dark?'#fffef7':'#0b2732'
     ctx.save()
     ctx.shadowColor=dark?rgba(o.shade,.5):rgba(o.light,.8)
     ctx.shadowOffsetY=clamp(r*.025,.65,1.5)
     ctx.shadowBlur=clamp(r*.03,.5,2)
     if(before&&o.checks){
        ctx.lineWidth=max(2,r*.105)
        ctx.lineCap=ctx.lineJoin='round'
        ctx.strokeStyle=color
        ctx.beginPath();ctx.moveTo(x-r*.33,y+r*.01)
        ctx.lineTo(x-r*.088,y+r*.244);ctx.lineTo(x+r*.34,y-r*.219);ctx.stroke()
     }else{
        ctx.fillStyle=color
        const size=clamp(r*(i>=9?.75:.91),14,65)
        ctx.font='560 '+size+'px '+o.font
        ctx.textAlign='center';ctx.textBaseline='alphabetic'
        const text=String(i+1),metric=ctx.measureText(text)
        ctx.fillText(text,x,y+(metric.actualBoundingBoxAscent-metric.actualBoundingBoxDescent)*.5)
     }
     ctx.restore()
    }
    function shadow(p){
     const {x,y,r}=p
     const shadow=stops(ctx.createRadialGradient(x+r*.13,y+r*.22,r*.42,x+r*.13,y+r*.22,r*1.39),[
        [0,rgba(o.shade,.16)],[.52,rgba(o.shade,.095)],[1,rgba(o.shade,0)]
     ])
     ctx.fillStyle=shadow;ctx.fillRect(x-1.6*r,y-1.6*r,3.4*r,3.4*r)
    }
    function position(s,q,box,path,j,wide){
     const {x,y,r}=q,{slot,w,h,gap,width,showTags,tagHeight}=box
     const left=j*slot
     const top=max(0,y-max(r+10,23))
     const px=clamp(x-wide*.5+(x/w-.5)*r*.58,left+1,left+slot-wide-1)
     let ty=y+r
     if(showTags){
        for(const p of path.pts){
           if(p.x>px-width*.7&&p.x<px+wide+width*.7)ty=max(ty,p.y+width*.53)
        }
     }
     ty=min(h-tagHeight-4,ty+gap)
     const bottom=min(h,max(y+r+9,ty+tagHeight+5))
     s.b.style.top=top+'px';s.b.style.height=max(44,bottom-top)+'px'
     s.hit.style.left=x-left-r+'px';s.hit.style.top=y-top-r+'px'
     s.hit.style.width=s.hit.style.height=2*r+'px'
     s.tag.style.left=px-left+'px';s.tag.style.top=ty-top+'px'
    }
    return (w,h,t,dt,ratio)=>{
     if(w<110||h<(o.showCaption?125:98))return
     if(!layout||layout.w!==w||layout.h!==h)layout=arrange(w,h)
     integrate(dt)
     const path=solve(layout,shape(layout))
     const marks=page().map((s,j)=>{
        const i=first+j
        const r=min(layout.limit,layout.d*s.size*(.426+.124*max(0,s.weight)))
        const style=materials[i===active?1:i<done?0:2]
        return {...path.atX((j+.5)*layout.slot),...style,r,i}
     })
     for(const q of marks)shadow(q)
     joints(path,layout,marks)
     const widths=marks.map(q=>data[q.i].tag.offsetWidth)
     for(const [j,q]of marks.entries()){
        const s=data[q.i]
        bead(q);stamp(q,s,q.i)
        position(s,q,layout,path,j,widths[j])
     }
    }
  }
}
