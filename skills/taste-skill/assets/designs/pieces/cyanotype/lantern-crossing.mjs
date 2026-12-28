export const meta = {
  id:'lantern-crossing', title:'Twin lanterns', kind:'transition',
  tags:['projection','cinema','keystone'],
  use:'Show a brief double bill between two programme entries or moving portraits.',
  interaction:'Two projectors meet on a dark wall. Their light cones cross while the second plate opens to full frame.',
  ratio:1.75,
  defaults:{paper:'#0d0e10',ink:'#ffefd3',accent:'#aac1e4',duration:1780}
}

// Project a rectangular live plane onto its four measured screen corners.
function keystone(q,w,h) {
  const [[x0,y0],[x1,y1],[x2,y2],[x3,y3]]=q
  const dx=x0-x1+x2-x3,dy=y0-y1+y2-y3
  const a=x1-x2,b=x3-x2,c=y1-y2,d=y3-y2
  const det=a*d-b*c
  const u=(dx*d-b*dy)/det, v=(dy*a-dx*c)/det
  const matrix=[
    (x1*(1+u)-x0)/w,(y1*(1+u)-y0)/w,0,u/w,
    (x3*(1+v)-x0)/h,(y3*(1+v)-y0)/h,0,v/h,
    0,0,1,0,x0,y0,0,1
  ]
  return 'matrix3d('+matrix.join(',')+')'
}
export function mount(root,p,api) {
  const {from,to}=api
  api.css(`
    .beam,.lamp{position:absolute;inset:0;pointer-events:none;mix-blend-mode:screen}
    .beam{filter:blur(.36cqmin)}
    .lamp{background:
      radial-gradient(ellipse 20% 5% at var(--warm-origin),var(--ink),transparent 82%),
      radial-gradient(ellipse 19% 5% at var(--cool-origin),var(--accent),transparent 82%)}
  `)
  const wall=api.el('div',{},root)
  wall.style.cssText='position:absolute;inset:0;isolation:isolate'
  wall.appendChild(from)
  wall.appendChild(to)
  from.style.transformOrigin=to.style.transformOrigin='0 0'
  const layer=className=>api.el('div',{class:className,'aria-hidden':'true'},root)
  const cool=layer('beam'),warm=layer('beam'),lamp=layer('lamp')
  const sight=[[0,0],[1,0],[1,1],[0,1]]
  const left=[[-.28,.37],[-.05,.42],[-.03,.7],[-.26,.78]]
  const right=[[1.03,.29],[1.23,.25],[1.24,.62],[1.06,.57]]
  // The inner edges overlap through the crossing so light from both plates adds.
  const opening=[[.037,.134],[.612,.236],[.599,.745],[.06,.808]]
  const closing=[[.388,.31],[.942,.161],[.969,.869],[.399,.789]]
  function beam(node,src,quad,first,second,tint,power) {
    node.style.opacity=String(power)
    const points=[src,quad[first],quad[second]]
    node.style.clipPath='polygon('+points.map(([x,y])=>x+'px '+y+'px').join(',')+')'
    node.style.background='radial-gradient(ellipse 94% 115% at '+src[0]+'px '+src[1]+'px,var(--'+tint+') 0%,transparent 93%)'
  }
  let w=1,h=1,last=0
  const roll=x=>.5-.5*Math.cos(Math.PI*Math.min(1,Math.max(0,x)))
  function seek(t) {
    last=t
    from.inert=t>.5
    to.inert=t<=.5
    if(t===0||t===1) {
      from.style.opacity=String(1-t)
      to.style.opacity=String(t)
      from.style.transform=to.style.transform=from.style.filter=to.style.filter='none'
      to.style.mixBlendMode='normal'
      warm.style.opacity=cool.style.opacity=lamp.style.opacity='0'
      return
    }
    const a=roll(t/.59),b=roll((t-.41)/.59)
    const arc=Math.sin(t*Math.PI)
    function sample(start,mid,end) {
      return start.map((corner,i)=>corner.map((z,j)=>{
        const vertex=mid[i][j]
        return (z+(vertex-z)*a+(end[i][j]-vertex)*b)*(j?h:w)
      }))
    }
    const plateA=sample(sight,opening,left)
    const plateB=sample(right,closing,sight)
    from.style.transform=keystone(plateA,w,h)
    to.style.transform=keystone(plateB,w,h)
    from.style.opacity=String(1-b)
    to.style.opacity=String(a)
    from.style.filter='sepia('+(.25*arc)+') brightness('+(1+.125*arc)+')'
    to.style.filter='saturate('+(1-.27*arc)+') brightness('+(1+.14*arc)+')'
    to.style.mixBlendMode='screen'
    const pan=roll((t-.18)/.64)
    const source=[(-.046+.16*pan)*w,(.983-.239*pan)*h]
    const opposite=[w-source[0],h-source[1]]
    const position=pt=>pt[0]+'px '+pt[1]+'px'
    lamp.style.setProperty('--warm-origin',position(source))
    lamp.style.setProperty('--cool-origin',position(opposite))
    beam(warm,source,plateB,0,2,'ink',.42*arc*a)
    beam(cool,opposite,plateA,0,2,'accent',.39*arc*(1-b))
    lamp.style.opacity=String(.69*arc*arc)
  }
  api.resize((x,y)=>{w=Math.max(1,x);h=Math.max(1,y);seek(last)})
  return {seek,play:()=>api.tween(p.duration,seek)}
}
