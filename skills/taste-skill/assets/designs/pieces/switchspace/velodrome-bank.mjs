export const meta = {
  id:'velodrome-bank', title:'Velodrome bank', kind:'transition',
  tags:['banked turn','sport','panorama','speed'],
  use:'Carry the eye around a banked track between race views or chapters in a sports film.',
  interaction:'The lens pans half a turn under the clerestory, rolls into the steepest part of the track and levels out.',
  ratio:1.88,
  defaults:{paper:'#9bcfc3',ink:'#103144',accent:'#f2f378',roll:12,duration:1710}
}

export function mount(root,p,api) {
  const {from,to,svg}=api
  const roll=Math.min(24,Math.max(-24,Number(p.roll)||0))*Math.PI/180
  const lens=api.el('div',{},root)
  lens.style.cssText='position:absolute;inset:0'
  const track=svg('svg',{width:'100%',height:'100%','aria-hidden':true},lens)
  track.style.cssText='position:absolute;inset:0;pointer-events:none;background:var(--ink)'
  lens.appendChild(from)
  lens.appendChild(to)
  const band=(tone,opacity=1)=>svg('path',{fill:`var(--${tone})`,opacity},track)
  const wall=band('paper'),glass=band('ink'),sky=band('accent'),braces=band('ink')
  const bank=band('ink'),apron=band('accent'),lane=band('paper',.77),line=band('accent')
  const R=Math.hypot(.5,1)
  let w=1,h=1,last=0
  function seek(t) {
    last=t
    from.inert=t>.5
    to.inert=!from.inert
    from.style.opacity=t===1?'0':'1'
    to.style.opacity=t===0?'0':'1'
    track.style.display=t>0&&t<1?'block':'none'
    if (t===0||t===1) {
      lens.style.transform=from.style.transform=to.style.transform='none'
      from.style.visibility=t===0?'visible':'hidden'
      to.style.visibility=t===1?'visible':'hidden'
      return
    }
    const a=t*t*(3-2*t)*Math.PI
    const lean=Math.sin(a)
    const f=1-.23*lean*lean
    const tilt=-roll*lean
    const cover=Math.cos(tilt)+Math.max(w/h,h/w)*Math.abs(Math.sin(tilt))
    lens.style.transform=`scale(${cover}) rotate(${tilt}rad)`
    // A tangent wall is culled before it passes the eye. Both endpoints
    // are planes and the bend joining their inner edges is cylindrical.
    for(const [view,angle] of [[from,-a],[to,Math.PI-a]]) {
      const c=Math.cos(angle),s=Math.sin(angle)
      const visible=c>0&&(Math.abs(s)-.5*c)*f<.5*(c+.5*Math.abs(s))
      view.style.opacity=visible?'1':'0'
      view.style.visibility=visible?'visible':'hidden'
      view.style.transform=visible?`matrix3d(${f*c},0,0,${-s/w},0,${f},0,0,0,0,1,0,${w*f*s},0,0,${c})`:'none'
    }
    const sample=(bearing,level,bend)=>{
      const theta=bearing-a
      const height=level+bend*Math.sin(2*(bearing-.65))
      const x=w*(.5+f*Math.tan(theta))
      const y=h*(.5+f*height/(R*Math.cos(theta)))
      return `${x.toFixed(2)},${y.toFixed(2)}`
    }
    function arc(top,bottom,bend=0) {
      const rail=[],foot=[]
      for(let j=0;j<=54;j++) {
        const angle=a+.71*(j/27-1)
        rail.push(sample(angle,top,bend))
        foot.push(sample(angle,bottom,bend))
      }
      return 'M'+rail.join('L')+'L'+foot.reverse().join('L')+'Z'
    }
    wall.setAttribute('d',arc(-.55,.65))
    glass.setAttribute('d',arc(-.48,-.205,-.05))
    sky.setAttribute('d',arc(-.442,-.244,-.05))
    let fins=''
    for (let i=-6;i<=28;i++) {
      const q=.139*i
      if (Math.abs(q-a)>.72) continue
      fins+=`M${sample(q,-.45,-.05)}L${sample(q+.018,-.45,-.05)}L${sample(q+.043,-.23,-.05)}L${sample(q+.025,-.23,-.05)}Z`
    }
    braces.setAttribute('d',fins)
    bank.setAttribute('d',arc(.15,1.3,-.245))
    apron.setAttribute('d',arc(.18,.216,-.245))
    lane.setAttribute('d',arc(.411,.63,-.245))
    line.setAttribute('d',arc(.382,.394,-.245))
  }
  api.resize((x,y)=>{w=Math.max(1,x);h=Math.max(1,y);seek(last)})
  return {seek,play:()=>api.tween(p.duration,seek)}
}
