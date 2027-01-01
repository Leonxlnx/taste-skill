// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "font": "\"Inter Tight\", Arial, sans-serif",
  "captionFont": "\"IBM Plex Mono\", monospace",
  "paper": "#061329",
  "ink": "#f3f8f6",
  "colors": [
    "#479dff",
    "#3ce6ac",
    "#ab9fff",
    "#a2c2d7"
  ],
  "mode": "Survey",
  "exits": "WNE",
  "paths": [
    {
      "name": "West",
      "turn": "left"
    },
    {
      "name": "North",
      "turn": "straight"
    },
    {
      "name": "East",
      "turn": "right"
    }
  ],
  "vehicles": [
    {
      "x": 2.17,
      "y": -4,
      "length": 2.42,
      "height": 1.04,
      "facing": "y"
    },
    {
      "x": -6.3,
      "y": 0.81,
      "length": 1.8,
      "height": 1.23,
      "facing": "x"
    },
    {
      "x": 5.7,
      "y": -1.6,
      "length": 2.65,
      "height": 1.5,
      "facing": "x"
    },
    {
      "x": 1.35,
      "y": 5.35,
      "length": 2.38,
      "height": 1.08,
      "facing": "y"
    }
  ],
  "first": 2,
  "angle": 34,
  "pitch": 0.56,
  "lane": 2.78,
  "zoom": 1,
  "speed": 0.28,
  "seed": 573,
  "density": 1,
  "showSignal": true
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
function particles(doc,ctx,paper,cap=1200000){
 const tile=doc.createElement('canvas'),g=tile.getContext('2d')
 const bg=rgb(paper)
 let pixels,d,nx,ny,z,packed
 return {
  begin(w,h,ratio){
   z=min(ratio,sqrt(cap/(w*h)))
   const sw=max(1,round(w*z)),sh=max(1,round(h*z))
   if(sw!==nx||sh!==ny){
     nx=tile.width=sw;ny=tile.height=sh
     pixels=g.createImageData(nx,ny);d=pixels.data
     packed=new Uint32Array(d.buffer,d.byteOffset,d.length/4)
   }
   d[0]=bg[0];d[1]=bg[1];d[2]=bg[2];d[3]=255
   packed.fill(packed[0])
  },
  dot(x,y,r,ink,alpha){
   if(alpha<.001||r<.028)return
   x*=z;y*=z;r*=z
   let size=max(.55,r)
   if(x<-size||x>=nx+size||y<-size||y>=ny+size)return
   if(r<.55)alpha*=r/.55
   const x0=max(0,floor(x-size)),x1=min(nx-1,floor(x+size))
   const y0=max(0,floor(y-size)),y1=min(ny-1,floor(y+size))
   const dr=ink[0]-bg[0],dg=ink[1]-bg[1],db=ink[2]-bg[2]
   for(let i=y0;i<=y1;i++)for(let j=x0;j<=x1;j++){
     const dx=x-j-.5,dy=y-i-.5
     const w=alpha*clamp(size+.45-sqrt(dx*dx+dy*dy))
     if(!w)continue
     const k=(i*nx+j)*4
     d[k]+=w*dr;d[k+1]+=w*dg;d[k+2]+=w*db
   }
  },
  end(w,h){g.putImageData(pixels,0,0);ctx.drawImage(tile,0,0,w,h)}
 }
}
export function mount(root, options = {}) {
  const doc=root.ownerDocument, win=doc.defaultView
  const o={...defaults,...options}
  const limits={"speed":[0,4,0.05],"seed":[0,4294967295,1],"angle":[-180,180,1],"first":[1,6,1],"pitch":[0.34,0.83,0.01],"lane":[1.45,3.8,0.01],"zoom":[0.62,1.7,0.01],"density":[0.12,2,0.05]}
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
  const host=element('div',root,'view-route-predictions-over-an-isometric-junction')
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
    const {trace,tip,wire,cubic,weave,elbowAt}=wiring(ctx)
    const plot=particles(doc,ctx,paper),survey=o.mode==='Survey',a=o.angle*rad,ca=cos(a),sa=sin(a)
    const vehicles=Array.isArray(o.vehicles)?o.vehicles.slice(0,40):[]
    const arms=String(o.exits).toUpperCase()
    const routes=values('paths',9).filter(r=>arms.includes(({left:'W',straight:'N',right:'E'})[r.turn]||'N'))
    if(!routes.length)routes.push(defaults.paths[1])
    const tint=i=>survey?c(i):mix(c(i),paper,.32)
    const board=element('canvas'),g=board.getContext('2d')
    let hits=[],stamp=''
    const pick=cursor(routes.length,o.first-1,(x,y)=>{
     let best=max(21,w*.025),n=-1
     for(let i=0;i<hits.length;i++)for(const p of hits[i]){
       const d=hypot(x-p[0],y-p[1]);if(d<best){best=d;n=i}
     }
     return n
    },i=>routes[i].name,{name:'Predicted path'})
    return (w,h,t,dt,ratio)=>{
     const S=min(w/18.5,h/(18*o.pitch))*o.zoom,R=o.lane,W=14
     const xy=(x,y,z=0)=>[w*.485+S*(ca*x-sa*y),h*.516+S*((sa*x+ca*y)*o.pitch-z*.78)]
     const P=(x,y,z)=>xy(x,y,z),s=clamp(S/53,.3,1.8)
     const z=survey?1:0,mark=survey?c(0):mix(o.ink,paper,.4)
     function cube(x,y,X,Y,z,top,outline){
       const b=[P(x,y),P(X,y),P(X,Y),P(x,Y)],roof=[P(x,y,z),P(X,y,z),P(X,Y,z),P(x,Y,z)]
       for(let j=0;j<4;j++)poly([b[j],b[(j+1)%4],roof[(j+1)%4],roof[j]],rgba(mix(top,paper,j%2?.21:.07),survey?.067:1),outline,s)
       poly(roof,rgba(top,survey?.115:1),outline,s)
     }
     function route(q){
       const d=R*.43
       if(q.turn==='straight')return range(81,i=>xy(d,9-i*.225,.04))
       const l=q.turn==='left',out=l?-1:1,offset=l?-d:d,bend=R*1.21-out*d
       return range(81,i=>{
         const u=i/80
         if(u<.36)return xy(d,lerp(9,offset+bend,u/.36),.04)
         if(u>.64)return xy(lerp(d+out*bend,out*10,(u-.64)/.36),offset,.04)
         const a=PI*.5*(u-.36)/.28
         return xy(d+out*bend*(1-cos(a)),offset+bend*(1-sin(a)),.04)
       })
     }
     const key=[w,h,ratio].join('/')
     if(key!==stamp){
      const rng=random(o.seed)
      if(survey){
        plot.begin(w,h,ratio)
        const color=rgb(c(0)),lite=rgb(c(3)),veg=rgb(c(1))
        const dots=(x,y,z,val,tone,sz=.77)=>plot.dot(...xy(x,y,z),s*sz,tone,val)
        const q=.081/sqrt(o.density)
        for(let i=-W;i<W;i+=q)for(let j=-W;j<W;j+=q){
          const road=(abs(i)<R&&(j>-R||arms.includes('N')))||(abs(j)<R&&(i>0?arms.includes('E'):arms.includes('W')))
          const off=min(abs(abs(i)-R),abs(abs(j)-R)),z=road?0:off<.98?.21:rng()**4*1.7
          if(!road&&off>.98&&rng()<.54)continue
          const strength=exp(-.009*(i*i+j*j))*(.04+rng()*.23)
          dots(i+q*rng(),j+q*rng(),z,strength*(off<.078?1.7:1),road?color:lite)
        }
        for(const v of vehicles)for(let i=0;i<960*o.density;i++){
          const l=v.facing==='y',L=num(v.length,2),z=rng(),x=rng()-.5,y=rng()-.5
          dots(num(v.x)+x*(l?1:L),num(v.y)+y*(l?L:1),num(v.height)*min(z*1.32,1),.29+rng()*.54,veg)
        }
        plot.end(w,h)
      }else{
        rect(0,0,w,h,o.ink)
        const r=mix(o.ink,paper,.117)
        poly([P(-R,W),P(R,W),P(R,arms.includes('N')?-W:-R),P(-R,arms.includes('N')?-W:-R)],r)
        const lo=arms.includes('W')?-W:-R,hi=arms.includes('E')?W:R
        poly([P(lo,-R),P(hi,-R),P(hi,R),P(lo,R)],r)
      }
      for(const [side,u,v] of [['S',0,1],['N',0,-1],['W',-1,0],['E',1,0]]){
       if(side!=='S'&&!arms.includes(side))continue
       const edge=(x,y,z=0)=>xy(u*y+v*x,v*y-u*x,z)
       for(const k of [-1,0,1]){
         trace([edge(R*k,R),edge(R*k,W)],s*(k?1.12:.9),rgba(mark,k?.62:.5),{dash:k?null:[S*.46,S*.16]})
       }
       for(let j=-5;j<=5;j++){
          const r=R*j/6
          trace([edge(r,R+.17),edge(r,R+.75)],s*4,rgba(mark,.29))
       }
       if(o.showSignal){
         const x=u*(R+.5)+v*(R+.27),y=v*(R+.5)-u*(R+.27)
         trace([P(x,y),P(x,y,2.4)],s*1.85,mark)
         const [a,b]=P(x,y,2.43)
         rect(a-3*s,b-8*s,6*s,16*s,paper,2,mark,.67)
         for(let j=0;j<3;j++)circle(ctx,a,b+(j-1)*s*5,s*1.68,j===(u?0:2)?u?'#ff6439':c(1):rgba(o.ink,.25))
       }
      }
      for(const v of vehicles){
        const l=v.facing==='y',x=num(v.x),y=num(v.y),dx=(l?1:num(v.length,2))*.5,dy=(l?num(v.length,2):1)*.5
        cube(x-dx,y-dy,x+dx,y+dy,num(v.height,1),survey?c(0):o.ink,survey?rgba(c(0),.9):mix(c(3),paper,.32))
      }
      board.width=canvas.width;board.height=canvas.height;g.drawImage(canvas,0,0);stamp=key
     }else ctx.drawImage(board,0,0,w,h)
     hits=routes.map(route)
     for(const i of [...routes.keys()].sort((a,b)=>(a===pick())-(b===pick()))){
       const hi=i===pick(),p=hits[i],k=tint(i)
       ctx.save()
       if(hi&&survey){ctx.shadowColor=k;ctx.shadowBlur=15*s}
       trace(p,s*(hi?12:5),rgba(k,hi?.31:.28))
       trace(p,s*(hi?3.7:1.83),rgba(k,hi?1:.64))
       if(hi){
        const index=floor(fract(.63+t)*75)
        trace(p.slice(index,index+6),s*4.2,survey?o.ink:paper,{arrow:s*7})
       }
       ctx.restore()
     }
     const f=clamp(w/70,11,19)
     cap(routes[pick()].name,.046*w,.923*h,f*1.1,survey?o.ink:paper,'left',w*.45)
    }
  }
}
