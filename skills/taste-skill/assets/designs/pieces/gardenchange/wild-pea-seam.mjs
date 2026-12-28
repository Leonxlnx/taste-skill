export const meta = {
  id:'wild-pea-seam', title:'Wild pea seam', kind:'transition',
  tags:['botanical','vine','flower'],
  use:'Open a floral collection between intertwined climbing sweet peas.',
  interaction:'Twin vines climb, set buds and separate from the top down.',
  ratio:1.45,
  defaults:{paper:'#fff4d3',ink:'#103d32',accent:'#ff827b',leaf:'#84ad50',duration:1970}
}

export function mount(root,p,api) {
  const {svg,from,to}=api
  from.style.zIndex='0'
  to.style.zIndex='1'
  api.css('.climbers{position:absolute;inset:0;width:100%;height:100%;z-index:2;pointer-events:none}')
  const garden=svg('svg',{class:'climbers','aria-hidden':'true','stroke-linecap':'round'},root)
  const shape=(g,d,fill,stroke,width)=>svg('path',{d,fill,stroke,'stroke-width':width},g)
  function leaf(parent,transform,color) {
    const g=svg('g',{transform},parent)
    shape(g,'M0 0 C-1 -8 3 -13 15 -17 C15 -6 11 1 0 0Z',color,p.ink,.38)
    shape(g,'M0 0 Q7 -5 13 -14 M6 -6 L6 -10 M9 -9 L12 -10 M4 -4 L9 -5','none',p.paper,.29)
  }
  function flower(g) {
    shape(g,'M11 -14 Q11 -24 17 -29 M7 -8 Q20 -9 20 -17 Q20 -21 17 -19 Q15 -17 18 -16','none',p.ink,.58)
    shape(g,'M16 -27 Q8 -27 8 -34 C6 -43 13 -44 16 -41 C19 -48 27 -45 27 -39 Q33 -38 29 -33 Q27 -29 16 -27Z',p.accent,p.ink,.44)
    shape(g,'M16 -27 C11 -37 18 -39 21 -34 Q24 -38 26 -34 Q29 -28 16 -27Z',p.paper,p.ink,.34)
    shape(g,'M16 -27 Q13 -32 18 -34 Q14 -31 19 -29 L24 -31 Q23 -27 16 -27 M16 -27 L12 -29 L16 -24 L20 -28Z',p.ink)
    shape(g,'M14 -32 L12 -38 M18 -35 L21 -40 M22 -35 L25 -38','none',p.ink,.3)
  }
  function shoot(side,i) {
    const group=svg('g',{},garden)
    shape(group,'M0 0 C9 -5 6 -12 14 -19','none',p.ink,1.05)
    shape(group,'M0 0 C9 -5 6 -12 14 -19','none',p.leaf,.36)
    leaf(group,'translate(4 -4) rotate(45) scale(.73)',i%2?p.ink:p.leaf)
    leaf(group,'translate(8 -12) rotate(-52) scale(.68)',p.leaf)
    if(i%2===0) flower(group)
    else shape(group,'M11 -15 C31 -21 12 -36 24 -35 C34 -34 26 -24 24 -29 Q23 -32 26 -31','none',p.ink,.62)
    return {group,at:.07+i*.161+(side>0?.073:0),angle:[18,-6,9,23,-14,20][i]}
  }
  const plants=[-1,1].map(side=>{
    const stalk=[p.ink,p.leaf].map(stroke=>svg('path',{fill:'none',stroke,pathLength:1},garden))
    return {side,stalk,shoots:Array.from({length:6},(_,i)=>shoot(side,i))}
  })
  const ease=x=>x<=0?0:x>=1?1:x*x*(3-2*x)
  let w=1,h=1,last=0
  function seek(t) {
    last=t
    to.style.background=t>0&&t<1?'var(--paper)':''
    from.inert=t>.66
    to.inert=t<=.66
    from.style.display=t===1?'none':''
    to.style.display=t===0?'none':''
    garden.style.display=!t||t===1?'none':''
    to.style.clipPath='none'
    if(!t||t===1) return
    const unit=Math.min(w*1.1,h)/100
    const lift=ease(t/.45)
    const banks=[]
    for(const {side,stalk,shoots} of plants) {
      function X(u) {
        const part=ease((t-.41-.135*(1-u))/.435)
        const lead=unit*(5.2*Math.sin(10*u+.5)+side*1.3*Math.sin(18*u))
        return .5*w+lead*(1-part)+side*(part*(w*.5+36*unit)+.59*unit)
      }
      const Y=u=>h*(1.015-1.03*u)
      const points=[]
      for(let j=0;j<=44;j++) {
        const u=j/44
        points.push(`${X(u).toFixed(2)} ${Y(u).toFixed(2)}`)
      }
      banks.push(points)
      stalk.forEach((s,i)=>{
        s.setAttribute('d','M'+points.join('L'))
        s.setAttribute('stroke-dasharray',`${lift} 2`)
        s.setAttribute('stroke-width',unit*(i?.46:1.55))
      })
      for(const {group,at,angle} of shoots) {
        const bud=ease((lift-at+.01)/.18)
        const scale=bud*unit*(.85+.14*Math.sin(at*23))
        const exhale=10*Math.sin(t*7+at*5)
        group.setAttribute('transform',`translate(${X(at)} ${Y(at)}) scale(${side*scale} ${scale}) rotate(${angle+exhale-37*(1-bud)})`)
      }
    }
    // Before the strands separate they are drawn as one botanical ornament.
    if(t<=.41) to.style.clipPath='inset(50%)'
    else {
      to.style.clipPath=`path("M${banks[0].join('L')}L${banks[1].reverse().join('L')}Z")`
    }
  }
  api.resize((a,b)=>{w=a||1;h=b||1;seek(last)})
  return {seek,play:()=>api.tween(p.duration,seek)}
}
