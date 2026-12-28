export const meta={
  id:'raster-torque',title:'Raster torque',kind:'text',
  tags:['halftone','raster','rotation','matrix'],
  use:'Twist a matrix of solid printing dots into a sharply cut digital title.',
  interaction:'Scrub to wind the dot field or play to lock the raster into type.',
  ratio:1.72,
  defaults:{text:'DATA',font:'Space Grotesk, Arial, sans-serif',paper:'#230e52',ink:'#d9ffef',accent:'#fa739e',duration:1980}
}

export function mount(root,p,api){
  const word=String(p.text??'').trim()||meta.defaults.text
  const canvas=api.el('canvas',{role:'img','aria-label':word},root)
  api.css('canvas{position:absolute;inset:0;width:100%;height:100%;background:var(--paper)}')
  const c=canvas.getContext('2d')
  const map=root.ownerDocument.createElement('canvas')
  const read=map.getContext('2d',{willReadFrequently:true})
  const stencil=root.ownerDocument.createElement('canvas')
  const font='700 220px '+p.font
  const clamp=x=>Math.min(1,Math.max(0,x))
  const ease=x=>(x=clamp(x),x*x*(3-2*x))
  const dots=[]
  let t=api.reduced?1:.595,unit
  function sample(){
    const W=canvas.width,H=canvas.height
    c.font=font
    c.letterSpacing='-11px'
    const m=c.measureText(word)
    const left=m.actualBoundingBoxLeft,asc=m.actualBoundingBoxAscent
    const tw=Math.max(1,m.actualBoundingBoxRight+left),th=Math.max(1,m.actualBoundingBoxDescent+asc)
    const w=Math.min(W*.87,H*tw/th*.565),h=Math.min(H*.56,w*th/tw*1.35)
    unit=Math.max(w/94,h/19,1)
    const columns=Math.ceil(w/unit),rows=Math.ceil(h/unit)
    map.width=columns
    map.height=rows
    read.font=font
    read.letterSpacing='-11px'
    read.scale(columns/tw,rows/th)
    read.fillText(word,left,asc)
    const cells=read.getImageData(0,0,columns,rows).data
    dots.length=0
    for(let i=0;i<columns*rows;i++){
      const density=cells[4*i+3]/255
      if(density<.019)continue
      const x=(i%columns+.5-columns*.5)*w/columns
      const y=(Math.floor(i/columns)+.5-rows*.5)*h/rows
      const ring=Math.hypot(x/w,y/Math.max(w*.86,h*1.35))
      dots.push({x,y,density,ring,band:Math.round(ring*16)})
    }
    stencil.width=W
    stencil.height=H
    const g=stencil.getContext('2d')
    g.font=font
    g.letterSpacing='-11px'
    g.fillStyle=p.ink
    g.translate((W-w)*.5,(H-h)*.5)
    g.scale(w/tw,h/th)
    g.fillText(word,left,asc)
    seek(t)
  }
  function seek(progress){
    t=clamp(progress)
    if(!unit)return
    const W=canvas.width,H=canvas.height
    c.clearRect(0,0,W,H)
    if(t>=.893||!dots.length){c.drawImage(stencil,0,0);return}
    c.save()
    c.translate(W/2,H/2)
    const lock=ease((t-.665)/.224)
    const squash=Math.min(1,H/W*1.04)
    for(const d of dots){
      // The centre unwinds first. Equal radii share the same turn angle.
      const time=clamp((t-.50*d.ring)/.496)
      const angle=(1-ease(time))*(1.85+1.9*Math.sin(6*d.ring))-.05*Math.sin(time*2*Math.PI)
      const si=Math.sin(angle),co=Math.cos(angle)
      const x=d.x*co-d.y*si
      const y=d.x*si*squash+d.y*co
      const r=unit*(.443*Math.sqrt(d.density)*(1-lock)+.747*lock)
      c.fillStyle=time<.72 && (d.band%3===0 || time>.49)?p.accent:p.ink
      c.beginPath()
      c.arc(x,y,r,0,Math.PI*2)
      c.fill()
    }
    c.restore()
    if(t>.815){
      c.save()
      c.globalCompositeOperation='destination-in'
      c.drawImage(stencil,0,0)
      c.restore()
    }
  }
  api.resize((w,h)=>{
    const d=Math.min(2,globalThis.devicePixelRatio||1,2400/Math.max(1,w,h))
    canvas.width=Math.max(1,Math.round(w*d))
    canvas.height=Math.max(1,Math.round(h*d))
    sample()
  })
  root.ownerDocument.fonts?.load(font,word).then(()=>{if(!api.signal.aborted)sample()}).catch(()=>{})
  return {seek,play:()=>api.tween(p.duration,seek)}
}
