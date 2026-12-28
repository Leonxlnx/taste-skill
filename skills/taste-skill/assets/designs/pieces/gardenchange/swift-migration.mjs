export const meta = {
  id:'swift-migration', title:'Swift migration', kind:'transition',
  tags:['birds','conservation','flight'],
  use:'Move through a migrating flock into a wildlife story.',
  interaction:'Stragglers bank across the frame before the lead swift fills the lens.',
  ratio:1.64,
  defaults:{paper:'#fff8e4',ink:'#152138',accent:'#ffc23c',duration:1820}
}

export function mount(root,p,api) {
  const {svg,from,to}=api
  from.style.zIndex='0'
  to.style.zIndex='1'
  api.css('.flyway{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:2}')
  const sky=svg('svg',{class:'flyway','aria-hidden':'true','stroke-linejoin':'round'},root)
  // The elbow stays low while the primaries lift and sweep back.
  function swift(f,xy) {
    const A=(x,y)=>xy(x-f*Math.max(0,Math.abs(y)-12)*.19, y*(1-f*.47))
    return `M${xy(41,-2)} L${xy(34,0)} Q${xy(31,8)} ${xy(15,8)}
      C${A(12,21)} ${A(7,42)} ${A(-48,54)}
      Q${A(-36,49)} ${A(-30,43)} L${A(-40,47)} Q${A(-25,38)} ${A(-23,34)}
      L${A(-32,37)} Q${A(-22,31)} ${A(-21,27)} L${A(-27,29)}
      Q${A(-15,19)} ${xy(-15,9)} L${xy(-22,6)}
      Q${xy(-37,5)} ${xy(-59,18)} Q${xy(-49,7)} ${xy(-35,0)}
      Q${xy(-48,-9)} ${xy(-57,-20)} Q${xy(-36,-7)} ${xy(-22,-7)}
      L${xy(-15,-10)} Q${A(-15,-22)} ${A(-28,-31)}
      L${A(-21,-29)} Q${A(-25,-36)} ${A(-35,-41)}
      L${A(-25,-38)} Q${A(-32,-46)} ${A(-45,-51)}
      L${A(-33,-48)} Q${A(-37,-53)} ${A(-51,-60)}
      C${A(-8,-49)} ${A(11,-35)} ${xy(15,-9)}
      L${xy(23,-10)} Q${xy(31,-12)} ${xy(34,-5)}Z`.replace(/\s+/g,' ')
  }
  const plan=[
    [.85,.27,.11,-13],[.94,.39,.09,-33],[.69,.2,.17,-19],[.77,.68,.21,-12],
    [.57,.11,.08,4],[.44,.27,.11,-14],[.22,.55,.17,14],[.31,.82,.22,-15],
    [.12,.66,.08,9],[.16,.22,.15,-21],[.04,.46,.24,7],[.55,.91,.11,-25]
  ]
  const flock=plan.map(([x,y,s,a],i)=>({
    x,y,s,a,
    node:svg('path',{fill:i===3||i===9?p.accent:i%3===0?p.ink:p.paper},sky)
  }))
  const lead=svg('g',{fill:'none'},sky)
  const rim=svg('path',{stroke:p.ink},lead)
  const gilt=svg('path',{stroke:p.accent},lead)
  const etch=svg('path',{stroke:p.paper,'stroke-linecap':'round'},lead)
  const eye=svg('circle',{fill:p.ink,stroke:p.paper},lead)
  const smooth=x=>x<=0?0:x>=1?1:x*x*(3-2*x)
  const local=(x,y)=>`${x} ${y}`
  let w=1,h=1,last=0
  function seek(t) {
    last=t
    to.style.background=t>0&&t<1?'var(--paper)':''
    from.inert=t>=.56
    to.inert=t<.56
    from.style.display=t===1?'none':''
    to.style.display=t===0?'none':''
    to.style.clipPath='none'
    sky.style.display=t===0||t===1?'none':''
    if(!t||t===1) return
    const unit=Math.min(w,h)/100
    const pass=smooth(t/.87)
    for(const [i,{x,y,s,a,node}] of flock.entries()) {
      const beat=.5+.46*Math.cos(i*2.7+t*16)
      const u=(pass-.5)*(2+.14*Math.sin(i))+.06
      node.setAttribute('d',swift(beat,local))
      node.setAttribute('transform',`translate(${w*(x+u)} ${h*(y-.38*u+.04*Math.sin(i+t*6))}) rotate(${a+beat*11}) scale(${s*unit})`)
    }
    const reach=1-(1-Math.min(1,t/.64))**2.5
    const surge=Math.max(0,(t-.36)/.64)
    const span=unit*(.25+.94*reach+2.9*surge**2)+Math.hypot(w,h)*.114*surge**5
    const cx=w*(.5-1.09*(1-reach))
    const cy=h*(.5+.43*(1-reach))
    const theta=-.5+.52*smooth((t-.1)/.78)
    const a=span*Math.cos(theta),b=span*Math.sin(theta)
    const xy=(x,y)=>`${(cx+a*x-b*y).toFixed(2)} ${(cy+b*x+a*y).toFixed(2)}`
    const beat=(.5+.42*Math.cos(t*14-1))*(1-smooth((t-.23)/.33))
    const d=swift(beat,xy)
    to.style.clipPath=`path("${d}")`
    rim.setAttribute('d',d)
    gilt.setAttribute('d',d)
    rim.setAttribute('stroke-width',1.8*unit)
    gilt.setAttribute('stroke-width',.9*unit)
    const feather=(x,y)=>xy(x-beat*Math.max(0,Math.abs(y)-12)*.19,y*(1-beat*.47))
    let strokes=''
    for(const sign of [-1,1]) for(let i=0;i<4;i++) {
      const y=sign*(25+i*7)
      strokes+=`M${feather(-15-i*2.2,y)}Q${feather(-4+i*3,y*.72)} ${xy(-6+i*5,sign*11)}`
    }
    etch.setAttribute('d',strokes)
    etch.setAttribute('stroke-width',unit*.34)
    eye.setAttribute('cx',cx+a*28+b*5)
    eye.setAttribute('cy',cy+b*28-a*5)
    eye.setAttribute('r',span*.97)
    eye.setAttribute('stroke-width',span*.38)
    lead.setAttribute('opacity',1-smooth((t-.76)/.2))
  }
  api.resize((a,b)=>{w=a||1;h=b||1;seek(last)})
  return {seek,play:()=>api.tween(p.duration,seek)}
}
