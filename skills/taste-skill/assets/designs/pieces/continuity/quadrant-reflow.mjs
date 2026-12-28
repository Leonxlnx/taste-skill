export const meta = {
  id:'quadrant-reflow', title:'Quadrant reflow', kind:'transition',
  tags:['grid','art direction','publication','index'],
  use:'Move from one feature to the next through an intermediate four-part catalogue spread.',
  interaction:'The lead picture gives up a column, then a row. Two printed arcs follow the crossing into the opposite corner.',
  ratio:1.45, defaults:{paper:'#f4f4ef',ink:'#152c99',accent:'#d1f24c',duration:1530}
}

export function mount(root,p,api) {
  const {from,to} = api
  api.css(`
    .print{position:absolute;overflow:hidden;pointer-events:none}
    .print svg{display:block;width:100%;height:100%}
    [data-taste-plane]{transform-origin:0 0}
  `)
  const plate = (background,foreground) => {
    const cell = api.el('div',{class:'print','aria-hidden':'true'},root)
    cell.style.backgroundColor = background
    const drawing = api.svg('svg',{viewBox:'0 0 1 1',preserveAspectRatio:'none'},cell)
    const quarter = api.svg('path',{fill:foreground,'fill-rule':'evenodd'},drawing)
    return {cell,quarter}
  }
  const corner = plate(p.ink,p.accent)
  const turn = plate(p.accent,p.ink)
  let W=1,H=1,time=0
  function ease(t) {
    const s=Math.max(0,Math.min(1,t))
    return s*s*(3-2*s)
  }

  // The slot always scales as a whole. Only its cropping rectangle changes shape.
  function picture(node,x,y,w,h) {
    const k=Math.max(.0001,w/W,h/H)
    const u=(W-w/k)/2, v=(H-h/k)/2
    node.style.transform=`translate(${x-u*k}px,${y-v*k}px) scale(${k})`
    node.style.clipPath=`inset(${v}px ${u}px)`
    node.style.visibility=w>.01&&h>.01?'visible':'hidden'
  }
  function block({cell,quarter},x,y,w,h,radii) {
    cell.style.left=x+'px'
    cell.style.top=y+'px'
    cell.style.width=w+'px'
    cell.style.height=h+'px'
    quarter.setAttribute('d',radii.map(r=>'M0 0 H'+r+' A'+r+' '+r+' 0 0 1 0 '+r+'Z').join(' '))
  }
  turn.cell.style.transform='rotate(180deg)'
  function seek(t) {
    time=t
    from.inert=t>=.5
    to.inert=t<.5
    const rest=t===0||t===1
    for(const {cell} of [corner,turn]) cell.style.display=rest?'none':'block'
    if(rest) {
      for(const n of [from,to]) {
        n.style.transform='none'
        n.style.clipPath='none'
        n.style.visibility=n.inert?'hidden':'visible'
        n.style.opacity=n.inert?'0':'1'
      }
      return
    }
    from.style.opacity=to.style.opacity='1'
    // The column leads on entry. The row leads the final expansion.
    const u=.51*ease(t/.50)+.49*ease((t-.52)/.48)
    const v=.46*ease((t-.1)/.45)+.54*ease((t-.46)/.44)
    const open=ease(t/.37)*ease((1-t)/.37)
    const m=Math.min(W,H)*.027*open
    const halfGap=m*.33
    const sx=m+(W-2*m)*(1-u)
    const sy=m+(H-2*m)*(1-v)
    const left=Math.max(0,sx-m-halfGap), right=Math.max(0,W-m-sx-halfGap)
    const upper=Math.max(0,sy-m-halfGap), lower=Math.max(0,H-m-sy-halfGap)
    picture(from,m,m,left,upper)
    picture(to,sx+halfGap,sy+halfGap,right,lower)
    const q=ease((t-.14)/.72)
    block(corner,sx+halfGap,m,right,upper,[1.44-.44*q,.95-.5*q,.54-.55*q+.03])
    block(turn,m,sy+halfGap,left,lower,[1.44-.44*(1-q),.45+.50*q,.02+.55*q])
  }
  api.resize((w,h)=>{W=Math.max(1,w);H=Math.max(1,h);seek(time)})
  return {seek,play:()=>api.tween(p.duration,seek)}
}
