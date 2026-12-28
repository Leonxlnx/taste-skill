export const meta={
  id:'shepherd-pass',title:'Shepherd pass',kind:'component',ratio:1.76,
  tags:['editorial illustration','material','perspective','space'],
  use:'Turn two stone or metal textures into a ringed planet and its close foreground moon.',
  interaction:'Pull up or down to pass through the rings. Drag sideways to move past the moon. Tap or use Enter to change sides. The arrow keys steer both axes.',
  defaults:{paper:'#03060e',ink:'#bfd5ed',accent:'#fff3df',images:['@material/6','@material/8','@cosmos/7'],duration:3350}
}
export function mount(root,p,api){
  api.css('canvas{position:absolute;inset:0;width:100%;height:100%;cursor:move;touch-action:pinch-zoom;outline-offset:-4px}')
  const view=api.el('canvas',{role:'group',tabindex:'0','aria-label':'Ring crossing. '+meta.interaction},root)
  const c=view.getContext('2d')
  const sources=[0,1,2].map(()=>api.el('img',{alt:''}))
  const clamp=(n,m=0,M=1)=>Math.min(M,Math.max(m,n))
  const pi=Math.PI
  let W=1,H=1,path=.06,lift=.32,drag
  function orb(index,x,y,r,turn,tilt){
    const src=sources[index]
    c.save();c.translate(x,y)
    c.beginPath();c.arc(0,0,r,0,2*pi);c.fillStyle=index?p.ink:p.accent;c.fill();c.clip()
    c.save();c.rotate(tilt)
    if(src.naturalWidth){
      // Project meridians onto a disk. Compress the image towards both limbs.
      const slices=Math.max(42,Math.min(205,Math.round(r*.68)))
      const span=src.naturalWidth*.78,ox=(src.naturalWidth-span)*turn
      for(let j=0;j<slices;j++){
        const a=j/slices,b=(j+1)/slices
        const u=Math.sin(pi*(a-.5)),v=Math.sin(pi*(b-.5))
        const h=r*Math.sqrt(Math.max(0,1-Math.min(u*u,v*v)))+.6
        c.drawImage(src,ox+span*a,0,span/slices,src.naturalHeight,r*u,-h,r*(v-u)+1,2*h)
      }
    }
    c.restore()
    c.rotate(-.43)
    let g=c.createRadialGradient(.75*r,-.06*r,0,.81*r,0,r*1.52)
    g.addColorStop(0,'#fff6e912');g.addColorStop(.24,'#050b1911');g.addColorStop(.6,'#050918a7');g.addColorStop(1,'#01040dfc')
    c.fillStyle=g;c.fillRect(-r,-r,r*2,r*2)
    // The projected terminator is half an ellipse.
    c.beginPath();c.arc(0,0,r,pi*.5,pi*1.5)
    c.ellipse(0,0,r*(index?.53:.21),r,0,-pi*.5,pi*.5)
    c.closePath()
    c.shadowColor='#03040c';c.shadowBlur=r*.094
    c.fillStyle=index?'#030612cf':'#050717a4';c.fill()
    c.shadowBlur=0
    g=c.createRadialGradient(0,0,.83*r,0,0,r)
    g.addColorStop(0,'#c7e9ff00');g.addColorStop(.88,'#b3daff12');g.addColorStop(1,'#c8dcffa2')
    c.fillStyle=g;c.fillRect(-r,-r,r*2,r*2)
    c.beginPath();c.arc(0,0,r,-1.47,1.43)
    c.strokeStyle=p.accent;c.lineWidth=Math.max(.7,r*.006);c.stroke()
    c.restore()
  }
  function draw(){
    const S=Math.min(W,H)
    c.fillStyle=p.paper;c.fillRect(0,0,W,H)
    const field=sources[2]
    if(field.naturalWidth){
      const k=1.2*Math.max(W/field.naturalWidth,H/field.naturalHeight)
      c.save();c.globalAlpha=.31
      c.drawImage(field,(W-field.naturalWidth*k)*(.43+.09*path),(H-field.naturalHeight*k)*(.53+.08*lift),field.naturalWidth*k,field.naturalHeight*k)
      c.restore()
    }
    const cx=W*(.627-.22*path),cy=H*(.443+.092*lift)
    const radius=S*(.255+.036*Math.sin(path*pi))
    const angle=-.41+.24*path
    const lens=1.88*S
    function rings(near){
      const base=near?0:pi
      c.save();c.translate(cx,cy);c.rotate(angle)
      const tilt=Math.sin(lift),depth=Math.cos(lift)
      function strip(r0,r1,opacity,color){
        c.beginPath()
        for(let i=0;i<2;i++){
          const r=radius*(i?r1:r0)
          for(let j=0;j<=60;j++){
            const t=base+pi*(i?1-j/60:j/60),s=Math.sin(t)
            const a=lens/(lens-r*s*depth)
            c.lineTo(r*a*Math.cos(t),r*a*s*tilt)
          }
        }
        c.closePath();c.globalAlpha=opacity;c.fillStyle=color;c.fill()
      }
      strip(1.37,1.7,.32,p.ink);strip(1.71,2.035,.85,p.accent)
      strip(2.083,2.323,.43,p.accent);strip(2.34,2.38,.67,p.ink)
      strip(2.398,2.52,.23,p.ink);strip(2.79,2.803,.62,p.accent)
      for(let i=0;i<41;i++){
        const r=1.41+i*.027
        if(r>2.034&&r<2.085)continue
        strip(r,r+.005+.013*Math.sin(i*2.7)**2,.16+.43*Math.cos(i*.87)**2,i%3?p.paper:p.accent)
      }
      c.restore()
    }
    rings(false)
    orb(0,cx,cy,radius,.14+.72*path,-.91+.24*path)
    if(Math.abs(lift)>.035){
      c.save();c.translate(cx,cy);c.rotate(angle)
      c.beginPath();c.arc(0,0,radius,0,2*pi);c.clip()
      c.beginPath();c.ellipse(0,-lift*radius*.6,radius*1.7,radius*Math.abs(Math.sin(lift))*1.65,0,0,pi)
      c.lineWidth=.084*radius;c.strokeStyle='#05091a38';c.stroke();c.restore()
    }
    rings(true)
    const dx=W*(-.04+1.06*path)
    const sy=H*(.95+.42*Math.sin(path*pi)-lift*.15)
    orb(1,dx,sy,S*(.45+.13*Math.cos(path*pi)),.75-.61*path,.15+path*1.65)
  }
  function set(x,y){path=clamp(x);lift=clamp(y,-.68,.68);draw()}
  function fly(x,y){
    const a=path,b=lift
    api.tween(.42*p.duration,t=>{
      const s=t*t*(3-2*t)
      set(a+(x-a)*s,b+(y-b)*s)
    })
  }
  sources.forEach((img,i)=>{api.on(img,'load',draw);const url=p.images[i%p.images.length];if(url)img.src=url})
  api.resize((w,h)=>{
    const d=Math.min(1.85,1640/Math.max(1,w,h))
    W=view.width=Math.max(1,Math.round(w*d));H=view.height=Math.max(1,Math.round(h*d));draw()
  })
  api.on(view,'pointerdown',e=>{
    if(e.button||drag)return
    api.stop();drag={id:e.pointerId,x:e.clientX,y:e.clientY,a:path,b:lift}
    view.setPointerCapture(e.pointerId)
  })
  api.on(view,'pointermove',e=>{
    if(e.pointerId!==drag?.id)return
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y
    if(Math.hypot(dx,dy)<4&&!drag.moved)return
    drag.moved=true
    set(drag.a+dx/view.clientWidth*1.39,drag.b+dy/view.clientHeight*1.57)
  })
  function pass(){fly(path>.5?.06:.93,lift>0?-.38:.32)}
  api.on(view,'pointerup',e=>{if(e.pointerId===drag?.id){if(!drag.moved)pass();drag=null}})
  api.on(view,'lostpointercapture',e=>{if(e.pointerId===drag?.id)drag=null})
  api.on(view,'keydown',e=>{
    if(e.key==='Enter'||e.key===' ')pass()
    else if(/^Arrow/.test(e.key)){
      api.stop();set(path+.09*((e.key==='ArrowRight')-(e.key==='ArrowLeft')),lift+.08*((e.key==='ArrowDown')-(e.key==='ArrowUp')))
    }else return
    e.preventDefault()
  })
  function seek(t){const s=t*t*(3-2*t);set(.06+.88*s,.32-.7*s+.29*Math.sin(pi*s))}
  return {seek,play(){api.tween(p.duration,seek)}}
}
