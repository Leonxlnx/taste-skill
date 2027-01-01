// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "font": "\"Inter Tight\", Arial, sans-serif",
  "captionFont": "\"IBM Plex Mono\", monospace",
  "paper": "#f9f7ef",
  "ink": "#15293b",
  "colors": [
    "#174882",
    "#c54b1a"
  ],
  "image": "media/promenade/person-biking.png",
  "imageStyle": "shaded",
  "openLabel": "Members",
  "shutLabel": "Day passes",
  "opened": 78,
  "closed": 22,
  "period": "Morning",
  "comparisons": [
    {
      "name": "Midday",
      "opened": 49,
      "closed": 71
    },
    {
      "name": "Evening",
      "opened": 91,
      "closed": 45
    }
  ],
  "unit": "rides",
  "symbolLabel": "per symbol",
  "empty": "No rides recorded",
  "periodLabel": "Time of day",
  "first": 1,
  "symbolCount": 50,
  "gap": 0.125,
  "hatch": true,
  "precision": 1,
  "entry": 0.52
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
  const limits={"opened":[0,1000000,1],"closed":[0,1000000,1],"first":[1,8,1],"symbolCount":[1,100,1],"gap":[0.015,0.4,0.005],"precision":[0,3,1],"entry":[0,2,0.02]}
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
  const host=element('div',root,'view-pictogram-comparison')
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

    const c=colors(o,defaults),paper=o.paper
    const values=(key,n=20,minSize=1)=>(Array.isArray(o[key])&&o[key].length>=minSize?o[key]:defaults[key]).slice(0,n)
    const raster=load(o.image),available=decodedPixels(raster)
    const count=v=>clamp(round(Number(v)||0),0,1000000)
    const periods=[{name:o.period,opened:o.opened,closed:o.closed},...values('comparisons',7,0)]
     .map((v,i)=>({name:String(v?.name||i+1),a:count(v?.opened),b:count(v?.closed)}))
    const N=o.symbolCount
    const fmt=(v,d=0)=>v.toLocaleString('en-US',{maximumFractionDigits:d})
    const percentages=({a,b})=>{
     if(!(a+b))return ['—','—']
     const scale=10**o.precision,full=scale*100,parts=round(a*full/(a+b))
     const text=x=>fmt(x/scale,o.precision)+'%'
     if(a>0&&parts===0)return ['<'+text(1),'>'+text(full-1)]
     if(b>0&&parts===full)return ['>'+text(full-1),'<'+text(1)]
     return [text(parts),text(full-parts)]
    }
    const pct=(10000%N?'≈':'')+fmt(100/N,2)+'%'
    const metadata=o.captionFont||o.font
    host.style.fontFamily=o.font
    host.style.color=o.ink
    for(const f of new Set([o.font,metadata].filter(Boolean))){
     try{doc.fonts?.load('550 30px '+f).then(request,()=>{})}catch{}
    }
    const group=element('div',host,'tabs')
    group.setAttribute('role','radiogroup')
    group.setAttribute('aria-label',o.periodLabel)
    group.hidden=periods.length<2
    const single=element('div',host,'single-period')
    single.hidden=!group.hidden||!o.period
    element('b',single).textContent=o.period
    single.title=o.period
    const tally=element('div',host,'tally')
    tally.style.fontFamily=metadata
    const sum=element('span',tally),key=element('span',tally)
    const footer=element('div',host,'totals')
    const entries=[o.openLabel,o.shutLabel].map((label,i)=>{
     const side=element('div',footer,'side')
     const amount=element('div',side,'amount')
     const key=element('div',side,'key')
     const swatch=element('i',key)
     swatch.setAttribute('aria-hidden','true')
     if(i===1&&o.hatch)swatch.className='pattern'
     amount.style.color=swatch.style.color=c(i)
     const name=element('b',key)
     name.textContent=label
     name.title=label
     const value=element('span',key)
     value.style.fontFamily=metadata
     return {name,amount,value,side}
    })
    const empty=element('div',host,'no-data')
    empty.textContent=o.empty
    const live=element('div',host,'verbal')
    live.setAttribute('role','status')
    let selected=-1,from=0,to=0,start=0
    const radios=periods.map((period,i)=>{
     const button=element('button',group)
     button.type='button'
     button.setAttribute('role','radio')
     button.textContent=period.name
     button.title=period.name
     on(button,'click',()=>select(i))
     return button
    })
    function ensureVisible(){
     const current=radios[selected]
     if(!current||group.hidden)return
     const x=current.offsetLeft,span=current.offsetWidth
     if(x<group.scrollLeft+2||x+span>group.scrollLeft+group.clientWidth-2)group.scrollLeft=x-(group.clientWidth-span)*.5
    }
    function select(i){
     if(i===selected)return
     const p=periods[i],total=p.a+p.b
     from=selected<0?0:to
     selected=i
     to=total?p.a*N/total:0
     start=wall
     empty.hidden=!!total
     const shares=percentages(p)
     const totalLabel=fmt(total)+' '+o.unit
     sum.textContent=totalLabel
     sum.title=sum.textContent
     key.textContent=total?pct+' '+o.symbolLabel:''
     key.title=key.textContent
     const parts=[]
     for(const [j,entry]of entries.entries()){
       entry.amount.textContent=shares[j]
       entry.value.textContent=fmt(j===0?p.a:p.b)
       parts.push(entry.name.textContent+' '+entry.value.textContent+' ('+shares[j]+')')
     }
     const info=p.name+', '+(total?[totalLabel,...parts,key.textContent].join(', '):o.empty)
     description(info)
     live.textContent=info
     for(const [k,b] of radios.entries()){
        b.setAttribute('aria-checked',String(k===i))
        b.tabIndex=k===i?0:-1
     }
     ensureVisible()
     request()
    }
    on(group,'keydown',e=>{
     if(e.ctrlKey||e.altKey||e.metaKey)return
     const last=periods.length-1
     const keys={Home:0,End:last,ArrowRight:mod(selected+1,last+1),ArrowDown:mod(selected+1,last+1),ArrowLeft:mod(selected-1,last+1),ArrowUp:mod(selected-1,last+1)}
     if(Object.hasOwn(keys,e.key)){
        e.preventDefault()
        select(keys[e.key])
        radios[selected].focus({preventScroll:true})
        ensureVisible()
     }
    })
    select(clamp(o.first-1,0,periods.length-1))
    const buffers=range(3,()=>element('canvas'))
    let stamp=null,previousImage=null,split=-1
    function artwork(){
     const image=available()?raster:null
     if(stamp&&previousImage===image)return stamp
     previousImage=image
     const input=element('canvas')
     const scale=image?min(1,384/max(image.naturalWidth,image.naturalHeight)):1
     input.width=image?max(1,round(image.naturalWidth*scale)):256
     input.height=image?max(1,round(image.naturalHeight*scale)):256
     const g=input.getContext('2d',{willReadFrequently:true})
     g.imageSmoothingQuality='high'
     if(image)g.drawImage(image,0,0,input.width,input.height)
     let raw
     try{raw=g.getImageData(0,0,input.width,input.height)}catch{}
     const mask=raw?.data
     let x0=input.width,y0=input.height,x1=0,y1=0
     if(image&&mask)for(let y=0;y<input.height;y++)for(let x=0;x<input.width;x++){
        const i=4*(x+y*input.width)
        if(o.imageStyle==='darkInk')mask[i+3]*=1-(.2126*mask[i]+.7152*mask[i+1]+.0722*mask[i+2])/255
        if(mask[i+3]>1){x0=min(x0,x);y0=min(y0,y);x1=max(x1,x);y1=max(y1,y)}
     }
     if(x1<x0||y1<y0){
        input.width=input.height=240
        circle(g,120,120,119,'#000000')
        raw=g.getImageData(0,0,240,240)
        x0=y0=0;x1=y1=239
     }
     const W=x1-x0+1,H=y1-y0+1
     const contexts=buffers.map(b=>{
       b.width=W;b.height=H
       return b.getContext('2d')
     })
     const pixels=contexts.map(p=>p.createImageData(W,H))
     const inks=[rgb(c(0)),rgb(c(1))]
     const columns=new Float64Array(W)
     let area=0
     for(let y=0;y<H;y++)for(let x=0;x<W;x++){
       const k=(x+y*W)*4,i=(x+x0+(y+y0)*input.width)*4
       const data=raw.data,alpha=data[i+3]
       columns[x]+=alpha
       area+=alpha
       const light=(.2126*data[i]+.7152*data[i+1]+.0722*data[i+2])/255
       const shade=o.imageStyle==='shaded'?clamp((light-.15)*.89):0
       for(let j=0;j<2;j++){
          const target=pixels[j].data
          const hatch=o.hatch&&j===1&&fract((x+y)/(min(W,H)*.197))<.32?.34:0
          for(let d=0;d<3;d++)target[k+d]=lerp(lerp(inks[j][d],255,shade),255,hatch)
          target[k+3]=alpha
       }
     }
     contexts[0].putImageData(pixels[0],0,0)
     contexts[1].putImageData(pixels[1],0,0)
     input.width=input.height=1
     split=-1
     function fractional(q){
        if(q===split)return buffers[2]
        split=q
        let need=area*q,col=0
        while(col<W-1&&need>=columns[col]){need-=columns[col];col++}
        const part=clamp(need/max(1,columns[col]))
        const [left,right,mix]=pixels.map(p=>p.data)
        for(let y=0;y<H;y++){
           const start=4*y*W,at=start+4*col
           mix.set(left.subarray(start,at),start)
           for(let d=0;d<4;d++)mix[at+d]=lerp(right[at+d],left[at+d],part)
           mix.set(right.subarray(at+4,start+4*W),at+4)
        }
        contexts[2].putImageData(pixels[2],0,0)
        return buffers[2]
     }
     stamp={W,H,fractional}
     return stamp
    }
    dispose(()=>{for(const b of buffers)b.width=b.height=1;stamp=null;images.clear()})
    function arrange(W,H,aspect){
     let best=-Infinity,grid=null
     for(let cols=1;cols<=N;cols++){
        const rows=ceil(N/cols)
        const cw=W/cols,ch=H/rows
        const scale=min(cw,aspect*ch)
        const score=scale*(N/(cols*rows))**.45*(N%cols===0?1.36:1)
        if(score>best){
          best=score
          grid={cols,rows,dx:cw,dy:ch}
        }
     }
     return grid
    }
    function place(el,x,y,W,H){
     Object.assign(el.style,{left:x+'px',top:y+'px',width:W+'px',height:H+'px'})
    }
    let signature=''
    function layout(w,h){
     const pad=clamp(min(w*.058,h*.064),12,59)
     const W=w-2*pad
     const tabs=group.hidden?(single.hidden?0:clamp(h*.077,24,51)):clamp(h*.102,44,74)
     const top=clamp(h*.012,1,16),meta=clamp(h*.075,29,53)
     const size=clamp(min(w*.039,h*.053),14,24)
     const wrap=entries.some(e=>{
        ctx.font='550 '+size+'px '+o.font
        return ctx.measureText(e.name.textContent).width+size*.76+6>W*.47
     })
     footer.classList.toggle('wrap',wrap)
     const f=clamp(h*.239,wrap?102:74,187)
     const space=clamp(h*.023,6,30)
     const start=top+tabs+meta+space,end=h-f-space
     place(group,pad,top,W,tabs)
     place(single,pad,top,W,tabs)
     place(tally,pad,top+tabs,W,meta)
     place(footer,pad,h-f,W,f-1)
     place(empty,pad,start,W,end-start)
     const stack=entries.some(e=>{
        ctx.font='550 '+size+'px '+o.font
        const name=ctx.measureText(e.name.textContent).width
        ctx.font='400 '+max(12,size*.84)+'px '+metadata
        return ctx.measureText(e.value.textContent).width+name+size*.76+2*clamp(w*.012,6,14)>W*.47
     })
     footer.classList.toggle('stack',stack)
     let fontSize=clamp(min(f*.58,w*.125),27,116)
     if(stack)fontSize=min(fontSize,max(23,f*(wrap?.40:.45)))
     for(const entry of entries){
        ctx.font='550 '+fontSize+'px '+o.font
        const width=ctx.measureText(entry.amount.textContent).width
        if(width>W*.465)fontSize*=W*.465/width
     }
     for(const entry of entries)entry.amount.style.fontSize=fontSize+'px'
     const key=[w,h,selected].join('-')
     if(signature!==key){signature=key;ensureVisible()}
     return {x:pad,y:start,W,H:end-start}
    }
    return (w,h)=>{
     ctx.fillStyle=paper;ctx.fillRect(0,0,w,h)
     const {x,y,W,H}=layout(w,h)
     if(!empty.hidden||W<=0||H<=0||raster&&!available()&&!raster.complete)return
     const art=artwork()
     const aspect=art.W/art.H
     const {cols,rows,dx,dy}=arrange(W,H,aspect)
     const width=min(dx,dy*aspect)*(1-o.gap)
     const height=width/aspect
     const progress=o.entry&&!reduced?clamp((wall-start)/o.entry):1
     if(progress<1)animate()
     ctx.imageSmoothingEnabled=true
     ctx.imageSmoothingQuality='high'
     const low=min(from,to),high=max(from,to)
     for(let i=0;i<N;i++){
        const col=mod(i,cols),row=floor(i/cols)
        const image=i+1<=to?buffers[0]:i>=to?buffers[1]:art.fractional(to-i)
        const wave=clamp((progress*1.52-.52*i/N))
        const offset=i<high&&i+1>low?-sin(PI*wave)*min(.093*height,6):0
        const X=x+dx*(col+.5),Y=y+dy*(row+.5)+offset
        ctx.drawImage(image,X-width/2,Y-height/2,width,height)
     }
    }
  }
}
