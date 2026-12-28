export const meta={
  id:'maree-engraving',title:'Marée engraving',kind:'text',
  tags:['guilloche','engraving','display serif','print'],
  use:'Weave engraved lines through the counters and stems of a publication title.',
  interaction:'Scrub to change the weave or replay the two passes of the press.',
  ratio:1.75,
  defaults:{text:'Marée',font:'Bodoni Moda, Georgia, serif',paper:'#f8d5d9',ink:'#690e30',accent:'#f22b17',duration:2540}
}

export function mount(root,p,api){
  const word=String(p.text??'').trim()||meta.defaults.text
  const face=api.el('canvas',{role:'img','aria-label':word},root)
  api.css('canvas{position:absolute;inset:0;width:100%;height:100%;background:var(--paper)}')
  const c=face.getContext('2d')
  const stencil=root.ownerDocument.createElement('canvas')
  const font='720 200px '+p.font
  const clamp=x=>Math.max(0,Math.min(1,x))
  const smooth=x=>(x=clamp(x),x*x*(3-2*x))
  let t=api.reduced?1:.427,tw,th,l,a,w,h
  function typeset(){
    stencil.width=face.width
    stencil.height=face.height
    const g=stencil.getContext('2d')
    g.font=font
    g.letterSpacing='-7px'
    const m=g.measureText(word)
    l=m.actualBoundingBoxLeft
    a=m.actualBoundingBoxAscent
    tw=Math.max(1,m.actualBoundingBoxRight+l)
    th=Math.max(1,m.actualBoundingBoxDescent+a)
    w=Math.min(face.width*.895,face.height*.67*tw/th)
    h=w*th/tw
    g.translate((face.width-w)/2,(face.height-h)/2)
    g.scale(w/tw,h/th)
    g.fillStyle=p.ink
    g.fillText(word,l,a)
    seek(t)
  }
  function seek(progress){
    t=clamp(progress)
    if(!w)return
    const W=face.width,H=face.height
    c.clearRect(0,0,W,H)
    if(t>=.914){c.drawImage(stencil,0,0);return}
    c.save()
    c.translate((W-w)*.5,(H-h)*.5)
    const pitch=h/Math.max(7,Math.min(32,Math.round(h/7)))
    const bind=smooth((t-.495)/.406)
    const phase=t*Math.PI*3.86
    // Both families share a frequency, but their phase shifts in opposite
    // directions as the engraved rulings pass through one another.
    for(let pass=0;pass<2;pass++){
      const direction=pass===0?-1:1
      c.beginPath()
      for(let y=-h*.4;y<h*1.4;y+=pitch){
        const n=y/h
        const swelling=(.12+.05*Math.sin(n*5.2+phase))*(1-bind)
        for(let i=0;i<=168;i++){
          const x=i/168
          const z=x*13.8+direction*(phase+n*4.3)
          const ripple=swelling*Math.sin(z)+.037*(1-bind)*Math.cos(2.5*z+x*6)
          const v=y+h*ripple+direction*(1-bind)*(x-.5)*h*.2
          if(!i)c.moveTo(-2,v)
          c.lineTo(x*w,v)
        }
        c.lineTo(w+2,y)
      }
      c.strokeStyle=pass===0?p.accent:p.ink
      c.lineWidth=Math.max(.65,pitch*(pass===0?.34:.32+.12*smooth(t/.35)+1.08*bind))
      c.stroke()
    }
    c.restore()
    c.save()
    c.globalCompositeOperation='destination-in'
    c.drawImage(stencil,0,0)
    c.restore()
    c.save()
    c.translate((W-w)*.5,(H-h)*.5)
    c.scale(w/tw,h/th)
    c.font=font
    c.letterSpacing='-7px'
    c.lineJoin='round'
    c.lineWidth=1.48*(1-bind)+.01
    c.strokeStyle=p.ink
    c.strokeText(word,l,a)
    c.restore()
  }
  api.resize((width,height)=>{
    const d=Math.min(2,globalThis.devicePixelRatio||1,2400/Math.max(1,width,height))
    face.width=Math.max(1,Math.round(width*d))
    face.height=Math.max(1,Math.round(height*d))
    typeset()
  })
  root.ownerDocument.fonts?.load(font,word).then(()=>{if(!api.signal.aborted)typeset()}).catch(()=>{})
  return {seek,play:()=>api.tween(p.duration,seek)}
}
