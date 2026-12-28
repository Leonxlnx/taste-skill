export const meta={
  id:'wave-confluence',title:'Wave confluence',kind:'component',ratio:1.55,
  tags:['interference','wave','mathematics','optical art'],
  use:'Superimpose two equal triangular wave trains. Each point in the field is the average of both radial signals.',
  interaction:'Move either source freely. Tap to place the nearer one, use arrows to nudge the focused source, or press Enter to reset it.',
  defaults:{paper:'#e8f4ec',ink:'#28205c',accent:'#fa795a',sources:[[.308,.604],[.691,.389]],wavelength:.092,duration:4650}
}

export function mount(root,p,api){
  api.css('.pool,.pool svg{position:absolute;inset:0;width:100%;height:100%}.pool{isolation:isolate;user-select:none;cursor:crosshair;touch-action:pan-y}.node{position:absolute;transform:translate(-50%,-50%);background:transparent;display:grid;place-items:center;cursor:grab;width:max(29px,7cqmin);height:max(29px,7cqmin);padding:0;touch-action:none;border:0;border-radius:50%}.node::after{content:"";width:2.8cqmin;height:2.8cqmin;min-width:7px;min-height:7px;border-radius:50%;background:var(--accent);box-shadow:0 0 0 max(1px,.27cqmin) var(--paper)}.node:active{cursor:grabbing}.node:focus-visible{outline:2px solid var(--paper);outline-offset:-3px}')
  const clamp=k=>Math.min(.975,Math.max(.025,k))
  const wave=Math.min(.5,Math.max(.026,Number(p.wavelength)||.092))
  const positions=meta.defaults.sources.map((v,i)=>v.map((d,k)=>{
    const u=Number(p.sources?.[i]?.[k])
    return Number.isFinite(u)?clamp(u):d
  }))
  const pool=api.el('div',{class:'pool',role:'group','aria-label':'Two equal wave sources. Wavelength '+(100*wave).toFixed(1)+' percent of the shorter dimension.'},root)
  const svg=api.svg('svg',{'aria-hidden':true,'color-interpolation':'sRGB'},pool)
  const defs=api.svg('defs',{},svg)
  const sources=positions.map(([x,y],i)=>{
    const id='confluence-'+i
    const grad=api.svg('radialGradient',{id,spreadMethod:'repeat',gradientUnits:'userSpaceOnUse'},defs)
    for(const [offset,c] of [[0,'ink'],[.5,'paper'],[1,'ink']])api.svg('stop',{offset,'stop-color':'var(--'+c+')'},grad)
    api.svg('rect',{width:'100%',height:'100%',fill:'url(#'+id+')',opacity:i?.5:1},svg)
    const handle=api.el('button',{class:'node',type:'button','aria-keyshortcuts':'ArrowUp ArrowDown ArrowLeft ArrowRight Enter'},pool)
    return {x,y,grad,handle,i}
  })
  let w=1,h=1
  function move(src,x,y){
    src.x=clamp(x);src.y=clamp(y)
    src.handle.style.left=100*src.x+'%'
    src.handle.style.top=100*src.y+'%'
    src.handle.setAttribute('aria-label','Wave source '+(src.i+1)+', '+Math.round(src.x*100)+' percent across, '+Math.round(src.y*100)+' percent down. Arrows move, Enter resets.')
    src.grad.setAttribute('cx',src.x*w)
    src.grad.setAttribute('cy',src.y*h)
  }
  api.resize((width,height)=>{
    w=Math.max(1,width);h=Math.max(1,height)
    svg.setAttribute('viewBox','0 0 '+w+' '+h)
    sources.forEach(src=>{src.grad.setAttribute('r',Math.min(w,h)*wave);move(src,src.x,src.y)})
  })
  function place(src,x,y){
    const fromX=src.x,fromY=src.y
    api.tween(485,t=>{
      const k=.5-.5*Math.cos(t*Math.PI)
      move(src,fromX+k*(x-fromX),fromY+k*(y-fromY))
    })
  }
  function locate(e){
    const b=pool.getBoundingClientRect()
    return [(e.clientX-b.left)/w,(e.clientY-b.top)/h]
  }
  let held=null,chosen=null,offsetX=0,offsetY=0
  api.on(pool,'pointerdown',e=>{
    if(e.button!==0||held!==null)return
    api.stop()
    const [x,y]=locate(e)
    const hit=sources.find(s=>s.handle===e.target)
    const distance=s=>Math.hypot(w*(s.x-x),h*(s.y-y))
    const [a,b]=sources
    chosen=hit||(distance(a)<distance(b)?a:b)
    held=e.pointerId
    offsetX=hit?x-hit.x:0
    offsetY=hit?y-hit.y:0
    ;(hit?.handle||pool).setPointerCapture(held)
    if(!hit)place(chosen,x,y)
  })
  api.on(pool,'pointermove',e=>{
    if(held!==e.pointerId)return
    api.stop()
    const [x,y]=locate(e)
    move(chosen,x-offsetX,y-offsetY)
  })
  api.on(pool,'lostpointercapture',()=>{held=null;chosen=null})
  sources.forEach(src=>{
    api.on(src.handle,'click',e=>{if(e.detail===0)place(src,...positions[src.i])})
    api.on(src.handle,'keydown',e=>{
      const d=e.shiftKey?.05:.01
      const step={ArrowLeft:[-d,0],ArrowRight:[d,0],ArrowUp:[0,-d],ArrowDown:[0,d]}[e.key]
      if(step){e.preventDefault();api.stop();move(src,src.x+step[0],src.y+step[1])}
    })
  })
  function seek(t){
    const k=.5-.5*Math.cos(Math.PI*t)
    sources.forEach((src,i)=>{
      const [x,y]=positions[i],sign=i?1:-1
      move(src,.5+(x-.5)*k+sign*.063*Math.sin(k*Math.PI*2),
        .5+(y-.5)*k+sign*.22*(1-k)*Math.cos(k*Math.PI*1.35))
    })
  }
  return {seek,play(){api.tween(p.duration,seek)}}
}
