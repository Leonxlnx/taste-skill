export const meta = {
  id:'chainring-dive',title:'Chainring dive',kind:'transition',ratio:1.55,
  tags:['cycling','sprocket','crank','zoom','negative space'],
  use:'Move through a crankset from a detail on a road bike to the ride.',
  interaction:'A chainring rolls into shot with five glimpses of the next scene. The camera follows one cutout through.',
  defaults:{paper:'#edeee5',ink:'#111419',accent:'#ff6039',duration:1480}
}

export function mount(root,p,api) {
  const {from,to,svg}=api
  from.style.zIndex='0'
  to.style.zIndex='2'
  const plate=svg('svg',{'aria-hidden':true},root)
  plate.style.cssText='position:absolute;inset:0;width:100%;height:100%;z-index:1;pointer-events:none'
  const drive=svg('g',{},plate)
  const TAU=Math.PI*2
  function polar(r,a) { return r*Math.cos(a)+' '+r*Math.sin(a) }
  const pitch=TAU/24
  let teeth=''
  for(let n=0;n<24;n++){
    const a=n*pitch
    teeth+=(n?'L':'M')+polar(91,a)+'L'+polar(91,a+pitch*.24)
      +'L'+polar(100,a+pitch*.35)+'L'+polar(100,a+pitch*.63)
      +'L'+polar(91,a+pitch*.76)
  }
  svg('path',{d:teeth+'Z',fill:p.ink},drive)
  svg('circle',{r:85,fill:p.accent},drive)
  svg('circle',{r:81,fill:p.ink},drive)
  svg('circle',{r:31,fill:p.accent},drive)
  svg('circle',{r:19,fill:p.paper,stroke:p.ink,'stroke-width':6},drive)
  for(let i=0;i<5;i++){
    const bolt=svg('g',{transform:'rotate('+(i*72+36)+')'},drive)
    svg('path',{d:'M24 -3L61 -6Q71 0 61 6L24 3Z',fill:p.accent},bolt)
    svg('circle',{cx:59,cy:0,r:3.3,fill:p.ink},bolt)
  }
  let w=1,h=1,time=0
  const ease=x=>x<=0?0:x>=1?1:x*x*(3-2*x)
  function seek(t) {
    time=t
    from.inert=t>=.52
    to.inert=t<.52
    from.style.visibility=t>=1?'hidden':'visible'
    to.style.visibility=t<=0?'hidden':'visible'
    plate.style.visibility=t===0||t===1?'hidden':'visible'
    const roll=ease(t/.584),push=ease((t-.447)/.553)
    const radius=.56*Math.min(w,h)
    // Keep the selected void on the optical axis while the chainring grows.
    const reach=Math.hypot(w,h)*3.25
    const scale=radius*Math.pow(reach/radius,push)/100
    const angle=-3.27+2.55*roll+.89*push
    const a=scale*Math.cos(angle),b=scale*Math.sin(angle)
    const x=(-1.05*radius*(1-roll)+.42*w*roll)*(1-push)+(.5*w-55*a)*push
    const y=h*(.85-.32*roll)*(1-push)+(.5*h-55*b)*push
    drive.setAttribute('transform','matrix('+[a,b,-b,a,x,y].join(' ')+')')
    let windows=''
    for(let i=0;i<5;i++){
      const theta=angle+i*TAU/5
      const pt=(r,v)=>x+scale*r*Math.cos(theta+v)+' '+(y+scale*r*Math.sin(theta+v))
      // Each hole has a rounded outer shoulder and a much tighter inner radius.
      windows+='M'+pt(38,-.24)+'Q'+pt(38,-.40)+' '+pt(46,-.41)
        +'L'+pt(69,-.45)+'Q'+pt(78,-.46)+' '+pt(78,-.32)
        +'Q'+pt(82,0)+' '+pt(78,.32)+'Q'+pt(78,.46)+' '+pt(69,.45)
        +'L'+pt(46,.41)+'Q'+pt(38,.40)+' '+pt(38,.24)
        +'Q'+pt(39,0)+' '+pt(38,-.24)+'Z'
    }
    to.style.clipPath=t<=0||t>=1?'none':'path("'+windows+'")'
  }
  api.resize((x,y)=>{w=x||1;h=y||1;seek(time)})
  return {seek,play:()=>api.tween(p.duration,seek)}
}
