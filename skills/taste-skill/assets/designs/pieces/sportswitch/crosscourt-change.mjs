export const meta = {
  id:'crosscourt-change',title:'Crosscourt change',kind:'transition',ratio:1.55,
  tags:['tennis','return','clay court','racquet','topspin'],
  use:'Cut from the serve to the return or trade between two players in a match.',
  interaction:'The strings give under the ball. Its crosscourt return opens the new view between two clay tramlines.',
  defaults:{paper:'#fff5da',ink:'#112b3d',accent:'#d84a32',felt:'#dcf442',duration:1540}
}

export function mount(root,p,api) {
  const {from,to,svg}=api
  from.style.zIndex='0'
  to.style.zIndex='2'
  function sheet(level) {
    const node=svg('svg',{width:'100%',height:'100%','aria-hidden':true},root)
    node.style.cssText='position:absolute;inset:0;pointer-events:none;z-index:'+level
    return node
  }
  const clay=sheet(1), action=sheet(3)
  const field=svg('g',{},clay)
  const court=svg('path',{fill:p.accent},field)
  const chalk=svg('path',{fill:'none',stroke:p.paper,'stroke-width':.009},field)
  const racquet=svg('g',{'stroke-linejoin':'round',fill:'none'},action)
  const stroke=(parent,d,color,weight)=>svg('path',{d,stroke:color,'stroke-width':weight,fill:'none'},parent)
  const stem='M-17 22 Q-4 38 -2.3 60 V95 H2.3 V60 Q4 38 17 22'
  stroke(racquet,stem,p.ink,4)
  stroke(racquet,stem,p.paper,1.1)
  stroke(racquet,'M0 56V98',p.ink,9)
  stroke(racquet,'M0 57V95',p.paper,6.6)
  stroke(racquet,'M0 48V57',p.accent,7.2)
  let binding=''
  for(let i=0;i<9;i++)binding+='M-3.3 '+(59+4*i)+' l6.6 2.2'
  stroke(racquet,binding,p.ink,.53)
  const rim=(color,weight,y)=>svg('ellipse',{rx:23,ry:32,cy:y,stroke:color,'stroke-width':weight},racquet)
  const cords=stroke(racquet,'',p.paper,.46)
  rim(p.ink,5.3,1.28)
  rim(p.paper,4.6,0)
  rim(p.ink,3.3,0)
  rim(p.accent,.66,-.42)
  const ball=svg('g',{},action)
  svg('circle',{r:10,fill:p.felt},ball)
  const stitches=svg('g',{},ball)
  const seams='M-7.5 -6.61 C-.5 -6 -.5 6 -7.5 6.61 M7.5 -6.61 C.5 -6 .5 6 7.5 6.61'
  stroke(stitches,seams,p.ink,1.64).setAttribute('opacity',.32)
  stroke(stitches,seams,p.paper,1.15)
  svg('circle',{r:10,stroke:p.ink,'stroke-width':.61,fill:'none'},ball)

  const clamp=x=>Math.min(1,Math.max(0,x))
  const ease=x=>{const u=clamp(x);return u*u*(3-2*u)}
  let w=1,h=1,last=0
  function seek(progress) {
    last=progress
    // Trim the off-screen approach and recovery to a few frames at either end.
    const t=.118+.755*progress
    from.inert=t>=.565
    to.inert=t<.565
    from.style.visibility=progress>=1?'hidden':'visible'
    to.style.visibility=t<=.422?'hidden':'visible'
    clay.style.visibility=action.style.visibility=progress>0&&progress<1?'visible':'hidden'
    if (progress===0||progress===1) {
      to.style.clipPath='none'
      return
    }
    const hit=.43
    const draw=ease(t/hit)
    const bow=ease((t-.364)/.066)*(1-ease((t-hit)/.079))
    const follow=ease((t-hit)/.427)
    const arrive=clamp((hit-t)/.337)
    const flight=clamp((t-hit)/.329)
    const run=flight*(1.55-.55*flight)
    const unit=Math.min(w,h)/100

    // The rebound, painted lines and live aperture share the court's two axes.
    const cx=.37,cy=.545
    const front=-.71+.782*draw+run
    const width=.244*ease((t-.093)/.314)+.69*ease((t-.459)/.495)
    field.setAttribute('transform','matrix('+[w,-.5*h,.27*w,h,cx*w,cy*h].join(' ')+')')
    court.setAttribute('d','M-1 '+(-width)+'H'+front+'V'+width+'H-1Z')
    const line=width*.91,inside=line-.057*draw,far=front-.054
    chalk.setAttribute('d','M-1 '+(-line)+'H'+far+'V'+line+'H-1 M-1 '+(-inside)+'H'+far+
      ' M-1 '+inside+'H'+far+' M'+(far-.41)+' '+(-inside)+'V'+inside+' M-1 0H'+(far-.41))
    const reach=run-.047
    const side=.163*ease((t-.422)/.124)+.646*ease((t-.484)/.505)
    const corner=(u,v)=>100*(cx+u+.27*v)+'% '+100*(cy-.5*u+v)+'%'
    to.style.clipPath='polygon('+[corner(-1,-side),corner(reach,-side),
      corner(reach,side),corner(-1,side)].join(',')+')'

    const x=-.46+.815*draw+.69*follow
    const y=1.09-.55*draw-1.42*follow
    const angle=-8+39*draw+43*follow
    racquet.setAttribute('transform','translate('+x*w+' '+y*h+') rotate('+angle+') scale('+unit+')')
    // Each string remains tied to the rim as the middle of the bed yields.
    let net=''
    for(let i=-6;i<=6;i++) {
      const a=i/7,dx=a*23,dy=Math.sqrt(1-a*a)*32
      net+='M'+dx+' '+(-dy)+'Q'+(dx-4*bow*(1-a*a))+' 0 '+dx+' '+dy
    }
    for(let i=-9;i<=9;i++) {
      const a=i/10,dy=a*32,dx=Math.sqrt(1-a*a)*23
      net+='M'+(-dx)+' '+dy+'Q0 '+(dy+7*bow*(1-a*a))+' '+dx+' '+dy
    }
    cords.setAttribute('d',net)
    const bx=(cx+.85*arrive+run)*w-3*unit*bow
    const by=(cy-.55*arrive+.095*Math.sin(Math.PI*arrive)-.5*run)*h+unit*bow
    const size=unit*(1-.46*arrive+.65*run)
    ball.setAttribute('transform','translate('+bx+' '+by+') rotate(-28) scale('+
      size*(1-.18*bow)+' '+size*(1+.11*bow)+')')
    stitches.setAttribute('transform','rotate('+(52-224*arrive+238*run)+')')
  }
  api.resize((width,height)=>{w=width||1;h=height||1;seek(last)})
  return {seek,play:()=>api.tween(p.duration,seek)}
}
