// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "items": [
    {
      "name": "Poppy",
      "src": "media/transit/poppy.webp",
      "alt": "An orange poppy against dark green foliage.",
      "label": "",
      "focalX": 0.46,
      "focalY": 0.48,
      "zoom": 1,
      "threshold": 0.32,
      "traceMode": "auto",
      "trace": "",
      "maskImage": ""
    },
    {
      "name": "Night bloom",
      "src": "media/scenes/cereus.webp",
      "alt": "Long white petals surrounding a night-blooming cereus.",
      "label": "",
      "focalX": 0.599,
      "focalY": 0.525,
      "zoom": 1,
      "threshold": 0.294,
      "traceMode": "auto",
      "trace": "",
      "maskImage": ""
    },
    {
      "name": "Magnolia",
      "src": "media/scenes/magnolia.webp",
      "alt": "An ivory magnolia surrounded by glossy leaves.",
      "label": "",
      "focalX": 0.48,
      "focalY": 0.55,
      "zoom": 1.8,
      "threshold": 0.365,
      "traceMode": "auto",
      "trace": "",
      "maskImage": ""
    },
    {
      "name": "Petal study",
      "src": "media/scenes/petal.webp",
      "alt": "A white trumpet-shaped flower on a black ground.",
      "label": "",
      "focalX": 0.5,
      "focalY": 0.51,
      "zoom": 1,
      "threshold": 0.42,
      "traceMode": "auto",
      "trace": "",
      "maskImage": ""
    }
  ],
  "label": "Flower studies",
  "font": "\"Inter Tight\", Arial, sans-serif",
  "captionFont": "\"IBM Plex Mono\", monospace",
  "first": 1,
  "wrap": true,
  "swipe": 0.52,
  "duration": 0.52,
  "traceDuration": 0.98,
  "paper": "#11150f",
  "ink": "#f7f5eb",
  "accent": "#eaff99",
  "view": 0.69,
  "stroke": 2.1,
  "gutter": 5,
  "preview": 0.69,
  "safeArea": 0.042,
  "mono": false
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

