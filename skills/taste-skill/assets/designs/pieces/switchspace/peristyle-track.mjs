export const meta = {
  id:'peristyle-track', title:'Peristyle track', kind:'transition',
  tags:['colonnade','sunlight','dolly','parallax'],
  use:'Travel along a portico between two large wall pieces in an exhibition.',
  interaction:'The camera turns and backs away as it passes four deep piers. Their shadows stretch from the paving onto the two walls.',
  ratio:1.88,
  defaults:{paper:'#e7efd9',ink:'#173b39',accent:'#90bca3',sun:30,duration:1850}
}

export function mount(root,p,api) {
  const {svg,from,to}=api
  const sun=Math.max(-.55,Math.min(.55,Number(p.sun)/100||0))
  const surface=front=>{
    const layer=svg('svg',{width:'100%',height:'100%','aria-hidden':true},root)
    layer.style.cssText=`position:absolute;inset:0;pointer-events:none;z-index:${front?2:0}`
    return layer
  }
  const behind=surface(false),near=surface(true)
  const face=(parent,color,opacity=1)=>svg('path',{fill:`var(--${color})`,opacity},parent)
  const ceiling=face(behind,'ink'),floor=face(behind,'accent')
  const recess=face(behind,'ink')
  const shade=face(near,'ink',.27)
  const piers=[.44,.56,.68,.8].map(x=>({
    x,return:face(near,'ink'),front:face(near,'paper'),foot:face(near,'accent'),cut:face(near,'accent',.69)
  }))
  for (const n of [from,to]) n.style.zIndex='1'
  const poly=(...points)=>'M'+points.map(pt=>pt.join(',')).join('L')+'Z'
  let w=1,h=1,time=0
  function seek(t) {
    time=t
    from.inert=t>.5
    to.inert=!from.inert
    from.style.opacity=t===1?'0':'1'
    to.style.opacity=t===0?'0':'1'
    from.style.visibility=t===1?'hidden':'visible'
    to.style.visibility=t===0?'hidden':'visible'
    near.style.display=behind.style.display=t>0&&t<1?'block':'none'
    if (t===0||t===1) {
      from.style.transform=to.style.transform='none'
      return
    }
    const u=t*t*(3-2*t)
    const pull=Math.sin(Math.PI*t)**2
    const yaw=.225*pull
    const c=Math.cos(yaw),s=Math.sin(yaw)
    const eye=1.24*u+.21*pull
    const depth=1+.415*pull
    const project=(x,y,z=depth)=>{
      const dx=x-eye,d=z*c-dx*s
      return [w*(.5+(dx*c+z*s)/d),h*(.5+y/d)]
    }
    // The projected vertices used for the stonework and the CSS plane share one lens.
    for(const [wall,center] of [[from,0],[to,1.24]]) {
      const dx=center-eye
      const x=w*(dx*c+depth*s)
      wall.style.transform=`matrix3d(${c},0,0,${-s/w},0,1,0,0,0,0,1,0,${x},0,0,${depth*c-dx*s})`
    }
    ceiling.setAttribute('d',poly(project(-1.6,-.5),project(2.4,-.5),[2*w,-2*h],[-w,-2*h]))
    floor.setAttribute('d',poly(project(-1.6,.5),project(2.4,.5),[2*w,3*h],[-w,3*h]))
    recess.setAttribute('d',poly(project(.5,-.51),project(.74,-.51),project(.74,.51),project(.5,.51)))
    let shadows=''
    for(const {x,front,return:side,foot,cut} of piers) {
      const z=depth-.42
      const a=x-.025,b=x+.025,edge=x<eye?b:a
      const faceAt=(x1,y1,x2,y2)=>poly(project(x1,y1,z),project(x2,y1,z),project(x2,y2,z),project(x1,y2,z))
      front.setAttribute('d',faceAt(a,-.5,b,.5))
      side.setAttribute('d',poly(project(edge,-.5,z),project(edge,-.5,z+.155),project(edge,.5,z+.155),project(edge,.5,z)))
      foot.setAttribute('d',faceAt(a,.453,b,.5))
      cut.setAttribute('d',poly(project(a,-.5,z),project(b,-.5,z),project(b,-.32,z),project(a,-.36,z)))
      const left=a+sun,right=b+sun
      shadows+=poly(project(a,.5,z),project(b,.5,z),project(right,.5),project(right+.125,-.5),project(left+.125,-.5),project(left,.5))
    }
    shade.setAttribute('d',shadows)
    shade.style.opacity=String(.36*pull)
  }
  api.resize((x,y)=>{w=Math.max(1,x);h=Math.max(1,y);seek(time)})
  return {seek,play:()=>api.tween(p.duration,seek)}
}
