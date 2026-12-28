export const meta={
  id:'plateau-relief',title:'Plateau relief',kind:'text',
  tags:['architecture','extrusion','axonometric','layers'],
  use:'Lift a festival title into a stack of die-cut letters and bring it back to the page.',
  interaction:'Scrub to tilt the stack or replay the lift and collapse.',
  ratio:1.55,
  defaults:{text:'AXIS',font:'Archivo, Arial, sans-serif',paper:'#c6e6f4',ink:'#101018',accent:'#ff573d',duration:2230}
}

export function mount(root,p,api){
  const word=String(p.text??'').trim()||meta.defaults.text
  const canvas=api.el('canvas',{role:'img','aria-label':word},root)
  api.css('canvas{position:absolute;inset:0;width:100%;height:100%;background:var(--paper)}')
  const c=canvas.getContext('2d')
  const font='900 200px '+p.font
  const clamp=x=>Math.min(1,Math.max(0,x))
  const ease=x=>(x=clamp(x),x*x*x*(x*(6*x-15)+10))
  let t=api.reduced?1:.245,tw,th,l,a
  function measure(){
    c.font=font
    c.letterSpacing='-8px'
    c.lineJoin='round'
    const m=c.measureText(word)
    l=m.actualBoundingBoxLeft
    a=m.actualBoundingBoxAscent
    tw=Math.max(1,m.actualBoundingBoxRight+l)
    th=Math.max(1,m.actualBoundingBoxDescent+a)
    seek(t)
  }
  function seek(progress){
    t=clamp(progress)
    if(!tw)return
    const W=canvas.width,H=canvas.height
    c.clearRect(0,0,W,H)
    const lift=(.18+.82*ease(t/.33))*(1-ease((t-.495)/.404))
    const tilt=(.66+.48*ease(t/.345))*(1-ease((t-.51)/.438))
    const yaw=(-.51+.91*ease((t-.19)/.485))*(1-ease((t-.53)/.397))
    const co=Math.cos(yaw),si=Math.sin(yaw),foreshorten=Math.cos(tilt)
    const cap=th*1.35
    const depth=cap*1.05*Math.sin(tilt)*lift
    const projectedWidth=tw*co+cap*Math.abs(si)
    const projectedHeight=(tw*Math.abs(si)+cap*co)*foreshorten+depth
    const k=Math.min(W*.87/projectedWidth,H*.83/projectedHeight)
    const layers=11
    c.save()
    c.translate(W/2,H/2)
    c.scale(k,k)
    for(let i=depth*k<.55?layers:0;i<=layers;i++){
      const z=i/layers
      // The top sheets land first. The last few close the remaining gap.
      const compress=ease((t-.44)/.41)
      const level=z+compress*.17*Math.sin(z*Math.PI)
      c.save()
      c.translate(0,depth*(.5-level))
      c.transform(co,si*foreshorten,-si*foreshorten,co*foreshorten,0,0)
      c.scale(1,cap/th)
      const front=i===layers
      const x=l-tw/2,y=a-th/2
      c.fillStyle=front||i===0?p.ink:p.accent
      c.fillText(word,x,y)
      if(!front){
        c.strokeStyle=p.ink
        c.lineWidth=Math.min(2.15,depth/layers*.36)
        c.strokeText(word,x,y)
      }
      c.restore()
    }
    c.restore()
  }
  api.resize((w,h)=>{
    const scale=Math.min(2,globalThis.devicePixelRatio||1,2400/Math.max(1,w,h))
    canvas.width=Math.max(1,Math.round(w*scale))
    canvas.height=Math.max(1,Math.round(h*scale))
    measure()
  })
  root.ownerDocument.fonts?.load(font,word).then(()=>{if(!api.signal.aborted)measure()}).catch(()=>{})
  return {seek,play:()=>api.tween(p.duration,seek)}
}
