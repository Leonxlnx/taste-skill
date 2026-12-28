export const meta={
  id:'corner-true',title:'Corner true',kind:'component',ratio:1.41,
  tags:['perspective','architecture','photography','elevation'],
  use:'Unfold an image of a street corner into two elevations. The two planes have independent perspective corrections.',
  interaction:'Pull either roof corner outwards or tap its side to flatten it. Tab to a plane and use arrows, Home or End to set its projection.',
  defaults:{images:['@city/1'],paper:'#dde836',ink:'#101110',accent:'#ffffff',leftDrop:.25,rightDrop:.229,apex:.031,duration:3900}
}

export function mount(root,p,api){
  api.css(`
    .hinge{position:absolute;inset:0;isolation:isolate;overflow:hidden;user-select:none;touch-action:pan-y;cursor:ew-resize}
    .face{position:absolute;transform-origin:0 0;overflow:hidden;backface-visibility:visible;background:var(--ink);pointer-events:none}
    .face img{position:absolute;top:0;width:200%;height:100%;left:-100%;pointer-events:none;object-fit:fill}
    .face.west img{transform:scaleX(-1)}
    .guides{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
    .handle{position:absolute;transform:translate(-50%,-50%);width:max(32px,5cqmin);aspect-ratio:1;border-radius:50%;display:grid;place-items:center;cursor:grab}
    .handle:active{cursor:grabbing}
    .handle::before{content:'';border-radius:50%;width:max(14px,2.4cqmin);height:max(14px,2.4cqmin);background:var(--paper);border:1.75px solid var(--ink);box-shadow:inset 0 0 0 3px var(--paper),inset 0 0 0 15px var(--ink)}
    .handle:focus-visible{outline:2px solid var(--ink);outline-offset:-1px;background:var(--accent)}
    .handle:focus-visible::before,.handle:hover::before{background:var(--accent);box-shadow:inset 0 0 0 3px var(--accent),inset 0 0 0 15px var(--ink)}
  `)
  const {svg}=api,{ink,accent}=p
  const scene=api.el('div',{class:'hinge'},root)
  const clamp=(v,l=0,h=1)=>Math.max(l,Math.min(h,v))
  const top=clamp(Number(p.apex)||0,0,.32)
  const faces=[-1,1].map((s,i)=>{
    const plane=api.el('div',{class:'face '+(i?'east':'west')},scene)
    if(p.images?.length)api.el('img',{src:p.images[0],alt:'',draggable:'false'},plane)
    const drop=clamp(Number(i?p.rightDrop:p.leftDrop)||0,0,.45)
    plane.style.clipPath=`polygon(0 ${top*100}%,100% ${(top+drop)*100}%,100% 100%,0 100%)`
    return {s,plane,drop,g:i?.105:.122,q:i?.46:.08}
  })
  const diagram=svg('svg',{class:'guides','aria-hidden':'true'},scene)
  function line(color,width,opacity,dash){
    return svg('path',{stroke:color,fill:'none','stroke-width':width,opacity,'stroke-dasharray':dash},diagram)
  }
  const plumb=line(ink,1.05,.74),seam=line(accent,1.05,.8)
  const pin=svg('circle',{fill:ink},diagram)
  faces.forEach((f,i)=>{
    f.ruler=line(ink,1,.69)
    f.grid=line(ink,.9,.57,'4 4')
    f.eave=line(ink,1.2,1)
    f.guide=line(accent,.95,.93)
    f.control=api.el('div',{class:'handle',role:'slider',tabindex:'0','aria-label':(i?'Right':'Left')+' facade correction','aria-valuemin':'0','aria-valuemax':'100'},scene)
  })
  let w=0,h=0,W=0,H=0,X=0,Y=0,grab
  function draw(){
    if(!W||!H)return
    for(const f of faces){
      const {g,q,drop,s}=f
      const expanded=.69+.31*q
      const k=expanded*(1-q*g)
      const shear=q*drop
      // Source u is measured outwards from the common arris. A homogeneous
      // divide straightens the diminishing courses without splitting the image.
      const m=[s*k,-H*shear/W,0,-q*g/W, 0,1,0,0, 0,0,1,0, 0,-H*top,0,1]
      f.plane.style.transform='matrix3d('+m.join(',')+')'
      const px=(u,v)=>[X+s*W*k*u/(1-q*g*u),Y+H*(v-top-shear*u)/(1-q*g*u)]
      const [x,y]=px(1,top+drop)
      f.control.style.left=x+'px';f.control.style.top=y+'px'
      f.control.setAttribute('aria-valuenow',Math.round(100*q))
      const A=X+s*W,B=X+s*W*.69,C=Y+H*drop
      const baseline=Y-h*.056
      f.grid.setAttribute('d',`M${A} ${h}V${baseline}M${B} ${Y}V${C}L${X} ${Y}M${X} ${Y}H${A}`)
      f.ruler.setAttribute('d',`M${A} ${Y+7}v-14M${A-7} ${Y}h14M${B} ${C}Q${X+s*W*.866} ${Y+H*drop*.525} ${A} ${Y}`)
      f.eave.setAttribute('d',`M${X} ${Y}L${x} ${y}V${h}`)
      let d=''
      for(const v of [.105,.476,.854]){
        const to=v+drop-g*(v-top)
        d+=`M${px(0,v)}L${px(1,to)}`
      }
      f.guide.setAttribute('d',d)
    }
  }
  api.resize((width,height)=>{
    w=width;h=height;X=w/2;W=w*.451
    // Each face is half an image. Keep the two image planes in registration.
    H=Math.max(h*1.24,w*.872)
    Y=Math.max(26,h*.125)
    for(const {plane} of faces){
      Object.assign(plane.style,{width:W+'px',height:H+'px',left:X+'px',top:Y+'px'})
    }
    diagram.setAttribute('viewBox',`0 0 ${Math.max(1,w)} ${Math.max(1,h)}`)
    plumb.setAttribute('d',`M${X} 0V${Y}M${X-7} ${Y-14}h14`)
    seam.setAttribute('d',`M${X} ${Y}V${h}`)
    pin.setAttribute('cx',X);pin.setAttribute('cy',Y);pin.setAttribute('r',Math.max(2.7,w*.004))
    draw()
  })
  function slide(f,to){
    const from=f.q
    api.tween(660,t=>{f.q=from+(to-from)*(.5-.5*Math.cos(t*Math.PI));draw()})
  }
  api.on(scene,'pointerdown',e=>{
    if(e.button!==0||grab)return
    api.stop()
    const b=scene.getBoundingClientRect()
    const f=faces[Number(e.clientX-b.left>b.width*.5)]
    grab={f,x:e.clientX,id:e.pointerId,q:f.q,moved:false}
    scene.setPointerCapture(e.pointerId)
  })
  api.on(scene,'pointermove',e=>{
    if(e.pointerId!==grab?.id)return
    const d=e.clientX-grab.x
    if(Math.abs(d)<3&&!grab.moved)return
    grab.moved=true
    const f=grab.f;f.q=clamp(grab.q+d*f.s/(.31*W))
    draw()
  })
  api.on(scene,'pointerup',e=>{
    if(e.pointerId!==grab?.id)return
    const {f,moved}=grab
    if(!moved)slide(f,f.q<.55?1:0)
    grab=null
  })
  api.on(scene,'lostpointercapture',()=>{grab=null})
  faces.forEach(f=>api.on(f.control,'keydown',e=>{
    const v={ArrowRight:f.q+f.s*.08,ArrowLeft:f.q-f.s*.08,ArrowUp:f.q+.08,ArrowDown:f.q-.08,Home:0,End:1,' ':f.q<.55?1:0}[e.key]
    if(typeof v!=='number')return
    api.stop();e.preventDefault();f.q=clamp(v);draw()
  }))
  const ease=t=>.5-.5*Math.cos(Math.PI*clamp(t))
  function seek(t){faces[0].q=ease(t/.64);faces[1].q=ease((t-.3)/.7);draw()}
  return {seek,play(){api.tween(p.duration,seek)}}
}
