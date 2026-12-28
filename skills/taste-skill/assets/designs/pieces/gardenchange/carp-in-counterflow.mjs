export const meta = {
  id:'carp-in-counterflow', title:'Carp in counterflow', kind:'transition',
  tags:['river','koi','woodcut'],
  use:'Join pond, ceramics or water garden imagery on two opposing currents.',
  interaction:'A pair of koi pass head to tail. Each one pulls half the new view in its wake.',
  ratio:1.75,
  defaults:{paper:'#fff8e4',ink:'#142e3c',accent:'#e44431',water:'#74d3cf',duration:1810}
}

export function mount(root,p,api) {
  const {svg,from,to}=api
  from.style.zIndex='0'
  to.style.zIndex='1'
  api.css('.pond{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:2}')
  const pond=svg('svg',{class:'pond','aria-hidden':'true','stroke-linejoin':'round','stroke-linecap':'round'},root)
  const {ink,paper,accent,water}=p
  function brush(g,d,fill,stroke,width) {
    return svg('path',{d,fill,stroke,'stroke-width':width},g)
  }
  function carp(main,spot) {
    const wake=[ink,water,paper,ink,paper].map(color=>brush(pond,'','none',color,1))
    const school=svg('g',{},pond)
    const tail=svg('g',{},school)
    brush(tail,'M-27 0 C-35 -1 -38 -13 -50 -11 Q-46 -7 -47 0 Q-50 7 -57 10 C-46 17 -38 5 -27 1Z',main,ink,.68)
    brush(tail,'M-31 0 Q-44 1 -47 -8 M-33 1 Q-45 3 -51 10 M-37 0 L-45 0','none',ink,.33)
    const fins=[-1,1].map(side=>{
      const fin=svg('g',{},school)
      brush(fin,'M-10 5 Q-11 17 -22 18 Q-24 10 -16 4Z M-24 4 Q-25 11 -32 10 L-30 2Z',main,ink,.53)
      brush(fin,'M-14 8 L-20 16 M-16 7 L-21 13 M-26 5 L-30 9','none',ink,.28)
      return {fin,side}
    })
    brush(school,'M0 0 C-.6 -7 -9 -10 -18 -8 C-27 -6 -30 -1 -37 -1 L-37 1 C-29 1 -27 7 -16 8 C-8 9 -1 6 0 0Z',main,ink,.82)
    brush(school,'M-1 0 C-5 -2 -5 -6 -9 -6 Q-9 -2 -12 0 Q-8 4 -8 6 Q-3 6 -1 0Z M-17 -8 Q-10 -4 -16 1 Q-11 4 -15 8 Q-22 8 -23 5 C-18 2 -27 0 -19 -3Z M-27 -4 Q-29 -1 -26 0 Q-25 5 -29 4 Q-30 1 -33 1 L-30 -2Z',spot)
    brush(school,'M-6 -6 Q-13 -6 -12 -1 M-6 6 Q-13 6 -12 1 M-9 0 Q-20 -2 -31 0 Q-18 2 -9 0 M-1 -.5 Q2 -2 1 -5 M-1 1 Q1 3 3 2','none',ink,.47)
    for(const y of [-3.6,3.6])svg('circle',{cx:-4.7,cy:y,r:1.04,fill:ink,stroke:paper,'stroke-width':.35},school)
    let scales=''
    for(let i=0;i<6;i++) for(let j=0;j<4;j++) {
      const x=-13.6-i*2.35-(j%2)*1.15
      const y=(j-2)*2.46
      if(i===5&&(j===0||j===3))continue
      scales+=`M${x} ${y}q-2.8 1.24 0 2.48`
    }
    brush(school,scales,'none',ink,.19)
    return {wake,school,tail,fins}
  }
  const currents=[carp(paper,accent),carp(accent,paper)]
  const ease=x=>x<=0?0:x>=1?1:x*x*(3-2*x)
  let w=1,h=1,last=0
  function seek(t) {
    last=t
    to.style.background=t>0&&t<1?'var(--paper)':''
    from.inert=t>.5
    to.inert=t<=.5
    from.style.display=t===1?'none':''
    to.style.display=t===0?'none':''
    to.style.clipPath='none'
    pond.style.display=!t||t===1?'none':''
    if(!t||t===1)return
    const unit=Math.min(w*.82,h)/100
    const seam=Math.max(.65,unit*.1)
    const mid=x=>h*.5+7*unit*Math.sin(x*5.7/w+t*4)
    let mask=''
    currents.forEach(({wake,school,tail,fins},i)=>{
      const sign=i?-1:1
      const f=ease((t-i*.045)/.955)
      const advance=sign*((w+78*unit)*f-9*unit)
      const x=(i?w:0)+advance,y=mid(x)-sign*13*unit
      const rot=Math.atan(39.9*unit/w*Math.cos(x*5.7/w+4*t))*180/Math.PI
      school.setAttribute('transform',`translate(${x} ${y}) rotate(${rot+i*180}) scale(${unit})`)
      const wag=Math.cos(t*22+i*1.1)
      tail.setAttribute('transform',`rotate(${wag*17} -33 0)`)
      for(const {fin,side} of fins)fin.setAttribute('transform',`scale(1 ${side}) rotate(${wag*11} -14 5)`)
      const edgeY=i?h+4:-4
      const start=x-sign*5*unit
      const end=i?w+4:-4
      const front=offset=>{
        const X=n=>start+sign*(n+offset)*unit
        return `M${X(-58)} ${edgeY} C${X(-41)} ${edgeY} ${X(-56)} ${y-sign*17*unit} ${X(-23)} ${y-sign*13*unit} Q${X(5)} ${y-sign*10*unit} ${X(0)} ${mid(start)+sign*seam}`
      }
      let path=front(0)
      for(let j=1;j<=36;j++) {
        const px=start+(end-start)*j/36
        path+=`L${px.toFixed(2)} ${(mid(px)+sign*seam).toFixed(2)}`
      }
      // The lower contour runs in the same winding direction as the upper one.
      mask+=path+`L${end} ${edgeY}Z`
      wake.forEach((node,j)=>{
        node.setAttribute('d',front([0,2.1,4.2,6.1,-3.3][j]))
        node.setAttribute('stroke-width',unit*[4.9,1.87,.77,.32,.44][j])
      })
    })
    to.style.clipPath=`path("${mask}")`
  }
  api.resize((a,b)=>{w=a||1;h=b||1;seek(last)})
  return {seek,play:()=>api.tween(p.duration,seek)}
}
