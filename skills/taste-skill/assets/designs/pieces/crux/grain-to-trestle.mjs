export const meta={
  id:'grain-to-trestle',title:'Grain to trestle',kind:'component',ratio:1.55,
  tags:['scroll','furniture','wood','joinery','product','exploded view','material','stool'],
  use:'Carry a wood sample through an exploded view of a stool and on to a studio photograph of the piece.',
  interaction:'Pull to the right to seat the joints or left to separate them. Tap for an assembly stage. Arrows scrub the pieces and Enter replays.',
  defaults:{paper:'#d3d4d0',ink:'#28251f',accent:'#aa7946',images:['@atelier/0','@material/9'],duration:5100}
}

export function mount(root,p,api){
  api.css(`
    .joinery{display:block;width:100%;height:100%;cursor:ew-resize;touch-action:pan-y pinch-zoom;user-select:none}
    .joinery:focus-visible{outline:2px solid var(--ink);outline-offset:-3px}
  `)
  const canvas=api.el('canvas',{class:'joinery',tabindex:0,role:'slider','aria-label':'Assemble the wooden stool','aria-valuemin':0,'aria-valuemax':100},root)
  const c=canvas.getContext('2d')
  const sources=p.images.map(src=>{
    const im=api.el('img',{src,alt:''})
    api.on(im,'load',()=>render())
    return im
  })
  const clamp=x=>Math.min(1,Math.max(0,x))
  const ease=(a,b,t)=>{const u=clamp((t-a)/(b-a));return u*u*(3-2*u)}
  const mix=(a,b,u)=>a+(b-a)*u
  const parts=[
    // source contours in the square studio photograph
    ['M146 159 L181 162 L178 181 L348 183 L306 548 L139 603 L108 598 Z',225,377,-.376,.012,-.072,-.157,.054,0],
    ['M241 340 L380 347 L389 423 L232 407 L212 383 Z',300,381,.089,.129,1.52,0,.067,1],
    ['M351 162 L392 163 L395 186 L549 180 L595 589 L450 658 L412 653 Z',468,409,.377,-.024,.112,.156,.036,0],
    ['M97 140 L602 137 L602 178 L395 187 L392 163 L352 162 L354 185 L179 182 L181 161 L146 158 L145 182 L97 181 Z',349,162,-.061,-.075,1.57,0,-.102,2]
  ].map(([d,...pose])=>[new Path2D(d),...pose])
  let W=1,H=1,time=0,grab
  function render(){
    const t=time,u=Math.min(W,H)
    const release=ease(.03,.33,t),rise=ease(.29,.64,t),land=ease(.71,.95,t)
    const photo=sources[0],wood=sources[1%sources.length]
    const scale=mix(u*1.075,u*(.87+.166*land),release)/680
    const square=680*scale
    const centerY=H*.5-43*scale*(1-land)
    const surface=c.createLinearGradient(0,H,0,0)
    surface.addColorStop(0,p.paper);surface.addColorStop(1,'#f1f0eb')
    c.fillStyle=surface;c.fillRect(0,0,W,H)
    if(photo?.naturalWidth&&land>0){
      c.save();c.globalAlpha=land
      const x=(W-square)/2,y=centerY-square/2
      const iw=photo.naturalWidth,ih=photo.naturalHeight
      c.drawImage(photo,x,y,square,square)
      if(x>0){
        c.drawImage(photo,0,0,iw*.055,ih,0,y,x+.2,square)
        c.drawImage(photo,iw*.945,0,iw*.055,ih,W-x-.2,y,x+.2,square)
      }
      if(y>0)c.drawImage(photo,0,0,iw,ih*.035,0,0,W,y+.2)
      if(y+square<H)c.drawImage(photo,0,ih*.984,iw,ih*.016,0,y+square-.2,W,H-y-square+.2)
      c.restore()
    }
    for(const [outline,px,py,fx,fy,tilt,offsetX,offsetY,order] of parts){
      const lock=ease(.34+.106*order,.655+.087*order,t)
      const grain=.17+.83*ease(.112+.06*order,.48+.042*order,t)
      const swing=Math.sin(lock*Math.PI)
      const finalX=W*.5+(px-340)*scale,finalY=centerY+(py-340)*scale
      const ex=finalX+offsetX*u,ey=finalY+offsetY*u
      const edge=Math.min(1,Math.max(W,H)/u*.805)
      const flatX=W*.5+(W>H?fx*edge:fy)*u
      const flatY=H*.5+(W>H?fy:fx*edge)*u
      const x=mix(mix(flatX,ex,release),finalX,lock)
      const y=mix(mix(flatY,ey,release),finalY,lock)-.026*u*swing
      const angle=(tilt+(W>H?0:Math.PI/2))*(1-release)+.08*Math.sin(order*2.7+1)*swing
      c.save()
      c.translate(x,y);c.rotate(angle)
      const factor=scale*(1+.082*swing)
      c.scale(factor,factor);c.translate(-px,-py)
      c.save()
      c.shadowBlur=u*(.02+.047*release)*(1-land)
      c.shadowColor='rgba(25,15,7,'+(.35*(1-land))+')'
      c.shadowOffsetX=-.012*u*(1-land);c.shadowOffsetY=.03*u*(1-land)
      c.fillStyle=p.ink;c.fill(outline);c.restore()
      c.clip(outline)
      c.fillStyle=p.accent;c.fillRect(0,0,680,680)
      if(wood?.naturalWidth)c.drawImage(wood,-94+order*36,-18,784,720)
      if(photo?.naturalWidth){
        c.globalAlpha=grain
        c.drawImage(photo,0,0,680,680)
      }
      c.restore()
    }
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
    if(e.pointerId!==grab?.id)return
    const dx=e.clientX-grab.x
    if(Math.abs(dx)>3)grab.moved=true
    if(grab.moved)seek(clamp(grab.t+dx/(canvas.clientWidth*.69)))
  })
  api.on(canvas,'pointerup',e=>{
    if(e.pointerId!==grab?.id)return
    if(!grab.moved){
      const from=time,to=time<.325?.34:time<.99?1:0
      api.tween(1650,u=>seek(mix(from,to,ease(0,1,u))))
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
