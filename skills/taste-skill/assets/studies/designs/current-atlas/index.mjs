// The value layer and coastline are equirectangular, west to east from -180°.
// Each red/green texel is a pair of local east/north samples, encoded linearly.
const PI=Math.PI,rad=PI/180,deg=180/PI,turn=PI*2
const clamp=(x,a,b)=>Math.max(a,Math.min(x,b))
const wrap=(x,w)=>((x%w)+w)%w
const mix=(a,b,t)=>a+(b-a)*t
const clamp1=t=>clamp(t,0,1)
function color(value){
  const hex=value.slice(1)
  const n=parseInt(hex.length===3?hex.split('').map(c=>c+c).join(''):hex,16)
  return [n>>16&255,n>>8&255,n&255]
}
function toTexture(doc,picture){
  const tmp=doc.createElement('canvas')
  const w=tmp.width=picture.naturalWidth,h=tmp.height=picture.naturalHeight
  const pixels=tmp.getContext('2d',{willReadFrequently:true})
  pixels.drawImage(picture,0,0)
  return {data:pixels.getImageData(0,0,w,h).data,w,h}
}
function project(camera){
  const {longitude,latitude}=camera
  const m=longitude*rad,k=latitude*rad
  return {cp:Math.cos(k),sp:Math.sin(k),m}
}
function position(view,x,y,out){
  const z2=1-x*x-y*y
  if(z2<0)return false
  const z=Math.sqrt(z2)
  const f=view.cp*z-view.sp*y
  const s=clamp(view.cp*y+view.sp*z,-1,1)
  const lon=wrap(view.m+Math.atan2(x,f)+PI,turn)
  const lat=Math.asin(s)
  out.u=lon/turn
  out.v=.5-lat/PI
  out.s=s
  out.z=z
  out.f=f
  return true
}
function sample(tex,u,v,range,out){
  const {data,w,h}=tex
  const a=u*w,b=v*(h-1)
  const x=a|0,y=b|0,w1=x+1===w?0:x+1,y1=Math.min(y+1,h-1)
  const p=(x+y*w)*4,q=(w1+y*w)*4,r=(x+y1*w)*4,t=(w1+y1*w)*4
  const fx=a-x,fy=b-y
  out.e=range*(mix(mix(data[p],data[q],fx),mix(data[r],data[t],fx),fy)-128)/127
  out.n=range*(mix(mix(data[p+1],data[q+1],fx),mix(data[r+1],data[t+1],fx),fy)-128)/127
}
function renderField(ctx,land,field,camera,opts,size){
  const {width:w,height:h}=ctx.canvas
  const view=project(camera)
  const r=size*camera.scale
  const image=ctx.createImageData(w,h),pixels=image.data
  const velocity=new Float32Array(w*h*2)
  const base=color(opts.ocean),continent=color(opts.land),current=color(opts.stream),line=color(opts.coastline)
  const data=land.data,sw=land.w,sh=land.h
  const front={},offset=Math.max(1,Math.round(sw/Math.max(1,r*turn)))
  const level=opts.gridOpacity??.14,density=1/Math.max(1,r)
  const peak=Math.max(1,opts.peak??12)
  const range=Math.max(1,opts.range??20)
  const minX=Math.max(0,Math.floor(w*.5-r)),maxX=Math.min(w,Math.ceil(w*.5+r))
  const minY=Math.max(0,Math.floor(h*.5-r)),maxY=Math.min(h,Math.ceil(h*.5+r))
  for(let row=minY;row<maxY;row++){
    const y=(h*.5-row-.5)/r
    for(let col=minX;col<maxX;col++){
      const x=(col+.5-w*.5)/r
      if(!position(view,x,y,front))continue
      const {u,v,s,f,z}=front,i=col+row*w
      sample(field,u,v,range,front)
      const {e,n}=front
      const k=Math.sqrt(1-s*s),ik=1/Math.max(.0001,k)
      const dx=x*ik,dz=f*ik
      // Tangent-plane velocity projected onto the visible hemisphere.
      velocity[2*i]=e*dz-n*s*dx
      velocity[2*i+1]=-e*view.sp*dx-n*(view.cp*k+view.sp*s*dz)
      const speed=Math.sqrt(e*e+n*n)
      const sx=(u*sw)|0,sy=Math.min(sh-1,(v*sh)|0)
      const a=sx+sy*sw,landValue=data[a*4]
      let boundary=0
      if(sx>=offset&&sx+offset<sw&&sy>=offset&&sy+offset<sh){
        boundary=data[(a+offset)*4]!==landValue||data[(a+sw*offset)*4]!==landValue?1:0
      }
      const sectionX=Math.abs(u*12-Math.round(u*12))*.52*k
      const sectionY=Math.abs(v*6-Math.round(v*6))*.52
      const grid=clamp1(1.05-Math.min(sectionX,sectionY)/density)
      const rim=clamp1(1.18-z*z*r*.27)
      const noise=((Math.imul(i,15485867)>>>9)&255)/255-.5
      const value=clamp1(Math.pow(speed/peak,.82))*(.95-.17*z)
      const top=clamp1(Math.max(grid*level,boundary*.72,rim*.68))
      for(let j=0;j<3;j++){
        const c=mix(base[j],continent[j],landValue/255)
        const light=mix(c,current[j],value)
        pixels[i*4+j]=mix(light,line[j],top)+noise*4
      }
      pixels[i*4+3]=255
    }
  }
  ctx.putImageData(image,0,0)
  return {w,h,r,velocity}
}
function streams(ctx,opts){
  let seed=341,index=0
  const rand=()=>{seed=Math.imul(seed,48271)>>>0;return seed/4294967296}
  const count=clamp(Math.round(opts.particles??6800),0,24000)
  const particles=new Float32Array(count*3)
  function reset(){
    particles.fill(0)
    ctx.clearRect(0,0,ctx.canvas.width,ctx.canvas.height)
    index=0
  }
  function advance(map,dt){
    const {w,h,r,velocity}=map
    const px=ctx.canvas.width/w,draw=Math.min(w,h)
    const width=Math.max(.65,draw/760)*px
    const speed=Math.max(.03,opts.speed??1)*(.00083*draw)*dt
    ctx.globalCompositeOperation='destination-out'
    ctx.fillStyle='rgba(0,0,0,'+clamp(.042*dt,.008,.15)+')'
    ctx.fillRect(0,0,ctx.canvas.width,ctx.canvas.height)
    ctx.globalCompositeOperation='source-over'
    ctx.strokeStyle=opts.trails
    ctx.lineWidth=width
    ctx.globalAlpha=.6
    ctx.beginPath()
    for(let i=0;i<particles.length;i+=3){
      let x=particles[i],y=particles[i+1],life=particles[i+2]
      if(life<=0||x<0||y<0||x>=w||y>=h||(x-w*.5)**2+(y-h*.5)**2>=r*r){
        if(r*1.93>Math.min(w,h)){
          x=rand()*w;y=rand()*h
          if((x-w*.5)**2+(y-h*.5)**2>=r*r){particles[i+2]=0;continue}
        }else{
          const a=turn*rand(),d=r*Math.sqrt(rand())
          x=w*.5+d*Math.cos(a);y=h*.5+d*Math.sin(a)
        }
        life=10+rand()*65
      }
      const off=2*((x|0)+(y|0)*w)
      const u=velocity[off],v=velocity[off+1]
      const sx=speed*u*.34,sy=speed*v*.34
      const ox=x,oy=y
      x+=sx;y+=sy
      if((x-w*.5)**2+(y-h*.5)**2<r*r){
        ctx.moveTo(ox*px,oy*px)
        ctx.lineTo(x*px,y*px)
      }
      particles[i]=x;particles[i+1]=y;particles[i+2]=life-dt
    }
    ctx.stroke()
    ctx.globalAlpha=1
    index++
  }
  return {advance,reset}
}
export function mount(root, options){
  const d=root.ownerDocument,w=d.defaultView
  const motion=w.matchMedia('(prefers-reduced-motion: reduce)')
  const opts={ink:'#fff7dd',paper:'#100f19',ocean:'#211838',land:'#341e3b',stream:'#f54a17',trails:'#ffdaa1',coastline:'#ffeebc',range:16,...options}
  function el(parent,node,cls,text){
    const t=d.createElement(node)
    parent.append(t)
    t.className='airmass-'+cls
    if(text!=null)t.textContent=text
    return t
  }
  const main=el(root,'section','earth')
  main.setAttribute('aria-label',opts.title)
  main.style.setProperty('--awf-paper',opts.paper)
  main.style.setProperty('--awf-ink',opts.ink)
  if(opts.font)main.style.setProperty('--awf-face',opts.font)
  const base=el(main,'canvas','base')
  const overlay=el(main,'canvas','flow')
  base.setAttribute('aria-hidden','true')
  overlay.tabIndex=0
  overlay.setAttribute('aria-label',opts.instructions)
  overlay.textContent=opts.instructions
  const surface=base.getContext('2d')
  const track=overlay.getContext('2d')
  const tracer=streams(track,opts)
  const marker=el(main,'i','marker')
  const readout=el(main,'output','readout')
  readout.setAttribute('aria-live','polite')
  const bar=el(main,'div','tools')
  const select=el(bar,'select','month')
  select.setAttribute('aria-label',opts.title)
  const legend=el(bar,'strong','legend')
  const toggle=el(bar,'button','play')
  toggle.type='button'
  const note=el(main,'small','note',opts.period)
  const fields=opts.fields||[]
  let active=clamp(Math.round(opts.initial||0),0,Math.max(0,fields.length-1))
  fields.forEach((f,i)=>{
    const choice=el(select,'option','label',f.label)
    choice.value=String(i)
  })
  select.value=String(active)
  const camera={longitude:opts.longitude??0,latitude:clamp(opts.latitude??0,-88,88),scale:clamp(opts.zoom??1,.65,4)}
  const diagonal=()=>Math.min(main.clientWidth,main.clientHeight)*clamp(opts.radius??.428,.14,.6)
  const images=new Map()
  function source(url){
    if(!images.has(url))images.set(url,new Promise((yes,no)=>{
      const pic=new w.Image()
      if(/^https?:\/\//i.test(url)&&new URL(url).origin!==w.location.origin)pic.crossOrigin='anonymous'
      pic.onload=()=>{try{yes(toTexture(d,pic))}catch(e){no(e)}}
      pic.onerror=()=>no(Error('Image unavailable'))
      pic.src=url
    }))
    return images.get(url)
  }
  let land,field,map=null,spin=0,bake=0,last=0,dead=false,visible=false,ready=false
  let moving=opts.autoplay!==false&&!motion.matches
  let target=null,drag=null,loadId=0
  const geo=(lon,lat)=>Math.abs(lat).toFixed(1)+'° '+(lat<0?'S':'N')+'   '+Math.abs(lon).toFixed(1)+'° '+(lon<0?'W':'E')
  function positionMarker(){
    marker.hidden=true
    if(!target||!field)return
    const {longitude,latitude}=target
    const a=latitude*rad,b=(longitude-camera.longitude)*rad
    const {sp,cp}=project(camera)
    const x=Math.cos(a)*Math.sin(b),y=cp*Math.sin(a)-sp*Math.cos(a)*Math.cos(b)
    if(Math.sin(a)*sp+Math.cos(a)*Math.cos(b)*cp<=0)return
    const r=diagonal()*camera.scale
    marker.hidden=false
    marker.style.transform='translate3d('+(r*x)+'px,'+(-r*y)+'px,0)'
  }
  function report(){
    readout.hidden=!target
    if(!target||!field)return
    const {longitude,latitude}=target,record={}
    sample(field,wrap(longitude+180,360)/360,.5-latitude/180,opts.range,record)
    const {n,e}=record
    const speed=Math.hypot(n,e),angle=wrap(Math.atan2(e,n)*deg+180,360)
    const label=geo(longitude,latitude)
    readout.textContent=label+'\n'+(speed<.1?'—':String(Math.round(angle)%360).padStart(3,'0')+'°')+'   '+speed.toFixed(1)+' m/s'
    options.onProbe?.({longitude,latitude,east:e,north:n,speed,directionFrom:angle,index:active})
  }
  function probe(x,y){
    if(!field)return
    const rect=main.getBoundingClientRect(),r=diagonal()*camera.scale,coord={}
    const hit=position(project(camera),(x-rect.left-rect.width*.5)/r,(rect.top+rect.height*.5-y)/r,coord)
    target=hit?{longitude:360*coord.u-180,latitude:90-coord.v*180}:null
    positionMarker()
    report()
  }
  function play(t){
    spin=0
    if(!ready||dead||!visible||!moving||!map||d.hidden||drag)return
    if(!last||t-last>=32){
      tracer.advance(map,last?clamp((t-last)/40,.3,2):1)
      last=t
    }
    spin=w.requestAnimationFrame(play)
  }
  function sync(){
    if(dead)return
    toggle.setAttribute('aria-label',moving?opts.pause||'Pause':opts.play||'Play')
    toggle.textContent=moving?'Ⅱ':'▶'
    w.cancelAnimationFrame(spin);last=0
    if(ready&&visible&&moving&&!d.hidden&&!drag)spin=w.requestAnimationFrame(play)
  }
  function render(){
    bake=0
    if(dead||!visible||!ready||!main.clientWidth||!main.clientHeight)return
    const width=main.clientWidth,height=main.clientHeight
    const quality=Math.min(w.devicePixelRatio||1,Math.sqrt((drag?49000:840000)/(width*height)),(drag?280:1040)/Math.min(width,height))
    const dx=Math.max(2,Math.round(width*quality)),dy=Math.max(2,Math.round(height*quality))
    const ratio=Math.min(1.75,w.devicePixelRatio||1,Math.sqrt(2450000/(width*height)))
    if(base.width!==dx||base.height!==dy){base.width=dx;base.height=dy}
    const tw=Math.max(2,Math.round(width*ratio)),th=Math.max(2,Math.round(height*ratio))
    if(overlay.width!==tw||overlay.height!==th){overlay.width=tw;overlay.height=th}
    map=renderField(surface,land,field,camera,opts,diagonal()*quality)
    positionMarker()
    tracer.reset()
    if(!drag)for(let i=0;i<8;i++)tracer.advance(map,.91)
  }
  const invalidate=()=>{if(!dead&&!bake)bake=w.requestAnimationFrame(render)}
  async function load(){
    const token=++loadId
    const f=fields[active]
    if(!f)return
    main.setAttribute('aria-busy','true')
    legend.textContent=f.label
    try{
      const data=await Promise.all([source(opts.mask),source(f.src)])
      if(dead||token!==loadId)return
      ;[land,field]=data
      ready=true
      report()
      invalidate()
      sync()
    }catch{
      if(!dead&&token===loadId){
        readout.hidden=false
        readout.textContent=opts.unavailable||'The map could not be loaded.'
      }
    }finally{
      if(!dead&&token===loadId)main.removeAttribute('aria-busy')
    }
  }
  select.onchange=()=>{
    active=Number(select.value);load()
    options.onChange?.(active)
  }
  toggle.onclick=()=>{moving=!moving;sync()}
  overlay.onpointerdown=e=>{
    if(drag||!e.isPrimary||e.button!==0)return
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,lon:camera.longitude,lat:camera.latitude,didMove:false}
    overlay.setPointerCapture(e.pointerId)
    sync()
  }
  overlay.onpointermove=e=>{
    if(!drag||drag.id!==e.pointerId)return
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y
    if(!drag.didMove&&Math.hypot(dx,dy)<4)return
    drag.didMove=true
    const size=Math.max(1,diagonal()*camera.scale)
    camera.longitude=wrap(drag.lon-dx/size*deg+180,360)-180
    camera.latitude=clamp(drag.lat+dy/size*deg,-89,89)
    invalidate()
  }
  overlay.onpointerup=overlay.onpointercancel=overlay.onlostpointercapture=e=>{
    if(!drag||drag.id!==e.pointerId)return
    const moved=drag.didMove
    drag=null
    if(!moved&&e.type==='pointerup')probe(e.clientX,e.clientY)
    if(moved)invalidate()
    sync()
  }
  function zoom(e){
    if(e.ctrlKey||e.metaKey)return
    const factor=e.deltaMode===1?12:1
    const next=clamp(camera.scale*Math.exp(-e.deltaY*factor*.0018),.65,4)
    if(next===camera.scale)return
    e.preventDefault()
    camera.scale=next
    invalidate()
  }
  overlay.addEventListener('wheel',zoom,{passive:false})
  overlay.onkeydown=e=>{
    if(e.key==='ArrowRight')camera.longitude+=10
    else if(e.key==='ArrowLeft')camera.longitude-=10
    else if(e.key==='ArrowUp')camera.latitude=clamp(camera.latitude+10,-89,89)
    else if(e.key==='ArrowDown')camera.latitude=clamp(camera.latitude-10,-89,89)
    else if(e.key==='+'||e.key==='=')camera.scale=clamp(camera.scale*1.25,.65,4)
    else if(e.key==='-')camera.scale=clamp(camera.scale*.8,.65,4)
    else if(e.key==='Enter'||e.key===' '){
      const b=main.getBoundingClientRect()
      probe(b.x+b.width/2,b.y+b.height/2)
    }else if(e.key==='Escape'){target=null;report()}
    else return
    e.preventDefault();invalidate()
  }
  const ro=new w.ResizeObserver(invalidate)
  ro.observe(main)
  const io=new w.IntersectionObserver(([r])=>{
    visible=r.isIntersecting
    if(visible)invalidate()
    sync()
  })
  io.observe(main)
  const follow=e=>{moving=!e.matches&&opts.autoplay!==false;sync()}
  motion.addEventListener('change',follow)
  d.addEventListener('visibilitychange',sync)
  readout.hidden=marker.hidden=true
  load();sync()
  return ()=>{
    dead=true;loadId++
    w.cancelAnimationFrame(spin);w.cancelAnimationFrame(bake)
    io.disconnect();ro.disconnect()
    motion.removeEventListener('change',follow)
    d.removeEventListener('visibilitychange',sync)
    overlay.removeEventListener('wheel',zoom)
    images.clear()
    main.remove()
  }
}
