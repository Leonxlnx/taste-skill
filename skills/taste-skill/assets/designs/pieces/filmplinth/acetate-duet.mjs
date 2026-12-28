export const meta={
  id:'acetate-duet',title:'Acetate duet',kind:'component',ratio:1.42,
  tags:['portrait','acetate','light table','overprint'],
  use:'Superimpose a portrait and a second subject using two hinged, dye-coloured transparencies.',
  interaction:'Pull either transparency around its pin. Tap a plate to swing it across the other one. Use the horizontal arrows for the circle, the vertical arrows for the rectangle, and Home to reset.',
  defaults:{paper:'#fff4e8',ink:'#033ca8',accent:'#fa2345',images:['@fashion/4','@city/0'],duration:2600}
}
export function mount(root,p,api){
  api.css('canvas{position:absolute;inset:0;width:100%;height:100%;cursor:grab;outline-offset:-4px;touch-action:pinch-zoom}canvas:active{cursor:grabbing}')
  const view=api.el('canvas',{role:'group',tabindex:'0','aria-label':'Dye transfer light table. '+meta.interaction},root)
  const c=view.getContext('2d')
  const plates=[0,1].map((i)=>({source:api.el('img',{alt:''}),texture:api.el('canvas'),i}))
  const clamp=(n,m,M)=>Math.max(m,Math.min(M,n))
  const rest=[-.29,-.23],limit=[[-1.11,.65],[-.7,.98]]
  let W=1,H=1,angles=rest.slice(),drag,front=0
  function texture(a){
    const src=a.source
    const w=a.texture.width=Math.max(1,Math.ceil(a.w)),h=a.texture.height=Math.max(1,Math.ceil(a.h))
    const b=a.texture.getContext('2d')
    b.fillStyle='#dedede';b.fillRect(0,0,w,h)
    if(src.naturalWidth){
      const k=Math.max(w/src.naturalWidth,h/src.naturalHeight)*1.04
      b.filter='grayscale(100%) contrast(126%)'
      b.drawImage(src,(w-src.naturalWidth*k)/2,(h-src.naturalHeight*k)/2,src.naturalWidth*k,src.naturalHeight*k)
      b.filter='none'
    }
    b.globalCompositeOperation='screen'
    b.fillStyle=a.i?p.accent:p.ink;b.fillRect(0,0,w,h)
  }
  function geometry(){
    const mobile=H>W*1.14,k=Math.min(H,W/.95)
    const disk=Math.min(.92*W,.85*H)
    Object.assign(plates[0],{x:W*(mobile?.53:.327),y:.16*H,w:disk,h:disk,dy:.417*disk})
    const rw=Math.min(.48*W,.59*H),rh=Math.min(.81*H,.88*W)
    Object.assign(plates[1],{x:W*(mobile?.413:.69),y:.84*H,w:rw,h:rh,dy:-.417*rh})
    for(const a of plates){a.r=k*.011;texture(a)}
  }
  function edge(a,gap){
    c.beginPath()
    if(a.i){
      const x=a.w/2-gap,y=a.h/2-gap,k=.045*a.w
      c.moveTo(-x+k,-y);c.lineTo(x,-y);c.lineTo(x,y-k);c.lineTo(x-k,y);c.lineTo(-x,y);c.lineTo(-x,-y+k);c.closePath()
    }else c.arc(0,0,a.w*.5-gap,0,Math.PI*2)
  }
  function draw(){
    c.fillStyle=p.paper;c.fillRect(0,0,W,H)
    const l=c.createRadialGradient(W*.5,H*.56,0,W*.5,H*.56,Math.hypot(H,W)*.64)
    l.addColorStop(0,'#ffffff8e');l.addColorStop(.7,'#fff8dd04');l.addColorStop(1,'#5639322c')
    c.fillStyle=l;c.fillRect(0,0,W,H)
    for(const idx of [1-front,front]){
      const a=plates[idx],ang=angles[idx],r=a.r
      c.save();c.translate(a.x,a.y);c.rotate(ang);c.translate(0,a.dy)
      c.save()
      c.shadowColor='#11103c55';c.shadowBlur=2.2*r;c.shadowOffsetX=r*.89;c.shadowOffsetY=1.63*r
      edge(a,0);c.fillStyle='#56578a3b';c.fill()
      c.restore()
      c.globalCompositeOperation='multiply'
      c.fillStyle=idx?p.accent:p.ink
      c.globalAlpha=.16;edge(a,0);c.fill()
      c.globalAlpha=.93
      c.save();edge(a,.87*r);c.clip();c.drawImage(a.texture,-a.w/2,-a.h/2,a.w,a.h);c.restore()
      c.lineWidth=r*.11;c.globalAlpha=.6
      c.strokeStyle=idx?p.accent:p.ink;edge(a,0);c.stroke()
      c.globalCompositeOperation='screen'
      const glint=c.createLinearGradient(-a.w*.55,-a.h*.5,a.w*.44,a.h*.53)
      glint.addColorStop(0,'#fffa');glint.addColorStop(.365+.13*ang,'#ffffff32')
      glint.addColorStop(.369+.13*ang,'#fff0');glint.addColorStop(.81,'#fff0');glint.addColorStop(1,'#fff8')
      c.fillStyle=glint;c.fill()
      c.lineWidth=r*.19;c.strokeStyle='#fffd';edge(a,r*.24);c.stroke()
      c.restore()
    }
    for(const a of plates){
      const r=a.r
      c.save();c.translate(a.x,a.y)
      function rivet(q,fill){
        c.beginPath();c.arc(0,0,r*q,0,Math.PI*2);c.fillStyle=fill;c.fill()
      }
      const m=c.createLinearGradient(-r,-1.62*r,r,1.56*r)
      ;['#1f2021','#797877','#ffffff','#999692','#404448','#fefafa'].forEach((col,i)=>m.addColorStop(i/5,col))
      c.shadowColor='#29112699';c.shadowOffsetY=r*.44;c.shadowBlur=.56*r;rivet(2.1,'#322c30')
      c.shadowColor='transparent';rivet(1.95,m);rivet(1.14,'#413e3a');rivet(1,m)
      c.rotate(angles[a.i]*.6-.81)
      c.fillStyle='#151218';c.fillRect(-r*.76,-r*.136,r*1.52,r*.28)
      c.restore()
    }
  }
  plates.forEach(a=>{
    api.on(a.source,'load',()=>{texture(a);draw()})
    const src=p.images[a.i%p.images.length];if(src)a.source.src=src
  })
  api.resize((w,h)=>{
    const d=Math.min(2,1550/Math.max(1,w,h))
    W=view.width=Math.max(1,Math.round(w*d));H=view.height=Math.max(1,Math.round(h*d))
    geometry();draw()
  })
  function move(dest){
    const start=angles.slice()
    api.tween(.31*p.duration,t=>{
      const s=t===1?1:1-Math.exp(-5*t)*Math.cos(5.5*t)
      angles=dest.map((a,i)=>start[i]+(a-start[i])*s);draw()
    })
  }
  function shift(i,target){
    front=i
    const next=angles.slice();next[i]=clamp(target,...limit[i]);move(next)
  }
  function coord(e){
    const b=view.getBoundingClientRect()
    return [(e.clientX-b.left)*W/b.width,(e.clientY-b.top)*H/b.height]
  }
  function hit(x,y){
    for(const i of [front,1-front]){
      const a=plates[i],c=Math.cos(angles[i]),s=Math.sin(angles[i])
      const u=c*(x-a.x)+s*(y-a.y),v=-s*(x-a.x)+c*(y-a.y)-a.dy
      if(i?Math.abs(u)<a.w/2&&Math.abs(v)<a.h/2:Math.hypot(u,v)<a.w/2)return i
    }
    return x<W*.5?0:1
  }
  api.on(view,'pointerdown',e=>{
    if(e.button||drag)return
    api.stop()
    const [x,y]=coord(e);front=hit(x,y)
    const a=plates[front]
    drag={id:e.pointerId,x,y,last:Math.atan2(y-a.y,x-a.x)}
    view.setPointerCapture(e.pointerId)
  })
  api.on(view,'pointermove',e=>{
    if(drag?.id!==e.pointerId)return
    const [x,y]=coord(e),a=plates[front]
    if(Math.hypot(x-drag.x,y-drag.y)<6&&!drag.moved)return
    drag.moved=true
    const next=Math.atan2(y-a.y,x-a.x),diff=next-drag.last
    angles[front]=clamp(angles[front]+Math.atan2(Math.sin(diff),Math.cos(diff)),...limit[front])
    drag.last=next;draw()
  })
  function swing(i){shift(i,angles[i]<0?(i?.18:.09):(i?-.37:-.75))}
  api.on(view,'pointerup',e=>{if(e.pointerId===drag?.id){if(!drag.moved)swing(front);drag=null}})
  api.on(view,'lostpointercapture',e=>{if(e.pointerId===drag?.id)drag=null})
  api.on(view,'keydown',e=>{
    if(e.key==='Home')move(rest)
    else if(e.key==='Enter'||e.key===' ')swing(front)
    else if(e.key==='ArrowRight'||e.key==='ArrowLeft')shift(0,angles[0]+(e.key==='ArrowRight'?-.18:.18))
    else if(e.key==='ArrowUp'||e.key==='ArrowDown')shift(1,angles[1]+(e.key==='ArrowUp'?.18:-.18))
    else return
    e.preventDefault()
  })
  function seek(t){
    const k=t*t*(3-2*t)
    front=0
    angles=[rest[0]+.36*k-.54*Math.sin(2*Math.PI*k),rest[1]+.36*k-.32*Math.sin(2*Math.PI*k)]
    draw()
  }
  return {seek,play(){api.tween(p.duration,seek)}}
}
