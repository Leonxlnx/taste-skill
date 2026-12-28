export const meta = {
  id:'correspondence-fold', title:'Correspondence fold', kind:'transition',
  tags:['envelope','mail','stationery'],
  use:'Exchange two personal notes inside a folded paper envelope.',
  interaction:'Scrub to slip the first sheet into the pocket and draw out its reply.',
  ratio:1.47, defaults:{paper:'#bfd0df',ink:'#263847',accent:'#f2f4ee',duration:2020}
}

export function mount(root,p,api){
  const {from,to}=api
  api.css(`
    .desk,.letterbox,.packet,.pocket,.lid{position:absolute;inset:0}
    .desk,.packet,.pocket,.lid{pointer-events:none}
    .desk{background:radial-gradient(ellipse at 29% 14%,color-mix(in srgb,var(--ink) 88%,var(--paper)),var(--ink))}
    .packet,.pocket,.lid{inset:35% 10% 8%}
    .packet{z-index:1;background:linear-gradient(to bottom,
      color-mix(in srgb,var(--paper) 69%,var(--ink)),var(--paper));
      box-shadow:0 2.7cqmin 5.2cqmin #0003,0 .32cqmin .5cqmin #0003}
    .letterbox{z-index:2}
    .pocket{z-index:3;overflow:hidden;
      background:linear-gradient(98deg,var(--paper),color-mix(in srgb,var(--paper) 88%,var(--accent)));
      clip-path:polygon(0 0,48% 39%,52% 39%,100% 0,100% 100%,0 100%)}
    .pocket:before,.pocket:after,.lid:before{content:"";position:absolute;inset:0}
    .pocket:before{background:color-mix(in srgb,var(--ink) 11%,var(--paper));clip-path:polygon(0 0,60% 51%,0 100%)}
    .pocket:after{background:linear-gradient(155deg,var(--paper),color-mix(in srgb,var(--paper) 64%,var(--accent)));
      clip-path:polygon(0 100%,48% 39%,52% 39%,100% 100%)}
    .lid{height:31%;bottom:auto;transform-origin:top center;
      filter:drop-shadow(0 .6cqmin .6cqmin color-mix(in srgb,var(--ink) 26%,transparent))}
    .lid:before{clip-path:polygon(0 0,100% 0,51.5% 100%,48.5% 100%);
      background:linear-gradient(166deg,var(--paper),color-mix(in srgb,var(--paper) 61%,var(--accent)))}
  `)
  const element=cls=>api.el('div',{class:cls,'aria-hidden':'true'},root)
  const desk=element('desk'),back=element('packet'),front=element('pocket'),flap=element('lid')
  const holder=api.el('div',{class:'letterbox'},root)
  holder.appendChild(from)
  holder.appendChild(to)
  const smooth=x=>x<=0?0:x>=1?1:x*x*(3-2*x)
  function seek(t){
    from.inert=t>=.5
    to.inert=t<.5
    const receiving=t>=.5
    const u=receiving?1-t:t
    from.style.visibility=receiving?'hidden':'visible'
    to.style.visibility=receiving?'visible':'hidden'
    const sheet=receiving?to:from
    const hidden=u<=0
    desk.hidden=back.hidden=front.hidden=flap.hidden=hidden
    if(hidden){
      holder.style.clipPath='none'
      from.style.transform=to.style.transform='none'
      from.style.boxShadow=to.style.boxShadow='none'
      return
    }
    const lift=smooth(u/.219)
    const insertion=smooth((u-.175)/.213)
    const shift=104*(1-smooth(u/.316))
    const hinge=smooth((u-.35)/.141)
    const turn=180*(1-hinge)
    back.style.top=front.style.top=flap.style.top=(35+shift)+'%'
    back.style.bottom=front.style.bottom=(8-shift)+'%'
    flap.style.zIndex=turn>90?'1':'4'
    flap.style.transform=`perspective(220cqh) rotateX(${turn}deg)`
    flap.style.opacity=String(1-.14*Math.sin(Math.PI*hinge))
    holder.style.clipPath=`inset(0 0 ${Math.max(0,8.05-shift)}% 0)`
    sheet.style.transform=`translateY(${46*insertion-2.9*lift}%) scale(${1-.318*lift})`
    sheet.style.boxShadow=`0 ${1.6*lift}cqmin ${3.8*lift}cqmin #0004`
  }
  seek(0)
  return {seek,play:()=>api.tween(p.duration,seek)}
}
