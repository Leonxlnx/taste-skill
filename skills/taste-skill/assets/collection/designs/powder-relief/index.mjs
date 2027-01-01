// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "mode": "Type",
  "text": "Drift",
  "font": "\"Inter Tight\", Arial, sans-serif",
  "weight": 820,
  "tracking": 0.001,
  "image": "media/turntable/camera-view-03.webp",
  "label": "A black camera with brass trim",
  "scale": 0.985,
  "centerX": 0.5,
  "burial": 0.09,
  "lift": 0.185,
  "raised": false,
  "paper": "#090a0d",
  "solid": "#21232a",
  "powder": "#f9f8f2",
  "amplitude": 1,
  "grainSize": 1,
  "spray": 0.78,
  "seed": 224,
  "interactive": true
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
function noise(seed){
  const samples=new Float32Array(65536),pick=random(seed)
  for(let i=0;i<samples.length;i++)samples[i]=pick()
  const at=(x,y)=>samples[((y&255)<<8)+(x&255)]
  return (x,y)=>{
    const i=floor(x),j=floor(y),u=x-i,v=y-j
    const a=u*u*(3-2*u),b=v*v*(3-2*v)
    return lerp(lerp(at(i,j),at(i+1,j),a),lerp(at(i,j+1),at(i+1,j+1),a),b)
  }
}
export function mount(root, options = {}) {
  const doc=root.ownerDocument, win=doc.defaultView
  const o={...defaults,...options}
  const limits={"scale":[0.34,1.1,0.005],"seed":[0,4294967295,1],"weight":[100,1000,1],"tracking":[-0.09,0.2,0.001],"centerX":[0,1,0.005],"burial":[-0.06,0.44,0.005],"lift":[0.04,0.36,0.005],"amplitude":[0.1,1.6,0.01],"grainSize":[0.55,2.4,0.01],"spray":[0,1.7,0.01]}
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
  const host=element('div',root,'view-powder-relief')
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
    const type=o.mode==='Type'
    const text=String(o.text||'').trim().replace(/\s+/g,' ')
    const font=o.weight+' 240px '+o.font
    const name=type?text:String(o.label||'')
    const photo=element('img')
    const error=element('span',host,'message')
    error.setAttribute('role','status')
    host.style.backgroundColor=o.paper
    host.style.color=o.powder
    const control=o.interactive?element('button',host,'lift'):null
    let view=null,dirty=true,broken=false,level=+o.raised,target=level
    function lift(value){
     target=+value
     control.setAttribute('aria-pressed',String(!!value))
     request()
    }
    if(control){
     control.type='button';control.disabled=true
     control.setAttribute('aria-label','Lift out of powder'+(name?' · '+name:''))
     control.setAttribute('aria-description','Activate to raise or lower the subject. Escape lowers it.')
     control.setAttribute('aria-pressed',String(!!target))
     on(control,'click',()=>lift(!target))
     on(control,'keydown',e=>{if(e.key==='Escape'){e.preventDefault();lift(false)}})
    }else description(name)
    function release(layer){if(layer)layer.width=layer.height=1}
    function clear(){
     if(view){release(view.back);release(view.front);release(view.subject)}
     view=null
    }
    function refresh(){if(alive){dirty=true;request()}}
    function fail(){
     if(!alive)return
     clear();broken=true;error.textContent=type?'Enter a name':'No visible subject'
     if(control)control.disabled=true
     host.removeAttribute('aria-busy')
     request()
    }
    if(type){
     if(!text)fail()
     else if(doc.fonts){
       try{if(!doc.fonts.check(font,text))doc.fonts.load(font,text).then(refresh,()=>{})}catch{}
     }
    }else{
     photo.crossOrigin='anonymous';photo.decoding='async'
     on(photo,'load',refresh);on(photo,'error',fail)
     if(typeof o.image==='string'&&o.image.trim()){
       host.setAttribute('aria-busy','true');photo.src=o.image
     }else fail()
    }
    dispose(()=>{clear();photo.removeAttribute('src')})
    const base=rgb(o.paper),ink=rgb(o.powder),body=rgb(o.solid)
    const noiseAt=noise(o.seed)
    function layer(width,height){
     const c=element('canvas')
     c.width=max(1,round(width));c.height=max(1,round(height))
     return c
    }

    // Crop transparent gutters before sizing. A flat light or dark field can
    // stand in for transparency when the source is a monochrome mark.
    function bounds(){
     if(type){
       ctx.font=font;ctx.textBaseline='alphabetic';ctx.letterSpacing=o.tracking*240+'px'
       const m=ctx.measureText(text)
       return {x:m.actualBoundingBoxLeft,y:m.actualBoundingBoxAscent,
         w:m.actualBoundingBoxLeft+m.actualBoundingBoxRight,h:m.actualBoundingBoxAscent+m.actualBoundingBoxDescent}
     }
     const W=photo.naturalWidth,H=photo.naturalHeight,k=min(1,768/max(W,H))
     const c=layer(W*k,H*k),g=c.getContext('2d',{willReadFrequently:true})
     g.drawImage(photo,0,0,c.width,c.height)
     const {width:w,height:h}=c
     const d=g.getImageData(0,0,w,h).data
     let left=w,right=-1,top=h,bottom=-1,background=null
     if(o.mode==='Mark'){
       let n=0,v=0
       for(const i of [0,(w-1)*4,(h-1)*w*4,(w*h-1)*4]){
         if(d[i+3]>=240)n++
         v+=(d[i]+d[i+1]+d[i+2])/12
       }
       if(n===4)background=v>=128?255:0
     }
     release(c)
     for(let y=0;y<h;y++)for(let x=0;x<w;x++){
       const j=(x+y*w)*4
       if(d[j+3]<8||background!==null&&abs(d[j]*.2126+d[j+1]*.7152+d[j+2]*.0722-background)<50)continue
       left=min(left,x);right=max(right,x);top=min(top,y);bottom=max(bottom,y)
     }
     if(right<left||bottom<top)return null
     return {x:left*W/w,y:top*H/h,w:(right-left+1)*W/w,h:(bottom-top+1)*H/h,background}
    }

    // A two-pass distance transform follows the outline, including counters.
    // Its normal turns the grazing light around curves and the top bevel.
    function relief(box,W,H,s,rand){
     const c=layer(W+6,H+6),g=c.getContext('2d',{willReadFrequently:true})
     if(type){
       g.font=font;g.letterSpacing=o.tracking*240+'px';g.textBaseline='alphabetic'
       g.translate(3,3);g.scale(W/box.w,H/box.h);g.fillText(text,box.x,box.y)
     }else{
       g.imageSmoothingQuality='high'
       g.drawImage(photo,box.x,box.y,box.w,box.h,3,3,W,H)
     }
     const w=c.width,h=c.height
     const data=g.getImageData(0,0,w,h),d=data.data
     const dist=new Float32Array(w*h),source=o.mode==='Cutout'
     for(let i=0;i<dist.length;i++){
       const j=i*4
       if(box.background!=null){
         const delta=abs(d[j]*.2126+d[j+1]*.7152+d[j+2]*.0722-box.background)
         d[j+3]*=smooth(12,245,delta)
       }
       dist[i]=d[j+3]<124?0:1e6
     }
     const diag=Math.SQRT2
     for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){
       const i=x+y*w
       if(dist[i])dist[i]=min(dist[i-1]+1,dist[i-w]+1,dist[i-w-1]+diag,dist[i-w+1]+diag)
     }
     for(let y=h-2;y>0;y--)for(let x=w-2;x>0;x--){
       const i=x+y*w
       if(dist[i])dist[i]=min(dist[i],dist[i+1]+1,dist[i+w]+1,dist[i+w+1]+diag,dist[i+w-1]+diag)
     }
     const edge=max(1.7,min(s*.022,H*.066))
     const rim=max(1.25,edge*.31)
     const spray=[]
     for(let y=2;y<h-2;y++)for(let x=2;x<w-2;x++){
       const i=x+y*w,j=i*4
       if(!d[j+3])continue
       const z=max(.38,dist[i]),nx=dist[i+2]-dist[i-2],ny=dist[i+2*w]-dist[i-2*w]
       const l=(.39*nx+.92*ny)/max(.001,hypot(nx,ny))
       const shine=max(0,l),facing=smooth(edge*1.6,0,z),core=smooth(rim*1.8,0,z)
       const contour=(.28+.55*shine)*exp(-z/rim*.5)+.28*shine*facing
       const face=.84-.44*smooth(.28,.92,y/h)+.09*sin(8*x/w+2*y/h)
       const frost=rand()<o.spray*.54*facing*shine?rand()*.63:0
       const light=clamp(contour+.32*core+frost)
       const grain=(rand()-.5)*8
       for(let a=0;a<3;a++){
         const flat=lerp(base[a],body[a],face)+grain
         const value=lerp(flat,ink[a],.14*(1-y/h)**2+.13*shine*facing)
         d[j+a]=source?lerp(d[j+a],ink[a],light*.42):lerp(value,ink[a],light)
       }
       if(z<=1.05&&shine>.22&&rand()<.72*o.spray)spray.push([x,y,rand(),rand(),rand()])
     }
     g.putImageData(data,0,0)
     return {subject:c,spray}
    }

    function build(w,h,dpi){
     const W=canvas.width,H=canvas.height,s=min(W,H)
     const box=bounds()
     if(!box||!box.w||!box.h)return null
     const k=min(W*.818/box.w,H*(type?.52:.60)/box.h)*o.scale
     const sw=max(1,round(k*box.w)),sh=max(1,round(k*box.h))
     const rand=random(o.seed)
     const {subject,spray}=relief(box,sw,sh,s,rand)
     const x=round(clamp(W*o.centerX-sw*.5,(W-sw)*.08,(W-sw)*.92))
     const center=(H+sh*.79)*.5
     const low=round(center+sh*(o.burial-.045)-sh)
     const lift=max(0,min(low-.073*H,s*o.lift+max(0,(o.burial-.09)*sh)))
     const back=layer(W,H),front=layer(W,H)
     const grain=max(.94,o.grainSize*clamp((s/496)**.78,.74,3.8))
     const phase=rand()*6.28
     const bell=x=>exp(-x*x)
     const amount=o.amplitude
     function bank(u,i){
       const f=noiseAt(u*6.4+3.1*i,11*i)-.5
       const fine=noiseAt(u*39+6.6*i,4.7*i)-.5
       const offset=.026*f+.004*fine+.006*sin(20*u+phase+i)
       if(i===0)return center-.24*s+s*amount*(.075*sin(7*u+2.3)+.054*sin(14*u-.64)+offset)
       if(i===1)return center-.071*s+s*amount*(.076*sin(7.5*u-2.37)-.047*sin(12*u+2.35)+offset)
       if(i===2)return center+s*(.067+amount*(-.105*bell((u-.221)/.145)-.088*bell((u-.746)/.13)+offset))
       return center+s*(.254+amount*(.06*sin(8*u-1.6)+.026*sin(14*u+1.5)+offset))
     }
     function plate(dst,start){
       const g=dst.getContext('2d',{willReadFrequently:true})
       const grid=g.createImageData(W,H),d=grid.data
       if(start===0){
         for(let v=0;v<H;v++)for(let u=0;u<W;u++){
           const i=(u+v*W)*4
           const haze=.075*bell((v-center+.3*s)/(.26*s))*bell((u/W-.45)/.45)
           const grain=(rand()-.5)*3
           for(let c=0;c<3;c++)d[i+c]=lerp(base[c],ink[c],haze)+grain
           d[i+3]=255
         }
       }
       for(let i=start;i<start+2;i++){
         if(i===3&&H-center<s*.21)continue
         const crest=new Float32Array(W+2)
         for(let x=0;x<=W+1;x++)crest[x]=bank((x-1)/W,i)
         const depth=[.114,.088,.128,.101][i]*s
         const lit=[.68,.74,1,.71][i]
         const widths=new Float32Array(W),shade=new Float32Array(W)
         for(let x=0;x<W;x++){
           const peak=crest[x+1]
           const slope=(crest[x+2]-crest[x])*.5
           const grazing=clamp(.65-slope*.6,.11,1)
           const halo=lit*(.35+.65*grazing)
           const thickness=widths[x]=depth*(.55+grazing*.72+.16*noiseAt(10*x/W,i*3))
           shade[x]=grazing
           const begin=max(0,floor(peak-2*grain))
           for(let y=begin;y<H;y++){
             const j=(x+y*W)*4
             const z=(y-peak)/thickness
             const silhouette=smooth(-.86,.94,(y-peak)/grain+rand()-.5)
             if(!silhouette)continue
             const field=max(0,z)
             const diffuse=halo*(.4*exp(-field*1.67)+.63*exp(-field*11.7))
             const sparkle=rand()**3*.62*exp(-field*2.7)*halo
             const v=clamp(diffuse+sparkle+(rand()-.5)*.021)
             for(let c=0;c<3;c++){
               const value=lerp(base[c],ink[c],v)
               d[j+c]=d[j+3]?lerp(d[j+c],value,silhouette):value
             }
             d[j+3]=255*silhouette+d[j+3]*(1-silhouette)
           }
         }
         g.putImageData(grid,0,0)
         g.fillStyle=o.powder
         if(o.spray>0){
           for(let x=0;x<W;x++){
             const thickness=widths[x],grazing=shade[x],peak=crest[x+1]
             const count=round(o.spray*thickness/(grain*grain)*(grazing*.8+.17)*.68)
             for(let k=0;k<count;k++){
               const air=rand()<(i<2?.25:.075)
               const z=-log(.001+.999*rand())
               const wind=(.32+.68*noiseAt(5*x/W,i+7))*(i===0?1.26:1)
               const h=z*thickness*(air?-(i<2?.92:.34)*wind:.32)
               const size=grain*(.53+rand()**2*1.36)
               const power=(air?.91:.94)*lit*(.24+.76*rand())*exp(-z*(air?.68:.37))
               g.globalAlpha=clamp(power)
               g.fillRect(x+(air?h*.32:0),peak+h,size,size)
             }
           }
         }
         if(i===start)d.set(g.getImageData(0,0,W,H).data)
       }
     }
     plate(back,0);plate(front,2)
     return {w,h,dpi,x:x-3,low:low-3,lift,subject,back,front,spray,grain}
    }
    return(w,h,t,dt,dpi)=>{
     if(broken||!type&&!photo.naturalWidth)return
     if(dirty||!view||w!==view.w||h!==view.h||dpi!==view.dpi){
       clear();dirty=false
       try{view=build(w,h,dpi)}catch{fail();return}
       if(!view){fail();return}
       host.removeAttribute('aria-busy')
       if(control)control.disabled=false
     }
     if(level!==target){
       const delta=reduced?1:max(dt,.006)/.85
       level+=clamp(target-level,-delta,delta)
       if(level!==target)animate()
     }
     const {x,low,lift,subject,back,front,spray,grain}=view
     const amount=smooth(0,1,level),y=round(low-lift*amount)
     ctx.setTransform(1,0,0,1,0,0)
     ctx.drawImage(back,0,0);ctx.drawImage(subject,x,y)
     ctx.fillStyle=o.powder
     for(const [px,py,a,b,c] of spray){
       const drop=smooth(a*.31,.93,level)
       const dy=drop*(1-drop)*lift*1.2
       ctx.globalAlpha=(.28+.71*b)*(1-drop)
       const size=max(1,round((.65+1.2*c)*grain))
       ctx.fillRect(round(x+px+(a-.5)*dy*.53),round(y+py+dy-b*b*grain*4),size,size)
     }
     ctx.globalAlpha=1
     ctx.drawImage(front,0,0)
    }
  }
}
