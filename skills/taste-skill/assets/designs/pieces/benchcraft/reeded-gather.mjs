export const meta = {
  "id": "reeded-gather",
  "title": "Reeded gather",
  "kind": "component",
  "tags": [
    "lampworking",
    "optics",
    "refraction",
    "typography"
  ],
  "use": "Slide a fluted glass panel across a close view of glass taking shape in a torch flame.",
  "interaction": "Slide the ribs sideways or tap a place to refract it. Use the arrow keys to move the glass.",
  "ratio": 1.55,
  "defaults": {
    "paper": "#0b393b",
    "ink": "#f3faf2",
    "accent": "#73d1ca",
    "font": "Instrument Serif, Georgia, serif",
    "text": "Melt",
    "images": [
      "@assembly/5",
      "@material/5"
    ],
    "duration": 3300
  }
}

export function mount(root,p,api){
  api.css(`
    .reeds{position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:pan-y;cursor:ew-resize}
    .reeds:focus-visible{outline:2px solid var(--ink);outline-offset:-4px}
  `)
  const screen=api.el('canvas',{class:'reeds',role:'slider',tabindex:0,'aria-label':'Reeded glass position','aria-valuemin':0,'aria-valuemax':100},root)
  const c=screen.getContext('2d',{alpha:false})
  const base=api.el('canvas'),s=base.getContext('2d',{alpha:false})
  const shots=[]
  let W=1,H=1,x=.47,rib=1,reflection,held
  function cover(pic,left,top,w,h,pan=.5,tilt=.5){
    if(!pic?.naturalWidth)return
    const scale=Math.max(w/pic.naturalWidth,h/pic.naturalHeight)
    const sw=w/scale,sh=h/scale
    s.drawImage(pic,(pic.naturalWidth-sw)*pan,(pic.naturalHeight-sh)*tilt,sw,sh,left,top,w,h)
  }
  function expose(){
    if(api.signal.aborted)return
    const tall=W/H<1.06,side=Math.round(W*.467)
    s.fillStyle=p.paper
    s.fillRect(0,0,W,H)
    s.save()
    s.globalAlpha=.66
    cover(shots[1],0,0,tall?W:side,tall?H*.37:H,.35,.36)
    s.fillStyle=p.paper
    s.globalAlpha=.28
    s.fillRect(0,0,W,H)
    s.restore()
    if(tall)cover(shots[0],0,Math.floor(H*.37),W,Math.ceil(H*.63),.5,.394)
    else cover(shots[0],side,0,W-side,H,.5,.38)
    s.fillStyle=p.ink
    s.textBaseline='alphabetic'
    s.textAlign='left'
    const size=tall?Math.min(W*.62,H*.4):Math.min(W*.368,H*.79)
    s.font=`400 ${size}px ${p.font}`
    const word=String(p.text),m=s.measureText(word)
    const cap=m.actualBoundingBoxAscent||size*.7
    s.save()
    s.translate(W*(tall?.04:.032),H*(tall?.192:.515)+cap*.49)
    s.scale(Math.min(1.16,W*(tall?.886:.46)/Math.max(1,m.width)),1)
    s.fillText(word,0,0)
    s.restore()
    rib=Math.max(2,Math.round(Math.min(W*.056,H*.086)))
    reflection=c.createLinearGradient(0,0,rib,0)
    for(const [offset,color] of [[0,'#0006'],[.04,'#fff9'],[.08,'#fff3'],[.2,'#fff0'],[.6,'#04262c10'],[.84,'#03282f52'],[.9,'#001c2345'],[.935,'#fff6'],[.96,'#fff2'],[1,'#0004']])reflection.addColorStop(offset,color)
    render(x)
  }
  function render(value){
    x=Math.min(1,Math.max(0,value))
    screen.setAttribute('aria-valuenow',Math.round(x*100))
    c.drawImage(base,0,0)
    const count=W/H<1.06?5:7
    const left=Math.round(x*(W-2*rib)+rib-.5*count*rib)
    for(let i=0;i<count;i++){
      const origin=left+rib*i
      if(origin>=W||origin+rib<0)continue
      const center=origin+rib*.5
      // Approximate a cylindrical lens in strips. Each outer wall catches a sliver of the next field.
      const bins=Math.min(16,rib)
      for(let j=0;j<bins;j++){
        const a=Math.round(j*rib/bins),b=Math.round((j+1)*rib/bins)
        const q=(a+b)/rib-1
        const srcWidth=(b-a)*(.58+1.6*q*q)
        const src=Math.max(0,Math.min(W-srcWidth,center+rib*(.28*q+.26*q*q*q)-srcWidth*.5+rib*.17))
        c.drawImage(base,src,0,srcWidth,H,origin+a,0,b-a,H)
      }
      c.save()
      c.translate(origin,0)
      c.globalAlpha=.08
      c.fillStyle=p.accent
      c.fillRect(0,0,rib,H)
      c.globalAlpha=1
      c.fillStyle=reflection
      c.fillRect(0,0,rib,H)
      c.restore()
    }
  }
  api.resize((w,h)=>{
    const d=Math.min(2,1660/Math.max(1,w,h))
    W=screen.width=base.width=Math.max(1,Math.round(w*d))
    H=screen.height=base.height=Math.max(1,Math.round(h*d))
    expose()
  })
  const fonts=root.ownerDocument.fonts
  fonts?.load(`400 80px ${p.font}`,String(p.text)).then(expose,()=>{})
  const files=(p.images||[]).filter(Boolean)
  if(files.length)for(let i=0;i<2;i++){
    const pic=api.el('img',{hidden:'',alt:''},root)
    shots.push(pic)
    api.on(pic,'load',expose)
    pic.src=files[i%files.length]
  }
  function offset(e){const rect=screen.getBoundingClientRect();return (e.clientX-rect.left)/Math.max(1,rect.width)}
  api.on(screen,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    api.stop()
    held={id:e.pointerId,x:offset(e),start:x}
    screen.setPointerCapture(e.pointerId)
  })
  api.on(screen,'pointermove',e=>{
    if(held?.id===e.pointerId)render(held.start+offset(e)-held.x)
  })
  api.on(screen,'pointerup',e=>{
    if(held?.id!==e.pointerId)return
    if(Math.abs(offset(e)-held.x)<.009){
      const target=offset(e),start=x
      api.tween(460,t=>render(start+(target-start)*(1-(1-t)**3)))
    }
    held=null
  })
  api.on(screen,'lostpointercapture',()=>{held=null})
  api.on(screen,'keydown',e=>{
    const goal={ArrowLeft:x-.065,ArrowRight:x+.065,Home:0,End:1}[e.key]
    if(typeof goal==='number'){e.preventDefault();api.stop();render(goal)}
  })
  function seek(t){
    const u=t<.41?t/.41:(t-.41)/.59
    const f=.5-.5*Math.cos(Math.PI*u)
    render(t<.41?.47+.465*f:.935-.718*f)
  }
  return {seek,play(){api.tween(p.duration,seek)}}
}
