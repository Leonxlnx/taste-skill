// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "font": "\"Inter Tight\", Arial, sans-serif",
  "captionFont": "\"IBM Plex Mono\", monospace",
  "paper": "#0f3f53",
  "ink": "#f1fcf5",
  "colors": [
    "#80fbda",
    "#a7dafa",
    "#c4f6b3",
    "#4169f1"
  ],
  "nodes": [
    "Estuary",
    "Inlet",
    "Basin",
    "Turbine",
    "Reservoir",
    "Spillway",
    "Orchard",
    "Meadow",
    "Canal",
    "Delta",
    "Marsh"
  ],
  "stages": [
    {
      "size": 2
    },
    {
      "size": 3
    },
    {
      "size": 2
    },
    {
      "size": 4
    }
  ],
  "links": [
    {
      "from": 0,
      "to": 2,
      "amount": 43
    },
    {
      "from": 0,
      "to": 3,
      "amount": 7
    },
    {
      "from": 1,
      "to": 2,
      "amount": 6
    },
    {
      "from": 1,
      "to": 3,
      "amount": 10
    },
    {
      "from": 1,
      "to": 4,
      "amount": 36
    },
    {
      "from": 2,
      "to": 5,
      "amount": 39
    },
    {
      "from": 2,
      "to": 6,
      "amount": 10
    },
    {
      "from": 3,
      "to": 5,
      "amount": 5
    },
    {
      "from": 3,
      "to": 6,
      "amount": 12
    },
    {
      "from": 4,
      "to": 6,
      "amount": 36
    },
    {
      "from": 5,
      "to": 7,
      "amount": 30
    },
    {
      "from": 5,
      "to": 8,
      "amount": 14
    },
    {
      "from": 6,
      "to": 8,
      "amount": 9
    },
    {
      "from": 6,
      "to": 9,
      "amount": 38
    },
    {
      "from": 6,
      "to": 10,
      "amount": 11
    }
  ],
  "unit": "L/s",
  "active": 4,
  "gap": 0.077,
  "bend": 0.504,
  "nodeWidth": 0.018,
  "texture": 0.17,
  "guide": true,
  "speed": 0.186,
  "seed": 53,
  "grain": 0.185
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
// A tile of stationary dither keeps fine tints smooth without temporal noise.
function dither(ctx,w,h,opacity,seed=1){
  if(!(opacity>0))return
  const doc=ctx.canvas.ownerDocument
  const cache=ctx.canvas.__paper
  let pattern=cache?.seed===seed?cache.pattern:null
  if(!pattern){
    const tile=doc.createElement('canvas'),s=173
    tile.width=tile.height=s
    const d=tile.getContext('2d'),pic=d.createImageData(s,s),r=random(seed)
    for(let i=0;i<pic.data.length;i+=4){
      const v=r()>.5?255:0
      pic.data[i]=pic.data[i+1]=pic.data[i+2]=v
      pic.data[i+3]=floor(255*r())
    }
    d.putImageData(pic,0,0);pattern=ctx.createPattern(tile,'repeat')
    ctx.canvas.__paper={seed,pattern}
  }
  ctx.save()
  ctx.setTransform(1,0,0,1,0,0)
  ctx.globalAlpha=clamp(opacity)*.155
  ctx.fillStyle=pattern
  ctx.fillRect(0,0,ctx.canvas.width,ctx.canvas.height)
  ctx.restore()
}
export function mount(root, options = {}) {
  const doc=root.ownerDocument, win=doc.defaultView
  const o={...defaults,...options}
  const limits={"speed":[0,4,0.05],"seed":[0,4294967295,1],"grain":[0,1,0.01],"gap":[0.03,0.168,0.001],"bend":[0.11,0.945,0.001],"nodeWidth":[0.006,0.036,0.001],"texture":[0,0.65,0.01],"active":[1,44,1]}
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
  const host=element('div',root,'view-flow-ribbons-with-illuminated-junctions')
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
    const labels=values('nodes',48),stages=values('stages',8,2)
    const columns=[],nodes=[]
    for(let k=0;k<stages.length;k++){
      const column=range(clamp(round(num(stages[k].size,2)),1,8),i=>{
        const v={label:labels[nodes.length]||String(nodes.length+1),stage:k,i,incoming:[],out:[]}
        nodes.push(v);return v
      })
      columns.push(column)
    }
    let links=values('links',44).map(l=>({a:nodes[l.from],b:nodes[l.to],n:l.amount})).filter(l=>l.a&&l.b&&l.a.stage<l.b.stage)
    if(!links.length)links=[{a:nodes[0],b:columns.at(-1)[0]}]
    const quantified=links.every(l=>num(l.n)>0)
    const label=i=>{const l=links[i];return l.a.label+' → '+l.b.label+(quantified?'    '+l.n+' '+o.unit:'')}
    for(let l of links){
       l.n=quantified?num(l.n):1
       l.a.out.push(l);l.b.incoming.push(l)
    }
    for(let node of nodes){
     node.incoming.sort((a,b)=>a.a.i-b.a.i)
     node.out.sort((a,b)=>a.b.i-b.b.i)
     const sum=a=>a.reduce((s,l)=>s+l.n,0)
     node.height=max(sum(node.incoming),sum(node.out))
    }
    const plate=element('canvas'),p=plate.getContext('2d')
    let hits=[]
    const selected=cursor(links.length,o.active-1,(x,y)=>hits.findLast(f=>ctx.isPointInPath(f.path,x*ratio,y*ratio))?.i??-1,label,{name:'Flow'})
    function texture(w,h){
     if(plate.width!==round(w)||plate.height!==round(h)){
       plate.width=round(w);plate.height=round(h)
       p.fillStyle=paper;p.fillRect(0,0,w,h)
       const shift=fract(o.seed*.1281)
       const heat=p.createRadialGradient(w*.741,h*.231,0,w*.71,h*.322,min(h,w)*.815)
       stops(heat,[rgba(c(3),.4),rgba(c(3),0)])
       p.fillStyle=heat;p.fillRect(0,0,w,h)
       p.strokeStyle=rgba(c(1),o.texture);p.lineWidth=.721
       for(let j=-13;j<62;j++){
         let z=j/47
         p.beginPath()
         for(let i=0;i<=200;i++){
           let u=i/200,x=u*w,y=h*(z+.082*cos(7*u+4*z+shift*5)+.036*sin(18*u-8*z-1)+.022*cos(27*u+6*z-7)+.012*sin(36*u+21*z+5*shift))
           x+=w*.047*sin(12*z+9*u+shift*3)
           p.lineTo(x*1.12-.06*w,y)
         }
         p.stroke()
       }
       dither(p,w,h,o.grain,o.seed)
     }
     ctx.drawImage(plate,0,0,w,h)
    }
    return (w,h,t)=>{
     const tall=h>w*1.079,dh=h*(o.guide?.857:.972),A=tall?dh:w,B=tall?w:dh
     texture(w,h)
     ctx.save()
     if(tall){ctx.transform(0,1,1,0,0,0)}
     const thick=o.nodeWidth*min(A,B),gap=B*min(.59/max(...columns.map(s=>s.length-1)),o.gap)
     const weight=min(...columns.map(col=>(B*.744-(col.length-1)*gap)/max(1e-8,col.reduce((q,v)=>q+v.height,0))))
     for(let i=0;i<columns.length;i++){
       const col=columns[i],sum=col.reduce((q,node)=>q+node.height*weight,0)+(col.length-1)*gap
       let y=(B-sum)*.5
       for(let v of col){
         const x=v.x=A*(.087+.826*i/(columns.length-1))
         v.y=y;v.h=weight*v.height
         for(const [key,ls] of [['start',v.out],['end',v.incoming]]){
           let r=y+(v.h-ls.reduce((s,l)=>s+l.n*weight,0))*.5
           for(let l of ls){l[key]=r;r+=l.n*weight}
         }
         y+=v.h+gap
       }
     }
     const active=selected()
     hits=[]
     for(let i of [...links.keys()].filter(i=>i!==active).concat(active)){
       const l=links[i],a=l.a.x+thick*.5,b=l.b.x-thick*.5,e=lerp(a,b,o.bend),f=lerp(b,a,o.bend)
       const u=l.start,v=l.end,d=l.n*weight,lit=i===active,col=c(l.a.i+(l.a.stage>0?1:0))
       const path=new win.Path2D()
       path.moveTo(a,u);path.bezierCurveTo(e,u,f,v,b,v);path.lineTo(b,v+d)
       path.bezierCurveTo(f,v+d,e,u+d,a,u+d);path.closePath()
       hits.push({i,path})
       const g=ctx.createLinearGradient(a,0,b,0)
       stops(g,[[0,rgba(col,lit?.98:.635)],[.046,rgba(col,lit?.797:.372)],[.64,rgba(col,lit?.653:.155)],[1,rgba(col,lit?.952:.525)]])
       ctx.fillStyle=g;ctx.fill(path)
       ctx.strokeStyle=rgba(col,lit?.66:.284);ctx.lineWidth=.751;ctx.stroke(path)
       if(lit){
         ctx.save();ctx.clip(path)
         const tx=lerp(a-(b-a)*.13,b+(b-a)*.13,fract(t+.268)),range=(b-a)*.177
         const g=ctx.createLinearGradient(tx-range,0,tx+range,0)
         stops(g,[rgba(o.ink,0),rgba(o.ink,.658),rgba(o.ink,0)])
         rect(a,0,b-a,B,g)
         ctx.restore()
       }
     }
     for(const v of nodes)if(v.h>0){
        const lit=v===links[active].a||v===links[active].b
        ctx.shadowColor=lit?o.ink:c(1);ctx.shadowBlur=lit?thick*2.7:0
        rect(v.x-thick*.5,v.y,thick,v.h,lit?o.ink:rgba(c(1),.769))
     }
     ctx.restore()
     if(tall)hits=hits.map(({i,path})=>{const r=new win.Path2D();r.addPath(path,{a:0,b:1,c:1,d:0,e:0,f:0});return {i,path:r}})
     if(o.guide){
       const l=links[active],fs=min(w*.049,h*.047)
       txt(l.a.label+' → '+l.b.label,w*.086,h*.904,fs,o.ink,485,'left',w*(quantified?.544:.83))
       if(quantified)cap(l.n+' '+o.unit,w*.914,h*.904,fs*.791,o.ink,'right',w*.265)
     }
    }
  }
}
