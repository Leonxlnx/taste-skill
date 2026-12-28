export const meta = {
  id:'villa-plan', title:'Villa plan', kind:'transition',
  tags:['architecture','plan','drafting','scale'],
  use:'Move from an architectural elevation or a site photograph into the principal room.',
  interaction:'A villa takes shape on translucent drafting paper. Its rounded bay fills with the next view before the eye travels into the central room.',
  ratio:1.6,
  defaults:{paper:'#162630',ink:'#183f52',accent:'#f2f5e9',duration:2220}
}

export function mount(root,p,api) {
  const {from,to}=api
  api.css(`
    .vellum,.salon,.draft{position:absolute;inset:0;width:100%;height:100%}
    .vellum,.draft{pointer-events:none}
    .vellum{background:linear-gradient(115deg,var(--paper),var(--ink))}
    .salon{background:var(--paper)}
    .draft{overflow:visible}
  `)
  const vellum=api.el('div',{class:'vellum','aria-hidden':'true'},root)
  const salon=api.el('div',{class:'salon'},root)
  salon.appendChild(to)
  const draft=api.svg('svg',{class:'draft','aria-hidden':'true',viewBox:'0 0 160 100',preserveAspectRatio:'none'},root)
  const plan=api.svg('g',{fill:'none',stroke:'var(--accent)','stroke-linejoin':'round'},draft)
  const line=(d,width,opacity=1)=>api.svg('path',{d,'stroke-width':width,opacity,pathLength:1},plan)
  const bay=Array.from({length:31},(_,i)=>{
    const a=Math.PI*(i/30-.5)
    return [123+23*Math.cos(a),47+23*Math.sin(a)]
  })
  const perimeter=[[9,28],[26,28],[26,12],[99,12],[99,24],...bay,[99,70],
    [99,89],[57,89],[57,75],[9,75]]
  const shell=line('M'+perimeter.map(q=>q.join(' ')).join('L')+'Z',1.22)
  const walls=line('M26 28H50V12 M39 75V55H9 M39 55V44 M39 32V28 M71 12V26H88 M95 26H99V24 M99 70H88 M78 70H57V75 M113 24V38 M113 56V70 M29 55V75',.87)
  const details=line('M113 38H130A17 17 0 0 1 113 55 M39 44H27A12 12 0 0 1 39 32 M78 70V80A10 10 0 0 0 88 70 M51 23H69V14 M17 28V18H26 M99 79H129V75H99 M16 75V86H57 M113 27H123A20 20 0 0 1 123 67H113',.31,.92)
  const lands=line('M-25 16H13V4H107V15H128A32 32 0 0 1 128 79H108V97H4V80H-11 M-12 92H50V97 M-5 25H16V10H20 M3 31H-14 M155 12V25 M-10 118L-4 93V84',.26,.78)
  let steps='M11 57H27V73H11Z M19 57V73 M64 81H94 M64 83H94'
  for(let i=1;i<9;i++)steps+=`M11 ${57+1.79*i}H27`
  line(steps,.24,.92)
  for(const x of [68,83,98,113,128]){
    api.svg('rect',{x:x-.8,y:77.2,width:1.6,height:1.6,fill:'var(--accent)',stroke:'none'},plan)
  }
  const phase=(t,a,b)=>{
    const x=Math.min(1,Math.max(0,(t-a)/(b-a)))
    return x*x*(3-2*x)
  }

  function seek(t) {
    const trace=phase(t,.036,.43)
    const place=phase(t,.075,.53)
    const enter=phase(t,.5,.938)
    const finish=phase(t,.47,1)
    const presence=phase(t,.03,.254)*(1-phase(t,.59,.848))
    const s=.68+.28*place+2.17*enter
    const x=18*(1-place)+3*enter, y=8*(place-1)
    // The clipping contour and all pen strokes share the same drawing coordinates.
    plan.setAttribute('transform',`translate(${80+x} ${50+y}) scale(${s}) translate(-80 -50)`)
    shell.setAttribute('stroke-dasharray',trace+' 2')
    walls.setAttribute('stroke-dasharray',phase(t,.08,.438)+' 2')
    details.setAttribute('stroke-dasharray',phase(t,.16,.53)+' 2')
    lands.setAttribute('stroke-dasharray',phase(t,.013,.32)+' 2')
    draft.style.opacity=presence
    vellum.style.opacity=.76*presence
    salon.style.clipPath=t===1?'none':
      `polygon(${perimeter.map(([a,b])=>(80+x+(a-80)*s)/1.6+'% '+(50+y+(b-50)*s)+'%').join(',')})`
    const light=phase(t,.125,.506)
    salon.style.maskImage=t===1?'none':`linear-gradient(249deg,#000 ${-26+128*light}%,transparent ${124*light}%)`
    salon.style.opacity=phase(t,.13,.245)
    from.style.transform=t===0?'none':`scale(${1+.08*trace}) translateX(${-2.8*trace}%)`
    to.style.transform=t===1?'none':`scale(${1+.09*(1-finish)}) translateX(${3.4*(1-finish)}%)`
    from.style.visibility=t===1?'hidden':'visible'
    to.style.visibility=t===0?'hidden':'visible'
    from.inert=t>=.52
    to.inert=t<.52
    from.style.pointerEvents=from.inert?'none':'auto'
    salon.style.pointerEvents=to.inert?'none':'auto'
    from.style.opacity=t===1?0:1
    to.style.opacity=t===0?0:1
  }

  seek(0)
  return {seek,play:()=>api.tween(p.duration,seek)}
}
