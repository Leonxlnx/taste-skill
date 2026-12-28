export const meta = {
  id:'bronze-pivot', title:'Bronze pivot', kind:'transition',
  tags:['pivot','door','threshold','hinge'],
  use:'Pass from the exterior of a building or a volume into its interior.',
  interaction:'A broad leaf turns on an inset axle. The eye follows the opening past the long bronze pull.',
  ratio:1.67,
  defaults:{paper:'#ccbca5',ink:'#251b18',accent:'#e3ae63',axle:24,duration:1620}
}

export function mount(root,p,api) {
  const {from,to} = api
  const offset=.5-Math.min(.41,Math.max(.14,(Number(p.axle)||24)/100))
  api.css(`
    .port-shadow,.port-light,.port-leaf,.port-pull,.port-return{position:absolute;pointer-events:none}
    .port-shadow,.port-light,.port-leaf,.port-return{inset:0}
    .port-shadow{background:linear-gradient(98deg,var(--ink) 44%,transparent)}
    .port-light{background:var(--paper)}
    .port-leaf{
      background:linear-gradient(90deg,transparent 11%,var(--ink) 99%,var(--accent) 99%,var(--ink));
      box-shadow:inset -.32cqw 0 0 var(--ink)
    }
    .port-return{z-index:3;transform-origin:0 50%;
      background:linear-gradient(90deg,var(--ink),var(--accent) 8%,var(--paper) 15%,
        var(--accent) 23%,color-mix(in srgb,var(--accent) 59%,var(--ink)) 83%,var(--ink))}
    .port-pull{width:clamp(2px,1.3%,19px);height:46%;top:32%;right:5.8%;
      background:linear-gradient(90deg,var(--ink),var(--accent) 22%,var(--paper) 34%,var(--accent) 58%,var(--ink));
      box-shadow:1.1cqw .65cqw .55cqw #160f0c55}
    [data-taste-plane="from"]{z-index:2}
  `)
  const decor=(cl,parent=root)=>api.el('div',{class:'port-'+cl,'aria-hidden':true},parent)
  const light=decor('light'),shadow=decor('shadow'),plate=decor('leaf',from),pull=decor('pull',from)
  const returnFace=decor('return')
  let time=0,width=1
  const ease=x=>.5-.5*Math.cos(Math.PI*Math.min(1,Math.max(0,x)))
  function seek(t) {
    time=t
    from.inert=t>.48
    to.inert=!from.inert
    from.style.opacity=t===1?'0':'1'
    to.style.opacity=t===0?'0':'1'
    from.style.visibility=t===1?'hidden':'visible'
    to.style.visibility=t===0?'hidden':'visible'
    if (t===0||t===1) {
      for(const node of [plate,pull,returnFace,light,shadow]) node.style.opacity='0'
      from.style.transform=to.style.transform=returnFace.style.transform=pull.style.transform='none'
      return
    }
    const turn=ease(t/.79)
    const walk=ease((t-.34)/.66)
    const c=Math.cos(1.46*turn),s=Math.sin(1.46*turn)
    const distance=1-.27*walk
    const travel=.92*walk
    // A lens at the screen centre sees a different depth at each edge of the pivot.
    const d=distance+.93*offset*s
    const dx=offset*(c-1)-travel
    from.style.transform=`matrix3d(${c},0,0,${.93*s/width},0,1,0,0,0,0,1,0,${width*dx},0,0,${d})`
    const z=d+.465*s
    const leading=.5+(.5*c+dx)/z
    const edge=100*leading
    // Expose the bronze return as the leaf turns. Its height follows the far edge.
    returnFace.style.transform=`translateX(${edge}%) scale(${.043*s/z},${1/z})`
    returnFace.style.opacity=String(Math.min(1,turn*6))
    // Preserve the pull's apparent thickness using the projection at its centre.
    const foreshortening=(c*d-.93*s*dx)/(d+.93*s*.436)**2
    pull.style.transform=`scaleX(${1/Math.max(.29,foreshortening)})`
    const sun=ease((t-.1)/.77)
    to.style.transform=`translateX(${8*(1-walk)}%) scale(${1+.17*(1-walk)})`
    plate.style.opacity=String(.53*turn)
    pull.style.opacity=String(ease(t/.23))
    light.style.opacity=String(.19*turn*(1-walk))
    light.style.clipPath=`polygon(${edge+8}% 0,100% 0,100% 100%,${edge+28}% 100%)`
    shadow.style.opacity=String(.86*(1-sun))
    shadow.style.clipPath=`polygon(0 0,${edge+8}% 0,${edge+33-16*walk}% 100%,0 100%)`
  }
  api.resize(w=>{width=Math.max(1,w);seek(time)})
  return {seek,play:()=>api.tween(p.duration,seek)}
}
