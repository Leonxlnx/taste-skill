export const meta={
  id:'garden-dihedral', title:'Garden dihedral', kind:'component',
  tags:['botanical','mirrors','kaleidoscope','pattern'],
  use:'Cut one photograph into an evolving repeat with three mirrors at sixty degrees.',
  interaction:'Turn around the center to rotate the specimen. Drag inward to zoom. Tap for a new facet, or use the arrow keys.',
  ratio:1.47,
  defaults:{images:['@garden/7'], paper:'#14221a', ink:'#213c26', accent:'#e5eda9',
            scale:1, rotation:19, duration:6200}
}

export function mount(root,p,api) {
  api.css(`
    .specimen{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;pointer-events:none}
    .dihedral{position:absolute;inset:0;width:100%;height:100%;outline:none;
      background:var(--paper);touch-action:pan-y;cursor:grab}
    .dihedral:active{cursor:grabbing}
    .dihedral:focus-visible{outline:2px solid var(--accent);outline-offset:-4px}
  `)
  // Keep the source in the component so the browser can prioritize and
  // expose the real photograph while its mirrored cells are being made.
  const photo=api.el('img',{class:'specimen',alt:'',draggable:false,loading:'eager',decoding:'sync',fetchpriority:'high'},root)
  const pane=api.el('canvas',{class:'dihedral',role:'group',tabindex:0,
    'aria-label':'Kaleidoscope. Left and right rotate the sample. Up and down change magnification.'},root)
  const c=pane.getContext('2d',{alpha:false})
  const cell=api.el('canvas'), a=cell.getContext('2d')
  let pending=!!p.images?.[0]
  if(pending)pane.style.opacity='0'
  const limit=x=>Math.max(1,Math.min(2.6,x))
  const tau=Math.PI*2
  const rest=(Number(p.rotation)||0)*Math.PI/180
  let W=0,H=0,L=0,h=0,loaded=false,cells=[],clip
  let angle=rest,focus=1.1,touch=null

  function lattice(){
    L=Math.max(16,Math.round(Math.max(W*.305,H*.34,Math.min(W,H)*.49)*
      Math.min(1.75,Math.max(.54,Number(p.scale)||1))))
    h=L*Math.sqrt(.75)
    cell.width=L+6;cell.height=Math.ceil(h)+6
    // A three-coloring of the triangular lattice puts a unique
    // source vertex at every junction. Shared edges match exactly.
    cells=[]
    const point=(i,j)=>[W/2+(i+.5*j)*L,H/2+j*h,(i-j+600)%3]
    function append(points){
      const [u,v,w]=points.sort((a,b)=>a[2]-b[2])
      cells.push([(v[0]-u[0])/L,(v[1]-u[1])/L,
        (w[0]-(u[0]+v[0])*.5)/h,(w[1]-(u[1]+v[1])*.5)/h,u[0],u[1]])
    }
    const rows=Math.ceil(.5*H/h)
    for(let j=-rows;j<rows;j++){
      const lo=Math.floor(-.5*W/L-.5*j)-1
      const hi=Math.ceil(.5*W/L-.5*j)
      for(let i=lo;i<hi;i++){
        const u=point(i,j),v=point(i+1,j),w=point(i,j+1)
        append([u,v,w]);append([point(i+1,j+1),w,v])
      }
    }
    // Bleed slightly under the adjacent reflection to avoid hairline seams.
    clip=new Path2D()
    clip.moveTo(-2,-1);clip.lineTo(L+2,-1);clip.lineTo(L/2,h+2);clip.closePath()
  }

  function paint(){
    if(!W||!H||pending)return
    a.save()
    a.fillStyle=p.paper;a.fillRect(0,0,cell.width,cell.height)
    a.translate(L/2+3,h/3+3)
    a.rotate(angle)
    if(loaded){
      const s=L*1.72*focus/Math.min(photo.naturalWidth,photo.naturalHeight)
      const w=photo.naturalWidth*s,hh=photo.naturalHeight*s
      const dx=L*.117*Math.cos(2*angle),dy=L*.155*Math.sin(angle)
      a.drawImage(photo,dx-w/2,dy-hh/2,w,hh)
    }else{
      a.fillStyle=p.ink;a.fillRect(-L,-L,L*2,L)
      a.fillStyle=p.accent;a.beginPath()
      a.ellipse(0,-L*.2,L*.28,L*.07,.57,0,tau);a.fill()
    }
    a.restore()
    for(const matrix of cells){
      c.save()
      c.setTransform(...matrix)
      c.clip(clip)
      c.drawImage(cell,-3,-3)
      c.restore()
    }
    pane.style.opacity='1'
  }
  api.resize((w,h)=>{
    if(!(w>0&&h>0))return
    const s=Math.min(2,globalThis.devicePixelRatio||1,1550/Math.max(w,h),1280/Math.sqrt(w*h))
    pane.width=W=Math.max(4,Math.round(w*s))
    pane.height=H=Math.max(4,Math.round(h*s))
    lattice();paint()
  })
  function imageReady(){
    if(loaded||api.signal?.aborted||!photo.naturalWidth||!photo.naturalHeight)return
    pending=false
    loaded=true
    paint()
  }
  api.on(photo,'load',imageReady)
  api.on(photo,'error',()=>{pending=false;paint()})
  if(pending){
    photo.src=p.images[0]
    if(photo.complete)imageReady()
    if(!loaded&&photo.decode)photo.decode().then(imageReady,()=>{})
  }

  function polar(e){
    const r=pane.getBoundingClientRect()
    const dx=e.clientX-r.left-r.width/2,dy=e.clientY-r.top-r.height/2
    return {bearing:Math.atan2(dy,dx),r:Math.hypot(dx,dy)/Math.min(r.width,r.height)}
  }
  function turn(by){
    const from=angle
    api.tween(850,t=>{angle=from+by*(.5-.5*Math.cos(Math.PI*t));paint()})
  }
  api.on(pane,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    api.stop();pane.setPointerCapture(e.pointerId)
    touch={...polar(e),zoom:focus,x:e.clientX,y:e.clientY,moved:false}
  })
  api.on(pane,'pointermove',e=>{
    if(!touch||!e.isPrimary)return
    const q=polar(e)
    if(!touch.moved&&Math.hypot(e.clientX-touch.x,e.clientY-touch.y)<4)return
    touch.moved=true
    const d=q.bearing-touch.bearing
    if(q.r>.035)angle+=Math.atan2(Math.sin(d),Math.cos(d))
    touch.bearing=q.bearing
    focus=limit(touch.zoom+(touch.r-q.r)*1.95)
    paint()
  })
  api.on(pane,'pointerup',e=>{
    if(!touch||!e.isPrimary)return
    if(!touch.moved)turn(Math.PI/3)
    touch=null
  })
  api.on(pane,'pointercancel',()=>{touch=null})
  api.on(pane,'keydown',e=>{
    if(!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Enter',' '].includes(e.key))return
    e.preventDefault();api.stop()
    if(e.key==='ArrowLeft')angle-=Math.PI/30
    else if(e.key==='ArrowRight')angle+=Math.PI/30
    else if(e.key==='ArrowUp')focus=limit(focus+.12)
    else if(e.key==='ArrowDown')focus=limit(focus-.12)
    else return turn(Math.PI/3)
    paint()
  })
  function seek(t){
    const u=t*t*(3-2*t)
    angle=rest+tau*u
    focus=1.1+.71*Math.sin(t*Math.PI)**2
    paint()
  }
  return {seek,play:()=>api.tween(p.duration,seek)}
}
