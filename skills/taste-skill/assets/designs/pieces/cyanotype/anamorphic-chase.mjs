export const meta = {
  id:'anamorphic-chase', title:'Anamorphic chase', kind:'transition',
  tags:['cinemascope','flare','exposure'],
  use:'Bridge two wide scenes with the travelling reflection of a practical light.',
  interaction:'The streak catches the image, opens a narrow field along its axis, then clears the last traces of the lens coating.',
  ratio:2,
  defaults:{paper:'#0b1425',ink:'#f8fff8',accent:'#689ce6',duration:1470}
}

export function mount(root,p,api) {
  const {from,to}=api
  api.css(`
    .field,.flare,.slit,.rake,.source,.ghost{position:absolute}
    .field,.flare{inset:0}
    .flare{pointer-events:none;mix-blend-mode:screen;overflow:hidden}
    .rake,.slit,.source,.ghost{transform:translate(-50%,-50%)}
    .rake{
      width:210%;height:8cqmin;transform-origin:50% 50%;
      background:radial-gradient(ellipse closest-side,var(--ink),var(--accent) 11%,transparent 100%);
      mask-image:linear-gradient(transparent,black 47% 54%,transparent)
    }
    .rake:before,.rake:after{
      content:'';position:absolute;left:0;right:0;top:50%;height:max(1px,.38cqmin);
      background:linear-gradient(90deg,transparent 7%,var(--accent) 29%,var(--ink) 44% 56%,var(--accent) 72%,transparent 92%)
    }
    .rake:after{top:64%;height:.18cqmin;opacity:.5}
    .source{height:56cqmin;width:56cqmin;
      background:radial-gradient(closest-side,var(--ink) 3%,color-mix(in srgb,var(--accent) 64%,var(--ink)) 12%,
        color-mix(in srgb,var(--accent) 22%,transparent) 43%,transparent 100%)}
    .ghost{aspect-ratio:1;border-radius:50%;
      background:radial-gradient(circle closest-side,transparent 63%,var(--accent) 96%,var(--ink) 98%,transparent)}
    .ghost:nth-child(even){
      border-radius:0;clip-path:polygon(25% 0,75% 0,100% 50%,75% 100%,25% 100%,0 50%);
      background:radial-gradient(var(--paper),var(--accent))
    }
    .slit{width:100%;height:1.6cqmin;background:linear-gradient(transparent,var(--accent),transparent);opacity:.62}
  `)
  const field=api.el('div',{class:'field'},root)
  field.appendChild(to)
  const flare=api.el('div',{class:'flare','aria-hidden':'true'},root)
  const glint=className=>api.el('div',{class:className},flare)
  const rake=glint('rake'),source=glint('source')
  const seams=[glint('slit'),glint('slit')]
  // Ghost distance is signed about the optical centre of the composition.
  const ghosts=[[-1.28,.34,.25],[-.93,.105,.29],[-.64,.055,.44],[-.22,.19,.15],[.39,.067,.25],[.64,.43,.105]]
    .map(([k,size,strength])=>({k,size,strength,node:glint('ghost')}))
  const position=(node,x,y,r=0)=>{
    node.style.left=x+'px'
    node.style.top=y+'px'
    node.style.transform='translate(-50%,-50%) rotate('+r+'rad)'
  }
  const ramp=t=>.5-.5*Math.cos(Math.PI*Math.min(1,Math.max(0,t)))
  let w=1,h=1,last=0
  function seek(t) {
    last=t
    from.inert=t>.5
    to.inert=t<=.5
    field.style.pointerEvents=to.inert?'none':'auto'
    field.style.backgroundColor=t===0||t===1?'transparent':'var(--paper)'
    from.style.opacity=t===1?'0':'1'
    if (t===0||t===1) {
      flare.style.opacity='0'
      field.style.opacity=String(t)
      field.style.clipPath=from.style.filter=to.style.filter=to.style.transform='none'
      return
    }
    const a=ramp(t),open=ramp((t-.18)/.77),hot=ramp(t/.29)*ramp((1-t)/.38)
    const s=Math.min(w,h)
    const x=(1.16-1.32*a)*w,y=h*(.37+.22*a)
    const tilt=(-.213+.19*a)*s/w
    const centre=h*.5+.062*h*(1-a)
    const half=h*.91*open*open
    const flareY=centre+(x-w*.5)*tilt
    // Differential spread at either end gives the slit a fan-shaped entrance.
    const corners=[]
    for (const sign of [-1,1]) {
      const left=centre-.5*w*tilt+sign*half*(1-.28*(1-a))
      const right=centre+.5*w*tilt+sign*half*(1+.28*(1-a))
      const edge=['0px '+left+'px',w+'px '+right+'px']
      corners.push(...(sign<0?edge:edge.reverse()))
      position(seams[sign<0?0:1],.5*w,(left+right)*.5,Math.atan2(right-left,w))
    }
    field.style.opacity=open?'1':'0'
    field.style.clipPath='polygon('+corners.join(',')+')'
    to.style.transform='scaleY('+(1+.125*(1-open))+') scaleX('+(1+.32*(1-open))+')'
    to.style.filter='brightness('+(1+.32*hot)+')'
    from.style.filter='brightness('+(1-.32*hot)+')'
    flare.style.opacity=String(hot)
    position(source,x,flareY)
    position(rake,x,flareY,Math.atan(tilt))
    for (const ghost of ghosts) {
      const offset=(x-.5*w)*ghost.k
      position(ghost.node,.5*w+offset,h*.5+(y-h*.5)*ghost.k+offset*tilt,.25+ghost.k*a)
      ghost.node.style.width=(ghost.size*s)+'px'
      ghost.node.style.opacity=String(ghost.strength)
    }
  }
  api.resize((x,y)=>{w=Math.max(1,x);h=Math.max(1,y);seek(last)})
  return {seek,play:()=>api.tween(p.duration,seek)}
}
