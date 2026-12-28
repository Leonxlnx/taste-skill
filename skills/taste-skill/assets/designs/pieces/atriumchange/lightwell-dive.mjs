export const meta = {
  id:'lightwell-dive', title:'Lightwell dive', kind:'transition',
  tags:['architecture','skylight','depth','perspective'],
  use:'Move from an exterior view to a room, a courtyard or a detail.',
  interaction:'A slit in the roof widens as the viewpoint passes through the lightwell.',
  ratio:1.55,
  defaults:{paper:'#151c23',ink:'#536579',accent:'#faf4dd',duration:1720}
}

export function mount(root,p,api) {
  const {from,to} = api
  api.css(`
    .recess,.recess>*{position:absolute;inset:0}
    .recess{background:var(--paper)}
    .shaft{pointer-events:none}
    .jamb{background:linear-gradient(98deg,var(--paper),var(--ink) 82%,var(--paper))}
    .head{background:linear-gradient(167deg,var(--paper) 10%,var(--ink) 96%)}
    .sun{background:linear-gradient(107deg,var(--ink),var(--accent) 84%)}
    .sill{background:linear-gradient(13deg,var(--ink) 15%,var(--accent) 77%)}
    .soffit{background:linear-gradient(125deg,#101723a6,#13182055)}
    .bounce{background:linear-gradient(65deg,transparent 35%,var(--accent))}
    .lip{background:var(--accent)}
    .inside{position:absolute;inset:0;pointer-events:none;background:
      linear-gradient(116deg,var(--paper),transparent 64%)}
  `)
  const shade=api.el('div',{class:'inside','aria-hidden':'true'},root)
  const hull=api.el('div',{class:'recess shaft','aria-hidden':'true'},root)
  const surface=name=>api.el('div',{class:name},hull)
  const planes=['head','sun','sill','jamb'].map(surface)
  const shadow=surface('soffit'), light=surface('bounce'), lip=surface('lip')
  const view=api.el('div',{class:'recess'},root)
  view.appendChild(to)
  const curve=x=>x*x*(3-2*x)
  const phase=(x,a,b)=>curve(Math.max(0,Math.min(1,(x-a)/(b-a))))
  const mix=(a,b,k)=>a.map((v,i)=>v+(b[i]-v)*k)
  const crop=(el,pts)=>el.style.clipPath=`polygon(${pts.map(([x,y])=>x+'% '+y+'%').join(',')})`

  function seek(t) {
    from.inert=t>=.5
    to.inert=t<.5
    from.style.pointerEvents=from.inert?'none':'auto'
    view.style.pointerEvents=to.inert?'none':'auto'
    from.style.opacity=t===1?0:1
    to.style.opacity=t===0?0:1
    from.style.visibility=t===1?'hidden':'visible'
    to.style.visibility=t===0?'hidden':'visible'
    const drift=phase(t,0,.83)
    const w=phase(t,.17,.84), h=phase(t,.06,.93)
    const dive=phase(t,.23,1)
    const open=phase(t,.12,.19)*(1-phase(t,.84,.93))
    const vx=62-12*w, vy=40+10*h
    const width=62*w, height=65*h
    const pitch=20*w*(1-w), yaw=23*h*(1-h)
    const inner=[
      [vx-width+pitch,vy-height-yaw],
      [vx+width,vy-height+yaw],
      [vx+width-pitch,vy+height-yaw*.3],
      [vx-width,vy+height+yaw*.5]
    ]
    // The four planes meet at a vanishing point that travels across the opening.
    const eye=[vx+(.52-dive)*width,vy+(.73-dive)*height]
    const outer=inner.map(pt=>mix(eye,pt,1.31-.17*dive))
    crop(hull,outer)
    planes.forEach((plane,i)=>{
      const j=(i+1)%4
      crop(plane,[outer[i],outer[j],inner[j],inner[i]])
    })
    crop(shadow,[outer[1],mix(outer[1],outer[2],.24+.52*dive),mix(inner[1],inner[2],.06+.34*dive),inner[1]])
    crop(light,[outer[2],mix(outer[2],outer[3],.28+.5*dive),mix(inner[2],inner[3],.16+.42*dive),inner[2]])
    crop(lip,inner.map(pt=>mix(eye,pt,1.017)))
    crop(view,inner)
    if(t===1) view.style.clipPath='none'
    hull.style.opacity=open
    view.style.opacity=phase(t,.17,.24)
    shade.style.opacity=.66*open
    from.style.transformOrigin='62% 40%'
    from.style.transform=t===0?'none':`scale(${1+.28*drift}) rotate(${-2*drift}deg)`
    to.style.transform=t===1?'none':`translate(${5*(1-dive)}%,${3*(dive-1)}%) scale(${1.15-.15*dive})`
    to.style.filter=t===1?'none':`brightness(${1.29-.29*dive})`
  }

  seek(0)
  return {seek,play(){api.tween(p.duration,seek)}}
}
