export const meta={
  id:'opalescent-roundel',title:'Opalescent roundel',kind:'component',ratio:1.55,
  tags:['scroll','decorative arts','stained glass','lamp','museum','macro','roundel'],
  use:'Compare leaded glass on a lamp and a grapevine roundel by lining up their curved details.',
  interaction:'Pull sideways to separate the shade and turn the glass. Tap to pause at the separation. Arrow keys scrub and Enter replays.',
  defaults:{paper:'#0d1110',ink:'#040707',accent:'#aa9869',images:['@studio/2','@studio/6'],duration:5200}
}

export function mount(root,p,api){
  api.css(`
    .vitreous{display:block;width:100%;height:100%;user-select:none;touch-action:pan-y pinch-zoom;cursor:ew-resize}
    .vitreous:focus-visible{outline:2px solid var(--accent);outline-offset:-3px}
  `)
  const canvas=api.el('canvas',{class:'vitreous',role:'slider',tabindex:0,'aria-label':'Compare a lamp with a glass roundel','aria-valuemin':0,'aria-valuemax':100},root)
  const c=canvas.getContext('2d')
  const sources=p.images.map(src=>{
    const im=api.el('img',{src,alt:''})
    api.on(im,'load',()=>render())
    return im
  })
  const shade=new Path2D('M139 61 L143 78 Q159 79 161 89 L161 92 C206 105 232 122 222 155 Q222 170 211 172 C160 180 106 180 63 170 Q55 168 54 151 C48 132 66 110 116 93 L116 88 Q119 79 135 78 Z')
  const base=new Path2D('M118 177 L158 177 Q179 184 163 192 C160 209 189 222 184 250 Q196 291 166 293 L158 304 H104 L103 297 Q84 289 89 265 L95 253 C87 222 116 207 113 192 Q101 184 118 177 Z')
  const clamp=x=>Math.min(1,Math.max(0,x))
  const ease=(a,b,t)=>{const u=clamp((t-a)/(b-a));return u*u*(3-2*u)}
  const mix=(a,b,t)=>a+(b-a)*t
  const TAU=Math.PI*2
  let W=1,H=1,time=0,grab
  function picture(i,x,y,w,h){
    const pic=sources[i%sources.length]
    if(pic?.naturalWidth)c.drawImage(pic,x,y,w,h)
    else{c.fillStyle=p.accent;c.fillRect(x,y,w,h)}
  }
  function render(){
    const t=time,u=Math.min(W,H)
    const rise=ease(.01,.39,t),separate=ease(.19,.62,t),join=ease(.46,.93,t)
    const enlarge=ease(.72,.99,t)
    c.fillStyle=p.paper;c.fillRect(0,0,W,H)
    c.save()
    c.translate(W/2,H/2)
    const r=mix(.88*u,.414*u,join)+.043*u*enlarge
    const focal=.019*u*Math.sin(Math.PI*t)
    // The two outer zones continue to rotate after the central pane has settled.
    for(let i=2;i>=0;i--){
      const end=ease(.28+.099*i,.805+.081*i,t)
      const inner=[0,.48,.795][i]
      const outer=[.484,.799,1][i]
      const arc=r*(1+(1-end)*[0,.13,.24][i])
      c.save()
      c.translate(0,focal)
      c.rotate((1-end)*[.34,-.85,1.08][i])
      c.globalAlpha=i===0?separate:mix(.49,1,end)
      c.beginPath()
      c.arc(0,0,arc*outer,0,TAU)
      if(inner>0){c.moveTo(arc*inner,0);c.arc(0,0,arc*inner,0,TAU,true)}
      c.clip('evenodd')
      picture(1,-arc*170/131,-arc*167/131,arc*340/131,arc*327/131)
      c.restore()
    }
    const density=1-ease(.35,.8,t)
    if(density>0){
      const size=mix(.809*u,.996*u,rise)/243
      const lift=.108*u*rise+.59*u*separate
      const y0=-183*size
      c.save()
      c.globalAlpha=density
      c.scale(1,.17)
      const pool=c.createRadialGradient(0,.39*u/.17,0,0,.39*u/.17,.41*u)
      pool.addColorStop(0,'#000');pool.addColorStop(1,'#0000')
      c.fillStyle=pool;c.fillRect(-u,1.6*u,2*u,1.45*u)
      c.restore()
      for(const [part,sign] of [[base,1],[shade,-1]]){
        c.save()
        c.globalAlpha=density
        c.translate(-139*size,y0+sign*lift)
        c.scale(size,size)
        c.fillStyle=p.ink;c.shadowColor='#000d';c.shadowBlur=.05*u;c.shadowOffsetY=.023*u
        c.fill(part)
        c.shadowBlur=0;c.shadowOffsetY=0;c.shadowColor='transparent'
        c.clip(part)
        picture(0,0,0,267,340)
        c.restore()
      }
    }
    c.restore()
  }
  function seek(t){time=t;canvas.setAttribute('aria-valuenow',Math.round(100*t));render()}
  api.resize((w,h)=>{
    const ratio=Math.min(2,1700/Math.max(1,w,h))
    W=canvas.width=Math.max(1,Math.round(w*ratio));H=canvas.height=Math.max(1,Math.round(h*ratio));seek(time)
  })
  function play(){api.tween(p.duration,seek)}
  api.on(canvas,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    api.stop();canvas.setPointerCapture(e.pointerId)
    grab={id:e.pointerId,x:e.clientX,t:time,moved:false}
  })
  api.on(canvas,'pointermove',e=>{
    if(grab?.id!==e.pointerId)return
    const delta=e.clientX-grab.x
    if(Math.abs(delta)>3)grab.moved=true
    if(grab.moved)seek(clamp(grab.t+delta/(canvas.clientWidth*.68)))
  })
  api.on(canvas,'pointerup',e=>{
    if(grab?.id!==e.pointerId)return
    if(!grab.moved){
      const start=time,end=start<.315?.33:start<.99?1:0
      api.tween(1580,u=>seek(mix(start,end,ease(0,1,u))))
    }
    grab=null
  })
  api.on(canvas,'lostpointercapture',()=>grab=null)
  api.on(canvas,'keydown',e=>{
    if(e.key===' '||e.key==='Enter'){e.preventDefault();play();return}
    const step={ArrowLeft:-.05,ArrowRight:.05,ArrowUp:.05,ArrowDown:-.05,Home:-1,End:1}[e.key]
    if(step==null)return
    e.preventDefault();api.stop();seek(clamp(time+step))
  })
  return {seek,play}
}