export function mount(root, options = {}) {
  const doc=root.ownerDocument, win=doc.defaultView
  const o={...defaults,...options}
  const limits={"first":[1,45,1],"swipe":[0.16,0.85,0.01],"duration":[0,1.5,0.02],"traceDuration":[0,3,0.01],"view":[0.44,1,0.01],"stroke":[0.6,6,0.1],"gutter":[0,35,1],"preview":[0.1,1,0.01],"safeArea":[0.01,0.2,0.001]}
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
  const host=element('div',root,'view-contour-gallery')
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
    const num=(v,d=.5)=>Number.isFinite(Number(v))?Number(v):d
    const word=(v,d='')=>typeof v==='string'&&v.trim()||d
    const order=(n)=>String(n).padStart(2,'0')
    const cache=new Map()
    function load(src){
     if(!word(src))return null
     if(cache.has(src))return cache.get(src)
     const img=element('img')
     if(/^https?:\/\//i.test(src))img.crossOrigin='anonymous'
     img.decoding='async'
     on(img,'load',ready)
     on(img,'error',ready)
     img.src=src
     cache.set(src,img)
     return img
    }
    dispose(()=>{for(const image of cache.values())image.removeAttribute('src');cache.clear()})
    const source=values('items',45,1).filter(d=>word(d?.src)).map((d,i)=>({...d,name:word(d.name,order(i+1)),art:load(d.src),maskArt:load(d.maskImage)}))
    let items=source.slice(),N=items.length,active=clamp(o.first-1,0,max(0,N-1))
    let position=active,from=active,target=active,elapsed=0,span=0,drag=null,targets=[],inkTime=1
    const offset=(i)=>o.wrap&&N?mod(i-position+N/2,N)-N/2:i-position
    const normal=n=>o.wrap&&N?mod(n,N):clamp(n,0,max(0,N-1))
    const toolbar=element('div',host,'controls')
    const caption=element('div',toolbar,'caption')
    const number=element('span',caption,'number')
    const title=element('span',caption,'name')
    const marks=element('div',toolbar,'marks')
    const arrows=element('div',toolbar,'actions')
    const prev=element('button',arrows,'previous'),next=element('button',arrows,'next')
    for(const [button,sign,label] of [[prev,-1,'Previous'],[next,1,'Next']]){
     button.type='button'
     button.setAttribute('aria-label',label)
     // A browser can omit the synthetic click immediately after a swipe.
     let tap=null,lastTap=-Infinity
     on(button,'pointerdown',e=>{
        tap=e.isPrimary&&e.pointerType==='touch'?{id:e.pointerId,x:e.clientX,y:e.clientY}:null
        if(!tap)lastTap=-Infinity
     })
     on(button,'pointercancel',()=>{tap=null})
     on(button,'pointerup',e=>{
        const start=tap
        tap=null
        if(!start||start.id!==e.pointerId||hypot(e.clientX-start.x,e.clientY-start.y)>10)return
        const box=button.getBoundingClientRect()
        if(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom)return
        lastTap=e.timeStamp
        step(sign)
     })
     on(button,'click',e=>{
        if(!e.detail||abs(e.timeStamp-lastTap)>650)step(sign)
     })
    }
    const tabs=new Map()
    for(const item of source){
     const button=element('button',marks,'mark')
     button.type='button'
     button.title=item.name
     button.setAttribute('aria-label',item.name)
     tabs.set(item,button)
     makeMark(button,item)
     on(button,'click',()=>item===items[active]?activate():select(items.indexOf(item)))
    }
    host.setAttribute('role','region')
    host.setAttribute('aria-roledescription','carousel')
    host.setAttribute('aria-label',word(o.label,defaults.label))
    caption.setAttribute('aria-live','polite')
    caption.setAttribute('aria-atomic','true')
    marks.setAttribute('role','group')
    marks.setAttribute('aria-label',word(o.label,defaults.label))
    host.style.backgroundColor=o.paper
    host.style.color=o.ink
    canvas.style.touchAction='pan-y pinch-zoom'
    toolbar.style.fontFamily=word(o.font,defaults.font)
    number.style.fontFamily=word(o.captionFont,o.font)
    function announce(){
     const item=items[active]
     description(item?word(item.alt,item.name):word(o.label,defaults.label))
     toolbar.hidden=!N
     title.textContent=item?.name||''
     title.title=title.textContent
     canvas.setAttribute('aria-keyshortcuts','Enter Space')
     number.textContent=number.title=word(item?.label,order(active+1)+(N>1?' / '+order(N):''))
     arrows.hidden=marks.hidden=N<2
     for(const [d,button] of tabs){
       const current=d===item
       if(current)button.setAttribute('aria-current','true')
       else button.removeAttribute('aria-current')
       button.tabIndex=current?0:-1
     }
     prev.setAttribute('aria-disabled',String(!o.wrap&&active===0))
     next.setAttribute('aria-disabled',String(!o.wrap&&active===N-1))
     if(marks.contains(doc.activeElement))tabs.get(item)?.focus({preventScroll:true})
    }
    function ready(){
     const before=items[active]
     const valid=source.filter(s=>!s.art.complete||!!s.art.naturalWidth)
     if(valid.length!==N){
       items=valid;N=valid.length
       for(const [d,button]of tabs)if(!valid.includes(d))button.remove()
       active=valid.includes(before)?valid.indexOf(before):clamp(active,0,max(0,N-1))
       position=from=target=active;drag=null;span=0;inkTime=1
       announce()
     }
     if([...cache.values()].every(im=>im.complete))canvas.removeAttribute('aria-busy')
     request()
    }
    canvas.setAttribute('aria-busy','true')
    announce()
    ready()
    function select(n,absolute=false){
     if(!N)return
     const old=active
     active=normal(round(n))
     from=position
     target=!o.wrap||N===2?active:absolute?round(n):position+offset(active)
     elapsed=0
     span=reduced?0:o.duration*min(1.6,sqrt(abs(target-from)))
     if(!span)position=target=active
     if(old!==active){
       inkTime=reduced?1:0
       announce()
       host.dispatchEvent(new win.CustomEvent('slidechange',{bubbles:true,detail:{index:active,name:items[active].name}}))
     }
     request()
    }
    function step(n){
     if(N>1)select(target+n,true)
    }
    function tick(dt){
     if(reduced){position=target=active;span=0;inkTime=1}
     else if(span){
       elapsed+=dt
       const u=clamp(elapsed/span)
       position=lerp(from,target,u*u*(3-2*u))
       if(u===1){position=target=active;span=0}
       else animate()
     }
     targets=[]
    }
    function itemAt(x,y){
     for(let i=targets.length-1;i>=0;i--){
       const [id,l,t,W,H]=targets[i]
       if(x>=l&&x<=l+W&&y>=t&&y<=t+H)return id
     }
     return -1
    }
    on(host,'keydown',e=>{
     if(e.ctrlKey||e.altKey||e.metaKey||!N)return
     if((e.key==='Enter'||e.key===' ')&&e.target===canvas)activate()
     else if(e.key==='Home')select(0)
     else if(e.key==='End')select(N-1)
     else if(e.key==='ArrowRight'||e.key==='ArrowDown')step(1)
     else if(e.key==='ArrowLeft'||e.key==='ArrowUp')step(-1)
     else return
     e.preventDefault()
    })
    on(canvas,'pointerdown',e=>{
     if(!e.isPrimary||e.button!==0||drag||!N)return
     const [x,y]=point(e)
     drag={id:e.pointerId,x,y,pos:position,at:round(target),moved:false,hit:itemAt(x,y)}
     canvas.setPointerCapture(e.pointerId)
    })
    on(canvas,'pointermove',e=>{
     const [x,y]=point(e)
     if(!drag||drag.id!==e.pointerId){
       const hit=itemAt(x,y)
       if(e.pointerType!=='touch')canvas.style.cursor=hit>=0?'pointer':N>1?'grab':'auto'
       return
     }
     const dx=drag.x-x
     if(N<2||!drag.moved&&(abs(dx)<6||abs(dx)<abs(y-drag.y)))return
     drag.moved=true
     canvas.style.cursor='grabbing'
     if(reduced)return
     const v=drag.pos+clamp(dx/max(110,w*o.swipe),-1,1)
     position=o.wrap&&N!==2?v:clamp(v,0,N-1)
     span=0;request()
    })
    function release(e,cancel){
     if(!drag||e.pointerId!==drag.id)return
     const g=drag
     drag=null
     canvas.style.cursor=N>1?'grab':'auto'
     if(canvas.hasPointerCapture(e.pointerId))canvas.releasePointerCapture(e.pointerId)
     const [x,y]=point(e),dx=g.x-x
     if(g.moved){
       const jump=!cancel&&abs(dx)>min(68,w*.105)?Math.sign(dx):0
       select(g.at+jump,true)
     }else if(!cancel&&hypot(dx,y-g.y)<10&&g.hit>=0){
       canvas.focus({preventScroll:true})
       if(g.hit!==active)select(g.hit)
       else activate()
     }
    }
    on(canvas,'pointerup',e=>release(e,false))
    on(canvas,'pointercancel',e=>release(e,true))
    on(canvas,'lostpointercapture',e=>release(e,true))
    

    // Read at a bounded resolution. Every path afterwards lives in uncropped source space.
    function sample(pic){
     if(!pic?.naturalWidth)return null
     const tile=element('canvas')
     const scale=min(1,326/max(pic.naturalWidth,pic.naturalHeight))
     const W=tile.width=max(6,round(pic.naturalWidth*scale)),H=tile.height=max(6,round(pic.naturalHeight*scale))
     try{
       const g=tile.getContext('2d',{willReadFrequently:true})
       g.imageSmoothingQuality='high';g.drawImage(pic,0,0,W,H)
       return {W,H,p:g.getImageData(0,0,W,H).data}
     }catch{return null}
     finally{tile.width=tile.height=1}
    }
    function manual(trace){
     const pairs=Array.isArray(trace)?trace:String(trace||'').trim().split(/\s+/).slice(0,4096).map(v=>v.split(','))
     return pairs.slice(0,4096).flatMap(v=>{
        const a=Number(v?.x??v?.[0]),b=Number(v?.y??v?.[1])
        return Number.isFinite(a)&&Number.isFinite(b)?[[clamp(a),clamp(b)]]:[]
     })
    }
    function smoothLine(points,loop,repeat){
     let line=points
     for(let k=0;k<repeat;k++){
       line=line.map(([x,y],i)=>{
         if(!loop&&(i===0||i===line.length-1))return [x,y]
         const a=line[mod(i-1,line.length)],b=line[(i+1)%line.length]
         return [(a[0]+x*2+b[0])*.25,(a[1]+y*2+b[1])*.25]
       })
     }
     if(loop&&line.length)line.push(line[0])
     return line
    }
    // Locate one continuous edge across a textured photo. A distance penalty allows steep steps.
    function ridge({p,W,H},focus){
     const link=new Int16Array(W*H),last=new Float32Array(H),source=new Int16Array(H)
     const cost=78
     const diff=(a,b)=>abs(p[a]-p[b])+abs(p[a+1]-p[b+1])+abs(p[a+2]-p[b+2])
     const detail=new Float32Array(W*(H+1))
     for(let t=0;t<W*H;t++)detail[t+W]=detail[t]+(t<W?0:max(0,diff(4*(t-W),4*t)-18))
     for(let x=0;x<W;x++){
       if(x){
          for(let y=1;y<H-1;y++){
            source[y]=y
            if(y>1&&last[y-1]-cost>last[y]){last[y]=last[y-1]-cost;source[y]=source[y-1]}
          }
          for(let y=H-3;y>0;y--)if(last[y+1]-cost>last[y]){last[y]=last[y+1]-cost;source[y]=source[y+1]}
       }
       let variation=0
       for(let y=1;y<H-1;y++){
         const here=4*(y*W+x)
         const a=diff(here-4*W,here+4*W)
         const b=diff(4*(max(0,y-3)*W+x),4*(min(H-1,y+3)*W+x))
         let extra=0
         for(let j=max(0,x-2);j<=min(W-1,x+2);j++){
            const ground=detail[min(H,y+7)*W+j]-detail[(y+1)*W+j]
            const sky=detail[y*W+j]-detail[max(0,y-6)*W+j]
            extra+=min(480,ground)-min(480,sky)
         }
         last[y]+=a+.55*b+extra*.153-255*abs(y/H-focus)-min(590,variation*.32)
         if(y>=4)variation+=diff(here-12*W,here-16*W)
         link[y*W+x]=source[y]
       }
     }
     let at=1
     for(let y=2;y<H-1;y++)if(last[y]>last[at])at=y
     const points=[]
     for(let x=W-1;x>=0;x--){
       points.push([x/(W-1),(at+.5)/H])
       at=link[at*W+x]
     }
     return smoothLine(points.reverse(),false,2)
    }
    function contour({W,H,p},v,mask){
     const count=W*H,G=W+2
     const bits=new Uint8Array((H+2)*G)
     const threshold=clamp(num(v.threshold,.42),.02,.98)
     let transparent=0
     for(let i=3;i<p.length;i+=4)transparent+=Number(p[i]<96)
     const alpha=transparent>count*.012
     const palette=[]
     if(!alpha&&!mask){
       // Border clusters describe the backdrop. A contrast threshold rejects its minor texture.
       const add=i=>{
         const x=p[i],y=p[i+1],z=p[i+2]
         for(const c of palette){
           if(abs(c[0]-x)+abs(c[1]-y)+abs(c[2]-z)<75){
              c[3]++
              c[0]+=(x-c[0])/c[3];c[1]+=(y-c[1])/c[3];c[2]+=(z-c[2])/c[3]
              return
           }
         }
         palette.push([x,y,z,1])
       }
       for(let x=0;x<W;x+=2){add(x*4);add(((H-1)*W+x)*4)}
       for(let y=0;y<H;y+=2){add(y*W*4);add((y*W+W-1)*4)}
       palette.sort((a,b)=>b[3]-a[3])
       palette.length=max(1,min(7,palette.filter(c=>c[3]>=max(.03*(W+H),.17*palette[0][3])).length))
     }
     for(let y=0,i=0;y<H;y++)for(let x=0;x<W;x++,i+=4){
       let on
       if(alpha)on=p[i+3]>=threshold*255
       else if(mask)on=.3*p[i]+.59*p[i+1]+.11*p[i+2]>=255*threshold
       else{
         let best=1e6
         for(const c of palette){
           best=min(best,(p[i]-c[0])**2+(p[i+1]-c[1])**2+(p[i+2]-c[2])**2)
         }
         on=best>(threshold*220)**2
       }
       if(on)bits[(y+1)*G+x+1]=1
     }
     // Select one connected subject rather than outlining highlights and unrelated specks.
     const ids=new Int32Array(bits.length),queue=new Int32Array(count),dirs=[-1,1,-G,G]
     let label=0,pick=0,score=0,area=0,border=0,start=0
     for(let i=G+1;i<bits.length-G;i++){
        if(!bits[i]||ids[i])continue
        let size=1,used=0,totalX=0,totalY=0,touch=0
        queue[0]=i;ids[i]=++label
        while(used<size){
          const k=queue[used++],x=k%G,y=floor(k/G)
          totalX+=x;totalY+=y
          if(x===1||x===W||y===1||y===H)touch++
          for(const d of dirs)if(bits[k+d]&&!ids[k+d]){ids[k+d]=label;queue[size++]=k+d}
        }
        const distance=hypot(totalX/size/W-num(v.focalX),totalY/size/H-num(v.focalY))
        const quality=size/(1+distance*distance*9+touch*6/(W+H))
        if(quality>score){pick=label;score=quality;area=size/count;border=touch/(W+H);start=i}
     }
     if(!pick||area<.001)return []
     if(!alpha&&!mask&&v.traceMode!=='silhouette'&&(area<.027||area>.8||border>.065))return []
     // Clockwise boundary walk with the selected pixels on the right. Holes stay unmarked.
     const points=[],moves=[1,G,-1,-G]
     let k=start,dir=0
     do{
        const x=(k%G-1)/W,y=(floor(k/G)-1)/H
        points.push([x,y])
        const cells=[k,k-1,k-G-1,k-G]
        let next=-1
        for(const turn of [1,0,3,2]){
          const d=(dir+turn)%4
          if(ids[cells[d]]===pick&&ids[cells[(d+3)%4]]!==pick){next=d;break}
        }
        if(next<0||points.length>count*2)return []
        dir=next;k+=moves[dir]
     }while(k!==start)
     if(!alpha&&!mask&&v.traceMode!=='silhouette'){
       if(points.length>17*sqrt(area*count))return []
       // A soft patch of sky can be unlike the border without having a distinct edge.
       let hits=0,probes=0
       for(let j=0;j<points.length;j+=max(1,floor(points.length/192))){
         const x=round(points[j][0]*W),y=round(points[j][1]*H)
         let strongest=0
         for(let c=0;c<3;c++){
           let dark=255,bright=0
           for(let row=max(0,y-2);row<min(y+2,H);row++)for(let col=max(0,x-2);col<min(x+2,W);col++){
             const v=p[(row*W+col)*4+c];dark=min(dark,v);bright=max(bright,v)
           }
           strongest=max(strongest,bright-dark)
         }
         probes++;if(strongest>41)hits++
       }
       if(hits<probes*.57)return []
     }
     return smoothLine(points,true,7)
    }
    function prepare(item){
     if(!item.art.naturalWidth||item.maskArt&&!item.maskArt.complete)return null
     if(item.geometry)return item.geometry
     let pts=manual(item.trace)
     if(pts.length<2){
       const mask=item.maskArt?.naturalWidth&&sample(item.maskArt)
       if(mask)pts=contour(mask,item,true)
       if(pts.length<2){
         const raster=sample(item.art)
         if(raster){
           if(item.traceMode!=='ridge')pts=contour(raster,item,false)
           if(pts.length<2)pts=ridge(raster,clamp(num(item.focalY,.4)))
         }
       }
     }
     const iw=item.art.naturalWidth,ih=item.art.naturalHeight
     let x0=1,y0=1,x1=0,y1=0,length=0
     const lengths=[0]
     for(let j=0;j<pts.length;j++){
        const [x,y]=pts[j]
        x0=min(x0,x);y0=min(y0,y);x1=max(x1,x);y1=max(y1,y)
        if(j){
           const a=pts[j-1]
           length+=hypot((x-a[0])*iw,(y-a[1])*ih)
           lengths.push(length)
        }
     }
     if(!length){x0=y0=x1=y1=.5}
     item.geometry={iw,ih,pts,x0,y0,x1,y1,lengths,length}
     drawMark(item)
     return item.geometry
    }

    function makeMark(button,item){
     item.icon=element('canvas',button)
     item.icon.width=138;item.icon.height=84
     item.icon.setAttribute('aria-hidden','true')
    }
    function drawMark(item){
     const {pts,x0,y0,x1,y1,iw,ih,length}=item.geometry
     const canvas=item.icon,g=canvas.getContext('2d')
     if(!length){canvas.hidden=true;return}
     const s=min(118/max(.01,(x1-x0)*iw),64/max(.01,(y1-y0)*ih))
     g.lineCap='round';g.lineJoin='round';g.strokeStyle=o.ink;g.lineWidth=3.25
     g.beginPath()
     for(const [x,y]of pts)g.lineTo(69+(x-(x0+x1)/2)*s*iw,42+(y-(y0+y1)/2)*s*ih)
     g.stroke()
    }
    function activate(){inkTime=reduced?1:0;request()}
    // Keep the entire stroke in bounds. Reduce the size of the image panel if a crop alone cannot do it.
    function layout(item,maxW,maxH){
     const geo=prepare(item)
     if(!geo)return {W:maxW,H:maxH}
     const {iw,ih,x0,y0,x1,y1}=geo
     const pad=min(min(maxW,maxH)*.28,max(o.stroke/2+2,min(maxW,maxH)*o.safeArea))
     const s=min(max(maxW/iw,maxH/ih)*clamp(num(item.zoom,1),1,4),
          (maxW-2*pad)/max(.001,iw*(x1-x0)),(maxH-2*pad)/max(.001,ih*(y1-y0)))
     const A=iw*s,B=ih*s
     function fit(size,limit,a,b,focus){
       const unavoidLeft=max(0,pad-size*a),unavoidRight=max(0,pad-size*(1-b))
       const room=min(limit,size+unavoidLeft+unavoidRight)
       const left=pad-size*a,right=room-pad-size*b
       const preferred=room*.5-clamp(focus)*size
       const off=clamp(clamp(preferred,min(0,room-size),max(0,room-size)),left,max(left,right))
       return [room,off]
     }
     const [W,x]=fit(A,maxW,x0,x1,num(item.focalX))
     const [H,y]=fit(B,maxH,y0,y1,num(item.focalY))
     return {geo,W,H,A,B,x,y}
    }
    function outline(geo,x,y,A,B,t){
     if(!geo.length||t<=0)return
     const {pts,length,lengths}=geo,stop=length*t
     ctx.beginPath();ctx.moveTo(x+A*pts[0][0],y+B*pts[0][1])
     for(let i=1;i<pts.length;i++){
        const a=pts[i-1],b=pts[i]
        if(lengths[i]>stop){
          const f=clamp((stop-lengths[i-1])/max(.001,lengths[i]-lengths[i-1]))
          ctx.lineTo(x+A*lerp(a[0],b[0],f),y+B*lerp(a[1],b[1],f));break
        }
        ctx.lineTo(x+A*b[0],y+B*b[1])
     }
     ctx.lineJoin=ctx.lineCap='round'
     ctx.strokeStyle=o.accent;ctx.lineWidth=o.stroke
     ctx.shadowColor='rgba(0,0,0,.5)';ctx.shadowBlur=ratio*1.6
     ctx.stroke()
    }
    function renderPanel(index,box,cx,cy,opacity,drawLine,portrait,band){
     let {W,H,A,B,x,y,geo}=box
     if(!geo||cx+W/2<0||cx-W/2>w||cy+H/2<0||cy-H/2>band)return
     const item=items[index]
     const reveal=smooth(.15,.98,abs(offset(index)))
     if(reveal){
       const fullW=portrait?w:W,fullH=portrait?H:band
       const l=max(0,fullW/2-cx),r=min(fullW,w+fullW/2-cx)
       const t=max(0,fullH/2-cy),base=min(fullH,band+fullH/2-cy)
       const z=max((r-l)/geo.iw,(base-t)/geo.ih),a=geo.iw*z,b=geo.ih*z
       x=lerp(x,clamp((l+r)/2-a*num(item.focalX),r-a,l),reveal)
       y=lerp(y,clamp((t+base)/2-b*num(item.focalY),base-b,t),reveal)
       A=lerp(A,a,reveal);B=lerp(B,b,reveal)
       W=lerp(W,fullW,reveal);H=lerp(H,fullH,reveal)
     }
     const left=cx-W/2,top=cy-H/2
     ctx.save();ctx.translate(left,top);ctx.beginPath();ctx.rect(0,0,W,H);ctx.clip()
     ctx.globalAlpha=opacity
     if(o.mono)ctx.filter='grayscale(1)'
     ctx.drawImage(item.art,x,y,A,B)
     ctx.filter='none'
     if(drawLine)outline(geo,x,y,A,B,smooth(.05,1,inkTime))
     ctx.restore();targets.push([index,left,top,W,H])
    }
    return (W,H,t,dt)=>{
     tick(dt)
     ctx.fillStyle=o.paper;ctx.fillRect(0,0,W,H)
     if(!N)return
     if(reduced||!o.traceDuration)inkTime=1
     if(inkTime<1&&!drag){
        if(abs(position-target)<.7)inkTime=clamp(inkTime+dt/o.traceDuration)
        animate()
     }
     // Keep short shape indexes operable on phones. Taller rails use the
     // existing arrow/keyboard fallback if the host cannot hold real touch targets.
     const inline=N>1&&W>=N*67+460
     const stacked=N>1&&!inline&&H>=304&&W>=N*47+18
     const foot=stacked?clamp(H*.23,104,121):clamp(H*.145,56,94)
     toolbar.classList.toggle('stacked',stacked)
     toolbar.style.height=foot+'px'
     const band=max(1,H-foot)
     const portrait=N>1&&band>1.17*W
     const area=W*(N===1||portrait?1:lerp(max(.89,o.view),o.view,smooth(420,930,W)))
     const geometry=items.map(d=>layout(d,area,portrait?band*.73:band))
     const panel=j=>geometry[normal(j)]
     const extent=j=>portrait?panel(j).H:panel(j).W
     const advance=j=>(extent(j)+extent(j+1))/2+o.gutter
     const base=floor(position),phase=position-base
     const length=portrait?band:W,endless=o.wrap&&N>2
     // In a finite row give the available space to the only neighboring project.
     function anchor(i){
       if(endless||N===1)return length/2
       const margin=max(0,(length-extent(i))*.5)
       return length/2+(i===0?-1:i===N-1?1:0)*margin*.84
     }
     const mid=lerp(anchor(base),anchor(base+1),phase)-phase*advance(base)
     const localInk=index=>index===active&&abs(offset(index))<.8
     function paint(i,center){
       const index=normal(i),focus=1-clamp(abs(i-position))
       renderPanel(index,panel(i),portrait?W/2:center,portrait?center:band/2,lerp(o.preview,1,focus),localInk(index),portrait,band)
     }
     ctx.save();ctx.beginPath();ctx.rect(0,0,W,band);ctx.clip()
     paint(base,mid)
     let right=mid,left=mid
     for(let j=1;j<N;j++){
        const i=base+j
        if(!endless&&i>=N)break
        right+=advance(i-1)
        if(right-extent(i)/2>length)break
        paint(i,right)
     }
     for(let j=1;j<N;j++){
        const i=base-j
        if(!endless&&i<0)break
        left-=advance(i)
        if(left+extent(i)/2<0)break
        paint(i,left)
     }
     ctx.restore()
     const showMarks=inline||stacked
     toolbar.style.setProperty('--rail-width',(N*67)+'px')
     if(marks.hidden===showMarks)marks.hidden=!showMarks
     if(canvas.tabIndex!==(showMarks?-1:0))canvas.tabIndex=showMarks?-1:0
    }
  }
}
