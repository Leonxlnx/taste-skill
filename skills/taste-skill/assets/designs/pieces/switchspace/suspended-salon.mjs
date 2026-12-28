export const meta = {
  id:'suspended-salon', title:'Suspended salon', kind:'transition',
  tags:['hanging art','gallery','track','installation'],
  use:'Compare two hanging works before moving close to inspect the second.',
  interaction:'Step back to see the suspension rail, follow its curve past both works and step in again.',
  ratio:1.75,
  defaults:{paper:'#edced2',ink:'#481d34',accent:'#faf4db',retreat:80,duration:1990}
}

export function mount(root,p,api) {
  const {from,to,svg}=api
  const room=svg('svg',{width:'100%',height:'100%','aria-hidden':true},root)
  room.style.cssText='position:absolute;inset:0;pointer-events:none'
  from.style.zIndex=to.style.zIndex='1'
  const part=(tone,opacity=1)=>svg('path',{fill:`var(--${tone})`,opacity},room)
  const base=part('accent'),shade=part('ink',.29),rail=part('ink'),light=part('accent')
  const wires=part('ink'),clips=part('accent'),frames=part('ink')
  const R=1.28
  const retreat=Math.min(1.02,Math.max(.49,(Number(p.retreat)||80)/100))
  const poly=(...points)=>'M'+points.join('L')+'Z'
  let w=1,h=1,last=0
  function seek(t) {
    last=t
    from.inert=t>.5
    to.inert=!from.inert
    from.style.opacity=t===1?'0':'1'
    to.style.opacity=t===0?'0':'1'
    from.style.visibility=t===1?'hidden':'visible'
    to.style.visibility=t===0?'hidden':'visible'
    room.style.display=t>0&&t<1?'block':'none'
    if (t===0||t===1) {
      from.style.transform=to.style.transform='none'
      return
    }
    const progress=.5-.5*Math.cos(Math.PI*t)
    const pull=Math.sin(Math.PI*t)**2
    const distance=1+pull*retreat
    const lift=.081*pull
    const project=(x,y,z)=>`${w*(.5+x/z)},${h*(.5+(y+lift)/z)}`
    // The hanging planes are tangents to a curved ceiling rail. Only the
    // trolley wheels touch the curve. The stretchers stay perfectly straight.
    const onTrack=(a,y)=>project(R*Math.sin(a),y,distance+R*(1-Math.cos(a)))
    const strip=(lo,hi)=>{
      const front=[],rear=[]
      for(let i=-45;i<=45;i++) {
        front.push(onTrack(i*.025,lo))
        rear.push(onTrack(i*.025,hi))
      }
      return poly(...front,...rear.reverse())
    }
    const horizon=h*(.5+(.57+lift)/(distance+.62))
    base.setAttribute('d',`M0,${horizon}H${w}V${h}H0Z`)
    rail.setAttribute('d',strip(-.877,-.839))
    light.setAttribute('d',strip(-.865,-.858))
    let suspensions='',wood='',shadows='',fittings=''
    for (const [layer,angle] of [[from,-.9*progress],[to,.9*(1-progress)]]) {
      const c=Math.cos(angle),s=Math.sin(angle)
      const x=R*s,z=distance+R*(1-c)
      const point=(u,y)=>project(x+c*u,y,z+s*u)
      const plane=(l,r,a,b)=>poly(point(l,a),point(r,a),point(r,b),point(l,b))
      layer.style.transform=`matrix3d(${c},0,0,${s/w},0,1,0,0,0,0,1,0,${x*w},${lift*h},0,${z})`
      wood+=plane(-.513,.513,-.514,.516)
      for (const u of [-.29,.29]) {
        const a=angle+Math.atan(u/R)
        suspensions+=poly(onTrack(a-.0025,-.84),onTrack(a+.0025,-.84),point(u+.002,-.5),point(u-.002,-.5))
        fittings+=plane(u-.025,u+.025,-.55,-.505)
      }
      const foot=(u,depth)=>project(x+c*u+.27*depth,.695,z+s*u+.48*depth)
      shadows+=poly(foot(-.51,0),foot(.51,0),foot(.51,1.3),foot(-.51,1.3))
    }
    frames.setAttribute('d',wood)
    wires.setAttribute('d',suspensions)
    clips.setAttribute('d',fittings)
    shade.setAttribute('d',shadows)
  }
  api.resize((x,y)=>{w=Math.max(1,x);h=Math.max(1,y);seek(last)})
  return {seek,play:()=>api.tween(p.duration,seek)}
}
