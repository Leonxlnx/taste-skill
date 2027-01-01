// Standalone surface. Geometry is in CSS pixels, sampling is in device pixels.
const defaults = {
  "image": "media/scenes/shoal.webp",
  "photoFit": "cover",
  "zoom": 1.26,
  "focusX": 0.52,
  "focusY": 0.5,
  "title": "Reef life",
  "font": "\"Inter Tight\", Arial, sans-serif",
  "weight": 655,
  "tracking": -0.036,
  "typeScale": 0.975,
  "layout": "Auto",
  "ink": "#102641",
  "contrast": 4.5,
  "detailX": 0.615,
  "detailY": 0.535,
  "detailSize": 0.4,
  "pitch": 114,
  "gap": 0.054,
  "radius": 0.08,
  "blur": 0.142,
  "scatter": 0.405,
  "paper": "#f1f6f7",
  "lighten": 0.125,
  "fadeSide": "Auto",
  "fade": 0.39,
  "seed": 32,
  "reveal": 0,
  "duration": 1.04,
  "interactive": true,
  "label": "A sea turtle among fish"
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
  const limits={"seed":[0,4294967295,1],"zoom":[1,3,0.005],"focusX":[0,1,0.005],"focusY":[0,1,0.005],"weight":[100,1000,1],"tracking":[-0.12,0.2,0.001],"typeScale":[0.34,1.52,0.005],"contrast":[2,7,0.1],"detailX":[0,1,0.005],"detailY":[0,1,0.005],"detailSize":[0,0.9,0.005],"pitch":[38,220,1],"gap":[0,0.45,0.001],"radius":[0,0.5,0.005],"blur":[0,0.36,0.002],"scatter":[0,1,0.005],"lighten":[0,0.9,0.005],"fade":[0,1,0.005],"reveal":[0,1,0.005],"duration":[0,3,0.01]}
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
  const host=element('div',root,'view-photo-mosaic')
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
    const title=String(o.title||'').trim().replace(/\s+/g,' ')
    const font=o.weight+' 200px '+o.font
    const photo=element('img')
    let view=null,dirty=true,broken=false
    let phase=o.reveal,goal=phase,origin=[o.detailX,o.detailY]
    const mask=element('span',host,'message')
    mask.setAttribute('role','status')
    host.style.backgroundColor=o.paper
    host.style.color=o.ink
    if(title){
     const heading=element('h2',host,'words')
     heading.textContent=title
     host.insertBefore(heading,canvas)
    }
    const control=o.interactive?element('button',host,'reveal'):null
    function sync(){
     if(control)control.setAttribute('aria-pressed',String(goal===1))
    }
    function move(destination,at){
     if(!view||!control)return
     if(phase===0||phase===1){
       origin=at
       delays(view)
     }
     goal=destination
     sync();request()
    }
    if(control){
     control.type='button';control.disabled=true
     control.setAttribute('aria-label','Full photograph · '+o.label)
     control.setAttribute('aria-description','Activate to alternate between the full photograph and the mosaic. Escape restores the mosaic.')
     sync()
     on(control,'click',e=>{
       const [x,y]=e.detail?point(e):[o.detailX*w,o.detailY*h]
       move(goal>.5?0:1,[clamp(x/w),clamp(y/h)])
     })
     on(control,'keydown',e=>{if(e.key==='Escape'){move(0,[o.detailX,o.detailY]);e.preventDefault()}})
    }else description(o.label)
    function invalidate(){if(alive){dirty=true;request()}}
    if(title&&doc.fonts){
     try{if(!doc.fonts.check(font,title))doc.fonts.load(font,title).then(invalidate,()=>{})}catch{}
    }
    function layer(width,height){
     const c=element('canvas');c.width=max(1,round(width));c.height=max(1,round(height))
     return c
    }
    function release(c){if(c)c.width=c.height=1}
    function clear(){
     if(view){release(view.plate);release(view.field);release(view.shield)}
     view=null
    }
    function unavailable(){
     if(!alive)return
     clear();broken=true;mask.textContent='Photo unavailable';host.removeAttribute('aria-busy')
     if(control)control.disabled=true
     request()
    }
    photo.crossOrigin='anonymous';photo.decoding='async'
    on(photo,'load',invalidate);on(photo,'error',unavailable)
    if(typeof o.image==='string'&&o.image.trim()){
     host.setAttribute('aria-busy','true');photo.src=o.image
    }else unavailable()
    dispose(()=>{clear();photo.removeAttribute('src')})

    // Find a light or dark backing that protects the selected ink in every
    // animation frame, including a dark subject crossing a bright sky.
    function luminance(c){
     const v=c.map(b=>b<10.315?b/3294.6:((b/255+.055)/1.055)**2.4)
     return .2126*v[0]+.7152*v[1]+.0722*v[2]
    }
    // Bound each channel over the sharp photograph and the swatches. Every
    // intermediate tile is a mixture of those colors and the paper.
    function envelope(line,scale,plate,w,h,bounds){
     const lo=bounds.lo.slice(),hi=bounds.hi.slice()
     const rx=plate.width/w,ry=plate.height/h
     const x=max(0,floor(line.x*rx)-2),y=max(0,floor(line.y*ry)-2)
     const W=max(1,min(plate.width-x,ceil(line.width*scale*rx)+5))
     const H=max(1,min(plate.height-y,ceil(line.height*scale*ry)+5))
     const d=plate.getContext('2d').getImageData(x,y,W,H).data
     for(let i=0;i<d.length;i+=4)for(let k=0;k<3;k++){
       lo[k]=min(lo[k],d[i+k]);hi[k]=max(hi[k],d[i+k])
     }
     return {lo,hi}
    }
    function protection(bounds){
     let ink=rgb(o.ink),L=luminance(ink),color=rgb(o.paper)
     const target=o.contrast+.07
     const score=c=>(max(luminance(c),L)+.05)/(min(luminance(c),L)+.05)
     const black=[0,0,0],white=[255,255,255]
     const light=score(white)>=score(black)
     if(score(color)<target)color=light?white:black
     if(score(color)<target){
       const goal=light?0:255
       for(let i=0;i<32&&score(color)<target;i++){
         ink=ink.map(c=>round(lerp(c,goal,.1)));L=luminance(ink)
       }
     }
     const above=luminance(color)>L
     const extreme=above?bounds.lo:bounds.hi
     if(score(extreme)>=target&&(luminance(extreme)>L)===above)return {ink:hex(ink),color,opacity:0}
     let low=0,high=1
     for(let i=0;i<12;i++){
       const k=(low+high)*.5
       const shade=color.map((c,i)=>lerp(extreme[i],c,k))
       const valid=score(shade)>=target&&(luminance(shade)>L)===above
       if(valid)high=k;else low=k
     }
     return {ink:hex(ink),color,opacity:min(1,high+.012)}
    }
    function lettering(width,height,side,plate,bounds){
     if(!title)return {lines:[],shield:null}
     const margin=min(width,height)*.105
     const stacked=side==='Top'||side==='Bottom',center=side==='Center'
     const available=stacked||center?width-2*margin:width*.4
     const depth=stacked?height*.255:center?height*.6:height*.65
     const cap=min(width,height)*(stacked?.141:.179)*o.typeScale
     const words=title.split(' ')
     ctx.font=font;ctx.textBaseline='alphabetic';ctx.letterSpacing=o.tracking*200+'px'
     function measure(start,end){
       const str=words.slice(start,end).join(' '),m=ctx.measureText(str)
       return {str,left:m.actualBoundingBoxLeft,width:m.actualBoundingBoxLeft+m.actualBoundingBoxRight,top:m.actualBoundingBoxAscent,height:m.actualBoundingBoxAscent+m.actualBoundingBoxDescent}
     }
     const n=words.length
     let best=null
     for(let count=1;count<=min(n,stacked?2:4);count++){
       const lines=[]
       let start=0
       for(let j=0;j<count-1;j++){
         let a=start+1,b=n-(count-j-1)
         const target=measure(start,n).width/(count-j)
         while(a<b){
           const mid=floor((a+b)*.5)
           if(measure(start,mid).width>=target)b=mid;else a=mid+1
         }
         if(a>start+1&&abs(measure(start,a-1).width-target)<abs(measure(start,a).width-target))a--
         lines.push(measure(start,a));start=a
       }
       lines.push(measure(start,n))
       const widest=max(1,...lines.map(x=>x.width))
       const size=max(1,lines.reduce((s,x)=>s+x.height,0)+17*(count-1))
       const k=min(available/widest,depth/size,cap/200)
       const fit=k/(1+.18*(count-1))
       if(!best||fit>best.fit)best={lines,k,fit,block:size*k,widest:widest*k}
     }
     const {lines,k,block,widest}=best
     const marginX=stacked?margin:width*.078
     const startX=side==='Right'?width-marginX-widest:marginX
     let y=side==='Top'?margin:side==='Bottom'?height-margin-block:(height-block)*.5
     for(const l of lines){
       l.x=center?(width-l.width*k)*.5:startX
       l.y=y;y+=(l.height+17)*k
     }
     const shields=lines.map(l=>protection(envelope(l,k,plate,width,height,bounds)))
     const {ink,color}=shields[0]
     const ratio=min(1,560/max(width,height))
     const shield=layer(width*ratio,height*ratio),g=shield.getContext('2d')
     const data=g.createImageData(shield.width,shield.height),d=data.data
     const reach=max(20,min(width,height)*.4,260*k)
     const quiet=max(6,3/ratio)
     for(let j=0;j<shield.height;j++)for(let i=0;i<shield.width;i++){
       const px=(i+.5)*width/shield.width,py=(j+.5)*height/shield.height
       let opacity=0
       for(let z=0;z<lines.length;z++){
         const l=lines[z]
         const x=max(0,side==='Left'?0:l.x-px,side==='Right'?0:px-l.x-l.width*k)
         const y=max(0,side==='Top'?0:l.y-py,side==='Bottom'?0:py-l.y-l.height*k)
         const edge=center?smooth(reach,quiet,hypot(x,y)):
           stacked?smooth(reach,quiet,y)*lerp(.45,1,smooth(width*.78,quiet,x)):
           smooth(reach,quiet,x)*lerp(.45,1,smooth(height*.78,quiet,y))
         opacity=max(opacity,edge*shields[z].opacity)
       }
       const index=4*(i+j*shield.width)
       d[index]=color[0];d[index+1]=color[1];d[index+2]=color[2]
       d[index+3]=255*opacity
     }
     g.putImageData(data,0,0)
     return {lines,ink,k,shield}
    }
    function type(view){
     if(!view.lines.length)return
     ctx.drawImage(view.shield,0,0,view.w,view.h)
     ctx.fillStyle=view.ink;ctx.font=font;ctx.textBaseline='alphabetic';ctx.letterSpacing=o.tracking*200+'px'
     for(const l of view.lines){
       ctx.save();ctx.translate(l.x,l.y);ctx.scale(view.k,view.k)
       ctx.fillText(l.str,l.left,l.top);ctx.restore()
     }
    }

    // The small color plate includes the paper before blurring. Averaging it in
    // two directions keeps the gutters clear without relying on CSS filters.
    function diffuse(g,amount){
     if(amount<=.05)return
     const {width:w,height:h}=g.canvas
     const image=g.getImageData(0,0,w,h),src=Float32Array.from(image.data),tmp=new Float32Array(src.length)
     const radius=min(13,ceil(2.6*amount))
     const weights=range(radius*2+1,i=>exp(-.5*((i-radius)/max(.2,amount))**2))
     const sum=weights.reduce((a,b)=>a+b,0)
     for(let axis=0;axis<2;axis++){
       const input=axis?tmp:src,out=axis?image.data:tmp
       for(let y=0;y<h;y++)for(let x=0;x<w;x++){
         let r=0,g=0,b=0
         for(let k=-radius;k<=radius;k++){
           const i=(axis?x+clamp(y+k,0,h-1)*w:clamp(x+k,0,w-1)+y*w)*4,t=weights[k+radius]
           r+=t*input[i];g+=t*input[i+1];b+=t*input[i+2]
         }
         const i=(x+y*w)*4
         out[i]=r/sum;out[i+1]=g/sum;out[i+2]=b/sum
       }
     }
     g.putImageData(image,0,0)
    }
    function delays(v){
     const [x,y]=origin
     const reach=hypot(max(x,1-x)*v.w,max(y,1-y)*v.h)
     for(const t of v.tiles){
       const d=hypot(t.x+v.cell/2-x*v.w,t.y+v.cell/2-y*v.h)/reach
       t.delay=.58*clamp(.82*d+.18*t.seed)
     }
    }
    function compose(w,h,dpi){
     const W=canvas.width,H=canvas.height,plate=layer(W,H)
     const g=plate.getContext('2d',{willReadFrequently:true})
     g.fillStyle=o.paper;g.fillRect(0,0,W,H)
     g.imageSmoothingQuality='high'
     const iw=photo.naturalWidth,ih=photo.naturalHeight
     const cover=o.photoFit==='cover'
     const ratio=cover?o.zoom*max(W/iw,H/ih):min(W/iw,H/ih)
     const a=min(iw,W/ratio),b=min(ih,H/ratio)
     // Keep the selected source point beneath the sharp tiles until the edge
     // of the photo reaches the frame. Contain always shows the complete image.
     const sx=clamp(iw*o.focusX-a*o.detailX,0,iw-a),sy=clamp(ih*o.focusY-b*o.detailY,0,ih-b)
     g.drawImage(photo,sx,sy,a,b,(W-a*ratio)*.5,(H-b*ratio)*.5,a*ratio,b*ratio)
     const side=o.layout==='Auto'?(w/h<1.17?(o.detailY<.46?'Bottom':'Top'):(o.detailX<.5?'Right':'Left')):o.layout
     const fadeSide=o.fadeSide==='Auto'?(title?side:'None'):o.fadeSide
     const target=o.pitch*clamp(min(w/1000,h/540)**.52,.46,1.9)
     const cols=clamp(round(w/target),4,42),cell=max(w/cols,h/84),rows=max(1,ceil(h/cell)),oy=(h-rows*cell)*.5
     const res=16,field=layer(cols*res,rows*res)
     const f=field.getContext('2d',{willReadFrequently:true})
     f.fillStyle=o.paper;f.fillRect(0,0,field.width,field.height)
     f.imageSmoothingQuality='high'
     f.drawImage(plate,0,-oy*res/cell,cols*res,h*res/cell)
     const rgbMap=f.getImageData(0,0,field.width,field.height).data
     f.fillRect(0,0,field.width,field.height)
     const radius=min(w,h)*o.detailSize,rand=random(o.seed),tiles=[]
     const bounds={lo:rgb(o.paper),hi:rgb(o.paper)}
     for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
       const x=i*cell,y=j*cell+oy,cx=x+cell/2,cy=y+cell/2
       const samples=[0,0,0]
       let count=0
       for(let sy=j*res;sy<(j+1)*res;sy++){
         if((sy+.5)*cell/res+oy<0||(sy+.5)*cell/res+oy>=h)continue
         for(let sx=i*res;sx<(i+1)*res;sx++){
           const p=(sx+sy*field.width)*4
           for(let channel=0;channel<3;channel++)samples[channel]+=rgbMap[p+channel]
           count++
         }
       }
       const seed=rand(),distance=hypot(cx-w*o.detailX,cy-h*o.detailY)
       const edge=({Top:cy/h,Bottom:1-cy/h,Left:cx/w,Right:1-cx/w})[fadeSide]
       const fade=edge==null||o.fade===0?0:smooth(o.fade,0,edge)
       const hue=hex(samples.map(v=>v/max(1,count)))
       const swatch=mix(hue,o.paper,o.lighten+(1-o.lighten)*fade*.9)
       const shade=rgb(swatch)
       for(let i=0;i<3;i++){bounds.lo[i]=min(bounds.lo[i],shade[i]);bounds.hi[i]=max(bounds.hi[i],shade[i])}
       const inset=res*.5*min(.62,max(.075,o.gap)+.095+seed*.044)
       const d=res-2*inset
       f.fillStyle=swatch;f.beginPath()
       f.roundRect(i*res+inset,j*res+inset,d,d,d*max(.12,o.radius))
       f.fill()
       const noise=(seed-.5)*o.scatter*cell*2.7
       const clear=radius?smooth(radius+cell*.76,max(0,radius-cell*.41),distance+noise):0
       tiles.push({x,y,seed,swatch,clear,fade})
     }
     diffuse(f,res*o.blur)
     const result={w,h,dpi,plate,field,tiles,oy,cell,rows,...lettering(w,h,side,plate,bounds)}
     delays(result)
     return result
    }
    function mosaic(v,p){
     const {w,h,cell,plate,field,tiles,oy,rows}=v
     const W=canvas.width,H=canvas.height
     ctx.save();ctx.setTransform(1,0,0,1,0,0)
     if(p>=1)ctx.drawImage(plate,0,0)
     else{
       ctx.imageSmoothingEnabled=true
       ctx.drawImage(field,0,oy*H/h,W,rows*cell*H/h)
       for(const tile of tiles){
         const u=smooth(tile.delay,tile.delay+.42,p),open=lerp(tile.clear,1,u)
         const border=cell*o.gap*(1-u)*.5
         const x=round((tile.x+border)*W/w),y=round((tile.y+border)*H/h)
         const dx=round((tile.x+cell-border)*W/w)-x,dy=round((tile.y+cell-border)*H/h)-y
         if(dx<1||dy<1)continue
         const r=min(dx,dy)*o.radius*(1-u)
         const base=(1-open)*(.035+.055*tile.seed)*(1-.55*tile.fade)
         ctx.save()
         if(r>.5){
           ctx.beginPath();ctx.roundRect(x,y,dx,dy,r);ctx.clip()
         }
         if(base>.008){
           ctx.globalAlpha=base;ctx.fillStyle=tile.swatch;ctx.fillRect(x,y,dx,dy)
         }
         if(open>.003){
           ctx.globalAlpha=open
           ctx.drawImage(plate,x,y,dx,dy,x,y,dx,dy)
         }
         ctx.restore()
       }
     }
     ctx.restore()
     type(v)
    }
    return(w,h,t,dt,dpi)=>{
     if(broken||!photo.naturalWidth||w<4||h<4)return
     if(dirty||!view||view.w!==w||view.h!==h||view.dpi!==dpi){
       clear();dirty=false
       try{view=compose(w,h,dpi)}
       catch{unavailable();return}
       host.removeAttribute('aria-busy')
       if(control)control.disabled=false
     }
     if(phase!==goal){
       const delta=reduced||o.duration===0?1:max(.006,dt)/o.duration
       phase+=clamp(goal-phase,-delta,delta)
       if(phase!==goal)animate()
     }
     mosaic(view,phase)
    }
  }
}
