export const meta = {
  id:'double-storey', title:'Double storey', kind:'transition',
  tags:['typography','counters','editorial','lowercase'],
  use:'Pair two photographs in the bowls of a lowercase g.',
  interaction:'Pull back through the eye, catch the ear, then enter the lower loop.',
  ratio:1.42, defaults:{paper:'#eef2f4',ink:'#1829b7',accent:'#fa431f',duration:1740}
}

export function mount(root,p,api) {
  const {from,to} = api
  api.css('.sort{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;overflow:visible}')
  const sort=api.svg('svg',{class:'sort','aria-hidden':true},root)
  const link=api.svg('path',{fill:'var(--ink)'},sort)
  const ear=api.svg('path',{fill:'var(--accent)'},sort)
  const eye=api.svg('rect',{fill:'var(--ink)'},sort)
  const loop=api.svg('rect',{fill:'var(--ink)'},sort)
  from.style.zIndex='1'
  to.style.zIndex='2'
  let w=1,h=1,time=0
  function ease(t) {
    t=Math.max(0,Math.min(1,t))
    return t*t*(3-2*t)
  }
  // Contract the page and the corner radii together. A rounded rectangle can travel
  // from edge to edge without cutting a flat side into a circular counter.
  function bowl(node,plane,x,y,rx,ry,rim,zoom,round) {
    const a=rx+rim,b=ry+rim*.81
    node.setAttribute('x',x-a)
    node.setAttribute('y',y-b)
    node.setAttribute('width',2*a)
    node.setAttribute('height',2*b)
    node.setAttribute('rx',a*round)
    node.setAttribute('ry',b*round)
    plane.style.transform='translate('+ (x-w/2)+'px,'+(y-h/2)+'px) scale('+zoom+')'
    const insetY=Math.max(0,h/2-ry/zoom)
    const insetX=Math.max(0,w/2-rx/zoom)
    plane.style.clipPath='inset('+insetY+'px '+insetX+'px round '+(rx*round/zoom)+'px / '+(ry*round/zoom)+'px)'
  }
  function seek(t) {
    time=t
    const a=ease(t/.45), b=ease((t-.53)/.47)
    const catchUp=ease((t-.14)/.32),release=ease((t-.50)/.25)
    const unit=Math.min(w/1.05,h)*.98
    const shear=unit*(.07+.13*Math.sin((t-.5)*Math.PI))
    const x=w/2+shear*a, y=h/2-unit*(.237*a+.55*release)
    const u=w/2-shear*(1-b), v=h/2+unit*(.23*(1-b)+.52*(1-catchUp))
    const rise=1-release
    const rx=(1-a)*w/2+unit*.144*a*rise, ry=(1-a)*h/2+unit*.142*a*rise
    const sx=b*w/2+unit*.247*(1-b)*catchUp, sy=b*h/2+unit*.126*(1-b)*catchUp
    const weight=unit*.115*a*rise
    const sweep=unit*catchUp*rise
    from.inert=t>=.5
    to.inert=t<.5
    from.style.visibility=t>=.75?'hidden':'visible'
    to.style.visibility=t<=.14?'hidden':'visible'
    sort.style.display=t===0||t===1?'none':'block'
    bowl(eye,from,x,y,rx,ry,weight,1-.48*a,ease(a/.79))
    bowl(loop,to,u,v,sx,sy,unit*.1*(1-b)*catchUp,.63+.37*b,ease((1-b)/.74))
    // The asymmetric throat and scarlet ear are separate strokes so they can recoil.
    const S=sweep
    link.setAttribute('d',[
      'M',x-.15*S,y+.115*S,'C',x-.38*S,y+.24*S,u-.21*S,v-.078*S,u+.12*S,v-.09*S,
      'L',u+.17*S,v-.177*S,'C',u-.05*S,v-.26*S,x-.265*S,y+.28*S,x-.057*S,y+.16*S,'Z'
    ].join(' '))
    const e=unit*ease((t-.12)/.29)*(1-ease((t-.48)/.17))
    const tip=x+e*(.43+.06*Math.sin(10*t))
    ear.setAttribute('d',['M',x+.087*e,y-.145*e,'Q',x+.22*e,y-.255*e,tip,y-.255*e,
      'L',tip-.04*e,y-.117*e,'Q',x+.23*e,y-.165*e,x+.16*e,y-.065*e,'Z'].join(' '))
    if(t===0||t===1) {
      const current=t===0?from:to
      current.style.transform='none'
      current.style.clipPath='none'
    }
  }
  api.resize((width,height)=>{w=Math.max(1,width);h=Math.max(1,height);seek(time)})
  return {seek,play(){api.tween(p.duration,seek)}}
}
