export const meta = {
  id:'counterweight-rise', title:'Counterweight rise', kind:'transition',
  tags:['lift','elevation','industrial','counterweight'],
  use:'Rise between floors of an archive, workshop or former factory.',
  interaction:'The view tilts up a concrete shaft. A free counterweight drops past as the camera clears the slab.',
  ratio:1.39,
  defaults:{paper:'#a8aeb0',ink:'#182022',accent:'#e13a2d',setback:23,duration:1730}
}

export function mount(root,p,api) {
  const {svg,from,to}=api
  const gap=Math.min(.38,Math.max(.16,(Number(p.setback)||23)/100))
  const lift=svg('svg',{width:'100%',height:'100%','aria-hidden':true},root)
  lift.style.cssText='position:absolute;inset:0;pointer-events:none'
  const face=(tone,opacity=1)=>svg('path',{fill:`var(--${tone})`,opacity},lift)
  const left=face('ink'),right=face('ink')
  const cast=face('ink',.57),soffit=face('ink'),tread=face('paper')
  const slab=face('ink'),band=face('paper',.23),sill=face('accent')
  const guides=face('ink'),glint=face('paper'),ropes=face('ink')
  const flank=face('ink'),cab=face('accent'),line=face('ink',.58)
  let w=1,h=1,last=0
  function seek(t) {
    last=t
    from.inert=t>.5
    to.inert=!from.inert
    from.style.opacity=t===1?'0':'1'
    to.style.opacity=t===0?'0':'1'
    from.style.visibility=t===1?'hidden':'visible'
    to.style.visibility=t===0?'hidden':'visible'
    lift.style.display=t>0&&t<1?'block':'none'
    if (t===0||t===1) {
      from.style.transform=to.style.transform='none'
      return
    }
    const u=t*t*t*(10+t*(6*t-15))
    const pull=Math.sin(Math.PI*t)**2
    const a=.105*pull,c=Math.cos(a),s=Math.sin(a)
    const z=1+gap*pull
    const eyeY=-1.24*u+z*Math.tan(a)
    const eyeX=.062*pull
    function point(x,y,d) {
      const offset=y-eyeY,k=d*c-offset*s
      return `${w*(.5+(x-eyeX)/k)},${h*(.5+(offset*c+d*s)/k)}`
    }
    const quad=(...corners)=>'M'+corners.map(args=>point(...args)).join('L')+'Z'
    const panel=(l,r,top,bottom,d)=>quad([l,top,d],[r,top,d],[r,bottom,d],[l,bottom,d])
    const draw=(face,d)=>face.setAttribute('d',d)
    for (const [layer,y] of [[from,0],[to,-1.24]]) {
      const dy=y-eyeY
      layer.style.transform=`matrix3d(1,0,0,0,0,${c},0,${-s/h},0,0,1,0,${-eyeX*w},${(dy*c+z*s)*h},0,${z*c-dy*s})`
    }
    draw(left,panel(-1.7,-.5,-2.1,1,z))
    draw(right,panel(.5,1.7,-2.1,1,z))
    const nose=z-.46
    const returnAt=y=>quad([-1,y,z],[1,y,z],[1,y,nose],[-1,y,nose])
    const overhead=Math.min(1,t/.23)
    cast.setAttribute('opacity',.57*overhead*overhead*(3-2*overhead))
    draw(cast,panel(-1,1,-.5,-.35,z))
    draw(soffit,returnAt(-.5))
    draw(tread,returnAt(-.74))
    draw(slab,panel(-1,1,-.74,-.5,nose))
    draw(band,panel(-1,1,-.711,-.595,nose))
    draw(sill,panel(-1,1,-.74,-.729,nose))
    // The lines sit at three different depths, ahead of the landing.
    const wire=z-.61
    draw(guides,panel(-.314,-.292,-2,1,wire)+panel(.337,.36,-2,1,wire))
    draw(glint,panel(-.295,-.292,-2,1,wire)+panel(.337,.34,-2,1,wire))
    draw(ropes,[.249,.265,.281].map(x=>panel(x,x+.0034,-2,1,wire)).join(''))
    const y=-1.24+1.24*u
    draw(flank,panel(.197,.331,y-.181,y+.194,wire+.032))
    draw(cab,panel(.19,.317,y-.18,y+.18,wire))
    draw(line,[-.14,-.066,.008,.082,.156].map(v=>panel(.19,.317,y+v,y+v+.005,wire)).join(''))
  }
  api.resize((x,y)=>{w=Math.max(1,x);h=Math.max(1,y);seek(last)})
  return {seek,play:()=>api.tween(p.duration,seek)}
}
