// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "font": "\"Inter Tight\", Arial, sans-serif",
  "paper": "#070b14",
  "ink": "#ebf1ff",
  "colors": [
    "#b5cdf4",
    "#466086",
    "#172036"
  ],
  "centerImage": "media/devicon/vitejs.png",
  "centerName": "Vite",
  "first": 1,
  "ports": [
    {
      "name": "React",
      "src": "media/devicon/react.png",
      "color": "#48dfff",
      "x": -3.2,
      "y": 0.5,
      "reverse": false,
      "light": false
    },
    {
      "name": "Vue",
      "src": "media/devicon/vuejs.png",
      "color": "#45eea8",
      "x": 0.5,
      "y": -3.2,
      "reverse": true,
      "light": false
    },
    {
      "name": "Svelte",
      "src": "media/devicon/svelte.png",
      "color": "#ff6338",
      "x": -0.5,
      "y": 3.2,
      "reverse": true,
      "light": false
    },
    {
      "name": "Angular",
      "src": "media/devicon/angular.png",
      "color": "#ff419d",
      "x": 3.2,
      "y": -0.5,
      "reverse": false,
      "light": false
    }
  ],
  "layout": "automatic",
  "hub": 1,
  "signal": 1,
  "pitch": 0.5,
  "speed": 0.42,
  "grid": 0.55,
  "iconSize": 1,
  "spread": 1,
  "brightness": 1,
  "centerLight": false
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
function wiring(ctx){
 const tip=(x,y,a,lw,len,tone,closed=false)=>{
   const p=[[x+cos(a+2.56)*len,y+sin(a+2.56)*len],[x,y],[x+cos(a-2.56)*len,y+sin(a-2.56)*len]]
   ctx.beginPath();for(const q of p)ctx.lineTo(...q)
   ctx.lineWidth=lw;ctx.lineJoin='round';ctx.lineCap='round'
   if(closed){ctx.fillStyle=tone;ctx.fill()}else{ctx.strokeStyle=tone;ctx.stroke()}
 }
 const trace=(pts,width,color,{elbow=0,arrow=0,dash=null,phase=0,closed=false}={})=>{
   const p=pts.filter((xy,k)=>!k||hypot(xy[0]-pts[k-1][0],xy[1]-pts[k-1][1])>.001)
   if(p.length<2)return
   ctx.save();ctx.beginPath()
   ctx.strokeStyle=color;ctx.lineWidth=width;ctx.lineCap='round';ctx.lineJoin='round'
   ctx.moveTo(...p[0])
   const last=p.at(-1),v=p.at(-2)
   for(let j=1;j<p.length-1;j++){
      const [x,y]=p[j],a=p[j-1],b=p[j+1]
      if(elbow>0)ctx.arcTo(x,y,b[0],b[1],min(elbow,hypot(a[0]-x,a[1]-y)/2,hypot(b[0]-x,b[1]-y)/2))
      else ctx.lineTo(x,y)
   }
   ctx.lineTo(...last)
   if(dash){ctx.setLineDash(dash);ctx.lineDashOffset=-phase}
   ctx.stroke();ctx.restore()
   if(arrow>0)tip(...last,atan2(last[1]-v[1],last[0]-v[0]),width,arrow,color,closed)
 }
 const elbowAt=(p,u)=>{
   const lens=p.slice(1).map(([x,y],i)=>hypot(x-p[i][0],y-p[i][1]))
   const d=lens.reduce((s,x)=>s+x,0)
   let r=d*u
   for(let i=0;i<lens.length;i++){
     if(lens[i]>.001&&r<=lens[i])return p[i].map((x,j)=>lerp(x,p[i+1][j],r/lens[i]))
     r-=lens[i]
   }
   return p.at(-1)
 }
 const cubic=(a,b,c,d,k)=>a.map((v,i)=>v*(1-k)**3+3*b[i]*(1-k)**2*k+3*c[i]*k*k*(1-k)+d[i]*k**3)
 const wire=(p,width,color,arrow=0,dash=null,phase=0)=>{
    ctx.beginPath();ctx.moveTo(...p[0]);ctx.bezierCurveTo(...p[1],...p[2],...p[3])
    ctx.lineWidth=width;ctx.strokeStyle=color
    if(dash){ctx.setLineDash(dash);ctx.lineDashOffset=-phase}
    ctx.stroke();ctx.setLineDash([]);ctx.lineDashOffset=0
    if(arrow)tip(...p[3],atan2(p[3][1]-p[2][1],p[3][0]-p[2][0]),width,arrow,color)
 }
 const weave=(a,b,bend=.53,vertical=false)=>{
    if(vertical)return [a,[a[0],lerp(a[1],b[1],bend)],[b[0],lerp(b[1],a[1],bend)],b]
    return [a,[lerp(a[0],b[0],bend),a[1]],[lerp(b[0],a[0],bend),b[1]],b]
 }
 return {trace,tip,wire,cubic,weave,elbowAt}
}
export function mount(root, options = {}) {
  const doc=root.ownerDocument, win=doc.defaultView
  const o={...defaults,...options}
  const limits={"speed":[0,4,0.05],"first":[1,8,1],"pitch":[0.34,0.72,0.01],"hub":[0.72,1.22,0.01],"signal":[0.55,1.45,0.01],"grid":[0,1.5,0.01],"iconSize":[0.75,1.24,0.01],"spread":[0.84,1.08,0.01],"brightness":[0.35,1.4,0.01]}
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
  const host=element('div',root,'view-integration-hub')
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
    const c=colors(o,defaults),{cubic}=wiring(ctx)
    const values=(key,n,minSize)=>(Array.isArray(o[key])&&o[key].length>=minSize?o[key]:defaults[key]).slice(0,n)
    const prop=(key,val)=>host.style.setProperty('--'+key,val)
    for(const [k,v] of Object.entries({paper:o.paper,ink:o.ink,face:o.font}))prop(k,v)
    const put=(parent,tag,name,text)=>{
     const el=element(tag,parent,name)
     if(text!=null)el.textContent=text
     return el
    }
    const place=(el,x,y,w,h)=>Object.assign(el.style,{left:x+'px',top:y+'px',width:max(0,w)+'px',height:max(0,h)+'px'})
    let layout=null,hover=-1,revision=0
    const pictures=new Map()
    function load(src){
     if(!src)return null
     if(pictures.has(src))return pictures.get(src)
     const picture=element('img')
     const changed=()=>{revision++;request()}
     picture.decoding='async'
     if(/^https?:\/\//i.test(src))picture.crossOrigin='anonymous'
     on(picture,'load',changed);on(picture,'error',changed)
     picture.src=src;pictures.set(src,picture)
     return picture
    }
    dispose(()=>{for(const pic of pictures.values())pic.removeAttribute('src');pictures.clear()})
    const label=(v,fallback)=>String(v??'').trim()||fallback
    const ports=values('ports',8,1).map((d,i)=>({
     name:label(d?.name,'Partner '+(i+1)),art:load(d?.src),light:!!d?.light,
     color:/^#[0-9a-f]{6}$/i.test(d?.color)?d.color:c(0),
     x:Number(d?.x),y:Number(d?.y),reverse:!!d?.reverse
    }))
    const center={name:label(o.centerName,'Hub'),art:load(o.centerImage),light:o.centerLight}
    let current=clamp(o.first-1,0,ports.length-1)
    const middle=put(host,'div','hub-name')
    put(middle,'span','',center.name)
    const group=put(host,'div','sockets')
    group.setAttribute('role','radiogroup')
    group.setAttribute('aria-label','Connections to '+center.name)
    function select(i,focus=false){
     current=i
     for(const [j,item] of ports.entries()){
       item.button.setAttribute('aria-checked',String(i===j))
       item.button.tabIndex=i===j?0:-1
     }
     if(focus)ports[i].button.focus({preventScroll:true})
     revision++;request()
    }
    for(const [i,p] of ports.entries()){
     const b=p.button=put(group,'button')
     b.type='button';b.setAttribute('role','radio')
     b.title=p.reverse?center.name+' → '+p.name:p.name+' → '+center.name
     b.setAttribute('aria-label',p.name+(p.reverse?' from ':' to ')+center.name)
     b.style.setProperty('--accent',mix(p.color,'#ffffff',.33))
     put(b,'span','',p.name)
     on(b,'click',()=>select(i))
     on(b,'pointerenter',ev=>{if(ev.pointerType==='mouse'){hover=i;revision++;request()}})
     on(b,'pointerleave',()=>{hover=-1;revision++;request()})
     on(b,'keydown',ev=>{
       const index=({ArrowRight:i+1,ArrowDown:i+1,ArrowLeft:i-1,ArrowUp:i-1,Home:0,End:ports.length-1})[ev.key]
       if(typeof index!=='number')return
       ev.preventDefault();select(mod(index,ports.length),true)
     })
    }
    try{doc.fonts?.load('500 16px '+o.font).then(()=>{layout=null;request()},()=>{})}catch{}
    select(current)
    function measure(w,h){
     const n=ports.length,small=w<540,rows=ceil(n/2)
     const font=clamp(min(w*.029,h*.034),14,23)
     prop('label',font+'px')
     const edge=clamp(min(w,h)*.039,6,37)
     const gap=max(4,font*.43),labelH=font*1.24+2
     const slope=o.pitch
     const segment=(h-edge*2)/rows
     const topReach=max(slope+.23,.73),bottomReach=slope+.23
     const spacing=min(.989,o.spread*(n<5?.99:.958))
     const r=max(10,min(w*(small?.098:.088),h*.148,(segment*spacing-labelH-gap-8)/(topReach+bottomReach),145))
     const R=min((n===1?w*.189:w*.151)*o.hub,h*.245*o.hub,w*.178,h*.277)
     const cx=n===1?w*.625:w/2,cy=h*.50+R*.36-labelH*.33
     const hub={x:cx,y:cy,r:R}
     const interval=min(w*.339*o.spread,w*.5-r-edge)
     const keyW=max(44,min(w*.293,max(r*2.39,font*5.25)))
     const placeY=(y)=>clamp(y,edge+r*max(slope+.22,.78),h-edge-labelH-gap-r*(slope+.21))
     const defaults=ports.map((p,i)=>{
       const side=i%2?1:-1,row=floor(i/2)
       const count=side===1?floor(n/2):rows
       const dy=(row+.5)/count-.5
       const spread=spacing
       const y=placeY(h*.5+dy*(h-2*edge)*spread-(labelH+gap)*.5)
       const x=n===1?w*.179:w*.5+side*(interval-max(0,abs(dy)-.15)*w*.043)
       return {x,y}
     })
     let positions=defaults
     if(o.layout==='manual'){
       const manual=ports.map(p=>({x:w*.5+(p.x-p.y)/3.7*interval,y:placeY(h*.5+(p.x+p.y)/2.7*(h-2*edge)*slope*.5*o.spread-(labelH+gap)*.5)}))
       const valid=manual.every(({x,y},i)=>Number.isFinite(x+y)&&x>keyW/2+2&&x<w-keyW/2-2
         &&(abs(x-cx)>R+keyW*.48||abs(y-cy)>R*1.58+r)
         &&manual.slice(0,i).every(q=>abs(q.x-x)>keyW||abs(q.y-y)>r*(slope*2+.48)+labelH+gap))
       if(valid)positions=manual
     }
     const keys=positions.map(({x,y},i)=>{
       const p=ports[i]
       const top=y-r*topReach-3
       const bottom=y+r*(slope+.23)+gap+labelH
       const left=clamp(x-keyW/2,3,w-keyW-3)
       place(p.button,left,top,keyW,max(44,bottom-top))
       const a=[x,y+r*.095],b=[cx,cy+R*.06]
       const d=(cx>x?1:-1),dx=abs(x-cx)
       const turn=.66
       const bend1=[x+dx*turn*d,y+r*.095],bend2=[cx-dx*turn*d,cy+R*.06]
       const points=range(65,k=>cubic(a,bend1,bend2,b,k/64))
       const path=new win.Path2D()
       const lens=[0]
       for(const [j,point] of points.entries()){
         path.lineTo(...point)
         if(j)lens.push(lens[j-1]+hypot(point[0]-points[j-1][0],point[1]-points[j-1][1]))
       }
       return {x,y,r,p,path,points,lens,length:lens.at(-1),i}
     })
     place(middle,cx-R*1.01,cy+R*(slope+.20)+gap,2.02*R,labelH*1.12)
     layout={w,h,small,font,hub,keys,slope}
     revision++
    }
    // The stationary materials live in a single backing surface. Only the moving
    // streak is composited on every frame.
    const layer=element('canvas'),g=layer.getContext('2d')
    dispose(()=>{layer.width=layer.height=1})
    let cached=-1
    const grad=(x,y,u,v,stopsList)=>stops(g.createLinearGradient(x,y,u,v),stopsList)
    function ellipse(x,y,w,h,fill,edge,weight=1){
     g.beginPath();g.ellipse(x,y,max(.01,w),max(.01,h),0,0,tau)
     if(fill){g.fillStyle=fill;g.fill()}
     if(edge){g.strokeStyle=edge;g.lineWidth=weight;g.stroke()}
    }
    function rim(x,y,w,h,a,b,color,width=1){
     g.beginPath();g.ellipse(x,y,w,h,0,a,b)
     g.strokeStyle=color;g.lineWidth=width;g.lineCap='round';g.stroke()
    }
    function glow(x,y,w,h,color,amount,sharp=.42){
     g.save();g.translate(x,y);g.scale(w,h)
     const tone=stops(g.createRadialGradient(0,0,0,0,0,1),[[0,rgba(color,amount)],[sharp,rgba(color,amount*.48)],[1,rgba(color,0)]])
     g.fillStyle=tone;g.fillRect(-1,-1,2,2);g.restore()
    }
    function wall(x,y,r,ry,depth,fill){
     g.beginPath()
     g.ellipse(x,y+depth,r,ry,0,0,PI)
     g.lineTo(x-r,y)
     g.ellipse(x,y,r,ry,0,PI,0,true)
     g.closePath()
     g.fillStyle=fill;g.fill()
    }
    function coat(x,y,r,ry,h,light,dark,tint,hot){
     const metal=grad(x-r,y,x+r,y,[
       [0,mix(dark,light,.53)],[.035,mix(dark,light,.23)],[.09,dark],
       [.19,mix(dark,light,.32)],[.22,mix(dark,light,.37)],[.36,mix(dark,light,.12)],
       [.52,mix(dark,tint,hot*.17)],[.68,dark],[.85,mix(dark,light,.23)],
       [.91,dark],[.982,mix(dark,light,.39)],[1,mix(dark,light,.62)]
     ])
     wall(x,y,r,ry,h,metal)
     rim(x,y+h,r,ry,0,PI,rgba(light,.55),max(.75,r*.006))
    }
    function icon(item,x,y,size,tilt,shadow){
     if(item.art?.naturalWidth){
       const ratio=max(item.art.naturalWidth,item.art.naturalHeight)
       const W=size*item.art.naturalWidth/ratio,H=tilt*size*item.art.naturalHeight/ratio
       g.save();g.shadowColor=shadow;g.shadowBlur=size*.085;g.shadowOffsetY=size*.04
       g.drawImage(item.art,x-W*.5,y-H*.5,W,H);g.restore()
     }else{
       g.save();g.fillStyle=item.light?o.paper:o.ink
       g.font='650 '+size*.66+'px '+o.font;g.textAlign='center';g.textBaseline='middle'
       g.fillText([...item.name][0].toUpperCase(),x,y);g.restore()
     }
    }
    function drawSocket(key,active,hovered){
     const {x,y,r,p}=key,angle=layout.slope
     const ry=r*angle,top=y-r*.16,edge=max(.9,r*.016)
     const ink=p.color,strength=o.brightness
     const cold=c(0),steel=c(1),slate=c(2),dark=o.paper
     const trim=active?mix(ink,'#ffffff',.54):mix(steel,cold,hovered?.8:.25)
     glow(x,y+r*.24,r*1.48,ry*1.62,'#000000',.96)
     glow(x,y+r*.22,r*1.65,ry*1.79,ink,(active?.59:hovered?.22:.09)*strength)
     ellipse(x,y+r*.22,r*1.03,ry*1.03,dark,rgba(trim,active?.88:.46),edge)
     coat(x,y+r*.016,r,ry,r*.14,cold,dark,ink,.34)
     wall(x,y-r*.05,r*.98,ry*.98,r*.068,active?ink:mix(steel,dark,.24))
     rim(x,y+r*.015,r*.98,ry*.98,0,PI,active?mix(ink,'#ffffff',.42):rgba(cold,.38),edge)
     coat(x,top,r,ry,r*.116,cold,dark,ink,active?1:.13)
     const lip=grad(x-r,top-ry,x+r,top+ry,[cold,dark,steel,cold,dark,cold])
     ellipse(x,top,r,ry,lip,trim,edge)
     ellipse(x,top,r*.97,ry*.97,dark)
     ellipse(x,top,r*.92,ry*.92,active?ink:mix(steel,cold,.26))
     const face=p.light?['#ffffff','#dee4ef']: [mix(slate,ink,active?.18:.025),mix(dark,slate,.16)]
     const surface=grad(x-r,top-ry,x+r*.66,top+ry,face)
     ellipse(x,top,r*.891,ry*.891,surface,active?mix(ink,'#ffffff',.3):rgba(cold,.42),edge)
     g.save();g.clip()
     glow(x-r*.32,top-ry*.68,r*1.5,ry*1.6,cold,active?.16:.11)
     glow(x,top+ry*.83,r*.89,ry*.68,ink,(active?.56:hovered?.26:.13)*strength)
     g.restore()
     if(active){
       rim(x,top,r*.92,ry*.92,-.05,PI+.05,mix(ink,'#ffffff',.6),edge*1.48)
       rim(x,top,r*.975,ry*.975,PI*1.02,PI*1.93,ink,edge*1.47)
     }
     const extent=r*(.93+.37*(angle-.5))*o.iconSize
     icon(p,x,top-r*.023,extent,clamp(angle+.36,.74,.98),p.light?'rgba(0,0,0,.2)':'rgba(0,0,0,.69)')
    }
    function drawCore(core,fuel){
     const {x,y,r}=core,P=layout.slope
     const h=r*P,edge=max(.9,r*.009),cold=c(0),steel=c(1),slate=c(2),dark=o.paper
     const hot=mix(fuel,'#ffffff',.62),power=o.brightness
     glow(x,y+h*.38,r*1.81,h*1.64,'#000000',.96)
     glow(x,y+h*.27,r*1.68,h*1.61,fuel,.45*power)
     ellipse(x,y+r*.16,r*1.055,h*1.055,dark,rgba(fuel,.6),edge)
     coat(x,y-r*.01,r*1.03,h*1.03,r*.141,cold,dark,fuel,.97)
     wall(x,y-r*.103,r*1.014,h*1.014,r*.094,grad(x-r,y,x+r,y,[fuel,hot,fuel,hot,fuel]))
     rim(x,y-r*.017,r*1.012,h*1.012,.025,PI-.025,hot,edge*1.45)
     coat(x,y-r*.234,r*1.04,h*1.04,r*.14,cold,dark,fuel,.98)
     const base=y-r*.235
     ellipse(x,base,r*1.04,h*1.04,grad(x-r,y-h,x+r,y+h,[cold,dark,steel,dark,cold]),rgba(hot,.85),edge)
     ellipse(x,base,r,h,dark,rgba(cold,.53),edge)
     ellipse(x,base,r*.959,h*.959,mix(dark,fuel,.18),rgba(fuel,.92),edge)
     ellipse(x,base,r*.894,h*.894,mix(dark,fuel,.29),hot,edge*.88)
     glow(x,base,r*.865,h*.9,fuel,.99*power)
     ellipse(x,base,r*.718,h*.718,null,rgba(hot,.75*power),edge*1.2)
     const R=r*.909,H=h*.909,top=base-r*.905
     // Illuminate the rear half before inserting the upright artwork.
     const back=grad(x,top-H,x,base+H,[[0,mix(steel,dark,.48)],[.24,mix(dark,fuel,.14)],[.62,mix(dark,fuel,.29)],[.91,rgba(fuel,.28)],[1,rgba(hot,.42)]])
     g.beginPath();g.ellipse(x,top,R,H,0,PI,tau);g.lineTo(x+R,base);g.ellipse(x,base,R,H,0,0,PI);g.closePath()
     g.save();g.clip();g.fillStyle=back;g.fillRect(x-R,top-H,2*R,base-top+2*H)
     glow(x,base+r*.024,r*.87,r*1.53,fuel,.89*power,.26)
     glow(x,base+r*.028,r*.82,h*.62,hot,.68*power)
     ellipse(x,base,r*.71,h*.71,null,rgba(hot,.77*power),edge)
     if(center.light)glow(x,top+r*.47,r*.95,r*.86,'#ffffff',.93)
     // The front and rear walls share a cylindrical profile, with narrow glints at grazing angles.
     const glass=grad(x-R,0,x+R,0,[
       [0,rgba(hot,.6)],[.015,rgba(fuel,.38)],[.04,rgba(slate,.45)],[.072,rgba(hot,.14)],
       [.11,rgba(hot,.22)],[.132,rgba(hot,.11)],[.23,rgba(fuel,.045)],[.54,rgba(slate,.01)],
       [.71,rgba(fuel,.033)],[.82,rgba(cold,.104)],[.86,rgba(hot,.19)],[.915,rgba(slate,.28)],
       [.976,rgba(fuel,.38)],[1,rgba(hot,.77)]
     ])
     g.fillStyle=glass;g.fillRect(x-R,top-H,2*R,base-top+2*H)
     g.restore()
     rim(x,base,R,H,0,PI,rgba(hot,.95),edge*1.35)
     rim(x,base-r*.045,R*.93,H,PI*.095,PI*.29,rgba(hot,.84),edge)
     rim(x,base-r*.045,R*.93,H,PI*.68,PI*.89,rgba(hot,.58),edge)
     for(const f of [-1,1]){
        g.beginPath();g.moveTo(x+f*R,top);g.lineTo(x+f*R,base)
        g.lineWidth=edge;g.strokeStyle=rgba(hot,.88);g.stroke()
     }
     const lid=grad(x-R,top-H,x+R,top+H,[rgba(cold,.37),rgba(fuel,.12),rgba(cold,.15),rgba(steel,.29)])
     ellipse(x,top,R,H,lid,rgba(hot,.5),edge)
     ellipse(x,top-r*.031,R,H,null,rgba(cold,.87),edge)
     rim(x,top-r*.028,R*.919,H*.919,PI*1.15,PI*1.8,rgba(hot,.39),edge)
     rim(x,top,R,H,PI*.57,PI*.89,rgba('#ffffff',.85),edge*1.55)
     glow(x,top+r*.47,r*.82,r*.81,fuel,.16*power)
     icon(center,x,top+r*.48,r*.99,1,'rgba(0,0,0,.6)')
    }
    function circuit(w,h,ratio){
     const {hub,keys,slope}=layout
     const selected=keys[current].p.color
     layer.width=canvas.width;layer.height=canvas.height
     g.setTransform(ratio,0,0,ratio,0,0)
     g.fillStyle=o.paper;g.fillRect(0,0,w,h)
     glow(hub.x,hub.y,hub.r*2.7,hub.r*2.27,selected,.13*o.brightness)
     glow(hub.x,hub.y-hub.r*.83,hub.r*1.56,hub.r*1.46,selected,.19*o.brightness)
     if(o.grid>0){
       const spacing=clamp(keys[0].r*.272,15,37)
       const dy=spacing*slope
       for(let j=-ceil(hub.y/dy);j<=(h-hub.y)/dy;j++){
         const y=hub.y+j*dy
         const distance=abs(y-h*.5)/h
         for(let i=-1;i<w/(2*spacing)+1;i++){
           const x=spacing*(2*i+mod(j,2))
           const opacity=clamp(1.19-2*hypot((x-w*.5)/w,distance))*.31*o.grid
           if(opacity>.008)circle(g,x,y,max(.67,spacing*.041),rgba(c(0),opacity))
         }
       }
     }
     const ordered=keys.slice().sort((a,b)=>Number(a.i===current)-Number(b.i===current))
     for(const key of ordered){
       const {path,p,r,i}=key,lit=current===i
       const size=clamp(r*.083,4.2,12)*o.signal
       const rail=(width,stroke,dy=0)=>{
         g.save();g.translate(0,dy);g.lineWidth=width;g.lineCap='round';g.lineJoin='round';g.strokeStyle=stroke;g.stroke(path);g.restore()
       }
       rail(size*1.6,'rgba(0,0,0,.7)',size*.31)
       rail(size*1.28,rgba(c(1),.69),size*.18)
       rail(size*1.19,mix(o.paper,c(2),.34))
       if(lit){
         for(const [spread,opacity] of [[6,.026],[4,.05],[2.5,.1],[1.6,.15]])rail(size*spread,rgba(p.color,opacity*o.brightness))
         rail(size*.86,mix(p.color,o.paper,.21))
         rail(size*.58,p.color)
         rail(max(1.1,size*.19),mix(p.color,'#ffffff',.72),-size*.105)
       }else{
         rail(size*.59,mix(c(1),c(0),i===hover?.78:.31))
         rail(max(.9,size*.136),rgba(c(0),.88),-size*.14)
       }
     }
     for(const key of keys)drawSocket(key,key.i===current,key.i===hover)
     drawCore(hub,selected)
     cached=revision
    }
    return(w,h,t,dt,ratio)=>{
     if(!layout||layout.w!==w||layout.h!==h)measure(w,h)
     if(cached!==revision||layer.width!==canvas.width||layer.height!==canvas.height)circuit(w,h,ratio)
     ctx.drawImage(layer,0,0,w,h)
     const {hub,keys}=layout,key=keys[current]
     const {points,lens,p,r,length}=key
     const begin=r*1.04,end=length-hub.r*1.12
     if(end<=begin)return
     const part=fract(t+.38),at=p.reverse?lerp(end,begin,part):lerp(begin,end,part)
     const power=clamp(min(part*8,(1-part)*8))*o.brightness
     const pos=d=>{
       const index=clamp(lens.findIndex(L=>L>=d),1,lens.length-1)
       return points[index-1].map((x,i)=>lerp(x,points[index][i],(d-lens[index-1])/max(.001,lens[index]-lens[index-1])))
     }
     const [x,y]=pos(at)
     const width=clamp(r*.045,2.4,6)*o.signal
     const flash=stops(ctx.createRadialGradient(x,y,0,x,y,width*5),[rgba('#ffffff',power*.96),rgba(p.color,power*.46),rgba(p.color,0)])
     ctx.save();ctx.globalCompositeOperation='lighter'
     ctx.fillStyle=flash;ctx.fillRect(x-width*5,y-width*5,width*10,width*10)
     ctx.beginPath();ctx.lineCap='round';ctx.lineWidth=width*.66
     const trail=p.reverse?min(end,at+r*.27):max(begin,at-r*.27)
     const head=pos(trail)
     ctx.moveTo(...head)
     for(let i=1;i<=8;i++)ctx.lineTo(...pos(lerp(trail,at,i/8)))
     ctx.strokeStyle=rgba('#ffffff',power);ctx.stroke();ctx.restore()
    }
  }
}
