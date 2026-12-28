export const meta = {
  id:'argent-finder', title:'Argent finder', kind:'component', ratio:1.55,
  tags:['photography','split image','viewfinder','optics'],
  use:'Locate a detail in a landscape through the eight silvered faces of a focusing screen.',
  interaction:'Tap a detail to magnify it, then tap to pull back. Drag sideways to change focal length. Arrows aim, plus and minus zoom, Enter toggles the close view.',
  defaults:{paper:'#0b1115',ink:'#f6f7ee',accent:'#f65825',images:['@alpine/2'],duration:2600}
}
export function mount(root,p,api){
  api.css('canvas{position:absolute;inset:0;width:100%;height:100%;outline-offset:-4px;cursor:zoom-in;touch-action:pan-y}')
  const view=api.el('canvas',{role:'group',tabindex:0,'aria-label':'Split image finder. '+meta.interaction},root)
  const c=view.getContext('2d'), photo=api.el('img',{alt:''})
  const clamp=(n,lo=0,hi=1)=>Math.min(hi,Math.max(lo,n))
  const ease=t=>t*t*(3-2*t)
  let W=1,H=1,aim=[0,.5,.5],drag
  function loop(points){
    c.beginPath()
    for(const [x,y] of points)c.lineTo(x,y)
    c.closePath()
  }
  function paint(){
    const [z,x,y]=aim
    const s=Math.min(W,H), a=W*(.347+z*.098), b=H*(.352+z*.092), k=s*(.098-.047*z)
    const points=[[-a+k,-b],[a-k,-b],[a,-b+k],[a,b-k],[a-k,b],[-a+k,b],[-a,b-k],[-a,-b+k]]
    const ratio=photo.naturalWidth/(photo.naturalHeight||1)||1.5
    const w=2*Math.max(a,b*ratio)*(1.12+2.25*z),h=w/ratio
    const left=clamp(w*x,a+.03*s,w-a-.03*s),top=clamp(h*y,b+.03*s,h-b-.03*s)
    function scene(){
      if(photo.naturalWidth)c.drawImage(photo,-left,-top,w,h)
      else {c.fillStyle=p.ink;c.fillRect(-left,-top,w,h)}
    }
    c.save()
    c.translate(W/2,H/2)
    c.fillStyle=p.paper;c.fillRect(-W/2,-H/2,W,H)
    // Each face reflects about its own cut line. The four short cuts get a cooler coating.
    for(let i=0;i<8;i++){
      const A=points[i],B=points[(i+1)%8],dx=B[0]-A[0],dy=B[1]-A[1]
      const len=Math.hypot(dx,dy),nx=dy/len,ny=-dx/len
      const d=A[0]*nx+A[1]*ny
      const far=([x,y])=>[x*2.35,y*2.35]
      c.save()
      loop([A,B,far(B),far(A)]);c.clip()
      c.save()
      const m=1.77+.22*Math.sin(z*3+i)
      c.transform(1-m*nx*nx,-m*ny*nx,-m*nx*ny,1-m*ny*ny,m*d*nx,m*d*ny)
      c.translate((i%2?.054:-.025)*nx*s,(i%2?.054:-.025)*ny*s)
      scene();c.restore()
      const l=(i%2?.215*s:i%4===0?H*.165:W*.165)
      const g=c.createLinearGradient(nx*d,ny*d,nx*(d+l),ny*(d+l))
      g.addColorStop(0,'rgba(6,14,19,.74)')
      g.addColorStop(.065,i%2?'rgba(181,211,235,.39)':'rgba(4,17,23,.12)')
      g.addColorStop(.41,'rgba(8,21,26,.42)')
      g.addColorStop(.87,'rgba(7,15,20,.81)')
      g.addColorStop(1,p.paper)
      c.fillStyle=g;c.fillRect(-W/2,-H/2,W,H)
      c.strokeStyle=p.ink;c.globalAlpha=i%2?.57:.19;c.lineWidth=s*.003;c.stroke()
      c.restore()
    }
    c.save();loop(points);c.clip();scene()
    const shade=c.createRadialGradient(0,0,.2*s,0,0,Math.hypot(a,b))
    shade.addColorStop(0,'#0000');shade.addColorStop(.68,'#0001');shade.addColorStop(1,'#0007')
    c.fillStyle=shade;c.fill()
    c.strokeStyle=p.paper;c.lineWidth=s*.014;c.stroke()
    c.strokeStyle=p.ink;c.lineWidth=s*.004;c.stroke();c.restore()
    // A real split screen displaces the two half images in opposite directions until aligned.
    const r=s*(.088+z*.009),delta=.021*s*(1-z)**2
    for(const side of [-1,1]){
      c.save();c.beginPath();c.arc(0,0,r,0,Math.PI,side===-1);c.clip()
      c.translate(side*delta,0);scene();c.restore()
    }
    function circle(radius,color,width,alpha){
      c.beginPath();c.arc(0,0,radius,0,Math.PI*2);c.globalAlpha=alpha
      c.lineWidth=width;c.strokeStyle=color;c.stroke()
    }
    circle(r*1.12,p.paper,r*.22,.26);circle(r,p.ink,s*.002,.78)
    circle(r*1.24,p.paper,s*.002,.8);circle(r*1.255,p.ink,s*.0017,.7)
    c.save();c.rotate(z*1.64);c.strokeStyle=p.ink;c.lineWidth=s*.0017
    c.beginPath()
    for(let i=0;i<96;i++){
      c.rotate(Math.PI/48);c.moveTo(r*1.05,0);c.lineTo(r*(i%4?1.13:1.2),0)
    }
    c.stroke();c.restore()
    c.globalAlpha=.9;c.fillStyle=p.accent;c.fillRect(-r,-s*.0016,2*r,s*.0032)
    for(const sign of [-1,1]){
      const q=sign*r*1.39
      loop([[q,0],[q+sign*s*.019,s*.009],[q+sign*s*.019,-s*.009]]);c.fill()
    }
    c.restore()
    view.style.cursor=z>.49?'zoom-out':'zoom-in'
  }
  function set(z,x,y){aim=[clamp(z),clamp(x),clamp(y)];paint()}
  function travel(dest){
    const from=aim
    api.tween(Math.min(680,p.duration*.28),t=>set(...from.map((v,i)=>v+(dest[i]-v)*ease(t))))
  }
  function toggle(x=.5,y=.5){
    if(aim[0]>.49)travel([0,.5,.5])
    else{
      const ratio=photo.naturalWidth/(photo.naturalHeight||1)||1.5
      const w=Math.max(.7*W,.71*H*ratio)*(1.12+aim[0]*2.25)
      travel([1,aim[1]+(x-.5)*W/w,aim[2]+(y-.5)*H*ratio/w])
    }
  }
  api.on(photo,'load',paint);if(p.images[0])photo.src=p.images[0]
  api.resize((w,h)=>{
    const d=Math.min(2,1800/Math.max(1,w,h))
    W=view.width=Math.max(1,Math.round(w*d));H=view.height=Math.max(1,Math.round(h*d));paint()
  })
  api.on(view,'pointerdown',e=>{
    if(e.button||drag)return
    api.stop();drag={id:e.pointerId,x:e.clientX,y:e.clientY,start:aim}
    view.setPointerCapture(e.pointerId)
  })
  api.on(view,'pointermove',e=>{
    if(e.pointerId!==drag?.id)return
    const dx=e.clientX-drag.x
    if(Math.abs(dx)>4)drag.moved=true
    if(drag.moved)set(drag.start[0]+1.72*dx/view.clientWidth,drag.start[1],drag.start[2])
  })
  api.on(view,'pointerup',e=>{
    if(e.pointerId!==drag?.id)return
    const b=view.getBoundingClientRect()
    if(!drag.moved)toggle((e.clientX-b.left)/b.width,(e.clientY-b.top)/b.height)
    drag=null
  })
  api.on(view,'lostpointercapture',e=>{if(drag?.id===e.pointerId)drag=null})
  api.on(view,'keydown',e=>{
    const [z,x,y]=aim
    if(['Enter',' '].includes(e.key))toggle()
    else if(e.key==='Escape'||e.key==='Home')travel([0,.5,.5])
    else if(['+','=','-'].includes(e.key))travel([clamp(z+(e.key==='-'?-.2:.2)),x,y])
    else if(/^Arrow/.test(e.key))travel([Math.max(.35,z),x+.08*((e.key==='ArrowRight')-(e.key==='ArrowLeft')),y+.08*((e.key==='ArrowDown')-(e.key==='ArrowUp'))])
    else return
    e.preventDefault()
  })
  function seek(t){const z=ease(clamp(t*1.24));set(z,.5+.026*z,.5+.05*z)}
  return {seek,play(){api.tween(p.duration,seek)}}
}
