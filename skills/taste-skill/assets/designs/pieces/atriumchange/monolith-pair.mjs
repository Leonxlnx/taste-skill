export const meta = {
  id:'monolith-pair', title:'Monolith pair', kind:'transition',
  tags:['staging','exhibition','perspective','installation'],
  use:'Stage a photographic diptych or move between two full-length portraits.',
  interaction:'The view pulls out of one freestanding print. A second print glides past it in the foreground and turns square to the viewer.',
  ratio:1.55,
  defaults:{paper:'#192628',ink:'#46605f',accent:'#dde5d7',duration:2110}
}

export function mount(root,p,api) {
  const {from,to}=api
  api.css(`
    .room,.room>*{position:absolute;inset:0;pointer-events:none}
    .room{background:linear-gradient(109deg,var(--ink),var(--paper) 78%)}
    .day{background:linear-gradient(119deg,transparent 11%,var(--accent) 12%,var(--accent) 25%,transparent 26%,transparent 28%,var(--accent) 29%,var(--accent) 52%,transparent 53%);
      filter:blur(1.7cqmin);opacity:.27}
    .room .floor{top:64%;background:linear-gradient(170deg,#0c131647,transparent 80%),
        linear-gradient(98deg,var(--ink),var(--accent) 55%,var(--ink));opacity:.66}
    .room .contact{inset:auto auto 0 0;width:100%;height:4%;
      transform-origin:50% 50%;background:radial-gradient(ellipse closest-side,#020e0eae 0%,transparent);filter:blur(.77cqmin)}
    .room .cast{background:linear-gradient(185deg,var(--paper),transparent 90%);opacity:.52;
      filter:blur(.48cqmin);height:44%;top:0;transform-origin:50% 0}
    .print{background:var(--paper);transform-origin:50% 100%}
    .print::after{content:"";position:absolute;inset:0;pointer-events:none;
      background:linear-gradient(100deg,var(--accent),transparent 37%,#07181859 96%);
      opacity:var(--turn)}
  `)
  const room=api.el('div',{class:'room','aria-hidden':'true'},root)
  const el=name=>api.el('div',{class:name},room)
  const day=el('day')
  el('floor')
  const works=[from,to].map((node,i)=>{
    node.classList.add('print')
    node.style.zIndex=String(i+1)
    return {node,shadow:el('cast'),base:el('contact')}
  })
  const ease=(t,a,b)=>{
    const x=Math.min(1,Math.max(0,(t-a)/(b-a)))
    return x*x*x*(10+x*(6*x-15))
  }

  function place({node,shadow,base},x,y,size,angle) {
    const c=Math.cos(angle*Math.PI/180)*size
    node.style.transform=angle===0&&size===1?'none':
      `translate(${x}%,${y}%) perspective(158cqmax) rotateY(${angle}deg) scale(${size})`
    node.style.setProperty('--turn',Math.min(.33,Math.abs(angle)/98))
    const offset=-Math.sin(angle*Math.PI/180)*1.24
    node.style.boxShadow=`${offset}cqmin 0 0 var(--ink)`
    shadow.style.top=100+y+'%'
    shadow.style.transform=`translateX(${x}%) skewX(34deg) scaleX(${c})`
    base.style.bottom=-y-2+'%'
    base.style.transform=`translateX(${x}%) scaleX(${c*1.35})`
  }

  function seek(t) {
    const pull=ease(t,.005,.42)
    const leave=ease(t,.44,.88)
    const enter=ease(t,.06,.656)
    const approach=ease(t,.61,.999)
    const travel=ease(t,.32,.73)
    const pause=ease(t,.005,.195)*(1-ease(t,.81,.999))
    day.style.transform=`translateX(${22-49*ease(t,.01,.99)}%) scale(1.5)`
    room.style.opacity=pause
    // The far print turns back toward the exit behind the nearer one.
    // Their feet stay on separate tracks throughout the crossing.
    place(works[0],-18*pull+122*leave,-31*pull-3*leave,
      1-.44*pull-.128*leave,32*pull-75*leave)
    place(works[1],112-121*enter+9*approach,-9*enter+9*approach,
      .712-.047*enter+.335*approach,-51+30*travel+21*approach)
    const overlap=ease(t,.39,.49)*(1-ease(t,.644,.714))
    if(overlap) to.style.boxShadow+=`, -1.6cqmin .5cqmin 2.5cqmin rgb(8 28 33 / ${.36*overlap})`
    from.style.visibility=t===1?'hidden':'visible'
    to.style.visibility=t===0?'hidden':'visible'
    from.inert=t>=.51
    to.inert=t<.51
    from.style.pointerEvents=from.inert?'none':'auto'
    to.style.pointerEvents=to.inert?'none':'auto'
    from.style.opacity=t===1?0:1
    to.style.opacity=t===0?0:1
  }

  seek(0)
  return {seek,play(){api.tween(p.duration,seek)}}
}
