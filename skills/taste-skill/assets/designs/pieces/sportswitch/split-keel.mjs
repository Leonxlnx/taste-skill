export const meta = {
  id:'split-keel',title:'Split keel',kind:'transition',ratio:1.75,
  tags:['surf','fish tail','longboard','rail','coast'],
  use:'Carry a surf collection from the shaping bay to open water.',
  interaction:'A pointed nose banks up the frame. A deep fish tail cuts the next scene into the space between the rails.',
  defaults:{paper:'#fff4d2',ink:'#073c46',accent:'#f94838',resin:'#80e0c3',duration:1260}
}

export function mount(root,p,api) {
  const {from,to,svg}=api
  from.style.zIndex='0'
  to.style.zIndex='2'
  const pass=svg('svg',{'aria-hidden':true},root)
  pass.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:1'
  const rail=svg('g',{},pass)
  const paint=(d,fill)=>svg('path',{d,fill},rail)
  // Two very different rails share the stringer at y = 0.
  paint('M0 0C-28 -48 -53 -74 -116 -92L-250 -110V110L-116 92Q-34 75 0 0Z',p.ink)
  paint('M-3.1 0C-36 -50 -65 -72 -120 -86L-250 -98V98L-119 86Q-38 72 -3.1 0Z',p.paper)
  paint('M-7 0C-44 -52 -66 -66 -120 -77L-250 -91V91L-120 77Q-42 64 -7 0Z',p.resin)
  paint('M-7 0L-250 0V91L-120 77Q-42 64 -7 0Z',p.accent)
  paint('M-3.1 0L-250 -2V2Z',p.ink)
  const keel=svg('path',{fill:p.ink,'fill-rule':'evenodd'},pass)
  const inset=svg('path',{fill:p.paper,'fill-rule':'evenodd'},pass)
  const ease=x=>x*x*(3-2*x)
  let time=0,w=1,h=1
  function seek(t) {
    time=t
    from.inert=t>=.5
    to.inert=t<.5
    from.style.visibility=t>=1?'hidden':'visible'
    to.style.visibility=t<=0?'hidden':'visible'
    pass.style.visibility=t>0&&t<1?'visible':'hidden'
    const progress=ease(t)
    const head=-2+233*progress
    const tail=-76+245*progress
    const sweep=-.24*Math.sin(Math.PI*t)
    const mid=60-20*progress
    rail.setAttribute('transform','matrix('+[w/100,h*sweep/100,0,h/100,w*head/100,
      h*(mid+sweep*(head-50))/100].join(' ')+')')
    function notch(delta) {
      const pt=(x,y)=>w*(tail+x+delta)/100+' '+h*(mid+y+sweep*(tail+x+delta-50))/100
      return 'M'+pt(-202,-115)+'L'+pt(-34,-115)
        +'C'+pt(-43,-66)+' '+pt(-48,-34)+' '+pt(-48,-26)
        +'Q'+pt(-35,-27)+' '+pt(0,0)
        +'Q'+pt(-35,27)+' '+pt(-48,26)
        +'C'+pt(-48,34)+' '+pt(-43,66)+' '+pt(-34,115)
        +'L'+pt(-202,115)+'Z'
    }
    const cut=notch(0)
    keel.setAttribute('d',notch(7)+cut)
    inset.setAttribute('d',notch(5.5)+cut)
    to.style.clipPath=t>0&&t<1?'path("'+cut+'")':'none'
  }
  api.resize((x,y)=>{w=x||1;h=y||1;seek(time)})
  return {seek,play:()=>api.tween(p.duration,seek)}
}
