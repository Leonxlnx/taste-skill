// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "headline": "Night Shift",
  "font": "\"Space Grotesk\", Arial, sans-serif",
  "weight": 690,
  "tracking": -0.052,
  "wrap": "Auto",
  "textScale": 0.9,
  "leading": 0.12,
  "position": "Inside",
  "image": "media/pixelart/moon.png",
  "markStyle": "Tint",
  "markSize": 0.92,
  "markInk": "#d9ff69",
  "markLabel": "Brand mark",
  "ink": "#f8f6ec",
  "paper": "#11121e",
  "colors": [
    "#d4fb63",
    "#8784ff",
    "#a2a3ff",
    "#ceff72"
  ],
  "pitch": 34,
  "tail": 30,
  "gap": 1,
  "gridOpacity": 0.076,
  "branches": 0.42,
  "clearance": 0.83,
  "centerX": 0.5,
  "centerY": 0.5,
  "seed": 712,
  "phase": 0.23,
  "strength": 1.08,
  "speed": 0.7,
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
export function mount(root, options = {}) {
  const doc=root.ownerDocument, win=doc.defaultView
  const o={...defaults,...options}
  const limits={"strength":[0.08,1.7,0.01],"speed":[0,4,0.05],"seed":[0,4294967295,1],"weight":[100,1000,1],"tracking":[-0.12,0.2,0.001],"textScale":[0.34,1.12,0.005],"leading":[0,0.4,0.001],"markSize":[0.25,1.85,0.005],"pitch":[13,68,1],"tail":[5,90,1],"gap":[0,8,0.25],"gridOpacity":[0,0.4,0.001],"branches":[0,1,0.01],"clearance":[0.18,2,0.005],"centerX":[0.1,0.9,0.005],"centerY":[0.15,0.85,0.005],"phase":[0,1,0.005]}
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
  const host=element('div',root,'view-pixel-trail-headline')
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
    const title=String(o.headline||'').trim().replace(/\s+/g,' ')
    const ramp=colors(o,defaults),font=o.weight+' 200px '+o.font
    const art=o.position==='None'?null:element('img')
    const motion=o.interactive?element('button',host,'motion'):null
    const message=element('span',host,'message')
    message.setAttribute('role','status')
    host.style.backgroundColor=o.paper
    host.style.color=o.ink
    if(title){
     const heading=element('h2',host,'words')
     heading.textContent=title
     host.insertBefore(heading,canvas)
    }else if(art)description(o.markLabel)
    const configured=o.speed
    let mark=null,still=null,cache=null,tracks=null,probe=null,paused=false,steps=0
    const invalidate=()=>{if(alive){cache=null;request()}}
    if(title&&doc.fonts){
     try{if(!doc.fonts.check(font,title))doc.fonts.load(font,title).then(invalidate,()=>{})}catch{}
    }
    function release(c){if(c)c.width=c.height=1}
    if(art){
     art.crossOrigin='anonymous';art.decoding='async'
     const fail=()=>{
       if(!alive)return
       host.removeAttribute('aria-busy')
       message.textContent='Mark unavailable'
       invalidate()
     }
     on(art,'error',fail)
     on(art,'load',()=>{
       if(!alive)return
       try{
         // Fit the painted area of a transparent logo, keeping its original holes.
         const ratio=min(1,1400/max(art.naturalWidth,art.naturalHeight))
         const src=element('canvas'),sw=src.width=max(1,round(art.naturalWidth*ratio)),sh=src.height=max(1,round(art.naturalHeight*ratio))
         const g=src.getContext('2d',{willReadFrequently:true})
         g.drawImage(art,0,0,sw,sh)
         const pixels=g.getImageData(0,0,sw,sh),d=pixels.data
         const tint=rgb(o.markInk)
         let left=sw,top=sh,right=-1,bottom=-1
         for(let y=0;y<sh;y++)for(let x=0;x<sw;x++){
           const i=(x+y*sw)*4
           if(o.markStyle==='Light'||o.markStyle==='Dark'){
             const lum=(.2126*d[i]+.7152*d[i+1]+.0722*d[i+2])/255
             d[i+3]*=o.markStyle==='Dark'?1-lum:lum
           }
           if(o.markStyle!=='Original')for(let k=0;k<3;k++)d[i+k]=tint[k]
           if(d[i+3]>8){left=min(left,x);top=min(top,y);right=max(right,x);bottom=max(bottom,y)}
         }
         release(src)
         if(left>right){fail();return}
         mark=element('canvas')
         mark.width=right-left+1;mark.height=bottom-top+1
         mark.getContext('2d').putImageData(pixels,-left,-top)
         host.removeAttribute('aria-busy')
         invalidate()
       }catch{fail()}
     })
     if(typeof o.image==='string'&&o.image.trim()){
       host.setAttribute('aria-busy','true');art.src=o.image
     }else fail()
    }
    dispose(()=>{
     if(art)art.removeAttribute('src')
     release(mark);release(still);mark=still=cache=tracks=null
    })
    function sync(prefersStill=query.matches){
     if(!motion)return
     const manual=prefersStill||!configured
     motion.setAttribute('aria-label',manual?'Advance pixel trails':paused?'Resume pixel trails':'Pause pixel trails')
    }
    if(motion){
     motion.type='button'
     sync()
     on(query,'change',event=>{reset();sync(event.matches);request()})
     on(motion,'click',()=>{
       if(reduced||!configured)steps++
       else {paused=!paused;o.speed=paused?0:configured}
       sync();request()
     })
     on(motion,'pointermove',ev=>{
       if(ev.pointerType==='touch'||!cache||reduced||paused)return
       const [x,y]=point(ev),gx=floor(x/cache.cell),gy=floor((y-cache.oy)/cache.cell)
       if(probe?.x===gx&&probe?.y===gy)return
       probe={x:gx,y:gy};tracks=null;request()
     })
     function reset(){
       if(probe){probe=null;tracks=null;request()}
     }
     on(motion,'pointerleave',()=>{if(!paused)reset()})
     on(motion,'pointercancel',reset)
     on(motion,'keydown',ev=>{
       if(ev.key!=='Escape')return
       reset();steps=0;paused=false;o.speed=configured;sync();request()
     })
    }

    // Measure groups of glyphs at one size. The same metrics place the baseline
    // and define the area that the tracks must avoid.
    function compose(g,availableWidth,availableHeight){
     g.font=font;g.letterSpacing=o.tracking*200+'px';g.textBaseline='alphabetic'
     const words=title?title.split(' '):[]
     const pos=o.position==='Before'?0:o.position==='After'?words.length:ceil(words.length*.5)
     const memo=new Map()
     const row=(start,end)=>{
       const key=start+'/'+end
       if(memo.has(key))return memo.get(key)
       const parts=[]
       let width=0,top=0,bottom=0
       function add(item){
         if(parts.length)width+=26
         item.x=width
         parts.push(item);width+=item.w
         top=min(top,item.top);bottom=max(bottom,item.bottom)
       }
       function ink(i,j){
         const str=words.slice(i,j).join(' ')
         if(!str)return
         const m=g.measureText(str)
         add({str,w:m.actualBoundingBoxLeft+m.actualBoundingBoxRight,left:m.actualBoundingBoxLeft,top:-m.actualBoundingBoxAscent,bottom:m.actualBoundingBoxDescent})
       }
       if(mark&&(pos>start&&pos<=end||start===0&&pos===0)){
         ink(start,pos)
         const r=o.markSize*min(151/mark.height,285/mark.width)
         add({w:mark.width*r,top:-72-mark.height*r/2,bottom:-72+mark.height*r/2})
         ink(pos,end)
       }else ink(start,end)
       const out={width,top,height:bottom-top,parts}
       memo.set(key,out);return out
     }
     const n=words.length
     const choices=o.wrap==='Single'?[1]:o.wrap==='Stacked'&&n>1?[min(2,n)]:range(max(1,min(4,n)),i=>i+1)
     let best=null
     for(const count of choices){
       const lines=[]
       let begin=0
       for(let j=0;j<count-1;j++){
         const target=row(begin,n).width/(count-j)
         let a=begin+1,b=n-(count-j-1)
         while(a<b){
           const mid=floor((a+b)/2)
           if(row(begin,mid).width>=target)b=mid;else a=mid+1
         }
         if(a>begin+1&&abs(row(begin,a-1).width-target)<abs(row(begin,a).width-target))a--
         lines.push(row(begin,a));begin=a
       }
       lines.push(row(begin,n))
       const width=max(1,...lines.map(x=>x.width))
       const height=max(1,lines.reduce((s,x)=>s+x.height,0)+(count-1)*200*o.leading)
       const k=min(availableWidth/width,availableHeight/height)
       const fitness=k/(1+.18*(count-1))
       if(!best||fitness>best.fitness)best={lines,k,fitness,width:width*k,height:height*k}
     }
     return best
    }
    function layout(w,h,dpi){
     const pitch=o.pitch*clamp(min(w/1000,h/475)**.67,.43,1.8)
     const cols=clamp(round(w/min(pitch,w/17,h/11)),17,200)
     const cell=w/cols,rows=max(1,floor(h/cell)),oy=(h-rows*cell)*.5
     if(!still)still=element('canvas')
     still.width=canvas.width;still.height=canvas.height
     const g=still.getContext('2d')
     g.setTransform(dpi,0,0,dpi,0,0)
     g.fillStyle=o.paper;g.fillRect(0,0,w,h)
     g.fillStyle=rgba(o.ink,o.gridOpacity)
     const pixel=1/dpi
     for(let x=1;x<cols;x++)g.fillRect(round(x*cell*dpi)/dpi,0,pixel,h)
     for(let y=0;y<=rows;y++)g.fillRect(0,round((oy+y*cell)*dpi)/dpi,w,pixel)
     const block=compose(g,max(1,(w-max(4.4*cell,w*.14))*o.textScale),max(1,min(h*.5,h-5.8*cell)*o.textScale))
     const px=min(2.1*cell,max(0,(w-block.width)/2)),py=min((1.8+o.clearance)*cell,max(0,(h-block.height)/2))
     const cx=clamp(w*o.centerX,px+block.width/2,w-px-block.width/2)
     const cy=clamp(h*o.centerY,py+block.height/2,h-py-block.height/2)
     const boxes=[]
     let y=cy-block.height/2
     g.fillStyle=o.ink;g.imageSmoothingQuality='high'
     for(const line of block.lines){
       const x=cx-line.width*block.k
       const start=(x+cx)/2,base=y-line.top*block.k
       if(line.parts.length)boxes.push({left:start,right:start+line.width*block.k,top:y,bottom:y+line.height*block.k})
       g.save();g.translate(start,base);g.scale(block.k,block.k)
       for(const part of line.parts){
         if(part.str)g.fillText(part.str,part.x+part.left,0)
         else if(mark)g.drawImage(mark,part.x,part.top,part.w,part.bottom-part.top)
       }
       g.restore();y+=(line.height+200*o.leading)*block.k
     }
     const upper=[],lower=[],mid=(cy-oy)/cell
     for(let x=0;x<cols;x++){
       let top=floor(mid)-1,bottom=ceil(mid)
       for(const b of boxes){
         if((x+1)*cell<=b.left-cell*o.clearance||x*cell>=b.right+cell*o.clearance)continue
         top=min(top,floor((b.top-oy)/cell-o.clearance)-1)
         bottom=max(bottom,ceil((b.bottom-oy)/cell+o.clearance))
       }
       upper.push(top);lower.push(bottom)
     }
     return {w,h,dpi,cols,rows,cell,oy,upper,lower,mid}
    }
    // The two routes have independent seeded runs. At a vertical turn, cross
    // in the column that has space for both endpoints.
    function route(grid,side){
     const {cols,rows,upper,lower,mid}=grid
     const rnd=random(o.seed+side*971)
     const limits=side?lower:upper
     const good=(x,y)=>x>=0&&x<cols&&y>=0&&y<rows&&(side?y>=limits[x]:y<=limits[x])
     const follow=probe&&(probe.y>=mid?1:0)===side
     const line=[],path=[],echo=[]
     const sign=side?1:-1
     let level=.24+.36*rnd(),remaining=0
     for(let x=0;x<cols;x++){
       if(remaining--<=0){
         level=clamp(level+(rnd()<.5?-1:1)*(.18+rnd()*.44),.08,.94)
         remaining=1+floor(rnd()*4)
       }
       const edge=side?rows-1:0
       const nearEdge=smooth(cols*.195,.4,min(x,cols-x-1))
       let y=lerp(edge,limits[x],level)
       y=lerp(y,mid+sign*(.7+1.6*rnd()),nearEdge)
       if(follow)y=lerp(y,probe.y,smooth(4.5,.4,abs(probe.x-x)))
       y=side?max(limits[x],round(y)):min(limits[x],round(y))
       line.push(clamp(y,0,rows-1))
     }
     for(let x=0;x<cols;x++){
       const here=line[x],before=line[x-1]
       if(x&&before!==here){
         const dir=Math.sign(here-before)
         const at=good(x,before)?x:x-1
         for(let v=before+(at===x?0:dir);v!==here+(at===x?0:dir);v+=dir)if(good(at,v))path.push({x:at,y:v})
       }
       if(good(x,here))path.push({x,y:here})
     }
     for(let x=0;x<cols;){
       const count=2+floor(rnd()*4)
       if(rnd()<o.branches){
         const delta=rnd()<.5?1:-1
         for(let k=x;k<min(x+count,cols);k++)if(good(k,line[k]+delta))echo.push({x:k,y:line[k]+delta,shade:.19+rnd()*.32})
       }
       x+=count+floor(rnd()*3)
     }
     if(side)path.reverse()
     return {path,echo,side,shade:range(127,()=>rnd()<.16?.12:.34+.66*rnd())}
    }
    function sweep(grid,rail,t){
     const {path,echo,side,shade}=rail,n=path.length
     if(!n)return
     const {cell,oy,dpi}=grid
     const gap=min(cell*.37,o.gap)
     const snap=a=>round(a*dpi)/dpi
     const size=cell-gap
     function tile({x,y},tone,a){
       if(a<=.007)return
       const left=snap(x*cell+gap*.5),top=snap(oy+y*cell+gap*.5)
       ctx.fillStyle=tone;ctx.globalAlpha=clamp(a*o.strength)
       ctx.fillRect(left,top,snap(x*cell+gap*.5+size)-left,snap(oy+y*cell+gap*.5+size)-top)
     }
     const stride=n/2,travel=(o.phase+t*.074+side*.093)*n+steps
     for(const item of echo)tile(item,ramp(side+2),item.shade)
     for(let j=0;j<2;j++){
       const head=travel+j*stride,depth=min(ceil(stride),o.tail)
       const ink=ramp(side+2*j)
       for(let i=depth;i>=0;i--){
         const k=mod(floor(head)-i,n),cell=path[k]
         const f=fract(head),shift=i+f
         const opacity=k=>k<=1?1:shade[mod(k+side*23+j*7,shade.length)]
         const weight=i===0?smooth(0,.37,f):lerp(opacity(i),opacity(i+1),smooth(.14,.92,f))
         const a=pow(clamp(1-shift/(depth+.8)),.49)*weight
         tile(cell,ink,a)
       }
     }
    }
    return(w,h,t,dt,ratio)=>{
     if(!cache||cache.w!==w||cache.h!==h||cache.dpi!==ratio){
       cache=layout(w,h,ratio);tracks=null;probe=null
     }
     if(!tracks)tracks=[route(cache,0),route(cache,1)]
     ctx.drawImage(still,0,0,w,h)
     for(const track of tracks)sweep(cache,track,t)
    }
  }
}
