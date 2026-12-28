export const meta = {
  id:'racing-solidus',title:'Racing solidus',kind:'transition',
  tags:['oblique','wordmark','slash','sport'],
  use:'Accelerate a sports or fashion sequence along a slanted logotype.',
  interaction:'The foot of a solidus gets ahead of its head. One view brakes against it while the next overtakes.',
  ratio:1.75,defaults:{paper:'#0e2025',ink:'#f7feec',accent:'#00e292',font:'Barlow Condensed, Impact, sans-serif',text:'VELOCITÀ',duration:1240}
}

export function mount(root,p,api) {
  const {from,to}=api
  const blade=api.svg('svg',{width:'100%',height:'100%','aria-hidden':true},root)
  Object.assign(blade.style,{position:'absolute',inset:'0',pointerEvents:'none',zIndex:'3'})
  const group=api.svg('g',{},blade)
  const bladeBody=api.svg('rect',{fill:'var(--paper)'},group)
  const foil=api.svg('path',{fill:'var(--accent)'},group)
  const name=String(p.text||'VELOCITÀ').trim().toUpperCase()||'VELOCITÀ'
  const type=api.svg('text',{x:0,y:0,'text-anchor':'middle','font-weight':900,fill:'var(--ink)',lengthAdjust:'spacingAndGlyphs'},group,name)
  type.style.fontFamily='var(--font)'
  const ease=x=>x<=0?0:x>=1?1:x*x*(3-2*x)
  let w=1,h=1,time=0
  function seek(t) {
    time=t
    from.inert=t>=.5
    to.inert=t<.5
    const base=ease(t),kick=Math.sin(Math.PI*t)
    const run=w*(1.07-1.14*base)
    const tilt=Math.min(.57*w,.61*h)*kick*kick*(1.28-.56*t)
    const top=run+.5*tilt,foot=run-.5*tilt
    // Compensate for each plane's travel so the two cut edges meet on the blade axis.
    const a=-Math.min(.26*w*base,.38*h*base,Math.max(0,w-top))
    const b=Math.min(.20*w*(1-base),.32*h*(1-base),Math.max(0,foot))
    from.style.transform=t===0?'none':'translateX('+a+'px)'
    to.style.transform=t===1?'none':'translateX('+b+'px)'
    from.style.visibility=t===1?'hidden':'visible'
    to.style.visibility=t===0?'hidden':'visible'
    from.style.clipPath=t===0?'none':'polygon(0 0,'+(top-a)+'px 0,'+(foot-a)+'px 100%,0 100%)'
    to.style.clipPath=t===1?'none':'polygon('+(top-b)+'px 0,100% 0,100% 100%,'+(foot-b)+'px 100%)'
    const line=Math.hypot(h,tilt)
    const breadth=Math.min(.35*w,.31*h)*kick*kick
    const deg=Math.atan2(-h,tilt)*180/Math.PI
    blade.style.display=t>0&&t<1?'block':'none'
    group.setAttribute('transform','translate('+run+' '+h*.5+') rotate('+deg+')')
    bladeBody.setAttribute('x',-line)
    bladeBody.setAttribute('width',line*2)
    bladeBody.setAttribute('y',-.5*breadth)
    bladeBody.setAttribute('height',breadth)
    const dart=1-2*ease((t-.12)/.73)
    foil.setAttribute('d',['M',-line,.49*breadth,'L',line,.49*breadth,line,.53*breadth,
      line*(.14+dart),.53*breadth,line*dart,.75*breadth,-line,.75*breadth,'Z'].join(' '))
    type.setAttribute('font-size',breadth*1.12)
    type.setAttribute('textLength',line*.83)
    type.setAttribute('transform','translate('+(ease((t-.07)/.86)-.5)*line*1.44+' '+breadth*.387+') skewX(-11)')
  }
  api.resize((width,height)=>{w=Math.max(1,width);h=Math.max(1,height);seek(time)})
  return {seek,play(){api.tween(p.duration,seek)}}
}
