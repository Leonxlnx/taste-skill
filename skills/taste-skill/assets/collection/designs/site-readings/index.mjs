// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "items": [
    {
      "name": "Pond",
      "x": 0.073,
      "y": 0.756,
      "values": [
        14,
        16,
        19,
        21,
        19
      ]
    },
    {
      "name": "Grove",
      "x": 0.248,
      "y": 0.139,
      "values": [
        12,
        15,
        20,
        23,
        19
      ]
    },
    {
      "name": "Plaza",
      "x": 0.431,
      "y": 0.935,
      "values": [
        17,
        21,
        27,
        31,
        26
      ]
    },
    {
      "name": "Meadow",
      "x": 0.65,
      "y": 0.212,
      "values": [
        13,
        17,
        23,
        27,
        21
      ]
    },
    {
      "name": "Terrace",
      "x": 0.905,
      "y": 0.84,
      "values": [
        16,
        21,
        26,
        29,
        25
      ]
    }
  ],
  "times": [
    "06:00",
    "09:00",
    "12:00",
    "15:00",
    "18:00"
  ],
  "unit": "°C",
  "label": "Garden temperatures · Sample",
  "history": "Time",
  "locations": "Sites",
  "empty": "No sites",
  "missing": "—",
  "first": 3,
  "time": 4,
  "image": "",
  "elevationImage": "",
  "low": 0,
  "high": 500,
  "precision": 1,
  "font": "\"Inter Tight\", Arial, sans-serif",
  "captionFont": "\"IBM Plex Mono\", monospace",
  "paper": "#f8f7f2",
  "ink": "#14272e",
  "colors": [
    "#b83419",
    "#536973"
  ],
  "relief": 0.58,
  "tilt": 0.45,
  "lines": 121,
  "stem": 0.137,
  "contrast": 0.97,
  "power": 2.2,
  "drag": true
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
  const limits={"first":[1,35,1],"time":[1,48,1],"low":[-10000,10000,0.1],"high":[-10000,10000,0.1],"precision":[0,5,1],"relief":[0,0.8,0.01],"tilt":[0.25,1,0.01],"lines":[50,260,1],"stem":[0.04,0.28,0.001],"contrast":[0,1.8,0.01],"power":[1,5,0.05]}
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
  const host=element('div',root,'view-site-readings')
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
    const sites=values('items',35,0).map((obj,i)=>({
     name:String(obj?.name||i+1),x:clamp(Number(obj?.x)||0),y:clamp(Number(obj?.y)||0),
     values:(Array.isArray(obj?.values)?obj.values:[]).slice(0,48).map(v=>v==null||v===''||!Number.isFinite(+v)?null:+v)
    }))
    const n=sites.length,source=Boolean(o.elevationImage),plan=Boolean(o.image)&&!source
    const times=values('times',48,0)
    const count=source?1:max(1,times.length,...sites.map(s=>s.values.length))
    const labels=range(count,i=>String(times[i]||i+1))
    const [accent,shade]=defaults.colors.map((v,i)=>/^#[0-9a-f]{6}$/i.test(o.colors?.[i])?o.colors[i]:v)
    const figure=element('figure',host)
    figure.dataset.picture=''
    figure.dataset.plan=String(plan)
    figure.setAttribute('aria-label',o.label)
    host.style.background=o.paper
    host.style.fontFamily=o.font
    host.style.color=o.ink
    for(const [k,v]of Object.entries({active:accent,fine:rgba(o.ink,.22),paper:o.paper,mono:o.captionFont,count}))host.style.setProperty('--'+k,v)
    if(!n){
     figure.className='empty'
     figure.textContent=o.empty
     return ()=>{}
    }
    const plot=element('div',figure,'plot')
    const list=element('div',plot,'sites')
    const info=element('div',figure,'info')
    const summary=element('div',info,'summary')
    const chosenName=element('span',summary)
    const chosenValue=element('strong',summary)
    const history=element('div',info,'history')
    const holder=element('div',info,'chooser')
    const menu=element('select',holder)
    const legend=element('div',info,'legend')
    legend.textContent=o.label
    const announce=element('span',figure,'status')
    announce.setAttribute('role','status')
    for(const [el,label]of [[list,o.locations],[history,o.history],[menu,o.history]]){
     if(el!==menu)el.setAttribute('role','radiogroup')
     el.setAttribute('aria-label',label)
    }
    const mat=doc.createElement('canvas'),g=mat.getContext('2d',{willReadFrequently:true})
    dispose(()=>{mat.width=mat.height=1})
    let active=min(n,o.first)-1,step=min(o.time,count)-1,tilt=o.tilt
    let photo=null,elevation=null,layout=null,dirtySurface=true,pointer=null
    const vals=sites.flatMap(s=>s.values).filter(v=>v!=null)
    const low=source?min(o.low,o.high):vals.length?min(...vals):0
    const high=source?max(o.low,o.high):vals.length?max(...vals):1
    const unit=o.unit?' '+o.unit:''
    const fmt=v=>v==null?o.missing:String(+v.toFixed(o.precision)).replace('-','−')+unit
    const read=(s,k=step)=>source?(elevation?lerp(o.low,o.high,elevation(s.x,s.y)):null):s.values[k]??null
    const normal=v=>high===low?.5:clamp((v-low)/(high-low))
    function heightAt(x,y){
     if(source)return elevation?normal(lerp(o.low,o.high,elevation(clamp(x),clamp(y)))):.5
     let weights=0,sum=0
     for(const s of sites){
        const value=read(s)
        if(value===null)continue
        const d=((x-s.x)*1.7)**2+(y-s.y)**2
        const q=pow(max(1e-10,d),-o.power*.5)
        weights+=q;sum+=q*value
     }
     return weights?normal(sum/weights):.5
    }
    const invalidate=()=>{layout=null;dirtySurface=true;request()}
    for(const f of new Set([o.font,o.captionFont].filter(Boolean))){
     try{doc.fonts?.load('500 16px '+f).then(invalidate,()=>{})}catch{}
    }
    if(source||plan){
     const img=new win.Image()
     if(/^https?:/i.test(o.elevationImage||o.image))img.crossOrigin='anonymous'
     img.onload=()=>{
       if(!alive)return
       if(source){
          const size=min(1,1536/max(img.naturalWidth,img.naturalHeight))
          const W=mat.width=max(1,round(img.naturalWidth*size)),H=mat.height=max(1,round(img.naturalHeight*size))
          g.drawImage(img,0,0,W,H)
          try{
             const pixels=g.getImageData(0,0,W,H).data
             const sample=(x,y)=>{
                const i=4*(x+y*W)
                return (pixels[i]*.299+pixels[i+1]*.587+pixels[i+2]*.114)/255
             }
             elevation=(x,y)=>{
                x*=W-1;y*=H-1
                const a=floor(x),b=floor(y),c=min(a+1,W-1),d=min(b+1,H-1)
                return lerp(lerp(sample(a,b),sample(c,b),x-a),lerp(sample(a,d),sample(c,d),x-a),y-b)
             }
          }catch{}
       }else photo=img
       refresh();invalidate()
     }
     img.src=o.elevationImage||o.image
     dispose(()=>{img.onload=null;img.removeAttribute('src')})
    }
    function keyNav(el,i,n,fn){
     on(el,'keydown',ev=>{
       if(ev.altKey||ev.ctrlKey||ev.metaKey)return
       const keys={Home:0,End:n-1,ArrowLeft:i-1,ArrowUp:i-1,ArrowRight:i+1,ArrowDown:i+1}
       if(!Object.hasOwn(keys,ev.key))return
       ev.preventDefault();fn(mod(keys[ev.key],n),true)
     })
    }
    function radio(parent,name){
     const b=element('button',parent,name)
     b.type='button';b.setAttribute('role','radio')
     return b
    }
    const selected=(b,value)=>{
     b.tabIndex=value?0:-1
     b.setAttribute('aria-checked',String(value))
    }
    function choose(i,focus=false){
     active=i
     refresh()
     if(focus)sites[i].b.focus({preventScroll:true})
     if(layout?.dense)showItem()
     request()
    }
    function showItem(){
     const el=sites[active].b
     if(el.offsetTop<list.scrollTop)list.scrollTop=el.offsetTop
     else if(el.offsetTop+el.offsetHeight>list.scrollTop+list.clientHeight)list.scrollTop=el.offsetTop+el.offsetHeight-list.clientHeight
    }
    function jump(i,focus=false){
     if(i!==step){
       step=i
       dirtySurface=true
       refresh();request()
     }
     if(focus||history.contains(doc.activeElement))buttons[i].focus({preventScroll:true})
    }
    for(const [i,s]of sites.entries()){
     const b=radio(list,'pin')
     const index=element('span',b,'index')
     index.textContent=String(i+1)
     const value=element('strong',b)
     const name=element('span',b,'name')
     name.textContent=s.name
     Object.assign(s,{b,value,index})
     on(b,'click',()=>choose(i))
     keyNav(b,i,n,choose)
    }
    const buttons=labels.map((label,i)=>{
     const b=radio(history,'tick')
     b.textContent=label
     const opt=element('option',menu)
     opt.textContent=label;opt.value=String(i)
     on(b,'click',()=>jump(i))
     keyNav(b,i,count,jump)
     return b
    })
    on(menu,'change',()=>jump(+menu.value))
    function refresh(){
     const cur=sites[active]
     chosenName.textContent=cur.name
     chosenValue.textContent=fmt(read(cur))
     announce.textContent=[cur.name,count>1?labels[step]:'',fmt(read(cur))].filter(Boolean).join('. ')
     for(const [i,s]of sites.entries()){
        const text=fmt(read(s))
        s.value.textContent=text
        s.b.setAttribute('aria-label',s.name+' '+text)
        selected(s.b,i===active)
     }
     for(const [k,b]of buttons.entries()){
        b.setAttribute('aria-label',labels[k]+' '+cur.name+' '+fmt(read(cur,k)))
        selected(b,k===step)
     }
     menu.value=String(step)
    }
    refresh()
    let scrubbing=null
    function scrub(e){
     const [x]=point(e)
     if(layout?.line)jump(clamp(floor((x-layout.start)*count/(w-layout.start)),0,count-1))
    }
    on(history,'pointerdown',e=>{
     if(e.button!==0||!e.isPrimary)return
     scrubbing=e.pointerId
     history.setPointerCapture(scrubbing);scrub(e)
    })
    on(history,'pointermove',e=>{if(scrubbing===e.pointerId)scrub(e)})
    for(const event of ['pointerup','pointercancel','lostpointercapture']){
     on(history,event,e=>{if(scrubbing===e.pointerId)scrubbing=null})
     on(plot,event,e=>{if(pointer?.id===e.pointerId)pointer=null})
    }
    if(o.drag&&!plan){
     plot.style.touchAction='pan-x pinch-zoom'
     plot.style.cursor='ns-resize'
     on(plot,'pointerdown',e=>{
        if(e.target!==plot||e.button!==0||!e.isPrimary)return
        pointer={id:e.pointerId,y:point(e)[1],tilt}
        plot.setPointerCapture(e.pointerId)
     })
     on(plot,'pointermove',e=>{
        if(pointer?.id!==e.pointerId)return
        tilt=clamp(pointer.tilt+(pointer.y-point(e)[1])/max(h,1),.25,1)
        dirtySurface=true;request()
     })
    }
    // The same projection carries each surface sample and every pin foot.
    function project(box){
     const {X,W,H}=box
     const depth=H*(box.packed?.79+.1*tilt:.34+.46*tilt)
     const rise=min(H*.94-depth,H*o.relief*(1.15-tilt))
     const Y=(v,z)=>H*.53+(v-.5)*depth+(.5-z)*rise
     const side=plan?0:9
     let left=X+side,top=0,width=W-2*side,height=H
     if(plan&&photo){
       const f=min((W-14)/photo.naturalWidth,(H-14)/photo.naturalHeight)
       width=photo.naturalWidth*f;height=photo.naturalHeight*f
       left+=(W-width)*.5;top=(H-height)*.5
     }
     for(const s of sites){
       s.px=left+s.x*width
       s.py=plan?top+s.y*height:Y(s.y,heightAt(s.x,s.y))
     }
     box.projection={Y,rise,depth,left,top,width,height}
    }
    function surface(box){
     const {W,H}=box
     const {Y,rise,depth,left,top,width,height}=box.projection
     const m=mat.width=min(1480,max(1,round(W*ratio)))
     const p=mat.height=max(1,round(m/W*H))
     if(plan){
        if(photo)g.drawImage(photo,(left-box.X)*m/W,top*p/H,width*m/W,height*p/H)
        return
     }
     const raw=g.createImageData(m,p),a=raw.data,base=rgb(o.paper),ink=rgb(shade)
     const span=(1.1*H+rise)/depth
     const nx=clamp(ceil(W/3),98,380),ny=ceil(o.lines*span*.5)
     const row=i=>.5+(i/ny-.5)*span
     const field=range(ny+1,i=>Float32Array.from({length:nx+1},(_,j)=>heightAt((j/nx*W-9)/(W-18),row(i))))
     const norm=(i,j,u)=>lerp(field[i][j],field[i][j+1],u)
     for(let x=0;x<m;x++){
        const u=x/m*nx,j=floor(u),t=u-j
        let prior=norm(0,j,t),y0=Y(row(0),prior)*p/H
        for(let i=1;i<=ny;i++){
           const z=norm(i,j,t)
           const y1=Y(row(i),z)*p/H
           const sx=(field[i][j+1]-field[i][j])*nx*rise/W*1.7
           const sy=(z-prior)*ny/span*rise/depth*1.25
           const lit=(.75*sx+.42*sy+.49)/sqrt(1+sx*sx+sy*sy)
           const shadeLevel=clamp(.31-.64*lit+.11*(1-z),.014,.72)
           const thickness=clamp(7.5*sqrt(sx*sx+sy*sy)/max(1,rise),0,.23)
           const A=max(0,round(min(y0,y1))),B=min(p,round(max(y0,y1)))
           for(let y=A;y<B;y++){
              const fade=smooth(0,.12,y/p)*(1-smooth(.86,1,y/p))
              const h=lerp(prior,z,(y-y0)/(y1-y0))
              const band=fract(h*12)
              const line=thickness?.14*max(0,1-min(band,1-band)/thickness):0
              const b=clamp((shadeLevel+line)*fade*o.contrast)
              const k=(y*m+x)*4
              for(let l=0;l<3;l++)a[k+l]=lerp(base[l],ink[l],b)
              a[k+3]=255
           }
           prior=z;y0=y1
        }
     }
     g.putImageData(raw,0,0)
     g.setTransform(m/W,0,0,p/H,0,0)
     g.lineCap='round'
     const stride=max(1,round(o.lines/(H*.22)))
     for(let i=0;i<=ny;i+=stride){
        g.beginPath()
        const v=row(i)
        for(let j=0;j<=nx;j++){
           const y=Y(v,field[i][j])
           if(j===0)g.moveTo(0,y)
           else g.lineTo(j/nx*W,y)
        }
        const alpha=clamp(.44*o.contrast*smooth(-.32,.2,v)*(1-smooth(.92,1.42,v)))
        g.lineWidth=clamp(W*.00115,.8,1.35)
        g.strokeStyle=rgba(o.ink,alpha)
        g.setLineDash([.1,clamp(W*.004,3.8,6)])
        g.stroke()
     }
    }
    // Place a label near its stem, then try the opposite side and successively wider lanes.
    function place(box){
     const {X,W,H,dense}=box
     const placed=[]
     const intersects=(a,b,g)=>a.x+a.w+g>b.x&&a.x<b.x+b.w+g&&a.y+a.h+g>b.y&&a.y<b.y+b.h+g
     const stem=H*o.stem
     const r=dense?box.packed?10:11:6
     const feet=sites.map(s=>({x:s.px-4,y:s.py-4,w:8,h:8}))
     for(const s of sites){
        const sw=dense?2*r:s.b.offsetWidth,sh=dense?2*r:s.b.offsetHeight
        const px=s.px,py=s.py
        const offset=box.packed?0:dense?max(22,min(stem,28)):max(sh*.5+6,stem)
        const below=py-offset<sh*.5-6
        const target=py+offset*(below?1:-1)
        let best=null,score=Infinity
        function test(l,t){
           const x=clamp(l,X+3,X+W-sw-3),y=clamp(t,3,H-sh-3)
           const rect={x,y,w:sw,h:sh}
           if(placed.some(q=>intersects(q,rect,box.packed?1:3)))return
           if(!dense&&feet.some(q=>intersects(rect,q,3)))return
           const dx=dense?x+sw*.5-px:min(abs(x-px-5),abs(x+sw-px+5))
           const dy=y+sh*.5-target
           const vertical=y+sh*.5-py
           const shallow=max(0,offset*.85-abs(vertical))
           const avoid=dense&&feet.some(q=>intersects(q,rect,1))?850:0
           const cost=box.packed?dx*dx+dy*dy:dx*dx+dy*dy+(x<px?8:0)+((vertical>0)!==below?1200:0)+shallow*shallow*3+avoid
           if(cost<score){score=cost;best=rect}
        }
        if(!dense&&sw>W*.63)return false
        if(dense)test(px-r,target-r)
        else{test(px+6,target-sh*.5);test(px-sw-6,target-sh*.5)}
        if(!best||score>20){
           const d=box.packed?5:dense?12:10
           for(let t=0;t<H-sh+d;t+=d)for(let l=X;l<X+W-sw+d;l+=d)test(l,t)
        }
        if(!best)return false
        placed.push(best);s.rect=best
     }
     for(const s of sites){
        s.b.style.left=dense?'':s.rect.x+'px'
        s.b.style.top=dense?'':s.rect.y+'px'
     }
     return true
    }
    function arrange(w,h,forced=false){
     const name=clamp(min(h*.035,w*.034),14,20)
     const value=clamp(min(h*.049,w*.05),17,31)
     const stamp=clamp(min(h*.027,w*.032),12.5,16)
     const foot=round(clamp(h*.215,78,132))
     const H=h-foot,pad=clamp(w*.026,11,38)
     const space=clamp(h*.021,6,16)
     ctx.font='500 '+name+'px '+o.font
     const longest=max(...sites.map(s=>ctx.measureText(s.name).width))
     const big=clamp(min(h*.07,w*.068),22,42)
     ctx.font='510 '+big+'px '+o.font
     const labelWidth=max(...[low,high].map(v=>ctx.measureText(fmt(v)).width))
     ctx.font='500 '+stamp+'px '+o.captionFont
     const minTick=max(44,max(...labels.map(t=>ctx.measureText(t).width))+4)
     const start=round(clamp(max(longest,labelWidth)+pad*1.55,w*.19,w*.49))
     const line=count>1&&w-start>=minTick*count
     for(const [k,v]of Object.entries({name,value,stamp,foot,pad,space,big}))host.style.setProperty('--'+k,v+'px')
     history.hidden=!line;holder.hidden=!!line||count<=1;legend.hidden=count>1
     history.style.left=start+'px'
     summary.style.width=(line?start:w*.5)+'px'
     const dense=forced||n>max(5,floor(w*H/33000))
     figure.classList.toggle('dense',dense)
     const X=dense?round(clamp(w*.29,108,234)):0
     list.style.width=dense?X+'px':''
     const box={w,h,H,X,W:w-X,dense,foot,start,space,stamp,line,packed:dense&&n*1800>(w-X)*H}
     project(box)
     if(!place(box)){
        if(!dense)return arrange(w,h,true)
        box.packed=true
        const cols=max(1,floor((w-X)/22)),rows=max(1,floor(H/22))
        const dx=(w-X)/cols,dy=H/rows
        const cells=range(rows*cols,i=>({x:X+(i%cols+.5)*dx,y:(floor(i/cols)+.5)*dy}))
        for(const s of sites){
           const cost=b=>(s.px-b.x)**2+(s.py-b.y)**2
           const c=cells.sort((a,b)=>cost(a)-cost(b)).shift()||{x:s.px,y:s.py}
           s.rect={x:c.x-10,y:c.y-10,w:20,h:20}
           s.b.style.left=s.b.style.top=''
        }
     }
     if(dense)showItem()
     surface(box)
     dirtySurface=false
     return box
    }
    function pins(box){
     const dense=box.dense
     function stem(s,k,width){
        const b=s.rect,x=dense?b.x+b.w*.5:s.px<b.x?b.x:s.px>b.x+b.w?b.x+b.w:b.x+b.w*.5
        const y=b.y+b.h*.5
        ctx.strokeStyle=k
        ctx.lineWidth=width
        ctx.beginPath();ctx.moveTo(s.px,s.py)
        if(!dense&&abs(s.px-x)<11)ctx.lineTo(s.px,y)
        ctx.lineTo(x,y);ctx.stroke()
     }
     const order=sites.map((_,i)=>i).filter(i=>i!==active).concat(active)
     for(const i of order){
        const s=sites[i],b=s.rect,sel=i===active,k=sel?accent:o.ink
        if(!box.packed||sel){
           stem(s,rgba(o.paper,.95),sel?4.6:3.4)
           stem(s,k,sel?2.5:1.55)
        }
        const r=sel?6:4
        circle(ctx,s.px,s.py,r+1.6,o.paper)
        circle(ctx,s.px,s.py,r,k)
     }
     if(dense)for(const i of order){
        const b=sites[i].rect,x=b.x+b.w*.5,y=b.y+b.h*.5
        circle(ctx,x,y,b.w*.5+.65,o.paper)
        circle(ctx,x,y,b.w*.5-.35,i===active?accent:o.ink)
        ctx.font='600 12px '+o.captionFont
        ctx.textAlign='center';ctx.textBaseline='middle'
        ctx.fillStyle=o.paper;ctx.fillText(String(i+1),x,y+.5)
     }
    }
    function chart(box){
     const {w,h,H,start,foot,space,stamp}=box
     const dx=(w-start)/count
     const x=i=>start+(i+.5)*dx
     const minY=H+space+7,maxY=h-space-stamp*1.25-13
     const s=sites[active]
     const y=v=>lerp(maxY,minY,normal(v))
     ctx.lineWidth=1.8
     ctx.lineCap=ctx.lineJoin='round'
     ctx.strokeStyle=rgba(o.ink,.65)
     ctx.beginPath()
     let open=false
     for(let k=0;k<count;k++){
        const v=read(s,k)
        if(v===null){open=false;continue}
        if(open)ctx.lineTo(x(k),y(v));else ctx.moveTo(x(k),y(v))
        open=true
     }
     ctx.stroke()
     for(let k=0;k<count;k++){
        const v=read(s,k)
        if(v===null)continue
        const selected=k===step,r=selected?6.6:3.7
        if(selected){
           ctx.fillStyle=accent
           ctx.fillRect(x(k)-.65,y(v),1.3,maxY+5-y(v))
        }
        circle(ctx,x(k),y(v),r+1.6,o.paper)
        circle(ctx,x(k),y(v),r,selected?accent:o.ink)
     }
    }
    on(plot,'click',e=>{
     if(e.target!==plot||!layout)return
     const [x,y]=point(e)
     for(const [i,s]of sites.entries()){
        if(layout.dense&&hypot(x-s.rect.x-11,y-s.rect.y-11)<13){choose(i);return}
     }
     let near=19,which=-1
     for(const [i,s]of sites.entries()){
        const d=hypot(x-s.px,y-s.py)
        if(d<near){near=d;which=i}
     }
     if(which>=0)choose(which)
    })
    return (w,h)=>{
     if(w<150||h<125)return
     if(!layout||dirtySurface||layout.w!==w||layout.h!==h)layout=arrange(w,h)
     const {X,W,H}=layout
     ctx.drawImage(mat,X,0,W,H)
     pins(layout)
     if(layout.line)chart(layout)
    }
  }
}
