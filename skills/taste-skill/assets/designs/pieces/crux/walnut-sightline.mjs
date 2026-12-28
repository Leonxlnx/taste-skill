export const meta={
  id:'walnut-sightline',title:'Walnut sightline',kind:'component',ratio:1.75,
  tags:['scroll','interiors','perspective','architecture','triptych','camera','room'],
  use:'Move from three interior studies to a walk between their joined walls and into the reading room.',
  interaction:'Pull sideways to track through the rooms. Tap to stop at the corner and again to enter. Arrows scrub the camera and Enter replays.',
  defaults:{paper:'#18130f',ink:'#080604',accent:'#b5987e',duration:5500,
    images:['@rooms/0','@rooms/6','@rooms/5']}
}
export function mount(root,p,api){
  api.css(`
    .study{position:absolute;inset:0;touch-action:pan-y pinch-zoom;cursor:ew-resize;overflow:hidden;user-select:none;isolation:isolate}
    .study:focus-visible{outline:2px solid var(--accent);outline-offset:-3px}
    .bay,.bay img,.light,.return,.tile{position:absolute;left:0;top:0;pointer-events:none}
    .bay{transform-origin:0 0;background:var(--ink)}
    .tile,.return,.light,.bay img{width:100%;height:100%}
    .bay img{object-fit:cover}
    .tile{overflow:hidden}
    .return{top:100%;transform:scaleY(-1);mask-image:linear-gradient(to top,#000,transparent 37%);overflow:hidden}
    .light{background:linear-gradient(90deg,var(--ink),transparent 16%,transparent 84%,var(--ink))}
    .ground{position:absolute;inset:0;background:linear-gradient(180deg,var(--ink),var(--paper) 22%,var(--paper) 70%,var(--accent) 115%);pointer-events:none}
  `)
  const room=api.el('div',{class:'study',tabindex:0,role:'slider','aria-label':'Walk between interior photographs','aria-valuemin':0,'aria-valuemax':100},root)
  const ground=api.el('div',{class:'ground'},room)
  const walls=[-1,0,1].map((side,i)=>{
    const plane=api.el('div',{class:'bay'},room)
    const face=api.el('div',{class:'tile'},plane)
    const reflection=api.el('div',{class:'return'},plane)
    const pictures=[face,reflection].map(holder=>api.el('img',{src:p.images[i%p.images.length],alt:'',draggable:false},holder))
    const light=api.el('div',{class:'light'},plane)
    return {side,plane,pictures,reflection,light}
  })
  let w=1,h=1,time=0,press
  const clamp=x=>Math.max(0,Math.min(1,x))
  const smooth=(a,b,t)=>{const u=clamp((t-a)/(b-a));return u*u*(3-2*u)}
  const mix=(a,b,t)=>a+(b-a)*t
  function seek(t){
    time=t
    room.setAttribute('aria-valuenow',Math.round(100*t))
    const approach=smooth(0,.41,t),hinge=smooth(.15,.55,t),track=smooth(.47,.98,t)
    const eye=smooth(.05,.46,t)-smooth(.44,.9,t)
    const stand=.5*h-.042*h*eye
    const center=w*(.5+.113*eye-.047*Math.sin(2*Math.PI*t))
    const hw=w*(.222-.072*hinge+.377*track)
    const vh=h*(.814-.219*hinge+.452*track)
    const depth=1+1.04*hinge-.46*track
    const width=Math.min(w*.28,h*.54)
    const lip=mix(width,.35*w,hinge)+.07*w*track
    const gap=(1-approach)*w*.009
    ground.style.opacity=.16+.62*hinge-.6*track
    for(const {side,plane,pictures,reflection,light} of walls){
      const offset=side*h*.105*(1-approach)
      const x0=side<0?center-hw-lip-gap:side>0?center+hw+gap:center-hw
      const x1=side<0?center-hw-gap:side>0?center+hw+lip+gap:center+hw
      const l=side<0?depth:1,r=side>0?depth:1
      const y0=stand-.5*vh*l+offset,y1=stand-.5*vh*r+offset
      const bw=side===0?2*hw:Math.max(width,.29*vh)
      const bh=vh
      // Parallel vertical edges share one vanishing point. 1/z at each
      // outside edge keeps the texture attached as each wall turns.
      const q=l/r
      plane.style.width=bw+'px';plane.style.height=bh+'px'
      const matrix=[(q*x1-x0)/bw,(q*y1-y0)/bw,0,(q-1)/bw,0,l,0,0,0,0,1,0,x0,y0,0,1]
      plane.style.transform='matrix3d('+matrix.join(',')+')'
      const pan=side*(1-hinge)*.055+side*.082*eye
      for(const img of pictures)img.style.transform='translateX('+pan*100+'%) scale('+(1.01+Math.abs(pan)*2+.07*(1-track))+')'
      reflection.style.opacity=.41*hinge*(1-track)
      light.style.opacity=side?.41*hinge+.18:.19*hinge*(1-track)
      plane.style.filter='brightness('+(1-Math.abs(side)*hinge*.24)+')'
    }
  }
  api.resize((width,height)=>{w=Math.max(1,width);h=Math.max(1,height);seek(time)})
  function play(){api.tween(p.duration,seek)}
  api.on(room,'pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    api.stop();room.setPointerCapture(e.pointerId)
    press={id:e.pointerId,x:e.clientX,t:time,moved:false}
  })
  api.on(room,'pointermove',e=>{
    if(e.pointerId!==press?.id)return
    const distance=e.clientX-press.x
    if(Math.abs(distance)>3)press.moved=true
    if(press.moved)seek(clamp(press.t+distance/(w*.68)))
  })
  api.on(room,'pointerup',e=>{
    if(e.pointerId!==press?.id)return
    if(!press.moved){
      const a=time,b=a<.49?.5:a<.99?1:0
      api.tween(1900,u=>seek(mix(a,b,smooth(0,1,u))))
    }
    press=null
  })
  api.on(room,'lostpointercapture',()=>press=null)
  api.on(room,'keydown',e=>{
    if(e.key===' '||e.key==='Enter'){e.preventDefault();play();return}
    const step={ArrowLeft:-.05,ArrowRight:.05,ArrowUp:.05,ArrowDown:-.05,Home:-1,End:1}[e.key]
    if(step==null)return
    e.preventDefault();api.stop();seek(clamp(time+step))
  })
  return {seek,play}
}
