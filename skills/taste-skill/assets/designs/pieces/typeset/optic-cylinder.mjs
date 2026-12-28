export const meta={
  id:'optic-cylinder',title:'Optic cylinder',kind:'text',
  tags:['refraction','lens','optical','distortion'],
  use:'Magnify a grotesk headline through a rolling cylinder of contrasting color.',
  interaction:'Scrub to inspect the letterforms through the lens or replay the sweep.',
  ratio:1.88,
  defaults:{text:'OPTIK',font:'Syne, Arial, sans-serif',paper:'#171715',ink:'#f6f7ed',accent:'#c9fc50',duration:2140}
}

export function mount(root,p,api){
  const text=String(p.text??'').trim()||meta.defaults.text
  const view=api.el('canvas',{role:'img','aria-label':text},root)
  api.css('canvas{position:absolute;inset:0;width:100%;height:100%;background:var(--paper)}')
  const surface=view.getContext('2d')
  const negative=root.ownerDocument.createElement('canvas')
  const base=root.ownerDocument.createElement('canvas')
  const font='800 180px '+p.font
  const clamp=x=>Math.min(1,Math.max(0,x))
  const ease=x=>(x=clamp(x),x*x*(3-2*x))
  let t=api.reduced?1:.359,span,cap

  function typeset(){
    const w=view.width,h=view.height
    for(const plate of [base,negative]){
      plate.width=w
      plate.height=h
      const g=plate.getContext('2d')
      g.font=font
      g.letterSpacing='-5px'
      const m=g.measureText(text)
      const tw=Math.max(1,m.actualBoundingBoxLeft+m.actualBoundingBoxRight)
      const th=Math.max(1,m.actualBoundingBoxAscent+m.actualBoundingBoxDescent)
      span=Math.min(.91*w,.57*h*tw/th)
      cap=Math.min(.538*h,span*th/tw*1.72)
      g.translate((w-span)*.5,(h-cap)*.5)
      g.scale(span/tw,cap/th)
      g.fillStyle=plate===base?p.ink:p.paper
      g.fillText(text,m.actualBoundingBoxLeft,m.actualBoundingBoxAscent)
    }
    seek(t)
  }
  function seek(progress){
    t=clamp(progress)
    if(!span)return
    const w=view.width,h=view.height
    surface.clearRect(0,0,w,h)
    surface.drawImage(base,0,0)
    const travel=span*(-.615+1.084*ease(t/.585)-.478*ease((t-.532)/.235))
    const center=w/2+travel+w*.76*ease((t-.70)/.265)
    const r=Math.max(1,Math.round(Math.min(h*.42,span*(.16+.053*Math.sin(t*7.7)))))
    const lens=Math.round(center)
    if(lens-r>=w||t>=.965)return
    // Inside the glass the source coordinate is monotonic. The centre
    // expands while the lips of the lens meet the undistorted type exactly.
    const project=u=>lens+r*(u-.62*Math.sin(Math.PI*u)/Math.PI)
    surface.fillStyle=p.accent
    surface.fillRect(lens-r,0,r*2,h)
    const start=Math.max(0,lens-r)
    const end=Math.min(w,lens+r)
    const stride=Math.max(1,Math.ceil(r/305))
    const y0=Math.floor((h-cap)/2)-2
    const sourceHeight=h-y0*2
    for(let x=start;x<end;x+=stride){
      const edge=Math.min(end,x+stride)
      const u=(x-lens)/r,v=(edge-lens)/r
      const f=1-((u+v)/2)**2
      const scale=1+.815*f*f
      const x0=project(u),x1=project(v)
      const height=sourceHeight*scale
      surface.drawImage(negative,x0,y0,x1-x0,sourceHeight,x,(h-height)/2,edge-x,height)
    }
  }
  api.resize((w,h)=>{
    const d=Math.min(2,globalThis.devicePixelRatio||1,2400/Math.max(1,w,h))
    view.width=Math.max(1,Math.round(w*d))
    view.height=Math.max(1,Math.round(h*d))
    typeset()
  })
  root.ownerDocument.fonts?.load(font,text).then(()=>{if(!api.signal.aborted)typeset()}).catch(()=>{})
  return {seek,play:()=>api.tween(p.duration,seek)}
}
