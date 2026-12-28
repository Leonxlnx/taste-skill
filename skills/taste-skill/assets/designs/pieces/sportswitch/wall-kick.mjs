export const meta = {
  id:'wall-kick',title:'Wall kick',kind:'transition',ratio:1.88,
  tags:['freestyle','swimming','pool','splash','turn'],
  use:'Reverse the direction of a racing or swimwear sequence at the pool wall.',
  interaction:'Three wakes hit the end marks in succession and kick back across the lane ropes.',
  defaults:{paper:'#edfff4',ink:'#092c71',accent:'#21ccd0',buoy:'#ff4e31',duration:1410}
}

export function mount(root,p,api) {
  const {from,to,svg}=api
  from.style.zIndex='0'
  to.style.zIndex='2'
  const pool=svg('svg',{viewBox:'0 0 180 100',preserveAspectRatio:'none','aria-hidden':true},root)
  pool.style.cssText='position:absolute;inset:0;width:100%;height:100%;z-index:1;pointer-events:none'
  svg('rect',{width:180,height:100,fill:p.accent},pool)
  for(const y of [16.67,50,83.33]) {
    svg('path',{d:'M0 '+y+'h154m0 -9v18',fill:'none',stroke:p.ink,'stroke-width':4.7},pool)
  }
  for(const y of [33.33,66.67]) {
    svg('path',{d:'M0 '+y+'H180',stroke:p.paper,'stroke-width':4.2},pool)
    svg('path',{d:'M0 '+y+'H133',stroke:p.ink,'stroke-width':4.2,'stroke-dasharray':'9 9'},pool)
    svg('path',{d:'M139 '+y+'H180',stroke:p.buoy,'stroke-width':4.2},pool)
  }
  const foam=svg('svg',{'aria-hidden':true},root)
  foam.style.cssText='position:absolute;inset:0;width:100%;height:100%;z-index:3;pointer-events:none'
  const froth=svg('path',{fill:p.paper,'fill-rule':'evenodd'},foam)
  let w=1,h=1,time=0
  const ease=x=>x<=0?0:x>=1?1:x*x*(3-2*x)
  // Each finger joins its neighbour at a cusp. Cutting the return wake in reverse
  // lets the same lane change direction without mirroring the live page.
  function wake(t,back,offset) {
    const end=back?w+2:-2,dir=back?-1:1
    let d='M'+end+' -1'
    for(let i=0;i<3;i++){
      const lag=[.073,0,.136][i]
      const a=back?ease((t-.404-lag)/.46):ease((t-lag)/.455)
      const reach=Math.min(.18*w,.52*h)
      const nose=-1.72*reach+(w+3.1*reach)*a+offset*reach
      const xy=(x,y)=>(end+dir*(nose+x*reach))+' '+(h*(y+i)/3)
      d+='L'+xy(-.16,0)
        +'C'+xy(.31,.05)+' '+xy(-.03,.22)+' '+xy(.6,.11)
        +'C'+xy(1.11,.025)+' '+xy(1,.32)+' '+xy(.45,.3)
        +'Q'+xy(-.2,.3)+' '+xy(.22,.39)
        +'C'+xy(.73,.49)+' '+xy(1.27,.28)+' '+xy(1.32,.48)
        +'C'+xy(1.36,.63)+' '+xy(.63,.56)+' '+xy(.31,.64)
        +'Q'+xy(-.12,.76)+' '+xy(.61,.74)
        +'C'+xy(1.1,.71)+' '+xy(.9,.95)+' '+xy(.36,.86)
        +'Q'+xy(-.18,.79)+' '+xy(-.23,1)
    }
    return d+'L'+end+' '+(h+1)+'Z'
  }
  function seek(t) {
    time=t
    from.inert=t>=.5
    to.inert=t<.5
    from.style.visibility=t>=1?'hidden':'visible'
    to.style.visibility=t<=.404?'hidden':'visible'
    pool.style.visibility=foam.style.visibility=t>0&&t<1?'visible':'hidden'
    if(t===0||t===1){
      to.style.clipPath='none'
      pool.style.clipPath='none'
      froth.setAttribute('d','')
      return
    }
    const rush=wake(t,false,0),kick=wake(t,true,0)
    pool.style.clipPath='path("'+rush+'")'
    to.style.clipPath='path("'+kick+'")'
    froth.setAttribute('d',rush+wake(t,false,-.31)+kick+wake(t,true,.26))
  }
  api.resize((x,y)=>{w=x||1;h=y||1;seek(time)})
  return {seek,play:()=>api.tween(p.duration,seek)}
}
