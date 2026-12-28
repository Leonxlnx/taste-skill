export const meta = {
  id:'lacquer-drag', title:'Lacquer drag', kind:'component', ratio:1.55,
  tags:['liquify','petals','smear','photography'],
  use:'Pull a ribbon of wet color directly out of a photograph. The leading edge carries pigment further than the tail.',
  interaction:'Sweep a finger or mouse through the image. Tap to stir. The arrow keys comb it in four directions. Space repeats the full stroke.',
  defaults:{images:['@garden/0'],paper:'#210006',ink:'#ffede4',radius:.17,drag:1.07,duration:2900}
}
export function mount(root,p,api){
  api.css(`
    img,canvas{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;pointer-events:none}
    .wet{position:absolute;inset:0;cursor:crosshair;touch-action:pinch-zoom;user-select:none}
    .wet:focus-visible{outline-offset:-5px}
  `)
  const pad=api.el('div',{class:'wet',tabindex:0,role:'group','aria-label':'Wet photograph. Sweep across the surface or use arrow keys to pull the color. Space replays.'},root)
  const photo=api.el('img',{alt:'',draggable:false},pad)
  const cv=api.el('canvas',{'aria-hidden':true},pad)
  const ctx=cv.getContext('2d',{willReadFrequently:true})
  const clamp=(n,l=0,h=1)=>Math.max(l,Math.min(h,n))
  const radius=clamp(+p.radius,.06,.36), pull=clamp(+p.drag,.15,2.1)
  let w=0,h=0,raw,print,trace=[],pointer=null,strength=.88,cancel
  // Each capsule contributes the tangent of the stroke and a cambered cross section.
  // Cache the source. Never feed an already resampled frame into the next stroke.
  let pitch,depth,flowX,flowY,weights
  function prepare(){
    if(!ctx||!w||!h||!photo.naturalWidth)return
    const scale=Math.max(w/photo.naturalWidth,h/photo.naturalHeight)
    const sw=scale*photo.naturalWidth,sh=scale*photo.naturalHeight
    cv.width=w;cv.height=h
    ctx.drawImage(photo,(w-sw)/2,(h-sh)/2,sw,sh)
    try {raw=ctx.getImageData(0,0,w,h).data} catch {raw=null;return}
    print=ctx.createImageData(w,h)
    pitch=Math.ceil(w/3)+2
    const n=pitch*(Math.ceil(h/3)+2)
    depth=new Float32Array(n);weights=new Float32Array(n);flowX=new Float32Array(n);flowY=new Float32Array(n)
    paint()
  }
  function paint(){
    if(!raw)return
    depth.fill(0);weights.fill(0);flowX.fill(0);flowY.fill(0)
    const size=Math.min(w,h)*radius, n=trace.length-1
    let x0=w,y0=h,x1=0,y1=0
    for(let i=1;i<=n;i++){
      const a=trace[i-1],b=trace[i],dx=(b.x-a.x)*w,dy=(b.y-a.y)*h
      const len=Math.hypot(dx,dy)
      if(len<.1)continue
      const ax=a.x*w,ay=a.y*h
      const loX=Math.max(0,Math.floor((Math.min(ax,ax+dx)-size)/3))
      const hiX=Math.min(pitch-1,Math.ceil((Math.max(ax,ax+dx)+size)/3))
      const loY=Math.max(0,Math.floor((Math.min(ay,ay+dy)-size)/3))
      const hiY=Math.min(Math.ceil(h/3),Math.ceil((Math.max(ay,ay+dy)+size)/3))
      x0=Math.min(x0,3*loX);x1=Math.max(x1,3*hiX)
      y0=Math.min(y0,3*loY);y1=Math.max(y1,3*hiY)
      for(let y=loY;y<=hiY;y++)for(let x=loX;x<=hiX;x++){
        const px=x*3-ax,py=y*3-ay,t=clamp((px*dx+py*dy)/(len*len))
        const f=(i-1+t)/n,r=size*(.18+.82*f*(2-f))
        const sx=px-t*dx,sy=py-t*dy,d2=(sx*sx+sy*sy)/(r*r)
        if(d2>=1)continue
        const k=y*pitch+x,v=(1-d2)*(.45+.55*f)
        const wt=v*v*v
        depth[k]=Math.max(v,depth[k]);weights[k]+=wt
        const swirl=(sx*dy-sy*dx)/(r*len)
        const carry=(.46+.76*f+.42*swirl)*pull
        flowX[k]+=(dx/len*carry*r+sx*.7)*wt
        flowY[k]+=(dy/len*carry*r+sy*.7)*wt
      }
    }
    for(let i=0;i<weights.length;i++){
      if(!weights[i])continue
      const scale=depth[i]/weights[i]
      flowX[i]*=scale;flowY[i]*=scale
    }
    const dst=print.data
    dst.set(raw)
    for(let y=y0;y<Math.min(h,y1);y++){
      const row=Math.floor(y/3)*pitch,fy=y%3/3
      for(let x=x0;x<Math.min(w,x1);x++){
        const k=row+Math.floor(x/3),b=k+pitch,fx=x%3/3
        const c0=(1-fx)*(1-fy),c1=fx*(1-fy),c2=(1-fx)*fy,c3=fx*fy
        const d=depth[k]*c0+depth[k+1]*c1+depth[b]*c2+depth[b+1]*c3
        if(!d)continue
        const sheen=1-Math.min(1,Math.abs(d-.135)*16)
        const drag=strength*(.78+d*.47+.06*Math.sin(24*d))
        const u=clamp(x-drag*(flowX[k]*c0+flowX[k+1]*c1+flowX[b]*c2+flowX[b+1]*c3),0,w-1.005)
        const v=clamp(y-drag*(flowY[k]*c0+flowY[k+1]*c1+flowY[b]*c2+flowY[b+1]*c3),0,h-1.005)
        const j=(y*w+x)*4,s=((v|0)*w+(u|0))*4,tail=s+w*4
        const a=u%1,f=v%1
        const light=((depth[k+1]-depth[k])*(1-fy)+(depth[b+1]-depth[b])*fy+
          (depth[b]-depth[k])*(1-fx)+(depth[b+1]-depth[k+1])*fx)*size/7
        const highlight=Math.max(0,light)*(sheen*146+18)*strength
        const contrast=1+strength*(light*.42-.16*d)
        for(let l=0;l<3;l++){
          const top=raw[s+l]*(1-a)+raw[s+l+4]*a
          const bot=raw[tail+l]*(1-a)+raw[tail+l+4]*a
          dst[j+l]=((1-f)*top+f*bot)*contrast+highlight*(1-l*.12)
        }
      }
    }
    ctx.putImageData(print,0,0)
  }
  function curve(t){
    const pts=[]
    for(let i=0;i<=26;i++){
      const f=i/26,theta=5.8*f+3.4*t
      pts.push({x:.04+.85*f+.08*Math.sin(theta*1.6)+.06*Math.sin(t*7),y:.47+.21*Math.cos(theta)-.1*f})
    }
    return pts
  }
  function seek(t){cancel?.();cancel=null;trace=curve(t);strength=.88+.22*Math.sin(Math.PI*t);paint()}
  function play(){api.tween(p.duration,seek)}
  function dab(x,y,dx,dy){
    const n=18
    trace=Array.from({length:n+1},(_,i)=>{
      const t=i/n,s=.092*Math.sin(Math.PI*t*1.7)
      return {x:x+dx*(t-.7)*.49-dy*s,y:y+dy*(t-.7)*.52+dx*s}
    })
    strength=1;paint()
  }
  function point(e){
    const r=pad.getBoundingClientRect()
    return {x:clamp((e.clientX-r.left)/r.width),y:clamp((e.clientY-r.top)/r.height)}
  }
  let prev,moved,travel
  function press(e){
    if(pointer!==null||e.button!==0)return
    api.stop();pointer=e.pointerId;pad.setPointerCapture(pointer)
    prev=point(e);moved=false;travel=0
    dab(prev.x,prev.y,1,0)
  }
  function sweep(e){
    if(pointer!==null&&pointer!==e.pointerId)return
    if(pointer===null&&(e.pointerType!=='mouse'||api.reduced))return
    const q=point(e)
    if(!prev){prev=q;return}
    const dx=q.x-prev.x,dy=q.y-prev.y,len=Math.hypot(dx,dy)
    if(len<.006)return
    api.stop()
    if(!moved||len>.42){trace=[prev];travel=0}
    const count=Math.ceil(len/.024)
    for(let i=1;i<=count;i++)trace.push({x:prev.x+dx*i/count,y:prev.y+dy*i/count})
    travel+=len
    while((travel>.76||trace.length>46)&&trace.length>2){
      const a=trace.shift(),b=trace[0];travel-=Math.hypot(a.x-b.x,a.y-b.y)
    }
    moved=true;prev=q;strength=1.13
    if(!cancel)cancel=api.frame(()=>{cancel?.();cancel=null;paint()})
  }
  function dry(){
    prev=null;moved=false
    const start=strength
    api.tween(740,t=>{strength=.69+(start-.69)*(1-t)**3;paint()})
  }
  api.on(pad,'pointerdown',press)
  api.on(pad,'pointermove',sweep)
  api.on(pad,'pointerleave',()=>{if(pointer===null&&prev)dry()})
  api.on(pad,'lostpointercapture',e=>{if(pointer===e.pointerId){pointer=null;dry()}})
  api.on(pad,'keydown',e=>{
    const d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key]
    if(!d&&e.key!==' ')return
    e.preventDefault();api.stop()
    if(d)dab(.5,.5,...d)
    else play()
  })
  trace=curve(0)
  api.on(photo,'load',prepare)
  api.resize((a,b)=>{
    const d=Math.min(1.45,root.ownerDocument.defaultView.devicePixelRatio||1,Math.sqrt(415000/Math.max(1,a*b)))
    w=Math.max(2,Math.round(a*d));h=Math.max(2,Math.round(b*d));prepare()
  })
  if(p.images?.[0])photo.src=p.images[0]
  return {seek,play}
}
