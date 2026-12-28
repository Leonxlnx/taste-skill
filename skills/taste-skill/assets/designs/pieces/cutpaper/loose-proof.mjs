export const meta = {
  id:'loose-proof', title:'Loose proof', kind:'transition',
  tags:['photography','gravity','print'],
  use:'Lift a photographic print from a stack and let it slip out of view.',
  interaction:'Scrub to hold the proof at its highest point or let it fall.',
  ratio:1.55, defaults:{paper:'#f9f8f2',ink:'#18181c',accent:'#fff9eb',duration:1170}
}

export function mount(root,p,api){
  const {from,to}=api
  api.css(`
    .proof,.glaze{position:absolute;inset:0}
    .proof{z-index:1;transform-origin:49% 54%}
    .glaze{z-index:2;pointer-events:none;background:linear-gradient(123deg,
      color-mix(in srgb,var(--accent) 23%,transparent),transparent 42%,
      color-mix(in srgb,var(--ink) 8%,transparent))}
  `)
  const sheet=api.el('div',{class:'proof'},root)
  sheet.appendChild(from)
  const glaze=api.el('div',{class:'glaze','aria-hidden':'true'},sheet)
  to.style.zIndex='0'
  let width=1,height=1,time=0
  const cap=t=>Math.max(0,Math.min(1,t))
  function seek(t){
    from.inert=t>=.5
    to.inert=t<.5
    time=cap(t)
    sheet.style.visibility=from.style.visibility=time===1?'hidden':'visible'
    to.style.visibility=time===0?'hidden':'visible'
    if(time===0||time===1){
      glaze.hidden=true
      sheet.style.transform=to.style.transform='none'
      sheet.style.boxShadow='none'
      return
    }
    glaze.hidden=false
    const grip=cap(time/.42),lift=grip*grip*(3-2*grip)
    const slip=cap((time-.31)/.69)
    const settled=1-time*time*(3-2*time)
    const size=Math.min(width,height)
    const angle=Math.min(1,2.4*size/Math.max(width,height))
    const turn=angle*(-5.5*lift+26*slip**1.8)
    const drop=height*1.3+size*.22+width*Math.sin(angle*.38)*.7
    const x=size*(-.038*lift+.23*slip**1.5)
    const y=-size*.094*lift+drop*slip*slip
    const scale=1-.19*lift+.035*slip
    const rim=size*.027*lift
    const depth=size*(.053*lift+.05*slip)
    const shadow=(opacity)=>`color-mix(in srgb,var(--ink) ${opacity}%,transparent)`
    sheet.style.transform=`translate(${x}px,${y}px) perspective(${2.9*Math.max(width,height)}px)
      rotateZ(${turn}deg) rotateX(${lift*9-slip*16}deg) rotateY(${angle*(6*lift-11*slip)}deg) scale(${scale})`
    sheet.style.boxShadow=`0 0 0 ${rim}px var(--paper),
      ${-.15*depth}px ${.56*depth}px ${.42*depth}px ${rim}px ${shadow(18)},
      ${-.46*depth}px ${depth}px ${1.47*depth}px ${rim}px ${shadow(32)}`
    glaze.style.opacity=String(.72*lift)
    to.style.transform=`scale(${1+.04*settled})`
  }
  api.resize((w,h)=>{width=Math.max(1,w);height=Math.max(1,h);seek(time)})
  seek(0)
  return {seek,play:()=>api.tween(p.duration,seek)}
}
