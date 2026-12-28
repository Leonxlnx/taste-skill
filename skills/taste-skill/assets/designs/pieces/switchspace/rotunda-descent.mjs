export const meta = {
  id:'rotunda-descent', title:'Rotunda descent', kind:'transition',
  tags:['ramp','helix','rotunda','overhead'],
  use:'Drop through a circular museum atrium into a work on the ground floor.',
  interaction:'The lens banks over a continuous helical gallery and follows the brass rail down into the next view.',
  ratio:1.41,
  defaults:{paper:'#faf7e5',ink:'#152840',accent:'#d1a063',revolutions:3,duration:2030}
}

export function mount(root,p,api) {
  const {from,to,svg}=api
  const flights=Math.min(5,Math.max(2,Math.round(Number(p.revolutions)||3)))
  const well=api.el('div',{},root)
  well.style.cssText='position:absolute;inset:0'
  well.appendChild(to)
  const deck=svg('svg',{width:'100%',height:'100%','aria-hidden':true},well)
  deck.style.cssText='position:absolute;inset:0;pointer-events:none'
  const wash=svg('linearGradient',{id:'rotunda-light',x1:'0%',x2:'90%',y1:'5%',y2:'100%'},svg('defs',{},deck))
  for (const [offset,n] of [[0,0],[.45,7],[.81,31],[1,60]]) {
    svg('stop',{offset,'stop-color':`color-mix(in srgb,var(--ink) ${n}%,var(--paper))`},wash)
  }
  const path=(fill,opacity=1)=>svg('path',{fill,opacity},deck)
  const facade=path('var(--ink)')
  const ramp=path('url(#rotunda-light)')
  const joints=path('var(--ink)',.31)
  const rail=path('var(--accent)')
  const lip=svg('circle',{fill:'none',stroke:'var(--paper)'},deck)
  let w=1,h=1,last=0
  function seek(t) {
    last=t
    from.inert=t>.58
    to.inert=!from.inert
    from.style.opacity=t===1?'0':'1'
    to.style.opacity=t===0?'0':'1'
    well.style.pointerEvents=to.inert?'none':'auto'
    from.style.visibility=t===1?'hidden':'visible'
    well.style.visibility=t===0?'hidden':'visible'
    deck.style.display=t===0||t===1?'none':'block'
    if (t===0||t===1) {
      well.style.clipPath=from.style.transform=to.style.transform='none'
      return
    }
    const progress=.5-.5*Math.cos(Math.PI*t)
    const pitch=Math.sin(Math.PI*t)**2
    const diagonal=Math.hypot(w,h)
    const radius=diagonal*(.57*progress**1.25+.038*pitch)
    const cx=w*(.5+.09*pitch),cy=h*(.5-.07*pitch)
    const angle=-2.3+4.25*progress
    from.style.transform=`scale(${1+.23*progress}) rotate(${7*progress}deg)`
    to.style.transform=`scale(${1+.26*(1-progress)}) rotate(${-5*(1-progress)}deg)`
    well.style.clipPath=`circle(${radius}px at ${cx}px ${cy}px)`
    lip.setAttribute('cx',cx)
    lip.setAttribute('cy',cy)
    lip.setAttribute('r',radius)
    lip.setAttribute('stroke-width',radius*.035*pitch)
    // Angle and height vary continuously. Two points one turn apart share the
    // same bearing, so the parapet never has a join across the central opening.
    const point=(turn,depth=turn)=>{
      const a=angle+turn*Math.PI*2
      const k=1/(1+Math.max(0,depth)*1.48*pitch/flights)
      const x=cx+radius*(k*Math.cos(a)-.17*(1-k))
      const y=cy+radius*(k*Math.sin(a)+.11*(1-k))
      return `${x.toFixed(2)},${y.toFixed(2)}`
    }
    function strip(lo,hi) {
      const outside=[],inside=[]
      for(let i=0;i<=flights*64;i++) {
        const turn=i/64
        outside.push(point(turn,turn+lo))
        inside.push(point(turn,turn+hi))
      }
      return 'M'+outside.join('L')+'L'+inside.reverse().join('L')+'Z'
    }
    facade.setAttribute('d',strip(-1.03,.12))
    ramp.setAttribute('d',strip(-.91,-.21))
    rail.setAttribute('d',strip(-.15,-.095))
    let cuts=''
    for (let i=1;i<flights*18;i++) {
      const a=i/18,b=a+.002
      cuts+=`M${point(a,a-.92)}L${point(b,b-.92)}L${point(b,b-.2)}L${point(a,a-.2)}Z`
    }
    joints.setAttribute('d',cuts)
  }
  api.resize((x,y)=>{w=Math.max(1,x);h=Math.max(1,y);seek(last)})
  return {seek,play:()=>api.tween(p.duration,seek)}
}
