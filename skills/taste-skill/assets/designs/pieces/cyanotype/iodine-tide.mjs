export const meta = {
  id: 'iodine-tide', title: 'Iodine tide', kind: 'transition',
  tags: ['developer', 'darkroom', 'chemistry'],
  use: 'Immerse a print in a tray of developer to bring up the next photograph.',
  interaction: 'Tilt the bath through the frame. The negative meniscus passes first and the wet image clears behind it.',
  ratio: 1.48,
  defaults: { paper: '#fff7df', ink: '#21142d', accent: '#a43b74', duration: 1550 }
}

export function mount(root, p, api) {
  const { from, to } = api
  api.css(`
    .bath,.emulsion,.invert{position:absolute;inset:0;pointer-events:none}
    .bath{overflow:hidden}
    .invert{backdrop-filter:grayscale(.85) invert(1) contrast(1.45);background:color-mix(in srgb,var(--accent) 23%,transparent)}
    .emulsion{width:100%;height:100%;fill:none;stroke-linejoin:round;stroke-linecap:round}
  `)
  const tray = api.el('div',{class:'bath','aria-hidden':'true'},root)
  const silver = api.el('div',{class:'invert'},tray)
  const svg = api.svg('svg',{class:'emulsion'},tray)
  const mark = (color, opacity) => api.svg('path',{stroke:color,opacity},svg)
  const shadow = mark(p.ink,.72), margin = mark(p.accent,.78)
  const glint = mark(p.paper,.97), hair = mark(p.paper,.68)
  const pockets = api.svg('path',{fill:p.ink,'fill-opacity':.56,stroke:p.paper},svg)
  const {sin, cos, exp} = Math
  const ease = v => (1 - cos(Math.PI * Math.max(0,Math.min(1,v)))) / 2
  let w=1,h=1,s=1,last=0

  function seek(t) {
    last=t
    from.inert=t>=.5
    to.inert=t<.5
    to.style.pointerEvents=to.inert?'none':'auto'
    to.style.backgroundColor=t===0||t===1?'transparent':'var(--paper)'
    from.style.opacity=t===1?'0':'1'
    to.style.opacity=t===0?'0':'1'
    const active=t>0 && t<1
    tray.hidden=!active
    if (!active) {
      to.style.clipPath=from.style.filter=to.style.filter='none'
      return
    }

    const a=ease(t), wet=sin(Math.PI*a)
    tray.style.opacity=String(ease(t/.18)*ease((1-t)/.18))
    const y0=(1-a)*h+(.5-a)*.78*s
    // A broad tilted surface, with narrow capillary tongues lagging the swash.
    function level(x) {
      const q=x/w
      const u=x/s
      const slope=(q-.5)*(.19*cos(4.5*a)-.13)
      let y=slope+.052*sin(6.6*q-5*a)+.02*sin(14.5*u+8*a)
      y+=.005*sin(53*u-12*a)+.0023*cos(111*u-20*a)
      for (let k=0;k<6;k++) {
        const d=(q-.062-k*.17-.036*sin(6*a+k))*w/s
        y-=.10*exp(-d*d*(370+220*cos(k*8.15)))*(.55+.45*sin(9*a+3.1*k))
      }
      return y0+s*y
    }
    const rear=x=>s*(.038+.013*sin(23*x/s-5*a)+.009*cos(38*x/s+9*a)+.042*(1+sin(7*x/w+6*a)))
    const coords=(x,y)=>x.toFixed(2)+' '+y.toFixed(2)
    let front='',back='',reflection=''
    const count=Math.min(300,Math.ceil(125*w/s))
    for (let i=0;i<=count;i++) {
      const x=-2+(w+4)*i/count, y=level(x), depth=rear(x)
      const op=i===0?'M':'L'
      front+=op+coords(x,y)
      back+=op+coords(x,y+depth)
      reflection+=op+coords(x,y+depth*.11)
    }
    const close='L'+coords(w+2,h+s)+'L'+coords(-2,h+s)+'Z'
    to.style.clipPath='path("'+front+close+'")'
    silver.style.clipPath='path(evenodd, "'+front+close+back+close+'")'
    shadow.setAttribute('d',back)
    margin.setAttribute('d',front)
    glint.setAttribute('d',reflection)
    hair.setAttribute('d',back)
    from.style.filter='sepia('+(.36*wet)+') contrast('+(1+.31*wet)+')'
    to.style.filter='saturate('+(1-.9*wet)+') contrast('+(1+.24*wet)+')'
    // Small air pockets follow the wet side, attached to the same material points.
    let d=''
    for (let i=1;i<=17;i++) {
      const x=w*((i*.6781)%1)+.012*s*sin(i+6*a)
      const r=s*(.0028+.0070*(.5+.5*sin(i*3.43+1.5))**3)
      const y=level(x)+rear(x)*(.39+.22*sin(i*9.31-5*a))
      d+='M'+coords(x-r,y)+'a'+r+' '+r+' 0 1 0 '+(2*r)+' 0a'+r+' '+r+' 0 1 0 '+(-2*r)+' 0Z'
    }
    pockets.setAttribute('d',d)
  }
  api.resize((width,height)=>{
    w=Math.max(1,width); h=Math.max(1,height); s=Math.min(w,h)
    for (const [line,size] of [[shadow,.013],[margin,.019],[glint,.004],[hair,.0016],[pockets,.0018]]) {
      line.setAttribute('stroke-width',Math.max(.7,s*size))
    }
    seek(last)
  })
  return {seek,play:()=>api.tween(p.duration,seek)}
}
